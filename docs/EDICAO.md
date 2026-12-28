# Edição de save

Código: `src/editor/`. `quetzal.js` e `unbound.js` mudam os bytes (um arquivo por jogo, com o que é igual em `comum.js`), e `jogos.js` escolhe o do save aberto; `mudancas.js`, `Telas.jsx` e `controle.jsx` são as telas; `gravar.js` põe no arquivo da pessoa.

## A regra

**Um campo só fica editável, em cada jogo, depois de passar nos dois níveis de teste.** O resto continua só para leitura, e o editor do jogo recusa a mudança com erro claro.

| Nível | Comando | O que prova | Quando roda |
|---|---|---|---|
| Rápido | `npm test` (`test/editor-*.test.js`) | só muda o que devia mudar, o arquivo reabre com os valores novos e valor inválido é recusado | em todo PR, com save sintético |
| No jogo | `npm run test:jogo` (`test-jogo/`) | o jogo abre o save editado, mostra os valores, salva por cima, e o savDex lê o resultado | na máquina de quem mexeu, antes de entregar mudança em `src/editor/`, `test-jogo/` ou no leitor do jogo |

O segundo nível não roda no GitHub, porque a ROM e os saves não podem ir para o repositório. Diga no PR se ele rodou e com que resultado. Sem a ROM, o save ou o emulador, ele **falha** e diz o que falta: teste pulado pareceria aprovado.

## Situação

| Jogo | Conferido no jogo | Falta |
|---|---|---|
| Quetzal (Alpha 9 PT-BR) | dinheiro; na equipe: nível, IVs, EVs, natureza, golpes e habilidade, com experiência, stats, HP e PP refeitos quando a mudança os afeta | Pokémon do PC, item. A fêmea e a segunda posição da equipe foram conferidas num Meowth copiado dentro do save, e não num save que já fosse assim |
| Unbound (2.1.1.1) | os mesmos campos; na natureza e na habilidade, também que o gênero, o shiny e o resto não mudam (macho comum e fêmea shiny) | Pokémon do PC, item. A 2.1.0 e as outras até a 2.1.1.1 têm a mesma assinatura e são aceitas, mas não foram abertas no jogo. A `0x01122000` em diante é recusada. O save de base é de um jogo novo, com a equipe posta por nós: falta um save avançado de jogador |

## Do lápis ao arquivo

1. O lápis só aparece em save do Quetzal ou do Unbound 2.1 (`jogoEditavel`, em `src/app.js`) sem embrulho (`.sps` não: o editor conta com o save no começo do arquivo), no dinheiro e nos Pokémon da equipe.
2. Cada "Pronto" junta uma mudança em `state.mudancas`, sempre em relação ao arquivo aberto, e a página é redesenhada com ela. Nada foi gravado: a faixa embaixo leva à revisão.
3. "Salvar no jogo" (`gravar`): pede a permissão, confere se o arquivo ainda é o que foi aberto, guarda a cópia do original, grava, lê de novo e compara. Se não bateu, devolve o que estava lá.
4. Sem referência ao arquivo (iPhone, Firefox, save vindo do Compartilhar ou arrastado), só "Baixar save editado".
5. "Desfazer" devolve a cópia ao arquivo. Fica guardada uma por save, a de antes da última edição. Se a pessoa jogou depois, o app avisa e guarda a versão de agora no lugar.
6. O navegador não acha mais o arquivo (movido, renomeado ou trocado por outro): o aviso traz "Escolher o arquivo", e a gravação ou o Desfazer segue dali. Só vale um arquivo do mesmo save (`saveKey`).

No save de exemplo dá para editar e revisar, e nada é salvo.

**Testar sem emulador nem aparelho:** no Playwright, troque `showOpenFilePicker` por uma função que devolve um arquivo de `navigator.storage.getDirectory()`. Ele tem os mesmos métodos, menos o pedido de permissão, e a referência também fica guardada.

## Preparar o ambiente

```
apt install gcc libmgba-dev libpng-dev
npm run test:jogo                  # tudo
npm run test:jogo -- -t dinheiro   # só um trecho
```

| Arquivo | Onde pôr | Ou a variável |
|---|---|---|
| ROM do Quetzal PT-BR (Alpha 9) | `fixtures/rom/`, com "quetzal" no nome | `QUETZAL_ROM` |
| ROM do Unbound 2.1.1.1 | `fixtures/rom/`, com "unbound" no nome | `UNBOUND_ROM` |
| Save do Quetzal em que o jogador pode abrir o menu logo ao entrar, com um Meowth macho e shiny de nível 100 sozinho na equipe | `fixtures/quetzal-meowth.sav` | `QUETZAL_SAVE_JOGO` |

No Unbound não é preciso save: o teste começa um jogo novo na ROM, salva e põe nele a equipe (`newGame` e `withParty`, em `test-jogo/unbound.js`). Vale tentar o mesmo num jogo novo.

Os arquivos são do autor e estão nos arquivos do projeto dele, fora do repositório: peça a ele. As telas da última execução ficam em `node_modules/.cache/test-jogo/`, uma pasta por teste; quando algo falhar, olhe a foto antes de mexer no código.

## Acrescentar um campo

1. Escreva em `test/editor-quetzal.test.js` o que a pessoa espera, como cenário: "Dado um Meowth macho, quando mudo a natureza, então ele continua macho". O valor esperado vem de fora do código: conta feita à mão ou número que o jogo mostrou.
2. Veja o teste falhar, programe em `src/editor/quetzal.js` até passar.
3. Escreva o mesmo cenário em `test-jogo/quetzal.test.js`. Se o campo aparece em outra tela, acrescente o caminho ao roteiro e a leitura em `test-jogo/quetzal.js`.
4. Desenho novo na tela (letra ou palavra) dá erro com o código dele. Confira a foto no olho e só então ponha em `test-jogo/letras.json`, que guarda códigos, nunca a imagem da letra.
5. Atualize a tabela Situação.

Jogo novo segue o mesmo caminho, com `src/editor/<jogo>.js`, `test-jogo/<jogo>.js` (roteiro e telas) e os dois testes. `emulador.js` e `tela.js` servem para qualquer jogo de GBA.

## Cuidados ao gravar

- O jogo não refaz os stats salvos ao abrir. Mudou IV, EV ou natureza, grave os stats e o HP junto.
- Trocar golpes ou habilidade não refaz os stats: num save já mexido por fora, os salvos podem estar desatualizados, e mudariam sem a pessoa pedir.
- No Quetzal, a experiência de cada nível vem da tabela da ROM (`mediumSlow`), que não é a fórmula: com a da fórmula, o jogo pode baixar um nível ao refazer a conta.
- Golpe novo entra com o PP máximo; o que o Pokémon já sabia mantém o que tinha.
- O editor aceita qualquer golpe da ROM, mesmo que a espécie não o aprenda, porque o jogo aceita. Quem avisa é a tela.
- No Unbound o PP máximo depende dos PP Ups de cada golpe, 2 bits por golpe num byte só: eles acompanham o golpe que muda de lugar, e o golpe novo entra sem nenhum.
- O PID guarda mais de uma coisa: ver as armadilhas da natureza em [RESTRICOES.md](RESTRICOES.md).
- Só o slot mais novo muda; o outro fica como estava, e o checksum da seção é refeito.
- O arquivo pode ter bytes depois do save (o mGBA guarda 16): eles são mantidos.
- Save com checksum errado não é editado.
