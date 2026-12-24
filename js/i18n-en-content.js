/**
 * English (US) translations for all pedagogical and reference content
 * defined in `./knowledge-base.js`.
 * Pure ES module, zero external dependencies.
 */

export const PILLARS_EN = {
  tom: {
    nome: 'Pitch',
    nomeIngles: 'Pitch / Fundamental Frequency (f0)',
    resumo: 'Average height of your voice — from lower to higher — measured in Hertz (Hz).',
    explicacaoCompleta:
      'Pitch corresponds to the fundamental frequency (f0), meaning how many times per second your vocal folds vibrate. Although it is the best-known parameter in voice feminization and masculinization, acoustic and perceptual studies (Gelfer & Schofield, 2000; Leung et al., 2018) show that pitch alone does not determine perceived gender: it always works together with vocal weight (opacity) and resonance (focus).',
    comoMedimos:
      'We estimate fundamental frequency (f0) during voiced speech segments (vowels and voiced consonants), ignoring silence and high-frequency noise such as "s" and "f", and report the median/average in Hz along with your typical range.',
    analogia:
      'Think of guitar strings: a thinner, tighter string vibrates faster and sounds higher; a thicker, looser string vibrates slower and sounds lower.',
    oQueAfeta:
      'Thickness, length, and tension of the vocal folds, as well as coordination among the laryngeal muscles. In gender-affirming contexts, pitch can be adjusted through comfortable behavioral training and, for masculinizing voices, is also influenced by testosterone.',
    dicaRapida:
      'Look for a comfortable pitch where you can speak for long periods without strain or tightness in your throat.'
  },
  opacidade: {
    nome: 'Vocal Weight (Opacity)',
    nomeIngles: 'Vocal Weight / Vocal Fold Mass',
    resumo: 'How light, thin, and soft — or dense, full, and heavy — your voice sounds at the laryngeal source.',
    explicacaoCompleta:
      'Vocal weight (often described in trans voice pedagogy as "vocal weight" or "opacity") reflects the vibrating mass and degree of closure of the vocal folds. High weight creates a dense, full, buzzy sound; low weight creates a thinner, lighter, gentler sound. In the "vocal fullness" framework popularized by Zhea and Clover (TransVoiceLessons), balancing vocal weight (opacity) and resonance (focus) is one of the most decisive factors in sounding natural rather than strained or hollow.',
    comoMedimos:
      'On an intuitive 0–100 scale, low values (0–35) indicate a very light or airy voice; mid values (36–60) indicate a soft balance; high values (61–100) indicate greater spectral density in the low-mid harmonics and a heavier sensation.',
    analogia:
      'Imagine drawing on paper with a fine mechanical pencil (light weight) versus a thick marker (heavy weight): the same note (melody) can be drawn with a light stroke or a very dense one.',
    oQueAfeta:
      'How firmly the vocal folds meet (medial contact), loudness, and subglottal air pressure. Shouting or speaking very loudly tends to increase vocal weight automatically without control.',
    dicaRapida:
      'Do not confuse light weight with excessive breathiness (whispering): aim for a clean, thin vibration without leaking too much air.'
  },
  foco: {
    nome: 'Resonance (Focus)',
    nomeIngles: 'Resonance / Vocal Tract Size',
    resumo: 'The perceived "size" of the vocal tract — from dark/large (pharyngeal) to bright/small (forward).',
    explicacaoCompleta:
      'Resonance (or perceived vocal tract "size" / brightness) is shaped by the space above the vocal folds: larynx height, pharynx, tongue position, soft palate, and lip opening. A smaller, more forward vocal tract boosts higher formants, creating a bright, clear, "close" voice. A larger, retracted space boosts lower formants, producing a dark, full, "deep" voice. Researchers like Leung et al. (2018) and educators such as TransVoiceLessons and Seattle Voice Lab highlight resonance as one of the most powerful drivers of voice gender perception.',
    comoMedimos:
      'We track the spectral energy balance between higher/upper-mid regions (brightness/higher formants) and lower regions (depth/pharynx), mapping it to a 0–100 scale where 0 is very dark/large and 100 is very bright/small/forward.',
    analogia:
      'Compare blowing across a large empty glass bottle (dark, low, hollow sound) versus a small bottle (brighter, tighter sound), even with the same airflow.',
    oQueAfeta:
      'Larynx height, back-of-tongue elevation, lip rounding or spreading, and pharyngeal constriction or relaxation. Resonance can be shifted independently of pitch.',
    dicaRapida:
      'Small changes in tongue and lip posture shift brightness a lot — you never need to yank your throat upward.'
  },
  flutuacao: {
    nome: 'Intonation (Fluctuation)',
    nomeIngles: 'Intonation / Prosody / Pitch Variability',
    resumo: 'Melodic variation, rhythm, and expressiveness across your sentences.',
    explicacaoCompleta:
      'Intonation brings together pitch contour, prosody, and cadence: how much your pitch rises and falls during conversation, how stressed syllables are highlighted, and how phrases end. Speech-language pathology research and systematic reviews (Leung et al., 2018; Davies, Papp & Antoni, 2015) show that more varied, melodic contours are often perceived as more expressive and associated with feminine communication styles, whereas flatter, narrower contours tend to sound more neutral or masculine.',
    comoMedimos:
      'We measure the pitch range and spread (f0) across consecutive voiced segments and the full phrase, mapping it to a 0 (very monotone) to 100 (very melodic and varied) scale.',
    analogia:
      'It is the difference between reading text in a flat line like a robot versus telling a fun story to a friend with natural rises and falls in your voice.',
    oQueAfeta:
      'Emphasis on key words, vowel duration, breathing pauses, and emotional intent. It is one of the safest pillars to practice because it requires no extra muscular strain.',
    dicaRapida:
      'Instead of only raising the ends of sentences like questions, vary your melody on stressed syllables in the middle of phrases.'
  }
};

export const GOAL_PRESETS_EN = {
  feminina_brilhante: {
    nome: 'Bright Feminine',
    descricao: 'Higher pitch, very light vocal weight, clear forward resonance, and expressive intonation.'
  },
  feminina_suave: {
    nome: 'Soft Feminine',
    descricao: 'Comfortable mid-high pitch, light warm weight, moderately bright focus, and natural melody.'
  },
  androgena: {
    nome: 'Androgynous / Neutral',
    descricao: 'Central balance across all four pillars: mid-range pitch, moderate weight, and neutral resonance.'
  },
  masculina_suave: {
    nome: 'Soft Masculine',
    descricao: 'Low to mid-low pitch without strain, fuller weight, relaxed darker resonance, and restrained intonation.'
  },
  personalizado: {
    nome: 'Custom',
    descricao: 'Manually set your preferred target ranges for each of the four vocal pillars.'
  }
};

export const GENERIC_PHRASES_EN = [
  {
    id: 'arco-iris-ptbr',
    titulo: 'The Rainbow Passage (classic English)',
    texto:
      'When the sunlight strikes raindrops in the air, they act as a prism and form a rainbow. The rainbow is a division of white light into many beautiful colors. These take the shape of a long round arch, with its path high above, and its two ends apparently beyond the horizon.',
    focoFonetico: 'Classic phonetically balanced passage covering vowels, liquids, fricatives, and narrative intonation.',
    duracaoSugeridaSeg: 18
  },
  {
    id: 'calor-do-fogo',
    titulo: 'Heat from Fire (focus & weight calibration)',
    texto:
      'Heat from fire, fire from heat. Today I choose to speak with lightness, clarity, and ease, feeling my voice resonate naturally toward the front of my face.',
    focoFonetico: 'Classic TransVoiceLessons calibration phrase for dialing in forward resonance and light vocal weight.',
    duracaoSugeridaSeg: 10
  },
  {
    id: 'conversa-cafe',
    titulo: 'Everyday conversation (morning coffee)',
    texto:
      'Good morning! Did you see how nice the weather is today? I made fresh coffee with warm toast and opened the window to let the breeze come in.',
    focoFonetico: 'Natural conversational prosody with a greeting, question, and smooth vowel transitions.',
    duracaoSugeridaSeg: 10
  },
  {
    id: 'nasais-frontais',
    titulo: 'Frontal & nasal resonance',
    texto:
      'My friend Marina lives on a serene Monday morning, where the aroma of mint and lemon blends with the gentle sound of wind chimes in the garden.',
    focoFonetico: 'High concentration of nasal consonants ("m", "n") and front vowels to encourage forward brightness.',
    duracaoSugeridaSeg: 9
  },
  {
    id: 'vogais-equilibradas',
    titulo: 'Continuous vowel balance',
    texto:
      'The yellow house sits beside a calm blue river; every tree, flower, and stone seems to hold a small story full of light, color, and motion.',
    focoFonetico: 'Balanced mix of vowel shapes and varied stressed syllables to check resonance consistency.',
    duracaoSugeridaSeg: 10
  },
  {
    id: 'perguntas-expressoes',
    titulo: 'Intonation & melodic contrast',
    texto:
      'Wait, you really finished everything that early? How amazing! Then we can take a walk in the park, chat peacefully, and pick a great spot for lunch.',
    focoFonetico: 'Ideal for measuring fluctuation: mixes a surprised question, an exclamation, and a relaxed declarative phrase.',
    duracaoSugeridaSeg: 11
  },
  {
    id: 'consoantes-leves',
    titulo: 'Light articulation without tension',
    texto:
      'Passing by the small bridge, I noticed people strolling slowly with their dogs, smiling and enjoying every quiet minute of the late afternoon.',
    focoFonetico: 'Soft plosives and fricatives ("p", "s", "t") to observe breath control and gentle vocal onsets.',
    duracaoSugeridaSeg: 10
  },
  {
    id: 'leitura-reflexiva',
    titulo: 'Calm pace & vocal steadiness',
    texto:
      'Every voice carries its own story and evolves as we learn to listen kindly. With short pauses, easy breathing, and daily practice, speaking your way gets simpler over time.',
    focoFonetico: 'Evaluates steadiness of pitch, weight, and resonance over slightly longer phrases with natural pauses.',
    duracaoSugeridaSeg: 13
  }
];

export const EXERCISES_EN_BY_ID = {
  // Tom / Pitch
  'tom-aum-sirene': {
    titulo: 'Gentle "oo" or straw siren (SOVT)',
    duracao: '3–4 min',
    dificuldade: 'Beginner',
    passos: [
      'Use a thin straw or form a soft, loose lip shape (gentle lip trill or closed "oo").',
      'Start in your most comfortable range and glide smoothly upward like a distant siren at low volume.',
      'Stop before you feel any squeezing or forced break; glide slowly back down to your starting note.',
      'Repeat 5 to 8 times, taking calm breaths between each glide.'
    ],
    dicaSeguranca: 'If you feel burning, tickling, or neck tension, lower your volume and shorten the glide range.',
    fonte: 'Titze (2006) — Semi-occluded vocal tract (SOVT) exercises'
  },
  'tom-aum-ancora-m': {
    titulo: '"M" anchor for comfortable higher speech',
    duracao: '4 min',
    dificuldade: 'Beginner',
    passos: [
      'Pick a note slightly above your habitual speaking pitch (around 185–220 Hz, without tense falsetto).',
      'Sustain a soft "mmm..." while feeling a light buzz at your lips.',
      'Without shifting pitch, turn the hum into a short count: "mmm-one, mmm-two, mmm-three."',
      'Once it feels steady, speak a short phrase from the same feeling: "Hi, how are you doing today?"'
    ],
    dicaSeguranca: 'Keep your jaw loose (do not clench your teeth) and your shoulders relaxed.',
    fonte: 'ASHA — Gender Affirming Voice and Communication / Voice therapy'
  },
  'tom-aum-glide-vogais': {
    titulo: 'Soft vowel glide to lift your pitch center',
    duracao: '5 min',
    dificuldade: 'Intermediate',
    passos: [
      'At low volume, begin on a comfortable "ee" or "eh" and draw a small upward arc (+2 to +4 semitones).',
      'Hold the top of the arc softly and loosely, without pushing air.',
      'Read simple words using the new pitch center as home base (e.g., "day", "table", "light", "coffee").',
      'Record 10 seconds to check that the sound remains comfortable and natural.'
    ],
    dicaSeguranca: 'Do not force very high notes early on; stepping up a few semitones at a time builds healthy muscle memory.',
    fonte: 'Leung et al. (2018) / Contemporary voice pedagogy'
  },
  'tom-dim-bocejo': {
    titulo: 'Gentle yawn-sigh (laryngeal relaxation)',
    duracao: '3 min',
    dificuldade: 'Beginner',
    passos: [
      'Inhale slowly through your nose as if starting a wide, comfortable yawn.',
      'Release the air in a voiced descending sigh ("haa..."), letting pitch drop naturally toward a lower note.',
      'Notice your neck staying loose and the spacious feeling in the back of your mouth.',
      'Immediately say "good morning, everything is calm" from that relaxed posture.'
    ],
    dicaSeguranca: 'Avoid jamming your chin toward your chest to force a lower pitch; that compresses the larynx and causes fatigue.',
    fonte: 'ASHA — Gender Affirming Voice and Communication'
  },
  'tom-dim-sovt-desc': {
    titulo: 'Descending glide on a straw or "v"',
    duracao: '4 min',
    dificuldade: 'Beginner',
    passos: [
      'Make a gentle "vvv" sound (upper teeth lightly touching your lower lip) or phonate through a straw.',
      'Start on a mid note and glide slowly downward while keeping airflow steady.',
      'When you reach a comfortable low note (without scraping or losing voice), hold for 3 seconds.',
      'Transition into open-vowel words: "calm", "hello", "go".'
    ],
    dicaSeguranca: 'If your voice drops into tight vocal fry (stiff creaking), lift half a semitone and release more airflow.',
    fonte: 'Titze (2006) — SOVT'
  },
  'tom-man-contagem': {
    titulo: 'Pitch steadiness on counting & short phrases',
    duracao: '3 min',
    dificuldade: 'Beginner',
    passos: [
      'Sustain a vowel ("eh" or "oh") at your comfortable target pitch for 4 seconds.',
      'Count from 1 to 5, returning to the same anchor note at the start of each number.',
      'Next, read a short phrase from the list above, keeping your pitch center steady instead of letting it collapse at the end.',
      'Listen back to check consistency on the pitch contour graph.'
    ],
    dicaSeguranca: 'Steadiness does not mean rigidity: allow natural small melodic variations around your target pitch.',
    fonte: 'Davies, Papp & Antoni (2015)'
  },

  // Opacidade / Vocal Weight
  'opa-aum-zumbido-cheio': {
    titulo: 'Warm, fuller hum on "m/n"',
    duracao: '4 min',
    dificuldade: 'Beginner',
    passos: [
      'On a comfortable mid or low note, produce a clean "mmm" without excessive leaking air.',
      'Gradually add a bit more firmness and vocal presence, as if speaking with calm confidence across a room.',
      'Move into voiced syllables: "ma, mo, moo, na, no, noo."',
      'Repeat a short sentence maintaining that steadier, fuller vibration.'
    ],
    dicaSeguranca: 'More weight does not mean shouting or squeezing your throat; increase closure gently.',
    fonte: 'TransVoiceLessons (Vocal Weight) / Clinical voice therapy'
  },
  'opa-aum-fala-constante': {
    titulo: 'Weight scale on a constant pitch',
    duracao: '4 min',
    dificuldade: 'Intermediate',
    passos: [
      'Choose a single comfortable note and sustain "aaa."',
      'Start very light (almost soft) and, without changing pitch or jumping loudly in volume, make the sound fuller and denser.',
      'Return to light weight and repeat 3 slow cycles, noticing how you control vocal fold mass.',
      'Settle on the medium or fuller level that sounds natural and comfortable.'
    ],
    dicaSeguranca: 'If you feel fatigue or hoarseness while adding weight, stop, drink water, and do 1 minute of lip trills.',
    fonte: 'TransVoiceLessons — Vocal Weight for Beginners'
  },
  'opa-dim-pitch-slide': {
    titulo: 'Pitch slides to reduce vocal weight (Sumi)',
    duracao: '4–5 min',
    dificuldade: 'Beginner',
    passos: [
      'Start on a higher note where your voice naturally feels lighter and thinner (even if it feels delicate).',
      'Say a very soft "ooh" or "aah" and slide slowly downward, trying to keep that same light sensation.',
      'Notice the "tipping point" where your voice wants to abruptly get heavy or thick.',
      'Stop just above that tipping point and practice saying "one, two, three" with a thin, clean sound.'
    ],
    dicaSeguranca: 'Keep this exercise at low to moderate volume. Never push air forcefully trying to sound thinner.',
    fonte: 'Sumi — Transvoice: Vocal Weight - Pitch Slides'
  },
  'opa-dim-suspiro-limpo': {
    titulo: 'Transition from airy sigh to light voice',
    duracao: '3–4 min',
    dificuldade: 'Beginner',
    passos: [
      'Take a gentle voiceless sigh ("haaa"), relaxing your chest and neck.',
      'Midway through the sigh, let a thin thread of voice appear ("haa-aaa"), as if speaking warmly.',
      'Gradually reduce the excess air until you have a light yet clear voice (not a whisper).',
      'Apply it to the phrase "Heat from fire, fire from heat."'
    ],
    dicaSeguranca: 'Prolonged whispering tires the vocal folds; use breathiness only as a brief bridge to find lightness.',
    fonte: 'TransVoiceLessons — Vocal Weight & Fullness'
  },
  'opa-dim-bocejo-suave-alto': {
    titulo: 'Soft onset with reduced volume',
    duracao: '4 min',
    dificuldade: 'Intermediate',
    passos: [
      'Pick words starting with a soft mental "h" or open vowels: "today", "now", "hello", "always."',
      'Start each word without a harsh "thump" in the throat (avoid hard glottal attacks).',
      'Speak as if having a quiet chat close to a microphone, using half your usual effort.',
      'Compare the recording to your baseline and notice the drop in density.'
    ],
    dicaSeguranca: 'If you lose projection in noisy places, step closer or use forward resonance instead of thickening your weight.',
    fonte: 'Seattle Voice Lab — Vocal Brightness vs Vocal Weight'
  },
  'opa-man-constante-frases': {
    titulo: 'Holding light weight across continuous phrases',
    duracao: '4 min',
    dificuldade: 'Intermediate',
    passos: [
      'Find your ideal vocal weight on a sustained vowel ("eh" or "ah").',
      'Speak short chunks of 3 to 4 words with 1-second pauses between them.',
      'At each pause, check that weight has not slipped heavier (or into heavy whispering).',
      'Read "Heat from Fire" keeping the same texture from start to finish.'
    ],
    dicaSeguranca: 'If your voice feels tight or squeezed, do 30 seconds of straw phonation before continuing.',
    fonte: 'TransVoiceLessons — Vocal Weight for Beginners'
  },

  // Foco / Resonance
  'foc-aum-big-small-dog': {
    titulo: 'Big Dog -> Small Dog (voiceless breath)',
    duracao: '3 min',
    dificuldade: 'Beginner',
    passos: [
      'Exhale breath only (no voice), imitating a big dog panting: a hollow, spacious sound ("ha ha ha").',
      'Gradually shrink the imaginary dog down to a very small dog: the airflow sounds higher, thinner, and brighter ("he he he").',
      'Do not strain your neck: notice that your tongue and inner space feel slightly smaller and lighter.',
      'Once the bright sound feels effortless, add a very light thread of voice in the same shape and say "hi, heat from fire."'
    ],
    dicaSeguranca: 'CAUTION: do this for only a few seconds at a time without squeezing your throat. If you feel gagging or pain, stop immediately and return to a gentle forward "m".',
    fonte: 'TransVoiceLessons — Meta Resonance / Vocal tract size pedagogy'
  },
  'foc-aum-m-frontal': {
    titulo: 'Forward resonant "m" & bright vowels',
    duracao: '4 min',
    dificuldade: 'Beginner',
    passos: [
      'Make a light "mmm" imagining the sound sitting far forward, gently buzzing at your lips and behind your teeth.',
      'Glide from "mmm" into forward vowels: "mee", "may", "my", "mine."',
      'Try to keep that clear, close sensation as you shift into open or rounded vowels ("ah", "oh", "oo").',
      'Read the frontal & nasal resonance phrase while watching the brightness meter.'
    ],
    dicaSeguranca: 'Avoid overdoing nasality (a "stuffy nose" tone): airflow still exits through your mouth on oral vowels.',
    fonte: 'ASHA / Resonance voice therapy'
  },
  'foc-aum-separar-pitch': {
    titulo: 'Separating resonance from pitch (fixed pitch, moving shape)',
    duracao: '4–5 min',
    dificuldade: 'Intermediate',
    passos: [
      'Sustain a single comfortable, fixed note (you can use a pitch pipe or app tone as a guide).',
      'Without raising or lowering the note, slowly alternate between a darker sound ("ooo" with rounded lips) and a brighter sound ("eee" with a relaxed slight smile).',
      'Repeat using only the inner tongue shape while keeping your lips nearly neutral.',
      'Apply that brighter sensation to short phrases without pushing your pitch upward.'
    ],
    dicaSeguranca: 'Subtlety is key: a stiff, forced smile creates facial tension and fatigue.',
    fonte: 'Sumi — How to Separate Resonance from Pitch'
  },
  'foc-dim-bocejo-espaco': {
    titulo: 'Expanding the vocal tract with a gentle yawn',
    duracao: '3–4 min',
    dificuldade: 'Beginner',
    passos: [
      'Mimic the start of a calm yawn with your lips closed or slightly parted.',
      'Sustain a dark, spacious "ooo" or "uh" at moderate volume.',
      'Keep your neck loose and the pharynx roomy as you say words like "calm", "deep", "moon."',
      'Record and compare the darker resonance without forcing your voice.'
    ],
    dicaSeguranca: 'Do not push the base of your tongue downward rigidly; that sounds muffled and fatigues quickly.',
    fonte: 'Seattle Voice Lab — Complete Guide to Resonance'
  },
  'foc-dim-labios-bico': {
    titulo: 'Projection with gently rounded lips',
    duracao: '3 min',
    dificuldade: 'Beginner',
    passos: [
      'Speak a phrase on a steady pitch while softly rounding your lips.',
      'Notice how simply lengthening the lip tube reduces excess brightness.',
      'Then relax the rounding and try to keep part of that darker feeling inside your mouth.'
    ],
    dicaSeguranca: 'Keep your breath flowing continuously and stop if you feel any jaw tension.',
    fonte: 'Sumi — Introduction to Resonance'
  },
  'foc-man-transicao-vogais': {
    titulo: 'Resonance consistency across vowels (/i/ to /a/ and /u/)',
    duracao: '4 min',
    dificuldade: 'Intermediate',
    passos: [
      'Start on the vowel where your desired resonance feels easiest (usually /i/ or /e/ for brighter, /o/ or /u/ for darker).',
      'Shift slowly: "eee -> eh -> ah -> oh -> oo" keeping the same perceived space and brightness.',
      'Practice the continuous vowel balance phrase and check how steady your focus trace stays.'
    ],
    dicaSeguranca: 'Each vowel naturally has a different acoustic brightness; aim for perceptual consistency, not an artificial tone.',
    fonte: 'Seattle Voice Lab / TransVoiceLessons'
  },

  // Flutuação / Intonation
  'flu-aum-tonica': {
    titulo: 'Melodic lift on stressed syllables',
    duracao: '3–4 min',
    dificuldade: 'Beginner',
    passos: [
      'Pick a short sentence such as: "Today is simply a wonderful day."',
      'Mentally underline 2 or 3 key words ("Today", "simply", "wonderful").',
      'When reading aloud, add a small upward melodic lift and slightly lengthen the stressed syllable of those words.',
      'Avoid only raising the end of the sentence: spread the melody through the middle.'
    ],
    dicaSeguranca: 'Keep the pitch lifts light; over-exaggerating can introduce tension if you are still stabilizing your target pitch.',
    fonte: 'Seattle Voice Lab — The 5 Keys of Feminine Inflection'
  },
  'flu-aum-contraste-emocao': {
    titulo: 'Expressive reading in 3 intentions',
    duracao: '4 min',
    dificuldade: 'Beginner',
    passos: [
      'Use the sentence: "I cannot believe you remembered that."',
      'Say it once neutrally, once with joyful surprise, and once as if sharing exciting news with a friend.',
      'Listen back and watch how your fluctuation curve expands when you bring real communicative intent.'
    ],
    dicaSeguranca: 'Keep your shoulders and face relaxed; expressiveness comes from melody, not loud volume.',
    fonte: 'Leung et al. (2018) — Prosody and gender perception'
  },
  'flu-aum-cantarolado': {
    titulo: 'Hum-to-speech melodic bridge',
    duracao: '4 min',
    dificuldade: 'Intermediate',
    passos: [
      'On an "mmm" or through a straw, trace gentle melodic waves (smooth rises and falls like ocean waves).',
      'Right after a wave, speak a short sentence following that exact rhythmic contour.',
      'Repeat while dialing back the exaggeration until your prosody sounds natural and alive.'
    ],
    dicaSeguranca: 'Take brief pauses to breathe without holding your chest tight.',
    fonte: 'Davies, Papp & Antoni (2015)'
  },
  'flu-dim-contorno-estavel': {
    titulo: 'Falling contour & measured pace',
    duracao: '3–4 min',
    dificuldade: 'Beginner',
    passos: [
      'Read a simple informational sentence imagining a calm, matter-of-fact news anchor.',
      'Reduce high jumps on stressed syllables, keeping variation within a few semitones.',
      'End the phrase with a small, relaxed downward cadence.'
    ],
    dicaSeguranca: 'Do not force a stiff or robotic voice; preserve clear vowels and easy breathing.',
    fonte: 'ASHA — Gender Affirming Voice and Communication'
  },
  'flu-dim-palavras-plano': {
    titulo: 'Emphasis with soft volume & pause (instead of pitch)',
    duracao: '3 min',
    dificuldade: 'Intermediate',
    passos: [
      'Instead of jumping higher in pitch to highlight a key word, place a micro-pause before it and lengthen it slightly.',
      'Notice how the sentence stays expressive and confident with more restrained fluctuation.'
    ],
    dicaSeguranca: 'Avoid stiffening your throat to add emphasis.',
    fonte: 'ASHA / Gender-affirming communication practice'
  },
  'flu-man-naturalidade': {
    titulo: 'Conversational rhythm read-through',
    duracao: '4 min',
    dificuldade: 'Beginner',
    passos: [
      'Choose a phrase from "Everyday conversation" or "The Rainbow Passage."',
      'Glance quickly at the text and then look away, as if speaking directly to someone in front of you.',
      'Listen back to evaluate whether the pace and melody match how you want to sound day to day.'
    ],
    dicaSeguranca: 'Naturalness grows over time: favor short, consistent sessions.',
    fonte: 'Davies, Papp & Antoni (2015)'
  }
};

export const VOCAL_HEALTH_TIPS_EN = [
  {
    titulo: 'Stay consistently hydrated',
    texto: 'Sip water throughout the day and before practicing. Well-hydrated vocal fold tissue vibrates with far less friction.'
  },
  {
    titulo: 'No pain, burning, or tightness',
    texto: 'Healthy voice modification should never hurt. If you feel tickling, dryness, neck pain, or sudden fatigue, stop and rest your voice.'
  },
  {
    titulo: 'Short, frequent sessions',
    texto: 'Aim for 10 to 15 minutes with breaks rather than a full hour straight. Your brain learns vocal coordination better through light repetition.'
  },
  {
    titulo: 'Warm up with SOVT',
    texto: 'Start with lip trills, a soft "mmm", or straw phonation for 1–2 minutes. This releases tension and prepares the vocal folds safely.'
  },
  {
    titulo: 'Avoid forced whispering & throat clearing',
    texto: 'Hard whispering and throat clearing scrape or slam the vocal folds together. Swallow gently or take a sip of water instead.'
  },
  {
    titulo: 'Seek professional support when possible',
    texto: 'This app is an educational self-perception tool; it does not replace medical evaluation or working with a speech-language pathologist (SLP).'
  }
];

export const REFERENCES_EN_BY_URL = {
  'https://pubmed.ncbi.nlm.nih.gov/29392290/': {
    tipo: 'Study / Systematic review',
    resumo: 'Systematic review showing how pitch, resonance (formants), intonation, and articulation work together in listener perceptions of speaker gender.'
  },
  'https://www.asha.org/practice-portal/professional-issues/gender-affirming-voice-and-communication/': {
    tipo: 'Clinical guideline',
    resumo: 'Official portal with person-centered recommendations, vocal health guidance, acoustic/perceptual assessment, and prevention of muscle tension.'
  },
  'https://pubmed.ncbi.nlm.nih.gov/10764114/': {
    tipo: 'Acoustic study',
    resumo: 'Classic study comparing fundamental frequency, pitch range, and formants against listener gender perception.'
  },
  'https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2021.622526/full': {
    tipo: 'Brazilian study',
    resumo: 'Acoustic analysis of Brazilian transgender women’s voices compared to cisgender women, providing valuable context for Brazilian Portuguese.'
  },
  'https://www.scielo.br/j/codas/a/h7Ycxsvpjp4GXHBM9xfzwYv/?format=html&lang=pt': {
    titulo: 'Voice reassignment in transgender people (A redesignação vocal em pessoas trans)',
    tipo: 'Article (Portuguese)',
    resumo: 'Brazilian speech-language pathology discussion on voice feminization and masculinization covering pitch, resonance, intonation, and vocal health.'
  },
  'https://pmc.ncbi.nlm.nih.gov/articles/PMC10553375/': {
    tipo: 'Systematic review',
    resumo: 'Evidence on behavioral voice therapy outcomes for pitch, resonance, intonation, and self-perception.'
  },
  'https://pubmed.ncbi.nlm.nih.gov/16671856/': {
    tipo: 'Scientific paper',
    resumo: 'Scientific foundation for semi-occluded vocal tract (SOVT) exercises such as straw phonation, lip trills, and humming.'
  },
  'https://www.voicescienceworks.org/sovt-exercises.html': {
    tipo: 'Practical guide',
    resumo: 'Accessible explanation of how semi-occluded vocal tract exercises reduce effort and improve vocal fold efficiency.'
  },
  'https://www.youtube.com/watch?v=BW8X2nXexQs': {
    tipo: 'Video tutorial',
    resumo: 'Detailed lesson on vocal tract resonance/size and why it strongly influences perceived voice gender.'
  },
  'https://www.youtube.com/watch?v=a0PpzrWsTUE': {
    tipo: 'Video tutorial',
    resumo: 'Practical introduction to vocal weight (opacity), listening demos, and maintenance exercises.'
  },
  'https://www.youtube.com/watch?v=uVJuUoypVHE': {
    tipo: 'Video tutorial',
    resumo: 'Explains the pedagogical concept of "vocal fullness" — balancing resonance (focus) with vocal weight (opacity).'
  },
  'https://www.youtube.com/watch?v=s1PyFzG86Eo': {
    tipo: 'Video tutorial',
    resumo: 'Step-by-step demonstration of pitch slides to safely lower and control vocal weight.'
  },
  'https://www.youtube.com/watch?v=aNKpmRlW2Bg': {
    tipo: 'Video tutorial',
    resumo: 'Simple ear-training and motor-control techniques to adjust resonance independently from pitch.'
  },
  'https://www.youtube.com/watch?v=Yxha0jl1C40': {
    tipo: 'Video tutorial',
    resumo: 'Comprehensive guide to bright and dark resonance, from beginner to advanced.'
  },
  'https://www.youtube.com/shorts/mNPlW2pd0gA': {
    tipo: 'Video tutorial',
    resumo: 'Concise tips on intonation, emphasis, and melodic variation for more natural prosody.'
  }
};

export const BAND_LABELS_EN = {
  // tom
  'Muito grave': 'Very low',
  'Grave': 'Low',
  'Andrógino': 'Androgynous',
  'Agudo / Feminino': 'High / Feminine',
  'Muito agudo': 'Very high',
  // opacidade
  'Muito leve / Arejada': 'Very light / Airy',
  'Leve': 'Light',
  'Equilibrada': 'Balanced',
  'Pesada / Densa': 'Heavy / Dense',
  'Muito pesada / Opaca': 'Very heavy / Opaque',
  // foco
  'Muito escuro / Grande': 'Very dark / Large',
  'Escuro / Posterior': 'Dark / Back',
  'Neutro / Central': 'Neutral / Central',
  'Brilhante / Frontal': 'Bright / Forward',
  'Muito brilhante / Pequeno': 'Very bright / Small',
  // flutuacao
  'Monótona': 'Monotone',
  'Contida': 'Restrained',
  'Moderada': 'Moderate',
  'Melódica / Expressiva': 'Melodic / Expressive',
  'Muito melódica': 'Very melodic'
};
