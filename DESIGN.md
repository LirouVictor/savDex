---
name: savDex
description: Visual de RPG portátil em pixel art, em tons de café, creme e mostarda
# Cada cor tem o nome da variável em src/styles/main.css; "-dark" é o valor no tema escuro. test/design.test.js confere.
colors:
  bg: "#f6eedf"
  bg-band: "#eadfcb"
  win: "#fcf8f0"
  win-2: "#eadfcb"
  edge: "#d8c9af"
  ink: "#2e2118"
  strong: "#1c130d"
  muted: "#6b5844"
  ctl: "#ebe0cc"
  sel: "#efd9af"
  accent: "#936600"
  accent-ink: "#ffffff"
  accent-t: "#7a5400"
  ok: "#4c7a33"
  ok-ink: "#ffffff"
  ok-t: "#3f682a"
  warn: "#a3541f"
  warn-ink: "#ffffff"
  warn-t: "#8f4818"
  bad: "#b81f4f"
  bad-ink: "#ffffff"
  bad-t: "#a81a47"
  orange: "#c93400"
  gold: "#936600"
  plus: "#b82f00"
  minus: "#2b5fa8"
  top-bg: "#211710"
  top-ink: "#f2e3c6"
  top-accent: "#d8a840"
  top-btn: "#2b2018"
  top-edge: "#46372a"
  bg-dark: "#211710"
  bg-band-dark: "#2c2018"
  win-dark: "#120d0a"
  win-2-dark: "#2c2018"
  edge-dark: "#46372a"
  ink-dark: "#f2e3c6"
  strong-dark: "#fbf3e2"
  muted-dark: "#bfa988"
  ctl-dark: "#2b2018"
  sel-dark: "#4d3524"
  accent-dark: "#d8a840"
  accent-ink-dark: "#1a1508"
  accent-t-dark: "#d8a840"
  ok-dark: "#8fc27c"
  ok-ink-dark: "#1a1508"
  ok-t-dark: "#8fc27c"
  warn-dark: "#ffc08f"
  warn-ink-dark: "#1a1508"
  warn-t-dark: "#ffc08f"
  bad-dark: "#f26d85"
  bad-ink-dark: "#1a1508"
  bad-t-dark: "#f26d85"
  orange-dark: "#f47c48"
  gold-dark: "#d8a840"
  plus-dark: "#f47c48"
  minus-dark: "#86b0f0"
  top-bg-dark: "#120d0a"
typography:
  title:
    fontFamily: "Silkscreen, ui-monospace, monospace"
    fontSize: "1.05rem"
    fontWeight: 400
    letterSpacing: "0.02em"
  button:
    fontFamily: "Silkscreen, ui-monospace, monospace"
    fontSize: "0.95rem"
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  none: "0"
components:
  button-on:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "8px 16px"
    height: "44px"
  button-ghost:
    backgroundColor: "{colors.ctl}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.none}"
    padding: "8px 16px"
    height: "44px"
---

# Design System: savDex

## Overview

O savDex parece um menu de RPG portátil: janelas em pixel art, cantos em degrau e texto fácil de ler. É uma ferramenta: a pessoa abre o save no celular, acha o que procura e sai. A densidade de informação é intencional.

Este arquivo guarda as decisões visuais do autor. Quem sugere mudança de tela, skill ou pessoa, parte daqui: quando o gosto de uma skill diverge deste arquivo, vale este arquivo. Os valores em uso ficam em `src/styles/main.css`.

## Colors

Café no fundo, creme no texto do escuro, mostarda no que está ligado. No tema claro, creme no fundo e café no texto. As barras de cima e de baixo são escuras nos dois temas.

Cada cor tem um sentido só:

| Variável | Significa | Nunca |
|---|---|---|
| `accent` (mostarda) | Ligado, escolhido, link, botão principal (um por janela) | Aviso |
| `ok` (verde) | Sucesso, HP, resistência, o que melhorou | Botão ou aba ligada |
| `warn` (pêssego) | "Provável", a conferir, falta treinar | Erro |
| `bad` (vermelho rosado) | Erro, fraqueza, apagar | Enfeite |
| `orange` | Enfeite do título, setas, foco do teclado | Aviso |
| `gold` | Brilhante, dinheiro, IV máximo | Aviso |

- Em texto, use a versão `-t`, que mantém contraste de 4,5 também sobre `win-2`.
- As cores dos 18 tipos (`.t-*`) são dados do jogo, não decoração. Não as reaproveite em botões nem as "harmonize" com a paleta. O fundo mantém contraste de 4,5 com a letra.
- Cor nunca é o único sinal: junto vai um texto, um ícone ou um número.

## Typography

- **Silkscreen (pixelada)**: títulos, botões, abas, rótulos, números e nomes de Pokémon.
- **Fonte do sistema**: todo texto corrido, como descrições, dicas e avisos. É legível e não precisa de download.
- Não entra terceira fonte.
- Títulos de janela em maiúsculas.
- Letra de 11 px ou mais (`.69rem`). Só as abas encolhem, e apenas em telas de menos de 393 px.
- Na linha de evolução o nome usa a fonte do sistema: três nomes na pixelada não cabem no celular.

## Layout

- O celular é a tela principal (393 px). Confira também 1280 px, nos dois temas.
- Coluna de até 1040 px, com 16 px de margem lateral e 20 px entre janelas.
- Toque com 44 px de altura ou mais.
- No celular, a navegação fica na barra de baixo.
- Só se desenha o que está visível: listas longas têm páginas, sem rolagem contínua na Pokédex.

## Elevation & Depth

Sombra só dura, sem desfoque. A profundidade vem da borda em degrau (`.win`, `--px` de 4 px) e da troca de fundo entre `bg`, `win` e `win-2`. Sem `blur` e sem brilho.

## Shapes

Cantos retos, "mordidos" pela borda em degrau. Só o ícone de categoria do golpe especial é redondo. Imagens com `image-rendering: pixelated`.

## Components

- **Botão principal**: fundo mostarda e sombra interna embaixo; ao tocar, desce 2 px.
- **Botão comum** (`.btn-ghost`): fundo `ctl`. Vira mostarda quando ligado (`aria-pressed` ou `aria-selected`).
- **Card da equipe** (`.ptile`): a faixa com a cor do tipo começa no pé do sprite, e nome, nível, tipos e HP ficam dentro dela.
- **Janela** (`.win`): fundo `win`, borda em degrau, título com o quadradinho laranja.
- **Etiqueta** (`.chip`): fundo `win-2` e contorno de 2 px. O que não foi lido fica apagado, com "não lido".
- **Diálogo** (`.sheet`): fixo na tela, com botão ✕ de 44 px.

## Do's and Don'ts

### Do:
- **Do** use os componentes que já existem antes de criar outro.
- **Do** respeite `prefers-reduced-motion` em qualquer animação.
- **Do** mostre uma imagem ao autor antes de programar um layout novo.
- **Do** passe todo texto por `t()`, com tradução em inglês; nomes de golpes, itens e habilidades ficam em inglês.

### Don't:
- **Don't** use mostarda para aviso, nem verde para "ligado".
- **Don't** use gradiente de enfeite, vidro fosco, sombra com desfoque ou canto arredondado. O fundo com a cor do tipo do Pokémon, que já existe, é a exceção.
- **Don't** troque a fonte pixelada por uma "mais elegante": ela é a identidade do site.
- **Don't** use logos, telas ou sons dos jogos. O mapa de região é a exceção descrita no `AGENTS.md`.
- **Don't** adicione framework, biblioteca de componentes ou fonte externa.
