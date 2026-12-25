// Mini estúdio do case: uma taverna meio pronta, montada com o motor 3D da própria Dobra.
// A pessoa coloca objetos, arrasta, gira, troca a cor do fogo e a hora, e baixa uma foto da cena.
import * as THREE from 'three';
import * as S from './motor/shared.js';
import { PRESETS } from './motor/personagem.js';
import { Scene3D, loadModels } from './motor/cena.js';
import { LUZES, FRIAS } from './motor/pecas.js';
import { montagem } from './motor/montagem.js';

const MAX = 70, CORES = ['#2f7bbf', '#8a4fc4', '#c98a2b', '#1f8a72', '#b8382c', '#4f8f30'];
export const GENTE = Object.keys(PRESETS);

function sala() {
  const m = montagem(2)[0]; Object.assign(m, { ceu: 'noite', lampada: false, grid: false, poeira: true });
  const poe = (k, x, y, r = 0, s = 1) => S.applyOp(m, { o: 'put', item: { id: S.uid(), type: 'obj', k, x, y, r, s } });
  poe('balcao', 3.5, 4); poe('balcao', 4.5, 4); poe('estante', 3.5, 2.5); poe('barris', 11.3, 2.8);
  poe('lareira', 7.2, 2.5); poe('candelabro', 9.4, 6.2); poe('velas', 4.5, 4.1);
  poe('arvore', .9, 1.2); poe('pinheiro', 13.1, 1.1); poe('pinheiro', .9, 10.7); poe('arbusto', 12.9, 5.5); poe('poste', 4.6, 9.7); poe('poste', 8.9, 10.6);
  return m;
}

export async function abre(host, { calma = false, avanca, muda, mexeu } = {}) {
  const mo = await loadModels(avanca), R = new Scene3D(host, mo); let m = sala(), sel = null, drag = null, hist = [], cor = '', viva = false, antes = 0, nGente = 0, giro = null;
  R.ctl.enabled = false; R.cv.style.touchAction = 'pan-y'; R.cv.setAttribute('aria-label', 'Taverna em 3D para mobiliar. Use os botões ao lado para colocar objetos.');
  const V = (x, y, z) => new THREE.Vector3(x, y, z), alvo = V(7, .2, 5.9), cam = { a: .62, h: .72, d: 25 };
  const mira = () => { const f = R.W && R.W / R.H < 1.1 ? 1.42 : 1; R.ctl.target.copy(alvo); R.cm.position.set(alvo.x + Math.sin(cam.a) * Math.cos(cam.h) * cam.d * f, alvo.y + Math.sin(cam.h) * cam.d * f, alvo.z + Math.cos(cam.a) * Math.cos(cam.h) * cam.d * f); R.cm.lookAt(alvo); R.cm.updateMatrixWorld(); R.dirty = R.shade = true; };
  const pinta = () => { R.sync(m, true); R.shade = R.dirty = true; muda?.({ sel: item(sel), desfaz: hist.length > 0, n: m.items.length }); };
  const item = id => m.items.find(i => i.id === id) || null, guarda = () => { hist.push(JSON.stringify([m.items, m.ceu])); if (hist.length > 60) hist.shift(); };
  const poeItem = i => S.applyOp(m, { o: 'put', item: i });
  const dentro = (x, y) => [Math.max(.4, Math.min(m.w - .4, x)), Math.max(.4, Math.min(m.h - .4, y))];
  const livre = () => { // a casa vazia mais perto do meio do salão
    let b = null, n = 1e9; for (let y = 5; y < 9; y++) for (let x = 2; x < 12; x++) { const p = [x + .5, y + .5]; if (m.items.some(i => Math.hypot(i.x - p[0], i.y - p[1]) < .95)) continue; const d = Math.hypot(p[0] - 7, p[1] - 6.6); if (d < n) { n = d; b = p; } } return b || [6 + Math.random() * 2, 10.2 + Math.random()];
  };
  R.modo = 'corte'; R.resize(); mira(); pinta();

  const ponto = e => { const b = R.cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  R.cv.addEventListener('touchstart', e => { if (R.pick(...ponto(e.touches[0]))?.id) e.preventDefault(); }, { passive: false }); // arrastar um objeto não rola a página
  R.cv.addEventListener('pointerdown', e => {
    if (e.button) return; mexeu?.(); const p = ponto(e), h = R.pick(...p), i = h?.id && item(h.id); R.cv.setPointerCapture(e.pointerId);
    if (i) { sel = i.id; const w = R.world(...p); drag = { id: i.id, dx: i.x - w.x, dy: i.y - w.y, to: { x: i.x, y: i.y }, from: { x: i.x, y: i.y }, andou: false }; } else { giro = { x: e.clientX, y: e.clientY, andou: false }; }
    muda?.({ sel: item(sel), desfaz: hist.length > 0, n: m.items.length });
  });
  R.cv.addEventListener('pointermove', e => {
    if (drag) { const w = R.world(...ponto(e)); const [x, y] = dentro(w.x + drag.dx, w.y + drag.dy); if (Math.hypot(x - drag.from.x, y - drag.from.y) > .08) drag.andou = true; if (drag.andou) drag.to = { x, y }; }
    else if (giro) { const dx = e.clientX - giro.x, dy = e.clientY - giro.y; if (Math.abs(dx) + Math.abs(dy) > 3) giro.andou = true; if (giro.andou) { cam.a -= dx * .008; if (e.pointerType === 'mouse') cam.h = Math.max(.28, Math.min(1.35, cam.h + dy * .006)); giro.x = e.clientX; giro.y = e.clientY; mira(); } }
    else if (e.pointerType === 'mouse') R.cv.style.cursor = R.pick(...ponto(e))?.id ? 'grab' : 'move';
  });
  const solta = () => { if (drag?.andou) { guarda(); poeItem({ ...item(drag.id), ...drag.to }); drag = null; pinta(); } else if (giro && !giro.andou) { sel = null; pinta(); } drag = giro = null; };
  R.cv.addEventListener('pointerup', solta); R.cv.addEventListener('pointercancel', () => { drag = giro = null; });
  const api = {
    poe(k, tipo) {
      if (m.items.length >= MAX) return false; guarda(); const [x, y] = livre(), id = S.uid();
      if (tipo === 'gente') poeItem({ id, type: 'token', name: '', look: PRESETS[k][1], color: CORES[nGente++ % CORES.length], s: 1, x, y, r: Math.round(cam.a * 180 / Math.PI) % 360, pose: 'pe' });
      else poeItem({ id, type: 'obj', k, x, y, r: 0, s: k === 'tapete_redondo' ? 1.5 : 1, ...(cor && LUZES[k] && { luz: cor }) });
      sel = id; pinta(); return true;
    },
    gira() { const i = item(sel); if (!i) return; guarda(); poeItem({ ...i, r: (i.r + 45) % 360 }); pinta(); },
    tamanho(k) { const i = item(sel); if (!i) return; guarda(); poeItem({ ...i, s: Math.max(.5, Math.min(2.5, i.s * k)) }); pinta(); },
    anda(dx, dy) { const i = item(sel); if (!i) return; guarda(); const [x, y] = dentro(i.x + dx, i.y + dy); poeItem({ ...i, x, y }); pinta(); },
    tira() { if (!item(sel)) return; guarda(); S.applyOp(m, { o: 'del', id: sel }); sel = null; pinta(); },
    fogo(c) { guarda(); cor = c; for (const i of [...m.items]) if (i.type === 'obj' && LUZES[i.k] && !(FRIAS.has(i.k) && !c)) poeItem({ ...i, luz: c }); pinta(); },
    ceu(c) { guarda(); m.ceu = c; pinta(); },
    desfaz() { const h = hist.pop(); if (!h) return; [m.items, m.ceu] = JSON.parse(h); if (!item(sel)) sel = null; pinta(); return m.ceu; },
    zera() { guarda(); m = Object.assign(sala(), { id: m.id }); cor = ''; sel = null; cam.a = .62; cam.h = .72; cam.d = 25; mira(); pinta(); },
    roda360(a) { cam.a += a; mira(); }, zoom(k) { cam.d = Math.max(9, Math.min(34, cam.d * k)); mira(); },
    roda(v) { if (v === viva) return; viva = v; antes = 0; if (v) requestAnimationFrame(quadro); },
    // A foto sai do próprio quadro 3D, sem a seleção, com a assinatura da marca.
    async foto(logo) {
      R.shade = true; R.draw(0, null, [], false); const c = document.createElement('canvas'), W = c.width = R.cv.width, H = c.height = R.cv.height, g = c.getContext('2d'); g.drawImage(R.cv, 0, 0);
      const l = new Image(); l.src = logo; await l.decode(); const w = Math.max(110, W * .1), h = w * l.naturalHeight / l.naturalWidth, p = Math.round(W * .028); g.drawImage(l, p, H - p - h, w, h);
      return new Promise(r => c.toBlob(r, 'image/png'));
    },
  };
  function quadro(t) {
    if (!viva) return; requestAnimationFrame(quadro); const dt = Math.min(.05, (t - (antes || t)) / 1000); antes = t;
    const fx = sel && item(sel) ? [{ sel }] : [], vivo = R.draw(dt, drag?.andou ? drag : null, fx, !calma); void vivo;
  }
  new ResizeObserver(() => { if (!host.clientWidth) return; R.resize(); mira(); }).observe(host);
  return api;
}
