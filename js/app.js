/**
 * app.js
 * Controlador principal da aplicação Catálogo de Voz.
 */

import {
  PILLARS,
  GOAL_PRESETS,
  GENERIC_PHRASES,
  VOCAL_HEALTH_TIPS,
  REFERENCES,
} from './knowledge-base.js';

import {
  recordFromMicrophone,
  decodeAudioFile,
  generateDemoVoice,
  analyzeAudioBuffer,
} from './audio-dsp.js';

import {
  loadProfile,
  saveProfile,
  getEffectiveTargets,
  classifyVoice,
  loadCatalog,
  addCatalogEntry,
  deleteCatalogEntry,
  clearCatalog,
  exportCatalogJSON,
  exportCatalogCSV,
  buildCatalogReportText,
} from './catalog-store.js';

import {
  drawRadarChart,
  drawPitchContourChart,
  drawSpectrumChart,
} from './charts.js';

import {
  getLang,
  setLang,
  t,
  localizeDemoLabel,
  localizePillar,
  localizePreset,
  localizePhrases,
  localizeBandLabel,
  localizeOverallLabel,
  localizeHealthTip,
  localizeExercise,
  localizeReference,
  applyStaticDOMTranslations,
} from './i18n.js';

import {
  saveEntryAudio,
  getEntryAudio,
  deleteEntryAudio,
  clearAllEntryAudio,
  getAvailableAudioIds,
} from './audio-store.js';

import {
  encodeSamplesToMp3Blob,
  makeSafeMp3Filename,
} from './mp3-encoder.js';

const THEME_STORAGE_KEY = 'catalogo-voz-theme';
const PILLAR_KEYS = ['tom', 'opacidade', 'foco', 'flutuacao'];
const DEMO_LABELS = {
  grave_densa: 'Demo: Grave & densa',
  androgina_equilibrada: 'Demo: Andrógina equilibrada',
  feminina_brilhante: 'Demo: Feminina brilhante',
  feminina_suave: 'Demo: Feminina suave',
};

const state = {
  profile: loadProfile(),
  catalog: loadCatalog(),
  audioIds: new Set(),
  detailAudioObjectUrl: null,
  activeDetailEntryId: null,
  activeTab: 'analisar',
  selectedPhraseId: null,
  currentAudio: null, // { samples, sampleRate, durationSec, sourceType, label, objectUrl, blob }
  currentMetrics: null,
  currentAssessment: null,
  recorder: null,
  isRecording: false,
  isLoadingDemo: false,
  currentDemoPresetId: null,
  compareIds: [],
  searchQuery: '',
  filterGoal: 'all',
  draftTargets: null,
  draftGoalPresetId: null,
  resizeTimer: null,
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(url) {
  const raw = String(url ?? '').trim();
  if (/^https?:\/\//i.test(raw)) return raw;
  return '#';
}

function formatTimer(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

function formatDatePtBr(isoString) {
  try {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return t('date_unavailable');
    const locale = getLang() === 'en' ? 'en-US' : 'pt-BR';
    return new Intl.DateTimeFormat(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return String(isoString ?? '');
  }
}

function sourceTypeLabel(sourceType) {
  if (sourceType === 'mic') return t('source_mic');
  if (sourceType === 'upload') return t('source_upload');
  if (sourceType === 'demo') return t('source_demo');
  return t('source_sample');
}

function statusBadgeLabel(status) {
  switch (status) {
    case 'alinhado':
      return t('status_alinhado');
    case 'proximo':
      return t('status_proximo');
    case 'abaixo':
      return t('status_abaixo');
    case 'acima':
      return t('status_acima');
    default:
      return status || '—';
  }
}

function directionLabel(direction) {
  if (direction === 'aumentar') return t('dir_aumentar');
  if (direction === 'diminuir') return t('dir_diminuir');
  return t('dir_manter');
}

function getGoalPresetList() {
  const raw = Array.isArray(GOAL_PRESETS) ? GOAL_PRESETS : Object.values(GOAL_PRESETS || {});
  return raw.map((p) => localizePreset(p));
}

function getGoalName(presetId) {
  const list = getGoalPresetList();
  const found = list.find((p) => p.id === presetId);
  return found ? found.nome : t('custom_goal_name');
}

function cloneTargets(targets) {
  const out = {};
  for (const key of PILLAR_KEYS) {
    const t = targets?.[key] || { min: 0, max: 100, ideal: 50 };
    out[key] = {
      min: Number(t.min),
      max: Number(t.max),
      ideal: Number(t.ideal),
    };
  }
  return out;
}

function showToast(message, variant = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const variantClass =
    variant === 'success' ? ' is-success' : variant === 'error' ? ' is-error' : '';
  toast.className = `toast${variantClass}`;
  toast.setAttribute('role', variant === 'error' ? 'alert' : 'status');
  toast.textContent = message;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
    setTimeout(() => toast.remove(), 220);
  }, 3600);
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ============================================================================
 * TEMA CLARO / ESCURO
 * ========================================================================== */

function getCurrentTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Sem persistência disponível
  }
  const btn = document.getElementById('btn-theme');
  if (btn) {
    btn.setAttribute(
      'aria-label',
      theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'
    );
    btn.setAttribute('title', theme === 'dark' ? 'Tema claro' : 'Tema escuro');
  }
  // Redesenha os gráficos com as cores do novo tema
  requestAnimationFrame(() => redrawCharts());
}

function setupTheme() {
  const current = getCurrentTheme();
  const btn = document.getElementById('btn-theme');
  if (btn) {
    btn.setAttribute(
      'aria-label',
      current === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'
    );
    btn.addEventListener('click', () => {
      applyTheme(getCurrentTheme() === 'dark' ? 'light' : 'dark');
    });
  }
}

/* ============================================================================
 * NAVEGAÇÃO POR ABAS (ARIA)
 * ========================================================================== */

function activateTab(tabName, { focusTab = false } = {}) {
  const tabButtons = Array.from(document.querySelectorAll('.tab-btn[data-tab]'));
  const panels = Array.from(document.querySelectorAll('.tab-panel'));

  state.activeTab = tabName;

  tabButtons.forEach((btn) => {
    const isActive = btn.dataset.tab === tabName;
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
    btn.setAttribute('tabindex', isActive ? '0' : '-1');
    if (isActive && focusTab) btn.focus();
  });

  panels.forEach((panel) => {
    const shouldShow = panel.id === `panel-${tabName}`;
    panel.hidden = !shouldShow;
  });

  if (tabName === 'analisar' && state.currentAssessment) {
    requestAnimationFrame(() => redrawCharts());
  }
  if (tabName === 'catalogo') {
    renderCatalog();
  }
}

function setupTabs() {
  const tabButtons = Array.from(document.querySelectorAll('.tab-btn[data-tab]'));
  tabButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn.dataset.tab));
    btn.addEventListener('keydown', (e) => {
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabButtons.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabButtons.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        activateTab(tabButtons[nextIdx].dataset.tab, { focusTab: true });
      }
    });
  });
}

/* ============================================================================
 * CABEÇALHO E OBJETIVO ATIVO
 * ========================================================================== */

function updateActiveGoalBadge() {
  const badge = document.getElementById('active-goal-badge');
  if (badge) {
    badge.textContent = getGoalName(state.profile.goalPresetId);
  }
}

function updateCatalogCountBadge() {
  const countEl = document.getElementById('catalog-count');
  if (countEl) {
    countEl.textContent = String(state.catalog.length);
  }
}

/* ============================================================================
 * FRASES GENÉRICAS
 * ========================================================================== */

function populatePhrasesSelect() {
  const select = document.getElementById('phrase-select');
  const phrases = localizePhrases(GENERIC_PHRASES);
  if (!select || !Array.isArray(phrases) || phrases.length === 0) return;

  select.innerHTML = phrases.map(
    (p) => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.titulo)}</option>`
  ).join('');
}

function selectPhraseById(id) {
  const phrases = localizePhrases(GENERIC_PHRASES);
  const phrase = phrases.find((p) => p.id === id) || phrases[0];
  if (!phrase) return;
  state.selectedPhraseId = phrase.id;

  const select = document.getElementById('phrase-select');
  const textarea = document.getElementById('phrase-text');
  const badge = document.getElementById('phrase-focus-badge');

  if (select) select.value = phrase.id;
  if (textarea) textarea.value = phrase.texto;
  if (badge) {
    const shortFocus =
      phrase.duracaoSugeridaSeg
        ? (getLang() === 'en' ? `Tip: ~${phrase.duracaoSugeridaSeg}s` : `Sugestão: ~${phrase.duracaoSugeridaSeg}s`)
        : (getLang() === 'en' ? 'Phonetic balance' : 'Equilíbrio fonético');
    badge.textContent = shortFocus;
    badge.title = phrase.focoFonetico || '';
  }
}

function setupPhrases() {
  const select = document.getElementById('phrase-select');
  const randomBtn = document.getElementById('btn-random-phrase');
  const phrases = localizePhrases(GENERIC_PHRASES);
  if (!select || !Array.isArray(phrases) || phrases.length === 0) return;

  populatePhrasesSelect();
  selectPhraseById(phrases[0].id);

  select.addEventListener('change', () => {
    selectPhraseById(select.value);
  });

  if (randomBtn) {
    randomBtn.addEventListener('click', () => {
      const list = localizePhrases(GENERIC_PHRASES);
      if (list.length <= 1) return;
      const others = list.filter((p) => p.id !== state.selectedPhraseId);
      const picked = others[Math.floor(Math.random() * others.length)];
      selectPhraseById(picked.id);
      showToast(getLang() === 'en' ? 'New phrase picked!' : 'Nova frase sorteada!', 'info');
    });
  }
}

/* ============================================================================
 * ÁUDIO, GRAVAÇÃO, UPLOAD E DEMOS
 * ========================================================================== */

function setPreviewAudio(blob, defaultLabel) {
  const wrapper = document.getElementById('audio-preview-wrapper');
  const audioEl = document.getElementById('audio-preview');
  const labelInput = document.getElementById('entry-label-input');

  if (state.currentAudio?.objectUrl) {
    URL.revokeObjectURL(state.currentAudio.objectUrl);
  }

  const objectUrl = blob ? URL.createObjectURL(blob) : null;
  if (audioEl && objectUrl) {
    audioEl.src = objectUrl;
    audioEl.load();
  }
  if (wrapper) {
    wrapper.hidden = !objectUrl;
  }
  if (labelInput && defaultLabel) {
    labelInput.value = defaultLabel;
  }
  return objectUrl;
}

function runAnalysis({ samples, sampleRate, sourceType, label, objectUrl, blob = null, skipResultsScroll = false }) {
  try {
    const metrics = analyzeAudioBuffer(samples, sampleRate);
    const assessment = classifyVoice(metrics, state.profile, getLang());

    state.currentAudio = {
      samples,
      sampleRate,
      durationSec: metrics.durationSec,
      sourceType,
      label,
      objectUrl,
      blob,
    };
    state.currentMetrics = metrics;
    state.currentAssessment = assessment;
    if (sourceType !== 'demo') {
      state.currentDemoPresetId = null;
    }

    renderAnalysisResults(metrics, assessment, { scroll: !skipResultsScroll });
    return true;
  } catch (err) {
    console.error('Analysis error:', err);
    showToast(err?.message || t('analysis_error'), 'error');
    return false;
  }
}

function setRecordingUI(isRecording, statusText) {
  const btn = document.getElementById('btn-record');
  const statusEl = document.getElementById('record-status');
  const meterBar = document.getElementById('mic-level-bar');

  state.isRecording = isRecording;
  if (btn) {
    btn.classList.toggle('is-recording', isRecording);
    const textSpan = btn.querySelector('span:last-child');
    if (textSpan) {
      textSpan.textContent = isRecording ? t('btn_record_stop') : t('btn_record_start');
    }
  }
  if (statusEl && statusText) {
    statusEl.textContent = statusText;
  }
  if (!isRecording && meterBar) {
    meterBar.style.width = '0%';
  }
}

async function handleRecordToggle() {
  const timerEl = document.getElementById('record-timer');
  const meterBar = document.getElementById('mic-level-bar');

  if (state.isRecording && state.recorder) {
    setRecordingUI(false, t('recording_finishing'));
    try {
      const blob = await state.recorder.stop();
      state.recorder = null;
      const decoded = await decodeAudioFile(blob);
      const label = `${t('recording_label_prefix')} ${new Intl.DateTimeFormat(
        getLang() === 'en' ? 'en-US' : 'pt-BR',
        {
          hour: '2-digit',
          minute: '2-digit',
        }
      ).format(new Date())}`;
      const objectUrl = setPreviewAudio(blob, label);
      const ok = runAnalysis({
        samples: decoded.samples,
        sampleRate: decoded.sampleRate,
        sourceType: 'mic',
        label,
        objectUrl,
        blob,
      });
      if (ok) {
        setRecordingUI(false, t('recording_done'));
        showToast(t('analysis_complete'), 'success');
      } else {
        setRecordingUI(false, t('recording_failed'));
      }
    } catch (err) {
      state.recorder = null;
      setRecordingUI(false, err?.message || t('recording_finish_err'));
      showToast(err?.message || t('recording_finish_err'), 'error');
    }
    return;
  }

  try {
    if (timerEl) timerEl.textContent = '00:00';
    setRecordingUI(true, t('recording_active'));

    state.recorder = await recordFromMicrophone({
      maxDurationSec: 25,
      onLevel: (level) => {
        if (meterBar) {
          const pct = Math.min(100, Math.max(0, Math.round(level * 140)));
          meterBar.style.width = `${pct}%`;
        }
      },
      onTick: (elapsedSec) => {
        if (timerEl) timerEl.textContent = formatTimer(elapsedSec);
      },
    });
  } catch (err) {
    state.recorder = null;
    const msg = err?.message || t('mic_err');
    setRecordingUI(false, msg);
    showToast(msg, 'error');
  }
}

async function handleAudioFile(file) {
  if (!file) return;
  if (!file.type.startsWith('audio/') && !/\.(wav|mp3|ogg|m4a|webm|aac|flac)$/i.test(file.name)) {
    showToast(t('file_invalid'), 'error');
    return;
  }

  try {
    showToast(t('file_decoding'), 'info');
    const decoded = await decodeAudioFile(file);
    const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 60);
    const objectUrl = setPreviewAudio(file, cleanName);
    const ok = runAnalysis({
      samples: decoded.samples,
      sampleRate: decoded.sampleRate,
      sourceType: 'upload',
      label: cleanName,
      objectUrl,
      blob: file,
    });
    if (ok) {
      showToast(t('file_done'), 'success');
    }
  } catch (err) {
    console.error('Audio file error:', err);
    showToast(err?.message || t('file_error'), 'error');
  }
}

async function handleDemoPreset(presetId) {
  if (!presetId || state.isLoadingDemo) return;

  const lang = getLang() === 'en' ? 'en' : 'pt-BR';
  const label = localizeDemoLabel(presetId) || DEMO_LABELS[presetId] || `Demo: ${presetId}`;
  const DEMO_AUDIO_VERSION = 'gemini-3.8';
  const url = `./assets/demo/${lang}/${presetId}.mp3?v=${DEMO_AUDIO_VERSION}`;
  const chips = Array.from(document.querySelectorAll('.demo-chip[data-demo]'));

  state.isLoadingDemo = true;
  chips.forEach((chip) => {
    const isTarget = chip.dataset.demo === presetId;
    chip.classList.toggle('is-active', isTarget);
    chip.disabled = true;
    if (isTarget) {
      chip.setAttribute('aria-busy', 'true');
    } else {
      chip.removeAttribute('aria-busy');
    }
  });

  try {
    showToast(t('demo_loading', { label }), 'info');

    let audioBlob = null;
    let samples = null;
    let sampleRate = null;

    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} ao carregar ${url}`);
      }
      const blob = await res.blob();
      const decoded = await decodeAudioFile(blob);
      audioBlob = blob;
      samples = decoded.samples;
      sampleRate = decoded.sampleRate;
    } catch (err) {
      console.warn(
        `[Catálogo de Voz] Falha ao carregar ou decodificar áudio demo real "${presetId}" (${url}); usando fallback sintético:`,
        err
      );
      const demo = generateDemoVoice(presetId);
      audioBlob = demo.wavBlob;
      samples = demo.samples;
      sampleRate = demo.sampleRate;
    }

    // setPreviewAudio revoga o objectUrl anterior (se existir) e cria um novo para o player
    const objectUrl = setPreviewAudio(audioBlob, label);
    state.currentDemoPresetId = presetId;

    const ok = runAnalysis({
      samples,
      sampleRate,
      sourceType: 'demo',
      label,
      objectUrl,
      blob: audioBlob,
      skipResultsScroll: true,
    });

    if (ok) {
      showToast(t('demo_analyzed', { label }), 'success');
      const previewWrapper = document.getElementById('audio-preview-wrapper');
      if (previewWrapper) {
        const reduced =
          typeof window !== 'undefined' &&
          window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        requestAnimationFrame(() => {
          const header = document.querySelector('.site-header');
          const headerOffset = header ? header.getBoundingClientRect().height + 16 : 24;
          const top =
            previewWrapper.getBoundingClientRect().top + window.scrollY - headerOffset;
          window.scrollTo({
            top: Math.max(0, top),
            behavior: reduced ? 'auto' : 'smooth',
          });
        });
      }
    }
  } catch (err) {
    console.error('Demo preset error:', err);
    showToast(err?.message || t('analysis_error'), 'error');
  } finally {
    state.isLoadingDemo = false;
    chips.forEach((chip) => {
      chip.disabled = false;
      chip.removeAttribute('aria-busy');
    });
  }
}

function setupCaptureControls() {
  const recordBtn = document.getElementById('btn-record');
  if (recordBtn) {
    recordBtn.addEventListener('click', handleRecordToggle);
  }

  const fileInput = document.getElementById('audio-file-input');
  if (fileInput) {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (file) handleAudioFile(file);
      fileInput.value = '';
    });
  }

  const dropzone = document.getElementById('dropzone');
  if (dropzone) {
    ['dragenter', 'dragover'].forEach((evtName) => {
      dropzone.addEventListener(evtName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.add('is-dragover');
      });
    });
    ['dragleave', 'drop'].forEach((evtName) => {
      dropzone.addEventListener(evtName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropzone.classList.remove('is-dragover');
      });
    });
    dropzone.addEventListener('drop', (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (file) handleAudioFile(file);
    });
  }

  const demoRow = document.getElementById('demo-presets-row');
  if (demoRow) {
    demoRow.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-demo]');
      if (!chip) return;
      handleDemoPreset(chip.dataset.demo);
    });
  }

  const reanalyzeBtn = document.getElementById('btn-reanalyze');
  if (reanalyzeBtn) {
    reanalyzeBtn.addEventListener('click', () => {
      if (!state.currentAudio) {
        showToast(t('reanalyze_empty'), 'info');
        return;
      }
      runAnalysis(state.currentAudio);
      showToast(t('reanalyze_done'), 'success');
    });
  }
}

/* ============================================================================
 * RENDERIZAÇÃO DOS RESULTADOS E GRÁFICOS
 * ========================================================================== */

function redrawCharts() {
  if (!state.currentMetrics || !state.currentAssessment) return;
  const radarCanvas = document.getElementById('radar-chart');
  const pitchCanvas = document.getElementById('pitch-chart');
  const spectrumCanvas = document.getElementById('spectrum-chart');

  const targets = getEffectiveTargets(state.profile);

  drawRadarChart(radarCanvas, state.currentAssessment);
  drawPitchContourChart(
    pitchCanvas,
    state.currentMetrics.tom?.pitchTrack || [],
    targets.tom
  );
  drawSpectrumChart(
    spectrumCanvas,
    state.currentMetrics.spectrum || [],
    state.currentMetrics.foco
  );
}

function getScaleBoundsForPillar(pillarId) {
  if (pillarId === 'tom') return { min: 80, max: 300, unit: 'Hz' };
  return { min: 0, max: 100, unit: '' };
}

function toBarPercent(pillarId, val) {
  const { min, max } = getScaleBoundsForPillar(pillarId);
  return Math.max(0, Math.min(100, ((Number(val) - min) / (max - min)) * 100));
}

function renderPillarCards(assessment) {
  const grid = document.getElementById('pillar-cards-grid');
  if (!grid || !assessment?.pillars) return;

  grid.innerHTML = PILLAR_KEYS.map((key) => {
    const p = assessment.pillars[key];
    const meta = localizePillar(key, PILLARS[key] || {});
    if (!p) return '';

    const bounds = getScaleBoundsForPillar(key);
    const zoneStart = toBarPercent(key, p.targetMin);
    const zoneEnd = toBarPercent(key, p.targetMax);
    const zoneWidth = Math.max(2, zoneEnd - zoneStart);
    const idealPos = toBarPercent(key, p.targetIdeal);
    const markerPos = toBarPercent(key, p.value);
    const unitSuffix = key === 'tom' ? ' Hz' : '';
    const isEn = getLang() === 'en';
    const targetLabel = isEn ? 'Target' : 'Meta';
    const classLabel = localizeBandLabel(p.classificationLabel);

    return `
      <article class="pillar-card" data-pillar="${escapeHtml(key)}">
        <div class="pillar-card-head">
          <div>
            <div class="pillar-name">
              <span class="pillar-dot pillar-dot-${escapeHtml(key)}" aria-hidden="true"></span>
              <span>${escapeHtml(meta.nome || p.nome)}</span>
            </div>
            <div class="pillar-subtitle">${escapeHtml(meta.nomeIngles || '')}</div>
          </div>
          <span class="status-badge status-${escapeHtml(p.status)}">${escapeHtml(statusBadgeLabel(p.status))}</span>
        </div>

        <div class="pillar-metric-row">
          <span class="pillar-value mono">${escapeHtml(p.displayValue)}</span>
          <span class="pillar-class-label">${escapeHtml(classLabel)}</span>
        </div>

        <div class="target-bar-wrapper" aria-label="${isEn ? 'Current position relative to target range for' : 'Posição atual em relação à faixa-alvo de'} ${escapeHtml(meta.nome || p.nome)}">
          <div class="target-bar-track">
            <div class="target-bar-zone" style="left: ${zoneStart.toFixed(1)}%; width: ${zoneWidth.toFixed(1)}%;"></div>
            <div class="target-bar-ideal" style="left: ${idealPos.toFixed(1)}%;" title="Ideal: ${escapeHtml(Math.round(p.targetIdeal))}${unitSuffix}"></div>
            <div class="target-bar-marker" style="left: ${markerPos.toFixed(1)}%;" title="${isEn ? 'Current' : 'Atual'}: ${escapeHtml(p.displayValue)}"></div>
          </div>
          <div class="target-bar-scale">
            <span>${bounds.min}${unitSuffix}</span>
            <span>${targetLabel}: ${escapeHtml(Math.round(p.targetMin))}–${escapeHtml(Math.round(p.targetMax))}${unitSuffix}</span>
            <span>${bounds.max}${unitSuffix}</span>
          </div>
        </div>

        <p class="pillar-feedback">${escapeHtml(p.feedbackResumo)}</p>
        <p class="pillar-action-tip">
          <strong>${escapeHtml(p.deltaText || '')}</strong>
          ${p.recomendacaoAcao ? ` — ${escapeHtml(p.recomendacaoAcao)}` : ''}
        </p>
      </article>
    `;
  }).join('');
}

function renderImprovementPlan(assessment) {
  const container = document.getElementById('improvement-plan-container');
  if (!container || !assessment?.pillars) return;

  const order = Array.isArray(assessment.priorityOrder) && assessment.priorityOrder.length > 0
    ? assessment.priorityOrder
    : PILLAR_KEYS;

  container.innerHTML = order
    .map((key, index) => {
      const p = assessment.pillars[key];
      const meta = localizePillar(key, PILLARS[key] || {});
      if (!p) return '';

      const exercises = Array.isArray(p.exercises) ? p.exercises : [];
      const priorityLabel =
        index === 0 ? t('priority_main') : t('priority_n', { n: index + 1 });

      const exercisesHtml =
        exercises.length === 0
          ? `<p class="card-description">${escapeHtml(t('exercise_empty'))}</p>`
          : exercises
              .map((rawEx) => {
                const ex = localizeExercise(rawEx);
                return `
            <div class="exercise-card">
              <div class="card-header-row">
                <h4 class="card-title">${escapeHtml(ex.titulo)}</h4>
                <span class="meta-chip">${escapeHtml(ex.duracao || '')}${ex.dificuldade ? ` · ${escapeHtml(ex.dificuldade)}` : ''}</span>
              </div>
              <ol class="plan-steps">
                ${(ex.passos || []).map((step) => `<li>${escapeHtml(step)}</li>`).join('')}
              </ol>
              ${ex.dicaSeguranca ? `<p class="plan-safety"><strong>${escapeHtml(t('safety_label'))}</strong> ${escapeHtml(ex.dicaSeguranca)}</p>` : ''}
              ${ex.fonte ? `<p class="plan-source">${escapeHtml(t('source_label'))} ${escapeHtml(ex.fonte)}</p>` : ''}
            </div>
          `;
              })
              .join('');

      return `
        <article class="plan-item" data-pillar="${escapeHtml(key)}">
          <div class="plan-item-header">
            <div>
              <span class="step-label">${escapeHtml(priorityLabel)}</span>
              <h4 class="plan-item-title">
                <span class="pillar-dot pillar-dot-${escapeHtml(key)}" aria-hidden="true"></span>
                ${escapeHtml(meta.nome || p.nome)}
              </h4>
            </div>
            <div style="display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;">
              <span class="meta-chip">${escapeHtml(directionLabel(p.direction))}</span>
              <span class="status-badge status-${escapeHtml(p.status)}">${escapeHtml(statusBadgeLabel(p.status))}</span>
            </div>
          </div>
          ${p.recomendacaoAcao ? `<p class="card-description">${escapeHtml(p.recomendacaoAcao)}</p>` : ''}
          ${exercisesHtml}
        </article>
      `;
    })
    .join('');
}

function renderAnalysisResults(metrics, assessment) {
  const section = document.getElementById('analysis-results');
  const warningEl = document.getElementById('quality-warning');
  const scoreEl = document.getElementById('result-overall-score');
  const labelEl = document.getElementById('result-overall-label');
  const summaryEl = document.getElementById('result-overall-summary');
  const durationEl = document.getElementById('result-duration');
  const voicedEl = document.getElementById('result-voiced-ratio');

  if (warningEl) {
    if (metrics.qualityWarning) {
      warningEl.textContent = metrics.qualityWarning;
      warningEl.hidden = false;
    } else {
      warningEl.textContent = '';
      warningEl.hidden = true;
    }
  }

  if (scoreEl) scoreEl.textContent = String(Math.round(assessment.overallScore));
  if (labelEl) {
    labelEl.textContent = localizeOverallLabel(assessment.overallLabel) || (getLang() === 'en' ? 'Analysis complete' : 'Análise concluída');
  }
  if (summaryEl) summaryEl.textContent = assessment.overallSummary || '';
  if (durationEl) durationEl.textContent = `${Number(metrics.durationSec || 0).toFixed(1)}s`;
  if (voicedEl) voicedEl.textContent = `${Math.round((metrics.voicedRatio || 0) * 100)}%`;

  renderPillarCards(assessment);
  renderImprovementPlan(assessment);

  if (section) {
    section.hidden = false;
  }

  requestAnimationFrame(() => {
    redrawCharts();
    if (scroll && section) {
      const hasWarning = warningEl && !warningEl.hidden;
      const target = hasWarning ? warningEl : section.querySelector('.summary-card') || section;
      const header = document.querySelector('.site-header');
      const headerOffset = header ? header.getBoundingClientRect().height + 16 : 24;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: reduced ? 'auto' : 'smooth',
      });
    }
  });
}

function setupResultActions() {
  const saveBtn = document.getElementById('btn-save-catalog');
  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      if (!state.currentMetrics || !state.currentAssessment) {
        showToast(t('save_need_analysis'), 'info');
        return;
      }
      const labelInput = document.getElementById('entry-label-input');
      const notesInput = document.getElementById('entry-notes-input');
      const phraseEl = document.getElementById('phrase-text');

      const label =
        labelInput?.value.trim() ||
        state.currentAudio?.label ||
        `${t('default_entry_prefix')} ${state.catalog.length + 1}`;
      const notes = notesInput?.value.trim() || '';
      const phraseText = phraseEl?.value.trim() || '';
      const audioBlob = state.currentAudio?.blob || null;

      const newEntry = addCatalogEntry({
        label,
        phraseText,
        sourceType: state.currentAudio?.sourceType || 'demo',
        goalName: getGoalName(state.profile.goalPresetId),
        metrics: state.currentMetrics,
        assessment: state.currentAssessment,
        notes,
        hasAudio: Boolean(audioBlob),
        audioMime: audioBlob?.type || '',
      });

      if (audioBlob) {
        try {
          const saved = await saveEntryAudio(newEntry.id, audioBlob, {
            mimeType: audioBlob.type || 'audio/webm',
          });
          if (saved) {
            state.audioIds.add(newEntry.id);
          }
        } catch (err) {
          console.warn('Não foi possível salvar áudio no IndexedDB:', err);
        }
      }

      state.catalog = loadCatalog();
      updateCatalogCountBadge();
      if (notesInput) notesInput.value = '';
      showToast(t('saved_to_catalog', { label: newEntry.label }), 'success');
    });
  }

  const copyBtn = document.getElementById('btn-copy-report');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      if (!state.currentMetrics || !state.currentAssessment) {
        showToast(t('copy_need_analysis'), 'info');
        return;
      }
      const entryLike = {
        label: document.getElementById('entry-label-input')?.value.trim() || t('current_word'),
        createdAt: new Date().toISOString(),
        sourceType: state.currentAudio?.sourceType || 'demo',
        goalName: getGoalName(state.profile.goalPresetId),
        phraseText: document.getElementById('phrase-text')?.value.trim() || '',
        notes: document.getElementById('entry-notes-input')?.value.trim() || '',
        metrics: state.currentMetrics,
        assessment: state.currentAssessment,
      };
      const report = buildCatalogReportText(entryLike, getLang());
      try {
        await navigator.clipboard.writeText(report);
        showToast(t('report_copied'), 'success');
      } catch {
        showToast(t('report_copy_failed'), 'error');
      }
    });
  }
}

/* ============================================================================
 * CATÁLOGO DE VOZ, COMPARAÇÃO E DETALHES
 * ========================================================================== */

function populateGoalFilterOptions() {
  const select = document.getElementById('catalog-filter-goal');
  if (!select) return;

  const currentVal = state.filterGoal;
  const goals = new Set();
  getGoalPresetList().forEach((g) => {
    if (g.nome) goals.add(g.nome);
  });
  state.catalog.forEach((e) => {
    if (e.goalName) goals.add(e.goalName);
  });

  select.innerHTML =
    `<option value="all">${escapeHtml(t('filter_all_goals'))}</option>` +
    Array.from(goals)
      .map((g) => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`)
      .join('');

  select.value = Array.from(goals).includes(currentVal) ? currentVal : 'all';
}

function getFilteredCatalog() {
  const q = state.searchQuery.trim().toLowerCase();
  return state.catalog.filter((entry) => {
    if (state.filterGoal !== 'all' && entry.goalName !== state.filterGoal) {
      return false;
    }
    if (!q) return true;
    const hay = `${entry.label || ''} ${entry.phraseText || ''} ${entry.notes || ''} ${entry.goalName || ''}`.toLowerCase();
    return hay.includes(q);
  });
}

function renderComparisonBox() {
  const box = document.getElementById('catalog-compare-box');
  const content = document.getElementById('compare-content');
  if (!box || !content) return;

  // Mantém apenas IDs que ainda existem no catálogo
  state.compareIds = state.compareIds.filter((id) => state.catalog.some((e) => e.id === id));

  if (state.compareIds.length !== 2) {
    box.hidden = true;
    content.innerHTML = '';
    return;
  }

  const entryA = state.catalog.find((e) => e.id === state.compareIds[0]);
  const entryB = state.catalog.find((e) => e.id === state.compareIds[1]);
  if (!entryA || !entryB) {
    box.hidden = true;
    return;
  }

  // Ordena cronologicamente (A = mais antiga, B = mais recente)
  const [older, newer] =
    new Date(entryA.createdAt).getTime() <= new Date(entryB.createdAt).getTime()
      ? [entryA, entryB]
      : [entryB, entryA];

  const rows = PILLAR_KEYS.map((key) => {
    const pOld = older.assessment?.pillars?.[key];
    const pNew = newer.assessment?.pillars?.[key];
    const valOld = Number(pOld?.value ?? 0);
    const valNew = Number(pNew?.value ?? 0);
    const diff = valNew - valOld;
    const unit = key === 'tom' ? ' Hz' : ` ${t('pts_unit')}`;
    const diffFormatted = `${diff > 0 ? '+' : ''}${Math.round(diff)}${unit}`;
    const name = localizePillar(key, PILLARS[key])?.nome || key;

    return `
      <tr>
        <td>
          <span class="pillar-dot pillar-dot-${escapeHtml(key)}" aria-hidden="true"></span>
          <strong>${escapeHtml(name)}</strong>
        </td>
        <td class="mono">${escapeHtml(pOld?.displayValue || `${Math.round(valOld)}${unit}`)}</td>
        <td class="mono">${escapeHtml(pNew?.displayValue || `${Math.round(valNew)}${unit}`)}</td>
        <td class="mono"><strong>${escapeHtml(diffFormatted)}</strong></td>
      </tr>
    `;
  }).join('');

  const scoreOld = Math.round(older.assessment?.overallScore ?? 0);
  const scoreNew = Math.round(newer.assessment?.overallScore ?? 0);
  const scoreDiff = scoreNew - scoreOld;

  content.innerHTML = `
    <table class="compare-table">
      <thead>
        <tr>
          <th>${escapeHtml(t('compare_pillar'))}</th>
          <th>${escapeHtml(older.label)} <span class="entry-date">(${escapeHtml(formatDatePtBr(older.createdAt))})</span></th>
          <th>${escapeHtml(newer.label)} <span class="entry-date">(${escapeHtml(formatDatePtBr(newer.createdAt))})</span></th>
          <th>${escapeHtml(t('compare_evolution'))}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>${escapeHtml(t('compare_overall'))}</strong></td>
          <td class="mono">${scoreOld}/100</td>
          <td class="mono">${scoreNew}/100</td>
          <td class="mono"><strong>${scoreDiff > 0 ? '+' : ''}${scoreDiff} ${escapeHtml(t('pts_unit'))}</strong></td>
        </tr>
        ${rows}
      </tbody>
    </table>
  `;
  box.hidden = false;
}

function revokeDetailAudioUrl() {
  if (state.detailAudioObjectUrl) {
    URL.revokeObjectURL(state.detailAudioObjectUrl);
    state.detailAudioObjectUrl = null;
  }
  state.activeDetailEntryId = null;
}

async function downloadEntryAsMp3(entry, triggerBtn) {
  if (!entry || triggerBtn?.getAttribute('aria-busy') === 'true') return;

  if (triggerBtn) {
    triggerBtn.disabled = true;
    triggerBtn.setAttribute('aria-busy', 'true');
  }

  let objectUrl = null;
  try {
    const record = await getEntryAudio(entry.id);
    if (!record?.blob) {
      state.audioIds.delete(entry.id);
      showToast(t('mp3_no_audio'), 'info');
      return;
    }

    const mime = String(record.mimeType || record.blob.type || '').toLowerCase();
    let mp3Blob = record.blob;
    if (!mime.includes('audio/mpeg') && !mime.includes('audio/mp3')) {
      showToast(t('mp3_converting'), 'info');
      const decoded = await decodeAudioFile(record.blob);
      mp3Blob = encodeSamplesToMp3Blob(decoded.samples, decoded.sampleRate, 128);
    }

    const filename = makeSafeMp3Filename(entry.label, entry.createdAt);
    objectUrl = URL.createObjectURL(mp3Blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    objectUrl = null;
    showToast(t('mp3_downloaded', { filename }), 'success');
  } catch (err) {
    console.error('MP3 download error:', err);
    showToast(err?.message || t('mp3_error'), 'error');
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
    if (triggerBtn) {
      const hasAudio = state.audioIds.has(entry.id);
      triggerBtn.disabled = !hasAudio;
      triggerBtn.removeAttribute('aria-busy');
    }
  }
}

function openEntryDetailDialog(entry) {
  const dialog = document.getElementById('detail-dialog');
  const titleEl = document.getElementById('detail-dialog-title');
  const bodyEl = document.getElementById('detail-dialog-body');
  if (!dialog || !titleEl || !bodyEl || !entry) return;

  revokeDetailAudioUrl();
  state.activeDetailEntryId = entry.id;

  titleEl.textContent = entry.label || 'Detalhes do registro';
  const hasSavedAudio = state.audioIds.has(entry.id);

  const pillarsHtml = PILLAR_KEYS.map((key) => {
    const p = entry.assessment?.pillars?.[key];
    if (!p) return '';
    return `
      <div class="entry-metric-pill">
        <div class="entry-metric-label">${escapeHtml(localizePillar(key, PILLARS[key])?.nome || p.nome)}</div>
        <div class="entry-metric-val mono">${escapeHtml(p.displayValue)}</div>
        <div class="entry-date">${escapeHtml(localizeBandLabel(p.classificationLabel))} · ${escapeHtml(statusBadgeLabel(p.status))}</div>
      </div>
    `;
  }).join('');

  bodyEl.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:1rem;">
      <div class="summary-meta">
        <span class="meta-chip">${escapeHtml(t('detail_date'))} <strong>${escapeHtml(formatDatePtBr(entry.createdAt))}</strong></span>
        <span class="meta-chip">${escapeHtml(t('detail_origin'))} <strong>${escapeHtml(sourceTypeLabel(entry.sourceType))}</strong></span>
        <span class="meta-chip">${escapeHtml(t('detail_goal'))} <strong>${escapeHtml(entry.goalName || '—')}</strong></span>
        <span class="meta-chip">${escapeHtml(t('detail_alignment'))} <strong class="mono">${Math.round(entry.assessment?.overallScore ?? 0)}/100</strong></span>
      </div>

      <div id="detail-audio-slot"></div>

      ${entry.phraseText ? `<div><span class="step-label">${escapeHtml(t('detail_phrase'))}</span><p class="card-description">"${escapeHtml(entry.phraseText)}"</p></div>` : ''}
      ${entry.notes ? `<div><span class="step-label">${escapeHtml(t('detail_notes'))}</span><p class="card-description">${escapeHtml(entry.notes)}</p></div>` : ''}

      <div>
        <span class="step-label">${escapeHtml(t('detail_four_pillars'))}</span>
        <div class="entry-metrics-grid" style="margin-top:0.5rem;">${pillarsHtml}</div>
      </div>

      ${entry.assessment?.overallSummary ? `<p class="pillar-feedback">${escapeHtml(entry.assessment.overallSummary)}</p>` : ''}

      <div class="detail-dialog-actions">
        <button
          type="button"
          class="btn btn-secondary btn-sm btn-download-mp3"
          id="btn-dialog-download-mp3"
          data-action="download-mp3"
          data-entry-id="${escapeHtml(entry.id)}"
          ${hasSavedAudio ? '' : `disabled title="${escapeHtml(t('mp3_no_audio_tooltip'))}"`}
        >${escapeHtml(hasSavedAudio ? t('btn_download_mp3') : t('btn_no_audio_saved'))}</button>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-dialog-copy">${escapeHtml(t('btn_copy_report'))}</button>
      </div>
    </div>
  `;

  const mp3Btn = bodyEl.querySelector('#btn-dialog-download-mp3');
  if (mp3Btn) {
    mp3Btn.addEventListener('click', () => downloadEntryAsMp3(entry, mp3Btn));
  }

  const copyBtn = bodyEl.querySelector('#btn-dialog-copy');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(buildCatalogReportText(entry, getLang()));
        showToast(t('report_copied'), 'success');
      } catch {
        showToast(t('report_copy_failed'), 'error');
      }
    });
  }

  if (typeof dialog.showModal === 'function') {
    dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }

  // Carrega o áudio salvo localmente (IndexedDB) para reprodução inline
  const targetEntryId = entry.id;
  getEntryAudio(targetEntryId)
    .then((record) => {
      if (state.activeDetailEntryId !== targetEntryId || !dialog.open) return;
      const slot = bodyEl.querySelector('#detail-audio-slot');
      if (!record?.blob || !slot) {
        if (hasSavedAudio) {
          state.audioIds.delete(targetEntryId);
        }
        return;
      }
      state.audioIds.add(targetEntryId);
      if (state.detailAudioObjectUrl) {
        URL.revokeObjectURL(state.detailAudioObjectUrl);
      }
      const audioUrl = URL.createObjectURL(record.blob);
      state.detailAudioObjectUrl = audioUrl;
      slot.innerHTML = `
        <div class="detail-audio-box">
          <span class="step-label">${escapeHtml(t('detail_saved_audio'))}</span>
          <audio controls class="detail-audio-player" aria-label="${escapeHtml(t('detail_audio_aria'))}" src="${escapeHtml(audioUrl)}"></audio>
        </div>
      `;
      if (mp3Btn) {
        mp3Btn.disabled = false;
        mp3Btn.removeAttribute('title');
        mp3Btn.textContent = t('btn_download_mp3');
      }
    })
    .catch((err) => {
      console.warn('Erro ao carregar áudio salvo do registro:', err);
    });
}

function renderCatalog() {
  populateGoalFilterOptions();
  updateCatalogCountBadge();

  const listEl = document.getElementById('catalog-list');
  const emptyEl = document.getElementById('catalog-empty');
  if (!listEl || !emptyEl) return;

  const filtered = getFilteredCatalog();
  if (filtered.length === 0) {
    listEl.innerHTML = '';
    emptyEl.hidden = false;
    renderComparisonBox();
    return;
  }

  emptyEl.hidden = true;
  listEl.innerHTML = filtered
    .map((entry) => {
      const isSelected = state.compareIds.includes(entry.id);
      const hasAudio = state.audioIds.has(entry.id);
      const pills = PILLAR_KEYS.map((key) => {
        const p = entry.assessment?.pillars?.[key];
        const shortName = t(`chart_pillar_${key}`);
        return `
          <div class="entry-metric-pill">
            <div class="entry-metric-label">${escapeHtml(shortName)}</div>
            <div class="entry-metric-val mono">${escapeHtml(p?.displayValue || '—')}</div>
          </div>
        `;
      }).join('');

      return `
        <article class="catalog-entry-card${isSelected ? ' is-selected' : ''}" data-entry-id="${escapeHtml(entry.id)}">
          <div class="entry-card-top">
            <div>
              <h3 class="entry-title">${escapeHtml(entry.label)}</h3>
              <p class="entry-date">
                ${escapeHtml(formatDatePtBr(entry.createdAt))} · ${escapeHtml(sourceTypeLabel(entry.sourceType))} · ${escapeHtml(entry.goalName || '—')}
              </p>
            </div>
            <div style="display:flex; align-items:center; gap:0.75rem; flex-wrap:wrap;">
              <span class="meta-chip">${escapeHtml(t('detail_score_prefix'))} <strong class="mono">${Math.round(entry.assessment?.overallScore ?? 0)}/100</strong></span>
              <label class="compare-checkbox">
                <input type="checkbox" class="js-compare-toggle" data-id="${escapeHtml(entry.id)}" ${isSelected ? 'checked' : ''}>
                ${escapeHtml(t('compare_label'))}
              </label>
            </div>
          </div>

          <div class="entry-metrics-grid">${pills}</div>

          ${entry.notes ? `<p class="card-description">${escapeHtml(entry.notes)}</p>` : ''}

          <div class="entry-actions">
            <div class="entry-actions-left">
              <button type="button" class="btn btn-secondary btn-sm js-view-detail" data-id="${escapeHtml(entry.id)}">${escapeHtml(t('view_details'))}</button>
              <button
                type="button"
                class="btn btn-secondary btn-sm btn-download-mp3"
                data-action="download-mp3"
                data-entry-id="${escapeHtml(entry.id)}"
                ${hasAudio ? '' : `disabled title="${escapeHtml(t('mp3_no_audio_tooltip'))}"`}
              >${escapeHtml(hasAudio ? t('btn_download_mp3') : t('btn_no_audio_saved'))}</button>
            </div>
            <button type="button" class="btn btn-danger-ghost btn-sm js-delete-entry" data-id="${escapeHtml(entry.id)}">${escapeHtml(t('delete_btn'))}</button>
          </div>
        </article>
      `;
    })
    .join('');

  renderComparisonBox();
}

function setupCatalogControls() {
  const searchInput = document.getElementById('catalog-search');
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      state.searchQuery = searchInput.value;
      renderCatalog();
    });
  }

  const filterSelect = document.getElementById('catalog-filter-goal');
  if (filterSelect) {
    filterSelect.addEventListener('change', () => {
      state.filterGoal = filterSelect.value;
      renderCatalog();
    });
  }

  const listEl = document.getElementById('catalog-list');
  if (listEl) {
    listEl.addEventListener('click', async (e) => {
      const mp3Btn = e.target.closest('[data-action="download-mp3"]');
      if (mp3Btn) {
        const entry = state.catalog.find((item) => item.id === mp3Btn.dataset.entryId);
        if (entry) await downloadEntryAsMp3(entry, mp3Btn);
        return;
      }
      const detailBtn = e.target.closest('.js-view-detail');
      if (detailBtn) {
        const entry = state.catalog.find((item) => item.id === detailBtn.dataset.id);
        openEntryDetailDialog(entry);
        return;
      }
      const delBtn = e.target.closest('.js-delete-entry');
      if (delBtn) {
        const entry = state.catalog.find((item) => item.id === delBtn.dataset.id);
        if (!entry) return;
        deleteCatalogEntry(entry.id);
        await deleteEntryAudio(entry.id).catch(() => false);
        state.audioIds.delete(entry.id);
        state.catalog = loadCatalog();
        state.compareIds = state.compareIds.filter((id) => id !== entry.id);
        renderCatalog();
        showToast(t('entry_deleted'), 'info');
      }
    });

    listEl.addEventListener('change', (e) => {
      const checkbox = e.target.closest('.js-compare-toggle');
      if (!checkbox) return;
      const id = checkbox.dataset.id;
      if (checkbox.checked) {
        if (state.compareIds.length >= 2) {
          checkbox.checked = false;
          showToast(t('compare_limit'), 'info');
          return;
        }
        if (!state.compareIds.includes(id)) state.compareIds.push(id);
      } else {
        state.compareIds = state.compareIds.filter((cid) => cid !== id);
      }
      renderCatalog();
    });
  }

  const exportJsonBtn = document.getElementById('btn-export-json');
  if (exportJsonBtn) {
    exportJsonBtn.addEventListener('click', () => {
      if (state.catalog.length === 0) {
        showToast(t('catalog_empty_toast'), 'info');
        return;
      }
      downloadFile(
        exportCatalogJSON(state.catalog),
        'catalogo-de-voz.json',
        'application/json;charset=utf-8'
      );
      showToast(t('exported_json'), 'success');
    });
  }

  const exportCsvBtn = document.getElementById('btn-export-csv');
  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', () => {
      if (state.catalog.length === 0) {
        showToast(t('catalog_empty_toast'), 'info');
        return;
      }
      downloadFile(
        exportCatalogCSV(state.catalog),
        'catalogo-de-voz.csv',
        'text/csv;charset=utf-8'
      );
      showToast(t('exported_csv'), 'success');
    });
  }

  const clearBtn = document.getElementById('btn-clear-catalog');
  if (clearBtn) {
    clearBtn.addEventListener('click', async () => {
      if (state.catalog.length === 0) return;
      if (!window.confirm(t('clear_confirm'))) {
        return;
      }
      clearCatalog();
      await clearAllEntryAudio().catch(() => false);
      state.audioIds.clear();
      state.catalog = [];
      state.compareIds = [];
      renderCatalog();
      showToast(t('catalog_cleared'), 'info');
    });
  }

  const dialog = document.getElementById('detail-dialog');
  const closeDialogBtn = document.getElementById('btn-close-dialog');
  if (dialog) {
    dialog.addEventListener('close', () => {
      revokeDetailAudioUrl();
    });
  }
  if (closeDialogBtn && dialog) {
    closeDialogBtn.addEventListener('click', () => {
      if (typeof dialog.close === 'function') dialog.close();
      else {
        dialog.removeAttribute('open');
        revokeDetailAudioUrl();
      }
    });
  }
}

/* ============================================================================
 * MEU OBJETIVO (PERFIL E SLIDERS)
 * ========================================================================== */

function syncSlidersFromDraft() {
  for (const key of PILLAR_KEYS) {
    const t = state.draftTargets[key];
    if (!t) continue;
    for (const bound of ['min', 'ideal', 'max']) {
      const input = document.getElementById(`target-${key}-${bound}`);
      if (input) input.value = String(Math.round(t[bound]));
    }
    const display = document.getElementById(`target-display-${key}`);
    if (display) {
      const unit = key === 'tom' ? ' Hz' : '';
      display.textContent = `${Math.round(t.min)} · ${Math.round(t.ideal)} · ${Math.round(t.max)}${unit}`;
    }
  }
}

function renderGoalPresetCards() {
  const grid = document.getElementById('goal-presets-grid');
  if (!grid) return;

  const list = getGoalPresetList();
  grid.innerHTML = list
    .map((preset) => {
      const active = state.draftGoalPresetId === preset.id;
      return `
        <button
          type="button"
          class="preset-card${active ? ' is-selected is-active' : ''}"
          data-preset-id="${escapeHtml(preset.id)}"
          aria-pressed="${String(active)}"
        >
          <span class="preset-card-header">
            <span class="preset-card-title">${escapeHtml(preset.nome)}</span>
            <span class="preset-card-check" aria-hidden="true">✓ ${escapeHtml(t('selected_badge'))}</span>
          </span>
          <span class="preset-card-desc">${escapeHtml(preset.descricao || '')}</span>
        </button>
      `;
    })
    .join('');
}

function setupProfileForm() {
  const form = document.getElementById('profile-form');
  const nameInput = document.getElementById('profile-name');
  const notesInput = document.getElementById('profile-notes');
  const feedbackEl = document.getElementById('profile-save-feedback');
  const presetsGrid = document.getElementById('goal-presets-grid');

  state.draftGoalPresetId = state.profile.goalPresetId;
  state.draftTargets = cloneTargets(getEffectiveTargets(state.profile));

  if (nameInput) nameInput.value = state.profile.nome || '';
  if (notesInput) notesInput.value = state.profile.notasObjetivo || '';

  renderGoalPresetCards();
  syncSlidersFromDraft();

  if (presetsGrid) {
    presetsGrid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-preset-id]');
      if (!card) return;
      const presetId = card.dataset.presetId;
      state.draftGoalPresetId = presetId;
      if (presetId !== 'personalizado') {
        const list = getGoalPresetList();
        const found = list.find((p) => p.id === presetId);
        if (found?.targets) {
          state.draftTargets = cloneTargets(found.targets);
        }
      }
      renderGoalPresetCards();
      syncSlidersFromDraft();
    });
  }

  document.querySelectorAll('#custom-targets-section input[type="range"][data-pillar]').forEach((slider) => {
    slider.addEventListener('input', () => {
      const pillar = slider.dataset.pillar;
      const bound = slider.dataset.bound;
      const val = Number(slider.value);
      const t = state.draftTargets[pillar];
      if (!t) return;

      t[bound] = val;
      // Garante consistência min <= ideal <= max
      if (bound === 'min') {
        if (t.ideal < t.min) t.ideal = t.min;
        if (t.max < t.min) t.max = t.min;
      } else if (bound === 'max') {
        if (t.ideal > t.max) t.ideal = t.max;
        if (t.min > t.max) t.min = t.max;
      } else if (bound === 'ideal') {
        if (t.ideal < t.min) t.min = t.ideal;
        if (t.ideal > t.max) t.max = t.ideal;
      }

      if (state.draftGoalPresetId !== 'personalizado') {
        state.draftGoalPresetId = 'personalizado';
        renderGoalPresetCards();
      }
      syncSlidersFromDraft();
    });
  });

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const updatedProfile = {
        nome: nameInput?.value.trim() || '',
        goalPresetId: state.draftGoalPresetId || 'feminina_brilhante',
        customTargets: cloneTargets(state.draftTargets),
        notasObjetivo: notesInput?.value.trim() || '',
      };

      state.profile = saveProfile(updatedProfile);
      updateActiveGoalBadge();

      if (feedbackEl) {
        feedbackEl.textContent = 'Objetivo salvo com sucesso!';
        setTimeout(() => {
          if (feedbackEl.textContent === 'Objetivo salvo com sucesso!') {
            feedbackEl.textContent = '';
          }
        }, 3500);
      }

      // Reclassifica a análise atual se já houver uma carregada
      if (state.currentMetrics) {
        state.currentAssessment = classifyVoice(state.currentMetrics, state.profile, getLang());
        renderAnalysisResults(state.currentMetrics, state.currentAssessment);
      }

      showToast(t('profile_updated_toast', { name: getGoalName(state.profile.goalPresetId) }), 'success');
    });
  }
}

/* ============================================================================
 * GUIA DOS 4 PILARES
 * ========================================================================== */

function renderGuide() {
  const pillarsContainer = document.getElementById('guide-pillars-container');
  const healthContainer = document.getElementById('guide-health-tips');
  const refsContainer = document.getElementById('guide-references-list');

  if (pillarsContainer) {
    pillarsContainer.innerHTML = PILLAR_KEYS.map((key) => {
      const p = localizePillar(key, PILLARS[key]);
      if (!p) return '';
      return `
        <article class="guide-pillar-card" data-pillar="${escapeHtml(key)}">
          <div>
            <h3 class="pillar-name">
              <span class="pillar-dot pillar-dot-${escapeHtml(key)}" aria-hidden="true"></span>
              ${escapeHtml(p.icone || '')} ${escapeHtml(p.nome)}
            </h3>
            <p class="guide-pillar-en">${escapeHtml(p.nomeIngles || '')}</p>
          </div>
          <p>${escapeHtml(p.explicacaoCompleta || p.resumo || '')}</p>
          ${p.analogia ? `<p class="guide-analogy"><strong>${escapeHtml(t('analogy_label'))}</strong> ${escapeHtml(p.analogia)}</p>` : ''}
          ${p.comoMedimos ? `<p class="card-description"><strong>${escapeHtml(t('how_measure_label'))}</strong> ${escapeHtml(p.comoMedimos)}</p>` : ''}
          ${p.oQueAfeta ? `<p class="card-description"><strong>${escapeHtml(t('what_influences_label'))}</strong> ${escapeHtml(p.oQueAfeta)}</p>` : ''}
        </article>
      `;
    }).join('');
  }

  if (healthContainer && Array.isArray(VOCAL_HEALTH_TIPS)) {
    healthContainer.innerHTML = VOCAL_HEALTH_TIPS.map((rawTip, idx) => {
      const tip = localizeHealthTip(rawTip, idx);
      const title = typeof tip === 'string' ? '' : tip.titulo || '';
      const text = typeof tip === 'string' ? tip : tip.texto || '';
      return `
        <div class="health-tip-card">
          ${title ? `<strong>${escapeHtml(title)}</strong><br>` : ''}
          ${escapeHtml(text)}
        </div>
      `;
    }).join('');
  }

  if (refsContainer && Array.isArray(REFERENCES)) {
    refsContainer.innerHTML = REFERENCES.map((rawRef) => {
      const ref = localizeReference(rawRef);
      return `
        <article class="reference-item">
          <a
            href="${escapeHtml(safeUrl(ref.url))}"
            class="reference-title"
            target="_blank"
            rel="noopener noreferrer"
          >${escapeHtml(ref.titulo)} ↗</a>
          <p class="reference-meta">
            ${escapeHtml(ref.autor || '')}${ref.ano ? ` (${escapeHtml(ref.ano)})` : ''}${ref.tipo ? ` · ${escapeHtml(ref.tipo)}` : ''}
          </p>
          ${ref.resumo ? `<p class="reference-summary">${escapeHtml(ref.resumo)}</p>` : ''}
        </article>
      `;
    }).join('');
  }
}

/* ============================================================================
 * REDIMENSIONAMENTO DE GRÁFICOS
 * ========================================================================== */

function setupResizeHandling() {
  const scheduleRedraw = () => {
    clearTimeout(state.resizeTimer);
    state.resizeTimer = setTimeout(() => {
      if (state.activeTab === 'analisar' && state.currentAssessment) {
        redrawCharts();
      }
    }, 100);
  };

  window.addEventListener('resize', scheduleRedraw);

  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(scheduleRedraw);
    const resultsSection = document.getElementById('analysis-results');
    if (resultsSection) observer.observe(resultsSection);
  }
}

/* ============================================================================
 * INICIALIZAÇÃO
 * ========================================================================== */

function setupLanguageSwitcher() {
  const select = document.getElementById('lang-select');
  if (!select) return;
  select.value = getLang();
  select.addEventListener('change', () => {
    const nextLang = setLang(select.value);
    applyStaticDOMTranslations(nextLang);
    updateActiveGoalBadge();
    populatePhrasesSelect();
    selectPhraseById(state.selectedPhraseId);
    renderGoalPresetCards();
    renderGuide();
    renderCatalog();
    if (state.currentAudio?.sourceType === 'demo' && state.currentDemoPresetId) {
      const nextLabel =
        localizeDemoLabel(state.currentDemoPresetId) ||
        DEMO_LABELS[state.currentDemoPresetId] ||
        `Demo: ${state.currentDemoPresetId}`;
      state.currentAudio.label = nextLabel;
      const labelInput = document.getElementById('entry-label-input');
      if (labelInput) labelInput.value = nextLabel;
    }
    if (state.currentMetrics) {
      state.currentAssessment = classifyVoice(state.currentMetrics, state.profile, nextLang);
      const overallLabelEl = document.getElementById('result-overall-label');
      const overallSummaryEl = document.getElementById('result-overall-summary');
      const durationEl = document.getElementById('result-duration');
      const voicedEl = document.getElementById('result-voiced-ratio');
      if (overallLabelEl) {
        overallLabelEl.textContent =
          localizeOverallLabel(state.currentAssessment.overallLabel) || t('analysis_complete');
      }
      if (overallSummaryEl) {
        overallSummaryEl.textContent = state.currentAssessment.overallSummary || '';
      }
      if (durationEl) {
        durationEl.textContent = `${Number(state.currentMetrics.durationSec || 0).toFixed(1)}s`;
      }
      if (voicedEl) {
        voicedEl.textContent = `${Math.round((state.currentMetrics.voicedRatio || 0) * 100)}%`;
      }
      renderPillarCards(state.currentAssessment);
      renderImprovementPlan(state.currentAssessment);
      requestAnimationFrame(() => redrawCharts());
    }
    const themeBtn = document.getElementById('btn-theme');
    if (themeBtn) {
      themeBtn.setAttribute(
        'aria-label',
        getCurrentTheme() === 'dark' ? t('theme_to_light') : t('theme_to_dark')
      );
    }
  });
}

function init() {
  setupTheme();
  setupTabs();
  setupPhrases();
  setupCaptureControls();
  setupResultActions();
  setupCatalogControls();
  setupProfileForm();
  renderGuide();
  updateActiveGoalBadge();
  updateCatalogCountBadge();
  applyStaticDOMTranslations(getLang());
  setupLanguageSwitcher();
  setupResizeHandling();

  getAvailableAudioIds()
    .then((ids) => {
      state.audioIds = ids instanceof Set ? ids : new Set();
      if (state.activeTab === 'catalogo') {
        renderCatalog();
      }
    })
    .catch((err) => {
      console.warn('Não foi possível listar áudios salvos localmente:', err);
    });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
