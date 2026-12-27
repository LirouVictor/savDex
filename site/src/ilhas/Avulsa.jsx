import { useEffect, useState } from 'preact/hooks';
import { RAIZ } from '../raiz.js';
import { parteDe } from '../chave.js';
import { Falha } from './pecas.jsx';
import Especie from './Especie.jsx';
import Mega from './Mega.jsx';
import { Golpe, Habilidade, Item } from './Detalhes.jsx';

const PECA = { pokemon: d => (d.base ? Mega : Especie), golpes: () => Golpe, habilidades: () => Habilidade, itens: () => Item };

/** A página do endereço aberto, com os dados do pacote que o service worker guardou (src/sw-template.js). */
export default function Avulsa() {
  const [d, setD] = useState(null), [erro, setErro] = useState(false);
  const [tipo, url] = location.pathname.slice(RAIZ.length).split('/');
  const abrir = () => {
    setErro(false);
    fetch(`${RAIZ}dados/pacote-${tipo}-${parteDe(tipo, url)}.json`).then(r => r.json()).then(p => { if (!p[url]) throw new Error('fora do pacote'); setD(p[url]); }).catch(() => setErro(true));
  };
  useEffect(abrir, []);
  useEffect(() => {
    if (!d) return;
    document.title = `${d.forma ? `${d.nome} (${d.forma})` : d.nome} · savDex`;
    if (tipo === 'pokemon') document.querySelector('.topbar').classList.add('top-tipo', `t-${d.v.at(-1)[1][0][0]}`);
    document.querySelectorAll('.dex-tabs a').forEach(a => { if (a.pathname === `${RAIZ}${tipo === 'pokemon' ? '' : `${tipo}/`}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }, [d]);
  if (erro) return <Falha repetir={abrir} />;
  if (!d) return <p class="hint" role="status">Carregando…</p>;
  const Peca = PECA[tipo](d);
  return <Peca json={JSON.stringify(d)} />;
}
