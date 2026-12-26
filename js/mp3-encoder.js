/**
 * Codificação real de áudio mono em MP3 no navegador usando `lamejs`
 * carregado localmente via `./js/vendor/lame.min.js` (100% offline, sem CDN).
 */

const MP3_BLOCK_SIZE = 1152;
const FILENAME_PREFIX = 'catalogo-de-voz';
const FILENAME_EXT = '.mp3';
const MAX_FILENAME_LENGTH = 72;

/**
 * Converte amostras Float32 (-1..1) em Int16 (-32768..32767) com clamp seguro.
 * @param {Float32Array} samples
 * @returns {Int16Array}
 */
function floatToInt16(samples) {
  const length = samples.length;
  const pcm = new Int16Array(length);

  for (let i = 0; i < length; i++) {
    const raw = samples[i];
    const clamped = Number.isFinite(raw) ? Math.max(-1, Math.min(1, raw)) : 0;
    pcm[i] = clamped < 0 ? Math.round(clamped * 0x8000) : Math.round(clamped * 0x7fff);
  }

  return pcm;
}

/**
 * Codifica amostras PCM mono (`Float32Array` em -1..1) em um `Blob` MP3 real (`audio/mpeg`).
 * Requer `globalThis.lamejs.Mp3Encoder` carregado previamente.
 *
 * @param {Float32Array} samples
 * @param {number} sampleRate
 * @param {number} [kbps=128]
 * @returns {Blob}
 */
export function encodeSamplesToMp3Blob(samples, sampleRate, kbps = 128) {
  const lame = globalThis.lamejs;
  if (!lame || typeof lame.Mp3Encoder !== 'function') {
    throw new Error(
      'Codificador MP3 (lamejs) não foi carregado. Verifique se ./js/vendor/lame.min.js está incluído. / ' +
        'MP3 encoder (lamejs) is not loaded. Make sure ./js/vendor/lame.min.js is included.'
    );
  }

  if (!samples || typeof samples.length !== 'number' || samples.length === 0) {
    throw new Error('Nenhuma amostra de áudio disponível para codificar em MP3. / No audio samples to encode.');
  }

  const rate = Math.round(Number(sampleRate));
  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error('Taxa de amostragem inválida para codificação MP3. / Invalid sample rate for MP3 encoding.');
  }

  const bitrate = Math.round(Number(kbps)) || 128;
  const pcm = floatToInt16(samples);
  const encoder = new lame.Mp3Encoder(1, rate, bitrate);

  /** @type {Uint8Array[]} */
  const mp3Chunks = [];

  for (let i = 0; i < pcm.length; i += MP3_BLOCK_SIZE) {
    const chunk = pcm.subarray(i, Math.min(i + MP3_BLOCK_SIZE, pcm.length));
    const encoded = encoder.encodeBuffer(chunk);
    if (encoded && encoded.length > 0) {
      mp3Chunks.push(new Uint8Array(encoded));
    }
  }

  const tail = encoder.flush();
  if (tail && tail.length > 0) {
    mp3Chunks.push(new Uint8Array(tail));
  }

  return new Blob(mp3Chunks, { type: 'audio/mpeg' });
}

/**
 * Extrai a data no formato YYYY-MM-DD a partir de uma string ISO (ou fallback vazio).
 * @param {string} [createdAtIso]
 * @returns {string}
 */
function extractDatePart(createdAtIso) {
  if (typeof createdAtIso !== 'string' || !createdAtIso.trim()) {
    return '';
  }

  const match = createdAtIso.trim().match(/^(\d{4}-\d{2}-\d{2})/);
  if (match) {
    return match[1];
  }

  const parsed = new Date(createdAtIso);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }

  return '';
}

/**
 * Normaliza um rótulo em slug ASCII seguro para nome de arquivo.
 * @param {string} label
 * @returns {string}
 */
function slugifyLabel(label) {
  if (typeof label !== 'string') {
    return '';
  }

  return label
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Gera um nome de arquivo MP3 seguro e legível, sempre terminando em `.mp3`
 * e limitado a ~72 caracteres.
 *
 * Exemplo: `catalogo-de-voz-minha-gravacao-2026-12-26.mp3`
 *
 * @param {string} [label]
 * @param {string} [createdAtIso]
 * @returns {string}
 */
export function makeSafeMp3Filename(label, createdAtIso) {
  const datePart = extractDatePart(createdAtIso);
  const rawSlug = slugifyLabel(label) || 'gravacao';

  const reservedSuffix = datePart ? `-${datePart}${FILENAME_EXT}` : FILENAME_EXT;
  const maxSlugLength = Math.max(8, MAX_FILENAME_LENGTH - FILENAME_PREFIX.length - 1 - reservedSuffix.length);
  const safeSlug = rawSlug.slice(0, maxSlugLength).replace(/-+$/g, '') || 'gravacao';

  return `${FILENAME_PREFIX}-${safeSlug}${reservedSuffix}`;
}
