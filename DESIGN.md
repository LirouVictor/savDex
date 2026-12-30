---
name: savDex
description: Pokédex de bolso com fundo creme, azul-escuro e a cor do tipo de cada Pokémon, em dois estilos (Pixelado e Arredondado)
# Cada cor tem o nome da variável em src/styles/main.css; "-dark" é o valor no tema escuro. test/design.test.js confere.
colors:
  bg: "#f6eedf"
  bg-band: "#efe5d0"
  win: "#fffcf5"
  win-2: "#f0e6d3"
  edge: "#d5c8b0"
  hi: "#f0e6d3"
  ink: "#1f2a44"
  strong: "#17233f"
  muted: "#5a6178"
  ctl: "#f0e6d3"
  sel: "#dbe4f5"
  accent: "#22345c"
  accent-ink: "#ffffff"
  accent-t: "#2456a6"
  ok: "#4c7a33"
  ok-ink: "#ffffff"
  ok-t: "#3f682a"
  warn: "#a3541f"
  warn-ink: "#ffffff"
  warn-t: "#8f4818"
  bad: "#b81f4f"
  bad-ink: "#ffffff"
  bad-t: "#a81a47"
  gold: "#8a5f00"
  bar: "#e0d4bd"
  hp: "#4c7a33"
  plus: "#b82f00"
  minus: "#2456a6"
  top-bg: "#22345c"
  top-ink: "#fffaf0"
  head: "#22345c"
  poke: "#d8352b"
  top-name: "#ff7d70"
  top-on: "#fffaf0"
  top-on-ink: "#17233f"
  top-btn: "#22345c"
  top-edge: "#51639a"
  card-bg: "#fffcf5"
  bg-dark: "#141b2d"
  bg-band-dark: "#1d2740"
  win-dark: "#1d2740"
  win-2-dark: "#28344f"
  edge-dark: "#465579"
  hi-dark: "#28344f"
  ink-dark: "#f3ebdd"
  strong-dark: "#fff8ea"
  muted-dark: "#b4bccf"
  ctl-dark: "#28344f"
  sel-dark: "#2f4370"
  accent-dark: "#a9c4f5"
  accent-ink-dark: "#141b2d"
  accent-t-dark: "#a9c4f5"
  ok-dark: "#8fc27c"
  ok-ink-dark: "#141b2d"
  ok-t-dark: "#8fc27c"
  warn-dark: "#ffc08f"
  warn-ink-dark: "#141b2d"
  warn-t-dark: "#ffc08f"
  bad-dark: "#ff8a9e"
  bad-ink-dark: "#141b2d"
  bad-t-dark: "#ff8a9e"
  gold-dark: "#ffcf5c"
  bar-dark: "#3d4b6d"
  hp-dark: "#8fc27c"
  plus-dark: "#ff9a72"
  minus-dark: "#a9c4f5"
  top-bg-dark: "#0d1322"
  top-btn-dark: "#0d1322"
  head-dark: "#2f4b80"
  poke-dark: "#e8483d"
  card-bg-dark: "#141b2d"
  dark-t-dark: "#6e5b50"
  dark-line-dark: "#a08b7b"
  portrait-dark: "#28344f"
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
    fontFamily: "VT323, ui-monospace, monospace"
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

O savDex parece uma Pokédex de bolso: fundo creme, cartões com a cor do tipo e texto fácil de ler. É uma ferramenta: a pessoa abre o save no celular, acha o que procura e sai. A densidade de informação é intencional.

Este arquivo guarda as decisões visuais do autor. Quem sugere mudança de tela, skill ou pessoa, parte daqui: quando o gosto de uma skill diverge deste arquivo, vale este arquivo. Os valores em uso ficam em `src/styles/main.css`.

### Dois estilos

A pessoa escolhe nas Configurações (engrenagem no topo), e a escolha vale para o save e para a Dex geral.

| | Pixelado (padrão) | Arredondado |
|---|---|---|
| Fonte de títulos e botões | Silkscreen, em maiúsculas | Fredoka, sem maiúsculas forçadas |
| Fonte do texto corrido | VT323 | Fonte do sistema |
| Cantos | Em degrau | Redondos |
| Ícones | Em pixel | Lisos, de pontas redondas |
| Barras | Azul-escuras, com linha vermelha | Da cor do fundo; no computador, a de cima usa `win` com uma linha embaixo, porque da cor da página parecia flutuar |

A estrutura das telas é uma só, em `main.css`. O Arredondado (`src/styles/redondo.css`, com `data-estilo="redondo"` no `<html>`) só troca fonte, cantos, ícones e barras. Tela nova é conferida nos dois estilos, no claro e no escuro.

## Colors

No claro, fundo creme com texto azul-escuro; no escuro, fundo azul-noite com texto creme. O autor recusou café e mostarda por não combinarem com Pokémon.

Cada cor tem um sentido só:

| Variável | Significa | Nunca |
|---|---|---|
| `accent` (azul-escuro; azul-claro no escuro) | Ligado, escolhido, botão principal (um por janela) | Aviso |
| `accent-t` (azul) | Link e foco do teclado | Aviso |
| `ok` (verde) | Sucesso, HP, resistência, o que melhorou | Botão ou aba ligada |
| `warn` (pêssego) | "Provável", a conferir, falta treinar | Erro |
| `bad` (vermelho rosado) | Erro, fraqueza, apagar | Enfeite |
| `poke` (vermelho de Poké Ball) | Linha das barras, logo e ponto de Novidades | Botão, aviso ou erro |
| `gold` | Brilhante, dinheiro, IV máximo | Aviso |

- Em texto, use a versão `-t`, que mantém contraste de 4,5 também sobre `win-2`.
- O cartão da lista, o card da equipe e o topo da página de um Pokémon usam a cor do primeiro tipo clareada (`--card` e `--soft`, tiradas de `--tc`).
- As cores dos 18 tipos (`.t-*`) são dados do jogo, não decoração. Não as reaproveite em botões nem as "harmonize" com a paleta. O fundo mantém contraste de 4,5 com a letra.
- Cor nunca é o único sinal: junto vai um texto, um ícone ou um número.

## Typography

- **Silkscreen (pixelada)**: títulos, botões, abas, rótulos, números e nomes de Pokémon.
- **VT323 (pixelada com minúsculas)**: no Pixelado, todo o texto corrido, como descrições, dicas, avisos e campos. O autor pediu o estilo inteiro em pixel: a fonte do sistema no meio parecia desorganização. O tamanho é ajustado no `@font-face` (`size-adjust`), não em cada tela.
- **Fonte do sistema**: o texto corrido do Arredondado (`--body`).
- **Fredoka**: faz o papel da Silkscreen no estilo Arredondado. Só é baixada por quem escolhe esse estilo ou abre as Configurações.
- Não entra outra fonte.
- Títulos de janela em maiúsculas no Pixelado.
- Letra de 11 px ou mais (`.69rem`). Só as abas encolhem, e apenas em telas de menos de 393 px.
- Silkscreen em peso 700 só no botão principal; o resto em 400. Texto corrido usa `var(--body)`, nunca uma fonte escrita direto.

## Layout

- O celular é a tela principal (393 px). Confira também 1280 px, nos dois temas.
- Coluna de até 1040 px, com 16 px de margem lateral e 20 px entre janelas. A partir de 1000 px de tela, 1168 px úteis, e o cabeçalho segue a mesma largura.
- No computador, as partes da Dex geral são a segunda linha do cabeçalho, numa faixa de outro tom, de ponta a ponta, e nada para pela metade da largura: abas à esquerda e geração à direita, nas mesmas duas colunas dos cartões, stats à direita e evolução na largura toda.
- Toque com 44 px de altura ou mais.
- No celular, a navegação fica na barra de baixo.
- Só se desenha o que está visível, sem rolagem contínua: as listas da Dex e a busca do PC crescem com o botão "Mostrar mais", que diz quantos entram no toque.

## Elevation & Depth

Sombra só dura, sem desfoque. A profundidade vem da borda em degrau (`.win`, `--px` de 4 px) e da troca de fundo entre `bg`, `win` e `win-2`. Sem brilho. A única sombra com desfoque é a da barra de baixo no Arredondado.

## Shapes

No Pixelado, cantos "mordidos" em degrau em tudo que se toca ou agrupa: janela, cartão, campo, lista de opções, aba e botão (`--degrau`, e `--degrau-p` nos pequenos). Moldura reta destoa. No Arredondado, janelas e cartões com 14 a 22 px e botões em pílula. Sprites com `image-rendering: pixelated`, nos dois estilos: a arte oficial só na página do Pokémon destoava do resto.

## Components

- **Botão principal**: fundo `accent` e sombra interna embaixo; ao tocar, desce 2 px.
- **Toque**: o que se toca escurece um pouco enquanto o dedo está em cima (`:active`). O destaque azul do navegador fica desligado nas duas partes do site.
- **Botão comum** (`.btn-ghost`): fundo `ctl`. Vira `accent` quando ligado (`aria-pressed` ou `aria-selected`).
- **Ação é botão, link é link**: o que faz algo ou abre outra tela do app tem cara de botão ou cartão com seta. Sublinhado só em link dentro de texto e no rodapé.
- **Ícones**: cada um tem dois desenhos em `site/src/pecas/icones.js`, em pixel no Pixelado e com traço liso e pontas redondas no Arredondado. Use `Desenho`, ou `Sinal` no meio do texto (`src/pecas/base.jsx`). Nunca escreva ícone como letra (✕, ✓, ★, ‹): ela sai na fonte do aparelho. Setas de abrir, menu, marcado e categoria do golpe são variáveis do CSS (`--seta`, `--marca`, `--losango`), também com um valor por estilo. Estrela é shiny; o logo e os sprites são em pixel nos dois estilos.
- **Ícones das conquistas**: próprios, e não Pokémon, a pedido do autor. Dois tons sobre uma medalha da cor do grupo, em `src/conquistas/icones.js`, também com um desenho por estilo. Sem nenhum troféu, a medalha fica cinza.
- **Menu** (`select`): um molde só, preso ao elemento em `src/styles/main.css`, para o save e a Dex geral. Nada de `appearance` nem seta própria em outra regra. Em Preact, use `Menu` ou `MenuDaFila` (`src/pecas/base.jsx`). A lista aberta segue o estilo escolhido: borda reta no Pixelado, cantos redondos no Arredondado.
- **Logo**: "sD" em pixel nos dois estilos, com contorno de 1 pixel, sombra na base das letras e a esfera dentro do D, com o botão um pouco fora do meio. O nome é desenho em pixel no Pixelado e texto em Fredoka no Arredondado. No Arredondado claro, as letras são azul-escuras e sem contorno. A aba do navegador usa um desenho próprio de 16×16, sem fundo e sem sombra, porque o de 32 reduzido perde o contorno; o ícone do app instalado mantém o fundo azul. Tudo sai de `tools/make-icons.mjs`; não edite o SVG à mão.
- **Logo leva à tela inicial** em todo o site. Com um save aberto, ela mostra "Voltar ao save" como botão principal, e o alternador continua no topo, sem nenhum lado ligado.
- **Alternador Dex geral / Save** (a Dex vem primeiro) (`.troca`): trilho com o lado ligado em fundo creme, no topo.
- **"Seu save funciona?"** (`#funciona`): uma coluna só, com um passo por vez: escolher o arquivo, ver o resultado (ícone, título e uma frase) e, se não abrir, o pedido já preenchido. O que a pessoa pode mudar é campo; o que foi lido do arquivo são fichas (`.facts-grid`). Sem ranking público, por decisão do autor.
- **"Falta alguma coisa?"** (`.fale`): na tela inicial, três linhas com ícone, nome e uma frase curta (lado a lado no computador): pedir um jogo, relatar um bug e sugerir um recurso. "Pedir um jogo" abre "Seu save funciona?", porque só pede quem testou um arquivo. As telas de bug e de sugestão seguem o molde dela: campo é o que se escreve, ficha é o que o site preencheu.
- **Jogos suportados** (`.jogos`): uma busca e uma linha por jogo, com a versão conferida, 8 por vez. Sem Pokémon na linha, a pedido do autor. Jogo que não está na lista leva a "Conferir ou pedir um jogo".
- **Pokémon do dia** (`.dia`): abre a tela inicial, na cor do tipo e com o sprite grande. Passa por todos os Pokémon, numa ordem embaralhada e fixa: muda com a data, sem servidor, e é o mesmo para todo mundo.
- **Linha evolutiva** (`.evo`): um cartão por estágio, na cor do tipo, com o método entre eles. Quem se divide tem os ramos em grade, com o método dentro do cartão. O Pokémon aberto leva moldura `accent`. Nada rola para o lado.
- **Stats base** (`.sb`): o nome e o valor dentro da barra, na cor do tipo, e ao lado quantos % dos Pokémon ele supera (na página da Mega, o que muda). A barra não começa do zero, para o texto caber sempre. Use o componente `StatsBase` (`src/pecas/`), no save e na Dex geral. Na página de um Pokémon, a ordem é habilidades, dano recebido, stats e evolução, na Dex geral e na do save.
- **Busca geral** (`BuscaGeral`, em `src/pecas/`): lupa ao lado da engrenagem em toda página da Dex geral; no celular abre a tela inteira, e no computador é um campo, e a lista desce dele, sem janela em volta. As setas andam pelos resultados e o Enter abre. O foco acende a moldura do campo (`.busca-campo`), porque o recorte em degrau quebra o contorno. Resultados em grupos por assunto, três de cada, e "Ver os N" abre o resto ali mesmo. A tela inicial usa os mesmos grupos.
- **Listas da Dex**: busca em cima e uma fileira de filtros que rola para o lado, com os menus primeiro (geração, tipo, ordem) e os atalhos depois. O que sobra fica na gaveta de "Filtros". No computador a fileira quebra em linhas, porque lá não dá para arrastar. Igual na Dex geral, na do save e na busca do PC (sem gaveta).
- **O que falta** (`.falta`): tela da área Dex, sem as abas dela, com o botão de voltar ao lado do título. O progresso de cada geração é também o filtro. O card é o da lista (`Cartao`, em `src/dex/Falta.jsx`), com o que fazer no lugar do total de stats: quem evolui e quantos níveis faltam, ou onde capturar.
- **Topo do Pokémon** (`.dex-palco`): sprite grande no centro, na cor do tipo, com o anterior e o próximo da lista dos lados. Use `Palco` (`src/pecas/`). Embaixo, cada seção é um cartão. Na Dex geral no computador, a cor vai de ponta a ponta, encostada no cabeçalho, e o nome fica ao lado do sprite.
- **Funções do Pokémon** (`site/src/ilhas/Funcoes.jsx`): no topo, só até três etiquetas com as principais, que abrem uma janela com o motivo, ou um atalho para o cartão quando nenhuma chega a principal; o cartão com todas fica na aba Competitivo, porque no Resumo o autor o achou deslocado. Sem dados, o topo fica como sempre. No guia, a lista tem o desenho da de Estratégias (grupos, ícone, nome e uma frase), porque o autor quis as duas abas iguais; a página começa pela jogada em 3 passos.
- **Versus** (`Comparacao`, em `src/pecas/`): os dois Pokémon lado a lado na cor do tipo, com o VS no meio, iguais na Dex geral e na do save. As barras de stats saem do meio para fora, e o maior tem a cor cheia e quanto tem a mais. Cada coluna leva o nome do Pokémon e, nas habilidades, uma linha no meio: sem ela, o autor leu as duas colunas como uma lista só. Em "Frente a frente" o verde é bom para quem ataca; no dano recebido, é resistência.
- **Pokémon do save**: a mesma página do Pokémon da Dex. O anterior e o próximo são os da equipe, da caixa ou da busca de onde ele foi aberto, e as barras de stats têm IV e EV ao lado.
- **Card da equipe** (`.ptile`): a faixa com a cor do tipo começa no pé do sprite, e nome, nível, tipos e HP ficam dentro dela.
- **Equipe**: a do save, as salvas, as do montador e as da IA usam o mesmo card (`EquipeEmBlocos`, em `src/save/pecas.jsx`), três por linha no celular, com a função embaixo quando há. Tocar num membro abre a página do Pokémon, com os vizinhos da equipe dos lados.
- **Edição de save** (`src/editor/Telas.jsx`): o lápis fica junto do que ele edita. Uma janela por passo, com o valor de antes embaixo do novo (`era 156`), e na revisão o antes e o depois com a seta no meio. Enquanto há mudança sem salvar, uma faixa fica presa em cima da barra de baixo.
- **Imagem da equipe** (`src/ui/team-image.js`): para compartilhar, lida no celular. Um Pokémon por linha: sprite sobre a cor clara do tipo, dados no meio e golpes numa coluna, com o nome inteiro. Segue o estilo escolhido, sempre no tema claro.
- **Montador** (`#builder-win`): cartões soltos na página. No topo, um só com a equipe de origem e os botões (`.mt-topo`); as abas ocupam a largura toda, também no computador, sem vão ao lado. Em "Escolher equipe", cada time mostra os 6 (`.mt-seis`), e os que faltam no save ficam em cinza.
- **Análise da equipe**: primeiro o que pesa ("Cuidado com", até 3 tipos, na cor deles) e o que os golpes não cobrem; as grades com os 18 tipos ficam recolhidas.
- **Linhas de golpe, habilidade e item** (`.mv-row`, `.dex-hab`): um cartão por linha, sem moldura em volta da lista; o golpe, na cor do tipo.
- **Lista de Pokémon do save** (O que mudou, trocas): a mesma linha do PC (`LinhaDoSave`).
- **Apagar**: botão comum com o texto na cor de perigo. Equipe e histórico pedem confirmação antes.
- **Janela** (`.win`): fundo `win`, borda em degrau, título sem enfeite. A variante `.solta` não tem fundo, para conteúdo que já é cartão.
- **Etiqueta** (`.chip`): fundo `win-2` e contorno de 2 px. O que não foi lido fica apagado, com "não lido".
- **Diálogo** (`.sheet`): fixo na tela, com botão de fechar de 44 px.

## Do's and Don'ts

### Do:
- **Do** use os componentes que já existem antes de criar outro.
- **Do** respeite `prefers-reduced-motion` em qualquer animação.
- **Do** mostre uma imagem ao autor antes de programar um layout novo.
- **Do** passe todo texto por `t()`, com tradução em inglês e espanhol; nomes de golpes, itens e habilidades ficam em inglês, menos na tela em espanhol, que mostra os oficiais em espanhol.

### Don't:
- **Don't** use azul para aviso, verde para "ligado" nem o vermelho das barras em botões.
- **Don't** use gradiente de enfeite, vidro fosco, sombra com desfoque nas janelas ou, no Pixelado, canto arredondado. O fundo com a cor do tipo do Pokémon, que já existe, é a exceção.
- **Don't** troque a fonte pixelada do estilo padrão por uma "mais elegante": quem prefere outra escolhe o Arredondado.
- **Don't** use logos, telas ou sons dos jogos. O mapa de região é a exceção descrita no `AGENTS.md`.
- **Don't** adicione outro framework, biblioteca de componentes ou fonte externa.
