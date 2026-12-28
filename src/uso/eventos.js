// O que a contagem de uso aceita. A mesma lista vale no aparelho (contar.js) e na função que recebe (functions/api/uso.js):
// fora dela, nada é contado. Mudou a lista? Mude docs/USO.md e a Privacidade.

const JOGOS = ['quetzal', 'unbound', 'soulgold', 'imperium', 'journey', 'heartsoul', 'gen3evolved', 'superemerald', 'emerald', 'rs', 'frlg', 'dp', 'pt', 'hgss', 'bw', 'b2w2'];
const FUNCOES = ['detalhe', 'pc', 'dex-pokemon', 'dex-golpes', 'dex-habilidades', 'falta', 'montar', 'ia', 'historico', 'salvar-equipe', 'imagem',
  'copiar-equipe', 'baixar-csv', 'baixar-txt', 'baixar-json', 'exemplo', 'funciona', 'conquistas', 'imagem-conquistas', 'editar'];

export const EVENTOS = [
  ...JOGOS.map(j => `jogo:${j}`), ...FUNCOES.map(f => `funcao:${f}`), 'arquivo:nao-abriu',
  'idioma:pt', 'idioma:en', 'idioma:es', 'estilo:pixelado', 'estilo:redondo', 'aparelho:celular', 'aparelho:computador',
];
