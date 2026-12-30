# Tabelas geradas e dados de teste

Os JSON de `src/data/` são gerados por `tools/` e versionados; o build não acessa a rede. Não edite à mão: rode o gerador. A exceção é `src/data/quetzal-overrides.json`, que é manual (IDs do Quetzal conferidos no jogo).

## Geradores

| Comando | Gera em `src/data/` | Precisa de |
|---|---|---|
| `npm run tables` | `species.json`, `moves.json`, `items.json`, `balls.json`, `forms.json`, `types.json`, `typechart.json`, `move-text.json` | rede |
| `npm run dex` | `dex.json` (evoluções e golpes por nível dos jogos oficiais) | rede |
| `npm run gen3` | `gen3.json` | rede |
| `npm run nds` | `nds.json` | rede |
| `npm run texts` | `ability-text.json` | rede |
| `npm run textos` | `textos/` (veja [Dex geral](#dex-geral)) | nada |
| `npm run do-dia` | `do-dia.json` (lista embaralhada do Pokémon do dia; `npm run dados` também a refaz) | nada |
| `npm run texts-pt` | `move-text-pt.json`, `ability-text-pt.json` | ROM do Quetzal PT-BR |
| `npm run quetzal` | `quetzal.json`, `quetzal-learn.json`, `quetzal-teach.json` | ROM do Quetzal e rede |
| `npm run quetzal-wild` | `quetzal-wild.json` e os mapas em `maps/` | ROM do Quetzal |
| `python3 -I tools/quetzal-legend-rules.py` | `quetzal-legend-rules.json` | ROM do Quetzal Alpha 9 v1 |
| `npm run unbound` | `unbound.json`, `unbound-learn.json` | ROM do Unbound e rede |
| `npm run soulgold` | `soulgold.json`, `soulgold-learn.json`, `soulgold-teach.json`, `soulgold-ability-text.json` | ROM do SoulGold e rede |
| `npm run expansion -- imperium` ou `journey` | `<jogo>.json`, `<jogo>-learn.json`, `<jogo>-teach.json`, `<jogo>-ability-text.json`; os números das formas ficam em `tools/expansion-forms.json` | ROM do jogo e rede |
| `npm run smogon` | `smogon/` | rede (`www.smogon.com`) |
| `node tools/build-spreads.mjs` | só `natures` e `spreads` nas tabelas de `smogon/`; reserva, com outro nível de corte | rede (GitHub) |
| `npm run refteams` | `refteams/` | rede |
| `npm run tourteams` | `tourteams/` | rede; `TOUR_DEBUG` mostra os tópicos recusados |

- A ROM vem do autor e fica em `fixtures/rom/`, que o git ignora. Os scripts que leem ROM acham as tabelas por assinatura e param sem gravar se algo não bater. Aceitam também o caminho: `npm run quetzal -- caminho.gba`.
- Sem mudança na fonte, o diff de um gerador tem só a data em `meta.generatedAt`. Se vier mais que isso, entenda por que antes de commitar.
- ROM nova do Quetzal: rode `quetzal`, `quetzal-wild`, `texts-pt` e o `quetzal-legend-rules.py`, nesta ordem.

## Dados do Smogon

As páginas do Smogon não declaram licença, e os sets são dos autores. Só entra **dado derivado**: frequências, papéis, tipos de golpe. Nunca o set copiado.

- Formato por jogo: `FORMATS` em `src/builder/smogon.js` (estatísticas) e em `src/builder/reference.js` (equipes).
- `gen8nationaldex` (Unbound) fica fixo em 2022-10, o último mês completo da Gen 8; a tabela de naturezas e EVs é do mês atual.
- Equipe de torneio só entra com prova: o replay da final mostra as 6 espécies e quem venceu. Quem não apareceu no jogo fica `hidden`, sem papéis inventados.
- Victory Road é só Doubles, e o montador é Singles: ele não usa esses times. Eles aparecem só na vitrine da Dex geral (abaixo). Os pokepastes dos tópicos não dizem a colocação e não são usados.

## Dex geral

`npm run mundiais` baixa do Victory Road a fase final do Mundial (Masters) e refaz `site/src/nacional/mundiais.json`. Mundial novo: acrescente o ano e a cidade em `ANOS`. Seniors e Juniors ficam de fora, porque são menores de idade.

- Os sets vão para `mundiais-sets.json`, da lista que o torneio abre aos adversários (`vrpastes.com` em 2026, `pokepast.es` antes), com o link dela. São fatos de um campeonato público; a regra "nunca o set copiado" acima vale para os sets do Smogon, que são dos autores.
- A lista quase nunca traz tudo: 2024 e 2025 não têm natureza nem EVs, 2026 tem natureza, e em 2023 só 12 dos 26 times têm natureza e EVs. O que falta fica vazio e a tela diz que não foi publicado. Nunca complete com o set mais comum.
- Três times de 2023 (1º, 12º e 13º) só existem como foto da tela do jogo: foram lidos à mão, em `DA_IMAGEM` no gerador.
- Atrás de um proxy, rode com `NODE_USE_ENV_PROXY=1`.

`npm run dados` baixa as fontes e refaz `site/src/nacional/`. `npm run textos` refaz só os textos, sem baixar nada: o `textos-completos.json` (o efeito por extenso, em inglês) e o `src/data/textos/`, que leva os mesmos textos à Dex do save.

Os textos de golpes e habilidades são os do Pokémon Showdown em todos os idiomas; valem também na Dex do save, na geração do jogo (Unbound usa a 8 e SoulGold a 9, com aviso de que a hack pode ter mudado o efeito). O texto do Quetzal fica no save dele e no que o Showdown não descreve; ele não existe em espanhol, e nesse idioma o save do Quetzal também usa o do Showdown, com o aviso. O português por extenso é traduzido por frase, em `site/src/dados/textos-completos-pt.json`. Se a fonte mudar uma frase, `npm test` acusa a tradução que sobrou e a página cai na frase curta: traduza a frase nova, apague a antiga e rode `npm run textos`, porque a Dex do save guarda uma cópia já montada (o teste acusa se ela ficar para trás).

**Espanhol**: é traduzido do português, e não do inglês, para os idiomas dizerem a mesma coisa. A tradução é por molde (`src/i18n/moldes.js`): números e nomes do jogo viram `#`, e uma frase vale para todos os textos iguais a ela. As descrições ficam em `site/src/dados/textos-es.json`; evolução e encontros únicos do Quetzal, em `src/i18n/es-dados.js`. Mudou uma frase em português? Mude o molde dela: `npm test` diz qual falta. Depois, `npm run textos`. Os nomes dos lugares do Quetzal vêm da ROM: `npm run quetzal-wild` grava `src/i18n/es-lugares.json`.

**Nomes do jogo em espanhol**: `npm run nomes-es` baixa os oficiais do PokeAPI (o commit de `site/src/nacional/fonte.json`) e grava `src/i18n/es-nomes.json`. O que a fonte não tem está em `A_MAIS`, no gerador, com o nome da WikiDex. Ele para se um nome tiver duas traduções. O que a hack criou não tem nome oficial e fica em inglês. As formas ("Heat", "Origin") estão em `src/i18n/nomes.js`.

- **`@pkmn/dex`** (dados do Pokémon Showdown, MIT): tipos, stats, habilidades, valores e efeito dos golpes, itens de batalha, Mega, Z-Move e Dynamax, em cada geração.
- **PokeAPI** (CSV num commit fixo, no topo do gerador): sprites, golpes aprendidos em cada jogo, número dos TMs e itens fora de batalha.
- **Mega nova**: o `@pkmn/dex` marca todas como futuras. A lista de liberados do Showdown (commit fixo, `SHOWDOWN` no gerador) diz quais já se usam em batalha: essas são confirmadas, e a habilidade tem de ser a mesma no PokeAPI. As outras ficam com `novo` e aparecem como "provável". Saiu mega nova? Atualize o commit e rode de novo.
- **Mega que vem de uma forma** (Floette, Zygarde): o `@pkmn/dex` liga a mega ao Pokémon comum. `DE_FORMA`, no gerador, aponta a forma certa, e ele para se o HP da mega for diferente do HP de quem se transforma.
- O gerador para se as duas discordarem em tipos ou stats, ou se faltar alguma das 1025 espécies.
- Golpes no mesmo nível seguem a coluna `order` do PokeAPI, que é a ordem do jogo (`site/tools/ordem-golpes.mjs`). A ordem das linhas do CSV não serve. O `dex.json` do save, usado só nos jogos oficiais, continua pelo número do golpe: o autor quis a mudança só na Dex geral.
- Golpes aprendidos vêm de um jogo por geração (`JOGOS`, no gerador); o seguinte da lista só vale para quem não está no primeiro.
- O competitivo usa as tabelas de `src/data/smogon/`, que existem para as gerações 3, 4, 5, 8 e 9; nas outras a aba não aparece. Na 9, o formato oficial de duplas vem primeiro e o National Dex é a segunda opção; o montador usa só o National Dex, porque os hacks misturam gerações.
- As funções (sweeper, wall…) saem das mesmas tabelas: principal com 50% ou mais de uso do golpe, item ou habilidade que a define, e "às vezes" de 25% a 50%. As tabelas dão a parte de cada opção em separado, e não sets inteiros: dois golpes comuns podem não andar juntos. Na 9, vale o National Dex e, para quem não está nele, Ubers e o oficial de duplas. Regra em `site/src/dados/funcoes-regras.js`.
- O formato oficial muda de nome a cada regulamento: troque em `tools/build-smogon.mjs` e em `site/src/dados/uso.js`. Nele os EVs são pontos, de 0 a 32 por stat e até 66 no total.
- O site não cita os jogos, só as gerações (pedido do autor): dentro da mesma geração, o nível de um golpe pode ser outro em outro jogo.
- Os métodos de evolução são só os dos jogos mais recentes: a fonte não guarda os antigos.

## Sprites

`public/sprites/pokemon/` tem os normais e os brilhantes do PokeAPI/sprites: 2.760 arquivos, 3,2 MB. Pokémon ou forma nova: clone o repositório e rode `npm run sprites -- <pasta>` (os comandos estão no topo de `tools/copiar-sprites.mjs`). `test/sprites.test.js` acusa espécie sem sprite.

## Saves reais nos testes

Ficam em `fixtures/`, só na máquina local. Sem o arquivo, o teste é pulado, e a saída do `npm test` diz quantos foram.

| Arquivo em `fixtures/` | O que tem |
|---|---|
| `PokemonQuetzalPtBrAlpha9v0.sav`, `PokemonQuetzalPtBrAlpha9v0-pc.sav` | Quetzal PT-BR; no segundo, Lucario e Basculegion foram para a BOX1 |
| `PokemonQuetzalPtBrAlpha9v0-3.sav` | Tyranitar e Scorbunny shinys na equipe, Serperior no PC |
| `quetzal-59h.sav`, `quetzal-60h.sav`, `quetzal-60h-haunter.sav`, `quetzal-7ins.sav` | tempo, dinheiro, insígnias e Pokédex conferidos na tela do jogo |
| `quetzal-en.sav`, `quetzal-en2.sav` | Quetzal em inglês: PC de 31 e de 21 bytes por Pokémon; o segundo está em Kanto |
| `quetzal-cmp-old.sav`, `quetzal-cmp-new.sav` | duas versões do mesmo save, para o histórico |
| `unbound-a.sav`, `unbound-b.sav`, `unbound-c.sav` | Unbound 2.1.1 (dois, valores no máximo) e 2.1.0 (11h48m) |
| `soulgold-a.sav`, `soulgold-b.sav` | SoulGold 1.0.5, começo do jogo |
| `heartsoul-a.sav`, `gen3evolved-a.sav`, `superemerald-a.sav` | Heart and Soul 2.0.6, Generation 3 Evolved 1.1.7 e Super Emerald 1.9.13, gravados pelo jogo no emulador, com o Pokémon inicial |
| `imperium-a.sav`, `journey-b.sav` | Emerald Imperium 1.3.1 e Journey 1.0.5, gravados pelo jogo no emulador; no segundo, os Pokémon do PC foram postos por nós |
| `emerald.sav`, `firered.sav`, `rs-a.sps`, `rs-b.sps` | Gen 3 oficial (`rs-a` é Sapphire, `rs-b` é Ruby) |
| `dp.duc`, `dppt.duc`, `hgss.duc`, `bw.duc`, `b2w2.duc` | DS; `dppt` é Platinum, `b2w2` é Black 2 |

Os do Quetzal também aceitam outro caminho por variável de ambiente (`QUETZAL_SAVE`, `QUETZAL_SAVE_PC`, `QUETZAL_SAVE_3`…, em `test/parser.fixture.test.js`).

## Conferir no próprio jogo

- `npm run diff-saves -- a.sav b.sav` compara dois saves do Quetzal bit a bit.
- `tools/gbarun.c` abre ROM e save no mGBA sem janela, aperta botões por roteiro e tira fotos da tela. Como compilar e usar está no topo do arquivo.
- `npm run test:jogo` faz isso sozinho para a edição de save, e lê os valores da tela ([EDICAO.md](EDICAO.md)).
