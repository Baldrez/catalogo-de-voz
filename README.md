# Catálogo de Voz — Análise dos 4 Pilares Vocais

[![Demo ao Vivo](https://img.shields.io/badge/Demo%20ao%20Vivo-Cloud%20Run-5BCEFA?style=flat-square)](https://catalogo-de-voz-1068502557410.us-east1.run.app)
[![Licença: MIT](https://img.shields.io/badge/Licen%C3%A7a-MIT-F5A9B8?style=flat-square)](./LICENSE)
[![Zero Build](https://img.shields.io/badge/Build-Zero%20Build%20(ES%20Modules)-success?style=flat-square)](#como-usar-localmente)
[![Privacidade](https://img.shields.io/badge/Privacidade-100%25%20Local-6C5CE7?style=flat-square)](#privacidade)

> **Demo ao vivo:** https://catalogo-de-voz-1068502557410.us-east1.run.app

O **Catálogo de Voz** é uma ferramenta web gratuita e de código aberto para analisar a voz a partir de uma frase genérica e classificar os **4 pilares vocais** — **Tom (Pitch)**, **Opacidade (Peso Vocal)**, **Foco (Ressonância)** e **Flutuação (Entonação)**. Além da análise acústica em tempo real, o app oferece feedback acolhedor, sugestões personalizadas e exercícios práticos para quem deseja explorar, treinar ou acompanhar a evolução da própria voz.

---

## Principais recursos

- **Microfone ao vivo (100% local):** grave uma frase diretamente no navegador com análise instantânea — nenhum áudio sai do seu dispositivo.
- **Upload de áudio:** envie gravações existentes (ex.: `.wav`, `.mp3`, `.ogg`) para analisar e catalogar.
- **4 vozes de demonstração sintetizadas:** teste a ferramenta e compare perfis de referência sem precisar ligar o microfone.
- **Visualizações interativas:** gráficos de **radar** (visão geral dos 4 pilares), **contorno melódico** (variação do tom ao longo da frase) e **espectro** (distribuição de energia e ressonância).
- **Catálogo pessoal e comparação:** salve suas gravações no navegador, compare duas entradas lado a lado e acompanhe o progresso em relação ao seu objetivo vocal.
- **Exportação de dados:** exporte seu catálogo em **JSON** ou **CSV** para backup ou análise externa.
- **Tema claro e escuro:** interface acessível inspirada nas cores da bandeira trans (`#5BCEFA`, `#F5A9B8` e branco).
- **Bilíngue (`pt-BR` / `English`):** alternância instantânea entre português brasileiro e inglês, incluindo interface, feedback, exercícios e guia pedagógico.

---

## Como usar localmente

O projeto usa **ES Modules puros** — não há etapa de build, bundler ou dependências de front-end para instalar. Basta servir os arquivos via HTTP (módulos ES não funcionam abrindo `index.html` diretamente via `file://`).

### Opção 1: Python 3

```bash
cd catalogo-de-voz
python3 -m http.server 8088
```

Abra `http://localhost:8088` no navegador.

### Opção 2: Node.js (servidor incluído)

Requer Node.js >= 22 (conforme `package.json`).

```bash
cd catalogo-de-voz
node server.js
```

Ou usando npm:

```bash
npm start
```

Por padrão, o servidor sobe na porta `8080` (`http://localhost:8080`). Você pode alterar a porta definindo a variável de ambiente `PORT`, por exemplo:

```bash
PORT=8088 node server.js
```

---

## Estrutura do projeto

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
├── CONTRIBUTING.md         # Guia de contribuição
└── README.md               # Documentação do projeto
```

---

## Base pedagógica e referências

O aplicativo organiza a percepção vocal em quatro dimensões complementares:

| Pilar | Medida no app | O que representa |
| :--- | :--- | :--- |
| **Tom (Pitch)** | Hz (`f0`) | Altura média da voz (grave a agudo), ligada à frequência de vibração das pregas vocais. |
| **Opacidade (Peso Vocal)** | `0–100` | Densidade/massa percebida na vibração vocal (de leve/fina a densa/encorpada). |
| **Foco (Ressonância)** | `0–100` | Tamanho acústico percebido do trato vocal (de escuro/grande a brilhante/frontal). |
| **Flutuação (Entonação)** | `0–100` | Variação melódica, prosódia e expressividade ao longo das frases. |

O conteúdo educativo e as métricas foram baseados em artigos e tutoriais públicos sobre o modelo dos **4 pilares da feminização/modificação vocal** (*voice feminization 4 pillars*), incluindo literatura acústica e perceptual (como Gelfer & Schofield, 2000; Davies, Papp & Antoni, 2015; Leung et al., 2018) e materiais pedagógicos da comunidade (como *TransVoiceLessons* e *Seattle Voice Lab*).

Consulte a aba **Guia dos 4 Pilares** dentro do próprio aplicativo para ler explicações detalhadas, analogias, dicas de saúde vocal, exercícios práticos e a lista completa de referências.

---

## Privacidade

Todo o processamento de áudio (gravação, decodificação, estimativa de tom, peso, ressonância e entonação) acontece **100% localmente no seu navegador**.

- **Nenhum áudio é enviado a servidores externos.**
- O histórico do catálogo, preferências de tema, idioma e objetivo são salvos apenas no armazenamento local (`localStorage`) do seu navegador.
- Você pode exportar ou apagar seus dados a qualquer momento pela interface do app.

---

## Como contribuir

Contribuições são muito bem-vindas! Seja para melhorar traduções, propor novos exercícios, corrigir bugs ou aprimorar acessibilidade e análise de áudio, confira o nosso [CONTRIBUTING.md](./CONTRIBUTING.md).

---

## Licença

Este projeto é distribuído sob a **Licença MIT** — você pode usar, estudar, modificar e distribuir livremente, inclusive para fins comerciais, mantendo o aviso de copyright original. Veja o arquivo [LICENSE](./LICENSE) para o texto completo.

---

## English Summary

**Catálogo de Voz (Voice Catalog)** is a free, open-source, zero-build web application that analyzes a spoken phrase and classifies the **4 vocal pillars**: **Pitch (`f0`)**, **Vocal Weight (Opacity)**, **Resonance (Focus)**, and **Intonation (Fluctuation)**.

- **Live demo:** https://catalogo-de-voz-1068502557410.us-east1.run.app
- **Features:** live microphone recording, audio file upload, 4 synthesized demo voices, interactive radar/contour/spectrum charts, local catalog with side-by-side comparison and JSON/CSV export, light/dark trans-flag-inspired themes, and full `pt-BR` / `English` support.
- **Privacy:** 100% client-side DSP in the browser — no audio is ever uploaded to a server.
- **Run locally:** `python3 -m http.server 8088` or `node server.js` (default port `8080`, configurable via `PORT`).
- **Contributing & License:** See [CONTRIBUTING.md](./CONTRIBUTING.md) and [LICENSE](./LICENSE) (MIT).
