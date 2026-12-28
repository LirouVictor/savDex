# Pokémon Quetzal: formato do save

Leitor: `src/parser/save.js` (leitura crua) e `src/parser/describe.js` (nomes). Save sintético: `src/demo/quetzal-writer.js`. IDs, tabelas e encontros lidos da ROM: [quetzal-rom.md](quetzal-rom.md).

Arquivo de 128 KB (0x20000) = 2 slots × 16 setores de 4 KB (0x1000).

## Setores — CONFIRMADO

| Offset no setor | Tamanho | Campo |
|---|---|---|
| 0x000–0xFF3 | 0xFF4 | dados |
| 0xFF4 | u16 | section ID (0–15) |
| 0xFF6 | u16 | checksum |
| 0xFF8 | u32 | assinatura `0x08012025` |
| 0xFFC | u32 | save index |

- Slot válido = o de maior save index (no save de referência: 80 contra 79).
- Os setores podem estar em qualquer ordem física; o section ID diz qual é qual.
- Checksum: soma dos u32 LE dos **0xFF4** bytes de dados (para todas as seções), depois `(sum >> 16) + (sum & 0xFFFF)` truncado a 16 bits. Conferido em todas as 32 seções do save de referência. O parser prefere o slot mais recente com checksums íntegros.

## Seção 0 (treinador) — CONFIRMADO

| Offset | Tipo | Campo |
|---|---|---|
| 0x00 | 7 bytes texto | nome |
| 0x0A | u16 | TID |
| 0x0C | u16 | SID |
| 0x10 | u16 | **tempo de jogo, horas** |
| 0x14 | u8 | minutos |
| 0x15 | u8 | segundos; `0x16` parece o contador de quadros (< 60) |
| 0x2C | u32 | **chave** do dinheiro (muda a cada save) |

- Tempo de jogo 2 bytes depois da posição da Gen 3 oficial (`0x0E` fica 0). **Confirmado**: save com 59h20m49s e a tela do jogo, aberta logo depois de salvar, com 59:21:18; nos saves antigos cresce na ordem (51h55m16s → 52h04m00s → 52h26m41s).
- **Dinheiro** = u32 em `0x918` da **seção 1** XOR a chave (`0x2C` da seção 0), como no Emerald mas em outras posições. **Confirmado**: ₽ 1 247 386 na tela e no save; nos 3 saves antigos a chave muda e o valor é sempre ₽ 1 315 986.
- **Insígnias** (confirmado no jogo): 8 flags na seção 1 a partir do **bit 7 de `0x14F`** (bits 0–6 de `0x150` em seguida; como no Emerald, que também começa num bit 7). Conferido com o emulador: apagar cada bit numa cópia do save de 68h tira uma insígnia da tela de continuar (o bit 1 de `0x14F` é o da Pokédex), e a tela mostra 6 nos saves de 51h, 52h, 59h, 60h e 68h e 8 no save em inglês, o mesmo que o app lê.
- **Pokédex** (confirmado): capturados pela **Dex Nacional** (bit n−1 = espécie n, inclusive a Gen 9: Annihilape 979, Baxcalibur 998) na **seção 4**, `0x9D0`, logo depois do bloco marcado `ROP` (`0x9B4`; o app só lê se a marca estiver lá). A seção 4 tem outros blocos marcados (`ITM`, `RGN`, `RLG`, `DEX`, `HLP`, `AGR`). Entre os saves de 52h e de 59h vai de 63 a 65 com exatamente Feebas (349) e Froakie (656) a mais; no de 60h, 67 com Haunter (93) e Doublade (680), e a tela de salvar mostra **Pokédex 67**. Os capturados são as linhas evolutivas dos Pokémon do autor. Total mostrado: 1025 (Dex Nacional do expansion; a tela do jogo mostra só os capturados). "Vistos" não foi achado (não é um superconjunto logo depois). O jogo conta **1034 bits** (os 1025 da Dex Nacional e 9 espécies próprias do Quetzal; o 130º byte só conta 2 bits): no save de Kanto, 698 + 4 = 702 na tela.
- **Johto e Kanto** (confirmado no jogo): o Quetzal tem campanhas em Johto e Kanto, com Pokédex e insígnias próprias na **seção 4**. O jogo mostra as da região do **grupo do mapa atual** (`0x474` da seção 1), se o bloco `REG` (`0xA8` da seção 4) existir: **Johto 34–35** (capturados em `0x1CC`, insígnias nos 8 bits a partir do bit 2 de `0xE2`), **Kanto 36–39** (capturados em `0x3D4`, insígnias nos 8 bits de `0x2CC`), Hoenn nos outros grupos (testados 0–33 e 40–255). O dinheiro fica no mesmo lugar. Conferido com `fixtures/quetzal-en2.sav` (em Kanto) aberto com a ROM PT-BR no emulador (`tools/gbarun.c`): tela de continuar com Pokédex 702 e 8 insígnias, menu com ₽ 29 785 679; em cópias, zerar `0x2CC`/`0x3D4` zera insígnias/Pokédex e trocar o grupo do mapa troca a região. **Johto** (sem save real de Johto): numa cópia do save de Hoenn com o grupo 34, a tela passa a mostrar 0/0; 0xFF em `0xE2` dá 6 insígnias, em `0xE3` 2; um byte em `0x1CC`–`0x24C` dá 8 na Pokédex, em `0x24D` dá 2, e `0x1CB`/`0x24E` não contam. Sem o `REG`, os dados das regiões não aparecem.

## Texto

Charset Gen 3 ocidental (`0xBB`=A, `0xD5`=a, `0xA1`=0, `0x00`=espaço, `0xFF`=fim). Ver `src/parser/charset.js`. A tradução PT-BR usa códigos próprios para Ã/ã/õ (`0x30`/`0x32`/`0x33`, vistos nos textos da ROM); ele ainda não os tem (não testado com um apelido acentuado).

## Seção 1 (equipe) — CONFIRMADO salvo indicação

Contagem em `0x6A4` (u8). Registros a partir de `0x6A8`, **104 bytes (0x68), sem criptografia**.

| Offset | Tipo | Campo | Status |
|---|---|---|---|
| 0x00 | u32 | PID | confirmado |
| 0x04 | u32 | OT ID (TID baixo, SID alto) | confirmado |
| 0x08 | 10 bytes | apelido | confirmado |
| 0x13 | u8 | flags: bit 3 (`0x08`) = **shiny**; bit 1 sempre 1 (desconhecido) | confirmado (3 shinys — Serperior, Tyranitar, Scorbunny, todos conferidos no jogo pelo autor — e 9 não shinys) |
| 0x14 | 7 bytes | nome do OT | confirmado |
| 0x23 | u16 (desalinhado) | **HP atual** | confirmado (Haunter ferido com 33 de 66, "metade" no jogo; Pelipper 243 de 324; os outros cheios) |
| 0x28 | u16 | espécie | confirmado |
| 0x2A | u16 | item | confirmado |
| 0x2C | u32 | experiência | confirmado |
| 0x30 | u8 | `0xFF` em todos | desconhecido |
| 0x31 | u8 | amizade (0 em Pokémon recém-tirados do PC, que não guarda amizade) | confirmado |
| 0x32 | u8 | **Poké Ball** (enum `PokeBall` do expansion) | confirmado (6 Pokémon cruzados com o PC) |
| 0x34 | 4×u16 | golpes | confirmado |
| 0x3C | 4×u8 | PP | confirmado (ver observação) |
| 0x40 | 6×u8 | EVs HP/Atk/Def/Spe/SpA/SpD | confirmado |
| 0x50 | u32 | IVs, 5 bits cada, mesma ordem | confirmado |
| 0x54 | u32 | bits 28–29 = **número da habilidade** (0 = 1ª, 1 = 2ª, 2 = oculta). Bit 30 sempre 1 (desconhecido); demais bits 0 nos saves vistos | confirmado (6 habilidades conferidas no jogo + 6 Pokémon cruzados com o PC) |
| 0x58 | u8 | nível | confirmado |
| 0x59 | u8 | `0xFF` em todos (mail?) | desconhecido |
| 0x5A | 6×u16 | stats HP/Atk/Def/Spe/SpA/SpD | confirmado |
| 0x66 | u16 | varia (`0000`, `2202`, `1111`); não é o HP atual | desconhecido |

- **Natureza = (PID & 0xFF) % 25** (o byte baixo do PID, não o PID inteiro). O jogo monta o PID como `225 + natureza` nos machos e `256 + natureza` nas fêmeas. Conferido em 12 Pokémon; explica o caso do Serperior (PID `0x1F0`: PID % 25 daria Gentle, o byte baixo dá Modest, a natureza mostrada no jogo) e do Tyranitar (`0x10F`). Por segurança o app ainda confere a natureza contra os stats salvos (`pidNature` fica `null` em todos os saves vistos).
- **Gênero** = regra da geração 3: fêmea se `(PID & 0xFF)` for menor que o limite da espécie (taxa de fêmeas em oitavos → 31, 63, 127, 191, 223); espécies sem gênero ou de gênero fixo seguem a espécie. Conferido: Tyranitar fêmea (`0x0F` < 127) e 11 machos.
- **Stats** = fórmula padrão das gerações 3+ com os stats base oficiais (PokeAPI): reproduz exatamente os stats salvos de todas as espécies vistas na equipe.
- **HP atual**: u16 em `0x23` (ver tabela). A UI mostra "atual/máximo" no detalhe só quando o Pokémon está ferido.
- Observação: todos os PP observados (equipe e PC) estão no máximo com 3 PP Ups (ex.: Tackle 56 = 35 × 1,6), até em Pokémon recém-capturados. Pode ser regra do Quetzal; não confirmado se o campo é o PP atual.

## Seções 5–15 (PC) — CONFIRMADO salvo indicação

Concatenar os **0xF80** bytes de dados de cada seção (como no pokeemerald; de 0xF80 a 0xFF4 fica vazio em todas as seções dos saves vistos), em ordem de section ID (43 648 bytes no total). **Confirmado** com o save em inglês (397 Pokémon no PC): com 0xFF4, os registros saem deslocados a partir da 2ª seção (o apelido "Carbink" fica partido no byte 0xF80 da seção 5 e continua no início da 6). Os PCs dos saves PT-BR do autor cabiam na 1ª seção, por isso o erro não aparecia neles.

**Três formatos de registro** (o jogo troca dados por caixas; o save não diz qual; `pcFormat` em `save.js` lê os registros nos dois e fica com o que dá mais Pokémon coerentes: espécie ≤ 1528, golpes ≤ 848, exp ≤ máximo, natureza ≤ 24, habilidade ≤ 2):

- **38 bytes** (saves PT-BR do autor): a tabela abaixo; **37 caixas**.
- **31 bytes** (save do Quetzal **em inglês**, `fixtures/quetzal-en.sav`): os mesmos bits 0–167 (espécie … habilidade) em 21 bytes, e o apelido em 21–30; **sem HP atual nem PP** (o app mostra "—"). **45 caixas**: a 45ª tem Pokémon e uma 46ª não cabe nas seções (0x461 + 1350 × 31 = 0xA8A7 de 0xAA80). Conferido com os 397 Pokémon do save: o apelido (o jogo grava o nome da espécie) bate com a espécie lida em todos, golpes/naturezas/habilidades dentro dos limites, EVs múltiplos de 4, o bit de fêmea 0 no Nidoran♂ e 1 no Nidoran♀. Nesse save, treinador, equipe (os stats salvos batem com a fórmula) e resumo estão nas mesmas posições dos saves PT-BR.
- **21 bytes** (outro save **em inglês**, `fixtures/quetzal-en2.sav`): só os bits 0–167, **sem apelido**, HP nem PP; **67 caixas** (o número de nomes de caixa guardados; 0x461 + 2010 × 21 = 0xA943, uma 68ª não cabe). Conferido com os 708 Pokémon do save: todos coerentes (espécies, golpes por nível compatíveis com o nível, naturezas, habilidades). O jogador desse save está em **Kanto** (ver Pokédex e insígnias de Kanto, na seção 0); o save abre na ROM PT-BR.

| Offset | Campo | Status |
|---|---|---|
| 0x000 | caixa atual (u8) | provável |
| 0x001 | nomes das caixas, 9 bytes cada, espaço para 67 | confirmado ("BOX1".."BOX67" no save de referência) |
| 0x25C | 67 bytes de wallpaper (0,1,2,3 repetindo) | provável |
| 0x461 | Pokémon, **38 bytes cada** (31 ou 21 nos saves em inglês), 30 por caixa, **37 caixas** (45 ou 67 nos saves em inglês) | confirmado |

O jogo mostra **37 caixas** (confirmado pelo autor): 1 110 registros, até 0x461 + 1110×38 = 0xA917 (uma 38ª não caberia em 0xAA80). Os 361 bytes seguintes da área do PC não foram investigados. Os nomes de caixa têm espaço para 67, mas só os 37 primeiros são usados.

Registro de 38 bytes (nos de 31 e 21, os bits 0–167 são os mesmos). Bits contados em little-endian a partir do byte 0 (bit *n* = bit `n % 8` do byte `n / 8`):

| Bits | Largura | Campo | Status |
|---|---|---|---|
| 0–10 | 11 | espécie | confirmado |
| 11–20 | 10 | item | confirmado |
| 21–37 | 17 | **experiência ÷ 10** | confirmado (6 Pokémon cruzados com a equipe) |
| 38–43 | 6 | **Poké Ball** (enum `PokeBall`: 1 Poké, 2 Great, 3 Ultra, 5 Premier conferidos no jogo; 25 = **Radiant Ball**, própria do Quetzal). Bit 43 sempre 0; a largura pode ser 5 | confirmado |
| 44 | 1 | **shiny** | confirmado (os shinys da BOX1, e só eles; o Serperior levado da equipe também tem o bit, igual ao bit 3 de `0x13` da equipe) |
| 45–47 | 3 | desconhecido | pendente |
| 48–87 | 4×10 | golpes | confirmado |
| 88–123 | 6×6 | **EVs ÷ 4**, ordem HP/Atk/Def/Spe/SpA/SpD | confirmado (6 Pokémon) |
| 124–153 | 6×5 | IVs, mesma ordem | confirmado (6 Pokémon) |
| 154–159 | 6 | desconhecido (só o Arcanine tem um bit ligado: 155) | pendente |
| 160 | 1 | **fêmea** (1) / macho (0). Ignorado em espécies sem gênero ou de gênero fixo (o Golett, sem gênero, tem 1); o app usa a taxa de gênero da espécie (PokeAPI) nesses casos | confirmado (12 Pokémon: 6 machos e 6 fêmeas) |
| 161–165 | 5 | natureza (0–24, mesma ordem) | confirmado (8 Pokémon cruzados com a equipe, inclusive o Serperior: Modest) |
| 166–167 | 2 | número da habilidade (0/1/2), igual a `0x54` da equipe | confirmado (6 Pokémon + sets coerentes) |
| 168–183 | 16 | **HP atual** | confirmado (igual ao HP máximo calculado em 82 de 86 Pokémon; o Haunter capturado ferido tem 33, o mesmo valor depois de ir para a equipe; o Pikachu "estilo Red" tem 68 contra 62 calculados com os stats do Pikachu: forma própria com stats próprios) |
| 184–191 | 8 | desconhecido (0 em todos) | pendente |
| bytes 24–27 | | PP dos 4 golpes | confirmado |
| bytes 28–37 | | apelido (vazio = usar nome da espécie) | confirmado |

- "Cruzado" = Pokémon que aparece na equipe de um save e no PC de outro (Lucario, Basculegion, Arcanine, Baxcalibur, Corviknight, Rillaboom): item, exp, natureza, habilidade, IVs e EVs batem exatamente. O teste `equipe → PC` cobre isso.
- O registro do PC **não tem** PID, OT, amizade nem stats. O app calcula os stats pela mesma fórmula (nos 6 Pokémon cruzados, os stats calculados no PC são iguais aos salvos na equipe).
- **Nível**: não é guardado; vem da experiência. Todos os Pokémon nível 100 vistos (inclusive espécies "Slow", como Dragonite e Baxcalibur, e "Medium Fast", como Basculegion) têm exatamente 1 059 860 de exp, o máximo da curva **Medium Slow** (arredondada na ROM: [quetzal-rom.md](quetzal-rom.md)): o Quetzal usa essa curva para todas as espécies. **Confirmado** no jogo pelo autor com níveis calculados do PC (Scizor 59, Blaziken 92, Pelipper 26).
- EVs ÷ 4: o PC só guarda múltiplos de 4.
- Com 11 bits, o PC só representa espécies até 2047.

## Falta descobrir

1. PC: bits 45–47, 154–159 e 184–191 (0 nos recém-capturados; o PC parece não guardar local nem nível de captura).
2. Equipe: significado de `0x59`, `0x66`, do bit 1 de `0x13` e do bit 30 de `0x54`.

Método: saves pareados com uma única mudança no jogo + `npm run diff-saves`.
