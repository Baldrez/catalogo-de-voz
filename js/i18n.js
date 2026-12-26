/**
 * i18n.js
 * Internacionalização completa (pt-BR / en) para o Catálogo de Voz.
 * Importa conteúdo pedagógico traduzido de ./i18n-en-content.js.
 */

import {
  PILLARS_EN,
  GOAL_PRESETS_EN,
  GENERIC_PHRASES_EN,
  EXERCISES_EN_BY_ID,
  VOCAL_HEALTH_TIPS_EN,
  REFERENCES_EN_BY_URL,
  BAND_LABELS_EN,
} from './i18n-en-content.js';

const LANG_STORAGE_KEY = 'catalogo-voz-lang';
const SUPPORTED_LANGS = ['pt-BR', 'en'];
let memoryLang = 'pt-BR';

export function getLang() {
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem) {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'pt-BR') return saved;
    }
  } catch {
    // Fallback em memória
  }
  return memoryLang;
}

export function setLang(lang) {
  const next = SUPPORTED_LANGS.includes(lang) ? lang : 'pt-BR';
  memoryLang = next;
  try {
    if (typeof localStorage !== 'undefined' && localStorage.setItem) {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    }
  } catch {
    // Ignora erro de storage
  }
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('lang', next);
  }
  return next;
}

export const UI_STRINGS = {
  'pt-BR': {
    // ── index.html data-i18n (100 chaves) ──
    page_title: 'Catálogo de Voz — Análise dos 4 Pilares Vocais',
    skip_link: 'Ir para o conteúdo principal',
    app_title: 'Catálogo de Voz',
    app_subtitle: 'Análise dos 4 Pilares Vocais',
    goal_pill_label: 'Objetivo:',
    tab_analisar: 'Analisar Voz',
    tab_catalogo: 'Meu Catálogo',
    tab_objetivo: 'Meu Objetivo',
    tab_guia: 'Guia dos 4 Pilares',

    analyze_heading: 'Estúdio de Análise',
    analyze_lead:
      'Leia uma frase em voz natural, envie um áudio ou experimente uma voz de demonstração para observar seu Tom, Opacidade, Foco e Flutuação.',
    privacy_note: '100% no seu navegador — seu áudio não sai do dispositivo.',
    step1_label: 'Passo 1 · Roteiro de leitura',
    step1_title: 'Escolha ou personalize sua frase',
    phrase_focus_default: 'Equilíbrio fonético',
    phrase_select_label: 'Frase genérica sugerida',
    phrase_loading: 'Carregando frases...',
    btn_random_phrase: 'Sortear outra',
    phrase_text_aria: 'Texto da frase para ler durante a gravação',

    step2a_label: 'Passo 2A · Microfone',
    step2a_title: 'Gravar agora',
    step2a_desc: 'Fale a frase com calma, a um palmo do microfone, sem forçar a garganta.',
    btn_record_start: 'Iniciar gravação',
    btn_record_stop: 'Parar e analisar',
    record_status_ready: 'Pronto para gravar quando você estiver confortável.',
    step2b_label: 'Passo 2B · Arquivo',
    step2b_title: 'Enviar áudio gravado',
    dropzone_title: 'Clique para escolher ou arraste um arquivo',
    dropzone_hint: 'WAV, MP3, OGG, M4A ou WEBM',

    demo_step_label: 'Sem microfone agora?',
    demo_title: 'Experimente uma voz de demonstração',
    demo_desc:
      'Ouça e analise na hora quatro vozes de demonstração distintas (com fallback sintético offline) para conhecer os pilares.',
    demo_grave_densa: 'Grave & densa',
    demo_grave_densa_meta: '~115 Hz',
    demo_androgina_equilibrada: 'Andrógina equilibrada',
    demo_androgina_equilibrada_meta: '~165 Hz',
    demo_feminina_brilhante: 'Feminina brilhante',
    demo_feminina_brilhante_meta: '~220 Hz',
    demo_feminina_suave: 'Feminina suave',
    demo_feminina_suave_meta: '~200 Hz',

    audio_loaded_label: 'Áudio carregado',
    audio_loaded_title: 'Ouvir gravação',
    btn_reanalyze: 'Reanalisar áudio',
    result_alignment_label: 'Alinhamento com seu objetivo',
    result_waiting_title: 'Aguardando análise',
    result_waiting_summary:
      'Assim que uma amostra for analisada, você verá uma leitura clara e acolhedora dos 4 pilares.',
    duration_prefix: 'Duração:',
    voiced_prefix: 'Trecho vozeado:',

    entry_label_title: 'Rótulo deste registro',
    entry_notes_title: 'Observações pessoais (opcional)',
    btn_save_catalog: 'Salvar no catálogo',
    btn_copy_report: 'Copiar relatório',
    pillars_reading_heading: 'Leitura por pilar',
    pillars_reading_hint:
      'Comparação da sua amostra atual com a faixa-alvo do objetivo selecionado.',

    charts_section_heading: 'Visualizações acústicas',
    charts_section_hint:
      'Mapas visuais em tempo real para acompanhar equilíbrio, melodia e ressonância.',
    chart_radar_title: 'Mapa dos 4 Pilares',
    chart_radar_subtitle: 'Atual vs. faixa-alvo',
    chart_pitch_title: 'Contorno de Tom & Flutuação',
    chart_pitch_subtitle: 'Frequência fundamental (Hz) ao longo do tempo',
    chart_spectrum_title: 'Perfil Espectral · Foco & Opacidade',
    chart_spectrum_subtitle: 'Distribuição de energia (80 Hz – 5 kHz) e formantes',

    plan_step_label: 'Próximos passos',
    plan_heading: 'Plano de prática personalizado',
    catalog_heading: 'Meu Catálogo de Voz',
    catalog_lead:
      'Acompanhe sua evolução ao longo do tempo. Selecione até 2 registros para comparar lado a lado.',
    catalog_search_label: 'Buscar registros',
    catalog_filter_label: 'Filtrar por objetivo',
    filter_all_goals: 'Todos os objetivos',
    btn_export_json: 'Exportar JSON',
    btn_export_csv: 'Exportar CSV',
    btn_clear_catalog: 'Limpar tudo',

    compare_step_label: 'Comparação lado a lado',
    compare_title: 'Evolução entre os 2 registros selecionados',
    catalog_empty_title: 'Seu catálogo ainda está vazio',
    catalog_empty_desc:
      'Faça uma análise na aba Analisar Voz e salve o resultado para acompanhar seu progresso com carinho e clareza.',

    goal_heading: 'Meu Objetivo Vocal',
    goal_lead:
      'Não existe uma única voz certa. Escolha a direção que faz sentido para você agora ou ajuste cada pilar manualmente.',
    profile_name_label: 'Como prefere ser chamade?',
    goal_ref_label: 'Referência de objetivo',
    goal_ref_title: 'Escolha um perfil inicial',
    goal_ref_desc:
      'As faixas abaixo orientam os gráficos e o plano de prática — você pode mudar sempre que quiser.',
    targets_step_label: 'Ajuste fino',
    targets_heading: 'Faixas-alvo por pilar',
    targets_hint: 'Mínimo, ideal e máximo para cada parâmetro.',
    target_legend_tom: 'Tom (Hz)',
    slider_min: 'Mínimo',
    slider_ideal: 'Ideal',
    slider_max: 'Máximo',
    target_legend_opacidade: 'Opacidade / Peso (0–100)',
    target_legend_foco: 'Foco / Ressonância (0–100)',
    target_legend_flutuacao: 'Flutuação / Entonação (0–100)',
    profile_notes_label: 'Intenções e lembretes para a sua jornada',
    btn_save_profile: 'Salvar objetivo',

    guide_heading: 'Guia dos 4 Pilares Vocais',
    guide_lead:
      'Entenda de forma clara e prática como Tom, Opacidade, Foco e Flutuação trabalham juntos na percepção da voz.',
    guide_health_step: 'Cuidado e sustentabilidade',
    guide_health_heading: 'Saúde vocal acima de tudo',
    guide_refs_step: 'Fontes e leitura recomendada',
    guide_refs_heading: 'Artigos, pesquisas e tutoriais',
    footer_disclaimer:
      'Catálogo de Voz · Ferramenta educativa de autoconhecimento vocal. As métricas acústicas são estimativas de apoio e não substituem acompanhamento fonoaudiológico.',
    dialog_default_title: 'Detalhes do registro',

    // ── data-i18n-placeholder ──
    phrase_text_placeholder:
      'Escreva ou escolha uma frase confortável para ler em voz natural...',
    entry_label_placeholder: 'Ex.: Treino matinal · leitura relaxada',
    entry_notes_placeholder:
      'Como a garganta se sentiu? Estava com sono, hidratade, após aquecimento?',
    catalog_search_placeholder: 'Buscar por rótulo, frase ou observação...',
    profile_name_placeholder: 'Seu nome ou apelido (opcional)',
    profile_notes_placeholder:
      'Ex.: quero manter conforto no dia a dia e evitar tensão no pescoço...',

    // ── data-i18n-title ──
    goal_pill_title: 'Objetivo vocal ativo',
    lang_select_title: 'Idioma / Language',
    theme_toggle_title: 'Alternar tema',

    // ── data-i18n-aria-label ──
    lang_select_aria: 'Selecionar idioma da interface',
    theme_toggle_aria: 'Alternar entre tema claro e escuro',
    nav_main_aria: 'Seções principais',
    tablist_aria: 'Navegação do Catálogo de Voz',
    catalog_count_aria: 'registros salvos',
    mic_meter_aria: 'Nível de captação do microfone',
    results_section_aria: 'Resultados da análise vocal',
    chart_radar_aria: 'Gráfico radar comparando os 4 pilares vocais com a meta',
    chart_pitch_aria: 'Gráfico de contorno de tom em Hz ao longo do tempo',
    chart_spectrum_aria: 'Gráfico do espectro de frequências com marcadores de formantes',
    dialog_close_aria: 'Fechar detalhes',

    // ── Strings dinâmicas (app.js / charts.js) ──
    theme_to_light: 'Ativar tema claro',
    theme_to_dark: 'Ativar tema escuro',
    selected_badge: 'Selecionado',
    status_alinhado: 'Alinhado',
    status_proximo: 'Próximo',
    status_abaixo: 'Abaixo',
    status_acima: 'Acima',
    source_mic: 'Microfone',
    source_upload: 'Arquivo enviado',
    source_demo: 'Demonstração',
    source_sample: 'Amostra',
    dir_aumentar: 'Direção: elevar gradualmente',
    dir_diminuir: 'Direção: suavizar / reduzir',
    dir_manter: 'Direção: manter e consolidar',
    custom_goal_name: 'Personalizado',
    date_unavailable: 'Data indisponível',
    target_word: 'Meta',
    current_word: 'Atual',
    ideal_word: 'Ideal',
    priority_main: 'Prioridade 1 · Foco principal',
    priority_n: 'Prioridade {n}',
    exercise_empty: 'Continue consolidando este pilar com leveza e conforto.',
    safety_label: 'Segurança vocal:',
    source_label: 'Referência:',
    analogy_label: 'Analogia:',
    how_measure_label: 'Como medimos:',
    what_influences_label: 'O que influencia:',
    analysis_complete: 'Análise concluída',
    analysis_error: 'Não foi possível analisar este áudio.',
    phrase_picked: 'Nova frase sorteada!',
    phrase_tip: 'Sugestão: ~{sec}s',
    phrase_balance: 'Equilíbrio fonético',
    recording_finishing: 'Finalizando e analisando sua gravação...',
    recording_done: 'Gravação analisada com sucesso! Confira abaixo.',
    recording_failed: 'Não foi possível analisar a gravação.',
    recording_active: 'Gravando... leia a frase com calma e sem esforço.',
    recording_finish_err: 'Erro ao finalizar gravação.',
    mic_err: 'Não foi possível acessar o microfone.',
    file_invalid: 'Selecione um arquivo de áudio válido (WAV, MP3, OGG, M4A ou WEBM).',
    file_decoding: 'Decodificando e analisando áudio...',
    file_done: 'Áudio analisado com sucesso!',
    file_error: 'Não foi possível ler este arquivo de áudio. Tente WAV ou MP3.',
    demo_loading: 'Carregando amostra "{label}"...',
    demo_analyzed: 'Amostra "{label}" analisada! Aperte o play para ouvir.',
    reanalyze_empty: 'Nenhum áudio carregado para reanalisar.',
    reanalyze_done: 'Análise atualizada com seu objetivo atual.',
    save_need_analysis: 'Analise uma voz antes de salvar no catálogo.',
    saved_to_catalog: '"{label}" salvo no seu catálogo!',
    copy_need_analysis: 'Analise uma voz antes de copiar o relatório.',
    report_copied: 'Relatório copiado para a área de transferência!',
    report_copy_failed: 'Não foi possível copiar automaticamente.',
    compare_limit: 'Selecione no máximo 2 registros para comparar lado a lado.',
    compare_pillar: 'Pilar',
    compare_evolution: 'Evolução',
    compare_overall: 'Alinhamento geral',
    compare_label: 'Comparar',
    view_details: 'Ver detalhes',
    delete_btn: 'Excluir',
    entry_deleted: 'Registro excluído.',
    catalog_empty_toast: 'Seu catálogo está vazio.',
    exported_json: 'Catálogo exportado em JSON!',
    exported_csv: 'Catálogo exportado em CSV!',
    clear_confirm: 'Tem certeza que deseja apagar todos os registros do seu catálogo?',
    catalog_cleared: 'Catálogo limpo.',
    profile_saved_msg: 'Objetivo salvo com sucesso!',
    profile_updated_toast: 'Objetivo atualizado para "{name}"!',
    detail_date: 'Data:',
    detail_origin: 'Origem:',
    detail_goal: 'Objetivo:',
    detail_alignment: 'Alinhamento:',
    detail_phrase: 'Frase lida',
    detail_notes: 'Observações',
    detail_four_pillars: 'Os 4 Pilares',
    detail_score_prefix: 'Score:',
    pts_unit: 'pts',
    recording_label_prefix: 'Gravação',
    default_entry_prefix: 'Registro',
    btn_download_mp3: 'Baixar MP3',
    btn_no_audio_saved: 'Sem áudio salvo',
    mp3_no_audio_tooltip: 'Este registro antigo não possui áudio salvo localmente.',
    mp3_no_audio: 'Nenhum áudio salvo encontrado para este registro.',
    mp3_converting: 'Convertendo para MP3...',
    mp3_downloaded: 'MP3 "{filename}" baixado!',
    mp3_error: 'Não foi possível gerar o MP3 deste registro.',
    detail_saved_audio: 'Áudio salvo localmente',
    detail_audio_aria: 'Reproduzir áudio salvo deste registro',

    // ── Gráficos (charts.js) ──
    chart_radar_empty: 'Analise uma voz para ver o radar dos 4 pilares.',
    chart_radar_your_voice: 'Sua voz',
    chart_radar_target_range: 'Faixa-alvo',
    chart_radar_ideal: 'Ideal',
    chart_pillar_tom: 'Tom',
    chart_pillar_opacidade: 'Opacidade',
    chart_pillar_foco: 'Foco',
    chart_pillar_flutuacao: 'Flutuação',
    chart_pitch_empty: 'Sem trechos vozeados suficientes para exibir o contorno de tom.',
    chart_pitch_voiced: 'Contorno vozeado',
    chart_pitch_target: 'Meta {min}–{max} Hz',
    chart_pitch_time_unit: 's',
    chart_spectrum_empty: 'Sem dados espectrais suficientes para exibir o perfil.',
    chart_spectrum_centroid: 'Centroide',
  },

  en: {
    // ── index.html data-i18n (100 chaves) ──
    page_title: 'Voice Catalog — 4 Vocal Pillars Analysis',
    skip_link: 'Skip to main content',
    app_title: 'Voice Catalog',
    app_subtitle: '4 Vocal Pillars Analysis',
    goal_pill_label: 'Goal:',
    tab_analisar: 'Analyze Voice',
    tab_catalogo: 'My Catalog',
    tab_objetivo: 'My Goal',
    tab_guia: '4 Pillars Guide',

    analyze_heading: 'Analysis Studio',
    analyze_lead:
      'Read a phrase naturally, upload an audio file, or try a demo voice to observe your Pitch, Vocal Weight (Opacity), Resonance (Focus), and Intonation (Fluctuation).',
    privacy_note: '100% in your browser — your audio never leaves your device.',
    step1_label: 'Step 1 · Reading prompt',
    step1_title: 'Choose or customize your phrase',
    phrase_focus_default: 'Phonetic balance',
    phrase_select_label: 'Suggested practice phrase',
    phrase_loading: 'Loading phrases...',
    btn_random_phrase: 'Pick another',
    phrase_text_aria: 'Phrase text to read during recording',

    step2a_label: 'Step 2A · Microphone',
    step2a_title: 'Record now',
    step2a_desc:
      'Speak the phrase calmly, about a handspan from the mic, without straining your throat.',
    btn_record_start: 'Start recording',
    btn_record_stop: 'Stop & analyze',
    record_status_ready: 'Ready to record whenever you feel comfortable.',
    step2b_label: 'Step 2B · File',
    step2b_title: 'Upload recorded audio',
    dropzone_title: 'Click to choose or drag an audio file',
    dropzone_hint: 'WAV, MP3, OGG, M4A or WEBM',

    demo_step_label: 'No microphone right now?',
    demo_title: 'Try a demo voice',
    demo_desc:
      'Listen to and instantly analyze four distinct synthetic profiles to explore the pillars.',
    demo_grave_densa: 'Low & heavy',
    demo_grave_densa_meta: '~115 Hz',
    demo_androgina_equilibrada: 'Balanced androgynous',
    demo_androgina_equilibrada_meta: '~165 Hz',
    demo_feminina_brilhante: 'Bright feminine',
    demo_feminina_brilhante_meta: '~220 Hz',
    demo_feminina_suave: 'Soft feminine',
    demo_feminina_suave_meta: '~200 Hz',

    audio_loaded_label: 'Audio loaded',
    audio_loaded_title: 'Listen to recording',
    btn_reanalyze: 'Re-analyze audio',
    result_alignment_label: 'Alignment with your goal',
    result_waiting_title: 'Waiting for analysis',
    result_waiting_summary:
      'As soon as a sample is analyzed, you will see a clear, supportive breakdown of the 4 pillars.',
    duration_prefix: 'Duration:',
    voiced_prefix: 'Voiced speech:',

    entry_label_title: 'Entry label',
    entry_notes_title: 'Personal notes (optional)',
    btn_save_catalog: 'Save to catalog',
    btn_copy_report: 'Copy report',
    pillars_reading_heading: 'Breakdown by pillar',
    pillars_reading_hint:
      'How your current sample compares against the target range of your selected goal.',

    charts_section_heading: 'Acoustic visualizations',
    charts_section_hint:
      'Visual maps to track balance, melody, and resonance over time.',
    chart_radar_title: '4 Pillars Map',
    chart_radar_subtitle: 'Current vs. target range',
    chart_pitch_title: 'Pitch Contour & Intonation',
    chart_pitch_subtitle: 'Fundamental frequency (Hz) over time',
    chart_spectrum_title: 'Spectral Profile · Resonance & Weight',
    chart_spectrum_subtitle: 'Energy distribution (80 Hz – 5 kHz) and formants',

    plan_step_label: 'Next steps',
    plan_heading: 'Personalized practice plan',
    catalog_heading: 'My Voice Catalog',
    catalog_lead:
      'Track your progress over time. Select up to 2 entries to compare side by side.',
    catalog_search_label: 'Search entries',
    catalog_filter_label: 'Filter by goal',
    filter_all_goals: 'All goals',
    btn_export_json: 'Export JSON',
    btn_export_csv: 'Export CSV',
    btn_clear_catalog: 'Clear all',

    compare_step_label: 'Side-by-side comparison',
    compare_title: 'Progress between the 2 selected entries',
    catalog_empty_title: 'Your catalog is still empty',
    catalog_empty_desc:
      'Run an analysis in the Analyze Voice tab and save the result to track your journey with clarity and care.',

    goal_heading: 'My Voice Goal',
    goal_lead:
      'There is no single right voice. Choose the direction that feels right for you now, or fine-tune each pillar manually.',
    profile_name_label: 'How would you like to be called?',
    goal_ref_label: 'Goal reference',
    goal_ref_title: 'Choose a starting profile',
    goal_ref_desc:
      'The ranges below guide your charts and practice plan — you can change them anytime.',
    targets_step_label: 'Fine-tuning',
    targets_heading: 'Target ranges by pillar',
    targets_hint: 'Minimum, ideal, and maximum for each parameter.',
    target_legend_tom: 'Pitch (Hz)',
    slider_min: 'Minimum',
    slider_ideal: 'Ideal',
    slider_max: 'Maximum',
    target_legend_opacidade: 'Weight / Opacity (0–100)',
    target_legend_foco: 'Resonance / Focus (0–100)',
    target_legend_flutuacao: 'Intonation / Fluctuation (0–100)',
    profile_notes_label: 'Intentions and reminders for your journey',
    btn_save_profile: 'Save goal',

    guide_heading: '4 Vocal Pillars Guide',
    guide_lead:
      'Understand clearly and practically how Pitch, Weight (Opacity), Resonance (Focus), and Intonation (Fluctuation) work together in voice perception.',
    guide_health_step: 'Care & sustainability',
    guide_health_heading: 'Vocal health above all',
    guide_refs_step: 'Sources & further reading',
    guide_refs_heading: 'Articles, research & tutorials',
    footer_disclaimer:
      'Voice Catalog · Educational self-exploration tool. Acoustic metrics are supportive estimates and do not replace clinical speech-language therapy.',
    dialog_default_title: 'Entry details',

    // ── data-i18n-placeholder ──
    phrase_text_placeholder:
      'Write or pick a comfortable phrase to read in a natural voice...',
    entry_label_placeholder: 'E.g.: Morning practice · relaxed reading',
    entry_notes_placeholder:
      'How did your throat feel? Tired, hydrated, after warming up?',
    catalog_search_placeholder: 'Search by label, phrase, or note...',
    profile_name_placeholder: 'Your name or nickname (optional)',
    profile_notes_placeholder:
      'E.g.: keep daily speech comfortable and avoid neck tension...',

    // ── data-i18n-title ──
    goal_pill_title: 'Active voice goal',
    lang_select_title: 'Language / Idioma',
    theme_toggle_title: 'Toggle theme',

    // ── data-i18n-aria-label ──
    lang_select_aria: 'Select interface language',
    theme_toggle_aria: 'Toggle between light and dark theme',
    nav_main_aria: 'Main sections',
    tablist_aria: 'Voice Catalog navigation',
    catalog_count_aria: 'saved entries',
    mic_meter_aria: 'Microphone input level',
    results_section_aria: 'Voice analysis results',
    chart_radar_aria: 'Radar chart comparing the 4 vocal pillars against the target',
    chart_pitch_aria: 'Pitch contour chart in Hz over time',
    chart_spectrum_aria: 'Frequency spectrum chart with formant markers',
    dialog_close_aria: 'Close details',

    // ── Dynamic strings (app.js / charts.js) ──
    theme_to_light: 'Switch to light theme',
    theme_to_dark: 'Switch to dark theme',
    selected_badge: 'Selected',
    status_alinhado: 'Aligned',
    status_proximo: 'Close',
    status_abaixo: 'Below',
    status_acima: 'Above',
    source_mic: 'Microphone',
    source_upload: 'Uploaded file',
    source_demo: 'Demo',
    source_sample: 'Sample',
    dir_aumentar: 'Direction: gradually raise',
    dir_diminuir: 'Direction: soften / reduce',
    dir_manter: 'Direction: maintain & consolidate',
    custom_goal_name: 'Custom',
    date_unavailable: 'Date unavailable',
    target_word: 'Target',
    current_word: 'Current',
    ideal_word: 'Ideal',
    priority_main: 'Priority 1 · Main focus',
    priority_n: 'Priority {n}',
    exercise_empty: 'Keep consolidating this pillar with ease and comfort.',
    safety_label: 'Vocal safety:',
    source_label: 'Source:',
    analogy_label: 'Analogy:',
    how_measure_label: 'How we measure:',
    what_influences_label: 'What influences it:',
    analysis_complete: 'Analysis complete',
    analysis_error: 'Could not analyze this audio.',
    phrase_picked: 'New phrase picked!',
    phrase_tip: 'Tip: ~{sec}s',
    phrase_balance: 'Phonetic balance',
    recording_finishing: 'Finishing and analyzing your recording...',
    recording_done: 'Recording analyzed! Check your results below.',
    recording_failed: 'Could not analyze the recording.',
    recording_active: 'Recording... read the phrase calmly without straining.',
    recording_finish_err: 'Error finishing recording.',
    mic_err: 'Could not access the microphone.',
    file_invalid: 'Please select a valid audio file (WAV, MP3, OGG, M4A or WEBM).',
    file_decoding: 'Decoding and analyzing audio...',
    file_done: 'Audio analyzed successfully!',
    file_error: 'Could not read this audio file. Try WAV or MP3.',
    demo_loading: 'Loading sample "{label}"...',
    demo_analyzed: 'Sample "{label}" analyzed! Press play to listen.',
    reanalyze_empty: 'No audio loaded to re-analyze.',
    reanalyze_done: 'Analysis updated with your current goal.',
    save_need_analysis: 'Analyze a voice sample before saving to your catalog.',
    saved_to_catalog: '"{label}" saved to your catalog!',
    copy_need_analysis: 'Analyze a voice sample before copying the report.',
    report_copied: 'Report copied to clipboard!',
    report_copy_failed: 'Could not copy automatically.',
    compare_limit: 'Select up to 2 entries to compare side by side.',
    compare_pillar: 'Pillar',
    compare_evolution: 'Change',
    compare_overall: 'Overall alignment',
    compare_label: 'Compare',
    view_details: 'View details',
    delete_btn: 'Delete',
    entry_deleted: 'Entry deleted.',
    catalog_empty_toast: 'Your catalog is empty.',
    exported_json: 'Catalog exported as JSON!',
    exported_csv: 'Catalog exported as CSV!',
    clear_confirm: 'Are you sure you want to delete all entries from your catalog?',
    catalog_cleared: 'Catalog cleared.',
    profile_saved_msg: 'Goal saved successfully!',
    profile_updated_toast: 'Goal updated to "{name}"!',
    detail_date: 'Date:',
    detail_origin: 'Origin:',
    detail_goal: 'Goal:',
    detail_alignment: 'Alignment:',
    detail_phrase: 'Phrase read',
    detail_notes: 'Notes',
    detail_four_pillars: 'The 4 Pillars',
    detail_score_prefix: 'Score:',
    pts_unit: 'pts',
    recording_label_prefix: 'Recording',
    default_entry_prefix: 'Entry',
    btn_download_mp3: 'Download MP3',
    btn_no_audio_saved: 'No audio saved',
    mp3_no_audio_tooltip: 'This older entry has no locally saved audio.',
    mp3_no_audio: 'No saved audio found for this entry.',
    mp3_converting: 'Converting to MP3...',
    mp3_downloaded: 'MP3 "{filename}" downloaded!',
    mp3_error: 'Could not generate MP3 for this entry.',
    detail_saved_audio: 'Locally saved audio',
    detail_audio_aria: 'Play saved audio for this entry',

    // ── Charts (charts.js) ──
    chart_radar_empty: 'Analyze a voice sample to see the 4-pillar radar.',
    chart_radar_your_voice: 'Your voice',
    chart_radar_target_range: 'Target range',
    chart_radar_ideal: 'Ideal',
    chart_pillar_tom: 'Pitch',
    chart_pillar_opacidade: 'Weight',
    chart_pillar_foco: 'Resonance',
    chart_pillar_flutuacao: 'Intonation',
    chart_pitch_empty: 'Not enough voiced speech to plot the pitch contour.',
    chart_pitch_voiced: 'Voiced contour',
    chart_pitch_target: 'Target {min}–{max} Hz',
    chart_pitch_time_unit: 's',
    chart_spectrum_empty: 'Not enough spectral data to display the profile.',
    chart_spectrum_centroid: 'Centroid',
  },
};

export function t(key, vars = {}) {
  const lang = getLang();
  const dict = UI_STRINGS[lang] || UI_STRINGS['pt-BR'];
  const raw = dict[key] ?? UI_STRINGS['pt-BR'][key] ?? key;
  return String(raw).replace(/\{(\w+)\}/g, (_, name) =>
    vars[name] !== undefined ? String(vars[name]) : `{${name}}`
  );
}

const DEMO_LABELS_I18N = {
  'pt-BR': {
    grave_densa: 'Demo: Grave & densa',
    androgina_equilibrada: 'Demo: Andrógina equilibrada',
    feminina_brilhante: 'Demo: Feminina brilhante',
    feminina_suave: 'Demo: Feminina suave',
  },
  en: {
    grave_densa: 'Demo: Low & heavy',
    androgina_equilibrada: 'Demo: Balanced androgynous',
    feminina_brilhante: 'Demo: Bright feminine',
    feminina_suave: 'Demo: Soft feminine',
  },
};

export function localizeDemoLabel(presetId) {
  const lang = getLang();
  return DEMO_LABELS_I18N[lang]?.[presetId] || DEMO_LABELS_I18N['pt-BR'][presetId] || `Demo: ${presetId}`;
}

export function localizePillar(key, pillar) {
  if (getLang() !== 'en' || !pillar) return pillar;
  const tr = PILLARS_EN[key];
  if (!tr) return pillar;
  return { ...pillar, ...tr };
}

export function localizePreset(preset) {
  if (getLang() !== 'en' || !preset) return preset;
  const tr = GOAL_PRESETS_EN[preset.id];
  if (!tr) return preset;
  return { ...preset, ...tr };
}

export function localizePhrases(phrases) {
  if (getLang() === 'en') {
    return GENERIC_PHRASES_EN;
  }
  return phrases;
}

export function localizeBandLabel(label) {
  if (getLang() !== 'en' || !label) return label;
  return BAND_LABELS_EN[label] || label;
}

const OVERALL_LABELS_EN = {
  'Muito alinhado ao objetivo': 'Strongly aligned with goal',
  'Ótimo alinhamento': 'Great progress',
  'Em evolução': 'Making progress',
  'Ponto de partida': 'Starting point',
};

export function localizeOverallLabel(label) {
  if (getLang() !== 'en' || !label) return label;
  return OVERALL_LABELS_EN[label] || label;
}

export function localizeHealthTip(tip, index) {
  if (getLang() !== 'en') return tip;
  return VOCAL_HEALTH_TIPS_EN[index] || tip;
}

export function localizeExercise(exercise) {
  if (getLang() !== 'en' || !exercise) return exercise;
  const tr = EXERCISES_EN_BY_ID[exercise.id];
  if (!tr) return exercise;
  return { ...exercise, ...tr };
}

export function localizeReference(ref) {
  if (getLang() !== 'en' || !ref) return ref;
  const tr = REFERENCES_EN_BY_URL[ref.url];
  if (!tr) return ref;
  return { ...ref, ...tr };
}

export function applyStaticDOMTranslations(lang = getLang()) {
  if (typeof document === 'undefined') return;
  const dict = UI_STRINGS[lang] || UI_STRINGS['pt-BR'];

  if (document.documentElement) {
    document.documentElement.setAttribute('lang', lang);
  }
  if (dict.page_title) {
    document.title = dict.page_title;
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key && dict[key] !== undefined) {
      el.textContent = dict[key];
    }
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    if (key && dict[key] !== undefined) {
      el.setAttribute('placeholder', dict[key]);
    }
  });

  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    const key = el.getAttribute('data-i18n-title');
    if (key && dict[key] !== undefined) {
      el.setAttribute('title', dict[key]);
    }
  });

  document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
    const key = el.getAttribute('data-i18n-aria-label');
    if (key && dict[key] !== undefined) {
      el.setAttribute('aria-label', dict[key]);
    }
  });
}
