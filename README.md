# Voice Catalog — 4 Vocal Pillars Analysis / Catálogo de Voz

[English](#english) · [Português](#português)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-5BCEFA?style=flat-square)](https://baldrez.github.io/catalogo-de-voz/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F5A9B8?style=flat-square)](./LICENSE)
[![Zero Build](https://img.shields.io/badge/Build-Zero%20Build%20(ES%20Modules)-success?style=flat-square)](#run-locally)
[![Privacy](https://img.shields.io/badge/Privacy-100%25%20Local-6C5CE7?style=flat-square)](#privacy)

---

<a id="english"></a>

## English

> **Live demo:** https://baldrez.github.io/catalogo-de-voz/ (mirror: [Cloud Run](https://catalogo-de-voz-1068502557410.us-east1.run.app))

**Catálogo de Voz (Voice Catalog)** is a free, open-source web application that analyzes a spoken generic phrase and classifies the **4 vocal pillars** — **Pitch (`f0`)**, **Vocal Weight (Opacity)**, **Resonance (Focus)**, and **Intonation (Fluctuation)**. Alongside real-time acoustic analysis, it offers welcoming feedback, personalized suggestions, and practical exercises for anyone exploring, training, or tracking their voice over time.

### Key features

- **Live microphone (100% local):** record a phrase directly in your browser with instant analysis — no audio ever leaves your device.
- **Audio upload:** analyze and catalog existing recordings (e.g., `.wav`, `.mp3`, `.ogg`).
- **4 synthesized demo voices:** try the app and compare reference profiles without turning on a microphone.
- **Interactive visualizations:** **radar** chart (overview of the 4 pillars), **pitch contour** chart (melodic variation over the phrase), and **spectrum** chart (energy and resonance distribution).
- **Personal catalog & comparison:** save recordings locally in the browser, compare two entries side by side, and track progress toward your vocal goal.
- **Data export:** export your catalog as **JSON** or **CSV** for backup or external analysis.
- **Light & dark themes:** accessible interface inspired by the trans flag palette (`#5BCEFA`, `#F5A9B8`, and white).
- **Bilingual (`pt-BR` / `English`):** instant switching between Brazilian Portuguese and English across UI labels, feedback, exercises, and the pedagogical guide.

<a id="run-locally"></a>

### Run locally

The project uses **pure ES Modules** — there is no build step, bundler, or front-end dependency to install. Serve the files over HTTP (ES Modules do not work when opening `index.html` directly via `file://`).

#### Option 1: Python 3

```bash
cd catalogo-de-voz
python3 -m http.server 8088
```

Open `http://localhost:8088` in your browser.

#### Option 2: Node.js (included server)

Requires Node.js >= 22 (as defined in `package.json`).

```bash
cd catalogo-de-voz
node server.js
```

Or using npm:

```bash
npm start
```

By default, the server listens on port `8080` (`http://localhost:8080`). You can change the port using the `PORT` environment variable:

```bash
PORT=8088 node server.js
```

### Project structure

```text
catalogo-de-voz/
├── index.html              # Main interface structure (tabs, controls, and sections)
├── css/
│   └── styles.css          # Responsive styles and light/dark themes
├── js/
│   ├── knowledge-base.js   # Definitions of the 4 pillars, goals, phrases, exercises, and references
│   ├── audio-dsp.js        # Client-side audio processing and acoustic feature extraction
│   ├── catalog-store.js    # Local storage (localStorage), filters, comparison, and JSON/CSV export
│   ├── charts.js           # Chart rendering (radar, pitch contour, and spectrum)
│   ├── i18n.js             # Language management (pt-BR / en) and UI strings
│   ├── i18n-en-content.js  # English translations for the pedagogical base, exercises, and references
│   └── app.js              # UI orchestration, events, recording, and user flows
├── server.js               # Lightweight static HTTP server in Node.js (with /healthz endpoint)
├── package.json            # Project metadata and start script (`npm start`)
├── LICENSE                 # MIT License
├── CONTRIBUTING.md         # Contribution guide (English & Portuguese)
└── README.md               # Project documentation (English & Portuguese)
```

### Pedagogical foundation & references

The app organizes vocal perception into four complementary dimensions:

| Pillar | App metric | What it represents |
| :--- | :--- | :--- |
| **Pitch** | Hz (`f0`) | Average voice height (low to high), linked to vocal fold vibration frequency. |
| **Vocal Weight (Opacity)** | `0–100` | Perceived density/mass in vocal fold vibration (light/thin to dense/heavy). |
| **Resonance (Focus)** | `0–100` | Perceived acoustic size of the vocal tract (dark/large to bright/frontal). |
| **Intonation (Fluctuation)** | `0–100` | Melodic variation, prosody, and expressiveness across phrases. |

The educational content and metrics are based on public articles and tutorials about the **voice feminization 4 pillars** model, including acoustic and perceptual literature (such as Gelfer & Schofield, 2000; Davies, Papp & Antoni, 2015; Leung et al., 2018) and community pedagogy (such as *TransVoiceLessons* and *Seattle Voice Lab*).

Visit the **Guide** tab (**Guia dos 4 Pilares**) inside the app for detailed explanations, analogies, vocal health tips, practical exercises, and the complete reference list.

<a id="privacy"></a>

### Privacy

All audio processing (recording, decoding, pitch, vocal weight, resonance, and intonation estimation) runs **100% locally in your browser**.

- **No audio is ever sent to external servers.**
- Catalog history, theme, language, and goal preferences are stored only in your browser's `localStorage`.
- You can export or delete your data at any time inside the app.

### Contributing

Contributions are very welcome! Whether you want to improve translations, suggest new exercises, fix bugs, or enhance accessibility and audio analysis, please see [CONTRIBUTING.md](./CONTRIBUTING.md).

### License

This project is released under the **MIT License** — you are free to use, study, modify, and distribute it, including for commercial purposes, provided the original copyright notice is kept. See [LICENSE](./LICENSE) for the full text.

---

<a id="português"></a>

## Português

> **Demo ao vivo:** https://baldrez.github.io/catalogo-de-voz/ (espelho: [Cloud Run](https://catalogo-de-voz-1068502557410.us-east1.run.app))

O **Catálogo de Voz** é uma ferramenta web gratuita e de código aberto que analisa a voz a partir de uma frase genérica e classifica os **4 pilares vocais** — **Tom (Pitch)**, **Opacidade (Peso Vocal)**, **Foco (Ressonância)** e **Flutuação (Entonação)**. Além da análise acústica em tempo real, o app oferece feedback acolhedor, sugestões personalizadas e exercícios práticos para quem deseja explorar, treinar ou acompanhar a evolução da própria voz ao longo do tempo.

### Principais recursos

- **Microfone ao vivo (100% local):** grave uma frase diretamente no navegador com análise instantânea — nenhum áudio sai do seu dispositivo.
- **Upload de áudio:** analise e catalogue gravações existentes (ex.: `.wav`, `.mp3`, `.ogg`).
- **4 vozes de demonstração sintetizadas:** teste a ferramenta e compare perfis de referência sem precisar ligar o microfone.
- **Visualizações interativas:** gráficos de **radar** (visão geral dos 4 pilares), **contorno melódico** (variação do tom ao longo da frase) e **espectro** (distribuição de energia e ressonância).
- **Catálogo pessoal e comparação:** salve suas gravações no navegador, compare duas entradas lado a lado e acompanhe o progresso em relação ao seu objetivo vocal.
- **Exportação de dados:** exporte seu catálogo em **JSON** ou **CSV** para backup ou análise externa.
- **Tema claro e escuro:** interface acessível inspirada nas cores da bandeira trans (`#5BCEFA`, `#F5A9B8` e branco).
- **Bilíngue (`pt-BR` / `English`):** alternância instantânea entre português brasileiro e inglês, incluindo interface, feedback, exercícios e guia pedagógico.

### Como usar localmente

O projeto usa **ES Modules puros** — não há etapa de build, bundler ou dependências de front-end para instalar. Basta servir os arquivos via HTTP (módulos ES não funcionam abrindo `index.html` diretamente via `file://`).

#### Opção 1: Python 3

```bash
cd catalogo-de-voz
python3 -m http.server 8088
```

Abra `http://localhost:8088` no navegador.

#### Opção 2: Node.js (servidor incluído)

Requer Node.js >= 22 (conforme `package.json`).

```bash
cd catalogo-de-voz
node server.js
```

Ou usando npm:

```bash
npm start
```

Por padrão, o servidor sobe na porta `8080` (`http://localhost:8080`). Você pode alterar a porta definindo a variável de ambiente `PORT`:

```bash
PORT=8088 node server.js
```

### Estrutura do projeto

```text
catalogo-de-voz/
├── index.html              # Estrutura principal da interface (abas, controles e seções)
├── css/
│   └── styles.css          # Estilos responsivos e temas claro/escuro
├── js/
│   ├── knowledge-base.js   # Definição dos 4 pilares, metas, frases, exercícios e referências
│   ├── audio-dsp.js        # Processamento de áudio e extração de métricas acústicas no navegador
│   ├── catalog-store.js    # Armazenamento local (localStorage), filtros, comparação e exportação JSON/CSV
│   ├── charts.js           # Renderização dos gráficos (radar, contorno de tom e espectro)
│   ├── i18n.js             # Gerenciamento de idioma (pt-BR / en) e strings de interface
│   ├── i18n-en-content.js  # Tradução para inglês da base pedagógica, exercícios e referências
│   └── app.js              # Orquestração da interface, eventos, gravação e fluxos do usuário
├── server.js               # Servidor HTTP estático leve em Node.js (com endpoint /healthz)
├── package.json            # Metadados do projeto e script de inicialização (`npm start`)
├── LICENSE                 # Licença MIT
├── CONTRIBUTING.md         # Guia de contribuição (English & Português)
└── README.md               # Documentação do projeto (English & Português)
```

### Base pedagógica e referências

O aplicativo organiza a percepção vocal em quatro dimensões complementares:

| Pilar | Medida no app | O que representa |
| :--- | :--- | :--- |
| **Tom (Pitch)** | Hz (`f0`) | Altura média da voz (grave a agudo), ligada à frequência de vibração das pregas vocais. |
| **Opacidade (Peso Vocal)** | `0–100` | Densidade/massa percebida na vibração vocal (de leve/fina a densa/encorpada). |
| **Foco (Ressonância)** | `0–100` | Tamanho acústico percebido do trato vocal (de escuro/grande a brilhante/frontal). |
| **Flutuação (Entonação)** | `0–100` | Variação melódica, prosódia e expressividade ao longo das frases. |

O conteúdo educativo e as métricas foram baseados em artigos e tutoriais públicos sobre o modelo dos **4 pilares da feminização/modificação vocal** (*voice feminization 4 pillars*), incluindo literatura acústica e perceptual (como Gelfer & Schofield, 2000; Davies, Papp & Antoni, 2015; Leung et al., 2018) e materiais pedagógicos da comunidade (como *TransVoiceLessons* e *Seattle Voice Lab*).

Consulte a aba **Guia dos 4 Pilares** dentro do próprio aplicativo para ler explicações detalhadas, analogias, dicas de saúde vocal, exercícios práticos e a lista completa de referências.

### Privacidade

Todo o processamento de áudio (gravação, decodificação, estimativa de tom, peso, ressonância e entonação) acontece **100% localmente no seu navegador**.

- **Nenhum áudio é enviado a servidores externos.**
- O histórico do catálogo, preferências de tema, idioma e objetivo são salvos apenas no armazenamento local (`localStorage`) do seu navegador.
- Você pode exportar ou apagar seus dados a qualquer momento pela interface do app.

### Como contribuir

Contribuições são muito bem-vindas! Seja para melhorar traduções, propor novos exercícios, corrigir bugs ou aprimorar acessibilidade e análise de áudio, confira o nosso [CONTRIBUTING.md](./CONTRIBUTING.md).

### Licença

Este projeto é distribuído sob a **Licença MIT** — você pode usar, estudar, modificar e distribuir livremente, inclusive para fins comerciais, mantendo o aviso de copyright original. Veja o arquivo [LICENSE](./LICENSE) para o texto completo.
