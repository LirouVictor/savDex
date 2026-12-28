// Tabelas dos hacks do pokeemerald-expansion, cada uma baixada só quando um save daquele jogo pede. Jogo novo da
// família: rode `npm run expansion`, acrescente aqui e em EXPANSION_GAMES (src/parser/expansion.js).
export const EXPANSION_PACKS = {
  soulgold: {
    tables: () => import('./soulgold.json'), learn: () => import('./soulgold-learn.json'),
    teach: () => import('./soulgold-teach.json'), abilities: () => import('./soulgold-ability-text.json'),
  },
  imperium: {
    tables: () => import('./imperium.json'), learn: () => import('./imperium-learn.json'),
    teach: () => import('./imperium-teach.json'), abilities: () => import('./imperium-ability-text.json'),
  },
  journey: {
    tables: () => import('./journey.json'), learn: () => import('./journey-learn.json'),
    teach: () => import('./journey-teach.json'), abilities: () => import('./journey-ability-text.json'),
  },
};
