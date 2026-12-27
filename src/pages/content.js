// Textos das janelas Privacidade, Termos de uso e Novidades (português e inglês).
// Carregado só quando uma delas é aberta. Ao mudar o que o app guarda ou envia, atualizar a Privacidade.

export const UPDATED = '2026-12-27';

/** Novidades, da mais nova para a mais antiga. A data da primeira fica também em latest.js. */
export const NEWS = [
  {
    date: '2026-12-27',
    pt: [
      'Ícones: cada estilo tem o seu conjunto. No Pixelado, todos são em pixel, inclusive a engrenagem, as setas, o ✕ e a estrela; no Arredondado, todos são lisos.',
      'Dex geral no computador: as partes da Dex ficam numa faixa própria do cabeçalho, o topo do Pokémon vai de ponta a ponta, com o nome ao lado do sprite, e abas, stats e evolução ocupam a largura toda, com menos espaço vazio.',
      'Dex do save no computador: o sprite, o nome e os tipos voltam a ficar no centro do topo. A barra que aparece ao rolar agora diz a forma, como Beedrill (Mega).',
      'Dex geral: busca geral na lupa do topo de todas as páginas. Acha Pokémon, tipos (também em português), golpes, habilidades, itens, naturezas e jogadores dos times, separados por assunto. A busca da tela inicial mostra os mesmos resultados.',
      'Dex geral em inglês: páginas, descrições e filtros seguem o idioma do navegador ou o escolhido nas Configurações. Funciona também sem internet, com a Dex guardada em cada idioma.',
      'Dex geral, golpes e habilidades: a descrição agora é o texto completo do Pokémon Showdown, em português e em inglês, com o efeito de cada geração. O que é comprido fica em "Ver mais".',
      'Dex do save: fora do Quetzal, golpes e habilidades também usam o texto do Pokémon Showdown, na geração do jogo. No Unbound e no SoulGold, um aviso lembra que a hack pode ter mudado o efeito. O Quetzal continua com o texto dele.',
      'Trocar o estilo, o tema ou o idioma e tocar em voltar: a tela anterior já abre com a escolha nova.',
      'Dano recebido: Delta Stream, Desolate Land, Primordial Sea, Dark Aura e Fairy Aura agora entram na conta. Nas gerações 3 e 4, Lightning Rod e Storm Drain não aparecem mais como imunidade.',
      'O card de habilidade e as linhas de golpes, itens e TMs abrem tocando em qualquer ponto, não só no nome.',
      'Página do Pokémon: cada stat mostra o valor dentro da barra, com abas para os stats base e a faixa nos níveis 50 e 100, e o dano recebido fica logo abaixo das habilidades. Igual na Dex geral e na do save.',
      'Dex do save com o visual da Dex geral: sprite grande com o anterior e o próximo dos lados, seções em cartões, filtros numa fileira só e listas que crescem com "Mostrar mais". Nas duas, golpes e habilidades ganharam a mesma fileira de filtros.',
      'Seus Pokémon com a mesma página da Dex: sprite grande, o anterior e o próximo da equipe, da caixa ou da busca dos lados, e os stats em barras com IV e EV. A busca do PC ganhou a fileira de filtros da Dex.',
      'Montar equipe, equipes salvas e O que mudou com os mesmos cards e linhas do resto do save. Tocar num membro da equipe montada abre a página dele, com os outros da equipe dos lados.',
      'Dex geral sem internet: as páginas que você já viu abrem sem conexão, e dá para guardar todas no aparelho, com os sprites, em Configurações ou na página Mais.',
      'Logo novo, no topo do site e no ícone do app.',
      'Ao tocar num botão ou link, o azul do navegador não pisca mais: o que foi tocado só escurece um pouco.',
      'Estilo Pixelado inteiro em pixel: os textos longos, os campos e as listas também usam fonte pixelada, e botões, campos e abas seguem o mesmo desenho.',
      'Linha evolutiva em cartões grandes, na cor do tipo de cada Pokémon, com o nível ou o item entre um e outro.',
      'Tela inicial com o Pokémon do dia, que leva para a página dele na Dex geral.',
      'Dex geral, Tipos: escolha um ou dois tipos e veja o que é forte e fraco contra eles em cada geração, e quais Pokémon têm a combinação.',
      'Dex geral, Times: equipes da fase final do Mundial de 2023 a 2026, com item, habilidade, golpes e, quando publicados, natureza e EVs; e finais de torneio do Smogon. Dá para filtrar por Pokémon.',
      'Dex geral, megas novas: 42 já têm tipos, stats e habilidade confirmados. Darkrai, Zygarde, Magearna e Zeraora seguem como "provável".',
      'Dex geral: cada Mega e cada Primal tem card na lista e página própria, com a pedra, a habilidade, o que muda nos stats e o dano recebido. Também aparecem na busca e nos filtros. As outras formas, como as regionais, agora também aparecem com sprite na página do Pokémon.',
      'Dex geral, Competitivo: na geração 9, o formato oficial de duplas vem primeiro, e o National Dex fica como segunda opção. Os dados agora são de novembro de 2026, também no montador de equipe.',
      'Dex geral, golpes: a página do golpe mostra também quem já sabia antes de evoluir, como o Basculegion com Last Respects.',
      'Lista de Pokémon: o desenho fica centralizado pelo corpo, sem o rabo ou a asa empurrar para o lado. No alternador do topo, a Dex geral vem primeiro.',
      'Menus: todos abrem com o mesmo desenho, na Dex geral e no save, seguindo o estilo escolhido.',
      'Dex geral: Kleavor, Ursaluna e outros Pokémon ligados a Hisui não travam mais a página ao escolher a geração 8.',
    ],
    en: [
      'Icons: each style has its own set. In Pixel, every icon is pixel art, including the gear, the arrows, the ✕ and the star; in Rounded, every icon is smooth.',
      'Full Dex on desktop: the Dex sections now have their own band in the header, the Pokémon banner runs edge to edge with the name next to the sprite, and tabs, stats and evolution use the full width, with less empty space.',
      'Save Dex on desktop: the sprite, name and types are centered at the top again. The bar that shows up when you scroll now includes the form, as in Beedrill (Mega).',
      'Full Dex: search everything from the magnifying glass at the top of every page. It finds Pokémon, types, moves, abilities, items, natures and the players behind the teams, grouped by subject. The home page search shows the same results.',
      'Full Dex in English: pages, descriptions and filters follow your browser language or the one chosen in Settings. It also works offline, with the Dex saved in each language.',
      'Full Dex, moves and abilities: the description is now the complete Pokémon Showdown text, in Portuguese and English, with the effect in each generation. Long ones continue under "Read more".',
      'Save Dex: outside Quetzal, moves and abilities also use the Pokémon Showdown text, for the generation of the game. In Unbound and SoulGold a note says the hack may have changed the effect. Quetzal keeps its own text.',
      'Change the style, theme or language and tap back: the previous screen now opens with the new choice.',
      'Damage taken: Delta Stream, Desolate Land, Primordial Sea, Dark Aura and Fairy Aura now count. In generations 3 and 4, Lightning Rod and Storm Drain no longer show as an immunity.',
      'The ability card and the move, item and TM rows open when you tap anywhere on them, not just on the name.',
      'Pokémon page: each stat shows its value inside the bar, with tabs for base stats and the range at levels 50 and 100, and damage taken is right below abilities. Same in the Full Dex and in the save Dex.',
      'The save Dex now looks like the Full Dex: large sprite with the previous and next Pokémon at the sides, sections in cards, a single row of filters and lists that grow with "Show more". In both, moves and abilities got the same row of filters.',
      'Your Pokémon now use the same page as the Dex: large sprite, the previous and next Pokémon from the party, box or search at the sides, and stats in bars with IVs and EVs. The PC search got the Dex row of filters.',
      'Team builder, saved teams and What changed now use the same cards and rows as the rest of the save. Tapping a member of the built team opens its page, with the rest of the team at the sides.',
      'Full Dex offline: pages you have already seen open without a connection, and you can save them all on your device, sprites included, in Settings or on the More page.',
      'New logo, at the top of the site and on the app icon.',
      'Tapping a button or link no longer flashes the browser blue: what you tapped just darkens a little.',
      'The Pixel style is now pixel throughout: long text, fields and lists use a pixel font too, and buttons, fields and tabs share the same shape.',
      'Evolution line in large cards, in the color of each Pokémon\'s type, with the level or item between them.',
      'Home screen with the Pokémon of the day, which opens its page in the Full Dex.',
      'Full Dex, Types: pick one or two types to see what is strong and weak against them in each generation, and which Pokémon have the combination.',
      'Full Dex, Teams: top cut teams from the 2023 to 2026 World Championships, with item, ability, moves and, when published, nature and EVs; plus Smogon tournament finals. You can filter by Pokémon.',
      'Full Dex, new Megas: 42 now have confirmed types, stats and ability. Darkrai, Zygarde, Magearna and Zeraora are still marked "probable".',
      'Full Dex: every Mega and Primal has its own card in the list and its own page, with the stone, the ability, the stat changes and the damage taken. They also show up in search and filters. Other forms, such as regional ones, now also show their sprite on the Pokémon page.',
      'Full Dex, Competitive: in generation 9, the official doubles format comes first, with National Dex as the second option. The data is now from November 2026, in the team builder too.',
      'Full Dex, moves: the move page also shows who already knew it before evolving, such as Basculegion with Last Respects.',
      'Pokémon list: sprites are centered on the body, so a tail or wing no longer pushes them aside. In the top switch, the Full Dex comes first.',
      'Menus: they all open with the same look, in the Full Dex and in the save, following the chosen style.',
      'Full Dex: Kleavor, Ursaluna and other Pokémon tied to Hisui no longer break the page when generation 8 is chosen.',
    ],
  },
  {
    date: '2026-12-26',
    pt: [
      'Visual novo: fundo creme, azul no lugar do café e da mostarda, e cartões com a cor do tipo de cada Pokémon. O logo também mudou.',
      'Configurações, na engrenagem do topo: escolha entre os estilos Pixelado e Arredondado, o tema e o idioma.',
      'Dex geral, ainda em protótipo: Pokémon, golpes, habilidades, naturezas e itens da geração 1 à 9, com o que mudou em cada uma. Não precisa de save e, por enquanto, só existe em português.',
      'Tela inicial nova: a busca da Dex geral vem primeiro, e abrir o save fica logo abaixo.',
      'Montar equipe no SoulGold: 80 espécies que existem no jogo (Kingambit, Gholdengo, Great Tusk, Annihilape…) apareciam como "não existe" nas equipes de referência e agora são reconhecidas.',
      'Leitura melhor no celular: letras pequenas maiores, cores dos tipos com mais contraste e filtros rápidos mais altos.',
      'Card da equipe: o nome fica sempre dentro da faixa colorida, também quando o Pokémon está ferido.',
      'Tema claro: não sai mais escuro em celulares com modo escuro forçado no navegador.',
      'Celular: saiu a sobra vazia embaixo da barra de navegação em alguns navegadores.',
      'Pokédex: o botão "brilhante" fica embaixo do retrato, sem cobrir o Pokémon.',
    ],
    en: [
      'New look: cream background, blue instead of coffee and mustard, and cards in the color of each Pokémon\'s type. The logo changed too.',
      'Settings, in the gear at the top: choose between the Pixel and Rounded styles, the theme and the language.',
      'Full Dex, still a prototype: Pokémon, moves, abilities, natures and items from generation 1 to 9, with what changed in each. No save needed; for now it is only in Portuguese.',
      'New home screen: the Full Dex search comes first, and opening a save is right below.',
      'Team builder in SoulGold: 80 species that are in the game (Kingambit, Gholdengo, Great Tusk, Annihilape…) showed as "not in game" in the reference teams and are now recognized.',
      'Easier to read on phones: larger small text, type colors with more contrast and taller quick filters.',
      'Team card: the name always stays inside the colored band, also when the Pokémon is hurt.',
      'Light theme: no longer turns dark on phones whose browser forces dark mode.',
      'Phones: removed the empty gap below the navigation bar in some browsers.',
      'Pokédex: the "shiny" button now sits below the portrait, without covering the Pokémon.',
    ],
  },
  {
    date: '2026-12-25',
    pt: [
      'Cores novas em todo o site, em tons de café, creme e mostarda, no tema claro e no escuro. Mostarda marca o que está ligado ou escolhido.',
      'O logo ficou com as cores novas, também no ícone do app instalado e na imagem da equipe.',
    ],
    en: [
      'New colors across the site, in coffee, cream and mustard tones, in both the light and dark themes. Mustard marks what is on or selected.',
      'The logo now uses the new colors too, including the installed app icon and the team image.',
    ],
  },
  {
    date: '2026-11-06',
    pt: [
      'Pokédex do Quetzal: Koraidon, Miraidon, Maushold, Squawkabilly, Tatsugiri e Dudunsparce estavam faltando na lista e agora aparecem.',
    ],
    en: [
      'Quetzal Pokédex: Koraidon, Miraidon, Maushold, Squawkabilly, Tatsugiri and Dudunsparce were missing from the list and now show up.',
    ],
  },
  {
    date: '2026-11-05',
    pt: [
      'O Buscar agora fica dentro do PC: digite ou toque num filtro e a lista de toda a equipe e de todas as caixas aparece no lugar da caixa; "Ver a caixa" volta.',
    ],
    en: [
      'Search now lives inside the PC: type or tap a filter and the list of the whole party and every box replaces the box; "Back to the box" returns.',
    ],
  },
  {
    date: '2026-11-04',
    pt: [
      'O Buscar voltou para a página do save, logo embaixo do PC (a Dex fica com Pokémon, Golpes, Habilidades e Montar).',
    ],
    en: [
      'Search is back on the save page, right under the PC (the Dex keeps Pokémon, Moves, Abilities and Build).',
    ],
  },
  {
    date: '2026-11-03',
    pt: [
      'Montar equipe e Buscar também viraram abas da Dex (a seção Ferramentas saiu; Exportar fica no fim do PC e as Equipes salvas na Equipe). A Dex não tem mais o botão de voltar: saia pela barra de baixo ou pelo Voltar do celular.',
      'Golpes e Habilidades ficaram como a Pokédex: atalhos embaixo da busca (Seus Pokémon aprendem, Físico, Especial, Status; Seus Pokémon têm/podem ter, Só oculta) e, nos golpes, os tipos numa grade colorida.',
      'Os Pokémon da lista da Pokédex ficam centralizados, e o ícone na barra do detalhe aparece inteiro.',
    ],
    en: [
      'Build team and Search are now Dex tabs too (the Tools section is gone; Export sits at the end of the PC and Saved teams under Team). The Dex no longer has a back button: leave it from the bottom bar or with the phone’s Back button.',
      'Moves and Abilities now work like the Pokédex: shortcuts under the search (Your Pokémon learn, Physical, Special, Status; Your Pokémon have/can have, Hidden only) and, for moves, the types in a colored grid.',
      'Pokémon in the Pokédex list are centered, and the icon in the detail bar shows whole.',
    ],
  },
  {
    date: '2026-11-02',
    pt: [
      'Pokédex, Golpes e Habilidades agora ficam juntos na Dex, uma área própria de tela inteira com uma aba para cada. No celular, ela tem um botão na barra de baixo; no computador, um botão “Dex” no topo. O botão Voltar do celular sai da Dex, e o endereço (#dex) pode ir para os favoritos.',
    ],
    en: [
      'Pokédex, Moves and Abilities now live together in the Dex, a full-screen area with one tab for each. On phones it has a button in the bottom bar; on computers, a “Dex” button at the top. The phone’s Back button leaves the Dex, and its address (#dex) can be bookmarked.',
    ],
  },
  {
    date: '2026-11-01',
    pt: [
      'Pokédex mais prática: atalhos embaixo da busca (Não capturados, Aparece no jogo, Lendários, Megas, Regionais, Ainda evolui) e os tipos numa grade colorida em “Filtros” (toque em até dois). Os ícones da lista ficaram maiores.',
      'No detalhe da espécie, cada stat mostra a faixa no Nv. 100 ou 50 (do menor ao maior possível) e se é alto entre as espécies do jogo; o retrato tem um botão para ver o brilhante; a aba Golpes virou uma tabela (nível, golpe, tipo, categoria, poder) e tocar num golpe abre o detalhe dele.',
      'No celular, arraste o detalhe para o lado para ir à próxima espécie. No computador, o detalhe abre ao lado da lista, sem cobrir a página.',
    ],
    en: [
      'A handier Pokédex: shortcuts under the search (Not caught, Found in the game, Legendaries, Megas, Regional, Still evolves) and the types in a color grid under “Filters” (tap up to two). The list icons are bigger.',
      'In a species’ details, each stat shows its range at Lv. 100 or 50 (lowest to highest possible) and how high it ranks among the game’s species; the portrait has a button to see the shiny; the Moves tab is now a table (level, move, type, category, power) and tapping a move opens its details.',
      'On phones, swipe the details sideways to go to the next species. On computers, the details open next to the list instead of covering the page.',
    ],
  },
  {
    date: '2026-10-31',
    pt: [
      'Golpes e Habilidades com o visual da Pokédex: os filtros ficam atrás do botão “Filtros” (os ligados aparecem como etiquetas com ✕), a lista ficou mais compacta e a categoria do golpe ganhou uma etiqueta própria (físico, especial, status).',
      'No detalhe de um golpe ou de uma habilidade, o topo mostra tipo, categoria, poder, precisão, PP e a descrição, e o resto fica em abas: “No seu save” (separado entre quem já sabe, quem aprende agora e quem precisa de treino) e “Quem aprende”/“Quem tem”, com as espécies em blocos menores, nome e nível lado a lado.',
    ],
    en: [
      'Moves and Abilities now look like the Pokédex: filters sit behind the “Filters” button (the active ones show as chips with ✕), the list is more compact and the move category has its own tag (physical, special, status).',
      'A move or ability’s details show type, category, power, accuracy, PP and the description at the top, and the rest in tabs: “In your save” (split into who already knows it, who can learn it now and who needs training) and “Who learns it”/“Who has it”, with smaller species tiles showing name and level side by side.',
    ],
  },
  {
    date: '2026-10-30',
    pt: [
      'Descrições de golpes e habilidades em português (na interface em português), com o texto da tradução do Pokémon Quetzal. Os nomes continuam em inglês, como no jogo. Fora do Quetzal, a descrição avisa que é o texto dele e, nos jogos oficiais, mostra também o texto da época.',
      'Nova ferramenta “Habilidades”: todas as habilidades das espécies do jogo, com a descrição, busca pelo nome ou pelo efeito (ex.: “chuva”) e quantos Pokémon do seu save têm cada uma. O detalhe mostra quem do save tem, quem pode ter (e se é com Ability Capsule ou Ability Patch) e todas as espécies que a têm, comum ou oculta.',
    ],
    en: [
      'Move and ability descriptions in Portuguese (with the Portuguese interface), from the Pokémon Quetzal translation. Names stay in English, as in the game. Outside Quetzal, the description says where the text comes from and, in the official games, also shows the text from that generation.',
      'The new “Abilities” tool lists every ability of the game’s species, with its description, search by name or effect (e.g. “rain”) and how many Pokémon in your save have each one. The detail shows who in the save has it, who can have it (and whether with an Ability Capsule or Ability Patch) and every species that has it, regular or hidden.',
    ],
  },
  {
    date: '2026-10-29',
    pt: [
      'Nova ferramenta “Golpes”: todos os golpes do jogo do save, com tipo, categoria, poder, precisão e PP, e filtros por nome, tipo, categoria e pelos golpes que os seus Pokémon sabem ou aprendem.',
      'O detalhe de um golpe traz a descrição, quem do seu save já sabe ou pode aprender (e como: por nível, tutor, TM ou ovo) e todas as espécies que aprendem; tocar numa delas abre a Pokédex.',
      'Montar equipe (Quetzal e SoulGold): o card de cada membro mostra a natureza e os EVs mais usados no competitivo para os golpes dele, diz se o seu Pokémon já está assim (ou qual Mint dar) e avisa IVs abaixo de 31 nos stats que importam. O Copiar (Showdown) leva a natureza e os EVs.',
      'Pokédex: a aba Competitivo mostra também as naturezas e os spreads de EVs mais usados.',
    ],
    en: [
      'New “Moves” tool: every move in the save’s game, with type, category, power, accuracy and PP, and filters by name, type, category and the moves your Pokémon know or can learn.',
      'A move’s details show its description, who in your save already knows it or can learn it (and how: level, tutor, TM or egg) and every species that learns it; tapping one opens the Pokédex.',
      'Team builder (Quetzal and SoulGold): each member’s card shows the competitive nature and EVs for its moves, says whether your Pokémon already matches (or which Mint to give) and flags IVs below 31 in the stats that matter. Copy (Showdown) includes the nature and EVs.',
      'Pokédex: the Competitive tab also shows the most used natures and EV spreads.',
    ],
  },
  {
    date: '2026-10-28',
    pt: [
      'Pokédex com visual novo: o detalhe da espécie fica em abas (Resumo, Onde encontrar, Golpes, Competitivo), com capturado, geração, gênero e o total dos stats em chips no topo e a posição na lista (6/1274) entre as setas.',
      'A linha evolutiva cabe no celular; as que se dividem em muitas (Eevee, Applin) ficam numa grade embaixo da forma inicial.',
      'As explicações longas ficam no botão “i” ao lado do título; os filtros ligados aparecem como etiquetas com ✕ acima da lista, e as formas ficam recuadas embaixo da espécie.',
      'No computador, o detalhe usa duas colunas e o mapa do Onde encontrar fica ao lado da lista de lugares. Ao comparar, o aviso fica preso embaixo da tela e o dano recebido mostra primeiro o que muda.',
    ],
    en: [
      'Refreshed Pokédex: species details are split into tabs (Summary, Where to find, Moves, Competitive), with caught, generation, gender and the base stat total as chips at the top and the position in the list (6/1274) between the arrows.',
      'The evolution line fits on phones; lines with many branches (Eevee, Applin) show as a grid under the first stage.',
      'Long explanations sit behind the “i” button next to the title; active filters show as tags with ✕ above the list, and forms are indented under their species.',
      'On a computer, the details use two columns and the Where to find map sits beside the list of places. When comparing, the notice stays pinned at the bottom and damage taken shows what differs first.',
    ],
  },
  {
    date: '2026-10-27',
    pt: [
      'Pokédex: os filtros ficam atrás do botão “Filtros” (no celular, a lista aparece logo embaixo da busca), com o número de filtros ligados no botão.',
      'Quetzal: filtro “Onde conseguir” na Pokédex: só as espécies que aparecem no jogo (natureza e encontros únicos lidos da ROM), as que evoluem delas, ou as que não aparecem. Presentes, ovos e trocas não entram.',
      'Detalhe da espécie: botões ‹ › (e as setas do teclado) para passar pela lista filtrada; tocar num estágio da linha evolutiva abre o detalhe dele; o dano recebido pode contar a habilidade (Levitate, Thick Fat, Filter…); e a nova seção “Uso no competitivo”, com os golpes, itens e habilidades mais usados e os parceiros mais comuns (estatísticas do Smogon; tocar num parceiro abre o detalhe dele).',
      'Comparar duas espécies: “VS” no detalhe e depois outra espécie da lista mostra as duas lado a lado (stats base, habilidades e dano recebido por tipo).',
      'O detalhe de um Pokémon do save conta a habilidade dele no dano recebido (um Bronzong com Levitate aparece imune a Ground).',
    ],
    en: [
      'Pokédex: the filters sit behind the “Filters” button (on phones, the list shows right below the search), with the number of active filters on the button.',
      'Quetzal: “Where to get it” filter in the Pokédex: only the species that appear in the game (wild and one-time encounters read from the ROM), the ones that evolve from them, or the ones that don’t appear. Gifts, eggs and trades aren’t included.',
      'Species details: ‹ › buttons (and the arrow keys) to go through the filtered list; tapping an evolution stage opens its details; damage taken can count the ability (Levitate, Thick Fat, Filter…); and the new “Competitive usage” section, with the most used moves, items and abilities and the most common partners (Smogon stats; tapping a partner opens its details).',
      'Compare two species: “VS” in the details and then another species from the list shows both side by side (base stats, abilities and damage taken by type).',
      'A saved Pokémon’s details count its ability in damage taken (a Bronzong with Levitate shows as immune to Ground).',
    ],
  },
  {
    date: '2026-10-26',
    pt: [
      'Abrir o save atualizado com um toque: no Chrome (Android ou computador), o .sav escolhido fica lembrado e, depois de jogar, o botão “Atualizar” lê o arquivo de novo, sem procurar a pasta do emulador. No computador, com o app instalado, a versão nova abre sozinha.',
      'Os ícones dos Pokémon voltaram: o repositório de imagens que o app usa apagou os ícones pequenos, e várias formas (megas, Rotom, Darmanitan de Galar…) apareciam com a silhueta. Arceus e Silvally também ganharam a imagem de cada tipo.',
    ],
    en: [
      'Open the updated save with one tap: in Chrome (Android or computer), the .sav you pick is remembered and, after playing, the “Refresh” button reads the file again without browsing to the emulator folder. On a computer, with the app installed, the new version opens by itself.',
      'Pokémon icons are back: the image repository the app uses deleted its small icons, and several forms (Megas, Rotom, Galarian Darmanitan…) showed the silhouette. Arceus and Silvally also get the picture of each type.',
    ],
  },
  {
    date: '2026-10-25',
    pt: [
      'Quetzal: “Pokédex: o que falta” ganhou a aba “Onde capturar”: o que ainda falta na sua Pokédex, lugar por lugar, no mapa da região (os lugares com mais espécies primeiro). Cada espécie mostra o jeito (grama, surf, vara, Rock Smash, DexNav, encontro único), o nível e a chance; quem não aparece na natureza entra pela pré-evolução (“capture Pikachu e evolua”). Tudo lido da ROM.',
    ],
    en: [
      'Quetzal: “Pokédex: what’s missing” has a new “Where to catch” tab: what your Pokédex still lacks, place by place, on the region map (places with the most species first). Each species shows the method (grass, surfing, rods, Rock Smash, DexNav, one-time encounter), level and chance; species that don’t appear in the wild come through their pre-evolution (“catch Pikachu and evolve it”). All read from the ROM.',
    ],
  },
  {
    date: '2026-10-24',
    pt: [
      'Nova janela Pokédex (em Ferramentas): todas as espécies do jogo do save, com busca por nome ou habilidade, por golpe (“quem aprende Surf”), por tipo e por capturados. Cada espécie mostra stats base, habilidades, dano recebido, linha evolutiva, golpes por nível, tutor/TM e ovo, e os Pokémon dela que você tem.',
      'Pokédex: o que falta: tocar numa espécie abre os dados dela.',
      'Quetzal: cada espécie da Pokédex mostra onde encontrar, no mapa da região como o jogo desenha (Hoenn, Johto, Kanto e Ilhas Sete), com o jeito (grama, surf, vara, Rock Smash, DexNav), os níveis e a chance. Quem não aparece na natureza mostra a pré-evolução para capturar.',
      'Ajustes visuais: nomes longos na linha evolutiva não ficam mais cortados no celular (a linha começa no Pokémon aberto), o nome aparece na barra de cima do detalhe da espécie ao rolar, e listas e botões da abertura e da Pokédex ficaram alinhados.',
      'Novo layout: Montar equipe, Pokédex e Buscar viram cartões em Ferramentas (tocar abre e fecha a janela); o resultado do montador fica em abas (Equipe, Trocas, Estratégia, Original); no computador, o detalhe do Pokémon e da espécie abre em duas colunas; a lista da Pokédex mostra os tipos, o total de stats base e quem você já capturou; a abertura ficou mais curta, com o save de exemplo ao lado do botão de abrir.',
      'Pokédex com mais filtros (em “Mais filtros”): segundo tipo (ou só um tipo), tipo que resiste, geração, se ainda evolui, lendários/megas/formas regionais e stat base mínimo (ex.: Spe 100 ou mais); ordem por qualquer stat; vários golpes de uma vez (“Surf, Ice Beam”). O detalhe da espécie mostra a geração, a proporção de gênero e se é lendário, mega ou forma regional.',
      'Tocar no nome de uma habilidade ou de um golpe mostra a descrição, no detalhe do Pokémon (equipe, PC, busca), na Pokédex e nos cards do montador. Nos jogos oficiais, o texto é o da época (Emerald, Platinum, Black 2/White 2).',
      'Quetzal: lendários e outros encontros únicos (Mewtwo, Lugia, Ho-Oh, Kyogre, Regis…) aparecem em “Onde encontrar”, com o lugar e o nível lidos da ROM, e o detalhe diz se a Pokédex do save já marca a espécie como capturada.',
      'Quetzal: “Onde encontrar” mostra como fazer cada lendário aparecer, tudo lido da ROM do jogo. Em Johto, insígnias, Liga, item e as regras de equipe dos 106 encontros (como Wailord no 1º lugar e Relicanth no 6º para os Regis); em Hoenn e Kanto, as regras das funções que conferem cada encontro (Articuno muda de região para região: 5 ou 6 Pokémon do tipo Ice em Hoenn). O que o app ainda não leu inteiro (marcas da história, alguns encontros de roteiro) aparece como “em parte”. Nada disso foi conferido no jogo ainda.',
      'Ajustes visuais: no celular, os botões da equipe, das equipes salvas e o “Comparar com outra versão” ficam numa linha só; no computador, os membros de uma equipe salva ficam numa fileira; a legenda do quadradinho do PC só aparece quando algum Pokémon tem a marca.',
      'Análise da equipe mais compacta: as fraquezas viram uma grade de tipos (tocar num tipo mostra quem é fraco, resiste ou é imune) e a cobertura mostra os tipos dos golpes da equipe e os 18 tipos, com os que nenhum golpe acerta em cheio apagados; o cartão Montar equipe só fica verde quando a janela está aberta, como os outros. “O que mudou” fica em abas (novos, evoluíram, subiram de nível…) e os membros das equipes salvas aparecem em blocos, com o nível e o lugar embaixo.',
    ],
    en: [
      'New Pokédex window (in Tools): every species in the save’s game, searchable by name or ability, by move (“who learns Surf”), by type and by caught status. Each species shows base stats, abilities, damage taken, evolution line, level-up, tutor/TM and egg moves, and the ones you own.',
      'Pokédex: what’s missing: tapping a species opens its data.',
      'Quetzal: each Pokédex species shows where to find it, on the region map as the game draws it (Hoenn, Johto, Kanto and the Sevii Islands), with the method (grass, surfing, rods, Rock Smash, DexNav), levels and chance. Species that don’t appear in the wild show the pre-evolution to catch.',
      'Visual fixes: long names in the evolution line are no longer cut off on phones (the line starts at the open Pokémon), the name shows in the species detail’s top bar when scrolling, and the start screen and Pokédex lists and buttons are aligned.',
      'New layout: Build team, Pokédex and Search are now cards under Tools (tap to open or close each window); the team builder result is split into tabs (Team, Swaps, Strategy, Original); on computers, the Pokémon and species detail opens in two columns; the Pokédex list shows types, base stat total and which ones you caught; the start screen is shorter, with the sample save next to the open button.',
      'Pokédex with more filters (under “More filters”): second type (or single type), a type it resists, generation, whether it can still evolve, legendaries/Megas/regional forms and minimum base stat (e.g. Spe 100 or more); sort by any stat; several moves at once (“Surf, Ice Beam”). The species detail shows its generation, gender ratio and whether it is legendary, a Mega or a regional form.',
      'Tapping an ability or move name shows its description, in the Pokémon detail (party, PC, search), in the Pokédex and on the team builder cards. In the official games the text is the one from that generation (Emerald, Platinum, Black 2/White 2).',
      'Quetzal: legendaries and other one-time encounters (Mewtwo, Lugia, Ho-Oh, Kyogre, Regis…) show up in “Where to find”, with the place and level read from the ROM, and the detail says whether the save’s Pokédex already marks the species as caught.',
      'Quetzal: “Where to find” shows how to make each legendary appear, all read from the game ROM. In Johto, badges, League, item and the party rules of the 106 encounters (such as Wailord in slot 1 and Relicanth in slot 6 for the Regis); in Hoenn and Kanto, the rules of the functions that check each encounter (Articuno changes from region to region: 5 or 6 Ice-type Pokémon in Hoenn). What the app hasn’t fully read yet (story flags, some scripted encounters) shows as “partly”. None of this has been checked in the game yet.',
      'Visual fixes: on phones, the party and saved-team buttons and “Compare with another version” fit on one line; on computers, the members of a saved team fit in one row; the PC square legend only shows when some Pokémon has the mark.',
      'More compact party analysis: weaknesses are now a grid of types (tap a type to see who is weak, resists or is immune) and coverage shows the party’s move types and all 18 types, with the ones no move hits super effectively greyed out; the Build team card only turns green when its window is open, like the others. “What changed” is split into tabs (new, evolved, leveled up…) and saved-team members show as tiles, with level and place below.',
    ],
  },
  {
    date: '2026-10-23',
    pt: [
      'App instalado no Android: a tela de abertura agora é toda azul-escura, com o logo no meio. Antes aparecia o ícone como um quadrado escuro sobre o fundo claro.',
    ],
    en: [
      'Installed app on Android: the launch screen is now all dark blue, with the logo in the middle. Before, the icon showed as a dark square on the light background.',
    ],
  },
  {
    date: '2026-10-22',
    pt: [
      'SoulGold: o app agora lê da ROM do jogo os golpes que cada Pokémon aprende por TM/HM, por tutor e por ovo. O detalhe do Pokémon ganhou as listas “Golpes por TM/HM” (com o número do TM), “Golpes por tutor” e “Golpes de ovo”.',
      'Montar equipe no SoulGold: o app passa a escolher os 4 golpes, o item e a habilidade de cada Pokémon, como no Quetzal, em vez de ficar com os golpes do save (Growl, Tackle…). Cada golpe mostra de onde vem (“TM13”, “tutor”, “nível” ou o nível em que aprende), e os próximos passos dizem qual TM ou tutor conseguir. Como no SoulGold é preciso conseguir o TM ou achar o tutor, esses golpes pesam mais no preparo que os do menu do Quetzal.',
    ],
    en: [
      'SoulGold: the app now reads from the game’s ROM the moves each Pokémon learns by TM/HM, from tutors and by breeding. The Pokémon detail has new “TM/HM moves” (with the TM number), “Tutor moves” and “Egg moves” lists.',
      'Build team in SoulGold: the app now picks the 4 moves, the item and the ability of each Pokémon, as in Quetzal, instead of keeping the save’s moves (Growl, Tackle…). Each move shows where it comes from (“TM13”, “tutor”, “level” or the level it is learned at), and the next steps say which TM or tutor to get. Since in SoulGold you must get the TM or find the tutor, these moves weigh more in the preparation than the ones from the Quetzal menu.',
    ],
  },
  {
    date: '2026-10-21',
    pt: [
      'Montar equipe no SoulGold: agora também parte das equipes do competitivo (exemplos e finais de torneio do Smogon da Gen 9, a mesma geração do SoulGold) e as adapta aos seus Pokémon. Quem não existe na Pokédex de Johto do jogo aparece como “não existe”. Cada jogo só recebe equipes da geração dele: os oficiais e o Unbound continuam com a montagem livre até as equipes da geração deles entrarem.',
      'Equipes salvas e “O que mudou”: um Pokémon só conta como “evoluiu” para uma espécie que é evolução dele de verdade. Um Golisopod que trocou de natureza aparecia como um Goodra de Hisui que “evoluiu de Golisopod” (os dois tinham IVs todos 31, a mesma natureza, bola e gênero); agora o Golisopod é achado onde está.',
      'Detalhe do Pokémon: saíram os avisos do PC sobre nível e stats calculados.',
      'Montar equipe: saiu o “Comentar com IA”. A equipe, as trocas e a estratégia já vêm das contas do app, conferidas; a IA continua opcional em “Com IA”, para analisar a sua equipe ou montar uma.',
    ],
    en: [
      'Build team in SoulGold: it now also starts from competitive teams (Smogon Gen 9 samples and tournament finals, the same generation as SoulGold) and adapts them to your Pokémon. Species missing from the game’s Johto Pokédex show as “does not exist”. Each game only gets teams from its own generation: the official games and Unbound keep the free build until teams from their generation are added.',
      'Saved teams and “What changed”: a Pokémon only counts as “evolved” into a species that really is its evolution. A Golisopod that changed nature showed up as a Hisuian Goodra “evolved from Golisopod” (both had all IVs at 31, the same nature, ball and gender); now the Golisopod is found where it is.',
      'Pokémon detail: the PC notes about calculated level and stats are gone.',
      'Build team: “Comment with AI” is gone. The team, the swaps and the strategy already come from the app’s own checked math; the AI is still optional under “With AI”, to rate your party or build one.',
    ],
  },
  {
    date: '2026-10-20',
    pt: [
      'Montar equipe: as equipes com mais Pokémon seus vêm primeiro (uma com 5 dos 6 aparece antes de uma com 2), e a janela “Trocar equipe” separa a lista em grupos (“Você tem 5 dos 6”). A nota saiu da tela: ela vem das contas do próprio app, então só serve para ordenar.',
      'Visual: no computador, Buscar e Montar equipe abertas usam a largura toda (a equipe aparece em 6 blocos numa fileira e os resultados da busca em colunas); a tela inicial fica centralizada; no celular, os botões do Exportar e a paginação da busca não saem mais da janela, e sumiu um espaço vazio antes do Exportar.',
    ],
    en: [
      'Build team: teams with more of your Pokémon come first (one with 5 of the 6 shows up before one with 2), and the “Change team” window splits the list into groups (“You have 5 of the 6”). The score left the screen: it comes from the app’s own math, so it only orders the list.',
      'Look: on computers, open Search and Build team use the full width (the team shows as 6 blocks in a row and search results in columns); the start screen is centered; on phones, the Export buttons and the search pages no longer spill out of the window, and an empty gap before Export is gone.',
    ],
  },
  {
    date: '2026-10-19',
    pt: [
      'Montar equipe: a equipe escolhida fica numa barra, e o botão “Trocar equipe” abre uma janela com todas as equipes compatíveis (filtro por finais de torneio ou de exemplo, e a ordem explicada); quem ainda não foi montada é adaptada na hora. O X dos cards fica dentro do bloco colorido, a legenda dos golpes saiu (cada golpe já diz “tutor” ou “nível”) e a opção “Sem lendários e míticos” também. E uma correção: duas equipes com climas automáticos diferentes (Sand Stream e Snow Warning, por exemplo) não são mais montadas juntas, porque um clima apaga o outro (a Aurora Veil da Ninetales de Alola falhava com o Tyranitar).',
    ],
    en: [
      'Build team: the chosen team sits in a bar, and the “Change team” button opens a window with every compatible team (filter by tournament finals or samples, with the order explained); teams not built yet are adapted on the spot. The cards’ X sits inside the colored block, the move legend is gone (each move already says “tutor” or “level”) and so is the “No legendaries or mythicals” option. And a fix: two different automatic weathers (Sand Stream and Snow Warning, for example) are no longer put on the same team, since one erases the other (Alolan Ninetales’ Aurora Veil failed alongside Tyranitar).',
    ],
  },
  {
    date: '2026-10-18',
    pt: [
      'Montar equipe mais simples no celular: as equipes aparecem numa lista, uma por linha, e cada equipe mostra primeiro a original e depois a sua adaptada, com os Pokémon em blocos como na seção Equipe. Toque num Pokémon da original para ver se você tem, o que ele faz na equipe e o que o formato costuma usar com ele; toque num da sua equipe para ver golpes, item e o que ensinar. Embaixo ficam as trocas e a estratégia. Saíram o campo de pedido, os próximos passos, as contas e as interações.',
    ],
    en: [
      'Build team is simpler on phones: teams show up in a list, one per row, and each team shows the original first and then your adapted one, with the Pokémon in blocks like the Team section. Tap a Pokémon from the original to see whether you have it, what it does in the team and what the format usually runs on it; tap one from your team to see moves, item and what to teach. Swaps and the strategy come below. The request field, next steps, team math and interactions are gone.',
    ],
  },
  {
    date: '2026-10-17',
    pt: [
      'Montar equipe: agora entram também equipes de finais de torneio do Smogon (campeãs e finalistas), com o replay da final como prova. A aba diz “Campeã” ou “Finalista”, e a “Equipe original” traz o torneio, o placar da final e os links do replay e do tópico. Como o replay só mostra o que apareceu na partida, os papéis de cada Pokémon são os que ele mostrou na final.',
    ],
    en: [
      'Build team: Smogon tournament final teams (champions and finalists) now join too, with the replay of the final as proof. The tab says “Champion” or “Finalist”, and “Original team” shows the tournament, the final’s score and links to the replay and the thread. Since a replay only shows what came up in the game, each Pokémon’s roles are the ones it showed in the final.',
    ],
  },
  {
    date: '2026-10-16',
    pt: [
      'Montar equipe: a janela ficou mais simples. Saíram as opções que não fazem mais sentido com as equipes de referência (Preparo, Sem restrição de item, Ameaças do jogo) e o botão “Montar do zero”. A megapedra agora sempre conta (o app só diz qual pedra dar), e a montagem do zero só aparece quando nenhuma equipe de referência combina com o seu save, com o aviso. Também: Pokémon com Air Lock ou Cloud Nine (Rayquaza, Golduck…) não entram mais em equipes de clima, porque anulam o clima da própria equipe.',
    ],
    en: [
      'Build team: the window is simpler. The options that no longer make sense with reference teams (Preparation, No item restriction, Game threats) and the “Build from scratch” button are gone. Mega Stones now always count (the app just says which stone to give), and building from scratch only shows up when no reference team fits your save, with a notice. Also: Pokémon with Air Lock or Cloud Nine (Rayquaza, Golduck…) no longer join weather teams, since they cancel their own team’s weather.',
    ],
  },
  {
    date: '2026-10-15',
    pt: [
      'Montar equipe (Quetzal), equipes de referência: os Pokémon que ficam da equipe original agora mantêm o papel que tinham nela quando conseguem (Corviknight volta a tirar hazards com Defog, o pivô volta a ter U-turn), se a equipe inteira rende mais assim. Nos saves de teste, os Pokémon mantidos passaram a cumprir 86% dos papéis da original (antes, 68%). A tela diz o papel que cada um manteve e com que golpe, ou por que perdeu: a equipe rende mais sem ele ou ele não aprende o golpe no jogo.',
    ],
    en: [
      'Build team (Quetzal), reference teams: the Pokémon kept from the original team now keep the role they had there when they can (Corviknight clears hazards with Defog again, the pivot gets U-turn back), if the whole team scores higher that way. In the test saves, kept Pokémon now fill 86% of their original roles (68% before). The screen says which role each one kept and with which move, or why it lost it: the team scores higher without it, or it cannot learn the move in the game.',
    ],
  },
  {
    date: '2026-10-14',
    pt: [
      'Montar equipe (Quetzal): agora o ponto de partida são equipes de verdade do competitivo. O app compara 64 equipes de exemplo do Smogon (Gen 9: National Dex, Ubers, OU, UU, RU, NU e PU, reunidas pelo projeto pkmn/smogon) com o seu save, mantém os Pokémon que você tem e troca os que faltam por Pokémon seus, escolhidos juntos pela equipe inteira e tentando preservar o plano, as estratégias e os papéis da original. Cada equipe mostra a original (com o link do tópico do Smogon e o que foi conferido), a sua versão adaptada (quem ficou, quem entrou no lugar de quem e o que se perdeu) e o que falta para reproduzir a original. Equipes de exemplo não são campeãs de torneio, e a tela diz isso. Se nenhuma equipe combina com o seu save, o app avisa; a montagem do zero continua no botão “Montar do zero”.',
    ],
    en: [
      'Build team (Quetzal): the starting point is now real competitive teams. The app compares 64 Smogon sample teams (Gen 9: National Dex, Ubers, OU, UU, RU, NU and PU, collected by the pkmn/smogon project) with your save, keeps the Pokémon you have and replaces the missing ones with your own, chosen together for the whole team while trying to preserve the original plan, strategies and roles. Each team shows the original (with the link to the Smogon thread and what was checked), your adapted version (who stayed, who replaced whom and what was lost) and what is missing to rebuild the original. Sample teams are not tournament winners, and the screen says so. If no team fits your save, the app tells you; building from scratch is still available with “Build from scratch”.',
    ],
  },
  {
    date: '2026-10-13',
    pt: [
      'Comentar com IA (Quetzal): a IA agora propõe até 3 estratégias para a equipe, as conhecidas do competitivo e ideias novas, explicando como executar e o que cada Pokémon precisa ter. O app confere cada golpe, item e habilidade antes de mostrar: marca o que é conhecido e conferido, o que é ideia nova (ainda não comprovada) e o que a IA errou, como um golpe que o Pokémon não aprende.',
      'Montar equipe (Quetzal): as estratégias conhecidas do competitivo (pivôs, hazards com quem os tira, telas para quem sobe os stats, Belly Drum com prioridade, núcleos Fire/Water/Grass e Dragon/Steel/Fairy…) e as combinações de habilidade, item e golpes (Toxic Orb + Poison Heal, Flame Orb + Guts…) agora contam na nota. Só a estratégia completa conta, e a montagem também parte de quem executa cada uma e procura no seu PC quem falta. No save do autor, a chuva passou a Pelipper, Basculegion e Rillaboom com pivôs.',
    ],
    en: [
      'Comment with AI (Quetzal): the AI now proposes up to 3 strategies for the team, known competitive ones and new ideas, explaining how to execute them and what each Pokémon needs. The app checks every move, item and ability before showing them: it marks what is known and checked, what is a new idea (not proven yet) and what the AI got wrong, such as a move the Pokémon does not learn.',
      'Build team (Quetzal): known competitive strategies (pivots, hazards with removal, screens for setup sweepers, Belly Drum with priority, Fire/Water/Grass and Dragon/Steel/Fairy cores…) and ability, item and move combinations (Toxic Orb + Poison Heal, Flame Orb + Guts…) now count in the score. Only complete strategies count, and the builder also starts from whoever runs each one and looks in your PC for whoever is missing. On the author’s save, the rain team became Pelipper, Basculegion and Rillaboom with pivots.',
    ],
  },
  {
    date: '2026-10-12',
    pt: [
      'Montar equipe (Quetzal): novo painel “Estratégias da equipe”. Explica como jogar o plano (chuva, sol, Trick Room, Hiperofensiva…) e o que o quebra, e mostra as estratégias conhecidas do competitivo que a equipe executa com os golpes e itens sugeridos: pivôs com U-turn e Volt Switch, hazards com quem os tira, telas para quem sobe os stats, Belly Drum com prioridade, núcleos Fire/Water/Grass e Dragon/Steel/Fairy e outras. Quando falta pouco, diz o que ensinar ou que item dar.',
      'Montar equipe (Quetzal): o app reconhece combinações de habilidade, item e golpes, como Toxic Orb + Poison Heal, Flame Orb + Guts, Life Orb + Magic Guard e Focus Sash + Reversal. O card mostra a combinação e a parte “Interações” explica o que acontece na batalha. O item sugerido também precisa funcionar com os golpes e a habilidade: nada de Electric Seed sem Electric Terrain ou Flame Orb num Pokémon de Fire.',
      'Montar equipe (Quetzal): cada Pokémon agora vem com o item e a habilidade que o competitivo (Smogon) mais usa. A habilidade entra nas contas da equipe (Ninetales de Alola com Snow Warning abre um time de neve) e a tela diz para trocar com Ability Capsule ou Ability Patch; o item aparece no card (“dar” quando ele ainda não segura) e nos próximos passos, combinando com os golpes (nada de Choice Band num set com Swords Dance). Quem põe o clima do plano leva a pedra do clima. O Copiar (Showdown) já sai com item e habilidade.',
      'Montar equipe (Quetzal): o app agora escolhe os 4 golpes de cada Pokémon da equipe, entre os que ele já sabe, os que aprende por nível e os do tutor. No Quetzal, o menu do Pokémon (NOVO MOV.) ensina na hora e de graça qualquer golpe do tutor e os por nível até o nível atual, então o app monta o moveset pelo competitivo: os golpes que os sets do Smogon daquela espécie mais usam (se ela aprende no jogo), completados por contas (golpes do próprio tipo, cobertura, setup, recuperação, hazards, pivô) para quem não tem dados. Cada card mostra os 4 golpes (com a marca “tutor”, “nível” ou o nível em que aprende), os próximos passos dizem o que ensinar, e o “Copiar (Showdown)” e o “Comentar com IA” levam esse moveset. Em batalhas simuladas, as equipes com o moveset venceram as de antes do mesmo plano em 84% dos jogos.',
      'Montar equipe (Quetzal): o moveset muda com o plano. Na chuva, Thunder e Hurricane (que não erram) e Weather Ball de Water; no sol, Solar Beam sem carregar; na neve, Blizzard e Aurora Veil (que só funciona lá); nos terrenos, Rising Voltage, Expanding Force e Grassy Glide; no Trick Room, nada de subir a velocidade; na Hiperofensiva, mais setup e hazards. E a equipe é montada já contando com isso.',
    ],
    en: [
      'Build team (Quetzal): new “Team strategies” panel. It explains how to play the plan (rain, sun, Trick Room, Hyper Offense…) and what breaks it, and shows the known competitive strategies the team runs with the suggested moves and items: U-turn and Volt Switch pivots, hazards with removal, screens for setup sweepers, Belly Drum with priority, Fire/Water/Grass and Dragon/Steel/Fairy cores and more. When little is missing, it says what to teach or which item to give.',
      'Build team (Quetzal): the app recognizes ability, item and move combinations, such as Toxic Orb + Poison Heal, Flame Orb + Guts, Life Orb + Magic Guard and Focus Sash + Reversal. The card shows the combination and the “Interactions” section explains what happens in battle. The suggested item also has to work with the moves and ability: no Electric Seed without Electric Terrain, no Flame Orb on a Fire Pokémon.',
      'Build team (Quetzal): each Pokémon now comes with the item and ability competitive play (Smogon) uses most. The ability counts in the team’s calculations (Alolan Ninetales with Snow Warning opens a snow team) and the screen says to change it with an Ability Capsule or Ability Patch; the item shows on the card (“give” when it is not holding it yet) and in the next steps, matching the moves (no Choice Band on a Swords Dance set). Whoever sets the plan’s weather gets the weather rock. Copy (Showdown) already includes item and ability.',
      'Build team (Quetzal): the app now picks the 4 moves of each team member, from the ones it already knows, the ones it learns by level and the tutor ones. In Quetzal, the Pokémon menu (NEW MOVE) teaches any tutor move and the level moves up to the current level right away and for free, so the app builds the moveset from competitive play: the moves Smogon sets of that species use most (if it learns them in the game), filled in by calculations (same-type moves, coverage, setup, recovery, hazards, pivoting) for those without data. Each card shows the 4 moves (marked “tutor”, “level” or the level it learns them at), the next steps say what to teach, and “Copy (Showdown)” and “Comment with AI” take that moveset along. In simulated battles, teams with the moveset beat the previous ones of the same plan in 84% of the games.',
      'Build team (Quetzal): the moveset changes with the plan. In rain, Thunder and Hurricane (which never miss) and Water Weather Ball; in sun, Solar Beam without charging; in snow, Blizzard and Aurora Veil (which only works there); on terrains, Rising Voltage, Expanding Force and Grassy Glide; in Trick Room, no speed boosts; in Hyper Offense, more setup and hazards. And the team is built already counting on it.',
    ],
  },
  {
    date: '2026-10-11',
    pt: [
      'Detalhe do Pokémon (Quetzal): duas listas novas, tiradas da ROM do jogo. “Golpes por tutor” mostra tudo o que o menu NOVO MOV. → TUTOR do jogo ensina (qualquer golpe, a qualquer momento), e “Golpes de ovo”, os que passam no cruzamento.',
      'Montar equipe: nos PCs muito grandes (mais de 500 Pokémon), a busca olha o dobro de candidatos. Pokémon fortes que perdiam a vaga para os lendários agora entram, e as equipes que mudaram venceram as de antes do mesmo plano em batalhas simuladas (simulador do Pokémon Showdown). Nos PCs menores nada muda.',
      'Montar equipe: novo plano “Hiperofensiva”, o mais usado no competitivo de singles. Um Pokémon abre o caminho com hazards (Stealth Rock, Spikes…) ou telas (Reflect, Light Screen, Aurora Veil) e 3 ou mais atacantes fortes sobem os stats (Swords Dance, Dragon Dance, Nasty Plot…) e varrem. Aparece quando o save tem quem faça isso (também ensinando golpes que eles aprendem por nível), e a tela diz o que ensinar.',
      'Montar equipe mais objetiva: cada Pokémon mostra a função e até 3 motivos curtos (ex.: “Drizzle · pivô, recuperação”), os pontos fortes e fracos ficam nos 3 mais importantes, os próximos passos vêm logo depois, o ideal do competitivo e as ameaças cabem numa linha por item, e as contas detalhadas ficam recolhidas em “Contas da equipe”. A nota mostra só as partes que não são zero.',
      'Montar equipe: novo painel “Ideal do competitivo × o que você tem”. Para cada equipe, o app procura quem o competitivo usaria com ela e você não tem (Barraskewda com o seu Pelipper, por exemplo), diz em qual vaga ele entraria e quanto a nota subiria, e mostra o mais parecido que você já tem no save, com a nota que a equipe fica com ele. Lendários e míticos ficam de fora, e o painel avisa que é uma estimativa. O “Comentar com IA” leva essas linhas, e a IA diz se vale capturar o ideal ou usar a alternativa.',
      'Montar equipe: a nota ganhou a parte “Competitivo”, feita com as estatísticas públicas de uso do Smogon (batalhas do Pokémon Showdown). Duplas que aparecem juntas nos times do competitivo bem mais que o acaso somam pontos (Pelipper + Basculegion, ≈9×), e as que quase nunca jogam juntas tiram. Cada jogo usa o formato da sua geração (Gen 3 OU no Emerald, Gen 8 National Dex no Unbound, Gen 9 National Dex no Quetzal…); Pokémon sem dados (sem evoluir, próprios do hack, pouco usados) contam como neutros. O peso é pequeno: fraquezas, cobertura e plano continuam mandando. Os pontos fortes e fracos de cada equipe mostram as duplas.',
      'Montar equipe: nova caixa “Considerar as ameaças do jogo” (desligada por padrão). Marcada, a nota ganha a parte “Ameaças” e a tela mostra os Pokémon fortes do jogo (do próprio jogo ou da ROM do hack): quantos a equipe acerta em cheio, quantos derruba em dois golpes e, o que mais importa, contra quantos alguém entra no campo e vence o 1 contra 1. Golpe super efetivo sozinho não conta como resposta. É uma estimativa (nível 50, sem itens nem EVs, golpes que as ameaças aprendem por nível), e o painel diz o que ela não sabe. A montagem fica mais lenta com a caixa marcada.',
      'Imagem da equipe: nomes longos (Basculegion, Corviknight) diminuem para caber, em vez de aparecer cortados. Equipes salvas: os botões ficam em grade e Apagar em vermelho. Janela de erro ao abrir o arquivo com as duas saídas na largura toda.',
      'Visual mais caprichado: as listas de seleção (como o Preparo do montador, agora com “Posso treinar” e “Prontos para usar” e a explicação embaixo) seguem o mesmo estilo em todo o app; as caixas de marcar ganharam o visual do app, com o nome da opção em destaque e o que ela faz embaixo; os botões de Exportar, da Equipe e do resultado do montador ficam alinhados em grade; os filtros da Busca viraram selos compactos; a nota do montador aparece em selos (verde soma, vermelho tira) e as abas dos planos ficam numa linha só. Sem internet, as insígnias aparecem como losangos em vez de imagens quebradas.',
      'Montar equipe e Assistente viraram uma janela só (“Montar equipe”, em Ferramentas), com um pedido para os dois. O app monta sozinho, sem IA, como antes; a IA fica em “Com IA (opcional)”, no fim da janela, e ganhou um jeito de juntar os dois métodos: “Comentar com IA”, embaixo da equipe que o app montou, manda essa equipe à IA com o plano e a função de cada membro, e ela explica como a equipe joga, aponta riscos, sugere até 2 trocas e dá dicas de golpes e itens (a equipe e a nota continuam as do app). “Analisar minha equipe” e “Montar com IA” continuam lá. No pedido, o app reconhece os Pokémon citados no meio da frase (“quero o Lucario e o Charizard; time de chuva”).',
      'Detalhe do Pokémon: a linha evolutiva virou uma árvore, com cada ramo na sua fileira e setas entre os estágios. Linhas com forma regional (Goomy → Sliggoo → Goodra e, embaixo, Sliggoo de Hisui → Goodra de Hisui) ou com vários ramos (Eevee, Wurmple) não ficam mais embaralhadas; em tela estreita, a árvore rola para o lado em vez de quebrar.',
    ],
    en: [
      'Pokémon details (Quetzal): two new lists, taken from the game ROM. “Tutor moves” shows everything the game’s NEW MOVE → TUTOR menu teaches (any move, at any time), and “Egg moves”, the ones passed on when breeding.',
      'Team builder: in very large PCs (over 500 Pokémon) the search looks at twice as many candidates. Strong Pokémon that lost their spot to legendaries now get in, and the teams that changed beat the old ones of the same plan in simulated battles (Pokémon Showdown simulator). Smaller PCs are unchanged.',
      'Build team: a new “Hyper Offense” plan, the most used in competitive singles. One Pokémon paves the way with hazards (Stealth Rock, Spikes…) or screens (Reflect, Light Screen, Aurora Veil) and 3 or more strong attackers boost their stats (Swords Dance, Dragon Dance, Nasty Plot…) and sweep. It shows up when the save has Pokémon for it (also by teaching moves they learn by level), and the screen says what to teach.',
      'A more to-the-point Build team: each Pokémon shows its role and up to 3 short reasons (e.g. “Drizzle · pivot, recovery”), strengths and weaknesses keep the 3 that matter most, next steps come right after, the competitive ideal and the threats fit in one line per item, and the detailed calculations are folded into “Team calculations”. The score shows only the parts that are not zero.',
      'Build team: a new “Competitive ideal × what you have” panel. For each team, the app looks for what competitive players would use with it that you do not have (Barraskewda with your Pelipper, for example), says which slot it would take and how much the score would go up, and shows the closest Pokémon you already have in the save, with the team’s score with it. Legendaries and mythicals are left out, and the panel says it is an estimate. “Comment with AI” takes these lines along, and the AI says whether it is worth catching the ideal or using the alternative.',
      'Build team: the score has a new “Competitive” part, based on Smogon’s public usage statistics (Pokémon Showdown battles). Pairs that appear together on competitive teams far more than chance add points (Pelipper + Basculegion, ≈9×), and pairs that almost never play together subtract. Each game uses the format of its generation (Gen 3 OU for Emerald, Gen 8 National Dex for Unbound, Gen 9 National Dex for Quetzal…); Pokémon without data (unevolved, hack-only, rarely used) count as neutral. The weight is small: weaknesses, coverage and the plan still lead. Each team’s strengths and weaknesses list the pairs.',
      'Build team: a new “Consider the game’s threats” box (off by default). When checked, the score gets a “Threats” part and the screen shows the strong Pokémon in the game (from the game itself or the hack’s ROM): how many the team hits super effectively, how many it takes down in two hits and, most importantly, how many someone can switch into and beat one-on-one. A super effective move alone does not count as an answer. It is an estimate (level 50, no items or EVs, moves the threats learn by level), and the panel says what it does not know. Building takes longer with the box checked.',
      'Team image: long names (Basculegion, Corviknight) shrink to fit instead of being cut off. Saved teams: the buttons line up in a grid and Delete is red. The error window when opening a file shows both options at full width.',
      'A more polished look: dropdowns (like the builder’s Preparation, now “I can train” and “Ready to use” with the explanation below) share the same style across the app; checkboxes got the app’s look, with the option name highlighted and what it does below; the Export, Party and builder result buttons line up in a grid; the Search filters became compact chips; the builder score shows as chips (green adds, red subtracts) and the plan tabs stay on one line. Offline, badges show as diamonds instead of broken images.',
      'Build team and Assistant are now a single window (“Build a team”, in Tools), with one request for both. The app builds on its own, without AI, as before; the AI is under “With AI (optional)”, at the end of the window, and gained a way to combine both methods: “Comment with AI”, below the team the app built, sends that team to the AI with the plan and each member’s role, and it explains how the team plays, points out risks, suggests up to 2 swaps and gives move and item tips (the team and the score stay the app’s). “Rate my party” and “Build with AI” are still there. In the request, the app recognizes Pokémon named in the middle of a sentence (“I want Lucario and Charizard; rain team”).',
      'Pokémon details: the evolution line is now a tree, with each branch on its own row and arrows between stages. Lines with a regional form (Goomy → Sliggoo → Goodra and, below, Hisuian Sliggoo → Hisuian Goodra) or several branches (Eevee, Wurmple) are no longer jumbled; on a narrow screen the tree scrolls sideways instead of wrapping.',
    ],
  },
  {
    date: '2026-10-10',
    pt: [
      'Novo em Ferramentas: “Montar equipe”, sem IA. O próprio app procura em todos os seus Pokémon (equipe e PC) a melhor equipe para cada plano que o save comporta (sol, chuva, areia, neve, terreno, Trick Room ou equilibrada) e mostra a nota de cada uma, de onde ela vem e a função de cada membro. Conta habilidades que anulam tipos (Lightning Rod…), quem ainda não evoluiu pela forma evoluída, quem segura a megapedra pelos tipos e pela habilidade da mega (Quetzal, Unbound e SoulGold) e os golpes que cada um aprende por nível (ex.: quem aprende Trick Room abre o plano de Trick Room, e a tela diz o que ensinar). Aceita até duas megapedras. Funciona sem chave, sem internet e sem cota; dá para pedir Pokémon que você quer na equipe.',
      'Montar equipe: nova opção “Sem lendários e míticos” (Mewtwo, Kyogre, Calyrex…), para montar com o resto do PC. Quem você pedir no campo de cima entra mesmo sendo lendário.',
      'Montar equipe: golpes fracos do começo do jogo (Tackle, Ember, Quick Attack…) não contam mais como cobertura nem como prioridade. Antes, um Goomy ou um Dreepy de nível baixo entrava contando com a forma evoluída mesmo sem golpes para batalhar. Agora contam golpes de poder 70 ou mais, os que batem mais do que o número diz (Acrobatics, Knock Off…) e os de prioridade do próprio tipo. Agility não é mais sugerido para quem não ataca forte.',
      'Montar equipe: a habilidade agora conta junto com os golpes. Technician fortalece golpes fracos (Bullet Punch no Scizor), assim como Iron Fist, Strong Jaw, Mega Launcher, Sharpness, Aerilate e outras; com Contrary, Close Combat e Leaf Storm viram setup. Quem segura a megapedra conta também a habilidade de antes de megaevoluir (Lightning Rod no Raichu, Intimidate no Staraptor). Nova opção “Sem restrição de item”, no Quetzal, no Unbound e no SoulGold: conta com a megapedra de quem tem mega, mesmo que ele ainda não a segure (Mega Staraptor), e diz qual pedra dar.',
      'Montar equipe: nova escolha de preparo. “Posso treinar” conta o que dá para conseguir evoluindo e ensinando golpes (como antes); “Prontos para usar” prefere quem já está pronto: evoluir, ensinar golpes e os níveis que faltam pesam mais, sem tirar quem ainda compensa. A nota mostra essa parte à parte (“Preparo”).',
      'Montar equipe: até 3 opções por plano (toque em "Ver outras opções deste plano"), com no máximo 3 Pokémon em comum e nota perto da melhor. Elas só são calculadas quando você pede, e as equipes principais aparecem mais rápido.',
      'Montar equipe: um plano só aparece com sinergia de verdade. Rain Dance ou Sunny Day com golpes do tipo não bastam; precisa de quem aproveita pela habilidade (Swift Swim, Chlorophyll…), pela megapedra ou por golpe próprio (Thunder, Solar Beam…); golpes do tipo com STAB contam quando o clima vem sem gastar turno (Drizzle, Drought). Trick Room precisa de quem põe e mais 3 lentos que atacam.',
      'Montar equipe: com duas megapedras, a nota conta que só uma megaevolui por batalha (antes, contava as duas juntas). O Raichu com Raichunite Y volta a segurar golpes Electric com Lightning Rod quando quem megaevolui é a outra.',
      'Montar equipe: as partes da nota (Defesa, Ataque, Plano…) agora somam a nota mostrada. Nos planos de sol com quem é fraco ao Fire, como o Venusaur, elas somavam 4 ou 8 a mais; as equipes e as notas não mudam.',
      'Montar equipe: quem tem menos de 2 golpes de dano completa com os que aprende por nível (os do próprio tipo primeiro, como o Brave Bird do Staraptor), e a tela diz o que ensinar e em que nível. Pedindo um Pokémon com a opção “Sem restrição de item”, entra a versão que rende mais (com ou sem a megapedra).',
      'Assistente: equipes com até duas megapedras (só uma megaevolui por batalha; a outra fica para outra batalha).',
      'Insígnias com as próprias imagens no card do treinador (as que faltam aparecem apagadas), no Quetzal, no SoulGold, na Gen 3 oficial e em Diamond/Pearl, Platinum e HG/SS. No Unbound e em Black/White continuam os pinos.',
      'Quetzal: corrigida a contagem de insígnias, que podia mostrar uma a mais (7 num save com 6). Agora é a mesma da tela do jogo, conferida no emulador com vários saves.',
      'O ícone da Pokédex voltou a aparecer no card do treinador.',
      'Assistente (Gemini): quando a cota grátis do dia acaba, o app passa sozinho para um modelo Lite, que tem cota própria, e avisa na resposta. Antes, ele só pedia para esperar um minuto.',
      'Assistente: em times de clima, golpes Fire contam como quem aproveita o sol (e Water, a chuva); a fraqueza a Water num time de sol (ou a Fire num de chuva) não conta mais como problema, porque o clima corta pela metade; o ajuste do app não coloca quem atrapalha o clima e, no Quetzal, no Unbound e no SoulGold, conta com a forma evoluída de quem ainda não evoluiu, avisando “evolua”; e, com duas megapedras, o app diz para megaevoluir a que põe o clima.',
      'Assistente: a montagem de equipe agora parte de um plano (clima ou terreno, Trick Room, ofensivo com setup ou equilibrado) e dá uma função a cada membro. O app calcula os papéis de cada Pokémon (pivô, setup, prioridade, tanque…), quem põe e quem aproveita cada clima (inclusive pela megapedra, como o Mega Charizard Y), quem o clima protege e avisa quando algo atrapalha (ex.: um membro fraco a Fire num time de sol). No Quetzal, as dicas podem sugerir o tipo Tera.',
    ],
    en: [
      'New in Tools: “Build team”, without AI. The app itself searches all your Pokémon (party and PC) for the best team for each plan the save supports (sun, rain, sand, snow, terrain, Trick Room or balanced) and shows each team’s score, where it comes from and each member’s function. It counts abilities that nullify types (Lightning Rod…), unevolved Pokémon by their evolved form, Mega Stone holders by the Mega’s types and ability (Quetzal, Unbound and SoulGold) and the moves each one learns by level (e.g. a Pokémon that learns Trick Room opens the Trick Room plan, and the screen says what to teach). Allows up to two Mega Stones. Works with no key, no internet and no quota; you can ask for Pokémon you want on the team.',
      'Build team: new “No legendaries or mythicals” option (Mewtwo, Kyogre, Calyrex…), to build with the rest of the PC. Pokémon you ask for in the field above still join even if legendary.',
      'Build team: weak early-game moves (Tackle, Ember, Quick Attack…) no longer count as coverage or priority. Before, a low-level Goomy or Dreepy joined on its evolved form even without moves to battle with. Now only moves with 70+ power, moves stronger than their number (Acrobatics, Knock Off…) and same-type priority moves count. Agility is no longer suggested for Pokémon that don’t hit hard.',
      'Build team: abilities now count together with moves. Technician powers up weak moves (Bullet Punch on Scizor), as do Iron Fist, Strong Jaw, Mega Launcher, Sharpness, Aerilate and others; with Contrary, Close Combat and Leaf Storm become setup. Mega Stone holders also count their ability before Mega Evolving (Lightning Rod on Raichu, Intimidate on Staraptor). New “No item restriction” option in Quetzal, Unbound and SoulGold: counts the Mega Stone of any Pokémon that has a Mega, even if it isn’t holding it yet (Mega Staraptor), and says which stone to give.',
      'Build team: new preparation choice. “I can train” counts what you can get by evolving and teaching moves (as before); “Ready to use” prefers Pokémon that are already ready: evolving, teaching moves and missing levels weigh more, without dropping those still worth it. The score shows this as its own part (“Preparation”).',
      'Build team: up to 3 options per plan (tap "See other options for this plan"), sharing at most 3 Pokémon and scoring close to the best. They are only computed when you ask, so the main teams show up faster.',
      'Build team: a plan only shows up with real synergy. Rain Dance or Sunny Day plus moves of the type are not enough; it needs Pokémon that benefit through their ability (Swift Swim, Chlorophyll…), Mega Stone or signature move (Thunder, Solar Beam…); same-type moves count when the weather comes without spending a turn (Drizzle, Drought). Trick Room needs the setter plus 3 slow attackers.',
      'Build team: with two Mega Stones, the score counts that only one Mega Evolves per battle (before, it counted both at once). Raichu holding Raichunite Y once again absorbs Electric moves with Lightning Rod when the other one Mega Evolves.',
      'Build team: the score parts (Defense, Attack, Plan…) now add up to the score shown. In sun plans with a Fire-weak member, like Venusaur, they added up to 4 or 8 more; teams and scores are unchanged.',
      'Build team: Pokémon with fewer than 2 attacking moves are completed with moves they learn by level (same type first, like Staraptor’s Brave Bird), and the screen says what to teach and at which level. When you ask for a Pokémon with “No item restriction”, the version that does best joins (with or without the Mega Stone).',
      'Assistant: teams with up to two Mega Stones (only one Mega Evolves per battle; the other is for another battle).',
      'Badges with their own images on the trainer card (missing ones are faded), in Quetzal, SoulGold, official Gen 3 and Diamond/Pearl, Platinum and HG/SS. Unbound and Black/White keep the pins.',
      'Quetzal: fixed the badge count, which could show one too many (7 on a save with 6). It now matches the game’s screen, checked in the emulator with several saves.',
      'The Pokédex icon shows on the trainer card again.',
      'Assistant (Gemini): when the daily free quota runs out, the app switches on its own to a Lite model, which has its own quota, and says so in the answer. Before, it only asked you to wait a minute.',
      'Assistant: on weather teams, Fire moves count as benefiting from sun (and Water moves from rain); a Water weakness on a sun team (or Fire on a rain team) no longer counts as a problem, since the weather halves it; the app’s adjustment no longer brings in members that hurt the weather and, in Quetzal, Unbound and SoulGold, counts the evolved form of members that haven’t evolved yet, with an “evolve” note; and with two Mega Stones, the app says to Mega Evolve the one that sets the weather.',
      'Assistant: team building now starts from a plan (weather or terrain, Trick Room, setup offense or balance) and gives each member a function. The app works out each Pokémon’s roles (pivot, setup, priority, tank…), who sets and who abuses each weather (Mega Stones included, like Mega Charizard Y), who the weather protects, and warns when something gets in the way (e.g. a Fire-weak member on a sun team). In Quetzal, the tips can suggest a Tera type.',
    ],
  },
  {
    date: '2026-10-09',
    pt: [
      'Assistente: “Modo livre” no Quetzal, no SoulGold (Ability Capsule e Ability Patch) e no Unbound (Ability Capsule). Ligado, a IA pode contar com as outras habilidades de cada Pokémon (ex.: um Torkoal que vira Drought) e diz nas dicas qual habilidade usar e com qual item.',
      'Assistente: quando a equipe montada pela IA tem um tipo que acerta 3 ou mais membros em cheio, o próprio app troca até 2 membros por Pokémon seus que resistem a ele, mexendo o mínimo (sem tirar quem você pediu nem quem sustenta o clima da equipe), e mostra a troca. A IA também só monta equipe de clima, terreno ou Trick Room se algum Pokémon disponível realmente o põe (pela habilidade que ele tem, não pela que a espécie costuma ter). Corrigido o nome da equipe sugerida, que aparecia espremido no celular.',
      'Equipes salvas: guarde a equipe atual (botão “Salvar equipe” na seção Equipe) ou uma montada pela IA. Elas ficam em Ferramentas → Equipes salvas, só neste aparelho e só para o save delas, e mostram onde cada membro está agora quando você abre uma versão mais nova do save (na equipe, em qual caixa, se evoluiu ou se não está mais lá), com fraquezas, cobertura, cópia para o Showdown e imagem.',
      'Assistente: na montagem de equipe, a IA segue uma ordem de prioridades (estratégia em conjunto, poucas fraquezas em comum, cobertura, equilíbrio; stats base só para desempatar) e, quando o PC não cabe inteiro no pedido (no Groq, por exemplo), entram primeiro quem põe ou aproveita clima, terreno e Trick Room e os melhores de cada tipo, não só os de stats base mais altos.',
    ],
    en: [
      'Assistant: “Free mode” in Quetzal, SoulGold (Ability Capsule and Ability Patch) and Unbound (Ability Capsule). When on, the AI can count on each Pokémon’s other abilities (e.g. a Torkoal that becomes Drought) and says in the tips which ability to use and with which item.',
      'Assistant: when the team built by the AI has a type that hits 3 or more members super effectively, the app itself swaps up to 2 members for Pokémon of yours that resist it, changing as little as possible (never removing the ones you asked for or the ones holding up the team’s weather), and shows the swap. The AI also only builds a weather, terrain or Trick Room team if an available Pokémon really sets it (by the ability it has, not the one the species usually has). Fixed the suggested team’s name, which showed up squeezed on phones.',
      'Saved teams: keep the current party (“Save team” button in the Party section) or one built by the AI. They live in Tools → Saved teams, on this device only and only for their own save, and show where each member is now when you open a newer version of the save (in the party, in which box, whether it evolved or is no longer there), with weaknesses, coverage, a Showdown copy and an image.',
      'Assistant: when building a team, the AI follows an order of priorities (a strategy that works together, few shared weaknesses, coverage, balance; base stats only as a tiebreaker) and, when the PC does not fit whole in the request (on Groq, for example), those who set or benefit from weather, terrain and Trick Room and the best of each type go in first, not just the ones with the highest base stats.',
    ],
  },
  {
    date: '2026-10-08',
    pt: [
      'Quetzal: lê também o PC compacto de 67 caixas (sem apelidos, HP e PP), que antes aparecia com Pokémon e dados sem sentido, e a Pokédex e as insígnias de quem está jogando em Johto ou Kanto, conferidas no próprio jogo.',
      'Pokédex: no card do treinador, “Ver o que falta” mostra as espécies que faltam capturar, por geração, marcando as que dá para conseguir evoluindo um Pokémon que você já tem (equipe ou PC) e, no Unbound e no SoulGold, as que você já viu.',
      'Quetzal: corrigido o PC que aparecia com Pokémon e dados sem sentido (espécies estranhas, “Golpe 1022”, “Item 964”) no Quetzal em inglês, que guarda o PC num formato menor (sem HP nem PP) e tem 45 caixas. Também corrigida a leitura das caixas além das primeiras em qualquer save do Quetzal com o PC mais cheio.',
      'Contagem de visitas com o Cloudflare Web Analytics, sem cookies e sem nada do seu save: só a página aberta, de onde veio, navegador, aparelho e país. Detalhes na Privacidade.',
      'Ruby/Sapphire conferidos com saves reais: o resumo (tempo de jogo, dinheiro, insígnias e Pokédex) deixou de ser “provável”. Corrigido também um save de Ruby/Sapphire que aparecia como Emerald, com o dinheiro errado.',
    ],
    en: [
      'Quetzal: also reads the compact 67-box PC (no nicknames, HP or PP), which used to show nonsense Pokémon and data, and the Pokédex and badges of players in Johto or Kanto, checked against the game itself.',
      'Pokédex: on the trainer card, “See what’s missing” lists the species you still need to catch, by generation, marking the ones you can get by evolving a Pokémon you already have (party or PC) and, in Unbound and SoulGold, the ones you have already seen.',
      'Quetzal: fixed the PC showing nonsense Pokémon and data (odd species, “Move 1022”, “Item 964”) in the English Quetzal, which stores the PC in a smaller format (no HP or PP) and has 45 boxes. Also fixed reading boxes past the first ones in any Quetzal save with a fuller PC.',
      'Visit counting with Cloudflare Web Analytics, with no cookies and nothing from your save: only the page opened, where you came from, browser, device and country. Details in Privacy.',
      'Ruby/Sapphire checked against real saves: the summary (play time, money, badges and Pokédex) is no longer “probable”. Also fixed a Ruby/Sapphire save that showed up as Emerald, with the wrong money.',
    ],
  },
  {
    date: '2026-10-07',
    pt: [
      'Detalhe do Pokémon renovado: cabeçalho com a cor do tipo, barra no topo com copiar e fechar sempre à mão, natureza/item/habilidade/bola em duas colunas, poder e precisão já na linha de cada golpe e barras de stats coloridas (do mais fraco ao mais forte).',
      'Fraquezas e resistências: tocar num tipo mostra, logo abaixo, quem é fraco, resiste ou é imune, com o multiplicador de cada um.',
      'Visual novo: o texto corrido agora usa a fonte do aparelho, bem mais fácil de ler; a fonte pixel fica nos títulos, botões e números.',
      'Barra embaixo para ir direto ao Resumo, à Equipe, ao PC ou às Ferramentas (Assistente e Exportar). No computador, Equipe e PC ficam lado a lado.',
      'Cartões da equipe com os tipos e uma barra de HP quando o Pokémon está ferido; card do treinador mais limpo; os detalhes técnicos de cada Pokémon foram para "Avançado"; a lista de jogos da tela inicial ficou compacta.',
      'SoulGold: a evolução e os golpes por nível no detalhe de cada Pokémon agora vêm do próprio jogo, sem o “provável”, com as condições do SoulGold (ex.: Magnezone subindo de nível em Railway Cave ou com Thunder Stone).',
      'SoulGold: corrigida a leitura de equipes com mais de um Pokémon (o save não abria). A habilidade agora vem do save (2ª e oculta também), e o PC foi conferido no próprio jogo, sem o aviso de “provável”.',
      'Novo jogo: Pokémon SoulGold (hack de Emerald ambientado em Johto). Mostra treinador, equipe, PC e o resumo (tempo de jogo, dinheiro, insígnias e a Pokédex de Johto), conferidos no próprio jogo. O PC ainda não foi conferido com Pokémon dentro, e a habilidade aparece como “provável”.',
      'Unbound: dinheiro, insígnias, tempo de jogo e Pokédex do resumo do save agora estão conferidos no próprio jogo, sem o “provável”. A Pokédex conta como a do jogo: a Nacional vai até o Melmetal (809).',
    ],
    en: [
      'Refreshed Pokémon details: header in the type’s color, a top bar with copy and close always at hand, nature/item/ability/ball in two columns, power and accuracy right on each move and colored stat bars (weakest to strongest).',
      'Weaknesses and resistances: tapping a type shows, right below it, who is weak, resists or is immune, with each one’s multiplier.',
      'New look: body text now uses your device’s font, much easier to read; the pixel font stays on titles, buttons and numbers.',
      'A bottom bar jumps straight to Summary, Party, PC or Tools (Assistant and Export). On a computer, Party and PC sit side by side.',
      'Party cards show types and an HP bar when the Pokémon is hurt; a cleaner trainer card; each Pokémon’s technical details moved to "Advanced"; the game list on the home screen is now compact.',
      'SoulGold: the evolution and level-up moves in each Pokémon’s details now come from the game itself, without the “probable” tag, with SoulGold’s conditions (e.g. Magnezone leveling up in Railway Cave or with a Thunder Stone).',
      'SoulGold: fixed reading parties with more than one Pokémon (the save would not open). The ability now comes from the save (2nd and hidden too), and the PC was checked against the game itself, without the “probable” warning.',
      'New game: Pokémon SoulGold (an Emerald hack set in Johto). Shows trainer, party, PC and the summary (play time, money, badges and the Johto Pokédex), checked against the game itself. The PC has not been checked with Pokémon in it yet, and the ability shows as “probable”.',
      'Unbound: money, badges, play time and Pokédex in the save summary are now checked against the game itself, without the “probable” tag. The Pokédex counts like the game’s: the National Dex goes up to Melmetal (809).',
    ],
  },
  {
    date: '2026-10-06',
    pt: [
      'Unbound: o resumo do save agora mostra também dinheiro, insígnias e Pokédex (capturados), marcados como “provável” até serem conferidos com a tela do jogo.',
      'Unbound: a evolução e os golpes por nível no detalhe de cada Pokémon agora vêm do próprio jogo, com os métodos do Unbound (ex.: Gallade com Dawn Stone só para macho, Magnezone subindo de nível em Thundercap Mt., Lycanroc Dusk das 17h às 20h), sem o “provável”. O assistente de IA também usa essa lista.',
      'Unbound: tipo, poder, precisão, PP e categoria dos golpes agora são os do próprio jogo, que mudou vários (ex.: Flamethrower 95, Leech Life 20, Recover com 10 PP).',
      'Unbound: itens-chave e TMs com os nomes do próprio jogo (ex.: Dynamax Band, Mega Ring), Ursaluna com os tipos na ordem certa (Ground/Normal) e o nome da habilidade As One do Calyrex corrigido.',
      'Quetzal: tipo, poder, precisão e categoria dos golpes agora vêm do próprio jogo (ex.: no Quetzal, Growth é Grass e Nihil Light é Dragon especial de poder 200).',
      'Golpes por nível com visual novo: o título virou um botão que mostra quantos golpes há, cada golpe aparece como um cartão com o tipo, a categoria e o poder, e uma linha marca o nível atual do Pokémon.',
      'Mais leve: na primeira visita (e a cada atualização) o app baixa só o essencial para funcionar offline, cerca de um terço do que baixava antes. As tabelas de cada jogo, o assistente de IA e os textos em inglês só são baixados e guardados quando você usa.',
      'Quetzal: os golpes por nível no detalhe de cada Pokémon (e os usados pelo assistente de IA) agora são os do próprio jogo, sem o “provável”. O detalhe também ficou mais leve de carregar.',
    ],
    en: [
      'Unbound: the save summary now also shows money, badges and Pokédex (caught), marked as “probable” until checked against the game screen.',
      'Unbound: the evolution and level-up moves in each Pokémon’s details now come from the game itself, with Unbound’s methods (e.g. Gallade with a Dawn Stone only for males, Magnezone leveling up at Thundercap Mt., Dusk Lycanroc from 17:00 to 20:00), without the “probable” tag. The AI assistant uses this list too.',
      'Unbound: move type, power, accuracy, PP and category now are the game’s own, and it changed several (e.g. Flamethrower 95, Leech Life 20, Recover with 10 PP).',
      'Unbound: key items and TMs with the game’s own names (e.g. Dynamax Band, Mega Ring), Ursaluna with its types in the right order (Ground/Normal) and the name of Calyrex’s As One ability fixed.',
      'Quetzal: move type, power, accuracy and category now come from the game itself (e.g. in Quetzal, Growth is Grass and Nihil Light is a special Dragon move with 200 power).',
      'Level-up moves have a new look: the title became a button that shows how many moves there are, each move is a card with its type, category and power, and a line marks the Pokémon’s current level.',
      'Lighter: on the first visit (and on each update) the app downloads only the essentials to work offline, about a third of what it downloaded before. Each game’s tables, the AI assistant and the English texts are only downloaded and stored when you use them.',
      'Quetzal: the level-up moves in each Pokémon’s details (and the ones the AI assistant uses) now come from the game itself, without the “probable” tag. The details also load lighter.',
    ],
  },
  {
    date: '2026-10-05',
    pt: [
      'Quetzal: itens, golpes e Pokémon com ID próprio agora vêm das tabelas do próprio jogo. Todos os itens aparecem com o nome certo (antes, do 511 em diante eram “prováveis” ou “não mapeados”), mais de 600 formas regionais, megas e Pokémon da Gen 9 são reconhecidos com os tipos, stats e habilidades do Quetzal, a Basculegion fêmea é identificada e o Pikachu “estilo Red” tem os stats certos.',
      'Quetzal: a linha evolutiva no detalhe de cada Pokémon agora mostra os métodos do próprio jogo, que mudou várias evoluções (sem evolução por amizade, Eevee só por pedras, Raichu de Alola para o Pikachu que sabe Surf, trocas com alternativa de subir de nível segurando o item…).',
    ],
    en: [
      'Quetzal: items, moves and Pokémon with Quetzal-specific IDs now come from the game’s own tables. Every item shows its correct name (before, from 511 on they were “probable” or “not mapped”), over 600 regional forms, Megas and Gen 9 Pokémon are recognized with Quetzal’s types, stats and abilities, the female Basculegion is identified and the “Red style” Pikachu has the right stats.',
      'Quetzal: the evolution line in each Pokémon’s details now shows the game’s own methods, which changed many evolutions (no friendship evolutions, Eevee only by stones, Alolan Raichu for a Pikachu that knows Surf, trades with a level-up-holding-the-item alternative…).',
    ],
  },
  {
    date: '2026-10-04',
    pt: [
      'Assistente (IA), Quetzal e Unbound: o app confere os golpes que a IA sugere com a lista de golpes por nível de cada Pokémon e marca "aprende por nível" ou avisa quando não está na lista. A equipe montada também avisa quem está com o nível bem abaixo do resto, e a IA deixa de sugerir o que o Pokémon já tem.',
      'Assistente (IA): “Montar equipe” agora tem duas etapas. Depois de escolher os 6, um segundo envio bem menor, só com essa equipe e as contas do app sobre ela (e os golpes por nível no Quetzal/Unbound), escreve os pontos fracos e as dicas, que passam a atacar os buracos que a conferência mostra. O resultado avisa quando veio de um modelo mais leve por sobrecarga, e nomes de terreno (Grassy Terrain, Trick Room…) não são mais conferidos como golpe.',
    ],
    en: [
      'Assistant (AI), Quetzal and Unbound: the app checks the moves the AI suggests against each Pokémon’s level-up list and marks "learns by level" or warns when it is not on the list. The built team also flags members whose level is well below the rest, and the AI no longer suggests what the Pokémon already has.',
      'Assistant (AI): “Build a team” now has two steps. After picking the 6, a much smaller second request, with only that team and the app’s calculations about it (plus the level-up moves in Quetzal/Unbound), writes the weaknesses and tips, which now address the gaps the check shows. The result says when it came from a lighter model due to overload, and terrain names (Grassy Terrain, Trick Room…) are no longer checked as moves.',
    ],
  },
  {
    date: '2026-10-03',
    pt: [
      'Resumo do save no card do treinador: tempo de jogo, dinheiro, insígnias e Pokédex nos jogos oficiais (também no Quetzal; no Unbound, por enquanto só o tempo de jogo). Tempo de jogo e insígnias também aparecem na imagem da equipe.',
      'O que mudou: a comparação vai sempre do save mais antigo para o mais novo (pelo tempo de jogo), e Pokémon com IVs, natureza ou habilidade trocados aparecem como "treinados" em vez de "novos" e "saíram". A busca mostra 15 por página.',
      'Assistente (IA): a análise usa critérios fixos para a nota, recebe mais cálculos do app (velocidade, golpes físicos/especiais, megapedras, clima), só sugere golpes pelo nome se o Pokémon aprende (Quetzal/Unbound) e manda só os 50 Pokémon do PC que mais ajudam a equipe, gastando bem menos.',
      'Assistente (IA): “Montar equipe” segue critérios fixos (físicos × especiais, velocidade ou Trick Room, no máximo uma megapedra, nenhum tipo que acerte 3 ou mais em cheio), recebe as pistas de clima/terreno/Trick Room do PC, manda uma cópia de cada espécie e mostra as contas do app sobre a equipe sugerida. As dicas só aparecem quando mudam algo concreto.',
      'Assistente (IA): as megapedras vão marcadas para a IA, a conferência da equipe montada avisa quando ela fura um critério pedido (ex.: um tipo acertando 3 membros em cheio), golpes como Grassy Glide e Weather Ball contam nas pistas de clima/terreno, e a IA não afirma mais contagens de fraquezas que o app já mostra.',
      'Detalhe do Pokémon: HP atual quando ele está ferido (jogos oficiais, Unbound e Quetzal, inclusive no PC do Quetzal).',
      'Suporte ao Pokémon Unbound (versão 2.1 em diante): equipe e as 25 caixas do PC, com as espécies, formas, stats e itens do Unbound.',
      'Jogos de DS: Diamond/Pearl, Platinum, HeartGold/SoulSilver, Black/White e Black 2/White 2 (.dsv do DeSmuME e exports do Action Replay DS, .duc), com tipos, stats e golpes como eram na época.',
      'Erro ao abrir um save aparece numa janela no meio da tela, com o motivo.',
      'Assistente e Buscar ficam recolhidos até você abrir; a busca mostra os resultados em páginas.',
      'O que mudou: ao abrir o save depois de jogar, o app mostra quem chegou, evoluiu, subiu de nível, aprendeu golpes ou saiu, comparando com a versão anterior. O histórico fica só neste aparelho.',
      'Imagem da equipe: gera um PNG da equipe para compartilhar ou baixar.',
      'Versão em inglês: segue o idioma do navegador, ou use o botão EN/PT.',
      'Páginas de privacidade e termos de uso, e esta lista de novidades.',
    ],
    en: [
      'Save summary in the trainer card: play time, money, badges and Pokédex in the official games (also in Quetzal; in Unbound, only play time for now). Play time and badges also show up in the party image.',
      'What changed: the comparison always goes from the older save to the newer one (by play time), and Pokémon with changed IVs, nature or ability show up as "trained" instead of "new" and "gone". Search shows 15 per page.',
      'Assistant (AI): the analysis uses fixed criteria for the score, gets more app calculations (speed, physical/special moves, Mega Stones, weather), only names moves the Pokémon can learn (Quetzal/Unbound) and sends only the 50 PC Pokémon that help the party the most, using much less.',
      'Assistant (AI): “Build a team” follows fixed criteria (physical × special, speed or Trick Room, at most one Mega Stone, no type hitting 3 or more super effectively), gets the weather/terrain/Trick Room hints from the PC, sends one copy of each species and shows the app’s calculations for the suggested team. Tips only show up when they change something concrete.',
      'Assistant (AI): Mega Stones are marked for the AI, the built team’s check warns when it breaks a requested criterion (e.g. a type hitting 3 members super effectively), moves such as Grassy Glide and Weather Ball count in the weather/terrain hints, and the AI no longer states weakness counts the app already shows.',
      'Pokémon details: current HP when it is hurt (official games, Unbound and Quetzal, including Quetzal’s PC).',
      'Pokémon Unbound support (version 2.1 onward): party and all 25 PC boxes, with Unbound’s species, forms, stats and items.',
      'DS games: Diamond/Pearl, Platinum, HeartGold/SoulSilver, Black/White and Black 2/White 2 (DeSmuME .dsv files and Action Replay DS exports, .duc), with types, stats and moves as they were back then.',
      'An error opening a save shows up in a window in the middle of the screen, with the reason.',
      'Assistant and Search stay collapsed until you open them; search shows results in pages.',
      'What changed: when you open the save after playing, the app shows who arrived, evolved, leveled up, learned moves or left, compared with the previous version. The history stays on this device only.',
      'Party image: creates a PNG of your party to share or download.',
      'English version: follows your browser language, or use the EN/PT button.',
      'Privacy and terms of use pages, and this list of what’s new.',
    ],
  },
  {
    date: '2026-10-02',
    pt: [
      'Antes de falar com a IA, o app mostra exatamente o que vai ser enviado.',
      'Save de exemplo, para experimentar sem o jogo.',
      'Suporte a Pokémon Emerald, FireRed/LeafGreen e Ruby/Sapphire, e a exports do GameShark (.sps). Save de jogo não suportado mostra um aviso.',
      'Quetzal: shiny, gênero e natureza da equipe lidos do save.',
      'Detalhe do Pokémon: dano recebido por tipo, linha evolutiva e golpes por nível.',
      'Novo nome (savDex) e ícone; equipe em grade de sprites.',
    ],
    en: [
      'Before talking to the AI, the app shows exactly what will be sent.',
      'Example save, to try it without the game.',
      'Support for Pokémon Emerald, FireRed/LeafGreen and Ruby/Sapphire, and GameShark exports (.sps). A save from an unsupported game shows a warning.',
      'Quetzal: party shiny, gender and nature read from the save.',
      'Pokémon details: damage taken by type, evolution line and level-up moves.',
      'New name (savDex) and icon; party shown as a sprite grid.',
    ],
  },
  {
    date: '2026-10-01',
    pt: [
      'Assistente com IA (Gemini ou Groq, com a sua chave grátis): avalia a equipe e monta uma equipe com os seus Pokémon.',
      'Abrir o save pelo menu Compartilhar do Android.',
      'Busca e filtros na equipe e no PC, análise de fraquezas e cobertura, detalhes dos golpes.',
      'Primeira versão: treinador, equipe e PC do Pokémon Quetzal, exportação para planilha, Showdown e JSON, e funcionamento offline.',
    ],
    en: [
      'AI assistant (Gemini or Groq, with your own free key): rates your party and builds a team from your Pokémon.',
      'Open the save from the Android Share menu.',
      'Search and filters across party and PC, weakness and coverage analysis, move details.',
      'First version: Pokémon Quetzal trainer, party and PC, export to spreadsheet, Showdown and JSON, and offline use.',
    ],
  },
];

const PRIVACY = {
  pt: {
    title: 'Privacidade',
    html: `
<p>O savDex foi feito para funcionar no seu aparelho. Não tem conta, cadastro, anúncios nem cookies.</p>
<h3>Seu save</h3>
<ul>
  <li>O arquivo é lido no navegador. Ele <b>não é enviado</b> para nenhum servidor, nem para o savDex.</li>
  <li>Uma cópia do último save aberto fica guardada <b>só neste navegador</b> (IndexedDB), para abrir sozinha na próxima visita. Quando o navegador permite, fica junto uma referência ao arquivo escolhido, para o botão <b>Atualizar</b> ler a versão nova; o navegador só deixa ler esse arquivo. O botão <b>Esquecer este save</b> apaga a cópia e a referência. O save de exemplo não é guardado.</li>
  <li><b>Histórico</b>: cada vez que você abre o save depois de jogar, uma versão dele fica guardada neste navegador (até 30 por save), para o app mostrar o que mudou. O botão <b>Apagar o histórico deste save</b>, na janela Histórico, apaga essas versões.</li>
  <li><b>Equipes salvas</b>: quando você toca em <b>Salvar equipe</b>, os dados dos Pokémon dessa equipe (espécie, golpes, item, natureza, IVs, onde estavam) ficam guardados neste navegador (até 20 por save), para o app mostrar onde cada um está nas próximas versões do save. O botão <b>Apagar</b> de cada equipe, em Ferramentas → Equipes salvas, apaga a equipe.</li>
  <li>A <b>imagem da equipe</b> é desenhada no aparelho; ela só sai daqui se você a compartilhar.</li>
  <li>Quando você abre o save pelo menu Compartilhar do Android, o arquivo passa pelo cache do navegador só até a página lê-lo.</li>
</ul>
<h3>O que fica guardado neste aparelho</h3>
<ul>
  <li>Preferências: estilo do visual, tema, idioma, geração escolhida na Dex geral, quais janelas (Assistente, Buscar) ficam abertas e as configurações do assistente (serviço, modelo e se deve mostrar o que vai ser enviado).</li>
  <li>Até fechar a aba: a última página vista na Dex geral, a ordem da lista e o ponto em que você estava no save, para voltar ao mesmo lugar.</li>
  <li>As chaves de IA que você colar (localStorage). O botão <b>Apagar chave deste aparelho</b> remove a chave.</li>
  <li>Os arquivos do app (o essencial na primeira visita; o resto, como as tabelas de cada jogo, quando é usado) e os sprites já vistos (cache), para funcionar offline.</li>
  <li>As últimas páginas da Dex geral que você abriu e, se você tocar em <b>Guardar a Dex</b>, os dados dela inteira e os sprites, para abrir sem internet. O botão <b>Apagar a Dex guardada</b> apaga esses dados.</li>
</ul>
<p>Limpar os dados do site no navegador apaga tudo isso.</p>
<h3>Conexões que o app faz</h3>
<ul>
  <li><b>Hospedagem</b>: o site é servido pelo Cloudflare Pages. Como em qualquer site, o servidor recebe dados técnicos do acesso (como o endereço IP).</li>
  <li><b>Sprites</b>: as imagens dos Pokémon e das insígnias vêm do repositório PokeAPI/sprites, no GitHub (raw.githubusercontent.com), que recebe esses pedidos de imagem.</li>
  <li><b>Assistente (IA), opcional</b>: só quando você toca em <b>Analisar minha equipe</b> ou <b>Montar com IA</b>, o navegador envia direto ao serviço escolhido (Google Gemini ou Groq), com a <b>sua</b> chave, a lista dos seus Pokémon (espécie, apelido, tipos, habilidade, item, natureza, stats base, IVs e golpes), cálculos do app sobre a equipe (fraquezas, cobertura, velocidade base), no Quetzal e no Unbound a lista pública dos golpes que cada membro aprende por nível, e o seu pedido, se houver. <b>Montar com IA</b> faz dois envios: o primeiro escolhe os 6; o segundo, menor, leva só essa equipe e as contas do app sobre ela, para os pontos fracos e as dicas. Não vão: o arquivo .sav, seu nome de treinador, ID e SID, o nome do arquivo, nível, EVs nem PID. Antes de enviar, o app mostra o texto exato do primeiro envio; o do segundo aparece junto com o resultado. O uso desses dados segue a política do serviço escolhido; no plano grátis, o Google pode usar o que recebe para melhorar os produtos dele.</li>
</ul>
<h3>Contagem de visitas</h3>
<p>O savDex usa o <b>Cloudflare Web Analytics</b> para saber quantas pessoas usam o site. Um script pequeno do Cloudflare (static.cloudflareinsights.com) envia, a cada página aberta, o endereço da página, o site de onde você veio, o navegador, o sistema, o tipo de aparelho e o tempo de carregamento. O país é tirado do endereço IP, que não é guardado. <b>Não usa cookies</b>, não guarda nada no aparelho, não segue você entre sites e <b>nada do seu save</b> (nem o nome do arquivo) vai junto. Bloqueadores de anúncios costumam barrar esse script; o app funciona igual.</p>`,
  },
  en: {
    title: 'Privacy',
    html: `
<p>savDex is made to run on your device. There are no accounts, sign-ups, ads or cookies.</p>
<h3>Your save</h3>
<ul>
  <li>The file is read in the browser. It is <b>never uploaded</b> to any server, savDex included.</li>
  <li>A copy of the last save you opened is kept <b>only in this browser</b> (IndexedDB) so it opens by itself next time. When the browser allows it, a reference to the file you picked is kept too, so the <b>Refresh</b> button can read the new version; the browser only lets it read that file. The <b>Forget this save</b> button deletes the copy and the reference. The example save is not kept.</li>
  <li><b>History</b>: each time you open the save after playing, a version of it is kept in this browser (up to 30 per save) so the app can show what changed. The <b>Delete this save’s history</b> button, in the History window, deletes those versions.</li>
  <li><b>Saved teams</b>: when you tap <b>Save team</b>, the data of that team’s Pokémon (species, moves, item, nature, IVs, where they were) is kept in this browser (up to 20 per save), so the app can show where each one is in later versions of the save. The <b>Delete</b> button of each team, in Tools → Saved teams, deletes it.</li>
  <li>The <b>party image</b> is drawn on your device; it only leaves it if you share it.</li>
  <li>When you open the save from the Android Share menu, the file goes through the browser cache only until the page reads it.</li>
</ul>
<h3>What is stored on this device</h3>
<ul>
  <li>Preferences: visual style, theme, language, the generation chosen in the Full Dex, which panels (Assistant, Search) stay open and the assistant settings (service, model and whether to show what will be sent).</li>
  <li>Until you close the tab: the last page seen in the Full Dex, the list order and where you were in the save, to return to the same place.</li>
  <li>The AI keys you paste (localStorage). The <b>Delete key from this device</b> button removes a key.</li>
  <li>The app files (the essentials on the first visit; the rest, such as each game’s tables, when used) and the sprites you have already seen (cache), so it works offline.</li>
  <li>The last Full Dex pages you opened and, if you tap <b>Save the Dex</b>, the data of the whole Dex and the sprites, so it opens offline. The <b>Delete the saved Dex</b> button deletes that data.</li>
</ul>
<p>Clearing the site data in your browser erases all of this.</p>
<h3>Connections the app makes</h3>
<ul>
  <li><b>Hosting</b>: the site is served by Cloudflare Pages. As with any website, the server receives technical data about the visit (such as the IP address).</li>
  <li><b>Sprites</b>: Pokémon and badge images come from the PokeAPI/sprites repository on GitHub (raw.githubusercontent.com), which receives those image requests.</li>
  <li><b>Assistant (AI), optional</b>: only when you tap <b>Rate my party</b> or <b>Build with AI</b>, the browser sends directly to the chosen service (Google Gemini or Groq), with <b>your</b> key, the list of your Pokémon (species, nickname, types, ability, item, nature, base stats, IVs and moves), the app’s calculations about the team (weaknesses, coverage, base Speed), in Quetzal and Unbound the public list of moves each member learns by level, and your request, if any. <b>Build with AI</b> sends two requests: the first picks the 6; the second, smaller, carries only that team and the app’s calculations about it, for the weaknesses and tips. Not sent: the .sav file, your trainer name, ID and SID, the file name, level, EVs or PID. Before sending, the app shows the exact text of the first request; the second one is shown with the result. That data is handled under the chosen service’s policy; on the free tier, Google may use what it receives to improve its products.</li>
</ul>
<h3>Visit counting</h3>
<p>savDex uses <b>Cloudflare Web Analytics</b> to know how many people use the site. A small Cloudflare script (static.cloudflareinsights.com) sends, for each page opened, the page address, the site you came from, the browser, the operating system, the device type and the load time. The country is derived from the IP address, which is not stored. It <b>uses no cookies</b>, stores nothing on your device, does not track you across sites and <b>nothing from your save</b> (not even the file name) goes with it. Ad blockers often block this script; the app works the same.</p>`,
  },
};

const TERMS = {
  pt: {
    title: 'Termos de uso',
    html: `
<ul>
  <li>O savDex é um <b>projeto de fã</b>, gratuito e sem vínculo com Nintendo, Creatures, GAME FREAK, The Pokémon Company ou com os autores dos hacks (como o Quetzal). Pokémon e os nomes relacionados são marcas dos seus donos.</li>
  <li>O app <b>só lê</b> o save: ele nunca altera o seu arquivo. Mesmo assim, guarde cópias dos seus saves.</li>
  <li>Ele é oferecido <b>como está</b>, sem garantia. Os formatos de save foram estudados a partir de documentação pública e de saves reais; o que ainda não foi confirmado aparece como <b>provável</b> ou <b>não lido</b>. Hacks podem mudar espécies, golpes e itens.</li>
  <li>A parte “Competitivo” do montador de equipes usa números tirados das estatísticas públicas de uso do Smogon (batalhas do Pokémon Showdown), sem vínculo com eles. Ela diz o que os jogadores do competitivo costumam usar junto, não o que vence no seu jogo.</li>
  <li>As respostas do assistente são geradas por IA e podem estar erradas. O uso do Gemini e do Groq segue os termos de cada serviço; a chave é sua e fica sob a sua responsabilidade.</li>
  <li>Use o app com os seus próprios saves.</li>
  <li>Estes termos e a página de privacidade podem mudar; a data da última atualização fica abaixo.</li>
</ul>`,
  },
  en: {
    title: 'Terms of use',
    html: `
<ul>
  <li>savDex is a free <b>fan project</b>, not affiliated with Nintendo, Creatures, GAME FREAK, The Pokémon Company or the authors of the hacks (such as Quetzal). Pokémon and related names are trademarks of their owners.</li>
  <li>The app <b>only reads</b> the save: it never changes your file. Still, keep backups of your saves.</li>
  <li>It is provided <b>as is</b>, without warranty. The save formats were studied from public documentation and real saves; anything not yet confirmed is shown as <b>probable</b> or <b>not read</b>. Hacks may change species, moves and items.</li>
  <li>The team builder’s “Competitive” part uses numbers derived from Smogon’s public usage statistics (Pokémon Showdown battles), with no affiliation. It shows what competitive players usually use together, not what wins in your game.</li>
  <li>The assistant’s answers are generated by AI and may be wrong. Using Gemini and Groq is subject to each service’s terms; the key is yours and your responsibility.</li>
  <li>Use the app with your own saves.</li>
  <li>These terms and the privacy page may change; the date of the last update is shown below.</li>
</ul>`,
  },
};

const fmtDate = (iso, lang) => new Date(iso + 'T12:00:00').toLocaleDateString(lang === 'en' ? 'en-US' : 'pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Título e HTML de uma janela no idioma pedido (null se a página não existe). */
export function page(id, lang) {
  const L = lang === 'en' ? 'en' : 'pt';
  const updated = `<p class="hint">${L === 'en' ? 'Last updated' : 'Atualizado em'} ${fmtDate(UPDATED, L)}.</p>`;
  if (id === 'privacidade') return { title: PRIVACY[L].title, html: PRIVACY[L].html + updated };
  if (id === 'termos') return { title: TERMS[L].title, html: TERMS[L].html + updated };
  if (id === 'novidades') {
    return {
      title: L === 'en' ? 'What’s new' : 'Novidades',
      html: NEWS.map(n => `<section class="news"><h3><time datetime="${n.date}">${fmtDate(n.date, L)}</time></h3>
        <ul>${n[L].map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join(''),
    };
  }
  return null;
}
