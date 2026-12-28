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
  heartsoul: {
    tables: () => import('./heartsoul.json'), learn: () => import('./heartsoul-learn.json'),
    teach: () => import('./heartsoul-teach.json'), abilities: () => import('./heartsoul-ability-text.json'),
  },
  gen3evolved: {
    tables: () => import('./gen3evolved.json'), learn: () => import('./gen3evolved-learn.json'),
    teach: () => import('./gen3evolved-teach.json'), abilities: () => import('./gen3evolved-ability-text.json'),
  },
  superemerald: {
    tables: () => import('./superemerald.json'), learn: () => import('./superemerald-learn.json'),
    teach: () => import('./superemerald-teach.json'), abilities: () => import('./superemerald-ability-text.json'),
  },
};
