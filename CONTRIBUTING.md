# Contributing to Voice Catalog / Como contribuir com o Catálogo de Voz

[English](#english) · [Português](#português)

---

<a id="english"></a>

## English

Thank you for considering contributing to **Voice Catalog (Catálogo de Voz)**! This project was built to be welcoming, transparent, and useful to the community — every contribution is appreciated, from copy fixes and translations to improvements in audio analysis.

### Code of conduct

This is a space created with care for trans, non-binary, allied people, and anyone interested in exploring their voice. When participating in issues, pull requests, or discussions:

- Be kind, respectful, and patient.
- Use inclusive language and avoid assumptions about gender or others' experiences.
- Give constructive feedback focused on code or content, never on people.
- Harassment, discrimination, transphobia, or disrespect will not be tolerated.

### How to submit a contribution

1. **Fork** this repository on GitHub.
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/<your-username>/catalogo-de-voz.git
   cd catalogo-de-voz
   ```
3. **Create a descriptive branch** for your change:
   ```bash
   git checkout -b my-improvement
   ```
   Examples: `fix/audio-upload-safari`, `docs/resonance-exercises`, `feat/keyboard-shortcut`.
4. **Make your changes** small and focused.
5. **Test locally** (see below).
6. **Commit and push** to your fork:
   ```bash
   git add .
   git commit -m "clearly describe what changed"
   git push origin my-improvement
   ```
7. **Open a Pull Request (PR)** explaining:
   - What changed and why.
   - How you tested it (plus screenshots if your change affects the UI).

### How to test locally

There is no build step and no front-end packages to install. Pick either option:

```bash
# Option 1: Python 3
python3 -m http.server 8088
# Open http://localhost:8088

# Option 2: Node.js >= 22
node server.js
# Open http://localhost:8080 (or set PORT=8088)
```

Quick checklist before opening a PR:
- The page loads without errors in the browser console.
- Analysis works with at least one of the synthesized demo voices.
- Both **light** and **dark** themes remain readable and accessible.
- If you changed layout or copy, check both **English (`en`)** and **Portuguese (`pt-BR`)**.

### Keeping translations (`pt-BR` / `en`) in sync

The app is bilingual. Whenever you add, update, or remove user-facing text:

- **UI strings:** update the matching keys under both `'en'` and `'pt-BR'` in [`js/i18n.js`](./js/i18n.js).
- **Pedagogical content (pillars, presets, phrases, exercises, tips, and references):** update the Portuguese content in [`js/knowledge-base.js`](./js/knowledge-base.js) and keep the English version synchronized in [`js/i18n-en-content.js`](./js/i18n-en-content.js).

If you don't feel comfortable translating one of the languages, that's totally fine! Mention it in the PR description so someone from the community can review or complete the translation.

### Privacy & security

When contributing code, please preserve the project's core promise: **no recorded or uploaded user audio should ever leave the browser**. Do not add trackers, intrusive telemetry, or audio uploads to external APIs.

### License

By contributing to this repository, you agree that your contributions will be licensed under the [MIT License](./LICENSE).

---

<a id="português"></a>

## Português

Obrigada por considerar contribuir com o **Catálogo de Voz**! Este projeto nasceu para ser acolhedor, transparente e útil para a comunidade — toda ajuda é bem-vinda, desde correções de texto e traduções até melhorias no processamento de áudio.

### Código de conduta e convivência

Este é um espaço pensado com cuidado para pessoas trans, não-binárias, aliadas e qualquer pessoa interessada em explorar a própria voz. Ao participar (em issues, pull requests ou discussões):

- Seja gentil, respeitosa e paciente.
- Use linguagem inclusiva e evite suposições sobre gênero ou experiência alheia.
- Ofereça críticas construtivas focadas no código ou no conteúdo, nunca nas pessoas.
- Não serão tolerados assédio, discriminação, transfobia ou desrespeito.

### Como enviar uma contribuição

1. **Faça um fork** deste repositório no GitHub.
2. **Clone o seu fork** localmente:
   ```bash
   git clone https://github.com/<seu-usuario>/catalogo-de-voz.git
   cd catalogo-de-voz
   ```
3. **Crie uma branch** descritiva para a sua alteração:
   ```bash
   git checkout -b minha-melhoria
   ```
   Exemplos de nomes: `fix/audio-upload-safari`, `docs/exercicios-ressonancia`, `feat/atalho-teclado`.
4. **Faça suas alterações** de forma pequena e focada.
5. **Teste localmente** (veja a seção abaixo).
6. **Faça commit e push** para o seu fork:
   ```bash
   git add .
   git commit -m "descreve de forma clara o que mudou"
   git push origin minha-melhoria
   ```
7. **Abra um Pull Request (PR)** explicando:
   - O que foi alterado e por quê.
   - Como você testou (e capturas de tela, se envolver interface visual).

### Como testar localmente

O projeto não precisa de build nem de instalação de pacotes no front-end. Escolha uma das opções:

```bash
# Opção 1: Python 3
python3 -m http.server 8088
# Acesse http://localhost:8088

# Opção 2: Node.js >= 22
node server.js
# Acesse http://localhost:8080 (ou defina PORT=8088)
```

Checklist rápido antes de abrir um PR:
- A página carrega sem erros no console do navegador.
- A análise funciona com pelo menos uma das vozes de demonstração.
- Os temas **claro** e **escuro** continuam legíveis e acessíveis.
- Se mexeu em layout ou texto, confira também os idiomas **English (`en`)** e **Português (`pt-BR`)**.

### Mantendo as traduções (`pt-BR` / `en`) sincronizadas

O aplicativo é bilíngue. Sempre que adicionar, alterar ou remover um texto visível ao usuário:

- **Strings da interface:** atualize as chaves correspondentes tanto em `'en'` quanto em `'pt-BR'` no arquivo [`js/i18n.js`](./js/i18n.js).
- **Conteúdo pedagógico (pilares, presets, frases, exercícios, dicas e referências):** atualize o conteúdo em português em [`js/knowledge-base.js`](./js/knowledge-base.js) e mantenha a versão em inglês sincronizada em [`js/i18n-en-content.js`](./js/i18n-en-content.js).

Se você não se sentir confortável para traduzir um dos idiomas, tudo bem! Avise na descrição do PR para que alguém da comunidade possa revisar ou completar a tradução.

### Privacidade e segurança

Ao contribuir com código, mantenha o compromisso central do projeto: **nenhum áudio gravado ou enviado pelo usuário deve sair do navegador**. Não adicione rastreadores, telemetria invasiva ou envio de áudio para APIs externas.

### Licença

Ao contribuir com este repositório, você concorda que suas contribuições serão distribuídas sob a [Licença MIT](./LICENSE).
