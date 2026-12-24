/**
 * charts.js
 * Gráficos Canvas 2D nítidos (devicePixelRatio) com suporte a tema claro/escuro
 * via leitura de variáveis CSS do documento.
 */

import { t } from './i18n.js';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function hzToNote(hz) {
  if (!Number.isFinite(hz) || hz <= 0) return '';
  const midi = Math.round(69 + 12 * Math.log2(hz / 440));
  const note = NOTE_NAMES[((midi % 12) + 12) % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${note}${octave}`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function normalizeTomHz(hz) {
  return clamp(((hz - 80) / (300 - 80)) * 100, 0, 100);
}

function getCssVar(styles, names, fallback) {
  for (const name of names) {
    const val = styles.getPropertyValue(name).trim();
    if (val) return val;
  }
  return fallback;
}

function hexToRgba(color, alpha) {
  if (!color) return `rgba(198, 93, 71, ${alpha})`;
  const trimmed = color.trim();
  if (trimmed.startsWith('rgba(')) {
    return trimmed.replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)/, `rgba($1,$2,$3,${alpha})`);
  }
  if (trimmed.startsWith('rgb(')) {
    return trimmed.replace(/rgb\(([^,]+),([^,]+),([^)]+)\)/, `rgba($1,$2,$3,${alpha})`);
  }
  if (trimmed.startsWith('#')) {
    let hex = trimmed.slice(1);
    if (hex.length === 3) {
      hex = hex.split('').map((c) => c + c).join('');
    }
    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }
  }
  return trimmed;
}

function getThemeColors() {
  const isDark =
    typeof document !== 'undefined' &&
    document.documentElement.getAttribute('data-theme') === 'dark';
  const styles =
    typeof document !== 'undefined' && typeof getComputedStyle === 'function'
      ? getComputedStyle(document.documentElement)
      : { getPropertyValue: () => '' };

  return {
    isDark,
    bg: getCssVar(styles, ['--bg-surface', '--surface', '--card-bg'], isDark ? '#22201D' : '#FFFFFF'),
    text: getCssVar(styles, ['--text-primary', '--text', '--ink'], isDark ? '#F2EDE4' : '#23201C'),
    textMuted: getCssVar(styles, ['--text-muted', '--text-secondary', '--muted'], isDark ? '#A69D90' : '#6E665B'),
    grid: getCssVar(styles, ['--border-soft', '--border', '--border-subtle'], isDark ? '#36322C' : '#E6DFD3'),
    primary: getCssVar(styles, ['--color-primary', '--primary', '--terracotta'], isDark ? '#DE755E' : '#C65D47'),
    secondary: getCssVar(styles, ['--color-sage', '--secondary', '--sage'], isDark ? '#6BA395' : '#4A7C6F'),
    amber: getCssVar(styles, ['--color-amber', '--accent-amber', '--amber'], isDark ? '#E0A854' : '#C88A36'),
    slate: getCssVar(styles, ['--color-slate', '--accent-slate', '--slate'], isDark ? '#7896B5' : '#4F6D8A'),
    fontSans: getCssVar(styles, ['--font-sans'], "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"),
    fontMono: getCssVar(styles, ['--font-mono'], "'JetBrains Mono', ui-monospace, monospace"),
  };
}

function prepareCanvas(canvas, fallbackW, fallbackH) {
  if (!canvas) return null;
  const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 2.5);
  const rect = canvas.getBoundingClientRect();
  const attrW = Number(canvas.getAttribute('width')) || fallbackW;
  const attrH = Number(canvas.getAttribute('height')) || fallbackH;

  let width = rect.width > 20 ? rect.width : attrW;
  let height = rect.height > 20 ? rect.height : attrH;

  // Se o canvas foi redimensionado por CSS mantendo height: auto, calcula proporção do atributo
  if (rect.width > 20 && rect.height <= 20) {
    height = (rect.width / attrW) * attrH;
  }

  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  return { ctx, width, height };
}

function drawEmptyState(ctx, width, height, message, colors) {
  ctx.save();
  ctx.fillStyle = colors.textMuted;
  ctx.font = `500 13px ${colors.fontSans}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(message, width / 2, height / 2);
  ctx.restore();
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Gráfico Radar dos 4 Pilares (Tom, Opacidade, Foco, Flutuação)
 * Mostra zona-alvo (min–max), linha ideal tracejada e polígono da voz atual.
 */
export function drawRadarChart(canvas, assessment) {
  const prepared = prepareCanvas(canvas, 420, 360);
  if (!prepared) return;
  const { ctx, width, height } = prepared;
  const colors = getThemeColors();

  if (!assessment || !assessment.pillars) {
    drawEmptyState(ctx, width, height, t('chart_radar_empty'), colors);
    return;
  }

  const cx = width / 2;
  const cy = height / 2 + 18;
  const radius = Math.max(46, Math.min(width - 196, height - 134) / 2);

  const axisDefs = [
    { key: 'tom', label: t('chart_pillar_tom'), angle: -Math.PI / 2, isTom: true },
    { key: 'opacidade', label: t('chart_pillar_opacidade'), angle: 0, isTom: false },
    { key: 'foco', label: t('chart_pillar_foco'), angle: Math.PI / 2, isTom: false },
    { key: 'flutuacao', label: t('chart_pillar_flutuacao'), angle: Math.PI, isTom: false },
  ];

  const getNorm = (def, val) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return 0;
    return def.isTom ? normalizeTomHz(n) : clamp(n, 0, 100);
  };

  const toPoint = (angle, normVal) => {
    const r = (clamp(normVal, 0, 100) / 100) * radius;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    };
  };

  // Anéis concêntricos de grade
  const rings = [25, 50, 75, 100];
  ctx.save();
  for (const pct of rings) {
    ctx.beginPath();
    axisDefs.forEach((def, idx) => {
      const p = toPoint(def.angle, pct);
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.strokeStyle = pct === 100 ? colors.grid : hexToRgba(colors.grid, colors.isDark ? 0.65 : 0.8);
    ctx.lineWidth = pct === 100 ? 1.25 : 1;
    ctx.stroke();

    // Pequeno marcador de escala no eixo superior direito
    if (pct < 100) {
      ctx.fillStyle = hexToRgba(colors.textMuted, 0.7);
      ctx.font = `400 9px ${colors.fontMono}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(pct), cx + 4, cy - (pct / 100) * radius + 1);
    }
  }

  // Eixos principais
  axisDefs.forEach((def) => {
    const outer = toPoint(def.angle, 100);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(outer.x, outer.y);
    ctx.strokeStyle = colors.grid;
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // Zona-alvo (faixa min–max em preenchimento suave verde-sálvia com evenodd)
  const targetMinPts = axisDefs.map((def) => {
    const p = assessment.pillars[def.key];
    return toPoint(def.angle, p ? getNorm(def, p.targetMin) : 0);
  });
  const targetMaxPts = axisDefs.map((def) => {
    const p = assessment.pillars[def.key];
    return toPoint(def.angle, p ? getNorm(def, p.targetMax) : 0);
  });

  ctx.beginPath();
  targetMaxPts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.closePath();
  targetMinPts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.closePath();
  ctx.fillStyle = hexToRgba(colors.secondary, colors.isDark ? 0.24 : 0.18);
  ctx.fill('evenodd');

  // Contornos sutis da zona-alvo
  ctx.strokeStyle = hexToRgba(colors.secondary, 0.38);
  ctx.lineWidth = 1;
  ctx.beginPath();
  targetMaxPts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  targetMinPts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.closePath();
  ctx.stroke();

  // Linha ideal tracejada
  const idealPts = axisDefs.map((def) => {
    const p = assessment.pillars[def.key];
    return toPoint(def.angle, p ? getNorm(def, p.targetIdeal) : 50);
  });
  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  idealPts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.closePath();
  ctx.strokeStyle = colors.secondary;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  // Polígono da voz atual (terracota)
  const currentPts = axisDefs.map((def) => {
    const p = assessment.pillars[def.key];
    const norm = p && Number.isFinite(p.normalizedValue) ? clamp(p.normalizedValue, 0, 100) : p ? getNorm(def, p.value) : 0;
    return toPoint(def.angle, norm);
  });

  ctx.beginPath();
  currentPts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
  ctx.closePath();
  ctx.fillStyle = hexToRgba(colors.primary, colors.isDark ? 0.28 : 0.22);
  ctx.fill();
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Pontos nos vértices da voz atual
  currentPts.forEach((pt) => {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = colors.primary;
    ctx.fill();
    ctx.strokeStyle = colors.bg;
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Rótulos nos 4 vértices com valor numérico
  axisDefs.forEach((def) => {
    const p = assessment.pillars[def.key];
    const valueLabel = p ? p.displayValue || `${Math.round(p.value)}${p.unit || ''}` : '—';
    const labelOffset = radius + 16;
    const lx = cx + Math.cos(def.angle) * labelOffset;
    const ly = cy + Math.sin(def.angle) * labelOffset;

    ctx.textAlign =
      Math.cos(def.angle) > 0.3 ? 'left' : Math.cos(def.angle) < -0.3 ? 'right' : 'center';
    ctx.textBaseline =
      Math.sin(def.angle) > 0.3 ? 'top' : Math.sin(def.angle) < -0.3 ? 'bottom' : 'middle';

    const titleY = def.key === 'tom' ? ly - 15 : def.key === 'foco' ? ly + 2 : ly - 8;
    const valY = def.key === 'tom' ? ly - 1 : def.key === 'foco' ? ly + 17 : ly + 8;

    ctx.fillStyle = colors.text;
    ctx.font = `600 12.5px ${colors.fontSans}`;
    ctx.fillText(def.label, lx, titleY);

    ctx.fillStyle = colors.primary;
    ctx.font = `600 11.5px ${colors.fontMono}`;
    ctx.fillText(valueLabel, lx, valY);
  });

  // Legenda discreta no topo
  const legendItems = [
    { label: t('chart_radar_your_voice'), color: colors.primary, type: 'solid' },
    { label: t('chart_radar_target_range'), color: colors.secondary, type: 'area' },
    { label: t('chart_radar_ideal'), color: colors.secondary, type: 'dashed' },
  ];
  let lx = 12;
  const ly = 14;
  ctx.font = `500 11px ${colors.fontSans}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (const item of legendItems) {
    if (item.type === 'area') {
      ctx.fillStyle = hexToRgba(item.color, 0.25);
      ctx.strokeStyle = hexToRgba(item.color, 0.6);
      ctx.lineWidth = 1;
      ctx.fillRect(lx, ly - 5, 14, 10);
      ctx.strokeRect(lx, ly - 5, 14, 10);
    } else if (item.type === 'dashed') {
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 15, ly);
      ctx.strokeStyle = item.color;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 15, ly);
      ctx.strokeStyle = item.color;
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }
    ctx.fillStyle = colors.textMuted;
    ctx.fillText(item.label, lx + 20, ly);
    lx += ctx.measureText(item.label).width + 36;
  }

  ctx.restore();
}

/**
 * Gráfico do contorno de tom (Hz ao longo do tempo em segundos)
 * Com faixa-alvo sombreada, curva suave nos trechos vozeados e notas musicais.
 */
export function drawPitchContourChart(canvas, pitchTrack, targetTom) {
  const prepared = prepareCanvas(canvas, 640, 240);
  if (!prepared) return;
  const { ctx, width, height } = prepared;
  const colors = getThemeColors();

  const validPoints = Array.isArray(pitchTrack)
    ? pitchTrack.filter((pt) => pt && Number.isFinite(pt.t))
    : [];
  const voicedPoints = validPoints.filter((pt) => Number.isFinite(pt.hz) && pt.hz > 0);

  if (validPoints.length === 0 || voicedPoints.length === 0) {
    drawEmptyState(ctx, width, height, t('chart_pitch_empty'), colors);
    return;
  }

  const pad = { top: 30, right: 20, bottom: 32, left: 74 };
  const plotW = Math.max(40, width - pad.left - pad.right);
  const plotH = Math.max(40, height - pad.top - pad.bottom);

  const maxT = Math.max(...validPoints.map((p) => p.t), 0.5);
  const minT = Math.min(...validPoints.map((p) => p.t), 0);
  const spanT = Math.max(maxT - minT, 0.5);

  const voicedHz = voicedPoints.map((p) => p.hz);
  const tMinTarget = targetTom && Number.isFinite(targetTom.min) ? targetTom.min : null;
  const tMaxTarget = targetTom && Number.isFinite(targetTom.max) ? targetTom.max : null;
  const tIdealTarget = targetTom && Number.isFinite(targetTom.ideal) ? targetTom.ideal : null;

  let minHz = Math.min(...voicedHz, tMinTarget ?? Infinity) - 25;
  let maxHz = Math.max(...voicedHz, tMaxTarget ?? -Infinity) + 25;
  minHz = Math.max(55, Math.floor(minHz / 20) * 20);
  maxHz = Math.min(440, Math.ceil(maxHz / 20) * 20);
  if (maxHz - minHz < 80) {
    const mid = (minHz + maxHz) / 2;
    minHz = Math.max(55, mid - 40);
    maxHz = Math.min(440, mid + 40);
  }

  const xOf = (t) => pad.left + ((t - minT) / spanT) * plotW;
  const yOf = (hz) => pad.top + (1 - (hz - minHz) / (maxHz - minHz)) * plotH;

  ctx.save();

  // Faixa-alvo sombreada
  if (tMinTarget !== null && tMaxTarget !== null) {
    const yTop = clamp(yOf(tMaxTarget), pad.top, pad.top + plotH);
    const yBot = clamp(yOf(tMinTarget), pad.top, pad.top + plotH);
    ctx.fillStyle = hexToRgba(colors.secondary, colors.isDark ? 0.2 : 0.14);
    ctx.fillRect(pad.left, yTop, plotW, Math.max(0, yBot - yTop));
  }

  // Grade horizontal e rótulos em Hz + nota musical
  const stepHz = maxHz - minHz > 220 ? 50 : maxHz - minHz > 140 ? 40 : 25;
  const startTick = Math.ceil(minHz / stepHz) * stepHz;
  ctx.font = `400 10.5px ${colors.fontMono}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let hz = startTick; hz <= maxHz; hz += stepHz) {
    const y = yOf(hz);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(pad.left + plotW, y);
    ctx.strokeStyle = hexToRgba(colors.grid, colors.isDark ? 0.65 : 0.85);
    ctx.lineWidth = 1;
    ctx.stroke();

    const note = hzToNote(hz);
    ctx.fillStyle = colors.textMuted;
    ctx.fillText(`${Math.round(hz)}Hz ${note}`, pad.left - 8, y);
  }

  // Linha ideal tracejada
  if (tIdealTarget !== null && tIdealTarget >= minHz && tIdealTarget <= maxHz) {
    const yIdeal = yOf(tIdealTarget);
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.left, yIdeal);
    ctx.lineTo(pad.left + plotW, yIdeal);
    ctx.strokeStyle = colors.secondary;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  // Grade vertical (tempo em segundos)
  const tickCount = Math.min(6, Math.max(3, Math.round(spanT)));
  ctx.font = `400 10.5px ${colors.fontMono}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (let i = 0; i <= tickCount; i++) {
    const tVal = minT + (spanT * i) / tickCount;
    const x = xOf(tVal);
    ctx.beginPath();
    ctx.moveTo(x, pad.top);
    ctx.lineTo(x, pad.top + plotH);
    ctx.strokeStyle = hexToRgba(colors.grid, 0.4);
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = colors.textMuted;
    ctx.fillText(`${tVal.toFixed(1)}s`, x, pad.top + plotH + 8);
  }

  // Borda inferior do eixo X
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top + plotH);
  ctx.lineTo(pad.left + plotW, pad.top + plotH);
  ctx.strokeStyle = colors.grid;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Segmenta trechos vozeados contíguos
  const segments = [];
  let current = [];
  for (let i = 0; i < validPoints.length; i++) {
    const pt = validPoints[i];
    if (Number.isFinite(pt.hz) && pt.hz > 0) {
      current.push({ x: xOf(pt.t), y: clamp(yOf(pt.hz), pad.top, pad.top + plotH), hz: pt.hz });
    } else if (current.length > 0) {
      segments.push(current);
      current = [];
    }
  }
  if (current.length > 0) segments.push(current);

  // Curvas suaves para cada segmento
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const seg of segments) {
    if (seg.length === 1) {
      ctx.beginPath();
      ctx.arc(seg[0].x, seg[0].y, 3, 0, Math.PI * 2);
      ctx.fillStyle = colors.primary;
      ctx.fill();
      continue;
    }

    ctx.beginPath();
    ctx.moveTo(seg[0].x, seg[0].y);
    for (let i = 1; i < seg.length - 1; i++) {
      const midX = (seg[i].x + seg[i + 1].x) / 2;
      const midY = (seg[i].y + seg[i + 1].y) / 2;
      ctx.quadraticCurveTo(seg[i].x, seg[i].y, midX, midY);
    }
    const last = seg[seg.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
  }

  // Legenda discreta no canto superior direito
  ctx.font = `500 10.5px ${colors.fontSans}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  let rx = pad.left + plotW;
  const ly = 14;

  const voicedLabel = t('chart_pitch_voiced');
  ctx.fillStyle = colors.textMuted;
  ctx.fillText(voicedLabel, rx, ly);
  rx -= ctx.measureText(voicedLabel).width + 8;
  ctx.beginPath();
  ctx.moveTo(rx - 14, ly);
  ctx.lineTo(rx, ly);
  ctx.strokeStyle = colors.primary;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  rx -= 28;

  if (tMinTarget !== null && tMaxTarget !== null) {
    const targetLabel = t('chart_pitch_target', {
      min: Math.round(tMinTarget),
      max: Math.round(tMaxTarget),
    });
    ctx.fillStyle = colors.textMuted;
    ctx.fillText(targetLabel, rx, ly);
    const labelW = ctx.measureText(targetLabel).width;
    rx -= labelW + 8;
    ctx.fillStyle = hexToRgba(colors.secondary, 0.25);
    ctx.strokeStyle = hexToRgba(colors.secondary, 0.65);
    ctx.lineWidth = 1;
    ctx.fillRect(rx - 12, ly - 5, 12, 10);
    ctx.strokeRect(rx - 12, ly - 5, 12, 10);
  }

  ctx.restore();
}

/**
 * Gráfico do perfil espectral (80Hz–5000Hz logarítmico)
 * Com marcadores sutis para F1, F2, F3 e centroide espectral.
 */
export function drawSpectrumChart(canvas, spectrum, focoMetrics) {
  const prepared = prepareCanvas(canvas, 640, 220);
  if (!prepared) return;
  const { ctx, width, height } = prepared;
  const colors = getThemeColors();

  const bins = Array.isArray(spectrum)
    ? spectrum.filter((b) => b && Number.isFinite(b.freq) && b.freq >= 60 && Number.isFinite(b.db))
    : [];

  if (bins.length < 2) {
    drawEmptyState(ctx, width, height, t('chart_spectrum_empty'), colors);
    return;
  }

  const pad = { top: 34, right: 20, bottom: 32, left: 48 };
  const plotW = Math.max(40, width - pad.left - pad.right);
  const plotH = Math.max(40, height - pad.top - pad.bottom);

  const minFreq = 80;
  const maxFreq = 5000;
  const logMin = Math.log10(minFreq);
  const logMax = Math.log10(maxFreq);

  const dbs = bins.map((b) => b.db);
  const rawMaxDb = Math.max(...dbs);
  const rawMinDb = Math.min(...dbs);
  const maxDb = Math.ceil(rawMaxDb / 10) * 10 + 4;
  const minDb = Math.max(maxDb - 75, Math.floor(rawMinDb / 10) * 10 - 4);
  const spanDb = Math.max(maxDb - minDb, 20);

  const xOf = (freq) => {
    const f = clamp(freq, minFreq, maxFreq);
    return pad.left + ((Math.log10(f) - logMin) / (logMax - logMin)) * plotW;
  };
  const yOf = (db) => pad.top + (1 - (clamp(db, minDb, maxDb) - minDb) / spanDb) * plotH;

  ctx.save();

  // Grade horizontal (dB)
  const dbTicks = 4;
  ctx.font = `400 10px ${colors.fontMono}`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= dbTicks; i++) {
    const val = minDb + (spanDb * i) / dbTicks;
    const y = yOf(val);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(pad.left + plotW, y);
    ctx.strokeStyle = hexToRgba(colors.grid, colors.isDark ? 0.55 : 0.75);
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = colors.textMuted;
    ctx.fillText(`${Math.round(val)}`, pad.left - 8, y);
  }
  ctx.font = `400 9.5px ${colors.fontSans}`;
  ctx.fillText('dB', pad.left - 8, pad.top - 12);

  // Grade vertical logarítmica (Hz)
  const freqTicks = [100, 200, 500, 1000, 2000, 5000];
  ctx.font = `400 10px ${colors.fontMono}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  for (const f of freqTicks) {
    const x = xOf(f);
    ctx.beginPath();
    ctx.moveTo(x, pad.top);
    ctx.lineTo(x, pad.top + plotH);
    ctx.strokeStyle = hexToRgba(colors.grid, 0.45);
    ctx.lineWidth = 1;
    ctx.stroke();

    const lbl = f >= 1000 ? `${f / 1000}k` : `${f}`;
    ctx.fillStyle = colors.textMuted;
    ctx.fillText(lbl, x, pad.top + plotH + 8);
  }

  // Eixo X
  ctx.beginPath();
  ctx.moveTo(pad.left, pad.top + plotH);
  ctx.lineTo(pad.left + plotW, pad.top + plotH);
  ctx.strokeStyle = colors.grid;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Curva espectral com preenchimento suave
  const sorted = [...bins].sort((a, b) => a.freq - b.freq);
  const pts = sorted.map((b) => ({ x: xOf(b.freq), y: yOf(b.db) }));

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pad.top + plotH);
  ctx.lineTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
  }
  ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
  ctx.lineTo(pts[pts.length - 1].x, pad.top + plotH);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
  grad.addColorStop(0, hexToRgba(colors.slate, colors.isDark ? 0.38 : 0.28));
  grad.addColorStop(1, hexToRgba(colors.slate, 0.02));
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
  }
  ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
  ctx.strokeStyle = colors.slate;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Marcadores verticais para F1, F2, F3 e Centroide
  const markers = [];
  if (focoMetrics) {
    if (Number.isFinite(focoMetrics.f1EstHz) && focoMetrics.f1EstHz >= minFreq && focoMetrics.f1EstHz <= maxFreq) {
      markers.push({ label: 'F1', hz: focoMetrics.f1EstHz, color: colors.secondary, dashed: false });
    }
    if (Number.isFinite(focoMetrics.f2EstHz) && focoMetrics.f2EstHz >= minFreq && focoMetrics.f2EstHz <= maxFreq) {
      markers.push({ label: 'F2', hz: focoMetrics.f2EstHz, color: colors.secondary, dashed: false });
    }
    if (Number.isFinite(focoMetrics.f3EstHz) && focoMetrics.f3EstHz >= minFreq && focoMetrics.f3EstHz <= maxFreq) {
      markers.push({ label: 'F3', hz: focoMetrics.f3EstHz, color: colors.secondary, dashed: false });
    }
    if (Number.isFinite(focoMetrics.centroidHz) && focoMetrics.centroidHz >= minFreq && focoMetrics.centroidHz <= maxFreq) {
      markers.push({ label: t('chart_spectrum_centroid'), hz: focoMetrics.centroidHz, color: colors.amber, dashed: true });
    }
  }

  markers.sort((a, b) => a.hz - b.hz);

  const placedLabels = [];
  for (const m of markers) {
    const x = xOf(m.hz);
    ctx.save();
    if (m.dashed) ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(x, pad.top);
    ctx.lineTo(x, pad.top + plotH);
    ctx.strokeStyle = hexToRgba(m.color, 0.78);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();

    const text = `${m.label} ${Math.round(m.hz)}`;
    ctx.font = `600 10px ${colors.fontMono}`;
    const textW = ctx.measureText(text).width;
    const pillW = textW + 10;
    const pillH = 16;
    let pillX = clamp(x - pillW / 2, pad.left, pad.left + plotW - pillW);
    const candidateRows = [pad.top - 22, pad.top + 4, pad.top + 26];
    let pillY = candidateRows[0];
    for (const rowY of candidateRows) {
      const collides = placedLabels.some(
        (p) =>
          Math.abs(p.y - rowY) < pillH + 2 &&
          !(pillX + pillW + 4 < p.x || pillX > p.x + p.w + 4)
      );
      if (!collides) {
        pillY = rowY;
        break;
      }
      pillY = rowY;
    }
    placedLabels.push({ x: pillX, y: pillY, w: pillW });

    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 4);
    ctx.fillStyle = hexToRgba(m.color, colors.isDark ? 0.24 : 0.16);
    ctx.fill();
    ctx.strokeStyle = hexToRgba(m.color, 0.65);
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = colors.text;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, pillX + pillW / 2, pillY + pillH / 2 + 0.5);
  }

  ctx.restore();
}
