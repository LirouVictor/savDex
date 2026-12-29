// Trava contra publicar save, ROM ou qualquer arquivo que não devia estar no repositório, que é público. Roda antes de cada
// commit e de cada envio (.githooks/), e de novo no `npm test`. É uma lista do que PODE entrar: um arquivo de tipo
// desconhecido é recusado, e o conteúdo também conta, porque um save renomeado para .json continua sendo um save.
//   node tools/trava.mjs --ligar | --commit | --envio

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const TEXTO = /\.(js|jsx|mjs|cjs|json|md|astro|css|html|svg|txt|yml|webmanifest|sql|sh|py|cmd|c)$/;
const SEM_TIPO = /(^|\/)(\.gitignore|\.gitkeep|\.node-version|_headers|LICENSE|VERSION)$|^\.githooks\/[a-z-]+$|^\.claude\/skills\/impeccable\/scripts\/impeccable$/;
// Imagem só onde o site e os documentos usam: captura de tela esquecida em outra pasta é recusada
const IMAGEM = /^(docs\/img|public\/icons|src\/data\/maps)\/.+\.png$|^public\/sprites\/pokemon\/(shiny\/)?\d+(-[a-z]+)?\.png$/;
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
const LETRAS_SEGUIDAS = 20000; // um save em base64 tem mais de 40 mil

/** @returns {string|null} por que este arquivo não pode ir para o repositório */
export function motivo(caminho, bytes) {
  if (IMAGEM.test(caminho)) return bytes.subarray(0, 4).equals(PNG) ? null : 'diz que é imagem, mas não é';
  if (/\.png$/.test(caminho)) return 'imagem fora das pastas de imagens';
  if (!TEXTO.test(caminho) && !SEM_TIPO.test(caminho)) return 'tipo de arquivo fora da lista permitida';
  if (bytes.includes(0)) return 'tem conteúdo binário, como um save ou uma ROM';
  if ((bytes.toString('latin1').match(/[A-Za-z0-9+/]+/g) || []).some(x => x.length >= LETRAS_SEGUIDAS)) return 'tem um arquivo inteiro escondido em texto (base64)';
  return null;
}

const git = (args, input) => execFileSync('git', args, { input, maxBuffer: 1 << 30, stdio: ['pipe', 'pipe', 'pipe'] });
const linhas = b => b.toString().split('\0').filter(Boolean);

/** [caminho, bytes] de cada [caminho, objeto do git], num processo só: um por arquivo levava meio minuto. */
function comBytes(pares) {
  if (!pares.length) return [];
  const saida = git(['cat-file', '--batch'], pares.map(([, o]) => `${o}\n`).join(''));
  let i = 0;
  return pares.map(([caminho]) => {
    const fim = saida.indexOf(10, i), tamanho = Number(saida.toString('latin1', i, fim).split(' ')[2]);
    if (!Number.isInteger(tamanho)) throw new Error(`Não consegui ler ${caminho} do git`);
    i = fim + 1 + tamanho + 1;
    return [caminho, saida.subarray(fim + 1, fim + 1 + tamanho)];
  });
}

/** Os arquivos novos ou mudados que um `git diff` cru lista: ":modo modo antes depois letra", e depois o caminho. */
function mudados([comando, ...args]) {
  const campos = linhas(git([comando, '--diff-filter=d', '-z', ...args])), pares = [];
  for (let i = 0; i + 1 < campos.length; i += 2) pares.push([campos[i + 1], campos[i].split(' ')[3]]);
  return comBytes(pares);
}

/** O que está preparado para o commit, como vai entrar nele (e não como está na pasta). */
const doCommit = () => mudados(['diff', '--cached', '--raw', '--no-abbrev', '--no-renames']);

/** Tudo em cada commit que ainda não está no GitHub: apagar o arquivo num commit seguinte não o tira do histórico. */
const doEnvio = entrada => entrada.split('\n').filter(Boolean).map(l => l.split(' ')[1])
  .filter(sha => !/^0+$/.test(sha)) // apagando uma branch
  .flatMap(sha => git(['rev-list', sha, '--not', '--remotes']).toString().split('\n').filter(Boolean))
  .flatMap(commit => mudados(['diff-tree', '--root', '-r', '-m', '--no-commit-id', '--no-renames', commit]));

/** Tudo o que o git acompanha, para o teste. */
export const doRepositorio = () => comBytes(linhas(git(['ls-files', '-s', '-z'])).map(l => { const [info, caminho] = l.split('\t'); return [caminho, info.split(' ')[1]]; }));
export const recusados = arquivos => arquivos.map(([c, b]) => [c, motivo(c, b)]).filter(([, m]) => m).map(([c, m]) => `${c}: ${m}`);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const modo = process.argv[2];
  if (modo === '--ligar') {
    try { git(['config', 'core.hooksPath', '.githooks']); } catch { /* sem git (pacote baixado): não há o que travar */ }
  } else {
    const ruins = recusados(modo === '--envio' ? doEnvio(readFileSync(0, 'utf8')) : doCommit());
    if (ruins.length) {
      console.error(`TRAVA: ${modo === '--envio' ? 'nada foi enviado' : 'o commit não foi feito'}. O repositório é público, e isto não pode entrar:\n${ruins.map(r => `  ${r}`).join('\n')}\nTire o arquivo. Se ele faz parte do projeto, acrescente o tipo ou a pasta em tools/trava.mjs, com o ok do autor.`);
      process.exit(1);
    }
  }
}
