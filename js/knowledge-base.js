/**
 * Base de conhecimento sobre os 4 pilares da modificação/feminização vocal.
 * Módulo ES puro, sem dependências externas.
 *
 * Escalas intuitivas utilizadas no app:
 * - `tom` (Hz): frequência fundamental média da fala (f0).
 * - `opacidade` (0–100): peso vocal / massa das pregas vocais
 *   (0 = muito leve/arejada, 100 = muito pesada/opaca/densa).
 * - `foco` (0–100): ressonância / tamanho percebido do trato vocal
 *   (0 = escuro/grande/faríngeo, 100 = brilhante/pequeno/frontal).
 * - `flutuacao` (0–100): entonação / prosódia / expressividade melódica
 *   (0 = monótona, 100 = muito melódica/expressiva).
 */

export const PILLARS = {
  tom: {
    id: 'tom',
    nome: 'Tom (Pitch)',
    nomeIngles: 'Pitch / Fundamental Frequency (f0)',
    icone: '🎵',
    unidade: 'Hz',
    escala: { min: 70, max: 320, passo: 1 },
    resumo: 'Altura média da voz — do mais grave ao mais agudo — medida em Hertz (Hz).',
    explicacaoCompleta:
      'O tom corresponde à frequência fundamental (f0), isto é, quantas vezes por segundo as pregas vocais vibram. Embora seja o parâmetro mais conhecido na feminização e masculinização vocal, estudos acústicos e perceptuais (Gelfer & Schofield, 2000; Leung et al., 2018) mostram que o tom sozinho não define a percepção de gênero da voz: ele atua sempre em conjunto com o peso vocal (opacidade) e a ressonância (foco).',
    comoMedimos:
      'Estimamos a frequência fundamental (f0) durante os trechos sonoros da fala (vogais e consoantes vozeadas), ignorando silêncios e ruídos agudos como "s" e "f", e reportamos a mediana/média em Hz e a faixa típica.',
    analogia:
      'Pense nas cordas de um violão: uma corda mais fina e tensionada vibra mais rápido e soa mais aguda; uma corda mais grossa e solta vibra mais devagar e soa mais grave.',
    oQueAfeta:
      'Espessura, comprimento e tensão das pregas vocais, além da coordenação muscular entre os músculos laríngeos. Em contextos de afirmação de gênero, o tom pode ser ajustado com treino comportamental confortável ou, em vozes masculinizantes, também sofre influência da testosterona.',
    dicaRapida: 'Busque um tom confortável onde você consiga falar por longos períodos sem esforço ou sensação de aperto na garganta.'
  },
  opacidade: {
    id: 'opacidade',
    nome: 'Opacidade (Peso Vocal)',
    nomeIngles: 'Vocal Weight / Vocal Fold Mass',
    icone: '🪶',
    unidade: '0–100',
    escala: { min: 0, max: 100, passo: 1 },
    resumo: 'Quão leve, fina e suave ou densa, encorpada e pesada a voz soa na fonte laríngea.',
    explicacaoCompleta:
      'O peso vocal (muitas vezes descrito na pedagogia trans como "vocal weight" ou "opacidade") reflete a massa vibrante e o grau de fechamento das pregas vocais. Um peso alto gera uma voz densa, "cheia" e vibrante (como um ronco suave ou zumbido grosso); um peso baixo gera uma voz mais fina, leve e delicada. Na abordagem de "vocal fullness" popularizada por Zhea e Clover (TransVoiceLessons), o equilíbrio entre opacidade (peso) e foco (ressonância) é um dos fatores mais decisivos para uma voz soar natural e não "forçada" ou "oca".',
    comoMedimos:
      'Na escala intuitiva de 0 a 100, valores baixos (0–35) indicam voz muito leve ou arejada; intermediários (36–60) indicam equilíbrio suave; valores altos (61–100) indicam maior densidade espectral nos harmônicos médios/graves e sensação de peso.',
    analogia:
      'Imagine riscar um papel com uma lapiseira fina (peso leve) versus um marcador grosso (peso pesado): a mesma nota (melodia) pode ser desenhada com um traço leve ou com um traço muito denso.',
    oQueAfeta:
      'A forma como as pregas vocais se encontram (contato medial), o volume de voz e a pressão de ar subglótica. Gritar ou falar muito alto tende a aumentar o peso vocal automaticamente se não houver controle.',
    dicaRapida: 'Não confunda peso leve com soprosidade exagerada (sussurro): o objetivo é uma vibração fina e limpa, sem vazar ar em excesso.'
  },
  foco: {
    id: 'foco',
    nome: 'Foco (Ressonância)',
    nomeIngles: 'Resonance / Vocal Tract Size',
    icone: '✨',
    unidade: '0–100',
    escala: { min: 0, max: 100, passo: 1 },
    resumo: 'O "tamanho percebido" do trato vocal — de escuro/grande (faringe) a brilhante/pequeno (frontal).',
    explicacaoCompleta:
      'A ressonância (ou "size" / brilho do trato vocal) é determinada pelo espaço acima das pregas vocais: laringe, faringe, posição da língua, palato mole e abertura dos lábios. Um trato vocal acústico menor e mais frontal realça formantes mais altos, criando uma sensação de voz brilhante, clara e "próxima". Um espaço mais amplo e recuado realça formantes graves, gerando uma voz escura, encorpada e "profunda". Pesquisadores como Leung et al. (2018) e pedagogos como TransVoiceLessons e Seattle Voice Lab destacam a ressonância como o pilar mais poderoso para a percepção de gênero da voz.',
    comoMedimos:
      'Acompanhamos o equilíbrio energético entre regiões espectrais agudas/médias-altas (brilho/formantes superiores) e graves (corpo/faringe), convertendo em uma escala 0–100 em que 0 é muito escuro/grande e 100 é muito brilhante/pequeno/frontal.',
    analogia:
      'Compare soprar uma garrafa de vidro grande e vazia (som escuro, grave, oco) com soprar uma garrafa pequena (som mais brilhante e compacto), mesmo mantendo a mesma força de ar.',
    oQueAfeta:
      'Altura da laringe, elevação do dorso da língua, arredondamento ou abertura lateral dos lábios e constrição/relaxamento faríngeo. O foco pode ser alterado independentemente do tom.',
    dicaRapida: 'Pequenos ajustes na posição da língua e dos lábios já mudam muito o brilho da voz — não é preciso forçar a garganta para cima.'
  },
  flutuacao: {
    id: 'flutuacao',
    nome: 'Flutuação (Entonação)',
    nomeIngles: 'Intonation / Prosody / Pitch Variability',
    icone: '〰️',
    unidade: '0–100',
    escala: { min: 0, max: 100, passo: 1 },
    resumo: 'Variação melódica, ritmo e expressividade da fala ao longo das frases.',
    explicacaoCompleta:
      'A flutuação reúne entonação, prosódia e cadência: quanto o tom sobe e desce durante a conversa, como as sílabas tônicas são destacadas e como as frases terminam. Estudos de fonoaudiologia e revisão sistemática (Leung et al., 2018; Davies, Papp & Antoni, 2015) mostram que padrões mais variados e melódicos costumam ser percebidos como mais expressivos e associados a estilos femininos de comunicação, enquanto contornos mais retos e curtos tendem a soar mais neutros ou masculinos.',
    comoMedimos:
      'Medimos a amplitude e o desvio de frequência (f0) entre trechos sonoros consecutivos e ao longo de toda a frase, mapeando para uma escala de 0 (fala muito monótona) a 100 (fala muito melódica e variada).',
    analogia:
      'É como a diferença entre ler um texto em linha reta, como um robô, versus contar uma história interessante para uma amiga usando subidas e descidas naturais na voz.',
    oQueAfeta:
      'Ênfase nas palavras-chave, variação de duração das vogais, pausas respiratórias e intenção emocional. É um dos pilares mais seguros de treinar porque não exige esforço muscular extra.',
    dicaRapida: 'Em vez de apenas subir o final das frases como se fossem perguntas, varie a melodia nas sílabas tônicas no meio das frases.'
  }
};

export const GOAL_PRESETS = {
  feminina_brilhante: {
    id: 'feminina_brilhante',
    nome: 'Feminina Brilhante',
    descricao: 'Tom mais agudo, peso vocal bem leve, ressonância clara e frontal, com entonação expressiva.',
    targets: {
      tom: { min: 195, max: 255, ideal: 225 },
      opacidade: { min: 18, max: 42, ideal: 30 },
      foco: { min: 68, max: 92, ideal: 80 },
      flutuacao: { min: 58, max: 88, ideal: 73 }
    }
  },
  feminina_suave: {
    id: 'feminina_suave',
    nome: 'Feminina Suave',
    descricao: 'Tom médio-agudo confortável, peso leve e acolhedor, foco moderadamente brilhante e melodia natural.',
    targets: {
      tom: { min: 175, max: 230, ideal: 202 },
      opacidade: { min: 25, max: 50, ideal: 37 },
      foco: { min: 58, max: 82, ideal: 70 },
      flutuacao: { min: 50, max: 80, ideal: 65 }
    }
  },
  androgena: {
    id: 'androgena',
    nome: 'Andrógina / Neutra',
    descricao: 'Equilíbrio central em todos os pilares: faixa de tom intermediária, peso moderado e foco neutro.',
    targets: {
      tom: { min: 140, max: 180, ideal: 160 },
      opacidade: { min: 38, max: 62, ideal: 50 },
      foco: { min: 40, max: 62, ideal: 51 },
      flutuacao: { min: 35, max: 65, ideal: 50 }
    }
  },
  masculina_suave: {
    id: 'masculina_suave',
    nome: 'Masculina Suave',
    descricao: 'Tom grave a médio-grave sem aperto, peso mais encorpado, ressonância escura/relaxada e entonação contida.',
    targets: {
      tom: { min: 95, max: 140, ideal: 118 },
      opacidade: { min: 55, max: 82, ideal: 68 },
      foco: { min: 18, max: 45, ideal: 32 },
      flutuacao: { min: 22, max: 48, ideal: 35 }
    }
  },
  personalizado: {
    id: 'personalizado',
    nome: 'Personalizado',
    descricao: 'Defina manualmente suas faixas desejadas para cada um dos quatro pilares vocais.',
    targets: {
      tom: { min: 160, max: 220, ideal: 190 },
      opacidade: { min: 30, max: 55, ideal: 42 },
      foco: { min: 50, max: 78, ideal: 64 },
      flutuacao: { min: 45, max: 75, ideal: 60 }
    }
  }
};

export const GENERIC_PHRASES = [
  {
    id: 'arco-iris-ptbr',
    titulo: 'Passagem do Arco-Íris (adaptação PT-BR)',
    texto:
      'Quando a luz do sol atravessa as gotas de chuva no ar, ela se divide como um prisma e forma um arco-íris colorido no céu. É um arco de cores suaves que parece ligar a terra ao horizonte, e as pessoas param por um instante para admirar a beleza dessa paisagem luminosa.',
    focoFonetico: 'Inspirada na Rainbow Passage: cobre vogais orais e nasais, líquidas ("r", "l"), fricativas e entonação narrativa em português brasileiro.',
    duracaoSugeridaSeg: 18
  },
  {
    id: 'calor-do-fogo',
    titulo: 'Calor do Fogo (calibração de foco e peso)',
    texto:
      'O calor vem do fogo, e o fogo vem do calor. Hoje eu escolho falar com leveza, clareza e tranquilidade, sentindo a voz ressoar com naturalidade na frente do rosto.',
    focoFonetico: 'Adaptação em PT-BR da frase clássica "Heat from fire, fire from heat" (TransVoiceLessons), útil para calibrar ressonância frontal e leveza vocal.',
    duracaoSugeridaSeg: 10
  },
  {
    id: 'conversa-cafe',
    titulo: 'Conversa cotidiana (café da manhã)',
    texto:
      'Bom dia! Você viu como a manhã está agradável hoje? Eu preparei um café fresquinho com pão quente e aproveitei para abrir a janela e deixar o vento entrar.',
    focoFonetico: 'Prosódia de conversa real com pergunta inicial, exclamação suave e transição fluida entre vogais abertas e fechadas.',
    duracaoSugeridaSeg: 10
  },
  {
    id: 'nasais-frontais',
    titulo: 'Ressonância nasal e frontal',
    texto:
      'Minha amiga Marina mora em uma manhã tranquila de novembro, onde o aroma de menta e limão mistura-se ao som sereno dos sinos no jardim.',
    focoFonetico: 'Alta concentração de consoantes nasais ("m", "n") e vogais anteriores ("i", "e") para facilitar a percepção de brilho frontal.',
    duracaoSugeridaSeg: 9
  },
  {
    id: 'vogais-equilibradas',
    titulo: 'Escala de vogais em fala contínua',
    texto:
      'A casa amarela fica perto do rio sereno; lá, cada árvore, flor e pedra parece guardar uma pequena história cheia de luz, cor e movimento.',
    focoFonetico: 'Alternância equilibrada entre /a/, /e/, /i/, /o/, /u/ e sílabas tônicas variadas para avaliar estabilidade do foco entre diferentes vogais.',
    duracaoSugeridaSeg: 10
  },
  {
    id: 'perguntas-expressoes',
    titulo: 'Entonação e contraste melódico',
    texto:
      'Sério que você conseguiu terminar tudo tão cedo? Que maravilha! Então podemos dar uma volta no parque, conversar com calma e escolher um lugar bem legal para almoçar.',
    focoFonetico: 'Ideal para medir flutuação: alterna pergunta de surpresa, exclamação positiva e frase declarativa fluida.',
    duracaoSugeridaSeg: 11
  },
  {
    id: 'consoantes-leves',
    titulo: 'Articulação leve e sem tensão',
    texto:
      'Passando pela ponte pequena, percebi pessoas passeando devagar com seus cachorros, sorrindo e aproveitando cada minuto de paz no fim de tarde.',
    focoFonetico: 'Predominância de plosivas e fricativas suaves ("p", "s", "t") para observar controle de soprosidade e ataques vocais delicados.',
    duracaoSugeridaSeg: 10
  },
  {
    id: 'leitura-reflexiva',
    titulo: 'Ritmo calmo e sustentação',
    texto:
      'Cada voz carrega uma história própria e muda conforme aprendemos a ouvir com carinho. Com pequenas pausas, respiração solta e prática diária, falar do nosso jeito fica cada vez mais simples.',
    focoFonetico: 'Avalia constância de tom, opacidade e foco ao longo de frases um pouco mais longas e com pausas naturais.',
    duracaoSugeridaSeg: 13
  }
];

export const EXERCISES_BY_PILLAR = {
  tom: {
    aumentar: [
      {
        id: 'tom-aum-sirene',
        titulo: 'Sirene leve em "u" ou canudo (SOVT)',
        duracao: '3–4 min',
        dificuldade: 'Iniciante',
        passos: [
          'Use um canudo fino ou faça biquinho suave com os lábios soltos (vibração labial ou som de "u" fechado).',
          'Comece na sua região mais confortável e deslize suavemente para o agudo como uma sirene de longe, em volume baixo.',
          'Pare antes de sentir qualquer aperto ou quebra forçada; volte descendo devagar para a base.',
          'Repita de 5 a 8 vezes, respirando com calma entre cada subida.'
        ],
        dicaSeguranca: 'Se sentir ardor, coceira ou tensão no pescoço, diminua o volume e encurte o alcance da subida.',
        fonte: 'Titze (2006) — Exercícios de trato vocal semi-ocluído (SOVT)'
      },
      {
        id: 'tom-aum-ancora-m',
        titulo: 'Âncora em "m" para fala aguda confortável',
        duracao: '4 min',
        dificuldade: 'Iniciante',
        passos: [
          'Escolha uma nota um pouco acima da sua fala habitual (por volta de 185–220 Hz, sem falsete tenso).',
          'Sustente um "mmm..." suave sentindo leve vibração nos lábios.',
          'Sem mudar a altura, transforme o "mmm" em contagem curta: "mmm-um, mmm-dois, mmm-três".',
          'Quando soar estável, fale uma frase curta partindo dessa mesma sensação: "Oi, tudo bem por aí?".'
        ],
        dicaSeguranca: 'Mantenha a mandíbula solta (sem trancar os dentes) e os ombros relaxados.',
        fonte: 'ASHA — Gender Affirming Voice and Communication / Fonoterapia vocal'
      },
      {
        id: 'tom-aum-glide-vogais',
        titulo: 'Glide suave em vogais para subir o centro tonal',
        duracao: '5 min',
        dificuldade: 'Intermediário',
        passos: [
          'Em volume baixo, comece em um "i" ou "e" confortável e faça um pequeno arco para cima (+2 a +4 semitons).',
          'Segure o topo do arco de forma macia e solta, sem pressionar o ar.',
          'Leia palavras simples mantendo o novo centro tonal como base (ex.: "dia", "mesa", "luz", "café").',
          'Grave 10 segundos para verificar se o som continua confortável e natural.'
        ],
        dicaSeguranca: 'Não force notas muito altas logo no início; progredir poucos semitons por vez consolida memória muscular saudável.',
        fonte: 'Leung et al. (2018) / Pedagogia vocal contemporânea'
      }
    ],
    diminuir: [
      {
        id: 'tom-dim-bocejo',
        titulo: 'Suspiro com bocejo suave (relaxamento laríngeo)',
        duracao: '3 min',
        dificuldade: 'Iniciante',
        passos: [
          'Inspire devagar pelo nariz imaginando o início de um bocejo amplo e confortável.',
          'Solte o ar em um suspiro sonoro descendente ("haa..."), deixando o tom cair naturalmente para a região mais grave.',
          'Observe o pescoço solto e a sensação de espaço na parte de trás da boca.',
          'Em seguida, fale "bom dia, tudo tranquilo" usando esse mesmo ponto relaxado.'
        ],
        dicaSeguranca: 'Evite empurrar o queixo para o peito para forçar o grave; isso comprime a laringe e gera cansaço.',
        fonte: 'ASHA — Gender Affirming Voice and Communication'
      },
      {
        id: 'tom-dim-sovt-desc',
        titulo: 'Deslizamento descendente em canudo ou "v"',
        duracao: '4 min',
        dificuldade: 'Iniciante',
        passos: [
          'Faça som de "vvv" suave (dentes superiores encostando levemente no lábio inferior) ou fonação no canudo.',
          'Parta de uma nota média e escorregue para baixo em ritmo lento, mantendo o fluxo de ar constante.',
          'Ao chegar em uma nota grave confortável (sem raspar ou perder som), sustente por 3 segundos.',
          'Transicione para palavras de vogais abertas: "vá", "olá", "calma".'
        ],
        dicaSeguranca: 'Se a voz virar "frito vocal" excessivo (estalidos muito rígidos), suba meio tom e solte mais o ar.',
        fonte: 'Titze (2006) — SOVT'
      }
    ],
    manter: [
      {
        id: 'tom-man-contagem',
        titulo: 'Estabilidade em contagem e frase curta',
        duracao: '3 min',
        dificuldade: 'Iniciante',
        passos: [
          'Sustente uma vogal ("e" ou "o") na sua faixa-alvo confortável por 4 segundos.',
          'Conte de 1 a 5 voltando à mesma nota-âncora no início de cada número.',
          'Em seguida, leia uma frase curta da lista de frases acima mantendo o centro tonal sem deixar cair demais no final.',
          'Ouça a gravação e confira a consistência no gráfico de tom.'
        ],
        dicaSeguranca: 'Estabilidade não é rigidez: permita pequenas variações melódicas naturais ao redor do seu tom-alvo.',
        fonte: 'Davies, Papp & Antoni (2015)'
      }
    ]
  },
  opacidade: {
    aumentar: [
      {
        id: 'opa-aum-zumbido-cheio',
        titulo: 'Zumbido suave e encorpado em "m/n"',
        duracao: '4 min',
        dificuldade: 'Iniciante',
        passos: [
          'Em uma nota confortável (média ou grave), faça um "mmm" limpo e sem excesso de ar vazando.',
          'Aos poucos, adicione um pouco mais de firmeza e presença sonora, como quem fala com mais convicção em uma sala.',
          'Passe para sílabas sonoras: "ma, mo, mu, na, no, nu".',
          'Repita uma frase curta mantendo a sensação de vibração mais encorpada e estável.'
        ],
        dicaSeguranca: 'Mais opacidade não significa gritar ou apertar a garganta; aumente o fechamento com leveza.',
        fonte: 'TransVoiceLessons (Vocal Weight) / Fonoterapia clínica'
      },
      {
        id: 'opa-aum-fala-constante',
        titulo: 'Escala de peso em tom constante',
        duracao: '4 min',
        dificuldade: 'Intermediário',
        passos: [
          'Escolha uma única nota confortável e sustente "aaa".',
          'Comece muito leve (quase suave) e, sem mudar o tom nem o volume bruscamente, vá tornando o som mais cheio e denso.',
          'Retorne ao leve e faça 3 ciclos lentos percebendo o controle da massa vocal.',
          'Escolha o nível intermediário ou mais denso que soar natural e confortável.'
        ],
        dicaSeguranca: 'Se sentir fadiga ou voz rouca ao aumentar o peso, pare, beba água e faça 1 minuto de vibração labial.',
        fonte: 'TransVoiceLessons — Vocal Weight for Beginners'
      }
    ],
    diminuir: [
      {
        id: 'opa-dim-pitch-slide',
        titulo: 'Pitch slides para reduzir massa vocal (Sumi)',
        duracao: '4–5 min',
        dificuldade: 'Iniciante',
        passos: [
          'Comece em uma nota mais aguda onde sua voz naturalmente fica mais leve e fina (mesmo que pareça delicada).',
          'Diga "uuh" ou "aah" bem suave e escorregue devagar para baixo, tentando manter essa mesma sensação de leveza.',
          'Perceba o "ponto de virada" em que a voz tenta ficar pesada ou grossa de repente.',
          'Pare um pouco acima desse ponto e pratique dizer "um, dois, três" mantendo o som fino e limpo.'
        ],
        dicaSeguranca: 'O exercício deve ser feito em volume moderado a baixo. Nunca empurre ar com força tentando "afinar".',
        fonte: 'Sumi — Transvoice: Vocal Weight - Pitch Slides'
      },
      {
        id: 'opa-dim-suspiro-limpo',
        titulo: 'Transição de suspiro arejado para voz leve',
        duracao: '3–4 min',
        dificuldade: 'Iniciante',
        passos: [
          'Faça um suspiro suave sem voz ("haaa"), relaxando o peito e o pescoço.',
          'No meio do suspiro, deixe um fio fino de voz aparecer ("haa-aaa"), como se estivesse falando com muito carinho.',
          'Reduza gradualmente o excesso de ar para ficar com uma voz leve, porém nítida (não sussurrada).',
          'Aplique na frase "O calor vem do fogo, e o fogo vem do calor".'
        ],
        dicaSeguranca: 'Sussurrar por muito tempo cansa as pregas vocais; use a soprosidade só como ponte inicial para achar a leveza.',
        fonte: 'TransVoiceLessons — Vocal Weight & Fullness'
      },
      {
        id: 'opa-dim-bocejo-suave-alto',
        titulo: 'Início macio com volume reduzido',
        duracao: '4 min',
        dificuldade: 'Intermediário',
        passos: [
          'Escolha palavras começando com "h" suave mental ou vogais abertas: "hoje", "agora", "eu", "olá".',
          'Comece cada palavra sem "soco" na garganta (evite ataque glótico duro).',
          'Fale como se estivesse em uma conversa tranquila perto do microfone, usando metade da sua força habitual.',
          'Compare a gravação com seu ponto de partida e observe a redução da densidade.'
        ],
        dicaSeguranca: 'Se perder projeção em ambientes barulhentos, aproxime-se ou use ressonância frontal em vez de engrossar o peso.',
        fonte: 'Seattle Voice Lab — Vocal Brightness vs Vocal Weight'
      }
    ],
    manter: [
      {
        id: 'opa-man-constante-frases',
        titulo: 'Manutenção de leveza em frases contínuas',
        duracao: '4 min',
        dificuldade: 'Intermediário',
        passos: [
          'Encontre seu ponto ideal de opacidade em uma vogal sustentada ("e" ou "a").',
          'Diga pequenas sequências de 3 a 4 palavras fazendo pausas de 1 segundo entre elas.',
          'A cada pausa, cheque se o peso não escorregou para mais pesado (ou para sussurro excessivo).',
          'Leia "Calor do Fogo" mantendo a mesma textura do começo ao fim.'
        ],
        dicaSeguranca: 'Se notar voz tensa ou "espremida", faça 30 segundos de fonação em canudo antes de retomar.',
        fonte: 'TransVoiceLessons — Vocal Weight for Beginners'
      }
    ]
  },
  foco: {
    aumentar: [
      {
        id: 'foc-aum-big-small-dog',
        titulo: 'Cachorro grande -> Cachorro pequeno (ar sem voz)',
        duracao: '3 min',
        dificuldade: 'Iniciante',
        passos: [
          'Solte apenas ar (sem voz) imitando o ofegar de um cachorro grande: som mais oco e amplo ("ha ha ha").',
          'Aos poucos, diminua o tamanho imaginário do cachorro até um cachorro bem pequeno: o ar soa mais agudo, fino e brilhante ("he he he").',
          'Não use força no pescoço: perceba que a língua e o espaço interno ficam um pouco menores e mais leves.',
          'Quando sentir o som brilhante sem esforço, acrescente um fio de voz bem leve na mesma forma e diga "oi, calor do fogo".'
        ],
        dicaSeguranca: 'ATENÇÃO: faça por poucos segundos de cada vez e sem apertar a garganta. Se houver sensação de engasgo ou dor, pare imediatamente e volte a usar um "m" frontal.',
        fonte: 'TransVoiceLessons — Meta Resonance / Pedagogia de tamanho do trato vocal'
      },
      {
        id: 'foc-aum-m-frontal',
        titulo: '"M" ressonante frontal e vogais brilhantes',
        duracao: '4 min',
        dificuldade: 'Iniciante',
        passos: [
          'Faça um "mmm" leve imaginando o som saindo bem na frente, vibrando suavemente nos lábios e atrás dos dentes.',
          'Deslize do "mmm" para vogais mais anteriores: "miii", "meee", "mãe", "mão".',
          'Tente manter a sensação clara e próxima mesmo ao passar para vogais abertas ou arredondadas ("a", "o", "u").',
          'Leia a frase de ressonância nasal e frontal observando o brilho no medidor.'
        ],
        dicaSeguranca: 'Evite exagerar na nasalidade (som de "nariz entupido"): o ar continua saindo pela boca nas vogais orais.',
        fonte: 'ASHA / Fonoterapia vocal de ressonância'
      },
      {
        id: 'foc-aum-separar-pitch',
        titulo: 'Separar foco do tom (tom fixo, vogal/lábios móveis)',
        duracao: '4–5 min',
        dificuldade: 'Intermediário',
        passos: [
          'Sustente uma nota confortável e fixa (você pode usar um tom guia mental ou de aplicativo).',
          'Sem subir ou descer a nota, alterne lentamente entre um som mais escuro ("ooo" com lábios em bico) e mais brilhante ("eee/iii" com leve sorriso relaxado).',
          'Repita apenas com o formato interno da língua, deixando os lábios quase neutros.',
          'Aplique essa sensação mais clara em frases curtas sem precisar empurrar o tom para cima.'
        ],
        dicaSeguranca: 'O segredo está na sutileza: um sorriso muito travado gera tensão facial e fadiga.',
        fonte: 'Sumi — How to Separate Resonance from Pitch'
      }
    ],
    diminuir: [
      {
        id: 'foc-dim-bocejo-espaco',
        titulo: 'Ampliação do trato vocal com bocejo suave',
        duracao: '3–4 min',
        dificuldade: 'Iniciante',
        passos: [
          'Simule a abertura de um bocejo tranquilo com lábios fechados ou levemente entreabertos.',
          'Sustente um "ooo" ou "uuu" escuro e amplo em volume moderado.',
          'Mantenha o pescoço solto e a sensação de espaço na faringe ao falar palavras como "calmo", "fundo", "mundo".',
          'Grave e compare o escurecimento do foco sem forçar a voz.'
        ],
        dicaSeguranca: 'Não force a base da língua para baixo com rigidez; isso soa abafado e cansa rápido.',
        fonte: 'Seattle Voice Lab — Complete Guide to Resonance'
      },
      {
        id: 'foc-dim-labios-bico',
        titulo: 'Projeção com lábios levemente arredondados',
        duracao: '3 min',
        dificuldade: 'Iniciante',
        passos: [
          'Fale uma frase mantendo uma nota estável e arredondando suavemente os lábios.',
          'Observe como o simples alongamento do tubo labial já reduz o brilho excessivo.',
          'Depois relaxe o bico e tente conservar parte da sensação escura no interior da boca.'
        ],
        dicaSeguranca: 'Mantenha a respiração contínua e interrompa se sentir qualquer tensão no queixo.',
        fonte: 'Sumi — Introduction to Resonance'
      }
    ],
    manter: [
      {
        id: 'foc-man-transicao-vogais',
        titulo: 'Consistência de foco entre vogais (/i/ para /a/ e /u/)',
        duracao: '4 min',
        dificuldade: 'Intermediário',
        passos: [
          'Comece na vogal em que você consegue o foco desejado com mais facilidade (geralmente /i/ ou /e/ para mais brilho, /o/ ou /u/ para mais escuro).',
          'Mude devagar: "iii -> eee -> aaa -> ooo -> uuu" mantendo a mesma sensação de espaço/brilho.',
          'Pratique a frase "Escala de vogais em fala contínua" e confira se o foco oscila pouco no gráfico.'
        ],
        dicaSeguranca: 'Cada vogal tem um brilho acústico natural diferente; o objetivo é coerência perceptiva, não som artificial.',
        fonte: 'Seattle Voice Lab / TransVoiceLessons'
      }
    ]
  },
  flutuacao: {
    aumentar: [
      {
        id: 'flu-aum-tonica',
        titulo: 'Destaque melódico na sílaba tônica',
        duracao: '3–4 min',
        dificuldade: 'Iniciante',
        passos: [
          'Escolha uma frase curta, como: "Hoje o dia está simplesmente maravilhoso".',
          'Sublinhe mentalmente 2 ou 3 palavras importantes ("Hoje", "simplesmente", "maravilhoso").',
          'Ao ler, dê um pequeno salto melódico para cima e alongue levemente a sílaba tônica dessas palavras.',
          'Evite apenas subir o final da frase: distribua a melodia pelo meio dela.'
        ],
        dicaSeguranca: 'Faça os saltos com leveza; exagerar demais pode gerar tensão se você ainda não domina o tom-alvo.',
        fonte: 'Seattle Voice Lab — The 5 Keys of Feminine Inflection'
      },
      {
        id: 'flu-aum-contraste-emocao',
        titulo: 'Leitura expressiva em 3 intenções',
        duracao: '4 min',
        dificuldade: 'Iniciante',
        passos: [
          'Use a frase: "Eu não acredito que você lembrou disso".',
          'Fale 1 vez de forma neutra, 1 vez com surpresa alegre e 1 vez como quem conta uma fofoca animada para uma amiga.',
          'Ouça as gravações e observe como a curva de flutuação se expande quando há intenção comunicativa real.'
        ],
        dicaSeguranca: 'Mantenha ombros e rosto relaxados; expressividade vem da melodia, não de volume alto.',
        fonte: 'Leung et al. (2018) — Prosódia e percepção de gênero'
      },
      {
        id: 'flu-aum-cantarolado',
        titulo: 'Ponte do cantarolar para a fala',
        duracao: '4 min',
        dificuldade: 'Intermediário',
        passos: [
          'Em "mmm" ou canudo, desenhe pequenas ondas melódicas (sobe-desce suave como ondas do mar).',
          'Imediatamente após uma onda, fale uma frase seguindo o mesmo desenho rítmico.',
          'Repita diminuindo o exagero até ficar com uma prosódia natural e viva.'
        ],
        dicaSeguranca: 'Respeite pausas curtas para respirar sem prender o peito.',
        fonte: 'Davies, Papp & Antoni (2015)'
      }
    ],
    diminuir: [
      {
        id: 'flu-dim-contorno-estavel',
        titulo: 'Contorno descendente e ritmo pausado',
        duracao: '3–4 min',
        dificuldade: 'Iniciante',
        passos: [
          'Leia uma frase informativa simples imaginando um telejornal calmo e objetivo.',
          'Reduza os saltos agudos nas sílabas tônicas, mantendo a variação dentro de poucos semitons.',
          'Finalize a frase com uma pequena queda natural e calma no tom.'
        ],
        dicaSeguranca: 'Não force uma voz rígida ou robótica; preserve a clareza das vogais e a respiração tranquila.',
        fonte: 'ASHA — Gender Affirming Voice and Communication'
      },
      {
        id: 'flu-dim-palavras-plano',
        titulo: 'Ênfase por volume suave e pausa (em vez de agudo)',
        duracao: '3 min',
        dificuldade: 'Intermediário',
        passos: [
          'Em vez de subir o tom para destacar uma palavra-chave, experimente fazer uma micro-pausa antes dela e alongá-la levemente.',
          'Observe como a frase continua expressiva e confiante, mas com flutuação mais contida.'
        ],
        dicaSeguranca: 'Evite endurecer a garganta para dar ênfase.',
        fonte: 'ASHA / Prática clínica de comunicação afirmativa'
      }
    ],
    manter: [
      {
        id: 'flu-man-naturalidade',
        titulo: 'Leitura em ritmo de conversa real',
        duracao: '4 min',
        dificuldade: 'Iniciante',
        passos: [
          'Escolha uma frase do grupo "Conversa cotidiana" ou "Passagem do Arco-Íris".',
          'Leia olhando rapidamente para o texto e depois olhe para o lado, como se falasse diretamente para alguém.',
          'Ouça a gravação avaliando se o ritmo e a melodia combinam com o que você quer transmitir no dia a dia.'
        ],
        dicaSeguranca: 'Naturalidade vem com o tempo: prefira sessões curtas e frequentes.',
        fonte: 'Davies, Papp & Antoni (2015)'
      }
    ]
  }
};

export const CLASSIFICATION_BANDS = {
  tom: [
    { id: 'muito_grave', label: 'Muito grave', min: 0, max: 109, cor: '#475569' },
    { id: 'grave', label: 'Grave', min: 110, max: 144, cor: '#6366f1' },
    { id: 'androgino', label: 'Andrógino', min: 145, max: 179, cor: '#14b8a6' },
    { id: 'agudo_feminino', label: 'Agudo / Feminino', min: 180, max: 249, cor: '#ec4899' },
    { id: 'muito_agudo', label: 'Muito agudo', min: 250, max: 1000, cor: '#f59e0b' }
  ],
  opacidade: [
    { id: 'muito_leve', label: 'Muito leve / Arejada', min: 0, max: 24, cor: '#38bdf8' },
    { id: 'leve', label: 'Leve', min: 25, max: 44, cor: '#ec4899' },
    { id: 'equilibrada', label: 'Equilibrada', min: 45, max: 62, cor: '#14b8a6' },
    { id: 'pesada', label: 'Pesada / Densa', min: 63, max: 80, cor: '#6366f1' },
    { id: 'muito_pesada', label: 'Muito pesada / Opaca', min: 81, max: 100, cor: '#475569' }
  ],
  foco: [
    { id: 'muito_escuro', label: 'Muito escuro / Grande', min: 0, max: 24, cor: '#475569' },
    { id: 'escuro', label: 'Escuro / Posterior', min: 25, max: 44, cor: '#6366f1' },
    { id: 'neutro', label: 'Neutro / Central', min: 45, max: 60, cor: '#14b8a6' },
    { id: 'brilhante', label: 'Brilhante / Frontal', min: 61, max: 80, cor: '#ec4899' },
    { id: 'muito_brilhante', label: 'Muito brilhante / Pequeno', min: 81, max: 100, cor: '#f59e0b' }
  ],
  flutuacao: [
    { id: 'monotona', label: 'Monótona', min: 0, max: 24, cor: '#64748b' },
    { id: 'contida', label: 'Contida', min: 25, max: 44, cor: '#6366f1' },
    { id: 'moderada', label: 'Moderada', min: 45, max: 62, cor: '#14b8a6' },
    { id: 'melodica', label: 'Melódica / Expressiva', min: 63, max: 82, cor: '#ec4899' },
    { id: 'muito_melodica', label: 'Muito melódica', min: 83, max: 100, cor: '#f59e0b' }
  ]
};

export const REFERENCES = [
  {
    titulo: 'Voice, Articulation, and Prosody Contribute to Listener Perceptions of Speaker Gender: A Systematic Review and Meta-Analysis',
    autor: 'Leung, Y., Oates, J., & Chan, S. P.',
    ano: 2018,
    tipo: 'Estudo / Revisão sistemática',
    resumo: 'Revisão sistemática mostrando como pitch, ressonância (formantes), entonação e articulação atuam juntos na percepção de gênero da voz.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/29392290/'
  },
  {
    titulo: 'Gender Affirming Voice and Communication — Practice Portal',
    autor: 'American Speech-Language-Hearing Association (ASHA)',
    ano: 2023,
    tipo: 'Diretriz clínica',
    resumo: 'Portal oficial com recomendações centradas na pessoa, saúde vocal, avaliação acústica/perceptual e prevenção de tensão muscular.',
    url: 'https://www.asha.org/practice-portal/professional-issues/gender-affirming-voice-and-communication/'
  },
  {
    titulo: 'Comparison of acoustic and perceptual measures of voice in male-to-female transsexuals perceived as female versus those perceived as male',
    autor: 'Gelfer, M. P., & Schofield, K. J.',
    ano: 2000,
    tipo: 'Estudo acústico',
    resumo: 'Estudo clássico comparando frequência fundamental, faixa de entonação e formantes em relação à percepção dos ouvintes.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/10764114/'
  },
  {
    titulo: 'Acoustic Measures of Brazilian Transgender Women’s Voices',
    autor: 'Frontiers in Psychology',
    ano: 2021,
    tipo: 'Estudo brasileiro',
    resumo: 'Análise acústica de vozes de mulheres trans brasileiras em comparação com mulheres cisgênero, trazendo contexto relevante para o português brasileiro.',
    url: 'https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2021.622526/full'
  },
  {
    titulo: 'A redesignação vocal em pessoas trans',
    autor: 'CoDAS / SciELO Brasil',
    ano: 2016,
    tipo: 'Artigo em português',
    resumo: 'Discussão fonoaudiológica brasileira sobre feminização e masculinização vocal abordando pitch, ressonância, entonação e saúde vocal.',
    url: 'https://www.scielo.br/j/codas/a/h7Ycxsvpjp4GXHBM9xfzwYv/?format=html&lang=pt'
  },
  {
    titulo: 'Effects of speech therapy for transgender women: A systematic review',
    autor: 'PubMed Central (PMC10553375)',
    ano: 2023,
    tipo: 'Revisão sistemática',
    resumo: 'Evidências sobre os resultados de terapia vocal comportamental em pitch, ressonância, entonação e autopercepção vocal.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10553375/'
  },
  {
    titulo: 'Voice training and therapy with a semi-occluded vocal tract: Rationale and scientific underpinnings',
    autor: 'Titze, I. R.',
    ano: 2006,
    tipo: 'Artigo científico',
    resumo: 'Base científica dos exercícios de trato vocal semi-ocluído (SOVT), como fonação em canudo, vibração labial e humming.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/16671856/'
  },
  {
    titulo: 'SOVT Exercises — VoiceScienceWorks',
    autor: 'VoiceScienceWorks',
    ano: 2024,
    tipo: 'Guia prático',
    resumo: 'Explicação acessível de como exercícios de trato vocal semi-ocluído reduzem o esforço e melhoram a eficiência das pregas vocais.',
    url: 'https://www.voicescienceworks.org/sovt-exercises.html'
  },
  {
    titulo: 'The Single MOST Powerful Element of Voice Feminization: Meta Resonance',
    autor: 'TransVoiceLessons (Zhea)',
    ano: 2020,
    tipo: 'Tutorial em vídeo',
    resumo: 'Aula detalhada sobre ressonância/tamanho do trato vocal e como esse parâmetro influencia fortemente a percepção de gênero.',
    url: 'https://www.youtube.com/watch?v=BW8X2nXexQs'
  },
  {
    titulo: 'Voice Essentials: Vocal Weight for Beginners',
    autor: 'TransVoiceLessons (Zhea)',
    ano: 2022,
    tipo: 'Tutorial em vídeo',
    resumo: 'Introdução prática ao conceito de peso vocal (opacidade), demonstrações auditivas e exercícios de manutenção.',
    url: 'https://www.youtube.com/watch?v=a0PpzrWsTUE'
  },
  {
    titulo: 'Is Your Voice Too Buzzy or Too Hollow? (Vocal Fullness)',
    autor: 'TransVoiceLessons (Zhea & Clover)',
    ano: 2022,
    tipo: 'Tutorial em vídeo',
    resumo: 'Explica o conceito pedagógico de "vocal fullness" — a combinação equilibrada entre ressonância (foco) e peso vocal (opacidade).',
    url: 'https://www.youtube.com/watch?v=uVJuUoypVHE'
  },
  {
    titulo: 'Transvoice: Vocal weight - Pitch slides',
    autor: 'Sumi',
    ano: 2021,
    tipo: 'Tutorial em vídeo',
    resumo: 'Demonstração passo a passo de deslizamentos de tom (pitch slides) para diminuir e controlar o peso vocal com segurança.',
    url: 'https://www.youtube.com/watch?v=s1PyFzG86Eo'
  },
  {
    titulo: 'How to Separate Resonance from Pitch',
    autor: 'Sumi',
    ano: 2022,
    tipo: 'Tutorial em vídeo',
    resumo: 'Técnicas simples para treinar o ouvido e o controle motor de modo a ajustar ressonância sem depender de mudar o tom.',
    url: 'https://www.youtube.com/watch?v=aNKpmRlW2Bg'
  },
  {
    titulo: 'Complete Guide to Resonance for Voice Training',
    autor: 'Seattle Voice Lab',
    ano: 2026,
    tipo: 'Tutorial em vídeo',
    resumo: 'Guia abrangente sobre ressonância brilhante e escura, do nível iniciante ao avançado.',
    url: 'https://www.youtube.com/watch?v=Yxha0jl1C40'
  },
  {
    titulo: 'The 5 Keys of Feminine Inflection',
    autor: 'Seattle Voice Lab',
    ano: 2026,
    tipo: 'Tutorial em vídeo',
    resumo: 'Dicas objetivas de entonação, ênfase e variação melódica para uma prosódia mais natural.',
    url: 'https://www.youtube.com/shorts/mNPlW2pd0gA'
  }
];

export const VOCAL_HEALTH_TIPS = [
  {
    titulo: 'Hidratação constante',
    texto: 'Beba água em pequenos goles ao longo do dia e antes de praticar. A mucosa das pregas vocais vibra com menos atrito quando está bem hidratada.'
  },
  {
    titulo: 'Sem dor, ardor ou aperto',
    texto: 'Modificação vocal saudável nunca deve doer. Se sentir coceira, garganta seca, dor no pescoço ou cansaço súbito, pare e descanse a voz.'
  },
  {
    titulo: 'Sessões curtas e frequentes',
    texto: 'Prefira treinos de 10 a 15 minutos com pausas em vez de uma hora seguida. O cérebro aprende coordenação vocal melhor com repetição leve.'
  },
  {
    titulo: 'Aqueça com SOVT',
    texto: 'Comece com vibração labial, "mmm" suave ou fonação em canudo por 1–2 minutos. Isso reduz a tensão e prepara as pregas vocais com segurança.'
  },
  {
    titulo: 'Evite sussurrar com força e pigarrear',
    texto: 'Sussurrar forçado e pigarrear batem ou atritam as pregas vocais. Prefira engolir saliva ou beber um gole de água.'
  },
  {
    titulo: 'Apoio profissional quando possível',
    texto: 'Este app é uma ferramenta educativa e de autopercepção; não substitui avaliação médica ou acompanhamento com fonoaudiólogo(a).'
  }
];
