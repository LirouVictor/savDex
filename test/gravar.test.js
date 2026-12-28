// Gravar no arquivo da pessoa: o save dela nunca pode ficar pior do que estava (docs/EDICAO.md).
import { describe as suite, it, expect } from 'vitest';
import { comSufixo, escolherDeNovo, gravar } from '../src/editor/gravar.js';

const bytes = (...v) => new Uint8Array(v);
/** Um arquivo de mentira com os métodos do navegador que o app usa. */
function arquivo(conteudo, { permissao = 'granted', pedido = 'granted', aoGravar = b => b, some = false } = {}) {
  const f = {
    conteudo, gravacoes: 0, some,
    queryPermission: async () => permissao, requestPermission: async () => pedido,
    getFile: async () => { if (f.some) throw new Error('NotFoundError'); return { arrayBuffer: async () => f.conteudo.slice().buffer }; },
    createWritable: async () => {
      let novo;
      return { write: async b => { novo = aoGravar(new Uint8Array(b), ++f.gravacoes, f); }, close: async () => { if (novo) f.conteudo = novo; }, abort: async () => {} };
    },
  };
  return f;
}
const original = bytes(1, 2, 3), editado = bytes(1, 9, 3);
const erro = p => p.then(() => null, e => e.codigo);

suite('gravar o save editado no arquivo', () => {
  it('Dado o arquivo como foi aberto, quando salvo, então ele fica com a edição e a cópia do original foi guardada antes', async () => {
    let copia = null;
    const f = arquivo(original);
    await gravar(f, { esperado: original, novo: editado, guardar: async b => { expect(f.gravacoes).toBe(0); copia = new Uint8Array(b); return true; } });
    expect(f.conteudo).toEqual(editado);
    expect(copia).toEqual(original);
  });

  it('Dado que a pessoa jogou depois de abrir, quando salvo, então nada é gravado', async () => {
    const jogado = bytes(7, 7, 7), f = arquivo(jogado);
    expect(await erro(gravar(f, { esperado: original, novo: editado }))).toBe('mudou');
    expect(f.conteudo).toEqual(jogado);
    expect(f.gravacoes).toBe(0);
  });

  it('Dado que a pessoa jogou depois, quando ela confirma, então grava e devolve o que havia lá', async () => {
    const jogado = bytes(7, 7, 7), f = arquivo(jogado);
    expect(new Uint8Array(await gravar(f, { esperado: original, novo: editado, mesmoMudado: true }))).toEqual(jogado);
    expect(f.conteudo).toEqual(editado);
  });

  it('sem permissão, nada é lido nem gravado', async () => {
    const f = arquivo(original, { permissao: 'prompt', pedido: 'denied' });
    expect(await erro(gravar(f, { esperado: original, novo: editado }))).toBe('permissao');
    expect(f.gravacoes).toBe(0);
  });

  it('sem conseguir guardar a cópia, nada é gravado', async () => {
    const f = arquivo(original);
    expect(await erro(gravar(f, { esperado: original, novo: editado, guardar: async () => false }))).toBe('sem-copia');
    expect(f.gravacoes).toBe(0);
  });

  it('arquivo apagado ou movido: avisa', async () => {
    expect(await erro(gravar(arquivo(original, { some: true }), { esperado: original, novo: editado }))).toBe('sumiu');
  });

  it('Dada uma gravação pela metade, quando o app lê de novo, então ele devolve o original ao arquivo', async () => {
    const f = arquivo(original, { aoGravar: (b, n) => (n === 1 ? b.slice(0, 1) : b) });
    expect(await erro(gravar(f, { esperado: original, novo: editado }))).toBe('nao-gravou');
    expect(f.conteudo).toEqual(original);
  });

  it('erro do navegador ao escrever: o arquivo segue como estava', async () => {
    const f = arquivo(original, { aoGravar: () => { throw new Error('disco cheio'); } });
    expect(await erro(gravar(f, { esperado: original, novo: editado }))).toBe('nao-gravou');
    expect(f.conteudo).toEqual(original);
  });

  it('se nem a volta deu certo, diz que o arquivo estragou, para a pessoa usar a cópia', async () => {
    const f = arquivo(original, { aoGravar: b => b.slice(0, 1) });
    expect(await erro(gravar(f, { esperado: original, novo: editado }))).toBe('estragou');
  });

  it('o download leva o nome do save com "-editado"', () => {
    expect(comSufixo('Pokemon Quetzal.v1.sav', 'editado')).toBe('Pokemon Quetzal.v1-editado.sav');
    expect(comSufixo('save', 'editado')).toBe('save-editado.sav');
  });
});

suite('escolher de novo o arquivo que o navegador não acha mais', () => {
  // A referência guardada pode morrer: arquivo movido, renomeado ou trocado por outro com o mesmo nome
  const chaveDe = async b => (new Uint8Array(b)[0] === 1 ? 'meu-save' : 'outro');
  const preparar = handle => { const p = { adotado: null, chave: 'meu-save', chaveDe, escolher: async () => handle, trocar: h => { p.adotado = h; } }; return p; };

  it('Dado o .sav recriado, quando a pessoa o escolhe, então a edição passa a gravar nele', async () => {
    const f = arquivo(editado), p = preparar(f);
    expect(await escolherDeNovo(p)).toBe(null);
    expect(p.adotado).toBe(f);
    await gravar(p.adotado, { esperado: editado, novo: original });
    expect(f.conteudo).toEqual(original);
  });

  it('Dado o save de outro jogo ou treinador, quando ela o escolhe, então ele não é adotado nem gravado', async () => {
    const f = arquivo(bytes(5, 5, 5)), p = preparar(f);
    expect(await escolherDeNovo(p)).toBe('outro-save');
    expect(p.adotado).toBe(null);
    expect(f.gravacoes).toBe(0);
  });

  it('desistir da escolha não muda nada', async () => {
    const p = preparar(null);
    expect(await escolherDeNovo(p)).toBe('');
    expect(p.adotado).toBe(null);
  });

  it('o arquivo escolhido também não abre: avisa', async () => {
    const p = preparar(arquivo(original, { some: true }));
    expect(await escolherDeNovo(p)).toBe('sumiu');
    expect(p.adotado).toBe(null);
  });
});
