# Gen 3 oficial: Emerald, FireRed/LeafGreen, Ruby/Sapphire

Leitor: `src/parser/gen3.js`. Tabelas: `src/data/gen3.json`. Save sintético: `test/helpers/make-gen3.js`.

Implementado a partir da documentação pública (Bulbapedia/PKHeX) e conferido com saves reais de Emerald e FireRed (os stats salvos de toda a equipe batem com a fórmula, o que valida criptografia, tabelas e natureza/IV/EV):

- 2 slots de **14 setores**; checksum por seção com tamanhos próprios (0: 0xF2C, 4: 0xF08, 13: 0x7D0, demais 0xF80; Ruby/Sapphire mudam as seções 0 e 4, aceitas também).
- Equipe na seção 1: Emerald/Ruby/Sapphire em `0x234` (contagem) / `0x238`; FireRed/LeafGreen em `0x34` / `0x38`. O jogo é identificado pela posição em que os checksums dos Pokémon batem; Ruby/Sapphire × Emerald pela seção 0: 0 em `0xAC` = Ruby/Sapphire; senão, Emerald só se houver dados depois de `0x890` (o SaveBlock2 do Ruby/Sapphire acaba ali; no Ruby/Sapphire o `0xAC` é do recorde da Battle Tower e pode ter valor, o que fazia o save virar Emerald com o dinheiro decodificado com a chave errada).
- PC: seções 5–13 concatenadas (8 × 3968 + 2000 bytes): caixa atual (u32), 420 Pokémon de 80 bytes, nomes das 14 caixas em `0x8344`.
- Natureza = PID % 25; shiny pela fórmula (TID ^ SID ^ PID alto ^ PID baixo) < 8; gênero pelo byte baixo do PID contra a taxa da espécie; habilidade pelo bit 31 da palavra de IVs; nível do PC pela curva de experiência da espécie.
- O save guarda a **numeração interna** da Gen 3 (Treecko = 277); a tabela `gen3.json` converte para a Dex Nacional (sprites, evoluções, nomes).
- **Resumo**: tempo de jogo na seção 0 (`0x0E` horas u16, `0x10` min, `0x11` s); Pokédex capturados = bits 0–385 em `0x28` da seção 0; dinheiro e flags no SaveBlock1 (seções 1–4, 0xF80 cada): dinheiro em `0x490` (Emerald/RS) ou `0x290` (FR/LG), com XOR da chave da seção 0 (`0xAC` Emerald, `0xF20` FR/LG; RS sem chave); insígnias = 8 flags a partir de `0x867` (Emerald, flags em `0x1270`), `0x807` (RS, `0x1220`), `0x820` (FR/LG, `0xEE0`). Conferido com os saves reais de Emerald e FireRed (999h59m59s, ₽ 999 999 só sai com a chave certa, 8/8, 386/386); **Ruby/Sapphire conferido** com saves reais de Ruby e Sapphire (exports do GameShark, coleções completas): ₽ 999 999 sem chave, 8/8, 386/386; entre as flags de sistema só a `0x803` (sem uso no jogo) está desligada, o que confirma a base `0x1220` e as insígnias `0x807`–`0x80E`.

