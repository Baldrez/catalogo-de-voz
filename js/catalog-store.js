import {
  PILLARS,
  GOAL_PRESETS,
  EXERCISES_BY_PILLAR,
  CLASSIFICATION_BANDS,
} from './knowledge-base.js';
import { EXERCISES_EN_BY_ID } from './i18n-en-content.js';

const PROFILE_STORAGE_KEY = 'catalogo_voz_profile_v1';
const CATALOG_STORAGE_KEY = 'catalogo_voz_entries_v1';
const LANG_STORAGE_KEY = 'catalogo-voz-lang';
const PILLAR_IDS = ['tom', 'opacidade', 'foco', 'flutuacao'];

const FALLBACK_TARGETS = {
  tom: { min: 185, max: 245, ideal: 215 },
  opacidade: { min: 20, max: 48, ideal: 34 },
  foco: { min: 62, max: 88, ideal: 75 },
  flutuacao: { min: 55, max: 88, ideal: 72 },
};

const PILLAR_UNITS = {
  tom: 'Hz',
  opacidade: '/100',
  foco: '/100',
  flutuacao: '/100',
};

const PILLAR_FALLBACK_NAMES = {
  tom: 'Tom',
  opacidade: 'Opacidade',
  foco: 'Foco',
  flutuacao: 'Flutuação',
};

const PILLAR_NAMES_EN = {
  tom: 'Pitch',
  opacidade: 'Vocal Weight (Opacity)',
  foco: 'Resonance (Focus)',
  flutuacao: 'Intonation (Fluctuation)',
};

const GOAL_NAMES_EN = {
  feminina_brilhante: 'Bright Feminine',
  feminina_suave: 'Soft Feminine',
  androgena: 'Androgynous / Neutral',
  masculina_suave: 'Soft Masculine',
  personalizado: 'Custom',
};

const BAND_LABELS_EN = {
  'Muito grave': 'Very deep',
  'Grave': 'Low',
  'Andrógino': 'Androgynous',
  'Agudo / Feminino': 'High / Feminine',
  'Muito agudo': 'Very high',
  'Muito leve / Arejada': 'Very light / Breathy',
  'Muito leve': 'Very light',
  'Leve': 'Light',
  'Equilibrada': 'Balanced',
  'Pesada / Densa': 'Heavy / Dense',
  'Densa / Pesada': 'Heavy / Dense',
  'Muito pesada / Opaca': 'Very heavy / Opaque',
  'Muito densa': 'Very dense',
  'Muito escuro / Grande': 'Very dark / Large',
  'Muito escuro': 'Very dark',
  'Escuro / Posterior': 'Dark / Back',
  'Escuro / Aberto': 'Dark / Open',
  'Neutro / Central': 'Neutral / Central',
  'Equilibrado': 'Balanced',
  'Brilhante / Frontal': 'Bright / Forward',
  'Muito brilhante / Pequeno': 'Very bright / Small',
  'Muito brilhante': 'Very bright',
  'Monótona': 'Monotone',
  'Contida': 'Restrained',
  'Moderada': 'Moderate',
  'Melódica / Expressiva': 'Melodic / Expressive',
  'Melódica': 'Melodic',
  'Muito melódica': 'Very melodic',
  'Muito estável': 'Very steady',
  'Discreta': 'Subtle',
  'Muito expressiva': 'Very expressive',
  'Abaixo': 'Below',
  'Acima': 'Above',
};

// Fallback em memória para execução fora do navegador (ex.: Node.js)
const memoryStorage = new Map();

function getStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      const testKey = '__catalogo_voz_storage_test__';
      globalThis.localStorage.setItem(testKey, '1');
      globalThis.localStorage.removeItem(testKey);
      return {
        getItem: (key) => globalThis.localStorage.getItem(key),
        setItem: (key, value) => globalThis.localStorage.setItem(key, value),
        removeItem: (key) => globalThis.localStorage.removeItem(key),
      };
    }
  } catch {
    // Continua com fallback em memória
  }

  return {
    getItem: (key) => (memoryStorage.has(key) ? memoryStorage.get(key) : null),
    setItem: (key, value) => memoryStorage.set(key, String(value)),
    removeItem: (key) => memoryStorage.delete(key),
  };
}

function resolveLang(lang) {
  if (lang === 'en' || lang === 'pt-BR') return lang;
  const stored = getStorage().getItem(LANG_STORAGE_KEY);
  return stored === 'en' ? 'en' : 'pt-BR';
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function round(value, decimals = 1) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  const factor = 10 ** decimals;
  return Math.round(num * factor) / factor;
}

function getGoalPreset(presetId) {
  if (!GOAL_PRESETS || !presetId) return null;
  if (Array.isArray(GOAL_PRESETS)) {
    return GOAL_PRESETS.find((preset) => preset && preset.id === presetId) || null;
  }
  if (typeof GOAL_PRESETS === 'object') {
    return GOAL_PRESETS[presetId] || null;
  }
  return null;
}

function getDefaultGoalPresetId() {
  if (getGoalPreset('feminina_brilhante')) return 'feminina_brilhante';
  if (Array.isArray(GOAL_PRESETS) && GOAL_PRESETS.length > 0) {
    return GOAL_PRESETS[0].id;
  }
  if (GOAL_PRESETS && typeof GOAL_PRESETS === 'object') {
    const firstKey = Object.keys(GOAL_PRESETS)[0];
    if (firstKey) return firstKey;
  }
  return 'feminina_brilhante';
}

function cloneTargetRange(range, fallback) {
  const src = range && typeof range === 'object' ? range : fallback;
  const rawMin = Number.isFinite(Number(src?.min)) ? Number(src.min) : fallback.min;
  const rawMax = Number.isFinite(Number(src?.max)) ? Number(src.max) : fallback.max;
  const min = Math.min(rawMin, rawMax);
  const max = Math.max(rawMin, rawMax);
  const rawIdeal = Number.isFinite(Number(src?.ideal))
    ? Number(src.ideal)
    : (min + max) / 2;
  const ideal = clamp(rawIdeal, min, max);
  return {
    min: round(min, 1),
    max: round(max, 1),
    ideal: round(ideal, 1),
  };
}

function sanitizeTargets(targets, baseTargets = FALLBACK_TARGETS) {
  const result = {};
  for (const pillarId of PILLAR_IDS) {
    const fallback = baseTargets[pillarId] || FALLBACK_TARGETS[pillarId];
    const bounds = pillarId === 'tom' ? { min: 65, max: 380 } : { min: 0, max: 100 };
    const normalized = cloneTargetRange(targets?.[pillarId], fallback);
    const min = clamp(normalized.min, bounds.min, bounds.max);
    const max = clamp(normalized.max, min, bounds.max);
    const ideal = clamp(normalized.ideal, min, max);
    result[pillarId] = {
      min: round(min, 0),
      max: round(max, 0),
      ideal: round(ideal, 0),
    };
  }
  return result;
}

function createDefaultProfile() {
  const defaultPresetId = getDefaultGoalPresetId();
  const preset = getGoalPreset(defaultPresetId);
  const baseTargets = sanitizeTargets(preset?.targets || FALLBACK_TARGETS, FALLBACK_TARGETS);

  return {
    nome: '',
    goalPresetId: defaultPresetId,
    customTargets: baseTargets,
    notasObjetivo: '',
  };
}

function sanitizeProfile(input) {
  const defaults = createDefaultProfile();
  if (!input || typeof input !== 'object') {
    return defaults;
  }

  const presetId =
    typeof input.goalPresetId === 'string' &&
    (input.goalPresetId === 'personalizado' || Boolean(getGoalPreset(input.goalPresetId)))
      ? input.goalPresetId
      : defaults.goalPresetId;

  const selectedPreset = getGoalPreset(presetId);
  const baseTargets = selectedPreset?.targets || defaults.customTargets;

  return {
    nome: typeof input.nome === 'string' ? input.nome.trim() : defaults.nome,
    goalPresetId: presetId,
    customTargets: sanitizeTargets(input.customTargets, baseTargets),
    notasObjetivo:
      typeof input.notasObjetivo === 'string' ? input.notasObjetivo.trim() : defaults.notasObjetivo,
  };
}

export function loadProfile() {
  const storage = getStorage();
  const raw = storage.getItem(PROFILE_STORAGE_KEY);
  if (!raw) {
    return createDefaultProfile();
  }

  try {
    const parsed = JSON.parse(raw);
    return sanitizeProfile(parsed);
  } catch {
    return createDefaultProfile();
  }
}

export function saveProfile(profile) {
  const sanitized = sanitizeProfile(profile);
  const storage = getStorage();
  storage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(sanitized));
  return sanitized;
}

export function getEffectiveTargets(profile) {
  const safeProfile = sanitizeProfile(profile);
  if (safeProfile.goalPresetId === 'personalizado') {
    return sanitizeTargets(safeProfile.customTargets, FALLBACK_TARGETS);
  }
  const preset = getGoalPreset(safeProfile.goalPresetId);
  if (preset && preset.targets) {
    return sanitizeTargets(preset.targets, FALLBACK_TARGETS);
  }
  return sanitizeTargets(safeProfile.customTargets, FALLBACK_TARGETS);
}

function normalizeTomTo100(hz) {
  const value = Number(hz);
  if (!Number.isFinite(value)) return 0;
  return round(clamp(((value - 80) / (300 - 80)) * 100, 0, 100), 1);
}

function getPillarRawValue(metrics, pillarId) {
  if (!metrics || typeof metrics !== 'object') return 0;
  if (pillarId === 'tom') {
    const candidate =
      metrics.tom?.medianHz ?? metrics.tom?.meanHz ?? 0;
    return Number.isFinite(Number(candidate)) ? Number(candidate) : 0;
  }
  const candidate = metrics[pillarId]?.score ?? 0;
  return Number.isFinite(Number(candidate)) ? Number(candidate) : 0;
}

function resolveBandLabel(pillarId, value, lang = 'pt-BR') {
  const translate = (label) => (lang === 'en' ? (BAND_LABELS_EN[label] || label) : label);
  const bands = CLASSIFICATION_BANDS?.[pillarId];
  if (Array.isArray(bands) && bands.length > 0) {
    for (const band of bands) {
      if (!band || typeof band !== 'object') continue;
      const min = Number.isFinite(Number(band.min)) ? Number(band.min) : -Infinity;
      const max = Number.isFinite(Number(band.max)) ? Number(band.max) : Infinity;
      if (value >= min && value <= max) {
        return translate(band.label || band.nome || band.descricao || String(value));
      }
    }
    const last = bands[bands.length - 1];
    const first = bands[0];
    if (first && Number.isFinite(Number(first.min)) && value < Number(first.min)) {
      return translate(first.label || first.nome || 'Abaixo');
    }
    if (last) {
      return translate(last.label || last.nome || 'Acima');
    }
  }

  if (pillarId === 'tom') {
    if (value < 120) return translate('Muito grave');
    if (value < 155) return translate('Grave');
    if (value < 185) return translate('Andrógino');
    if (value < 245) return translate('Agudo / Feminino');
    return translate('Muito agudo');
  }
  if (pillarId === 'opacidade') {
    if (value < 25) return translate('Muito leve');
    if (value < 45) return translate('Leve');
    if (value < 65) return translate('Moderada');
    if (value < 82) return translate('Densa / Pesada');
    return translate('Muito densa');
  }
  if (pillarId === 'foco') {
    if (value < 25) return translate('Muito escuro');
    if (value < 45) return translate('Escuro / Aberto');
    if (value < 65) return translate('Equilibrado');
    if (value < 82) return translate('Brilhante / Frontal');
    return translate('Muito brilhante');
  }
  if (value < 25) return translate('Muito estável');
  if (value < 45) return translate('Discreta');
  if (value < 65) return translate('Moderada');
  if (value < 82) return translate('Melódica');
  return translate('Muito expressiva');
}

function computeAlignment(pillarId, value, target) {
  const { min, max, ideal } = target;
  const nearMargin = pillarId === 'tom' ? 18 : 10;
  const maxDistance = pillarId === 'tom' ? 110 : 55;

  if (value >= min && value <= max) {
    const distFromIdeal = Math.abs(value - ideal);
    const maxEdgeDist = Math.max(ideal - min, max - ideal, 1);
    const score = 100 - (distFromIdeal / maxEdgeDist) * 18;
    return {
      scoreAlignment: Math.round(clamp(score, 82, 100)),
      status: 'alinhado',
      direction: 'manter',
    };
  }

  const isBelow = value < min;
  const outsideDist = isBelow ? min - value : value - max;
  const direction = isBelow ? 'aumentar' : 'diminuir';

  if (outsideDist <= nearMargin) {
    const score = 81 - (outsideDist / nearMargin) * 15;
    return {
      scoreAlignment: Math.round(clamp(score, 66, 81)),
      status: 'proximo',
      direction,
    };
  }

  const beyond = outsideDist - nearMargin;
  const ratio = clamp(beyond / Math.max(maxDistance - nearMargin, 1), 0, 1);
  const score = 65 * (1 - ratio ** 0.85);

  return {
    scoreAlignment: Math.round(clamp(score, 0, 65)),
    status: isBelow ? 'abaixo' : 'acima',
    direction,
  };
}

function formatDeltaText(pillarId, value, target, status, lang = 'pt-BR') {
  const unitLabel = pillarId === 'tom' ? 'Hz' : 'pts';
  if (lang === 'en') {
    if (status === 'alinhado') {
      const diffIdeal = Math.round(value - target.ideal);
      if (Math.abs(diffIdeal) <= (pillarId === 'tom' ? 5 : 3)) {
        return `On target ideal (${Math.round(target.ideal)} ${unitLabel})`;
      }
      const sign = diffIdeal > 0 ? '+' : '';
      return `Within target range (${sign}${diffIdeal} ${unitLabel} from ideal)`;
    }

    if (value < target.min) {
      const diff = Math.round(target.min - value);
      return `About ${diff} ${unitLabel} below target`;
    }

    const diff = Math.round(value - target.max);
    return `About ${diff} ${unitLabel} above target`;
  }

  if (status === 'alinhado') {
    const diffIdeal = Math.round(value - target.ideal);
    if (Math.abs(diffIdeal) <= (pillarId === 'tom' ? 5 : 3)) {
      return `No ponto ideal (${Math.round(target.ideal)} ${unitLabel})`;
    }
    const sinal = diffIdeal > 0 ? '+' : '';
    return `Dentro da meta (${sinal}${diffIdeal} ${unitLabel} do ideal)`;
  }

  if (value < target.min) {
    const diff = Math.round(target.min - value);
    return `−${diff} ${unitLabel} abaixo do mínimo`;
  }

  const diff = Math.round(value - target.max);
  return `+${diff} ${unitLabel} acima do máximo`;
}

function buildPillarFeedback(
  pillarId,
  nome,
  value,
  target,
  status,
  direction,
  classificationLabel,
  lang = 'pt-BR'
) {
  const unit = pillarId === 'tom' ? 'Hz' : '/100';
  const rangeStr = `${Math.round(target.min)}–${Math.round(target.max)} ${pillarId === 'tom' ? 'Hz' : 'pts'}`;
  const valueStr = `${Math.round(value)}${unit}`;

  if (lang === 'en') {
    if (status === 'alinhado') {
      return {
        feedbackResumo: `${nome} at ${valueStr} (${classificationLabel}), comfortably within your target range (${rangeStr}).`,
        recomendacaoAcao: `Keep this adjustment relaxed and tension-free, reinforcing the pattern in everyday speech.`,
      };
    }

    if (status === 'proximo') {
      const nudge =
        direction === 'aumentar'
          ? 'a slight upward adjustment'
          : 'a slight downward adjustment';
      return {
        feedbackResumo: `${nome} at ${valueStr} (${classificationLabel}), very close to your target (${rangeStr}).`,
        recomendacaoAcao: `Almost there! Practice ${nudge} gently and gradually to settle within the range.`,
      };
    }

    const pillarHintsEn = {
      tom: {
        aumentar: 'Explore a slightly higher average pitch without straining your throat, prioritizing lightness.',
        diminuir: 'Relax the larynx and let your pitch settle into a slightly lower, steady region.',
      },
      opacidade: {
        aumentar: 'Work on gentle vocal fold closure and steady breath support for more presence and body.',
        diminuir: 'Soften vocal fold contact with easy airflow to reduce perceived weight or density.',
      },
      foco: {
        aumentar: 'Bring resonance further forward and reduce vocal tract space for a clearer, brighter tone.',
        diminuir: 'Create a bit more space in the throat and mouth to round out the timbre and soften brightness.',
      },
      flutuacao: {
        aumentar: 'Widen stressed-syllable rises and melodic curves across sentences to sound more expressive.',
        diminuir: 'Keep your melodic curves slightly calmer and more contained, avoiding abrupt pitch jumps.',
      },
    };

    const hint =
      pillarHintsEn[pillarId]?.[direction] ||
      (direction === 'aumentar'
        ? `Gradually raise ${nome.toLowerCase()} toward your target range.`
        : `Gradually lower ${nome.toLowerCase()} toward your target range.`);

    const comparison = direction === 'aumentar' ? 'below' : 'above';
    return {
      feedbackResumo: `${nome} at ${valueStr} (${classificationLabel}), currently ${comparison} your target range (${rangeStr}).`,
      recomendacaoAcao: hint,
    };
  }

  if (status === 'alinhado') {
    return {
      feedbackResumo: `${nome} em ${valueStr} (${classificationLabel}), confortavelmente dentro da sua faixa-alvo (${rangeStr}).`,
      recomendacaoAcao: `Mantenha esse ajuste com conforto e sem tensão, consolidando o padrão na fala cotidiana.`,
    };
  }

  if (status === 'proximo') {
    const acao =
      direction === 'aumentar'
        ? 'um pequeno ajuste para cima'
        : 'um pequeno ajuste para baixo';
    return {
      feedbackResumo: `${nome} em ${valueStr} (${classificationLabel}), muito perto da sua meta (${rangeStr}).`,
      recomendacaoAcao: `Falta pouco! Pratique ${acao} de forma suave e gradual para estabilizar dentro da faixa.`,
    };
  }

  const pillarHints = {
    tom: {
      aumentar: 'Explore uma altura média levemente mais aguda, sem forçar a garganta e priorizando leveza.',
      diminuir: 'Relaxe a larínge e deixe o pitch assentar em uma região um pouco mais grave e estável.',
    },
    opacidade: {
      aumentar: 'Trabalhe mais fechamento glótico suave e apoio respiratório para trazer mais presença e corpo.',
      diminuir: 'Suavize o contato das pregas vocais com fluxo de ar leve para reduzir a sensação de peso/densidade.',
    },
    foco: {
      aumentar: 'Traga a ressonância mais para a frente e reduza o espaço vocal (sensação de som mais claro e brilhante).',
      diminuir: 'Crie um pouco mais de espaço na faringe/boca para arredondar o timbre e suavizar o brilho excessivo.',
    },
    flutuacao: {
      aumentar: 'Amplie as variações de sílabas tônicas e curvas melódicas ao longo das frases para soar mais expressivo(a).',
      diminuir: 'Deixe as curvas melódicas um pouco mais serenas e contidas, evitando saltos abruptos de altura.',
    },
  };

  const hint =
    pillarHints[pillarId]?.[direction] ||
    (direction === 'aumentar'
      ? `Busque elevar gradualmente ${nome.toLowerCase()} até a faixa desejada.`
      : `Busque reduzir gradualmente ${nome.toLowerCase()} até a faixa desejada.`);

  const comparacao = direction === 'aumentar' ? 'abaixo' : 'acima';
  return {
    feedbackResumo: `${nome} em ${valueStr} (${classificationLabel}), atualmente ${comparacao} da meta definida (${rangeStr}).`,
    recomendacaoAcao: hint,
  };
}

function localizeExerciseItem(exercise, lang = 'pt-BR') {
  if (!exercise || typeof exercise !== 'object' || lang !== 'en') return exercise;
  const translated = exercise.id ? EXERCISES_EN_BY_ID?.[exercise.id] : null;
  if (!translated) return exercise;
  return {
    ...exercise,
    ...translated,
  };
}

function getExercisesForPillar(pillarId, direction, lang = 'pt-BR') {
  const bucket = EXERCISES_BY_PILLAR?.[pillarId];
  if (!bucket || typeof bucket !== 'object') return [];
  const list = Array.isArray(bucket[direction])
    ? bucket[direction]
    : (Array.isArray(bucket.manter) ? bucket.manter : []);
  return list.map((ex) => localizeExerciseItem(ex, lang));
}

function buildOverallSummary(overallScore, priorityOrder, pillars, goalName, lang = 'pt-BR') {
  const firstId = priorityOrder[0];
  const secondId = priorityOrder[1];
  const first = pillars[firstId];
  const second = pillars[secondId];
  const alignedCount = PILLAR_IDS.filter((id) => pillars[id].status === 'alinhado').length;

  if (lang === 'en') {
    const targetText = goalName ? `the "${goalName}" goal` : 'your current goal';

    if (overallScore >= 85) {
      return {
        overallLabel: 'Strongly aligned with goal',
        overallSummary: `Excellent consistency! ${alignedCount} of 4 pillars are within range for ${targetText}. Keep doing light maintenance exercises to preserve comfort and naturalness in daily speech.`,
      };
    }

    if (overallScore >= 75) {
      const focusMsg =
        first && first.status !== 'alinhado'
          ? ` The biggest gain right now comes from focusing on ${first.nome}${
              second && second.status !== 'alinhado' ? ` and ${second.nome}` : ''
            }.`
          : '';
      return {
        overallLabel: 'Great progress',
        overallSummary: `You are making strong progress toward ${targetText}, with ${alignedCount} of 4 pillars aligned.${focusMsg} Short, relaxed daily practice sessions help build consistency quickly.`,
      };
    }

    if (overallScore >= 68) {
      const focusMsg =
        first && first.status !== 'alinhado'
          ? ` The biggest gain right now comes from giving gentle focus to ${first.nome}${
              second && second.status !== 'alinhado' ? ` and ${second.nome}` : ''
            }.`
          : '';
      return {
        overallLabel: 'Making progress',
        overallSummary: `You already have a solid foundation toward ${targetText}, with ${alignedCount} of 4 pillars aligned.${focusMsg} Short, tension-free daily practice tends to bring steady progress.`,
      };
    }

    const focusList = [first, second]
      .filter((p) => p && p.status !== 'alinhado')
      .map((p) => p.nome)
      .join(' and ');

    return {
      overallLabel: 'Starting point',
      overallSummary: `Great first step recording your voice for ${targetText}. Every voice adapts at its own pace${
        focusList ? `, and starting with ${focusList} can make everything else easier` : ''
      }. Always prioritize comfort, easy breathing, and hydration.`,
    };
  }

  const targetText = goalName ? `o objetivo "${goalName}"` : 'o seu objetivo atual';

  if (overallScore >= 85) {
    return {
      overallLabel: 'Muito alinhado ao objetivo',
      overallSummary: `Excelente consistência! ${alignedCount} de 4 pilares estão dentro da faixa para ${targetText}. Continue praticando exercícios leves de manutenção para manter o conforto e a naturalidade no dia a dia.`,
    };
  }

  if (overallScore >= 68) {
    const focusMsg =
      first && first.status !== 'alinhado'
        ? ` O maior ganho agora vem de dar atenção especial a ${first.nome}${
            second && second.status !== 'alinhado' ? ` e ${second.nome}` : ''
          }.`
        : '';
    return {
      overallLabel: 'Em evolução',
      overallSummary: `Você já tem uma boa base rumo a ${targetText}, com ${alignedCount} de 4 pilares bem alinhados.${focusMsg} Pequenas práticas diárias e sem tensão costumam trazer avanços rápidos.`,
    };
  }

  const focusList = [first, second]
    .filter((p) => p && p.status !== 'alinhado')
    .map((p) => p.nome)
    .join(' e ');

  return {
    overallLabel: 'Ponto de partida',
    overallSummary: `Ótimo primeiro passo ao registrar sua voz em relação ${goalName ? `ao objetivo "${goalName}"` : 'ao seu objetivo atual'}. Cada voz tem seu próprio ritmo de adaptação${
      focusList ? `, e começar trabalhando ${focusList} pode facilitar todo o resto` : ''
    }. Priorize sempre conforto, respiração leve e hidratação.`,
  };
}

export function classifyVoice(metrics, profile, lang) {
  const activeLang = resolveLang(lang);
  const safeProfile = sanitizeProfile(profile);
  const targets = getEffectiveTargets(safeProfile);
  const selectedPreset = getGoalPreset(safeProfile.goalPresetId);
  const goalName = activeLang === 'en'
    ? (GOAL_NAMES_EN[safeProfile.goalPresetId] || selectedPreset?.nome || '')
    : (selectedPreset?.nome || (safeProfile.goalPresetId === 'personalizado' ? 'Personalizado' : ''));

  const pillars = {};

  for (const pillarId of PILLAR_IDS) {
    const meta = PILLARS?.[pillarId];
    const nome = activeLang === 'en'
      ? PILLAR_NAMES_EN[pillarId]
      : (meta?.nome || PILLAR_FALLBACK_NAMES[pillarId]);
    const unit = PILLAR_UNITS[pillarId];
    const target = targets[pillarId];
    const rawValue = getPillarRawValue(metrics, pillarId);
    const value = pillarId === 'tom' ? round(rawValue, 1) : round(clamp(rawValue, 0, 100), 1);
    const displayValue = pillarId === 'tom' ? `${Math.round(value)} Hz` : `${Math.round(value)}/100`;
    const normalizedValue = pillarId === 'tom' ? normalizeTomTo100(value) : round(clamp(value, 0, 100), 1);

    const { scoreAlignment, status, direction } = computeAlignment(pillarId, value, target);
    const classificationLabel = resolveBandLabel(pillarId, value, activeLang);
    const deltaText = formatDeltaText(pillarId, value, target, status, activeLang);
    const { feedbackResumo, recomendacaoAcao } = buildPillarFeedback(
      pillarId,
      nome,
      value,
      target,
      status,
      direction,
      classificationLabel,
      activeLang
    );
    const exercises = getExercisesForPillar(pillarId, direction, activeLang);

    pillars[pillarId] = {
      id: pillarId,
      nome,
      value,
      unit,
      displayValue,
      scoreAlignment,
      normalizedValue,
      targetMin: target.min,
      targetMax: target.max,
      targetIdeal: target.ideal,
      classificationLabel,
      status,
      deltaText,
      feedbackResumo,
      recomendacaoAcao,
      direction,
      exercises,
    };
  }

  const totalScore = PILLAR_IDS.reduce((sum, id) => sum + pillars[id].scoreAlignment, 0);
  const overallScore = Math.round(totalScore / PILLAR_IDS.length);

  const priorityOrder = [...PILLAR_IDS].sort((a, b) => {
    const scoreDiff = pillars[a].scoreAlignment - pillars[b].scoreAlignment;
    if (scoreDiff !== 0) return scoreDiff;
    const statusWeight = { abaixo: 0, acima: 0, proximo: 1, alinhado: 2 };
    return (statusWeight[pillars[a].status] ?? 3) - (statusWeight[pillars[b].status] ?? 3);
  });

  const { overallLabel, overallSummary } = buildOverallSummary(
    overallScore,
    priorityOrder,
    pillars,
    goalName,
    activeLang
  );

  return {
    overallScore,
    overallLabel,
    overallSummary,
    pillars,
    priorityOrder,
  };
}

function downsampleArray(arr, maxPoints) {
  if (!Array.isArray(arr) || arr.length <= maxPoints) {
    return Array.isArray(arr) ? arr : [];
  }
  const result = [];
  const step = (arr.length - 1) / (maxPoints - 1);
  for (let i = 0; i < maxPoints; i++) {
    const idx = Math.round(i * step);
    result.push(arr[idx]);
  }
  return result;
}

function compactMetrics(metrics) {
  if (!metrics || typeof metrics !== 'object') return metrics;

  const compactPitchTrack = downsampleArray(metrics.tom?.pitchTrack, 120).map((pt) => {
    if (!pt || typeof pt !== 'object') return pt;
    return {
      t: round(pt.t, 2),
      hz: pt.hz === null || pt.hz === undefined ? null : round(pt.hz, 1),
      confidence: round(pt.confidence ?? 0, 2),
    };
  });

  const compactSpectrum = downsampleArray(metrics.spectrum, 64).map((bin) => {
    if (!bin || typeof bin !== 'object') return bin;
    return {
      freq: round(bin.freq, 0),
      db: round(bin.db, 1),
    };
  });

  return {
    durationSec: round(metrics.durationSec ?? 0, 2),
    voicedRatio: round(metrics.voicedRatio ?? 0, 3),
    rmsMean: round(metrics.rmsMean ?? 0, 4),
    qualityWarning: metrics.qualityWarning ?? null,
    tom: {
      ...(metrics.tom || {}),
      meanHz: round(metrics.tom?.meanHz ?? 0, 1),
      medianHz: round(metrics.tom?.medianHz ?? 0, 1),
      minHz: round(metrics.tom?.minHz ?? 0, 1),
      maxHz: round(metrics.tom?.maxHz ?? 0, 1),
      rangeHz: round(metrics.tom?.rangeHz ?? 0, 1),
      p10Hz: round(metrics.tom?.p10Hz ?? 0, 1),
      p90Hz: round(metrics.tom?.p90Hz ?? 0, 1),
      noteMean: metrics.tom?.noteMean || '',
      pitchTrack: compactPitchTrack,
    },
    opacidade: {
      ...(metrics.opacidade || {}),
      score: round(metrics.opacidade?.score ?? 0, 1),
      spectralTiltDb: round(metrics.opacidade?.spectralTiltDb ?? 0, 2),
      h1h2ProxyDb: round(metrics.opacidade?.h1h2ProxyDb ?? 0, 2),
      hnrProxy: round(metrics.opacidade?.hnrProxy ?? 0, 2),
      lowMidRatio: round(metrics.opacidade?.lowMidRatio ?? 0, 3),
    },
    foco: {
      ...(metrics.foco || {}),
      score: round(metrics.foco?.score ?? 0, 1),
      centroidHz: round(metrics.foco?.centroidHz ?? 0, 0),
      rolloffHz: round(metrics.foco?.rolloffHz ?? 0, 0),
      f1EstHz: round(metrics.foco?.f1EstHz ?? 0, 0),
      f2EstHz: round(metrics.foco?.f2EstHz ?? 0, 0),
      f3EstHz: round(metrics.foco?.f3EstHz ?? 0, 0),
      brightnessRatio: round(metrics.foco?.brightnessRatio ?? 0, 3),
    },
    flutuacao: {
      ...(metrics.flutuacao || {}),
      score: round(metrics.flutuacao?.score ?? 0, 1),
      stdSemitones: round(metrics.flutuacao?.stdSemitones ?? 0, 2),
      rangeSemitones: round(metrics.flutuacao?.rangeSemitones ?? 0, 2),
      iqrSemitones: round(metrics.flutuacao?.iqrSemitones ?? 0, 2),
      slopeFinalHzPerSec: round(metrics.flutuacao?.slopeFinalHzPerSec ?? 0, 2),
      endingType: metrics.flutuacao?.endingType || 'estavel',
      directionChangesPerSec: round(metrics.flutuacao?.directionChangesPerSec ?? 0, 2),
    },
    spectrum: compactSpectrum,
  };
}

function generateEntryId() {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }
  return `voz_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function loadCatalog() {
  const storage = getStorage();
  const raw = storage.getItem(CATALOG_STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCatalog(entries) {
  const list = Array.isArray(entries) ? entries : [];
  const storage = getStorage();
  storage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(list));
  return list;
}

export function addCatalogEntry(entry) {
  const safeSource =
    entry?.sourceType === 'mic' || entry?.sourceType === 'upload' || entry?.sourceType === 'demo'
      ? entry.sourceType
      : 'mic';

  const normalizedEntry = {
    id: entry?.id || generateEntryId(),
    createdAt: entry?.createdAt || new Date().toISOString(),
    label: typeof entry?.label === 'string' && entry.label.trim()
      ? entry.label.trim()
      : 'Análise vocal',
    phraseText: typeof entry?.phraseText === 'string' ? entry.phraseText.trim() : '',
    sourceType: safeSource,
    goalName: typeof entry?.goalName === 'string' ? entry.goalName.trim() : '',
    metrics: compactMetrics(entry?.metrics),
    assessment: entry?.assessment || null,
    notes: typeof entry?.notes === 'string' ? entry.notes.trim() : '',
  };

  const current = loadCatalog();
  const updated = [normalizedEntry, ...current];
  saveCatalog(updated);
  return normalizedEntry;
}

export function deleteCatalogEntry(id) {
  const current = loadCatalog();
  const updated = current.filter((item) => item && item.id !== id);
  saveCatalog(updated);
  return updated;
}

export function clearCatalog() {
  saveCatalog([]);
  return [];
}

export function exportCatalogJSON(entries) {
  const list = Array.isArray(entries) ? entries : loadCatalog();
  return JSON.stringify(list, null, 2);
}

function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",;\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportCatalogCSV(entries) {
  const list = Array.isArray(entries) ? entries : loadCatalog();
  const headers = [
    'Data',
    'Rótulo',
    'Origem',
    'Objetivo',
    'Aderência Geral (%)',
    'Classificação Geral',
    'Tom (Hz)',
    'Tom (Classificação)',
    'Tom (Status)',
    'Opacidade (0-100)',
    'Opacidade (Classificação)',
    'Opacidade (Status)',
    'Foco (0-100)',
    'Foco (Classificação)',
    'Foco (Status)',
    'Flutuação (0-100)',
    'Flutuação (Classificação)',
    'Flutuação (Status)',
    'Duração (s)',
    'Proporção Vozeada (%)',
    'Frase',
    'Notas',
  ];

  const sourceLabels = {
    mic: 'Microfone',
    upload: 'Upload',
    demo: 'Demonstração',
  };

  const rows = list.map((entry) => {
    const p = entry?.assessment?.pillars || {};
    const m = entry?.metrics || {};
    const voicedPct = Number.isFinite(Number(m.voicedRatio))
      ? Math.round(Number(m.voicedRatio) * 100)
      : '';

    return [
      entry?.createdAt || '',
      entry?.label || '',
      sourceLabels[entry?.sourceType] || entry?.sourceType || '',
      entry?.goalName || '',
      entry?.assessment?.overallScore ?? '',
      entry?.assessment?.overallLabel || '',
      p.tom?.value ?? m.tom?.medianHz ?? '',
      p.tom?.classificationLabel || '',
      p.tom?.status || '',
      p.opacidade?.value ?? m.opacidade?.score ?? '',
      p.opacidade?.classificationLabel || '',
      p.opacidade?.status || '',
      p.foco?.value ?? m.foco?.score ?? '',
      p.foco?.classificationLabel || '',
      p.foco?.status || '',
      p.flutuacao?.value ?? m.flutuacao?.score ?? '',
      p.flutuacao?.classificationLabel || '',
      p.flutuacao?.status || '',
      m.durationSec ?? '',
      voicedPct,
      entry?.phraseText || '',
      entry?.notes || '',
    ].map(escapeCsvCell).join(',');
  });

  return `\uFEFF${[headers.map(escapeCsvCell).join(','), ...rows].join('\r\n')}`;
}

export function buildCatalogReportText(entry, lang) {
  const activeLang = resolveLang(lang);
  const isEn = activeLang === 'en';

  if (!entry || typeof entry !== 'object') {
    return isEn
      ? '# Voice Analysis Report\n\nNo entry selected.'
      : '# Relatório de Análise Vocal\n\nNenhuma entrada selecionada.';
  }

  const sourceLabels = isEn
    ? {
        mic: 'Live microphone',
        upload: 'Uploaded file',
        demo: 'Demo voice',
      }
    : {
        mic: 'Microfone ao vivo',
        upload: 'Arquivo enviado',
        demo: 'Voz de demonstração',
      };

  const statusLabels = isEn
    ? {
        alinhado: 'Aligned',
        proximo: 'Close to target',
        abaixo: 'Below target',
        acima: 'Above target',
      }
    : {
        alinhado: 'Alinhado',
        proximo: 'Próximo da meta',
        abaixo: 'Abaixo da meta',
        acima: 'Acima da meta',
      };

  const directionLabels = isEn
    ? {
        manter: 'Maintain',
        aumentar: 'Increase',
        diminuir: 'Decrease',
      }
    : {
        manter: 'Manutenção',
        aumentar: 'Elevar',
        diminuir: 'Reduzir',
      };

  let dateLabel = entry.createdAt || '';
  if (entry.createdAt) {
    const parsed = new Date(entry.createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      dateLabel = parsed.toLocaleString(isEn ? 'en-US' : 'pt-BR');
    }
  }

  const lines = [];
  const defaultTitle = isEn ? 'Analysis' : 'Análise';
  lines.push(
    isEn
      ? `# Voice Analysis Report — ${entry.label || defaultTitle}`
      : `# Relatório de Análise Vocal — ${entry.label || defaultTitle}`
  );
  lines.push('');
  lines.push(`- **${isEn ? 'Date' : 'Data'}:** ${dateLabel || (isEn ? 'Not provided' : 'Não informada')}`);
  lines.push(
    `- **${isEn ? 'Source' : 'Origem'}:** ${
      sourceLabels[entry.sourceType] || entry.sourceType || (isEn ? 'Not provided' : 'Não informada')
    }`
  );
  if (entry.goalName) {
    lines.push(`- **${isEn ? 'Goal' : 'Objetivo'}:** ${entry.goalName}`);
  }
  if (entry.metrics?.durationSec) {
    const voiced = Math.round((entry.metrics.voicedRatio ?? 0) * 100);
    lines.push(
      isEn
        ? `- **Duration:** ${round(entry.metrics.durationSec, 1)} s (voiced speech: ${voiced}%)`
        : `- **Duração:** ${round(entry.metrics.durationSec, 1)} s (fala vozeada: ${voiced}%)`
    );
  }
  if (entry.phraseText) {
    lines.push(`- **${isEn ? 'Phrase analyzed' : 'Frase avaliada'}:** "${entry.phraseText}"`);
  }
  if (entry.notes) {
    lines.push(`- **${isEn ? 'Personal notes' : 'Notas pessoais'}:** ${entry.notes}`);
  }

  const assessment = entry.assessment;
  if (assessment) {
    lines.push('');
    lines.push(isEn ? '## Overall Summary' : '## Resumo Geral');
    lines.push(`**${assessment.overallScore}/100 — ${assessment.overallLabel}**`);
    lines.push('');
    lines.push(assessment.overallSummary || '');

    const order = Array.isArray(assessment.priorityOrder) && assessment.priorityOrder.length > 0
      ? assessment.priorityOrder
      : PILLAR_IDS;

    lines.push('');
    lines.push(isEn ? '## The 4 Vocal Pillars' : '## Os 4 Pilares Vocais');

    for (const pillarId of PILLAR_IDS) {
      const p = assessment.pillars?.[pillarId];
      if (!p) continue;
      const unitLabel = pillarId === 'tom' ? 'Hz' : 'pts';
      lines.push('');
      lines.push(`### ${p.nome}: ${p.displayValue} (${statusLabels[p.status] || p.status})`);
      lines.push(`- **${isEn ? 'Classification' : 'Classificação'}:** ${p.classificationLabel}`);
      lines.push(`- **${isEn ? 'Target' : 'Meta'}:** ${p.targetMin}–${p.targetMax} ${unitLabel} (ideal: ${p.targetIdeal} ${unitLabel})`);
      lines.push(`- **${isEn ? 'Alignment' : 'Alinhamento'}:** ${p.scoreAlignment}/100 — ${p.deltaText}`);
      lines.push(`- **Feedback:** ${p.feedbackResumo}`);
      lines.push(`- **${isEn ? 'Suggested action' : 'Ação sugerida'}:** ${p.recomendacaoAcao}`);
    }

    lines.push('');
    lines.push(
      isEn
        ? '## Recommended Practice Plan (by priority)'
        : '## Plano de Prática Recomendado (por prioridade)'
    );

    for (const pillarId of order) {
      const p = assessment.pillars?.[pillarId];
      if (!p) continue;
      const exercises = Array.isArray(p.exercises) ? p.exercises.slice(0, 2) : [];
      if (exercises.length === 0) continue;

      lines.push('');
      const dirLabel = directionLabels[p.direction] || p.direction;
      lines.push(`### ${p.nome} (${dirLabel})`);
      for (const rawEx of exercises) {
        const ex = localizeExerciseItem(rawEx, activeLang);
        const metaParts = [ex.duracao, ex.dificuldade].filter(Boolean).join(' • ');
        lines.push(`- **${ex.titulo}**${metaParts ? ` (${metaParts})` : ''}`);
        if (Array.isArray(ex.passos) && ex.passos.length > 0) {
          ex.passos.forEach((passo, idx) => {
            lines.push(`  ${idx + 1}. ${passo}`);
          });
        }
        if (ex.dicaSeguranca) {
          lines.push(`  *${isEn ? 'Safety' : 'Segurança'}:* ${ex.dicaSeguranca}`);
        }
        if (ex.fonte) {
          lines.push(`  *${isEn ? 'Source' : 'Fonte'}:* ${ex.fonte}`);
        }
      }
    }
  }

  lines.push('');
  lines.push('---');
  lines.push(
    isEn
      ? 'Generated by Voice Catalog (local, supportive analysis of the 4 vocal pillars).'
      : 'Gerado pelo Catálogo de Voz (análise local e acolhedora dos 4 pilares vocais).'
  );

  return lines.join('\n');
}
