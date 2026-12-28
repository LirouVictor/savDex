// Abre a ROM com um save no mGBA (tools/gbarun.c), aperta os botões do roteiro e devolve as telas e o save.
// Sem a ROM, o save ou o emulador, o comando falha e diz o que falta: teste pulado pareceria teste aprovado.
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const ROOT = path.resolve(import.meta.dirname, '..');
const SOURCE = path.join(ROOT, 'tools/gbarun.c');
const BIN = path.join(ROOT, 'node_modules/.cache/gbarun');
/** Onde ficam as telas da última execução, para conferir no olho quando um teste falha (fora do git). */
export const SHOTS = path.join(ROOT, 'node_modules/.cache/test-jogo');

function emulator() {
  if (existsSync(BIN) && statSync(BIN).mtimeMs > statSync(SOURCE).mtimeMs) return BIN;
  mkdirSync(path.dirname(BIN), { recursive: true });
  try {
    execFileSync('gcc', ['-O2', '-o', BIN, SOURCE, '-lmgba', '-lpng'], { stdio: 'pipe' });
  } catch (e) {
    throw new Error(`Não deu para compilar tools/gbarun.c. Falta o mGBA? (apt install gcc libmgba-dev libpng-dev)\n${e.stderr ?? e.message}`);
  }
  return BIN;
}

/** Caminho da ROM em fixtures/rom/ (ou na variável de ambiente). */
export function findRom(pattern, env) {
  const dir = path.join(ROOT, 'fixtures/rom');
  const name = existsSync(dir) && readdirSync(dir).find(f => pattern.test(f));
  const file = process.env[env] || (name && path.join(dir, name));
  if (!file || !existsSync(file)) throw new Error(`Falta a ROM: ponha o .gba em fixtures/rom/ ou aponte ${env}. Onde pegar: docs/EDICAO.md.`);
  return file;
}

export function findSave(name, env) {
  const file = process.env[env] || path.join(ROOT, 'fixtures', name);
  if (!existsSync(file)) throw new Error(`Falta o save: ponha-o em fixtures/${name} ou aponte ${env}. Onde pegar: docs/EDICAO.md.`);
  return new Uint8Array(readFileSync(file));
}

/**
 * @param {string} rom
 * @param {Uint8Array} save
 * @param {string[]} script comandos do gbarun; `tela NOME` guarda a tela
 * @param {string} label nome da pasta das fotos
 * @returns {Promise<{ screens: Record<string, Uint8Array>, save: Uint8Array }>} telas em RGB (240×160) e o save como o jogo deixou
 */
export async function play(rom, save, script, label) {
  const bin = emulator();
  const work = mkdtempSync(path.join(tmpdir(), 'savdex-jogo-'));
  const shots = path.join(SHOTS, label);
  rmSync(shots, { recursive: true, force: true });
  mkdirSync(shots, { recursive: true });
  const names = [];
  const lines = script.flatMap(line => {
    const [cmd, name] = line.split(' ');
    if (cmd !== 'tela') return [line];
    names.push(name);
    return [`raw ${name}.rgb`, `shot ${name}.png`];
  });
  try {
    writeFileSync(path.join(work, 'jogo.sav'), save);
    writeFileSync(path.join(work, 'roteiro.txt'), lines.join('\n'));
    await promisify(execFile)(bin, [rom, 'jogo.sav', 'roteiro.txt', '--grava'], { cwd: work });
    for (const n of names) writeFileSync(path.join(shots, `${n}.png`), readFileSync(path.join(work, `${n}.png`)));
    return {
      screens: Object.fromEntries(names.map(n => [n, new Uint8Array(readFileSync(path.join(work, `${n}.rgb`)))])),
      save: new Uint8Array(readFileSync(path.join(work, 'jogo.sav'))),
    };
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}
