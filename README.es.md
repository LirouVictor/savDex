<div align="center">

<a href="https://savdex.pages.dev/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/img/logo-fundo-escuro.svg">
    <img src="docs/img/logo-fundo-claro.svg" width="372" alt="savDex">
  </picture>
</a>

**Una Pokédex completa y un lector y editor de partidas de Pokémon, directamente en el navegador.**

### [Abrir savDex](https://savdex.pages.dev/)

Gratis, sin registro y sin instalar nada.

[English](README.md) · [Português](README.pt.md) · **Español**

<img src="docs/img/es/capa.png" alt="savDex en el ordenador, con la página de Garchomp en la Dex general, y en el móvil, con el resumen de una partida">

</div>

savDex tiene dos partes, y cambias de una a otra en la parte de arriba de la pantalla:

- **Dex general**: Pokémon, movimientos, habilidades, tipos, objetos y naturalezas de los juegos oficiales, de la generación 1 a la 9. No necesita partida guardada.
- **Partida**: abre el archivo de guardado de tu juego y mira el entrenador, el equipo y todas las cajas del PC. Funciona con los juegos oficiales de GBA y DS y con los ROM hacks Quetzal, Unbound, SoulGold, Emerald Imperium, Journey, Heart and Soul, Generation 3 Evolved y Super Emerald.

La partida se lee en tu dispositivo y **no se envía a ningún servidor**. La app solo lee el archivo, salvo que edites una partida de Quetzal o Unbound y toques **Guardar en el juego**; antes, guarda una copia del original.

## Dex general

<p align="center">
  <img src="docs/img/es/dex-pokemon.png" width="170" alt="Página de Charizard: tipos, habilidades y daño recibido">
  <img src="docs/img/es/dex-versus.png" width="170" alt="Garchomp y Dragonite lado a lado, con quién es más rápido y el daño de uno en el otro">
  <img src="docs/img/es/dex-tipos.png" width="170" alt="Tipos Water y Ground combinados, con debilidades y resistencias">
  <img src="docs/img/es/dex-times.png" width="170" alt="Equipos del Mundial de 2026, por clasificación">
</p>

- **Por generación**: elige una generación y mira las características, los tipos, los movimientos y las habilidades como eran en ella, con una pestaña para lo que cambió.
- **Página de cada Pokémon**: habilidades, daño recibido, características base y en los niveles 50 y 100, línea evolutiva, movimientos y la versión variocolor. Las Megas y los Primals tienen su propia página.
- **Versus**: dos Pokémon lado a lado, con quién es más rápido, cuánto daño hacen los movimientos del propio tipo de uno en el otro y el daño que recibe cada uno.
- **Tipos**: un tipo o dos combinados, con lo que es fuerte y débil contra ellos y qué Pokémon tienen la combinación.
- **Competitivo**: los movimientos, objetos, habilidades y compañeros más usados, según las estadísticas de Smogon (generaciones 3, 4, 5, 8 y 9).
- **Equipos**: equipos de la fase final del Mundial de 2023 a 2026 y de finales de torneos de Smogon.
- **Búsqueda general**: la lupa de arriba busca en toda la Dex a la vez.

## Tu partida

<p align="center">
  <img src="docs/img/es/save-resumo.png" width="170" alt="Resumen de la partida: tiempo de juego, dinero, medallas, Pokédex y logros">
  <img src="docs/img/es/save-pc.png" width="170" alt="Una caja del PC, con búsqueda y filtros">
  <img src="docs/img/es/save-pokemon.png" width="170" alt="Detalle de un Garchomp de la partida: naturaleza, objeto, habilidad y movimientos">
  <img src="docs/img/es/save-editar.png" width="170" alt="Editar un Garchomp del equipo: nivel, naturaleza, habilidad, IVs y EVs">
  <img src="docs/img/es/save-montar.png" width="170" alt="Equipo del competitivo adaptado a los Pokémon de la partida">
  <img src="docs/img/es/save-falta.png" width="170" alt="Lo que falta en la Pokédex: progreso por generación y quién está cerca de evolucionar">
  <img src="docs/img/es/save-conquistas.png" width="170" alt="Logros de la partida, con los trofeos conseguidos">
  <img src="docs/img/es/save-imagem.png" width="170" alt="Imagen del equipo lista para compartir, con los movimientos de cada Pokémon">
</p>

- **Resumen**: tiempo de juego, dinero, medallas y Pokédex.
- **Equipo y PC**: características, IVs, EVs, naturaleza, habilidad, objeto, Hidden Power y movimientos de cada Pokémon, con búsqueda y filtros en todas las cajas.
- **Editar la partida**: en Quetzal y Unbound, cambia el dinero y, en los Pokémon del equipo, nivel, naturaleza, habilidad, IVs, EVs y movimientos. [Mira cómo funciona](#editar-la-partida).
- **Análisis del equipo**: los tipos que más amenazan, lo que tus movimientos no cubren y todas las debilidades y resistencias.
- **Dex del juego**: los Pokémon, movimientos y habilidades del juego de tu partida, incluidos los de los ROM hacks. En Quetzal, muestra en el mapa dónde encontrar cada Pokémon.
- **Montar equipo**: en todos los ROM hacks de la lista, menos Unbound, parte de equipos reales del competitivo y los adapta con los Pokémon que tienes, indicando qué enseñar y qué objeto dar. En los demás juegos, monta el equipo solo con tus Pokémon.
- **Lo que falta**: el progreso de la Pokédex por generación, quién de tu partida ya puede evolucionar y cuántos niveles les faltan a los demás. En Quetzal, también el mejor lugar para capturar cada uno.
- **Logros**: 14 logros y 39 trofeos leídos de la partida, con cuánto falta para el próximo y una imagen para compartir.
- **Qué cambió**: al abrir la partida después de jugar, muestra quién llegó, evolucionó, subió de nivel o aprendió movimientos.
- **Guardar y compartir**: equipos guardados, imagen del equipo con movimientos y medallas, y exportación a hoja de cálculo (CSV), Pokémon Showdown o JSON.

### Editar la partida

1. Toca el lápiz, en el dinero o en la página de un Pokémon del equipo, y haz los cambios.
2. Revisa todo y toca **Guardar en el juego**. En Chrome y Edge, savDex graba en el propio archivo; donde el navegador no lo permite, descarga la partida editada.
3. ¿Cambiaste de idea? El original completo queda guardado en tu navegador, y **Deshacer** lo devuelve al archivo.

Cada campo se comprobó dentro del juego, en la versión en portugués de Quetzal Alpha 9 y en Unbound 2.1.1.1. En Unbound, la edición funciona de la 2.1.0 a la 2.1.1.1. Los Pokémon del PC aún no se pueden editar.

### Juegos compatibles

| | Juegos |
|---|---|
| **ROM hacks de GBA** | Quetzal (probado en la Alpha 9), Unbound (2.1 en adelante), SoulGold, Emerald Imperium (1.3.1), Journey (1.0.5), Heart and Soul (2.0.6), Generation 3 Evolved (1.1.7), Super Emerald (1.9.13) |
| **GBA** | Ruby / Sapphire, Emerald, FireRed / LeafGreen |
| **DS** | Diamond / Pearl, Platinum, HeartGold / SoulSilver, Black / White, Black 2 / White 2 |

La pantalla de inicio tiene un buscador para esta lista. ¿Tu juego no está en ella? En **Pedir un juego**, comprueba si la partida se abre y, si no se abre, pide compatibilidad allí mismo. Al lado, **Informar de un error** y **Sugerir una función** tampoco necesitan cuenta.

### Cómo abrir la partida

1. Busca el archivo en tu emulador. En Android, suele estar en la carpeta de partidas de My Boy!, Pizza Boy o RetroArch.
2. Entra en <https://savdex.pages.dev/> y toca **Abrir mi partida**. En el ordenador, puedes arrastrar el archivo hasta la página.
3. En la próxima visita, la última partida ya está abierta: toca **Partida**, arriba.

Se aceptan `.sav`, `.dsv` (DeSmuME), `.sps` (GameShark) y `.duc` (Action Replay DS).

¿No tienes una partida a mano? Toca **Ver una partida de ejemplo**.

## A tu gusto

<img src="docs/img/es/estilos.png" alt="La página de Gengar en los estilos Pixelado y Redondeado, cada uno en el tema claro y en el oscuro">

- **Dos estilos**, Pixelado y Redondeado, con tema claro y oscuro.
- **Portugués, inglés y español**. Los nombres de Pokémon, movimientos, objetos y habilidades aparecen en español en el sitio en español, y en inglés en los otros dos idiomas.
- **Móvil y ordenador**. Se puede instalar como app desde el navegador.
- **Sin internet**: las páginas que ya has visto siguen abriéndose, y en Ajustes puedes guardar toda la Dex general en el dispositivo.

## Privacidad

- El archivo de la partida no sale del dispositivo. Una copia de la última se guarda solo en tu navegador, y el botón **Olvidar esta partida** la borra.
- No hay cuentas, anuncios ni cookies. El sitio cuenta las visitas con Cloudflare Web Analytics, que no recibe nada de tu partida, y suma por día qué juegos y funciones se usan, sin identificar a nadie. Ese recuento se puede desactivar en Ajustes.
- **Con IA**, en Montar equipo, es opcional. Si lo usas, la lista de tus Pokémon (nunca el archivo) va al servicio que elijas, Google Gemini o Groq, con tu propia clave.
- **Pedir compatibilidad con un juego** también es opcional. La petición lleva solo los datos que aparecen en la pantalla, como el nombre del juego y el código de la ROM, nunca la partida ni la ROM.
- **Informar de un error** y **Sugerir una función** envían lo que escribiste, el juego y el idioma. En el error van también datos de la pantalla y del navegador, que se muestran antes del envío. La partida nunca se envía.

El texto completo está en [Privacidad](https://savdex.pages.dev/#privacidade), en el sitio.

## Por dentro

Sitio estático hecho con [Astro](https://astro.build/) y [Preact](https://preactjs.com/), publicado en Cloudflare Pages. Solo las peticiones de juegos, los errores, las sugerencias y el recuento de uso pasan por un servidor, en [`functions/`](functions). Para trabajar en el código, empieza por [`AGENTS.md`](AGENTS.md) y por el [índice de los documentos](docs/INDEX.md) (ambos en portugués).

## Créditos

- Datos: [Pokémon Showdown](https://pokemonshowdown.com/), [PokeAPI](https://pokeapi.co/), [Smogon](https://www.smogon.com/) y [Victory Road](https://victoryroad.pro/).
- Sprites: [PokeAPI/sprites](https://github.com/PokeAPI/sprites).

Proyecto de fans, sin relación con Nintendo, Game Freak, The Pokémon Company ni con los autores de los ROM hacks.
