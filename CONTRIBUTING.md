# Como contribuir com o Catálogo de Voz

Obrigada por considerar contribuir com o **Catálogo de Voz**! Este projeto nasceu para ser acolhedor, transparente e útil para a comunidade — toda ajuda é bem-vinda, desde correções de texto até melhorias no processamento de áudio.

---

## Código de conduta e convivência

Este é um espaço pensado com cuidado para pessoas trans, não-binárias, aliadas e qualquer pessoa interessada em explorar a própria voz. Ao participar (em issues, pull requests ou discussões):

- Seja gentil, respeitosa e paciente.
- Use linguagem inclusiva e evite suposições sobre gênero ou experiência alheia.
- Ofereça críticas construtivas focadas no código ou no conteúdo, nunca nas pessoas.
- Não serão tolerados assédio, discriminação, transfobia ou desrespeito.

---

## Como enviar uma contribuição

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

---

## Como testar localmente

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
- Se mexeu em layout ou texto, confira também os idiomas **Português (`pt-BR`)** e **English (`en`)**.

---

## Mantendo as traduções (`pt-BR` / `en`) sincronizadas

O aplicativo é bilíngue. Sempre que adicionar, alterar ou remover um texto visível ao usuário:

- **Strings da interface:** atualize as chaves correspondentes tanto em `'pt-BR'` quanto em `'en'` no arquivo [`js/i18n.js`](./js/i18n.js).
- **Conteúdo pedagógico (pilares, presets, frases, exercícios, dicas e referências):** atualize o conteúdo em português em [`js/knowledge-base.js`](./js/knowledge-base.js) e mantenha a versão em inglês sincronizada em [`js/i18n-en-content.js`](./js/i18n-en-content.js).

Se você não se sentir confortável para traduzir um dos idiomas, tudo bem! Avise na descrição do PR para que alguém da comunidade possa revisar ou completar a tradução.

---

## Privacidade e segurança

Ao contribuir com código, mantenha o compromisso central do projeto: **nenhum áudio gravado ou enviado pelo usuário deve sair do navegador**. Não adicione rastreadores, telemetria invasiva ou envio de áudio para APIs externas.
