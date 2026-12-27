# Contagem de uso

Quais jogos e funções as pessoas usam, em totais por dia. Não há painel: o autor pergunta, e o agente consulta o banco. Visitas, páginas, países e navegadores ficam no Cloudflare Web Analytics, e não aqui.

## O que é contado

A lista completa está em `src/uso/eventos.js`, e a função recusa o que não está nela.

| Começo | O que é |
|---|---|
| `jogo:` | O jogo do save aberto. A cópia que reabre sozinha na visita seguinte também conta. Hack com o formato de um jogo oficial entra como o oficial |
| `funcao:` | Função usada com um save da pessoa (`usou`, em `src/app.js`), abrir o save de exemplo (`exemplo`) ou a aba "Seu save funciona?" (`funciona`) |
| `arquivo:nao-abriu` | Um arquivo que o savDex não conseguiu abrir |
| `idioma:`, `estilo:`, `aparelho:` | De quem abriu um save. Tela de toque conta como celular, inclusive tablet |

Com o save de exemplo aberto, só `funcao:exemplo` conta: o resto seria curiosidade, não uso.

## O que os números querem dizer

- **`n` é quantos aparelhos fizeram aquilo no dia**, não quantas vezes. Cada aparelho lembra o que já contou hoje (`uso-dia`, no localStorage) e não manda de novo.
- **Somar dias não dá pessoas**: quem usa o app em dois dias soma dois. Para comparar jogos ou funções, a soma serve.
- **Não dá para cruzar**: o banco não sabe se quem abriu o Quetzal usou o montador. É de propósito, para não formar o perfil de ninguém.
- É um piso: quem desligou, está sem internet ou usa um bloqueador não entra. O dia vira à meia-noite UTC (21h em Brasília).
- Qualquer um pode mandar números falsos, porque não se guarda nada de quem manda. Um item para de contar em 5.000 por dia; valor perto disso, ou salto sem motivo, é suspeito.

## Desligar

Na engrenagem, "Contagem de uso". Desligada, nada é enviado (`contagemLigada`, em `src/uso/contar.js`). Sem armazenamento no navegador também não, porque a escolha se perderia.

## Ligar no Cloudflare

Já está ligado: a tabela `uso` fica nos dois bancos dos pedidos ([PEDIDOS.md](PEDIDOS.md)), com a mesma ligação `PEDIDOS`, e o que se faz numa prévia vai para o de teste. Para refazer, rode o conteúdo de `tools/uso.sql` em cada um. Sem a tabela, o site funciona igual e nada é contado.

## Consultar

```sql
-- Os jogos e as funções dos últimos 30 dias, do mais usado para o menos
SELECT evento, sum(n) AS total FROM uso WHERE dia >= date('now', '-30 days') GROUP BY evento ORDER BY total DESC;
-- Um jogo, dia a dia
SELECT dia, n FROM uso WHERE evento = 'jogo:quetzal' ORDER BY dia;
```

Item novo: ponha em `src/uso/eventos.js`, chame `usou` ou `contar` onde acontece e atualize a Privacidade se for um tipo de dado novo. Trocar o nome de um item quebra a comparação com os dias anteriores.
