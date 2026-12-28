<div align="center">

<a href="https://savdex.pages.dev/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/img/logo-fundo-escuro.svg">
    <img src="docs/img/logo-fundo-claro.svg" width="372" alt="savDex">
  </picture>
</a>

**A complete Pokédex and a Pokémon save reader, right in your browser.**

### [Open savDex](https://savdex.pages.dev/)

Free, with no sign-up and nothing to install.

**English** · [Português](README.pt.md) · [Español](README.es.md)

<img src="docs/img/en/capa.png" alt="savDex on desktop, showing Garchomp's page in the Full Dex, and on a phone, showing a save summary">

</div>

savDex has two parts, and you switch between them at the top of the screen:

- **Full Dex**: Pokémon, moves, abilities, types, items and natures from the official games, generations 1 to 9. No save needed.
- **Save**: open your game's save file to see the trainer, the party and every PC box. It works with the official GBA and DS games and with the ROM hacks Quetzal, Unbound, SoulGold, Emerald Imperium, Journey, Heart and Soul, Generation 3 Evolved and Super Emerald.

Your save is read on your device and is **never uploaded to any server**. The app only reads the file, unless you edit a Quetzal or Unbound save and tap **Save to the game**; it keeps a copy of the original first.

## Full Dex

<p align="center">
  <img src="docs/img/en/dex-pokemon.png" width="170" alt="Charizard's page: types, abilities and damage taken">
  <img src="docs/img/en/dex-versus.png" width="170" alt="Garchomp and Dragonite side by side, with their stats compared">
  <img src="docs/img/en/dex-tipos.png" width="170" alt="Water and Ground types combined, with weaknesses and resistances">
  <img src="docs/img/en/dex-times.png" width="170" alt="Teams from the 2026 World Championships, by placement">
</p>

- **By generation**: pick a generation to see stats, types, moves and abilities as they were in it, with a tab for what changed.
- **A page for each Pokémon**: abilities, damage taken, base stats and stats at levels 50 and 100, evolution line, moves and the shiny version. Megas and Primals have their own pages.
- **Versus**: two Pokémon side by side.
- **Types**: one type or two combined, with what is strong and weak against them and which Pokémon have the combination.
- **Competitive**: the most used moves, items, abilities and teammates, from Smogon statistics (generations 3, 4, 5, 8 and 9).
- **Teams**: top cut teams from the 2023 to 2026 World Championships and from Smogon tournament finals.
- **Search everything**: the magnifying glass at the top looks through the whole Dex at once.

## Your save

<p align="center">
  <img src="docs/img/en/save-resumo.png" width="170" alt="Save summary: play time, money, badges, Pokédex and party">
  <img src="docs/img/en/save-pc.png" width="170" alt="A PC box, with search and filters">
  <img src="docs/img/en/save-pokemon.png" width="170" alt="Details of a Garchomp from the save: nature, item, ability and moves">
  <img src="docs/img/en/save-montar.png" width="170" alt="A competitive team adapted to the Pokémon in the save">
</p>

- **Summary**: play time, money, badges and what is still missing from your Pokédex.
- **Party and PC**: stats, IVs, EVs, nature, ability, item, Hidden Power and moves of each Pokémon, with search and filters across every box.
- **Party analysis**: weaknesses, resistances and move coverage.
- **Game Dex**: the Pokémon, moves and abilities of your save's game, including those of the ROM hacks. In Quetzal, it shows on the map where to find each Pokémon.
- **Team builder**: in every supported ROM hack except Unbound, it starts from real competitive teams and adapts them to the Pokémon you have, telling you what to teach and which item to give. In the other games, it builds a team from your Pokémon alone.
- **What changed**: when you open the save after playing, it shows who arrived, evolved, leveled up or learned moves.
- **Keep and share**: saved teams, a party image and export to spreadsheet (CSV), Pokémon Showdown or JSON.

### Supported games

| | Games |
|---|---|
| **GBA ROM hacks** | Quetzal (tested on Alpha 9), Unbound (2.1 and later), SoulGold, Emerald Imperium (1.3.1), Journey (1.0.5), Heart and Soul (2.0.6), Generation 3 Evolved (1.1.7), Super Emerald (1.9.13) |
| **GBA** | Ruby / Sapphire, Emerald, FireRed / LeafGreen |
| **DS** | Diamond / Pearl, Platinum, HeartGold / SoulSilver, Black / White, Black 2 / White 2 |

Is your game not on the list? In **Does your save work?**, on the home screen, check whether the save opens. If it does not, you can request support right there.

### How to open your save

1. Find the file in your emulator. On Android, it is usually in the saves folder of My Boy!, Pizza Boy or RetroArch.
2. Go to <https://savdex.pages.dev/> and tap **Open my save**. On a computer, you can drag the file onto the page.
3. On your next visit, the last save opens by itself.

Accepted files: `.sav`, `.dsv` (DeSmuME), `.sps` (GameShark) and `.duc` (Action Replay DS).

No save at hand? Tap **See an example save**.

## Make it yours

<img src="docs/img/en/estilos.png" alt="Gengar's page in the Pixel and Rounded styles, each in the light and dark themes">

- **Two styles**, Pixel and Rounded, with light and dark themes.
- **Portuguese, English and Spanish**. The names of Pokémon, moves, items and abilities stay in English in all of them.
- **Phone and computer**. You can install it as an app from the browser.
- **Offline**: pages you have already seen keep opening, and in Settings you can save the whole Full Dex to your device.

## Privacy

- The save file stays on your device. A copy of the last one is kept only in your browser, and the **Forget this save** button deletes it.
- There are no accounts, ads or cookies. The site counts visits with Cloudflare Web Analytics, which receives nothing from your save, and adds up per day which games and features are used, without identifying anyone. You can turn that count off in Settings.
- **With AI**, in the team builder, is optional. If you use it, the list of your Pokémon (never the file) goes to the service you choose, Google Gemini or Groq, with your own key.
- **Requesting support for a game** is also optional. The request carries only the details shown on the screen, such as the game's name and the ROM's code, never the save or the ROM.

The full text is under [Privacy](https://savdex.pages.dev/#privacidade), on the site.

## Under the hood

A static site built with [Astro](https://astro.build/) and [Preact](https://preactjs.com/), hosted on Cloudflare Pages. Only game requests and the usage count go through a server, in [`functions/`](functions). To work on the code, start with [`AGENTS.md`](AGENTS.md) and the [documentation index](docs/INDEX.md) (both in Portuguese).

## Credits

- Data: [Pokémon Showdown](https://pokemonshowdown.com/), [PokeAPI](https://pokeapi.co/), [Smogon](https://www.smogon.com/) and [Victory Road](https://victoryroad.pro/).
- Sprites: [PokeAPI/sprites](https://github.com/PokeAPI/sprites).

A fan project, not affiliated with Nintendo, Game Freak, The Pokémon Company or the authors of the ROM hacks.
