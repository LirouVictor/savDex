# Montador de equipes

`src/builder/` (contas, sem IA) e `src/ai/` (a parte opcional "Com IA"). Os comentários no topo de cada arquivo explicam o detalhe; aqui ficam as regras que atravessam mais de um arquivo e o motivo delas.

## Fluxo

1. `setupBuilder` em `src/app.js` ouve o botão `#builder-run`, carrega `src/builder/index.js`, os golpes do jogo (`loadDex`), a referência competitiva (`loadSmogon`) e as equipes de referência (`loadReferences`).
2. `runBuilder` chama `prepareBuild` (`build.js`): um Pokémon por espécie, o de nível mais alto, sem ovos, contado na forma evoluída final (`src/ai/evolve.js`) e na forma de batalha (com a megapedra).
3. Se alguma equipe de referência é compatível, `referenceTeams` adapta as melhores. Senão, `freeOptions` roda a montagem livre (`freeTeams`) e a tela avisa que ela não parte de uma equipe competitiva.
4. `resultsHtml` desenha a equipe escolhida, e `chooseTeam` adapta na hora outra que o jogador escolher na janela "Escolher equipe".

| Arquivo de `src/builder/` | Responsabilidade |
|---|---|
| `index.js` | Orquestra, escreve os textos e desenha o resultado |
| `build.js` | Entradas da busca, planos, nota (`scoreParts`), busca em feixe (`bestTeam`) |
| `moveset.js` | Os 4 golpes de cada Pokémon (`pickMoveset`) |
| `mechanics.js` | Combinações de habilidade × item × golpes (`RULES`; regra nova = linha nova) |
| `strategies.js` | Estratégias conhecidas (`STRATEGIES`) e papéis (`ROLE_TESTS`); estratégia nova = linha nova |
| `reference.js` | Equipes do Smogon e de finais de torneio adaptadas ao save |
| `smogon.js` | Duplas, golpes, itens, habilidades e spreads das estatísticas de uso |
| `spread.js` | Natureza e EVs do competitivo |
| `ideal.js` | "Ideal do competitivo × o que você tem" (só na montagem livre) |
| `threats.js` | Espécies do jogo (`gameSpecies`) e ameaças (só no teste de comparação) |
| `species-id.js` | Casa nomes de espécie entre o app e o Showdown |

## O que muda por jogo

| | Quetzal | SoulGold e os outros hacks do expansion | Unbound | Oficiais |
|---|---|---|---|---|
| Equipes de referência (`GAME_GEN`) | sim | sim | não | não |
| Escolha dos 4 golpes (`movesetMode`) | tutor e nível | TM, tutor e nível | não | não |
| Item e habilidade do competitivo | sim | sim | não | não |
| Megapedra a dar (`MEGA_GAMES`) | sim | sim | sim | não |

**Cada jogo só recebe equipes da própria geração**: jogo fora de `GAME_GEN` não recebe nenhuma. Para importar outra geração é preciso, antes, ter regras de papéis por geração: `ROLE_TESTS` segue a Gen 9 (na Gen 4 e 5 o Defog só tira os hazards do lado do alvo; Sticky Web e terrenos são da Gen 6).

## Planos

`plans` lista os que o PC comporta, e `planHolds` confere se a equipe final sustenta o plano. Equipe que sustenta ganha da que não sustenta, mesmo com nota menor.

- **Clima e terreno**: quem põe e 2 ou mais que aproveitam de verdade (`realUse`: habilidade forte, megapedra ou golpe próprio). Golpe Water na chuva só conta se alguém põe a chuva sem gastar turno.
- **Trick Room**: quem põe e 3 lentos que atacam além dele.
- **Hiperofensiva** (`kind: 'offense'`): quem põe hazards ou telas e 3 atacantes com setup além dele.
- **Equilibrada**: sempre.

Quem atrapalha o clima do plano fica fora (`weatherConflict` em `src/ai/strategy.js`), e isso inclui Air Lock e Cloud Nine. Fora dos planos de clima, dois climas automáticos na mesma equipe perdem pontos (`CLASH`), porque um apaga o outro.

## Nota

`scoreParts` soma: defesa por tipo, cobertura, papéis, membros (stats base), equilíbrio, plano, preparo, competitivo (duplas do Smogon), interações, estratégias e ameaças (0 no app). Ela só ordena as equipes e escolhe as trocas: **não aparece na tela**, porque é uma conta do app e não do competitivo.

- Golpe fraco não conta (`realMove`), para um Pokémon de nível baixo não entrar pela forma evoluída com golpes ruins.
- O nível não conta, por decisão do autor.
- Só uma megaevolui por batalha: com duas megapedras, a nota avalia um cenário por mega. O limite é `MAX_MEGAS` (2).
- Pesos: `COMP_W`, `COMBO_W` e `STRAT_W` em `build.js`; `FID_W` em `reference.js`. Foram escolhidos pelo teste de comparação com saves reais; não mude um deles sem rodá-lo (abaixo).

## Golpes, item e habilidade

- O moveset sai do que o Pokémon sabe e do que pode aprender, com custo crescente (`SRC`): já sabe, menu do jogo na hora (tutor ou nível já alcançado), TM ou tutor a achar (SoulGold), nível ainda não alcançado.
- `SMOGON_W` faz um golpe que quase todo set da espécie usa ganhar das contas. Sem dados da espécie, só as contas decidem.
- Pôr clima, terreno ou Trick Room fica fora da escolha: o plano decide. Em cada plano os candidatos ganham o moveset refeito (`planPool`).
- O item é o mais usado pelo Smogon que existe no jogo **e funciona** com a habilidade, os golpes e o campo (`itemWorks`). A tela só informa o item: o app não lê a mochila.
- A habilidade só troca se a do competitivo for bem mais usada que a atual (`ABILITY_GAP`).
- O Pokémon do save nunca é alterado: as cópias com golpes, item ou forma diferentes voltam ao original por `realOf`.

## Equipes de referência

- Fontes: `src/data/refteams/` (equipes de exemplo do Smogon) e `src/data/tourteams/` (finais de torneio, com o replay como prova). Só dados derivados; ver [DADOS.md](DADOS.md).
- Compatível = o jogador tem `MIN_KEEP` (2) membros ou mais. Eles ficam fixos e a busca completa as outras vagas no plano da original.
- **Ordem** (`byOwned`): primeiro as que têm mais Pokémon do jogador; no empate, nota mais fidelidade. Ser campeã não dá bônus. É decisão do autor: a equipe que ele já quase tem vem antes da de nota maior.
- Todas são estimadas com uma busca rápida, e só `ADAPT_N` + `TOUR_N` + `COMPLETE_N` passam pela busca completa. As outras são adaptadas quando o jogador escolhe.
- **Fidelidade** (`fidelity`): pontos por estratégia, papel e plano da original que a adaptada mantém. Quem fica pode ganhar o golpe que o papel dele pedia (`withRoles`).
- Equipe de exemplo nunca é chamada de campeã, e a adaptada não herda o resultado da original: a tela diz as duas coisas.

## Com IA (opcional)

- Chave do próprio usuário, chamada direta do navegador ao Gemini ou ao Groq (`src/ai/providers.js`). `prepareAi` monta o pedido e mostra o texto exato; só `sendAi` envia.
- Vão só os dados dos Pokémon. **Nunca** o `.sav`, dados do treinador, nível, EVs ou PID.
- As contas ficam no código (`teamFacts` em `src/ai/prompt.js`) e a IA só interpreta. A resposta é conferida: só referências que existem (`E1`, `C3-12`), e golpes novos citados passam por `moveChecks`.
- Depois que a IA escolhe os 6, `repairTeam` (`src/ai/repair.js`) troca até 2 se um tipo acerta 3 ou mais em cheio, e um segundo pedido escreve os textos da equipe final.

## Teste de comparação

`test/builder-bench.test.js` mede as equipes com os saves reais que houver em `fixtures/`; sem saves, não mede nada. Rode antes e depois de mexer em pesos, busca ou moveset:

```
BUILDER_BENCH=1 BENCH_OUT=/tmp/antes.json npx vitest run test/builder-bench.test.js
```

`BENCH_REFS=1` mede as referências, `BENCH_SEARCH=1` compara o feixe com a busca exaustiva, e `BENCH_COMP_W`, `BENCH_MECH_W`, `BENCH_STRAT_W` e `BENCH_FID_W` trocam os pesos sem editar o código.

As medições que escolheram os pesos atuais estão no `CLAUDE.md` antigo, no git. Busque pelo nome do peso em vez de ler o texto inteiro (54 KB):

```
git show 9e52ea9:CLAUDE.md | sed -n '45,46p' | sed 's/\. /.\n/g' | grep -A8 COMP_W
```
