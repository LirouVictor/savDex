<div align="center">

<a href="https://savdex.pages.dev/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/img/logo-fundo-escuro.svg">
    <img src="docs/img/logo-fundo-claro.svg" width="372" alt="savDex">
  </picture>
</a>

**Uma Pokédex completa e um leitor de saves de Pokémon, direto no navegador.**

### [Abrir o savDex](https://savdex.pages.dev/)

Grátis, sem cadastro e sem instalar nada.

[English](README.md) · **Português** · [Español](README.es.md)

<img src="docs/img/pt/capa.png" alt="savDex no computador, com a página do Garchomp na Dex geral, e no celular, com o resumo de um save">

</div>

O savDex tem duas partes, que você troca no topo da tela:

- **Dex geral**: Pokémon, golpes, habilidades, tipos, itens e naturezas dos jogos oficiais, da geração 1 à 9. Não precisa de save.
- **Save**: abra o arquivo de save do seu jogo e veja o treinador, a equipe e todas as caixas do PC. Funciona com jogos oficiais de GBA e DS e com as ROM hacks Quetzal, Unbound, SoulGold, Emerald Imperium, Journey, Heart and Soul, Generation 3 Evolved e Super Emerald.

O save é lido no seu aparelho e **não é enviado para nenhum servidor**. O app só lê o arquivo, a menos que você edite um save do Quetzal ou do Unbound e toque em **Salvar no jogo**; antes, ele guarda uma cópia do original.

## Dex geral

<p align="center">
  <img src="docs/img/pt/dex-pokemon.png" width="170" alt="Página do Charizard: tipos, habilidades e dano recebido">
  <img src="docs/img/pt/dex-versus.png" width="170" alt="Garchomp e Dragonite lado a lado, com os stats comparados">
  <img src="docs/img/pt/dex-tipos.png" width="170" alt="Tipos Water e Ground combinados, com fraquezas e resistências">
  <img src="docs/img/pt/dex-times.png" width="170" alt="Times do Mundial de 2026, por colocação">
</p>

- **Por geração**: escolha uma geração e veja stats, tipos, golpes e habilidades como eram nela, com uma aba para o que mudou.
- **Página de cada Pokémon**: habilidades, dano recebido, stats base e nos níveis 50 e 100, linha evolutiva, golpes e a versão brilhante. Megas e Primals têm página própria.
- **Versus**: dois Pokémon lado a lado.
- **Tipos**: um tipo ou dois combinados, com o que é forte e fraco contra eles e quais Pokémon têm a combinação.
- **Competitivo**: golpes, itens, habilidades e parceiros mais usados, pelas estatísticas do Smogon (gerações 3, 4, 5, 8 e 9).
- **Times**: equipes da fase final do Mundial de 2023 a 2026 e de finais de torneio do Smogon.
- **Busca geral**: a lupa do topo procura em tudo de uma vez.

## Seu save

<p align="center">
  <img src="docs/img/pt/save-resumo.png" width="170" alt="Resumo do save: tempo de jogo, dinheiro, insígnias, Pokédex e equipe">
  <img src="docs/img/pt/save-pc.png" width="170" alt="Uma caixa do PC, com busca e filtros">
  <img src="docs/img/pt/save-pokemon.png" width="170" alt="Detalhe de um Garchomp do save: natureza, item, habilidade e golpes">
  <img src="docs/img/pt/save-montar.png" width="170" alt="Equipe do competitivo adaptada aos Pokémon do save">
</p>

- **Resumo**: tempo de jogo, dinheiro, insígnias e o que ainda falta na Pokédex.
- **Equipe e PC**: stats, IVs, EVs, natureza, habilidade, item, Hidden Power e golpes de cada Pokémon, com busca e filtros em todas as caixas.
- **Análise da equipe**: fraquezas, resistências e cobertura dos golpes.
- **Dex do jogo**: os Pokémon, golpes e habilidades do jogo do seu save, incluindo os das ROM hacks. No Quetzal, mostra no mapa onde encontrar cada Pokémon.
- **Montar equipe**: em todas as ROM hacks da lista, menos o Unbound, parte de equipes reais do competitivo e adapta com os Pokémon que você tem, dizendo o que ensinar e qual item dar. Nos outros jogos, monta a equipe só com os seus Pokémon.
- **O que mudou**: ao abrir o save depois de jogar, mostra quem chegou, evoluiu, subiu de nível ou aprendeu golpes.
- **Guardar e compartilhar**: equipes salvas, imagem da equipe e exportação para planilha (CSV), Pokémon Showdown ou JSON.

### Jogos suportados

| | Jogos |
|---|---|
| **ROM hacks de GBA** | Quetzal (testado na Alpha 9), Unbound (2.1 em diante), SoulGold, Emerald Imperium (1.3.1), Journey (1.0.5), Heart and Soul (2.0.6), Generation 3 Evolved (1.1.7), Super Emerald (1.9.13) |
| **GBA** | Ruby / Sapphire, Emerald, FireRed / LeafGreen |
| **DS** | Diamond / Pearl, Platinum, HeartGold / SoulSilver, Black / White, Black 2 / White 2 |

Seu jogo não está na lista? Em **Seu save funciona?**, na tela inicial, confira se o save abre. Se não abrir, dá para pedir suporte ali mesmo.

### Como abrir o save

1. Ache o arquivo no seu emulador. No Android, ele costuma ficar na pasta de saves do My Boy!, do Pizza Boy ou do RetroArch.
2. Entre em <https://savdex.pages.dev/> e toque em **Abrir meu save**. No computador, dá para arrastar o arquivo até a página.
3. Na próxima visita, o último save abre sozinho.

São aceitos `.sav`, `.dsv` (DeSmuME), `.sps` (GameShark) e `.duc` (Action Replay DS).

Sem um save à mão? Toque em **Ver um save de exemplo**.

## Do seu jeito

<img src="docs/img/pt/estilos.png" alt="A página do Gengar nos estilos Pixelado e Arredondado, cada um no tema claro e no escuro">

- **Dois estilos**, Pixelado e Arredondado, com tema claro e escuro.
- **Português, inglês e espanhol**. Os nomes de Pokémon, golpes, itens e habilidades ficam em inglês em todos.
- **Celular e computador**. Dá para instalar como app pelo navegador.
- **Sem internet**: as páginas que você já viu continuam abrindo, e em Configurações dá para guardar a Dex geral inteira no aparelho.

## Privacidade

- O arquivo do save não sai do aparelho. Uma cópia do último fica guardada só no seu navegador, e o botão **Esquecer este save** a apaga.
- Não há conta, anúncios nem cookies. O site conta visitas com o Cloudflare Web Analytics, que não recebe nada do seu save, e soma por dia quais jogos e funções são usados, sem identificar ninguém. Essa soma pode ser desligada nas Configurações.
- **Com IA**, no Montar equipe, é opcional. Se você usar, a lista dos seus Pokémon (nunca o arquivo) vai para o serviço que você escolher, Google Gemini ou Groq, com a sua própria chave.
- **Pedir suporte a um jogo** também é opcional. O pedido leva só os dados que aparecem na tela, como o nome do jogo e o código da ROM, nunca o save nem a ROM.

O texto completo está em [Privacidade](https://savdex.pages.dev/#privacidade), no site.

## Por dentro

Site estático feito com [Astro](https://astro.build/) e [Preact](https://preactjs.com/), publicado no Cloudflare Pages. Só os pedidos de jogos e a contagem de uso passam por um servidor, em [`functions/`](functions). Para mexer no código, comece pelo [`AGENTS.md`](AGENTS.md) e pelo [índice dos documentos](docs/INDEX.md).

## Créditos

- Dados: [Pokémon Showdown](https://pokemonshowdown.com/), [PokeAPI](https://pokeapi.co/), [Smogon](https://www.smogon.com/) e [Victory Road](https://victoryroad.pro/).
- Sprites: [PokeAPI/sprites](https://github.com/PokeAPI/sprites).

Projeto de fã, sem vínculo com Nintendo, Game Freak, The Pokémon Company ou com os autores das ROM hacks.
