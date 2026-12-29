# Arquitetura

Site estático (só duas partes rodam num servidor: a que recebe os pedidos de jogos, [PEDIDOS.md](PEDIDOS.md), e a que soma o uso, [USO.md](USO.md)), gerado pelo Astro a partir de `site/`, em duas partes que dividem cabeçalho, estilo e peças: a página inicial e do save (`/`), descrita aqui, e a Dex geral (`/dex/`), com uma página pronta para cada Pokémon, golpe, habilidade e item. `site/` tem as páginas; `src/` tem o app do save e as peças em Preact que servem às duas. O Preact é a única dependência de runtime. O alvo é o Chrome do Android em aparelho de entrada (Redmi Note 11), e disso saem duas regras: só carregar o que a pessoa abriu e só desenhar o que está visível.

## Módulos

| Camada | Onde | Papel |
|---|---|---|
| Entrada | `site/src/pages/index.astro` + `src/main.js` | A página sai pronta em português; o script é leve: tema, idioma, escolha do arquivo, compartilhamento do Android, páginas do rodapé, service worker. Importa `src/app.js` só quando há um save |
| Aplicação | `src/app.js` | Estado do save aberto (`state`), eventos, carga sob demanda dos pacotes |
| Leitura | `src/parser/` | Bytes → objeto. Não conhece a tela |
| Dados | `src/data/` | Tabelas geradas (ver [DADOS.md](DADOS.md)); `src/data/tables.js` junta as comuns |
| Telas | `src/save/`, os `.jsx` de cada pasta e `src/pecas/` | Componentes em Preact, testáveis no Node |
| Recursos | `src/pokedex/`, `src/movedex/`, `src/abilitydex/`, `src/dex/`, `src/builder/`, `src/ai/`, `src/history/`, `src/teams/`, `src/pages/` | Cada um é um pacote carregado ao abrir |
| Aparelho | `src/ui/store.js` | IndexedDB: cópia do último save, histórico (30 versões por save) e equipes salvas (20 por save) |
| Offline | `src/sw-template.js` + `site/publicar.mjs` | A geração faz `dist/sw.js`: `PRECACHE` (o essencial) na instalação e `LAZY` (o resto) no primeiro uso. A Dex geral está abaixo |

## Fluxo típico: abrir um save

1. `openBytes` em `src/main.js` recebe os bytes (seletor, arrastar, compartilhar ou cópia guardada) e chama `openSave` de `src/app.js`.
2. `extraTables` descobre se é DS, Quetzal, Unbound ou hack do expansion (`EXPANSION_GAMES`) e carrega só a tabela daquele jogo.
3. `loadSave` (`src/parser/load.js`) tira o embrulho do arquivo (`container.js`), identifica o formato e **confere a coerência antes de mostrar qualquer coisa**. A ordem de teste é: save state do DeSmuME (erro explicativo), DS, Quetzal, Unbound, Emerald Imperium e Journey, Gen 3 oficial, SoulGold. Se nada bate, lança `SaveError`; nunca devolve dado parcial.
4. O leitor do jogo lê os números crus e a função `describe*` dele os transforma no contrato abaixo.
5. `render()` monta os blocos `#grp-summary`, `#grp-party`, `#grp-pc` e `#grp-dex`. O PC desenha uma caixa por vez.
6. Se não for o exemplo, o save vai para o IndexedDB, é comparado com a versão anterior (`src/history/diff.js`) e as equipes salvas são localizadas nele.

Só a edição (`src/editor/`, carregada sob demanda) grava no arquivo da pessoa. Enquanto há mudança sem salvar, `state.buffer` e `state.original` são o arquivo aberto, e `state.data`, o save já com elas ([EDICAO.md](EDICAO.md)).

## Contratos

**Resultado de `loadSave`**: `{ data, T }`. `T` são as tabelas daquele jogo. `T.quetzal`, `T.unbound`, `T.expansion` ou `T.nds` existe só no jogo correspondente, e é por eles que o resto do código decide o que muda.

**`data`**: `{ trainer, warnings, summary, party, pc: { currentBox, boxCount, capacity, boxes }, game }`.

- `game.id` identifica o jogo (`quetzal`, `unbound`, `soulgold`…).
- `summary` pode ter `playTime`, `money`, `badges` e `dex`. **Campo não lido não existe**: não preencha com zero.

**Pokémon** (igual em todos os leitores; a referência é `describe` em `src/parser/describe.js`): `location`, `boxIndex`, `slot`, `speciesId`, `species` (`name`, `form`, `showdown`, `types`, `baseStats`, `abilities`, `spriteId`…), `nickname`, `level`, `exp`, `nature`, `ability`, `item`, `ball`, `shiny`, `gender`, `moves`, `ivs`, `evs`, `stats`, `statsCalculated`, `hp`, `ot`, `pid`. O que o formato não guarda vem `null` (no PC do Quetzal não há PID nem OT).

**Confiança**: `CONFIRMED`, `PROBABLE` e `UNKNOWN`, exportadas por `describe.js`. A tela e as exportações mostram o que não é confirmado.

**IDs**: `speciesId` é a numeração do jogo, não a Dex Nacional. Golpes usam os IDs do pokeemerald-expansion (`src/data/moves.json`); golpe próprio do Unbound ou dos hacks do expansion tem ID negativo. Dados de um golpe saem sempre de `moveInfo`, que aplica os valores do jogo.

**Golpes que aprende e evoluções**: `loadDex` em `src/app.js` devolve o mesmo formato para todos os jogos. Nos hacks vem da ROM; nos oficiais, do `dex.json`, e a tela marca como "provável".

**O mesmo Pokémon em dois saves**: `matchMons` em `src/history/diff.js`, usado pelo histórico e pelas equipes salvas. PID + OT onde existem; no Quetzal, uma assinatura (IVs, natureza, habilidade, bola, shiny, gênero).

**Exportação**: `src/export.js`. CSV com BOM e `;` (Excel em português), texto do Showdown e JSON.

## Interface

- **Dex**: Pokédex, Golpes, Habilidades e Montar são abas de uma área de tela inteira (`#grp-dex`). O endereço diz a aba (`DEX_HASH`): entrar cria um passo no histórico, trocar de aba não, e o Voltar do Android sai.
- **Detalhes**: um único `<dialog id="detail">` serve ao Pokémon do save, à espécie, ao golpe, à habilidade e aos cards do montador. A partir de 1100 px, o detalhe da Pokédex abre como painel ao lado (`openSide`).
- **Descrições ao tocar**: as peças de `src/pecas/Dica.jsx` marcam o que se toca e `src/ui/tips.js` mostra o balão. Explicação longa vai num `Info` (ⓘ).
- **Estilo**: tudo em `src/styles/main.css`, com variáveis de cor para claro e escuro. `var(--pixel)` em botões, abas, títulos, rótulos e números; fonte do sistema no texto corrido. O estilo Arredondado é `src/styles/redondo.css`, que só vale com `data-estilo="redondo"` no `<html>` e troca fonte, cantos e barras. Um script no `<head>` aplica estilo e tema salvos antes da primeira pintura; `src/ui/config.js` cuida das trocas. O significado de cada cor está no [DESIGN.md](../DESIGN.md).
- **Imagens**: os sprites normais e brilhantes ficam em `public/sprites/`, com o GitHub (PokeAPI/sprites) de reserva; ícones de menu, insígnias e itens vêm do GitHub por URL. Sem nenhum dos dois, silhueta (`src/ui/sprites.js`).
- **Texto**: todo texto passa por `t('texto em português')`. A chave é o próprio texto; a tradução fica em `src/i18n/en.js` e `src/i18n/es.js`, com as mesmas chaves na mesma ordem. No texto fixo da página inicial, `data-i18n` e `data-i18n-attr`. As páginas da Dex geral saem prontas em cada idioma (`site/src/idioma.js`): as descrições em inglês são as frases originais da fonte, e as em espanhol saem das em português ([DADOS.md](DADOS.md)). Os dados do parser ficam em português e são traduzidos ao mostrar. Os nomes do jogo ficam em inglês em todos os dados e contas; em espanhol, `src/pecas/nomes-na-tela.js` troca o nome na hora de desenhar. Busca e ordem alfabética usam `nomesDaBusca` e `porNome`, de `src/i18n.js`.

## Dex geral sem internet

- Página da Dex vem da internet; sem ela, ou se passar de 4 segundos, abre a cópia da que já foi vista (até 80, só da versão atual do site).
- "Guardar a Dex" (Configurações e página Mais) pede ao service worker os arquivos de `dist/dex/offline.json`, feito por `site/publicar.mjs`: listas, dados e códigos. São cerca de 150 arquivos, e não as mais de 4 mil páginas: a página de um Pokémon, golpe, habilidade ou item é montada na hora por `/dex/avulsa/`, com os dados dos pacotes de `site/src/dados/pacotes.js`.
- Quem guardou recebe só o que mudou quando o site muda. Os sprites e ícones (`imagens.json`) vêm depois: os que falharem não impedem o uso e são tentados de novo. Brilhantes e imagens de itens ficam de fora.
- Sem nenhuma das duas, abre `/dex/sem-internet/`.

## Peças em Preact

- Componente que serve ao save e à Dex geral fica em `src/pecas/` e usa `t()`. Na Dex geral, que só tem português, `t()` devolve o próprio texto.
- O que se toca recebe `abre`: `{ href }` na Dex geral, onde cada Pokémon tem página, e `{ onClick }` no save, onde abre a janela do detalhe.
- `src/app.js` guarda o estado e carrega os pacotes; não monta HTML. Ele chama as funções `desenhar…` de cada recurso, que usam `montar` (`src/pecas/montar.js`). A mesma janela recebe telas diferentes, e `montar` limpa a anterior.
- A página do save (`Pagina`, em `src/save/Pagina.jsx`) é desenhada uma vez por save aberto; o que muda depois (caixa, busca, tipo tocado) é estado do componente. O que mudou e as equipes salvas são elementos que `src/app.js` preenche nela. O Montar equipe recebe de `src/app.js` as funções que carregam o montador e a IA (`montador`), porque os dois são pacotes à parte.
- O que se baixa só ao abrir (evolução, golpes, lugares, competitivo) entra com `useCarregar` (`src/pecas/carregar.js`), que dá os dados, o erro e o aviso de espera.
- Importe o `pecas.jsx` junto do pacote do recurso, para o Preact não pesar em quem só abre o save.
- No teste, `preact-render-to-string` desenha o componente no Node.

## Como criar um recurso novo

Molde: a Dex de habilidades (`src/abilitydex/` e `DEX_LISTS` em `src/app.js`).

1. Crie a pasta com um `view.js` de funções puras (uma monta as linhas a partir de `data` e `T`, outra filtra) e um `pecas.jsx` com as telas em Preact, que já escapa o texto.
2. Desenhe a janela vazia em `src/save/Pagina.jsx` e ligue os eventos em `src/app.js`, com o pacote carregado ao abrir:
   ```js
   let mod = null;
   const load = () => (mod ||= import('./pasta/view.js').catch(e => { mod = null; throw e; }));
   ```
   O `catch` permite tentar de novo depois de uma falha de rede.
3. Depois de cada `await`, confira se o save ainda é o mesmo (`const cur = state; … if (state !== cur) return;`).
4. Se for lista com filtros, monte com as peças de `src/pecas/base.jsx` e `src/pecas/Linhas.jsx`, e o detalhe com `BarraDoDetalhe` (`src/save/pecas.jsx`) e os grupos de `src/pokedex/DoSave.jsx`.
5. Traduza em `src/i18n/en.js` e `src/i18n/es.js` e desenhe a tela nova em inglês no teste do recurso (molde: `test/abilitydex.test.js`).
6. Teste as funções puras com um save sintético e confira a tela no navegador.
7. Atualize [MAPA.md](MAPA.md) e as Novidades.

## Como suportar um jogo novo

O jogo é decidido em vários pontos. Passe por todos:

- **Leitura**: um leitor em `src/parser/` com a função `describe*`, a detecção e o `SUPPORTED` em `src/parser/load.js`, `extraTables` em `src/app.js` e a lista de jogos de `src/jogos.js`.
- **Golpes e evoluções**: `loadDex`, `dexKey` e `ROM_LEARN` em `src/app.js`; `src/ui/dex.js`; `src/ui/evo-rom.js`; `evolutionCheck` em `src/history/diff.js`.
- **Dex**: `src/pokedex/entries.js`, `gameMoves` em `src/movedex/view.js`, `src/dex/missing.js`, `ERA` em `src/ui/tips.js`.
- **Montador e IA**: `gameSpecies` em `src/builder/threats.js`; `FORMATS` em `src/builder/smogon.js` e em `src/builder/reference.js`; `GAME_GEN`; `MEGA_GAMES` em `src/ui/render.js`; `src/ai/evolve.js`; `src/ai/free.js`; `GAME_CONTEXT` em `src/ai/prompt.js`; a lista de jogos em `src/ai/index.js`.
- **Testes e documentos**: um gerador de save em `test/helpers/`, um arquivo em [formatos/](formatos/) e, se houver ROM, um gerador em `tools/`.
