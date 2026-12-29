# savDex

Site estático que abre saves de Pokémon no navegador (Quetzal, Unbound, SoulGold, Emerald Imperium, Journey, Heart and Soul, Generation 3 Evolved, Super Emerald, Gen 3 oficial e DS), mostra treinador, equipe e PC, tem uma Dex do jogo e monta equipes a partir das do competitivo. Astro e Preact, publicado em <https://savdex.pages.dev/>. O autor (Victor) escreve em português: converse, comente o código e faça commits em português.

## Antes de mexer

Leia [docs/RESTRICOES.md](docs/RESTRICOES.md) sempre. Para o resto, [docs/INDEX.md](docs/INDEX.md) diz qual documento ler em cada caso, e [docs/MAPA.md](docs/MAPA.md) diz em que arquivo está cada funcionalidade.

## Comandos

```
npm ci             # Node 22 (.node-version)
npm run dev        # servidor local, com o save e a Dex geral (/dex/)
npm test           # Vitest; sem saves reais em fixtures/, parte é pulada
npx vitest run test/dex.test.js   # um arquivo só
npm run test:jogo  # edição de save conferida no próprio jogo; precisa da ROM (docs/EDICAO.md)
npm run build      # gera dist/
npm run preview    # serve o dist/
```

O CI roda `npm ci`, `npm test` e `npm run build` em todo PR. Geradores de tabelas: [docs/DADOS.md](docs/DADOS.md).

Para ver o app com dados, toque em "Ver um save de exemplo" (`#demo`). No Playwright, passe `locale: 'pt-BR'`, senão ele abre em inglês. O celular é a tela principal (393 px); confira também 1280 px, claro e escuro.

## Regras que não podem ser quebradas

- **ROM e save real nunca vão para o git** nem para um PR. O repositório é público. Eles ficam em `fixtures/`, que o git ignora. Uma trava (`tools/trava.mjs`) recusa o commit, o envio e o `npm test` com arquivo fora da lista permitida. Ela é ligada pelo `npm ci`: rode-o antes do primeiro commit de um clone novo. Nunca a pule (`--no-verify`) nem a afrouxe sem o ok do autor. Confira a lista do `git status` antes do commit, e deixe os roteiros de teste e o que eles geram fora da pasta do repositório.
- **O save nunca sai do aparelho.** Nada de servidor que o receba. A parte "Com IA" manda só a lista dos Pokémon, com a chave do próprio usuário.
- **Só a edição grava no save**, e só quando a pessoa toca em "Salvar no jogo" ou "Desfazer", com a cópia do original guardada antes. O resto do site só lê. A edição, em `src/editor/`, só aceita campo que passou no `npm test` e no `npm run test:jogo` daquele jogo ([docs/EDICAO.md](docs/EDICAO.md)).
- **Não chute.** Só chame de confirmado o que foi testado, em qualquer assunto: formato de save, comportamento da tela, resultado de comando. Na tela, o que não foi confirmado aparece como "provável" ou "não lido".
- **A ROM é a fonte da verdade.** Guias, wikis e o Discord do hack podem estar velhos; quando divergem, vale a ROM.
- **Sem assets dos jogos** (logos, telas, sons). Exceção: o mapa de região dos hacks suportados, tirado da ROM; mapa novo só quando o autor pedir. Os sprites dos Pokémon, normais e brilhantes, ficam em `public/sprites/`, copiados do PokeAPI/sprites com o ok do autor; ícones, insígnias e itens vêm de lá por URL.
- **Leveza.** Preact é a única dependência de runtime; outra, só com o ok do autor. Pacote ou tabela que nem todo mundo usa é carregado sob demanda, e só se desenha o que está visível.
- **Dados do Smogon só derivados**, nunca o set copiado.

## Visual

- [DESIGN.md](DESIGN.md) guarda as decisões visuais do autor. Leia antes de mexer na tela. Ele vale mais que o gosto de qualquer skill.
- A skill `impeccable` critica e dá acabamento a telas. Use os comandos de revisão (`audit`, `polish`, `clarify`…). `critique` abre dois subagentes e gasta mais: só com pedido do autor.
- Não ligue a checagem automática dela (hook) nem a telemetria: o autor ainda não pediu. Fica desligado em `.impeccable/config.json`.

## Padrão de código

| Para criar | Siga |
|---|---|
| Recurso com lista, filtros e detalhe | `src/abilitydex/` (contas em `view.js`, telas em `pecas.jsx`) e `DEX_LISTS` em `src/app.js` |
| Leitor de save | `src/parser/soulgold.js` e `test/soulgold.test.js` |
| Gerador de tabela a partir da ROM | `tools/build-soulgold.mjs` (acha por assinatura, confere e para se não bater) |
| Gerador de save sintético | `test/helpers/make-soulgold.js` |

- Telas são componentes em Preact, que já escapa o texto. A mesma coisa no save e na Dex geral é uma peça só, em `src/pecas/`.
- Todo texto da interface passa por `t()` e ganha tradução em `src/i18n/en.js` e `src/i18n/es.js`; `npm test` falha se faltar.
- Nomes de espécies, golpes, itens e habilidades ficam em inglês em português e em inglês; em espanhol, aparecem com o nome oficial em espanhol. Nos dados e nas contas, sempre em inglês. As descrições, no idioma da tela.
- Comentário explica o motivo, não o que a linha faz.

## Testes

- Os testes são a referência do funcionamento: mudou o comportamento, mude o teste no mesmo commit. Nunca pule nem afrouxe um teste para passar.
- **Sem save real**: teste com o sintético, peça um save ao autor e avise no PR o que ficou sem confirmar. O sintético prova que o leitor segue o formato descrito, não que a descrição está certa.
- **Mexeu na edição de save?** Teste antes do código (skill `tdd`), nos dois níveis de [docs/EDICAO.md](docs/EDICAO.md), e diga no PR o resultado do `npm run test:jogo`.
- Os testes não abrem o app no navegador. Mudou a tela ou `src/app.js`, abra e use a parte mexida.

## Entrega

- Branch própria e PR para a `main`. Nunca push direto na `main`: ela publica o site na hora (Cloudflare Pages), e cada PR ganha uma prévia.
- **Merge só quando o autor pedir.** Não há release: o merge publica, e as Novidades fazem esse papel.
- Commit em português, com o assunto dizendo o que mudou para quem usa e a área na frente quando ajuda: `Quetzal: aceita save com EVs mudados depois dos stats`.
- O PR diz o que foi testado, como, e o que não foi (save real, Android real, ROM).
- Mudança visível ganha um item em `NEWS` (`src/pages/content.js`, português, inglês e espanhol) e a data em `src/pages/latest.js`, sempre a data real da entrega.
- Mudou o que o app guarda no aparelho ou envia para fora: atualize a Privacidade e `UPDATED`, em `src/pages/content.js`.
- Layout novo: mostre uma imagem ao autor antes de programar. Ajuste pequeno vai direto no PR.

## Manutenção dos documentos

- Descobriu uma armadilha? Registre em `docs/RESTRICOES.md` antes de terminar.
- Criou, moveu ou removeu um módulo, tela ou operação? Atualize o `docs/MAPA.md` no mesmo commit.
- Confirmou ou corrigiu algo de um formato de save? Atualize o arquivo do jogo em `docs/formatos/`.
- Os documentos descrevem o sistema como é hoje, sem histórico de tarefas. Uma informação mora em um arquivo só; nos outros, um link.
