// O prédio visto por fora: andares empilhados, telhado, chaminés e janelas acesas.
import * as THREE from 'three';
import { JANELAS } from './shared.js';
import { WH, materials } from './pecas.js';
import { h2 } from './pintura.js';
import { Painter } from './terreno.js';

export const ALTURA = WH + 0.1; // de um andar ao outro
const BEIRAL = WH - 0.01, JEITOS = { telha: 'telha', telhazul: 'telhazul', palha: 'palha', rocha: 'montanha', laje: 'topo' };
let vidro = null;
const vidros = () => vidro ??= { aceso: new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb258').multiplyScalar(1.35), side: THREE.DoubleSide }), apagado: new THREE.MeshLambertMaterial({ color: '#1a2033', side: THREE.DoubleSide }), folha: new THREE.PlaneGeometry(0.7, 0.62) };

const dentro = (f, x, y) => { x -= f.dx; y -= f.dy; return x >= 0 && y >= 0 && x < f.w && y < f.h && f.cel[y * f.w + x] === '1'; };
const aberto = (f, x, y) => { if (!f.piso) return false; x -= f.dx; y -= f.dy; return x >= 0 && y >= 0 && x < f.w && y < f.h && f.piso[y * f.w + x] !== ' '; };
function malha(g, P, UV, mat) {
  if (!P.length) return; const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); G.computeVertexNormals();
  const me = new THREE.Mesh(G, mat); me.castShadow = me.receiveShadow = true; me.userData.geoOnly = true; g.add(me);
}
// Telhado sobre qualquer planta: a altura cresce com a distância até a beira. Devolve a altura num ponto, para as chaminés.
function telhado(g, f, acima, y0, jeito) {
  const M = materials(), mat = M[JEITOS[jeito]], laje = jeito === 'laje', rocha = jeito === 'rocha', W = f.w * 2 + 2, H = f.h * 2 + 2, S = new Uint8Array(W * H), coberto = (x, y) => acima.some(a => dentro(a, x + f.dx, y + f.dy)), livre = (x, y) => acima.some(a => aberto(a, x + f.dx, y + f.dy)), V0 = new Uint8Array(W * H); let tem = false, junto = false;
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { if (livre(x, y)) { for (const i of [1, 2]) for (const j of [1, 2]) V0[(y * 2 + j) * W + x * 2 + i] = 1; continue; } if (f.cel[y * f.w + x] !== '1') continue; const c = coberto(x, y); if (c) junto = true; else tem = true; for (const i of [1, 2]) for (const j of [1, 2]) S[(y * 2 + j) * W + x * 2 + i] = c ? 2 : 1; }
  if (!tem) return null; if (!laje) { const b = S.slice(); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (!b[j * W + i] && !V0[j * W + i]) for (let v = Math.max(0, j - 1); v <= Math.min(H - 1, j + 1); v++) for (let u = Math.max(0, i - 1); u <= Math.min(W - 1, i + 1); u++) if (b[v * W + u] === 1) S[j * W + i] = 1; }
  const s = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? 0 : S[j * W + i]), V = W + 1, D = new Float32Array(V * (H + 1)); for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) D[j * V + i] = s(i, j) && s(i - 1, j) && s(i, j - 1) && s(i - 1, j - 1) ? 999 : 0;
  const d = (i, j) => (i < 0 || j < 0 || i > W || j > H ? 0 : D[j * V + i]); for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) D[j * V + i] = Math.min(d(i, j), d(i - 1, j) + 1, d(i, j - 1) + 1, d(i - 1, j - 1) + 1, d(i + 1, j - 1) + 1); for (let j = H; j >= 0; j--) for (let i = W; i >= 0; i--) D[j * V + i] = Math.min(d(i, j), d(i + 1, j) + 1, d(i, j + 1) + 1, d(i + 1, j + 1) + 1, d(i - 1, j + 1) + 1);
  const inc = rocha ? 0.7 : 0.62, teto = laje ? 0.12 : junto ? 0.95 : 2.6, alt = (i, j) => (laje ? teto : Math.min(teto, d(i, j) * 0.5 * inc) + (rocha && d(i, j) ? h2(i, j, 5) * 0.4 : 0)), px = i => (i - 1) / 2 + f.dx, P = [], UV = [], B = [], BU = [], muro = [];
  const U = mat.userData.w || 2, T = mat.userData.h || 2, k = Math.hypot(1, inc);
  const tri = (a, b, c) => { const p = [a, b, c].map(([i, j]) => [px(i), y0 + alt(i, j), (j - 1) / 2 + f.dy, i, j]); let nx = (p[1][1] - p[0][1]) * (p[2][2] - p[0][2]) - (p[1][2] - p[0][2]) * (p[2][1] - p[0][1]), nz = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]); const ny = (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]); if (ny < 0) p.reverse(); const plano = Math.abs(nx) + Math.abs(nz) < 1e-6; for (const q of p) { P.push(q[0], q[1], q[2]); if (plano) UV.push(q[0] / U, q[2] / T); else UV.push((Math.abs(nx) > Math.abs(nz) ? q[2] : q[0]) / U, d(q[3], q[4]) * 0.5 * k / T); } };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    if (s(i, j) !== 1) continue; const a = [i, j], b = [i + 1, j], c = [i + 1, j + 1], e = [i, j + 1]; if (Math.abs(alt(...a) - alt(...c)) >= Math.abs(alt(...b) - alt(...e))) { tri(a, b, c); tri(a, c, e); } else { tri(a, b, e); tri(b, c, e); }
    for (const [u, v, p, q] of [[i, j - 1, b, a], [i, j + 1, e, c], [i - 1, j, a, e], [i + 1, j, c, b]]) if (!s(u, v)) { if (laje) { muro.push([(px(p[0]) + px(q[0])) / 2, ((p[1] + q[1]) / 2 - 1) / 2 + f.dy, v === j]); continue; } const [x0, z0, x1, z1] = [px(p[0]), (p[1] - 1) / 2 + f.dy, px(q[0]), (q[1] - 1) / 2 + f.dy], y1 = y0 + 0.01, y2 = y0 - 0.13; B.push(x0, y2, z0, x1, y2, z1, x1, y1, z1, x0, y2, z0, x1, y1, z1, x0, y1, z0); BU.push(0, 0, 0.25, 0, 0.25, 0.07, 0, 0, 0.25, 0.07, 0, 0.07); }
  }
  malha(g, P, UV, mat); malha(g, B, BU, M.escura);
  if (muro.length) { const o = new THREE.InstancedMesh(new THREE.BoxGeometry(0.56, 0.42, 0.18), M.tijolo, muro.length), m4 = new THREE.Matrix4(); muro.forEach(([x, z, lado], i) => o.setMatrixAt(i, m4.makeRotationY(lado ? Math.PI / 2 : 0).setPosition(x, y0 + 0.24, z))); o.castShadow = o.receiveShadow = true; o.userData.geoOnly = true; o.computeBoundingSphere(); g.add(o); }
  return (x, y) => y0 + alt(Math.round((x - f.dx) * 2) + 1, Math.round((y - f.dy) * 2) + 1);
}

const andarDe = (R, g, mapa, f, y) => { const s = Object.create(R); s.modo = 'altas'; s.map = mapa; s.g = { parede: new THREE.Group() }; s.items = new Map(); s.building(false); s.g.parede.position.set(f.dx, y, f.dy); s.g.parede.traverse(o => { if (o.isInstancedMesh) o.frustumCulled = false; }); g.add(s.g.parede); return s; };
function janelas(g, f, y) {
  const V = vidros(), luz = new Set(f.luz), l = { aceso: [], apagado: [] }; for (const k in f.walls) if (JANELAS[f.walls[k]] && f.walls[k] !== 22) l[luz.has(k) ? 'aceso' : 'apagado'].push(k);
  for (const t in l) if (l[t].length) { const o = new THREE.InstancedMesh(V.folha, V[t], l[t].length), m4 = new THREE.Matrix4(); l[t].forEach((k, i) => { const [d, a, b] = k.split(','), h = d === 'h'; o.setMatrixAt(i, m4.makeRotationY(h ? 0 : Math.PI / 2).setPosition(+a + (h ? 0.5 : 0) + f.dx, y + 0.72, +b + (h ? 0 : 0.5) + f.dy)); }); o.computeBoundingSphere(); g.add(o); }
}
// Varandas e terraços vistos de fora: o chão e os móveis que estão neles.
function varanda(R, g, f, y) {
  const s = Object.create(R), q = { chao: new THREE.Group(), piso: new THREE.Group() }, m = { id: 'varanda', kind: 'battle', w: f.w, h: f.h, grid: false, terrain: [...f.piso], walls: {}, items: [] }; Object.assign(s, { map: m, g: q, tiles: new Map(), lava: [], painter: new Painter() });
  s.painter.sync(m); s.ground(); s.tiling(); for (const i of f.moveis || []) { const n = new THREE.Group(); R.model(n, i.k, false, i.luz); n.position.set(i.x, 0, i.y); n.rotation.y = -(i.r || 0) * Math.PI / 180; n.scale.setScalar(i.s || 1); q.piso.add(n); }
  for (const o of [q.chao, q.piso]) { o.position.set(f.dx, y, f.dy); g.add(o); }
}
// lista: fachadas de shared.js. ate: último andar com telhado e paredes; o seguinte só serve para saber o que está coberto.
function pilha(R, g, lista, jeito, ate = 99, prontos = null) {
  const M = materials(), alturas = new Map();
  for (const f of lista) if (f.n <= ate) { const y = f.n * ALTURA; if (f.n > 0 && !prontos?.has(f.n)) andarDe(R, g, { id: 'fachada', w: f.w, h: f.h, kind: 'battle', walls: f.walls }, f, y); if (f.piso && !prontos?.has(f.n)) varanda(R, g, f, y); janelas(g, f, y); alturas.set(f, telhado(g, f, lista.filter(a => a.n === f.n + 1), y + BEIRAL, jeito)); }
  for (const f of lista) for (const [x, y] of f.cham) { let t = f, n; while ((n = lista.find(a => a.n === t.n + 1 && dentro(a, Math.floor(x + f.dx), Math.floor(y + f.dy))))) t = n; const h = alturas.get(t); if (!h) continue; const X = x + f.dx, Y = y + f.dy, a = t.n * ALTURA + BEIRAL, topo = h(X, Y) + 0.55; for (const [w, z, b, mat] of [[0.4, a, topo - a, 'tijolo'], [0.52, topo, 0.09, 'topo'], [0.22, topo + 0.09, 0.02, 'escuro']]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, b, w).translate(0, b / 2, 0), M[mat]); o.position.set(X, z, Y); o.castShadow = o.receiveShadow = true; o.userData.geoOnly = true; g.add(o); } }
}
export function jeitoDe(m, lista) {
  if (JEITOS[m.teto]) return m.teto; const n = {}; for (const f of lista) for (const k in f.walls) n[f.walls[k]] = (n[f.walls[k]] || 0) + 1; const v = [1, 6, 7, 8].sort((a, b) => (n[b] || 0) - (n[a] || 0))[0]; return { 1: 'telhazul', 6: 'palha', 7: 'rocha', 8: 'telha' }[v];
}
// m.predio: visto de fora. baixo: telhados dos andares de baixo que nada cobre; os andares em si são desenhados em cena.js.
// cima: construções fechadas para o jogador, deste andar até o telhado.
export function desenhaPredio(R, g, m, baixo, cima) {
  if (m.predio) return pilha(R, g, m.predio, jeitoDe(m, m.predio)); const em = b => { const raiz = new THREE.Group(); raiz.position.set(-b.dx, -b.n * ALTURA, -b.dy); g.add(raiz); return raiz; };
  if (baixo?.predio) pilha(R, em(baixo), baixo.predio, jeitoDe(baixo.luz, baixo.predio), baixo.n - 1, new Set(baixo.andares.map(a => a.n)));
  if (cima) pilha(R, em(cima), cima.lista, jeitoDe(cima, cima.lista), 99, new Set([cima.n]));
}
