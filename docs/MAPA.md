# Mapa: funcionalidade → onde fica

Os caminhos são o ponto de entrada; siga os imports. Nomes entre parênteses são funções ou elementos para buscar.

## Abrir e ler o save

| Funcionalidade | Onde fica |
|---|---|
| Tela inicial, textos fixos | `site/src/pages/index.astro` |
| Jogos suportados, com busca | `src/pecas/ListaDeJogos.jsx`; a lista e a conta, em `src/jogos.js` |
| Cabeçalho, `<head>` e ícones, iguais no save e na Dex geral | `site/src/layouts/Base.astro`, `site/src/pecas/Icones.astro`; os desenhos, um por estilo, em `site/src/pecas/icones.js` (os de `SO_DO_GUIA` só entram nas páginas de Estratégias e de Funções; destes, os de `DAS_FUNCOES` entram também na página de cada Pokémon) |
| Alternador Save / Dex geral (ida e volta) | `site/src/layouts/Base.astro` (`.troca`), `src/main.js` (`voltaDaDex`) |
| Começar na tela inicial ao abrir o site ou o app instalado | `src/ui/abertura.js`, usado em `src/main.js` e nos layouts `Base.astro` e `Dex.astro` |
| Voltar à tela inicial pelo logo (`#inicio`), com o save aberto por trás | `site/src/layouts/Base.astro` (`.brand`), `src/main.js` (`mostrarInicio`) |
| Pokémon do dia | `src/Inicio.jsx`; a escolha pela data, em `src/inicio.js`; a lista, em `src/data/do-dia.json` |
| Busca geral da Dex (lupa no topo da Dex geral e campo da tela inicial) | `src/pecas/BuscaGeral.jsx`; as contas, em `src/busca.js`; os nomes, em `nomesDeTudo` (`site/src/dados/dex.js`), `jogadores` (`site/src/dados/times.js`) e `nomesDasEstrategias` (`site/src/dados/estrategias.js`) e `nomesDasFuncoes` (`site/src/dados/funcoes.js`) |
| Escolher, arrastar, reabrir e "Atualizar" o save | `src/main.js` (`pickFile`, `refreshSave`) |
| Receber o save pelo Compartilhar do Android | `public/manifest.webmanifest`, `src/sw-template.js`, `src/main.js` |
| Identificar o jogo e recusar arquivo inválido | `src/parser/load.js` |
| Tirar o embrulho de `.sps` e `.duc` | `src/parser/container.js` |
| Ler o Quetzal | `src/parser/save.js` (cru), `src/parser/describe.js` (nomes) |
| Ler Unbound / SoulGold | `src/parser/unbound.js` / `src/parser/soulgold.js` |
| Ler Emerald Imperium, Journey, Heart and Soul, Generation 3 Evolved, Super Emerald; nomes e espécies de todo hack do expansion | `src/parser/expansion.js`; tabelas sob demanda, `src/data/expansion-pacotes.js` |
| Ler Gen 3 oficial / DS | `src/parser/gen3.js` / `src/parser/nds.js` |
| Stats, natureza, Hidden Power | `src/parser/stats.js`, `src/parser/natures.js` |
| Texto dos jogos de GBA | `src/parser/charset.js` |
| Aviso de erro ao abrir | `src/Janelas.jsx` |
| Save de exemplo | `src/demo/demo.js` |
| "Seu save funciona?" (`#funciona`): conferir save ou ROM e pedir suporte | `src/pedido/Tela.jsx`; o que se tira do arquivo, em `src/pedido/arquivo.js`; quem abre, `mostrarFunciona` em `src/main.js` |
| Relatar um bug (`#bug`) e sugerir um recurso (`#ideia`) | `src/pedido/Recado.jsx`; os tamanhos, em `src/pedido/limites.js`; as peças que divide com o pedido de jogo, em `src/pedido/pecas.jsx`; quem abre, `mostrarFunciona` em `src/main.js` |
| Receber e guardar pedidos de jogos, bugs e sugestões | `functions/api/pedidos.js`, `functions/api/recados.js`, `functions/comum.js`; tabelas em `tools/pedidos.sql` e `tools/recados.sql` ([PEDIDOS.md](PEDIDOS.md)) |

## Página do save

| Funcionalidade | Onde fica |
|---|---|
| Resumo: tempo, dinheiro, insígnias, Pokédex | `src/parser/summary.js`, `src/save/Pagina.jsx` (`Treinador`, `Resumo`) |
| Equipe e análise de fraquezas e cobertura | `src/save/Pagina.jsx` (`Equipe`, `Analise`), `src/analysis.js` |
| PC: caixas, busca e filtros | `src/save/Pc.jsx`, `src/search.js` |
| Detalhe do Pokémon | `src/save/Detalhe.jsx` |
| Cartão da equipe, a equipe em blocos, linha das listas, gênero, selo, barra do detalhe e das janelas, botão de copiar | `src/save/pecas.jsx` |
| Evolução e golpes que aprende, em cada jogo | `src/pokedex/Aprende.jsx`; as contas, em `src/ui/dex.js` e `src/ui/evo-rom.js` (hacks) |
| O que mudou e histórico | `src/history/` (telas em `Mudancas.jsx`) |
| Equipes salvas | `src/teams/` (telas em `Equipes.jsx`) |
| Imagem da equipe | `src/ui/team-image.js` |
| Janela da imagem pronta, com Compartilhar e Baixar | `src/save/ImagemParaEnviar.jsx`; quem abre, `abrirImagem` em `src/app.js` |
| Conquistas: quadro, janela e detalhe | `src/conquistas/Conquistas.jsx`; a lista, as metas e as contas, em `src/conquistas/contas.js`; os troféus guardados, em `src/conquistas/guardadas.js` |
| Conquistas: ícones e imagem para compartilhar | `src/conquistas/icones.js`, `src/conquistas/imagem.js` |
| Exportar CSV, Showdown e JSON | `src/save/Pagina.jsx` (`Exportar`), `src/export.js`, `src/ui/io.js` |
| O que falta na Pokédex (`#dex-falta`): Evoluir, Capturar e Por lugar | `src/dex/Falta.jsx`, `src/dex/PorLugar.jsx`; as contas, em `src/dex/missing.js` (o que falta), `src/dex/evoluir.js` (quem já pode evoluir) e `src/dex/hunt.js` (onde capturar) |

## Dex

| Funcionalidade | Onde fica |
|---|---|
| Área, abas e endereço | `src/app.js` (`openDexArea`, `applyDex`), `src/save/Pagina.jsx` (`AbasDaDex`) |
| Lista de espécies de cada jogo | `src/pokedex/entries.js` |
| Lista e filtros de espécies | `src/pokedex/Lista.jsx`; as contas, em `src/pokedex/view.js` |
| Detalhe e comparação de espécies | `src/pokedex/pecas.jsx` |
| Quem do save tem ou aprende, e grade de espécies | `src/pokedex/DoSave.jsx` |
| Onde encontrar, com mapa (Quetzal) | `src/pokedex/Lugares.jsx`; as contas, em `src/pokedex/wild.js`; os mapas, em `src/data/maps/` |
| Uso no competitivo | `src/pokedex/Uso.jsx`; as contas, em `src/pokedex/usage.js` |
| Golpes | `src/movedex/pecas.jsx`; as contas, em `src/movedex/view.js` |
| Habilidades | `src/abilitydex/pecas.jsx`; as contas, em `src/abilitydex/view.js` |
| Montar equipe | `src/builder/` ([MONTADOR.md](MONTADOR.md)); a janela em `Janela.jsx`, o resultado e a escolha em `Telas.jsx` |
| Com IA | `src/ai/`; a resposta, o cartão do membro e a confirmação em `Telas.jsx` |

## Dex geral (`/dex/`)

Todos os Pokémon, golpes, tipos, habilidades, naturezas e itens dos jogos oficiais, e times de torneio, com seletor de geração (1 a 9). Não lê save nem usa os dados das hackroms; de `src/` reaproveita o estilo, os sprites, a conta de stats, as traduções e as peças de `src/pecas/`.

| Funcionalidade | Onde fica |
|---|---|
| Tabelas por geração (geradas, não editar) | `site/src/nacional/` |
| Gerador das tabelas (`npm run dados`) | `site/tools/gerar-dados.mjs` |
| Ordem dos golpes do mesmo nível | `site/tools/ordem-golpes.mjs` |
| Efeito por extenso em inglês, do Showdown (`npm run textos`) | `site/tools/gerar-textos.mjs` → `site/src/nacional/textos-completos.json`; o que fica à vista e o "Ver mais", `src/pecas/Efeito.jsx` |
| Montagem das páginas, listas e "O que mudou" | `site/src/dados/dex.js` |
| Tradução do efeito por extenso, frase por frase | `site/src/dados/textos-completos-pt.json`, lido por `textos-completos-pt.js` |
| Tradução da frase curta (listas e "O que mudou") e dos métodos de evolução | `site/src/dados/textos-pt.js`, `site/src/dados/evolucao.js` |
| Descrições dos itens em português | `site/src/dados/itens-pt.js` |
| Competitivo (estatísticas do Smogon por geração) | `site/src/dados/uso.js`, `site/src/ilhas/Uso.jsx` |
| Página de Mega e Primal (o Gigantamax fica na do Pokémon) | `site/src/ilhas/Mega.jsx`, `paginaMega` em `site/src/dados/dex.js` |
| Vizinhos da lista no topo das páginas de Pokémon e de Mega | `site/src/ilhas/palco.jsx` |
| Versus (dois Pokémon lado a lado) | `site/src/ilhas/Versus.jsx`, `linhasVersus` em `site/src/dados/dex.js` |
| Tipos, um ou dois combinados | `site/src/ilhas/Tipos.jsx`, `site/src/dados/tipos-combinados.js` |
| Times (Mundial e finais do Smogon) | `site/src/ilhas/Times.jsx`, `site/src/dados/times.js` |
| Estratégias (guia de times de clima, terreno, Trick Room…) | `site/src/ilhas/Estrategias.jsx`; os textos em `site/src/dados/estrategias-dados.js`, os times de exemplo em `estrategias-times.js` e o inglês e o espanhol em `estrategias-textos.json`; `estrategias.js` junta tudo e confere os times por geração |
| Funções dos Pokémon (guia de sweeper, wall, pivô…; etiquetas no topo da página do Pokémon e cartão na aba Competitivo) | `site/src/ilhas/Funcoes.jsx`; a regra que decide as de cada um pelo uso no Smogon, em `site/src/dados/funcoes-regras.js`; os textos do guia em `funcoes-dados.js`, o inglês e o espanhol em `funcoes-textos.json`; `funcoes.js` junta tudo |
| Gerador dos times do Mundial (`npm run mundiais`) | `site/tools/gerar-mundiais.mjs` |
| Partes da Dex geral (no computador, dentro do cabeçalho; no celular, numa barra embaixo); no celular, as que não cabem ficam em "Mais" | `site/src/layouts/Dex.astro`, `site/src/pages/dex/[...lang]/mais/` |
| Dano recebido em cada geração | `site/src/dados/dano.js` |
| Gerações dos filtros | `site/src/geracoes.js` |
| Páginas e listas em JSON | `site/src/pages/dex/[...lang]/` |
| Endereço da Dex no site | `src/ui/raiz.js` |
| Páginas em português (`/dex/`), em inglês (`/dex/en/`) e em espanhol (`/dex/es/`) | `site/src/idioma.js`, `site/src/pages/dex/[...lang]/`; a ida para o idioma escolhido, em `site/src/layouts/Base.astro` |
| Textos de cada idioma que o aparelho recebe | `site/src/pages/assets/` |
| Sem internet: qualquer página, montada com os dados guardados | `site/src/pages/dex/[...lang]/avulsa/`, `site/src/ilhas/Avulsa.jsx`, `site/src/dados/pacotes.js` |
| Contorno da página enquanto ela é montada sem internet | `site/src/pecas/Espera.jsx`, `site/src/pages/dex/[...lang]/avulsa/` |
| Aviso de página que não está guardada | `site/src/pages/dex/[...lang]/sem-internet/` |
| Partes interativas e geração escolhida | `site/src/ilhas/` |

## Peças em Preact, iguais no save e na Dex geral

| Peça | Onde fica |
|---|---|
| Stats base em barras | `src/pecas/StatsBase.jsx`; as contas, em `src/ui/stats-barra.js` |
| Dano recebido, com a escolha da habilidade | `src/pecas/DanoRecebido.jsx` |
| Ícone (`Desenho`, `Sinal`), tipo, categoria, menu, busca, atalho, grade de tipos, abas, "Mostrar mais" | `src/pecas/base.jsx` |
| Linhas das listas (Pokémon, golpe, habilidade) e a miniatura de Pokémon | `src/pecas/Linhas.jsx` |
| Topo da página de um Pokémon (sprite, vizinhos, nome) e o botão Brilhante | `src/pecas/Palco.jsx` |
| Topo da página de um golpe | `src/pecas/TopoGolpe.jsx` |
| Dois Pokémon lado a lado: topo, frente a frente, stats, habilidades e dano | `src/pecas/Comparacao.jsx` |
| Ordem dos tipos | `src/pecas/tipos.js` |
| Gatilhos do balão de descrição | `src/pecas/Dica.jsx` |
| Balão de descrição | `src/pecas/Balao.jsx`, `src/ui/tips.js` |
| Linha evolutiva em cartões | `src/pecas/Evolucao.jsx` |
| Tabela de golpes que aprende | `src/pecas/ListaDeGolpes.jsx` |
| Blocos e parceiros do competitivo | `src/pecas/Uso.jsx` |
| Configurações | `src/pecas/Config.jsx`; as trocas, em `src/ui/config.js` |
| Guardar a Dex geral para usar sem internet | `src/pecas/DexOffline.jsx`, `src/ui/dex-offline.js` |
| Desenhar uma tela numa janela, trocando a anterior | `src/pecas/montar.js` |
| Baixar dados ao abrir uma parte (com espera e erro) | `src/pecas/carregar.js` |

## Comum e publicação

| Funcionalidade | Onde fica |
|---|---|
| Português, inglês e espanhol | `src/i18n.js`, `src/i18n/en.js`, `src/i18n/es.js` |
| Espanhol dos textos que vêm das tabelas | descrições: `site/src/dados/textos-es.json`; evolução e encontros únicos do Quetzal: `src/i18n/es-dados.js`; lugares do Quetzal, da ROM: `src/i18n/es-lugares.json`; como funciona: [DADOS.md](DADOS.md) |
| Nomes do jogo em espanhol (golpes, itens, habilidades, naturezas, tipos, formas) | tradução: `src/i18n/nomes.js`; tabela: `src/i18n/es-nomes.json` (`tools/build-nomes-es.mjs`); troca em tudo o que o Preact desenha: `src/pecas/nomes-na-tela.js`; na Dex geral, a tabela chega por `site/src/pages/assets/[nomes].js.js` |
| Descrição de golpe e habilidade no save: qual texto vale em cada jogo | `src/ui/tips.js`; as tabelas, `src/data/textos/` (`site/tools/gerar-textos-do-save.mjs`) |
| Sprites, ícones e o que mostrar quando faltam | `src/ui/sprites.js`; as imagens, `public/sprites/` (`tools/copiar-sprites.mjs`) |
| Estilo Pixelado (base), claro e escuro | `src/styles/main.css` |
| Estilo Arredondado (só as diferenças) | `src/styles/redondo.css` |
| Guardar no aparelho | `src/ui/store.js` |
| Contagem de uso (jogos e funções, por dia) | `src/uso/contar.js`, `src/uso/eventos.js`; quem recebe, `functions/api/uso.js` e `tools/uso.sql` ([USO.md](USO.md)) |
| Privacidade, Termos e Novidades | `src/pages/content.js`, `src/pages/latest.js` |
| Offline, cache, service worker e regra de segurança dos scripts | `src/sw-template.js`, `site/publicar.mjs` |
| Geração do site e dos testes | `site/astro.config.mjs`, `vitest.config.js` |
| Cabeçalhos e CSP do Cloudflare Pages | `public/_headers` |
| Edição de save: os bytes | `src/editor/quetzal.js` e `unbound.js`, com o que é igual em `comum.js`; `jogos.js` escolhe o do save aberto ([EDICAO.md](EDICAO.md)) |
| Edição de save: telas e a ordem dos passos | `src/editor/Telas.jsx`, `src/editor/controle.jsx`; quem liga, `editar` e `mostrarMudancas` em `src/app.js` e `noArquivo` em `src/main.js` |
| Edição de save: antes e depois, golpes da espécie | `src/editor/mudancas.js` |
| Gravar no arquivo e desfazer | `src/editor/gravar.js`; a cópia do original, em `src/ui/store.js` (`guardarOriginal`) |
| Testes dentro do próprio jogo (`npm run test:jogo`) | `test-jogo/`: `emulador.js` abre a ROM, `tela.js` lê a tela, `quetzal.js` e `unbound.js` têm os roteiros; `vitest.jogo.config.js` |
| Testes no GitHub | `.github/workflows/ci.yml` |
| Logo do topo e ícones do app | `tools/make-icons.mjs` |
| Geradores de tabelas | `tools/` ([DADOS.md](DADOS.md)) |
| Trava contra publicar save, ROM ou arquivo de tipo desconhecido (commit, envio e `npm test`) | `tools/trava.mjs`, `.githooks/`, `test/trava.test.js` |
| Skills do agente: achar bugs (`diagnosing-bugs`), testes primeiro (`tdd`) e revisar telas (`impeccable`) | `.claude/skills/` |
| Apresentação do projeto no GitHub, em inglês, português e espanhol (mudou um, mude os outros) | `README.md` (inglês, o principal), `README.pt.md`, `README.es.md`; as imagens, em `docs/img/` |
| Decisões visuais e ajustes da `impeccable` | `DESIGN.md`, `.impeccable/config.json` |
| Protótipo original, fora do build | `reference/quetzal-viewer.html` |
