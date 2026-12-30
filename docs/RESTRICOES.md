# Restrições e armadilhas

Só o que já aconteceu ou foi decidido. Cada linha diz o que evitar e por quê. Armadilha nova entra aqui antes de a tarefa terminar.

## Leitura de saves

- **Ordem dos stats**: o save usa HP/Atk/Def/**Spe**/SpA/SpD (`STAT_ORDER`), e as tabelas de stats base, HP/Atk/Def/SpA/SpD/**Spe** (`BASE_ORDER`). Trocar uma pela outra não dá erro, só número errado.
- **Coincidência não confirma**: a primeira posição das insígnias do Quetzal batia com os saves que havia e estava errada. Confirme com mais de um save ou mudando o valor numa cópia e olhando o jogo.
- **PC do Quetzal**: cada seção tem 0xF80 bytes úteis, não 0xFF4. O erro só aparece em PCs que passam da primeira seção.
- **O registro do PC do Quetzal tem três tamanhos** (38, 31 e 21 bytes) e o save não diz qual: `pcFormat` testa os três.
- **Natureza no Quetzal** é `(PID & 0xFF) % 25`, não `PID % 25`.
- **Trocar a natureza no Quetzal não é somar no PID**: a soma passa do byte baixo, e o jogo mostra outra natureza e outro gênero. O pior é que o savDex não acusa, porque escolhe a natureza que fecha com os stats salvos. Use `pidWithNature` (`src/editor/quetzal.js`).
- **No Unbound, natureza, gênero, brilho, 1ª ou 2ª habilidade e letra do Unown saem do mesmo PID**: mudar uma pede um PID novo que mantenha as outras. Use `pidWith` (`src/editor/unbound.js`). O histórico reconhece o editado pela metade de cima do PID (`matchMons`).
- **A experiência por nível do Unbound não é a da fórmula em três curvas** (e o nível 1 pede 1, não 0): com a da fórmula, um Shedinja "de nível 70" ficaria com a do 69. Use `unboundExp`. A ROM tem duas tabelas; a do FireRed, em `0x253AE4`, não é a que o jogo usa.
- **O PP em `m.moves` da equipe do Quetzal é o base do golpe**, e não o que resta: `moveInfo` o sobrescreve em `describe.js`. Para o que resta, leia os bytes.
- **A curva de experiência do Quetzal não é a da fórmula**: a tabela da ROM sobe de 10 em 10 (`mediumSlow`).
- **Save editado é save válido**: com EVs mudados por fora, os stats salvos ficam antigos. `checkQuetzal` (`src/parser/load.js`) aceita qualquer valor entre EV 0 e EV 255; a conta exata recusava save real.
- **Ruby/Sapphire × Emerald**: `0xAC` da seção 0 pode ter valor também no Ruby/Sapphire. Usar só ele mostra o dinheiro errado.
- **Espécie "só de aparência" no Quetzal**: não filtre por essa marca direto; use `quetzalListed`. Sem ele somem Koraidon, Miraidon, Maushold, Squawkabilly, Tatsugiri e Dudunsparce.
- **ID interno × Dex Nacional nos hacks do expansion** (SoulGold e `EXPANSION_GAMES`): `dex` (`src/data/<jogo>.json`) lista números da **Dex Nacional**, e a posição em `species` é o ID interno. Compare com `row[2]`, nunca com o ID, e busque a espécie com `expansionSpecies`, não com `makeResolver`: já tirou 80 espécies do montador e deixou outras sem sprite.
- **Espécie do 899 em diante não tem ID igual ao da Dex Nacional no Quetzal**: só existe na tabela da ROM (`Q.species`). Um laço de 1 a 898 deixou 30 evoluções, como Meowscarada, fora do "Onde capturar"; use `natDe` (`src/dex/hunt.js`).
- **O giro dos setores muda a cada vez que se salva**: um hack de slot único (Emerald Imperium, 28 setores; Generation 3 Evolved, 18) passa pelo layout do Quetzal em alguns giros. Teste a identificação em todos eles (`turn`, em `test/helpers/make-expansion.js`), não só no primeiro save.
- **A versão do expansion não diz o formato do Pokémon**: o Journey usa um registro próprio de 68 bytes, o Imperium grava num slot só de 28 setores, o Super Emerald tira o checksum dos Pokémon do PC, e o Generation 3 Evolved tem nome de 12 letras, que empurra o TID e o tempo. Hack novo da família precisa ser conferido campo a campo no jogo ([formatos/expansion.md](formatos/expansion.md)).
- **IVs todos 31 são comuns** no Quetzal (item IV Max), e a assinatura de dois Pokémon pode coincidir. Pareie com `evolutionCheck`: sem ele, um Golisopod "evoluiu" para Goodra.

## Interface

- **Conquista nova vale para todos os jogos**: a lista é uma só, e a meta precisa ser alcançável em cada um deles jogando sozinho, sem troca nem evento. O autor recusou lista por jogo e conquista impossível. A exceção são a Pokédex e os lendários: a meta é uma porcentagem da Pokédex inteira do jogo, até 100%, mesmo que precise de troca. O autor recusou contar só o que dá para pegar sozinho, porque o total ficaria diferente do que o jogo mostra. Não troque o `id` de uma conquista: os troféus guardados no aparelho usam ele.
- **`src/app.js` tem trechos quase iguais** nas quatro abas da Dex. Uma substituição de texto já pegou a linha errada e deixou a Pokédex em "Carregando…", com todos os testes passando. Depois de mexer nele, abra as quatro abas no navegador.
- **`:is(input, textarea)` pesa mais no site gerado**: a geração acrescenta uma cópia com `:-webkit-any`, que vale como classe, e ela vence a regra seguinte de um dos elementos (`.f-campo textarea` ficava sem o espaço interno). Se uma regra depois muda só um dos elementos da lista, escreva os seletores separados por vírgula.
- **`display` no CSS vence o atributo `hidden`**: elemento com `display: grid` ou `flex` que se esconde precisa de uma regra `[hidden] { display: none; }`.
- **`.win` define `position: relative`**: o diálogo `.sheet` precisa manter `position: fixed`, senão a página rola até ele.
- **Link para a tela inicial é `/#inicio`**, não `/`: abrir o site em `/` leva a ela, mas recarregar ou voltar a `/` mostra o save (`src/ui/abertura.js`).
- **Aba reaberta pelo navegador chega como `back_forward`**, igual ao botão Voltar. O que separa as duas é `navigation.activation.from`, vazio na reaberta (conferido no Chromium do computador; em Android, não).
- **`location.hash = ''` rola a página ao topo** depois do `popstate`. Para voltar a um lugar da página sem `#`, use `history.pushState` e chame quem mostra a tela.
- **Seletor de arquivo sem `accept`**: no Android, filtrar por `.sav` deixa o arquivo cinza.
- **A referência guardada do arquivo pode morrer**: num Android real (Soul Browser), o savDex gravou o save e, depois de o jogo ser aberto num emulador, não achou mais o arquivo. A causa exata não foi confirmada. Quem lê ou grava pela referência precisa de um caminho para a pessoa escolher o arquivo de novo.
- **Ícones de menu presos num commit** (`ICON_COMMIT` em `src/ui/sprites.js`): o PokeAPI apagou a pasta na versão atual. Não aponte para `master`.
- **O GitHub recusa imagens por um tempo** (429) quando são muitos pedidos, e a recusa vem com validade de 5 minutos, então o navegador pode guardá-la. Pedir de novo usa `cache: 'reload'`, um por vez e com espera (`criarRepetidor`, em `src/ui/sprites.js`). Um 429 não quer dizer que o arquivo falta: isso é o 404.
- **Cada cor tem um sentido** (`:root` em `src/styles/main.css`): azul (`--accent`, e `--accent-t` em link) é ligado ou escolhido, nunca aviso; o vermelho de Poké Ball (`--poke`) fica nas barras, no logo e no ponto de Novidades; aviso e "provável" são pêssego (`--warn`); verde (`--ok`) é sucesso, HP e resistência; `--bad` é erro e fraqueza. Em texto, use a versão `-t`: no claro, a cor cheia não chega a 4,5 de contraste sobre `--win-2`. `--edge` é só borda, não serve de fundo com texto.
- **`background_color` do manifest** é igual ao fundo do ícone; outra cor mostra um quadrado na abertura do app instalado.
- **As janelas do rodapé não podem virar `.html`**: o service worker responde a página inicial em toda navegação, menos em `/dex/`. Quem já visitou o site continua com o service worker antigo até ele se atualizar: a exceção de uma página nova precisa ir ao ar antes da página.
- **A numeração de golpes do app não é a oficial** nos golpes da geração 8 (é a do pokeemerald-expansion). Usar `src/data/move-text-pt.json` com o número do Showdown ou do PokeAPI troca as descrições sem erro nenhum: ligue pelo nome.
- **18 golpes de Hisui (Stone Axe, Wave Crash…) contam como da geração 9 no `@pkmn/dex`**, mas o PokeAPI os lista em Pokémon da 8. `na(valores, 8)` devolve `null` neles: quem lê os valores de um golpe da lista de um Pokémon precisa tratar isso (a página inteira parava).
- **O índice de itens do PokeAPI é o da tabela interna do jogo**: conta itens que a geração não usa mais (Mega Stones na 8). Não serve sozinho para dizer que um item aparece no jogo.
- **A página do save é redesenhada a cada edição** (`mostrarMudancas`, em `src/app.js`), num `state` novo. O que só existe em `state` precisa passar de um para o outro ali.
- **O save de exemplo não mostra tudo**: "O que mudou" e "Equipes salvas" só aparecem com save aberto como arquivo. Para revisá-las, gere dois saves com `buildDemoSave` (`src/demo/demo.js`) e abra pelo `#file`.
- **Fundo que acompanha conteúdo não usa porcentagem da altura.** A faixa do card da equipe era 34% do card: com a barra de HP ou letra maior o card crescia e o nome saía dela. Prenda ao elemento de cima, em px.
- **Janela e botão desenham a borda com `--b`**, que é a cor do próprio fundo. Mudou o fundo de um `.win`, `.btn` ou `.fold > summary`? Mude `--b` junto, senão sobra um contorno de outra cor.
- **Medida igual nos dois estilos**: a Fredoka usa `size-adjust` para ocupar perto do espaço da Silkscreen. Mudança de tela é conferida no Pixelado e no Arredondado.
- **`clip-path` corta o que fica por fora**: em elemento com `--degrau`, sombra e contorno externos somem. O foco do teclado precisa de `outline-offset` negativo.
- **`window.innerWidth` conta a barra de rolagem**, que ocupa cerca de 16 px no Windows e zero no celular e no Chromium do Playwright. Conta de largura usa `document.documentElement.clientWidth`: o painel da Dex encostava na lista só no computador do autor.
- **Faixa de ponta a ponta sem `100vw` em caixa**: no Windows ele inclui a barra de rolagem, e um `::before` mais largo cria rolagem lateral. A do Pokémon usa `border-image` com `fill`, que pinta para fora sem contar na largura.
- **Peça que aparece na página e na janela do save mede a própria largura** (`@container`), e não a da tela (`@media`): a janela do save é estreita mesmo num monitor largo, e o Versus de computador saiu espremido nela. Confira a peça na janela também em 1280 px.
- **`site/src/estilo.css` também carrega na página do save.** Regra só da Dex geral para uma peça que as duas usam (`Palco`, por exemplo) começa com `.dex-main`: sem isso, o topo largo da Dex geral desalinhou a janela do save.
- **`position: sticky` na Dex geral no computador** precisa descontar as duas linhas do cabeçalho (cerca de 122 px): com 68 px, o que gruda some atrás dele.
- **VT323 abaixo de `.78rem` sai borrada** (a grade dela pede 16 px reais, e o `size-adjust` já conta), pior ainda em negrito ou com `opacity`. Texto pequeno em `var(--body)` usa `.78rem` ou mais e `--muted`.
- **Tema claro usa `color-scheme: only light`.** Só `light` deixa o modo escuro forçado do Android repintar o tema: fundo escuro com contorno claro. Para reproduzir, use `Emulation.setAutoDarkModeOverride` do Chromium.
- **`env(safe-area-inset-*)` só no iPhone** (`--safe-*` em `main.css`, `viewport-fit=cover` em `main.js`). Há navegador de Android que informa a altura das barras mesmo já deixando a página fora delas, e a sobra aparecia em dobro.
- **Mudou tamanho de letra? Compare com a versão anterior** em 360, 393 e 1280 px, nos dois temas, com nome de 12 letras e Pokémon ferido: é onde o texto corta ou encosta no vizinho.
- **Texto novo? Confira em espanhol a 360 px.** É o idioma mais comprido ("Movimientos", "Potencia", "Dex general"): em colunas de largura igual, ele encosta no vizinho mesmo quando cabe em 393 px. Os ajustes ficam em `:lang(es)`, em `src/styles/main.css` e `site/src/estilo.css`.
- **Em espanhol, o nome que aparece não é o dos dados.** O Preact troca o nome ao desenhar (`src/pecas/nomes-na-tela.js`), então o componente recebe e compara o inglês. O que não passa por ele (canvas, `<title>`) chama `nome` ou `nomesEm`; forma ("Ice") chama `nomeForma`, senão vira o tipo. Texto escrito pela pessoa entra em `pouparApelidos` ou num elemento com `translate="no"`: sem isso, um Pokémon chamado "Ghost" apareceria como "Fantasma". Termo do competitivo que começa com nome de golpe ("Revenge killer") precisa de exceção em `src/i18n/nomes.js`.

- **Script embutido na página precisa da marca dele na CSP**: `site/publicar.mjs` calcula e põe em `_headers` ao gerar. O servidor local não aplica a regra: script que só falha na prévia do Cloudflare costuma ser isso.
- **Dados novos na página de um Pokémon, golpe, habilidade ou item da Dex geral** precisam entrar também em `site/src/dados/pacotes.js`; senão a página funciona na internet e sai incompleta sem ela.
- **Dados de muitas páginas não vão num arquivo só**: com 10 MB, o aparelho lia tudo a cada Pokémon aberto sem internet, e a tela demorava a aparecer. Por isso as partes (`PARTES`, em `site/src/chave.js`).
- **Parte interativa que só existe no aparelho (`client:only`) sai vazia do servidor**: ponha um `slot="fallback"` com o aviso de espera.
- **`t()` na Dex geral só dentro de função**: a geração do site faz as páginas de todos os idiomas no mesmo processo, e uma constante do módulo ficaria no idioma da primeira. Pelo mesmo motivo, toda página nova chama `usarIdioma(Astro.params)` antes de montar os dados, e o endereço vem de `raiz()`.
- **Lista nova com frases em `/dex/dados/`** precisa entrar em `COM_TEXTO` (`site/src/chave.js`); senão a Dex em outro idioma baixa a portuguesa.
- **Cada idioma soma umas 4.700 páginas**, e o Cloudflare Pages aceita 20 mil arquivos por site. Com três, mais os 2.760 sprites, são cerca de 17.100: um quarto idioma não cabe. Antes, tire as páginas prontas de algum lado ou junte os sprites em poucos arquivos.
- **Os idiomas estão escritos à mão em três lugares que não importam `src/i18n.js`**: `site/src/layouts/Base.astro` (scripts da página), `src/sw-template.js` e `site/publicar.mjs`. Idioma novo entra nos três.
- **Voltar pode mostrar a página de antes como estava**, sem rodar o `<head>` nem os scripts de novo. O Chrome avisa com `pageshow`, mas no Soul Browser (Android) a troca só aparecia ao recarregar: não conte com um aviso só. Escolha que vale para o site todo (hoje, estilo, tema e idioma) entra em `acompanharEscolhas` (`src/ui/config.js`).
- **`document.referrer` vem vazio no site publicado** (`Referrer-Policy: no-referrer`, em `public/_headers`), mas funciona no servidor local, que não aplica esse arquivo. Para saber de que página a pessoa veio, guarde no `sessionStorage` ao sair dela.
- **`functions/` só roda no Cloudflare**: no servidor local, `/api/pedidos` não existe e a tela diz que os pedidos estão fora do ar. A função é testada em `test/pedidos.test.js`, com o SQLite do Node no lugar do D1.
- **Não crie um `wrangler.toml` com `pages_build_output_dir`** só para ligar o banco: ele passa a valer no lugar das configurações do painel do Cloudflare.
- **ROM oficial e hack têm o mesmo código** (BPEE é do Emerald e do Quetzal): pela ROM dá para dizer a base, não se o save abre.
- **O `astro preview` manda `Vary: Origin`**, e sem internet o navegador não acha os códigos guardados. Teste o uso sem internet com um servidor de arquivos simples sobre o `dist/`.
- **Os nomes dos caches da Dex** (`qsv-dex-v1`, `qsv-dex-imagens-v1`, os dois `offline.json`) estão em `src/sw-template.js` e em `src/ui/dex-offline.js`. Mudou num, mude no outro.
- **Cartão ou linha tocável por inteiro** usa um link com `::after { inset: 0 }`. Não ponha `filter`, `transform` nem `position` no link, nem no estado `:active`: a área do link encolhe para o nome no meio do toque, e o clique se perde. O efeito de pressionado vai na caixa. `test/toque.test.js` confere; um lugar novo entra na regra comum de `src/styles/main.css`.
- **Habilidade que muda o dano recebido** precisa estar em `ABILITY_DEF` (`src/analysis.js`). `test/dano-habilidades.test.js` falha quando uma habilidade nova fala de dano e ninguém disse se ela entra na conta.

## Compatibilidade

- **Não renomeie** o banco `quetzal-save-viewer` (`src/ui/store.js`) nem o `format` do JSON exportado: quem já usa o app perderia o save guardado, o histórico e as equipes.
- **Host novo** (API, imagem, script) precisa entrar na CSP de `public/_headers`. O servidor local não aplica a CSP, então o erro só aparece na prévia do Cloudflare.
- **O aviso de Novidades só acende com data maior** que a última vista. Duas entregas no mesmo dia acendem uma vez só, e o autor aceita isso: não adiante a data para forçar o aviso. Datas até 2026-11-05 foram adiantadas assim e ficam como estão.

## Dados que faltam

- `src/data/soulgold-ability-text.json` está vazio: as habilidades próprias do SoulGold aparecem sem descrição até alguém rodar `npm run soulgold` com a ROM.
- `tools/quetzal-legend-rules-hk.json` (regras dos lendários de Hoenn e Kanto) foi extraído por um executor simbólico que **não está no repositório**. O script confere o arquivo contra a ROM, mas não o refaz: com ROM nova, a leitura recomeça.

## Já avaliado e recusado

Não proponha de novo sem fato novo.

- Montador num servidor: tiraria os dados do aparelho e quebraria o uso offline.
- Montador em Web Worker: o autor decidiu não fazer, porque o tempo total ficaria igual.
- Simulador de batalhas para medir equipes: media o jogador automático, não a equipe.
- "Comentar com IA" a equipe montada: repetia as contas do app com risco de errar golpe ou habilidade.
- Nota da equipe na tela, "Próximos passos" quando o card já mostra os golpes, opção "Sem lendários" e campo de pedido no montador: tirados a pedido do autor.
- Outras fórmulas para o valor dos stats base (`STAT_MODELS`): nenhuma melhor de forma comprovável.
- Feixe de busca maior (96): quase as mesmas equipes, por quatro vezes o tempo.
- Contar golpe do tutor como "aprende" sem escolher o moveset: piorava as equipes.
- Mapa de região desenhado pelo app: o autor preferiu o do jogo.
