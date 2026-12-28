// Grava o save editado no próprio arquivo, pela referência que o navegador guarda (File System Access). A ordem protege o
// save: conferir se o arquivo ainda é o que foi aberto, guardar a cópia, gravar, ler de novo e, se não bateu, devolver o
// que estava lá. No Android a gravação não é atômica: uma queda no meio deixa o arquivo pela metade.

/** `codigo`: permissao, sumiu, mudou, sem-copia, nao-gravou (o arquivo ficou como estava) ou estragou (só a cópia salva). */
export class ErroAoGravar extends Error {
  constructor(codigo, causa) {
    super(codigo, { cause: causa });
    this.name = 'ErroAoGravar';
    this.codigo = codigo;
  }
}

export const mesmosBytes = (a, b) => {
  const x = new Uint8Array(a), y = new Uint8Array(b);
  return x.length === y.length && x.every((v, i) => v === y[i]);
};

const ler = async handle => (await handle.getFile()).arrayBuffer();
async function escrever(handle, bytes) {
  const saida = await handle.createWritable();
  try { await saida.write(bytes); } catch (e) { await saida.abort?.().catch(() => {}); throw e; }
  await saida.close();
}

/**
 * @param {FileSystemFileHandle} handle
 * @param {{ esperado: ArrayBuffer|Uint8Array, novo: ArrayBuffer|Uint8Array, guardar?: (atual: ArrayBuffer) => Promise<boolean>, mesmoMudado?: boolean }} p
 *   `esperado` = o que o arquivo tinha quando foi aberto; `guardar` = guarda a cópia antes, e sem ela nada é gravado;
 *   `mesmoMudado` = a pessoa já sabe que o arquivo mudou e quer gravar assim mesmo
 * @returns {Promise<ArrayBuffer>} o que estava no arquivo antes
 */
export async function gravar(handle, { esperado, novo, guardar, mesmoMudado = false }) {
  const modo = { mode: 'readwrite' };
  let atual;
  try {
    // Primeiro a permissão: o navegador só pergunta logo depois do toque
    if ((await handle.queryPermission(modo)) !== 'granted' && (await handle.requestPermission(modo)) !== 'granted') throw new ErroAoGravar('permissao');
  } catch (e) { throw e instanceof ErroAoGravar ? e : new ErroAoGravar('permissao', e); }
  try { atual = await ler(handle); } catch (e) { throw new ErroAoGravar('sumiu', e); }
  if (!mesmoMudado && !mesmosBytes(atual, esperado)) throw new ErroAoGravar('mudou');
  if (guardar && !(await guardar(atual))) throw new ErroAoGravar('sem-copia');

  let causa;
  try {
    await escrever(handle, novo);
    if (mesmosBytes(await ler(handle), novo)) return atual;
  } catch (e) { causa = e; }
  try {
    if (!mesmosBytes(await ler(handle), atual)) await escrever(handle, atual);
    if (mesmosBytes(await ler(handle), atual)) throw new ErroAoGravar('nao-gravou', causa);
  } catch (e) { if (e instanceof ErroAoGravar) throw e; }
  throw new ErroAoGravar('estragou', causa);
}

/**
 * Troca a referência que o navegador não acha mais pelo arquivo que a pessoa escolher, se ele for do mesmo save: sem essa
 * conferência, o Desfazer gravaria o original por cima do save de outro jogo.
 * @param {{ chave: string, chaveDe: (bytes: ArrayBuffer) => Promise<string|null>, escolher: () => Promise<FileSystemFileHandle|null>, trocar: (h: FileSystemFileHandle) => void }} p
 * @returns {Promise<string|null>} null = trocou; '' = a pessoa desistiu; ou o código do erro (sumiu, outro-save)
 */
export async function escolherDeNovo({ chave, chaveDe, escolher, trocar }) {
  const handle = await escolher();
  if (!handle) return '';
  let bytes;
  try { bytes = await ler(handle); } catch (e) { console.error(e); return 'sumiu'; }
  if ((await chaveDe(bytes)) !== chave) return 'outro-save';
  trocar(handle);
  return null;
}

/** "jogo.sav" → "jogo-editado.sav", para o download não se confundir com o original. */
export const comSufixo = (nome, sufixo) => (/\.[^.]+$/.test(nome) ? nome.replace(/(\.[^.]+)$/, `-${sufixo}$1`) : `${nome}-${sufixo}.sav`);
