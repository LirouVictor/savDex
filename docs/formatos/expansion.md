# Hacks do pokeemerald-expansion: Emerald Imperium e Journey

Leitor: `src/parser/expansion.js`, um só para a família; as posições de cada jogo ficam em `EXPANSION_GAMES`. Tabelas: `src/data/imperium*.json` e `src/data/journey*.json`, geradas por `npm run expansion`. Save sintético: `test/helpers/make-expansion.js`. O SoulGold é da mesma base e usa as mesmas funções de nomes e telas, mas tem leitor próprio ([soulgold.md](soulgold.md)).

Situação: **conferido no próprio jogo, sem save de jogador**. Os saves foram feitos no emulador (`tools/gbarun.c`), jogando o começo do Emerald Imperium 1.3.1 e do Journey 1.0.5. Depois, cópias receberam Pokémon, insígnias e Pokédex escolhidos campo a campo, e o app foi comparado com as telas do jogo. Falta um save avançado de verdade, e outras versões dos dois.

## Como saber que é um deles

| | Emerald Imperium 1.3.1 | Journey 1.0.5 |
|---|---|---|
| Base | Emerald (`BPEE`), expansion 1.10.0 | FireRed (`BPRE`), expansion 1.17.2 |
| Assinatura do setor | `0x08012025` (a do Emerald) | `0x21325842` (só dele) |
| Setores | **um slot de 28** (ids 0–27) | 2 slots de 14, mais os setores 30 e 31 |
| Dados por setor | 0xFF4 bytes | 0xF80 bytes (o resto guarda outros dados) |

O checksum do setor é o da Gen 3. O Imperium se reconhece pelos 28 ids diferentes; o Emerald repete 0–13.

## Posições

SB2 é o setor 0; SB1 começa no setor 1. Os tamanhos vêm do cabeçalho da ROM (`0x188` e `0x18C`).

| | Imperium | Journey |
|---|---|---|
| Nome, TID, SID, tempo (SB2) | `0x00`, `0x0A`, `0x0C`, `0x0E` | iguais |
| Chave do dinheiro (SB2) | `0x44` | `0xAC` |
| Equipe (SB1) | contagem `0x234`, 100 bytes cada em `0x238` | iguais |
| Dinheiro (SB1), XOR a chave | `0x490` | `0x490` |
| Flags (SB1) | `0x19C4` | `0x1270` |
| Insígnias (flags) | `0x867`–`0x86E` | `0x820`–`0x827` |
| Pokédex Nacional (SB1): vistos, capturados | `0x2F58`, `0x2FD9` | `0x358C`, `0x360D` |
| PC | setor 17, 14 caixas × 30 × 80 bytes | setor 5, 21 caixas × 30 × **68** bytes |

Nomes das caixas: 9 bytes cada, logo depois do último Pokémon. **O PC do Journey não cabe no slot**: os dois últimos pedaços de 0xF80 vão para os setores 30 e 31, com o checksum em `0xFF4`, no lugar do id. Esses setores não têm cópia: se um deles não confere, o app lê as 17 caixas inteiras do slot e avisa.

## Registro do Pokémon

**Imperium**: o da Gen 3 (80 bytes, 4 partes embaralhadas pela personalidade e criptografadas), com os campos do expansion nos bits que sobravam. Os bits estão em `readMon`.

**Journey**: registro próprio, em `readJourneyMon`. O cabeçalho de 32 bytes é o mesmo; os dados são 9 palavras criptografadas com PID XOR OT, **sempre na mesma ordem**. O checksum soma só essas 9 palavras. Na equipe, os bytes 68–79 são outra coisa e ficam fora do checksum.

| Palavra | Campos (do bit menos significativo) |
|---|---|
| 0 | espécie 11, tera 5, item 10, Poké Ball 6 |
| 1 | exp 21, letra 11 do apelido 8, habilidade 2 |
| 2 | PP Up 8, amizade 8, letra 12 do apelido 8, local 8 |
| 3 | golpe 1 (11), golpe 2 no bit 16 |
| 4 | golpe 3 (11), golpe 4 (11), nível em que foi pego (7) |
| 5 | 4 PP de 7 bits |
| 6 | EVs HP, Ataque, Defesa, Velocidade |
| 7 | EVs Sp. Atk e Sp. Def, Pokérus no bit 16, Hyper Training de HP/Atk/Def/Spe nos bits 28–31 |
| 8 | 6 IVs de 5 bits, Hyper Training de Sp. Atk e Sp. Def nos bits 30 e 31 |

O local, o nível em que foi pego e o tera foram deduzidos do Pokémon inicial, não testados; o app não os mostra.

Nos dois: natureza = PID % 25 XOR os 5 bits altos de `0x12` (Mint); shiny = fórmula das gerações 6+ **invertida** pelo bit 14 de `0x1E`; HP perdido nos 14 bits de baixo de `0x1E`. O ovo é o bit 2 de `0x13` no Journey e o bit 30 dos IVs no Imperium.

## Regras do jogo que mudam os stats

- **Minimal Grinding (Imperium, flag `0x31A`)**: com ele ligado, o jogo mostra os EVs mas não os conta. O app faz igual (`noEvs`).
- **Regras do Journey**: ao começar, dá para pôr todos os stats base em 100, 255 ou 500. O app não lê essa escolha, então os stats do PC saem errados nesse caso. Os da equipe vêm do save e ficam certos. Quando a equipe não bate com a conta, `plausible` põe um aviso na tela, em vez de recusar o save.

## Tabelas da ROM

`tools/build-expansion.mjs` acha tudo pelo cabeçalho do expansion (`0x08000100` e o bloco `RHHEXP`), confere com valores conhecidos e para se algo não bater. Espécies até a 905 têm o número da Dex Nacional; dali em diante o número é outro (Sprigatito é a 1289 nos dois). Os TMs 175 a 242 do Imperium não têm golpe na ROM e ficam de fora.

Conferidos na tela do jogo: nomes, tipos, stats, habilidades e golpes dos Pokémon de teste. **Não conferidos**: evoluções, golpes por nível, TMs, tutores e golpes de ovo, que vêm só da leitura da ROM.

## Outro hack da família

Rode `npm run expansion -- <jogo> <rom>` depois de cadastrar o jogo no gerador, acrescente a entrada em `EXPANSION_GAMES` e em `EXPANSION_PACKS` (`src/data/expansion-pacotes.js`) e **confira o registro do Pokémon no jogo**: o Journey mostrou que a versão do expansion não garante o formato.
