# Mapa: funcionalidade → onde fica

Os caminhos são o ponto de entrada; siga os imports. Nomes entre parênteses são funções ou elementos para buscar.

## Abrir e ler o save

| Funcionalidade | Onde fica |
|---|---|
| Tela inicial, lista de jogos, textos fixos | `index.html` |
| Alternador Save / Dex geral (ida e volta) | `index.html` (`.troca`), `src/main.js` (`voltaDaDex`), `prototipo-dex/src/layouts/Dex.astro` |
| Pokémon do dia | `src/inicio.js` (`DO_DIA`, `mostrarDia`) |
| Busca da Dex na tela inicial | `src/inicio.js`, `nomesDeTudo` em `prototipo-dex/src/dados/dex.js` |
| Escolher, arrastar, reabrir e "Atualizar" o save | `src/main.js` (`pickFile`, `refreshSave`) |
| Receber o save pelo Compartilhar do Android | `public/manifest.webmanifest`, `src/sw-template.js`, `src/main.js` |
| Identificar o jogo e recusar arquivo inválido | `src/parser/load.js` |
| Tirar o embrulho de `.sps` e `.duc` | `src/parser/container.js` |
| Ler o Quetzal | `src/parser/save.js` (cru), `src/parser/describe.js` (nomes) |
| Ler Unbound / SoulGold | `src/parser/unbound.js` / `src/parser/soulgold.js` |
| Ler Gen 3 oficial / DS | `src/parser/gen3.js` / `src/parser/nds.js` |
| Stats, natureza, Hidden Power | `src/parser/stats.js`, `src/parser/natures.js` |
| Texto dos jogos de GBA | `src/parser/charset.js` |
| Save de exemplo | `src/demo/demo.js` |

## Página do save

| Funcionalidade | Onde fica |
|---|---|
| Resumo: tempo, dinheiro, insígnias, Pokédex | `src/parser/summary.js`, `src/save/Pagina.jsx` (`Treinador`, `Resumo`) |
| Equipe e análise de fraquezas e cobertura | `src/save/Pagina.jsx` (`Equipe`, `Analise`), `src/analysis.js` |
| PC: caixas, busca e filtros | `src/save/Pc.jsx`, `src/search.js` |
| Detalhe do Pokémon | `src/save/Detalhe.jsx`, `src/ui/dex.js` (golpes que pode aprender) |
| Cartão da equipe, a equipe em blocos, linha das listas, gênero, selo, barra do detalhe e das janelas, botão de copiar | `src/save/pecas.jsx` |
| Linha evolutiva em cartões | `src/ui/evo-linha.js` (página do save); `Linha` em `prototipo-dex/src/ilhas/Especie.jsx` (Dex geral). O visual é um só, `.evo` em `src/styles/main.css` |
| Métodos de evolução dos hacks | `src/ui/evo-rom.js` |
| O que mudou e histórico | `src/history/` (telas em `Mudancas.jsx`) |
| Equipes salvas | `src/teams/` (telas em `Equipes.jsx`) |
| Imagem da equipe | `src/ui/team-image.js` |
| Exportar CSV, Showdown e JSON | `src/save/Pagina.jsx` (`Exportar`), `src/export.js`, `src/ui/io.js` |
| Pokédex: o que falta e Onde capturar | `src/dex/missing.js`, `src/dex/hunt.js` |

## Dex

| Funcionalidade | Onde fica |
|---|---|
| Área, abas e endereço | `src/app.js` (`openDexArea`, `applyDex`), `src/save/Pagina.jsx` (`AbasDaDex`) |
| Lista de espécies de cada jogo | `src/pokedex/entries.js` |
| Lista e filtros de espécies | `src/pokedex/Lista.jsx`; as contas, em `src/pokedex/view.js` |
| Detalhe e comparação de espécies | `src/pokedex/pecas.jsx` |
| Quem do save tem ou aprende, e grade de espécies | `src/pokedex/DoSave.jsx` |
| Onde encontrar, com mapa (Quetzal) | `src/pokedex/wild.js`, `src/data/maps/` |
| Uso no competitivo | `src/pokedex/usage.js` |
| Golpes | `src/movedex/pecas.jsx`; as contas, em `src/movedex/view.js` |
| Habilidades | `src/abilitydex/pecas.jsx`; as contas, em `src/abilitydex/view.js` |
| Montar equipe | `src/builder/` ([MONTADOR.md](MONTADOR.md)); a janela em `Janela.jsx`, o resultado e a escolha em `Telas.jsx` |
| Com IA | `src/ai/`; a resposta, o cartão do membro e a confirmação em `Telas.jsx` |

## Dex nacional (protótipo, `/dex/`)

Astro e Preact, com as dependências no `package.json` da raiz. Todos os Pokémon, golpes, tipos, habilidades, naturezas e itens dos jogos oficiais, e times de torneio, com seletor de geração (1 a 9). Não lê save nem usa os dados das hackroms; de `src/` reaproveita o estilo, os sprites, a conta de stats, as traduções e as peças de `src/pecas/`.

| Funcionalidade | Onde fica |
|---|---|
| Tabelas por geração (geradas, não editar) | `prototipo-dex/src/nacional/` |
| Gerador das tabelas (`npm run dados`) | `prototipo-dex/tools/gerar-dados.mjs` |
| Montagem das páginas, listas e "O que mudou" | `prototipo-dex/src/dados/dex.js` |
| Tradução dos efeitos e dos métodos de evolução | `prototipo-dex/src/dados/textos-pt.js`, `prototipo-dex/src/dados/evolucao.js` |
| Descrições dos itens em português | `prototipo-dex/src/dados/itens-pt.js` |
| Competitivo (estatísticas do Smogon por geração) | `prototipo-dex/src/dados/uso.js`, `prototipo-dex/src/ilhas/Uso.jsx` |
| Página de Mega e Primal (o Gigantamax fica na do Pokémon) | `prototipo-dex/src/ilhas/Mega.jsx`, `paginaMega` em `prototipo-dex/src/dados/dex.js` |
| Vizinhos da lista no topo das páginas de Pokémon e de Mega | `prototipo-dex/src/ilhas/palco.jsx` |
| Versus (dois Pokémon lado a lado) | `prototipo-dex/src/ilhas/Versus.jsx`, `linhasVersus` em `prototipo-dex/src/dados/dex.js` |
| Tipos, um ou dois combinados | `prototipo-dex/src/ilhas/Tipos.jsx`, `prototipo-dex/src/dados/tipos-combinados.js` |
| Times (Mundial e finais do Smogon) | `prototipo-dex/src/ilhas/Times.jsx`, `prototipo-dex/src/dados/times.js` |
| Gerador dos times do Mundial (`npm run mundiais`) | `prototipo-dex/tools/gerar-mundiais.mjs` |
| Abas da Dex geral; no celular, as que não cabem ficam em "Mais" | `prototipo-dex/src/layouts/Dex.astro`, `prototipo-dex/src/pages/mais/` |
| Dano recebido em cada geração | `prototipo-dex/src/dados/dano.js` |
| Gerações dos filtros | `prototipo-dex/src/geracoes.js` |
| Páginas e listas em JSON | `prototipo-dex/src/pages/` |
| Partes interativas e geração escolhida | `prototipo-dex/src/ilhas/` |
| Regra de segurança de `/dex/` | `prototipo-dex/csp.mjs` |

## Peças em Preact, iguais no save e na Dex geral

| Peça | Onde fica |
|---|---|
| Stats base em barras | `src/pecas/StatsBase.jsx`; as contas, em `src/ui/stats-barra.js` |
| Dano recebido, com a escolha da habilidade | `src/pecas/DanoRecebido.jsx` |
| Tipo, categoria, menu, busca, atalho, grade de tipos, abas, "Mostrar mais" | `src/pecas/base.jsx` |
| Linhas das listas (Pokémon, golpe, habilidade) e a miniatura de Pokémon | `src/pecas/Linhas.jsx` |
| Topo da página de um Pokémon (sprite, vizinhos, nome) e o botão Brilhante | `src/pecas/Palco.jsx` |
| Topo da página de um golpe | `src/pecas/TopoGolpe.jsx` |
| Dois Pokémon lado a lado | `src/pecas/Comparacao.jsx` |
| Ordem dos tipos | `src/pecas/tipos.js` |
| Gatilhos do balão de descrição | `src/pecas/Dica.jsx` |
| Desenhar uma peça numa janela que telas em texto também usam | `src/pecas/montar.js` |

## Comum e publicação

| Funcionalidade | Onde fica |
|---|---|
| Português e inglês | `src/i18n.js`, `src/i18n/en.js` |
| Descrição de golpe e habilidade ao tocar | `src/ui/tips.js` |
| Sprites, ícones e o que mostrar quando faltam | `src/ui/sprites.js` |
| Estilo Pixelado (base), claro e escuro | `src/styles/main.css` |
| Estilo Arredondado (só as diferenças) | `src/styles/redondo.css` |
| Configurações (estilo, tema e idioma), no save e na Dex nacional | `src/ui/config.js` |
| Guardar no aparelho | `src/ui/store.js` |
| Privacidade, Termos e Novidades | `src/pages/content.js`, `src/pages/latest.js` |
| Offline, cache e service worker | `src/sw-template.js`, `vite.config.js` |
| Cabeçalhos e CSP do Cloudflare Pages | `public/_headers` |
| Testes no GitHub | `.github/workflows/ci.yml` |
| Ícones do app | `tools/make-icons.mjs` |
| Geradores de tabelas | `tools/` ([DADOS.md](DADOS.md)) |
| Skills do agente: achar bugs (`diagnosing-bugs`), testes primeiro (`tdd`) e revisar telas (`impeccable`) | `.claude/skills/` |
| Decisões visuais e ajustes da `impeccable` | `DESIGN.md`, `.impeccable/config.json` |
| Protótipo original, fora do build | `reference/quetzal-viewer.html` |
