/**
 * audio-dsp.js — Motor de captura, síntese de demonstração e análise DSP vocal em JS puro.
 * Zero dependências externas. Compatível com navegadores modernos (Web Audio API)
 * e com Node.js (para testes unitários de `generateDemoVoice`, `analyzeAudioBuffer` e `samplesToWavBlob`).
 */

// ---------------------------------------------------------------------------
// Utilitários numéricos e musicais
// ---------------------------------------------------------------------------

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function roundTo(v, decimals = 1) {
  if (!Number.isFinite(v)) return 0;
  const p = 10 ** decimals;
  return Math.round(v * p) / p;
}

function mean(arr) {
  if (!arr.length) return 0;
  let s = 0;
  for (let i = 0; i < arr.length; i++) s += arr[i];
  return s / arr.length;
}

function stdDev(arr, avg = mean(arr)) {
  if (arr.length < 2) return 0;
  let s = 0;
  for (let i = 0; i < arr.length; i++) {
    const d = arr[i] - avg;
    s += d * d;
  }
  return Math.sqrt(s / arr.length);
}

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = clamp(p, 0, 1) * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  const frac = idx - lo;
  return sorted[lo] * (1 - frac) + sorted[hi] * frac;
}

function median(arr) {
  if (!arr.length) return 0;
  const s = arr.slice().sort((a, b) => a - b);
  return percentile(s, 0.5);
}

function freqToNote(hz) {
  if (!Number.isFinite(hz) || hz <= 0) return '--';
  const midi = Math.round(69 + 12 * Math.log2(hz / 440));
  const note = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${note}${octave}`;
}

function linearRegressionSlope(xs, ys) {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return 0;
  let sx = 0;
  let sy = 0;
  for (let i = 0; i < n; i++) {
    sx += xs[i];
    sy += ys[i];
  }
  const mx = sx / n;
  const my = sy / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - mx;
    num += dx * (ys[i] - my);
    den += dx * dx;
  }
  return den > 1e-12 ? num / den : 0;
}

// ---------------------------------------------------------------------------
// FFT radix-2 iterativa (Cooley-Tukey) em JS puro
// ---------------------------------------------------------------------------

/**
 * Transformada Rápida de Fourier in-place radix-2.
 * @param {Float64Array} re Parte real (tamanho potência de 2)
 * @param {Float64Array} im Parte imaginária (mesmo tamanho)
 * @param {boolean} [inverse=false] Se true, calcula a IFFT
 */
function fft(re, im, inverse = false) {
  const n = re.length;
  // Permutação bit-reversal
  let j = 0;
  for (let i = 0; i < n; i++) {
    if (i < j) {
      let tmp = re[i];
      re[i] = re[j];
      re[j] = tmp;
      tmp = im[i];
      im[i] = im[j];
      im[j] = tmp;
    }
    let m = n >> 1;
    while (m >= 1 && j >= m) {
      j -= m;
      m >>= 1;
    }
    j += m;
  }

  const sign = inverse ? 1 : -1;
  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const angleStep = (sign * 2 * Math.PI) / size;
    const wStepRe = Math.cos(angleStep);
    const wStepIm = Math.sin(angleStep);

    for (let start = 0; start < n; start += size) {
      let wRe = 1;
      let wIm = 0;
      for (let k = 0; k < half; k++) {
        const evenIdx = start + k;
        const oddIdx = evenIdx + half;
        const tRe = wRe * re[oddIdx] - wIm * im[oddIdx];
        const tIm = wRe * im[oddIdx] + wIm * re[oddIdx];

        re[oddIdx] = re[evenIdx] - tRe;
        im[oddIdx] = im[evenIdx] - tIm;
        re[evenIdx] += tRe;
        im[evenIdx] += tIm;

        const nextWRe = wRe * wStepRe - wIm * wStepIm;
        wIm = wRe * wStepIm + wIm * wStepRe;
        wRe = nextWRe;
      }
    }
  }

  if (inverse) {
    const invN = 1 / n;
    for (let i = 0; i < n; i++) {
      re[i] *= invN;
      im[i] *= invN;
    }
  }
}

function makeHannWindow(n) {
  const win = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (n - 1)));
  }
  return win;
}

// ---------------------------------------------------------------------------
// 5. Codificação WAV PCM 16-bit
// ---------------------------------------------------------------------------

/**
 * Converte amostras mono Float32Array (-1..1) em um Blob WAV PCM 16-bit.
 * @param {Float32Array} samples
 * @param {number} sampleRate
 * @returns {Blob}
 */
export function samplesToWavBlob(samples, sampleRate = 22050) {
  const numSamples = samples.length;
  const bytesPerSample = 2;
  const blockAlign = bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = numSamples * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  // Cabeçalho RIFF
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');

  // Subchunk fmt
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true); // 16 bits

  // Subchunk data
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const s = clamp(samples[i], -1, 1);
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

// ---------------------------------------------------------------------------
// 1. Gravação via microfone (Web Audio API + MediaRecorder)
// ---------------------------------------------------------------------------

function isEnglishLang() {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem('catalogo-voz-lang') === 'en';
  } catch {
    return false;
  }
}

function dspMsg(pt, en) {
  return isEnglishLang() ? en : pt;
}

function mapMicrophoneError(err) {
  const name = err?.name || '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return new Error(
      dspMsg(
        'Permissão do microfone negada. Autorize o acesso ao microfone nas configurações do navegador e tente novamente.',
        'Microphone permission denied. Allow microphone access in your browser settings and try again.'
      )
    );
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return new Error(
      dspMsg(
        'Nenhum microfone foi encontrado neste dispositivo. Conecte um microfone ou envie um arquivo de áudio.',
        'No microphone was found on this device. Connect a microphone or upload an audio file.'
      )
    );
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return new Error(
      dspMsg(
        'O microfone está ocupado ou não pôde ser iniciado. Feche outros aplicativos que estejam usando o áudio.',
        'The microphone is busy or could not start. Close other apps using audio and try again.'
      )
    );
  }
  if (name === 'SecurityError') {
    return new Error(
      dspMsg(
        'A gravação exige conexão segura (HTTPS ou localhost). Abra a página em um contexto seguro.',
        'Recording requires a secure connection (HTTPS or localhost). Open the page in a secure context.'
      )
    );
  }
  if (name === 'AbortError') {
    return new Error(
      dspMsg(
        'A gravação foi interrompida pelo sistema antes de começar.',
        'Recording was interrupted by the system before it started.'
      )
    );
  }
  return new Error(
    err?.message
      ? dspMsg(
          `Não foi possível acessar o microfone: ${err.message}`,
          `Could not access the microphone: ${err.message}`
        )
      : dspMsg(
          'Não foi possível acessar o microfone. Verifique as permissões do navegador.',
          'Could not access the microphone. Check your browser permissions.'
        )
  );
}

function pickSupportedMimeType() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/ogg',
    'audio/mp4',
  ];
  for (const type of candidates) {
    if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }
  return '';
}

/**
 * Inicia a gravação de áudio pelo microfone.
 * @param {Object} [options]
 * @param {(level: number) => void} [options.onLevel] Callback com nível RMS normalizado (0..1)
 * @param {(elapsedSec: number) => void} [options.onTick] Callback com segundos decorridos
 * @param {number} [options.maxDurationSec=20] Duração máxima em segundos
 * @returns {Promise<{ stop: () => Promise<Blob>, cancel: () => void, isRecording: () => boolean }>}
 */
export async function recordFromMicrophone({
  onLevel = null,
  onTick = null,
  maxDurationSec = 20,
} = {}) {
  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== 'function'
  ) {
    throw new Error(
      dspMsg(
        'Seu navegador não suporta gravação de microfone neste ambiente. Use HTTPS/localhost ou envie um arquivo de áudio.',
        'Your browser does not support microphone recording in this environment. Use HTTPS/localhost or upload an audio file.'
      )
    );
  }

  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: false,
      },
    });
  } catch (err) {
    throw mapMicrophoneError(err);
  }

  const mimeType = pickSupportedMimeType();
  let mediaRecorder;
  try {
    mediaRecorder = mimeType
      ? new MediaRecorder(stream, { mimeType })
      : new MediaRecorder(stream);
  } catch {
    stream.getTracks().forEach((t) => t.stop());
    throw new Error('O navegador não conseguiu inicializar o gravador de áudio.');
  }

  const AudioCtx =
    (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) ||
    null;
  let audioCtx = null;
  let analyser = null;
  let timeData = null;

  if (AudioCtx) {
    try {
      audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      analyser.smoothingTimeConstant = 0.25;
      source.connect(analyser);
      timeData = new Float32Array(analyser.fftSize);
    } catch {
      audioCtx = null;
      analyser = null;
    }
  }

  const chunks = [];
  let recording = true;
  let stopped = false;
  let rafId = null;
  let tickTimer = null;
  const startTime = Date.now();
  let stopPromise = null;
  let resolveStop = null;
  let rejectStop = null;

  const cleanup = () => {
    recording = false;
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (tickTimer !== null) {
      clearInterval(tickTimer);
      tickTimer = null;
    }
    stream.getTracks().forEach((track) => {
      try {
        track.stop();
      } catch {
        // ignora erro ao encerrar track
      }
    });
    if (audioCtx && audioCtx.state !== 'closed') {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  };

  mediaRecorder.addEventListener('dataavailable', (event) => {
    if (event.data && event.data.size > 0) {
      chunks.push(event.data);
    }
  });

  mediaRecorder.addEventListener('stop', () => {
    cleanup();
    const outType = mediaRecorder.mimeType || mimeType || 'audio/webm';
    const blob = new Blob(chunks, { type: outType });
    if (resolveStop) resolveStop(blob);
  });

  mediaRecorder.addEventListener('error', (event) => {
    cleanup();
    const err = new Error(
      event?.error?.message
        ? `Erro durante a gravação: ${event.error.message}`
        : 'Ocorreu um erro inesperado durante a gravação.'
    );
    if (rejectStop) rejectStop(err);
  });

  const monitorLevel = () => {
    if (!recording) return;
    if (analyser && timeData && typeof onLevel === 'function') {
      analyser.getFloatTimeDomainData(timeData);
      let sumSq = 0;
      for (let i = 0; i < timeData.length; i++) {
        sumSq += timeData[i] * timeData[i];
      }
      const rms = Math.sqrt(sumSq / timeData.length);
      // Ganho suave para barra visual responsiva em fala normal
      onLevel(clamp(rms * 4.5, 0, 1));
    }
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(monitorLevel);
    }
  };

  const stop = () => {
    if (stopPromise) return stopPromise;
    stopped = true;
    stopPromise = new Promise((resolve, reject) => {
      resolveStop = resolve;
      rejectStop = reject;
      if (mediaRecorder.state === 'inactive') {
        cleanup();
        const outType = mediaRecorder.mimeType || mimeType || 'audio/webm';
        resolve(new Blob(chunks, { type: outType }));
        return;
      }
      try {
        mediaRecorder.stop();
      } catch (err) {
        cleanup();
        reject(err);
      }
    });
    return stopPromise;
  };

  const cancel = () => {
    if (stopped) return;
    stopped = true;
    recording = false;
    resolveStop = null;
    rejectStop = null;
    if (mediaRecorder.state !== 'inactive') {
      try {
        mediaRecorder.stop();
      } catch {
        // ignora erro ao cancelar
      }
    }
    cleanup();
  };

  mediaRecorder.start(100);

  if (typeof onTick === 'function') onTick(0);
  tickTimer = setInterval(() => {
    if (!recording) return;
    const elapsedSec = (Date.now() - startTime) / 1000;
    if (typeof onTick === 'function') onTick(Math.min(elapsedSec, maxDurationSec));
    if (elapsedSec >= maxDurationSec) {
      stop().catch(() => {});
    }
  }, 100);

  if (analyser && typeof requestAnimationFrame === 'function') {
    rafId = requestAnimationFrame(monitorLevel);
  }

  return {
    stop,
    cancel,
    isRecording: () => recording && !stopped,
  };
}

// ---------------------------------------------------------------------------
// 2. Decodificação de arquivo/Blob de áudio para mono Float32Array
// ---------------------------------------------------------------------------

/**
 * Decodifica um File ou Blob de áudio via AudioContext.decodeAudioData.
 * @param {File|Blob} fileOrBlob
 * @returns {Promise<{ sampleRate: number, duration: number, samples: Float32Array }>}
 */
export async function decodeAudioFile(fileOrBlob) {
  if (!fileOrBlob || typeof fileOrBlob.arrayBuffer !== 'function') {
    throw new Error('Arquivo ou gravação de áudio inválida.');
  }

  const AudioCtx =
    (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) ||
    null;
  if (!AudioCtx) {
    throw new Error('AudioContext não está disponível neste ambiente.');
  }

  const arrayBuffer = await fileOrBlob.arrayBuffer();
  const audioCtx = new AudioCtx();
  try {
    const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
    const numChannels = audioBuffer.numberOfChannels;
    const length = audioBuffer.length;
    const samples = new Float32Array(length);

    if (numChannels === 1) {
      samples.set(audioBuffer.getChannelData(0));
    } else {
      const inv = 1 / numChannels;
      for (let ch = 0; ch < numChannels; ch++) {
        const chData = audioBuffer.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          samples[i] += chData[i] * inv;
        }
      }
    }

    return {
      sampleRate: audioBuffer.sampleRate,
      duration: audioBuffer.duration,
      samples,
    };
  } catch {
    throw new Error(
      'Não foi possível decodificar este áudio. Tente um arquivo WAV, MP3, OGG, M4A ou WebM válido.'
    );
  } finally {
    audioCtx.close().catch(() => {});
  }
}

// ---------------------------------------------------------------------------
// 3. Síntese de vozes de demonstração realistas em PT-BR (formantes filtrados)
// ---------------------------------------------------------------------------

const DEMO_PRESETS = {
  grave_densa: {
    baseHz: 115,
    formantScale: 0.84,
    // Peso vocal alto / densa: mais harmônicos médios-graves, quase sem ar
    openQuotient: 0.34,
    harmonicSlope: 0.68,
    breathiness: 0.008,
    f2Gain: 0.55,
    f3Gain: 0.2,
    directExc: 0.42,
    lipRad: 0.12,
    pitchRangeSt: 2.2,
    finalSlopeSt: -1.6,
    vibratoDepthSt: 0.1,
    wobbleHz: 1.5,
    amplitude: 0.72,
  },
  androgina_equilibrada: {
    baseHz: 165,
    formantScale: 1.0,
    // Peso vocal médio / equilibrado
    openQuotient: 0.52,
    harmonicSlope: 0.96,
    breathiness: 0.032,
    f2Gain: 1.0,
    f3Gain: 0.52,
    directExc: 0.24,
    lipRad: 0.45,
    pitchRangeSt: 5.0,
    finalSlopeSt: -0.2,
    vibratoDepthSt: 0.18,
    wobbleHz: 1.9,
    amplitude: 0.68,
  },
  feminina_brilhante: {
    baseHz: 220,
    formantScale: 1.2,
    // Peso vocal leve e ressonância frontal brilhante
    openQuotient: 0.66,
    harmonicSlope: 1.32,
    breathiness: 0.048,
    f2Gain: 1.75,
    f3Gain: 1.18,
    directExc: 0.1,
    lipRad: 0.72,
    pitchRangeSt: 7.4,
    finalSlopeSt: 2.1,
    vibratoDepthSt: 0.22,
    wobbleHz: 2.2,
    amplitude: 0.64,
  },
  feminina_suave: {
    baseHz: 200,
    formantScale: 1.12,
    // Peso vocal muito leve/suave/arejado, foco moderado-brilhante, flutuação suave
    openQuotient: 0.78,
    harmonicSlope: 1.68,
    breathiness: 0.068,
    f2Gain: 1.65,
    f3Gain: 1.08,
    directExc: 0.14,
    lipRad: 0.68,
    pitchRangeSt: 4.0,
    finalSlopeSt: 0.6,
    vibratoDepthSt: 0.12,
    wobbleHz: 1.6,
    amplitude: 0.6,
  },
};

// Sequência silábica inspirada em uma frase curta em PT-BR (~3.5s):
// "A minha voz é clara, suave e bem natural."
const DEMO_SYLLABLES = [
  { t: 0.0, dur: 0.2, f1: 720, f2: 1220, f3: 2600, stress: -0.2 }, // A
  { t: 0.24, dur: 0.24, f1: 310, f2: 2200, f3: 2950, stress: 0.45 }, // mi-
  { t: 0.5, dur: 0.24, f1: 700, f2: 1260, f3: 2600, stress: -0.35 }, // nha
  { t: 0.82, dur: 0.34, f1: 560, f2: 960, f3: 2520, stress: 0.6 }, // voz
  { t: 1.24, dur: 0.2, f1: 520, f2: 1900, f3: 2700, stress: -0.1 }, // é
  { t: 1.5, dur: 0.3, f1: 750, f2: 1240, f3: 2620, stress: 0.55 }, // cla-
  { t: 1.82, dur: 0.22, f1: 660, f2: 1280, f3: 2580, stress: -0.45 }, // ra,
  { t: 2.18, dur: 0.22, f1: 340, f2: 820, f3: 2480, stress: 0.15 }, // su-
  { t: 2.42, dur: 0.26, f1: 730, f2: 1250, f3: 2600, stress: 0.45 }, // a-
  { t: 2.7, dur: 0.22, f1: 420, f2: 1980, f3: 2750, stress: -0.3 }, // ve
  { t: 3.0, dur: 0.38, f1: 680, f2: 1240, f3: 2600, stress: 0.05 }, // natural
];

function createBiquadBandpass(sampleRate, freq, q) {
  const w0 = (2 * Math.PI * clamp(freq, 40, sampleRate * 0.45)) / sampleRate;
  const sinW = Math.sin(w0);
  const cosW = Math.cos(w0);
  const alpha = sinW / (2 * q);
  const a0 = 1 + alpha;
  return {
    b0: alpha / a0,
    b1: 0,
    b2: -alpha / a0,
    a1: (-2 * cosW) / a0,
    a2: (1 - alpha) / a0,
    x1: 0,
    x2: 0,
    y1: 0,
    y2: 0,
  };
}

function updateBiquadBandpass(f, sampleRate, freq, q) {
  const w0 = (2 * Math.PI * clamp(freq, 40, sampleRate * 0.45)) / sampleRate;
  const sinW = Math.sin(w0);
  const cosW = Math.cos(w0);
  const alpha = sinW / (2 * q);
  const a0 = 1 + alpha;
  f.b0 = alpha / a0;
  f.b1 = 0;
  f.b2 = -alpha / a0;
  f.a1 = (-2 * cosW) / a0;
  f.a2 = (1 - alpha) / a0;
}

function stepBiquad(f, x) {
  const y = f.b0 * x + f.b1 * f.x1 + f.b2 * f.x2 - f.a1 * f.y1 - f.a2 * f.y2;
  f.x2 = f.x1;
  f.x1 = x;
  f.y2 = f.y1;
  f.y1 = y;
  return y;
}

/**
 * PRNG determinístico (Mulberry32) para que os demos sejam reproduzíveis.
 */
function createRng(seed = 1234567) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Gera uma voz sintética de demonstração (~3.5s) com formantes de vogais em PT-BR.
 * @param {'grave_densa'|'androgina_equilibrada'|'feminina_brilhante'|'feminina_suave'} [presetId='androgina_equilibrada']
 * @returns {{ presetId: string, sampleRate: number, duration: number, samples: Float32Array, wavBlob: Blob }}
 */
export function generateDemoVoice(presetId = 'androgina_equilibrada') {
  const resolvedId = DEMO_PRESETS[presetId] ? presetId : 'androgina_equilibrada';
  const cfg = DEMO_PRESETS[resolvedId];
  const sampleRate = 22050;
  const duration = 3.5;
  const totalSamples = Math.floor(sampleRate * duration);
  const samples = new Float32Array(totalSamples);

  const rng = createRng(
    resolvedId === 'grave_densa'
      ? 101
      : resolvedId === 'androgina_equilibrada'
      ? 202
      : resolvedId === 'feminina_brilhante'
      ? 303
      : 404
  );

  // Filtros de formantes em paralelo com pesos realistas
  const bp1 = createBiquadBandpass(sampleRate, 500 * cfg.formantScale, 6.2);
  const bp2 = createBiquadBandpass(sampleRate, 1400 * cfg.formantScale, 7.6);
  const bp3 = createBiquadBandpass(sampleRate, 2600 * cfg.formantScale, 9.2);

  let phase = 0;
  let lastNoise = 0;
  let prevMixed = 0;
  const maxHarmonics = 22;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;

    // Encontra sílaba ativa e calcula envelope suave
    let activeEnv = 0;
    let f1 = 550;
    let f2 = 1350;
    let f3 = 2600;
    let stressOffset = 0;

    for (let s = 0; s < DEMO_SYLLABLES.length; s++) {
      const syl = DEMO_SYLLABLES[s];
      const local = t - syl.t;
      if (local >= -0.02 && local <= syl.dur + 0.02) {
        const u = clamp(local / syl.dur, 0, 1);
        const attack = Math.min(1, u / 0.16);
        const release = Math.min(1, (1 - u) / 0.22);
        const e = Math.sin(attack * Math.PI * 0.5) * Math.sin(release * Math.PI * 0.5);
        if (e > activeEnv) {
          activeEnv = e;
          f1 = syl.f1;
          f2 = syl.f2;
          f3 = syl.f3;
          stressOffset = syl.stress * e;
        }
      }
    }

    if (activeEnv < 0.001) {
      samples[i] = 0;
      prevMixed = 0;
      continue;
    }

    // Curva de entonação prosódica centrada no tom base
    const normT = t / duration;
    const phraseArch = (Math.sin(normT * Math.PI) - 0.63) * 0.28;
    const wobble =
      Math.sin(2 * Math.PI * cfg.wobbleHz * t) * 0.3 +
      Math.sin(2 * Math.PI * 0.72 * t + 0.8) * 0.24;
    const finalRamp = normT > 0.72 ? ((normT - 0.72) / 0.28) * cfg.finalSlopeSt : 0;
    const vibrato = Math.sin(2 * Math.PI * 5.2 * t) * cfg.vibratoDepthSt;

    const semitones =
      (stressOffset * 0.75 + phraseArch + wobble * 0.65) * cfg.pitchRangeSt +
      finalRamp +
      vibrato;
    const f0 = clamp(cfg.baseHz * Math.pow(2, semitones / 12), 70, 390);

    // Atualiza formantes a cada 32 amostras para eficiência
    if ((i & 31) === 0) {
      updateBiquadBandpass(bp1, sampleRate, f1 * cfg.formantScale, 6.0);
      updateBiquadBandpass(bp2, sampleRate, f2 * cfg.formantScale, 7.2);
      updateBiquadBandpass(bp3, sampleRate, f3 * cfg.formantScale, 8.8);
    }

    // Excitação glotal aditiva com decaimento harmônico controlado (modela opacidade/peso!)
    phase += (2 * Math.PI * f0) / sampleRate;
    if (phase > Math.PI * 2) phase -= Math.PI * 2;

    let glottal = 0;
    const nyquistLimit = sampleRate * 0.44;
    for (let h = 1; h <= maxHarmonics; h++) {
      if (h * f0 >= nyquistLimit) break;
      const amp = Math.pow(h, -cfg.harmonicSlope);
      glottal += amp * Math.sin(h * phase + (h - 1) * cfg.openQuotient * 0.4);
    }

    // Ruído de soprosidade (aspiração) suavemente filtrado
    const rawNoise = rng() * 2 - 1;
    lastNoise = 0.62 * lastNoise + 0.38 * rawNoise;
    const excitation = glottal * 0.28 + lastNoise * cfg.breathiness;

    // Soma de ressonâncias formânticas (escala de trato vocal controla F1/F2/F3 e brilho)
    const r1 = stepBiquad(bp1, excitation) * 1.05;
    const r2 = stepBiquad(bp2, excitation) * cfg.f2Gain;
    const r3 = stepBiquad(bp3, excitation) * cfg.f3Gain;

    const mixed = r1 + r2 + r3 + excitation * cfg.directExc;
    // Radiação labial suave (+dB/oitava) para naturalidade acústica
    const radiated = mixed - cfg.lipRad * 0.65 * prevMixed;
    prevMixed = mixed;
    samples[i] = radiated * activeEnv;
  }

  // Normalização de pico suave para preservar nível consistente
  let peak = 0;
  for (let i = 0; i < totalSamples; i++) {
    const a = Math.abs(samples[i]);
    if (a > peak) peak = a;
  }
  if (peak > 1e-6) {
    const scale = cfg.amplitude / peak;
    for (let i = 0; i < totalSamples; i++) {
      samples[i] *= scale;
    }
  }

  return {
    presetId: resolvedId,
    sampleRate,
    duration,
    samples,
    wavBlob: samplesToWavBlob(samples, sampleRate),
  };
}

// ---------------------------------------------------------------------------
// 4. Análise DSP Vocal Completa
// ---------------------------------------------------------------------------

/**
 * Estima F0 em um quadro via algoritmo YIN (diferença média acumulada normalizada).
 * @returns {{ hz: number | null, confidence: number, cmndMin: number }}
 */
function detectPitchYIN(samples, start, frameSize, sampleRate, minHz = 65, maxHz = 420) {
  const tauMin = Math.max(2, Math.floor(sampleRate / maxHz));
  const tauMax = Math.min(Math.floor(frameSize / 2) - 1, Math.ceil(sampleRate / minHz));
  if (tauMax <= tauMin + 2 || start + frameSize > samples.length) {
    return { hz: null, confidence: 0, cmndMin: 1 };
  }

  const windowLen = frameSize - tauMax;
  const diff = new Float64Array(tauMax + 1);
  const cmnd = new Float64Array(tauMax + 1);
  cmnd[0] = 1;

  let runningSum = 0;
  for (let tau = 1; tau <= tauMax; tau++) {
    let sum = 0;
    for (let i = 0; i < windowLen; i++) {
      const d = samples[start + i] - samples[start + i + tau];
      sum += d * d;
    }
    diff[tau] = sum;
    runningSum += sum;
    cmnd[tau] = runningSum > 1e-12 ? (sum * tau) / runningSum : 1;
  }

  const threshold = 0.18;
  let bestTau = -1;
  for (let tau = tauMin; tau < tauMax; tau++) {
    if (cmnd[tau] < threshold) {
      // Desce até o mínimo local
      while (tau + 1 < tauMax && cmnd[tau + 1] < cmnd[tau]) {
        tau++;
      }
      bestTau = tau;
      break;
    }
  }

  // Se nenhum ficou abaixo do limiar, pega o mínimo global na faixa
  let minVal = 1;
  let minTau = -1;
  for (let tau = tauMin; tau < tauMax; tau++) {
    if (cmnd[tau] < minVal) {
      minVal = cmnd[tau];
      minTau = tau;
    }
  }

  if (bestTau === -1) {
    bestTau = minTau;
  }
  if (bestTau <= 0) {
    return { hz: null, confidence: 0, cmndMin: 1 };
  }

  // Interpolação parabólica para precisão sub-amostra
  let refinedTau = bestTau;
  if (bestTau > 0 && bestTau < tauMax) {
    const s0 = cmnd[bestTau - 1];
    const s1 = cmnd[bestTau];
    const s2 = cmnd[bestTau + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (Math.abs(denom) > 1e-12) {
      refinedTau = bestTau + (s0 - s2) / denom;
    }
  }

  const hz = sampleRate / refinedTau;
  const cmndVal = clamp(cmnd[bestTau], 0, 1);
  const confidence = clamp(1 - cmndVal, 0, 1);

  if (hz < minHz || hz > maxHz || confidence < 0.45) {
    return { hz: null, confidence, cmndMin: cmndVal };
  }

  return { hz, confidence, cmndMin: cmndVal };
}

/**
 * Filtro de mediana simples sobre um pitch track para remover saltos de oitava isolados.
 */
function medianFilterPitch(frames, windowSize = 5) {
  const half = Math.floor(windowSize / 2);
  const out = new Array(frames.length);
  for (let i = 0; i < frames.length; i++) {
    if (frames[i].hz === null) {
      out[i] = { ...frames[i] };
      continue;
    }
    const neigh = [];
    for (let j = Math.max(0, i - half); j <= Math.min(frames.length - 1, i + half); j++) {
      if (frames[j].hz !== null) neigh.push(frames[j].hz);
    }
    out[i] = {
      ...frames[i],
      hz: neigh.length >= 3 ? median(neigh) : frames[i].hz,
    };
  }
  return out;
}

/**
 * Estima envelope espectral suave via liftering cepstral para localizar formantes F1, F2, F3.
 */
function estimateFormantsFromMagnitude(mag, sampleRate, fftSize) {
  const n = fftSize;
  const re = new Float64Array(n);
  const im = new Float64Array(n);

  for (let k = 0; k <= n / 2; k++) {
    const val = Math.log(Math.max(mag[k], 1e-8));
    re[k] = val;
    if (k > 0 && k < n / 2) {
      re[n - k] = val;
    }
  }

  // IFFT -> cepstro real
  fft(re, im, true);

  // Liftering passa-baixa: mantém apenas variação suave do trato vocal (~1.05 ms)
  const lifteredCutoff = Math.max(10, Math.min(Math.floor(n / 4), Math.round(sampleRate * 0.00105)));
  for (let q = lifteredCutoff; q < n - lifteredCutoff; q++) {
    re[q] = 0;
  }
  im.fill(0);

  // FFT -> envelope log-espectral suavizado
  fft(re, im, false);

  const binHz = sampleRate / n;
  const findPeak = (minF, maxF) => {
    const kMin = Math.max(2, Math.floor(minF / binHz));
    const kMax = Math.min(n / 2 - 2, Math.ceil(maxF / binHz));
    let bestK = -1;
    let bestVal = -Infinity;
    for (let k = kMin; k <= kMax; k++) {
      const v = re[k];
      if (v >= re[k - 1] && v >= re[k + 1] && v > bestVal) {
        bestVal = v;
        bestK = k;
      }
    }
    if (bestK === -1) {
      // Fallback: centroide linear na banda
      let num = 0;
      let den = 0;
      for (let k = kMin; k <= kMax; k++) {
        const w = Math.exp(re[k]);
        num += k * binHz * w;
        den += w;
      }
      return den > 0 ? num / den : (minF + maxF) * 0.5;
    }
    return bestK * binHz;
  };

  const f1 = findPeak(250, 920);
  const f2 = findPeak(Math.max(920, f1 + 300), 2150);
  const f3 = findPeak(Math.max(2050, f2 + 350), 3900);

  return { f1, f2, f3 };
}

/**
 * Busca a magnitude de pico ao redor de uma frequência alvo.
 */
function peakMagnitudeNear(mag, targetHz, binHz, relTol = 0.14) {
  const kMin = Math.max(1, Math.floor((targetHz * (1 - relTol)) / binHz));
  const kMax = Math.min(mag.length - 1, Math.ceil((targetHz * (1 + relTol)) / binHz));
  let peak = 1e-9;
  for (let k = kMin; k <= kMax; k++) {
    if (mag[k] > peak) peak = mag[k];
  }
  return peak;
}

function emptyAnalysis(
  durationSec = 0,
  warning = dspMsg(
    'Áudio vazio ou muito curto para análise.',
    'Audio is empty or too short for analysis.'
  )
) {
  return {
    durationSec: roundTo(durationSec, 2),
    voicedRatio: 0,
    rmsMean: 0,
    qualityWarning: warning,
    tom: {
      meanHz: 0,
      medianHz: 0,
      minHz: 0,
      maxHz: 0,
      rangeHz: 0,
      p10Hz: 0,
      p90Hz: 0,
      noteMean: '--',
      pitchTrack: [],
    },
    opacidade: {
      score: 50,
      spectralTiltDb: -10,
      h1h2ProxyDb: 0,
      hnrProxy: 0,
      lowMidRatio: 1,
    },
    foco: {
      score: 50,
      centroidHz: 0,
      rolloffHz: 0,
      f1EstHz: 0,
      f2EstHz: 0,
      f3EstHz: 0,
      brightnessRatio: 0,
    },
    flutuacao: {
      score: 0,
      stdSemitones: 0,
      rangeSemitones: 0,
      iqrSemitones: 0,
      slopeFinalHzPerSec: 0,
      endingType: 'estavel',
      directionChangesPerSec: 0,
    },
    spectrum: [],
  };
}

/**
 * Analisa um sinal de áudio mono e extrai métricas para os 4 pilares vocais.
 * Funciona tanto no navegador quanto em Node.js.
 * @param {Float32Array} rawSamples
 * @param {number} sampleRate
 */
export function analyzeAudioBuffer(rawSamples, sampleRate) {
  if (!rawSamples || !rawSamples.length || !Number.isFinite(sampleRate) || sampleRate <= 0) {
    return emptyAnalysis(0, dspMsg('Áudio inválido ou vazio.', 'Invalid or empty audio.'));
  }

  const totalSamples = rawSamples.length;
  const durationSec = totalSamples / sampleRate;
  if (durationSec < 0.25) {
    return emptyAnalysis(
      durationSec,
      dspMsg(
        'Áudio muito curto. Grave pelo menos 2 a 4 segundos de fala.',
        'Audio is too short. Record at least 2 to 4 seconds of speech.'
      )
    );
  }

  // Remoção de DC offset
  let dc = 0;
  for (let i = 0; i < totalSamples; i++) dc += rawSamples[i];
  dc /= totalSamples;
  const samples = new Float32Array(totalSamples);
  let sumSqAll = 0;
  for (let i = 0; i < totalSamples; i++) {
    const v = rawSamples[i] - dc;
    samples[i] = v;
    sumSqAll += v * v;
  }
  const rmsGlobal = Math.sqrt(sumSqAll / totalSamples);

  // Quadros para detecção de atividade vocal e F0
  const frameSize = sampleRate >= 36000 ? 2048 : 1024;
  const hopSize = Math.max(256, Math.round(sampleRate * 0.015)); // ~15ms

  if (totalSamples < frameSize) {
    return emptyAnalysis(
      durationSec,
      dspMsg(
        'Áudio curto demais para análise espectral confiável.',
        'Audio is too short for reliable spectral analysis.'
      )
    );
  }

  const frameRms = [];
  for (let start = 0; start + frameSize <= totalSamples; start += hopSize) {
    let s2 = 0;
    for (let i = 0; i < frameSize; i++) {
      const v = samples[start + i];
      s2 += v * v;
    }
    frameRms.push(Math.sqrt(s2 / frameSize));
  }

  const sortedRms = frameRms.slice().sort((a, b) => a - b);
  const noiseFloor = percentile(sortedRms, 0.15);
  const peakRms = sortedRms[sortedRms.length - 1] || 0;
  const speechThreshold = Math.max(0.008, noiseFloor * 2.1, peakRms * 0.11);

  // Pitch tracking frame-a-frame
  const rawPitchFrames = [];
  for (let f = 0; f < frameRms.length; f++) {
    const start = f * hopSize;
    const t = (start + frameSize * 0.5) / sampleRate;
    const rms = frameRms[f];

    if (rms < speechThreshold) {
      rawPitchFrames.push({ t, hz: null, confidence: 0, cmndMin: 1, rms, start });
      continue;
    }
    const det = detectPitchYIN(samples, start, frameSize, sampleRate, 65, 420);
    rawPitchFrames.push({
      t,
      hz: det.hz,
      confidence: det.confidence,
      cmndMin: det.cmndMin,
      rms,
      start,
    });
  }

  const filteredFrames = medianFilterPitch(rawPitchFrames, 5);
  const voicedFrames = filteredFrames.filter((fr) => fr.hz !== null && fr.confidence >= 0.55);
  const voicedRatio = frameRms.length > 0 ? voicedFrames.length / frameRms.length : 0;

  if (voicedFrames.length < 4) {
    return emptyAnalysis(
      durationSec,
      dspMsg(
        'Pouca voz detectada. Fale mais perto do microfone em um ambiente silencioso.',
        'Little speech detected. Speak closer to the microphone in a quiet environment.'
      )
    );
  }

  // -------------------------
  // Pilar 1: TOM (F0)
  // -------------------------
  const f0Values = voicedFrames.map((f) => f.hz);
  const f0Sorted = f0Values.slice().sort((a, b) => a - b);
  const f0Mean = mean(f0Values);
  const f0Median = percentile(f0Sorted, 0.5);
  const f0P10 = percentile(f0Sorted, 0.1);
  const f0P90 = percentile(f0Sorted, 0.9);
  const f0P25 = percentile(f0Sorted, 0.25);
  const f0P75 = percentile(f0Sorted, 0.75);
  const f0Min = f0Sorted[0];
  const f0Max = f0Sorted[f0Sorted.length - 1];

  // Downsample do pitchTrack para no máximo 180 pontos
  const maxTrackPoints = 180;
  const trackStep = Math.max(1, Math.ceil(filteredFrames.length / maxTrackPoints));
  const pitchTrack = [];
  for (let i = 0; i < filteredFrames.length; i += trackStep) {
    const fr = filteredFrames[i];
    pitchTrack.push({
      t: roundTo(fr.t, 3),
      hz: fr.hz !== null ? roundTo(fr.hz, 1) : null,
      confidence: roundTo(fr.confidence, 2),
    });
  }

  // -------------------------
  // Análise espectral (FFT própria) em quadros vozeados
  // -------------------------
  const fftSize = sampleRate >= 36000 ? 4096 : 2048;
  const halfFft = fftSize >> 1;
  const binHz = sampleRate / fftSize;
  const hann = makeHannWindow(fftSize);
  const re = new Float64Array(fftSize);
  const im = new Float64Array(fftSize);
  const mag = new Float64Array(halfFft + 1);
  const avgPower = new Float64Array(halfFft + 1);

  const maxSpecFrames = 110;
  const specStride = Math.max(1, Math.floor(voicedFrames.length / maxSpecFrames));
  let specCount = 0;

  const tiltValues = [];
  const h1h2Values = [];
  const hnrValues = [];
  const lowMidRatios = [];
  const centroids = [];
  const rolloffs = [];
  const brightnessRatios = [];
  const f1List = [];
  const f2List = [];
  const f3List = [];

  const minBandBin = Math.max(1, Math.floor(80 / binHz));
  const maxBandBin = Math.min(halfFft, Math.ceil(5000 / binHz));

  for (let idx = 0; idx < voicedFrames.length; idx += specStride) {
    const fr = voicedFrames[idx];
    const center = fr.start + (frameSize >> 1);
    const winStart = clamp(center - halfFft, 0, Math.max(0, totalSamples - fftSize));

    re.fill(0);
    im.fill(0);
    for (let i = 0; i < fftSize && winStart + i < totalSamples; i++) {
      re[i] = samples[winStart + i] * hann[i];
    }

    fft(re, im, false);

    let magSum = 0;
    let weightedFreqSum = 0;
    let energyTotal = 0;
    let eLowMid = 0; // 100–600 Hz
    let eUpperMid = 0; // 600–3500 Hz
    let eLow = 0; // 200–1500 Hz
    let eHigh = 0; // 1500–4500 Hz

    for (let k = 0; k <= halfFft; k++) {
      const m = Math.hypot(re[k], im[k]);
      mag[k] = m;
      const p = m * m;
      avgPower[k] += p;

      const freq = k * binHz;
      if (k >= minBandBin && k <= maxBandBin) {
        magSum += m;
        weightedFreqSum += m * freq;
        energyTotal += p;
      }
      if (freq >= 100 && freq < 600) eLowMid += p;
      else if (freq >= 600 && freq <= 3500) eUpperMid += p;

      if (freq >= 200 && freq < 1500) eLow += p;
      else if (freq >= 1500 && freq <= 4500) eHigh += p;
    }

    if (magSum > 1e-9) {
      centroids.push(weightedFreqSum / magSum);
    }

    // Spectral rolloff 85% (80–5000 Hz)
    if (energyTotal > 1e-12) {
      const target = energyTotal * 0.85;
      let acc = 0;
      for (let k = minBandBin; k <= maxBandBin; k++) {
        acc += mag[k] * mag[k];
        if (acc >= target) {
          rolloffs.push(k * binHz);
          break;
        }
      }
    }

    if (eUpperMid > 1e-12) {
      lowMidRatios.push(eLowMid / eUpperMid);
    }
    if (eLow > 1e-12) {
      brightnessRatios.push(eHigh / eLow);
    }

    // H1 - H2 proxy (em dB): maior => fundamental domina (mais leve/arejada)
    const f0 = fr.hz;
    const h1 = peakMagnitudeNear(mag, f0, binHz, 0.14);
    const h2 = peakMagnitudeNear(mag, f0 * 2, binHz, 0.14);
    h1h2Values.push(clamp(20 * Math.log10(h1 / Math.max(h2, 1e-9)), -18, 28));

    // Inclinação espectral em dB/oitava sobre os harmônicos 1..8
    const xs = [];
    const ys = [];
    for (let h = 1; h <= 8; h++) {
      const hf = f0 * h;
      if (hf > 4200 || hf >= sampleRate * 0.45) break;
      const hm = peakMagnitudeNear(mag, hf, binHz, 0.12);
      xs.push(Math.log2(h));
      ys.push(20 * Math.log10(Math.max(hm, 1e-9)));
    }
    if (xs.length >= 4) {
      tiltValues.push(clamp(linearRegressionSlope(xs, ys), -28, 6));
    }

    // HNR proxy (dB) via periodicidade YIN
    const err = clamp(fr.cmndMin, 0.001, 0.999);
    hnrValues.push(clamp(10 * Math.log10((1 - err) / err), 0, 30));

    // Estimativa de formantes F1, F2, F3
    const formants = estimateFormantsFromMagnitude(mag, sampleRate, fftSize);
    f1List.push(formants.f1);
    f2List.push(formants.f2);
    f3List.push(formants.f3);

    specCount++;
  }

  // Espectro médio log-espaçado (80 bins de 80 Hz a 5000 Hz) para gráfico
  const numSpecBins = 80;
  const specMinHz = 80;
  const specMaxHz = 5000;
  const spectrumRaw = [];
  let maxDb = -Infinity;

  for (let b = 0; b < numSpecBins; b++) {
    const fLo = specMinHz * Math.pow(specMaxHz / specMinHz, b / numSpecBins);
    const fHi = specMinHz * Math.pow(specMaxHz / specMinHz, (b + 1) / numSpecBins);
    const kLo = clamp(Math.floor(fLo / binHz), 1, halfFft);
    const kHi = clamp(Math.ceil(fHi / binHz), kLo, halfFft);
    let sumP = 0;
    let cnt = 0;
    for (let k = kLo; k <= kHi; k++) {
      sumP += avgPower[k];
      cnt++;
    }
    const meanP = cnt > 0 && specCount > 0 ? sumP / (cnt * specCount) : 1e-12;
    const db = 10 * Math.log10(Math.max(meanP, 1e-12));
    if (db > maxDb) maxDb = db;
    spectrumRaw.push({ freq: Math.round(Math.sqrt(fLo * fHi)), db });
  }
  const spectrum = spectrumRaw.map((bin) => ({
    freq: bin.freq,
    db: roundTo(clamp(bin.db - maxDb, -72, 0), 1),
  }));

  // -------------------------
  // Pilar 2: OPACIDADE (Peso Vocal: 0=muito leve/arejada, 100=muito pesada/opaca/densa)
  // -------------------------
  const spectralTiltDb = tiltValues.length ? median(tiltValues) : -10;
  const h1h2ProxyDb = h1h2Values.length ? median(h1h2Values) : 0;
  const hnrProxy = hnrValues.length ? median(hnrValues) : 12;
  const lowMidRatio = lowMidRatios.length ? median(lowMidRatios) : 1;

  // Normalizações calibradas:
  // - spectralTiltDb: -10 dB/oct (muito leve/suave) -> -1.5 dB/oct (muito pesada/densa)
  const normTilt = clamp((spectralTiltDb - -10) / 8.5, 0, 1);
  // - h1h2ProxyDb: +9 dB (muito leve/arejada) -> -3 dB (muito pesada/densa)
  const normH1H2 = clamp((9 - h1h2ProxyDb) / 12, 0, 1);
  // - hnrProxy: 8 dB (arejada/suave) -> 24 dB (densa/limpa)
  const normHnr = clamp((hnrProxy - 8) / 16, 0, 1);
  // - lowMidRatio: mais energia grave-média reforça percepção de massa vocal
  const normLowMid = clamp((Math.log10(Math.max(lowMidRatio, 0.1)) - -0.6) / 1.4, 0, 1);

  const opacidadeScore = clamp(
    Math.round((normTilt * 0.42 + normH1H2 * 0.28 + normHnr * 0.22 + normLowMid * 0.08) * 100),
    0,
    100
  );

  // -------------------------
  // Pilar 3: FOCO (Ressonância / Tamanho: 0=escuro/grande, 100=brilhante/pequeno/frontal)
  // -------------------------
  const centroidHz = centroids.length ? median(centroids) : 1000;
  const rolloffHz = rolloffs.length ? median(rolloffs) : 2000;
  const f1EstHz = f1List.length ? median(f1List) : 500;
  const f2EstHz = f2List.length ? median(f2List) : 1400;
  const f3EstHz = f3List.length ? median(f3List) : 2600;
  const brightnessRatio = brightnessRatios.length ? median(brightnessRatios) : 0.2;

  const normCentroid = clamp((centroidHz - 750) / 1150, 0, 1);
  const normRolloff = clamp((rolloffHz - 700) / 1250, 0, 1);
  const normF1 = clamp((f1EstHz - 420) / 300, 0, 1);
  const normF2 = clamp((f2EstHz - 1050) / 720, 0, 1);
  const normF3 = clamp((f3EstHz - 2150) / 1150, 0, 1);
  const normBrightness = clamp((Math.log10(Math.max(brightnessRatio, 0.01)) - -1.55) / 1.25, 0, 1);

  const focoScore = clamp(
    Math.round(
      (normCentroid * 0.35 +
        normRolloff * 0.22 +
        normBrightness * 0.23 +
        normF1 * 0.08 +
        normF2 * 0.07 +
        normF3 * 0.05) *
        100
    ),
    0,
    100
  );

  // -------------------------
  // Pilar 4: FLUTUAÇÃO (Entonação / Prosódia: 0=monótona, 100=muito melódica/expressiva)
  // -------------------------
  const semitones = f0Values.map((hz) => 12 * Math.log2(hz / Math.max(f0Median, 1)));
  const stSorted = semitones.slice().sort((a, b) => a - b);
  const stdSemitones = stdDev(semitones);
  const rangeSemitones = percentile(stSorted, 0.9) - percentile(stSorted, 0.1);
  const iqrSemitones = percentile(stSorted, 0.75) - percentile(stSorted, 0.25);

  // Inclinação nos últimos 20% vozeados
  const tailCount = Math.max(4, Math.floor(voicedFrames.length * 0.2));
  const tailFrames = voicedFrames.slice(-tailCount);
  const slopeFinalHzPerSec = linearRegressionSlope(
    tailFrames.map((f) => f.t),
    tailFrames.map((f) => f.hz)
  );
  const endingType =
    slopeFinalHzPerSec > 18
      ? 'ascendente'
      : slopeFinalHzPerSec < -18
      ? 'descendente'
      : 'estavel';

  // Mudanças de direção melódica por segundo (sobre trilha suavizada)
  const smoothedSt = semitones.map((_, i) => {
    const a = semitones[Math.max(0, i - 1)];
    const b = semitones[i];
    const c = semitones[Math.min(semitones.length - 1, i + 1)];
    return (a + b + c) / 3;
  });
  let lastDir = 0;
  let dirChanges = 0;
  for (let i = 1; i < smoothedSt.length; i++) {
    const delta = smoothedSt[i] - smoothedSt[i - 1];
    if (Math.abs(delta) < 0.08) continue;
    const dir = delta > 0 ? 1 : -1;
    if (lastDir !== 0 && dir !== lastDir) {
      dirChanges++;
    }
    lastDir = dir;
  }
  const voicedDurationSec = Math.max(0.2, voicedFrames.length * (hopSize / sampleRate));
  const directionChangesPerSec = dirChanges / voicedDurationSec;

  const normStdSt = clamp((stdSemitones - 0.45) / 2.0, 0, 1);
  const normRangeSt = clamp((rangeSemitones - 1.3) / 5.2, 0, 1);
  const normIqrSt = clamp((iqrSemitones - 0.65) / 2.8, 0, 1);
  const normDirRate = clamp((directionChangesPerSec - 1.0) / 4.5, 0, 1);

  const flutuacaoScore = clamp(
    Math.round((normStdSt * 0.4 + normRangeSt * 0.35 + normIqrSt * 0.15 + normDirRate * 0.1) * 100),
    0,
    100
  );

  // Avisos de qualidade
  let qualityWarning = null;
  if (durationSec < 1.2) {
    qualityWarning = dspMsg(
      'Gravação curta (< 1,2s). Prefira falar uma frase inteira de 3 a 6 segundos.',
      'Short recording (< 1.2s). Try speaking a full phrase of 3 to 6 seconds.'
    );
  } else if (rmsGlobal < 0.015) {
    qualityWarning = dspMsg(
      'Sinal muito baixo. Aproxime o microfone e fale em volume confortável.',
      'Signal is too quiet. Move closer to the microphone and speak at a comfortable volume.'
    );
  } else if (voicedRatio < 0.18) {
    qualityWarning = dspMsg(
      'Pouca fala detectada no trecho. Evite pausas longas ou ruído de fundo.',
      'Little speech detected in the clip. Avoid long pauses or background noise.'
    );
  } else if (hnrProxy < 5.5) {
    qualityWarning = dspMsg(
      'Ruído de fundo ou soprosidade muito altos detectados; a precisão pode variar.',
      'High background noise or breathiness detected; accuracy may vary.'
    );
  }

  return {
    durationSec: roundTo(durationSec, 2),
    voicedRatio: roundTo(voicedRatio, 3),
    rmsMean: roundTo(rmsGlobal, 4),
    qualityWarning,
    tom: {
      meanHz: roundTo(f0Mean, 1),
      medianHz: roundTo(f0Median, 1),
      minHz: roundTo(f0Min, 1),
      maxHz: roundTo(f0Max, 1),
      rangeHz: roundTo(f0Max - f0Min, 1),
      p10Hz: roundTo(f0P10, 1),
      p90Hz: roundTo(f0P90, 1),
      noteMean: freqToNote(f0Mean),
      pitchTrack,
    },
    opacidade: {
      score: opacidadeScore,
      spectralTiltDb: roundTo(spectralTiltDb, 2),
      h1h2ProxyDb: roundTo(h1h2ProxyDb, 2),
      hnrProxy: roundTo(hnrProxy, 1),
      lowMidRatio: roundTo(lowMidRatio, 2),
    },
    foco: {
      score: focoScore,
      centroidHz: roundTo(centroidHz, 1),
      rolloffHz: roundTo(rolloffHz, 1),
      f1EstHz: roundTo(f1EstHz, 1),
      f2EstHz: roundTo(f2EstHz, 1),
      f3EstHz: roundTo(f3EstHz, 1),
      brightnessRatio: roundTo(brightnessRatio, 3),
    },
    flutuacao: {
      score: flutuacaoScore,
      stdSemitones: roundTo(stdSemitones, 2),
      rangeSemitones: roundTo(rangeSemitones, 2),
      iqrSemitones: roundTo(iqrSemitones, 2),
      slopeFinalHzPerSec: roundTo(slopeFinalHzPerSec, 1),
      endingType,
      directionChangesPerSec: roundTo(directionChangesPerSec, 2),
    },
    spectrum,
  };
}
