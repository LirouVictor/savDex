// Nome → chave de comparação e endereço. O mesmo nome muda de grafia entre os jogos ("ThunderPunch" e "Thunder Punch"),
// então a comparação usa só letras e números; o endereço da página mantém as palavras separadas.

const limpo = s => String(s ?? '').replace(/♀/g, ' f').replace(/♂/g, ' m').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const chave = s => limpo(s).replace(/[^a-z0-9]/g, '');
export const endereco = s => limpo(s).replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const chaveEspecie = sp => chave(sp.form ? `${sp.name} ${sp.form}` : sp.name);

/** As listas com frases, que existem nos dois idiomas; as outras só têm nomes, iguais nos dois. */
export const COM_TEXTO = /habilidades|itens|^times-|^pacote-/;

// As páginas para usar sem internet vão em partes: num arquivo só, o celular lia 10 MB a cada Pokémon aberto
export const PARTES = { pokemon: 40, golpes: 10, habilidades: 2, itens: 4 };
/** Em que parte está uma página: a conta sai do endereço, para o aparelho não precisar de uma lista. */
export const parteDe = (tipo, url) => [...url].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 65521, 7) % PARTES[tipo];

/** O vizinho que a página do Pokémon mostra no topo: "endereço~sprite~número", e nas megas "~Mega_X" no fim. Sem espaço, que separa os itens da ordem guardada. */
export const vizinhoDaLista = (url, sprite, num, mega) => [url, sprite, num, ...(mega ? [mega.replaceAll(' ', '_')] : [])].join('~');
