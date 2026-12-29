// Save e ROM nunca vão para o repositório, que é público (AGENTS.md). A trava é testada com um git de verdade.
import { afterAll, beforeAll, describe as suite, expect, it } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { doRepositorio, motivo, recusados } from '../tools/trava.mjs';

const save = Buffer.alloc(131072, 7); save[10] = 0;

suite('o que pode entrar no repositório', () => {
  it('tudo o que está nele hoje passa', () => { expect(recusados(doRepositorio())).toEqual([]); }, 30000);

  it.each([['j2.sav'], ['fixtures/jogo.sav'], ['jogo.gba'], ['save'], ['save.bin'], ['save.zip'], ['src/data/save.json'], ['docs/img/save.png'], ['g1.png']])('recusa um save chamado %s', c => {
    expect(motivo(c, save)).toBeTruthy();
  });
  it('recusa um save escrito em base64 dentro de um arquivo de texto', () => {
    expect(motivo('src/x.js', Buffer.from(`export default '${save.toString('base64')}'`))).toBeTruthy();
  });
  it('na pasta dos sprites, só aceita PNG com nome de sprite', () => {
    const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0]);
    for (const c of ['25.png', 'shiny/25.png', '493-dark.png']) expect(motivo(`public/sprites/pokemon/${c}`, png), c).toBe(null);
    for (const c of ['tela.png', 'outra/25.png']) expect(motivo(`public/sprites/pokemon/${c}`, png), c).toBeTruthy();
    expect(motivo('public/sprites/pokemon/25.png', save)).toBeTruthy();
  });
  it('aceita código e texto com acento', () => { expect(motivo('src/x.js', Buffer.from('// edição'))).toBe(null); });
});

suite('a trava no git', () => {
  let raiz, dir;
  const git = (...a) => spawnSync('git', a, { cwd: dir, encoding: 'utf8' });
  const enviados = () => execFileSync('git', ['--git-dir', join(raiz, 'publico.git'), 'rev-list', '--all'], { encoding: 'utf8' }).trim();
  beforeAll(() => {
    raiz = mkdtempSync(join(tmpdir(), 'trava-')); dir = join(raiz, 'projeto');
    mkdirSync(join(dir, 'tools'), { recursive: true });
    execFileSync('git', ['init', '-q', '--bare', join(raiz, 'publico.git')]);
    git('init', '-q', '-b', 'teste'); git('config', 'user.name', 'teste'); git('config', 'user.email', 'teste@example.com'); git('config', 'commit.gpgsign', 'false');
    git('remote', 'add', 'origin', join(raiz, 'publico.git'));
    cpSync('tools/trava.mjs', join(dir, 'tools/trava.mjs')); cpSync('.githooks', join(dir, '.githooks'), { recursive: true });
    execFileSync('node', ['tools/trava.mjs', '--ligar'], { cwd: dir });
  });
  afterAll(() => rmSync(raiz, { recursive: true, force: true }));

  it('Dado um save preparado à força, quando faço o commit, então ele não acontece', () => {
    writeFileSync(join(dir, 'j2.sav'), save);
    git('add', '-A', '-f');
    const r = git('commit', '-m', 'x');
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('j2.sav');
    expect(git('rev-parse', '--verify', 'HEAD').status).not.toBe(0);
  });

  it('Dado um commit que pulou a trava e outro que apagou o save, quando envio, então nada sai daqui', () => {
    git('commit', '--no-verify', '-m', 'com save');
    git('rm', '-q', 'j2.sav'); git('commit', '-m', 'sem save');
    const r = git('push', 'origin', 'teste');
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain('j2.sav');
    expect(enviados()).toBe('');
  });

  it('Dado só código, quando faço o commit e envio, então os dois passam', () => {
    git('checkout', '-q', '--orphan', 'limpa');
    expect(git('commit', '-m', 'código').status).toBe(0);
    expect(git('push', 'origin', 'limpa').status).toBe(0);
    expect(enviados()).not.toBe('');
  });
});
