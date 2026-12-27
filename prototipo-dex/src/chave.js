// Nome → chave de comparação e endereço. O mesmo nome muda de grafia entre os jogos ("ThunderPunch" e "Thunder Punch"),
// então a comparação usa só letras e números; o endereço da página mantém as palavras separadas.

const limpo = s => String(s ?? '').replace(/♀/g, ' f').replace(/♂/g, ' m').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const chave = s => limpo(s).replace(/[^a-z0-9]/g, '');
export const endereco = s => limpo(s).replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const chaveEspecie = sp => chave(sp.form ? `${sp.name} ${sp.form}` : sp.name);

/** O vizinho que a página do Pokémon mostra no topo: "endereço~sprite~número", e nas megas "~Mega_X" no fim. Sem espaço, que separa os itens da ordem guardada. */
export const vizinhoDaLista = (url, sprite, num, mega) => [url, sprite, num, ...(mega ? [mega.replaceAll(' ', '_')] : [])].join('~');
