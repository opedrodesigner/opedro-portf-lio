// Personagens esculpidos do zero: uma lista de formas livres (em centímetros) vira um boneco low poly pintado em pixel art.
// A mesa não cria mais esculturas; isto desenha as que já existem nos personagens salvos. A lista vem pronta; aqui ela é conferida, modelada, pintada e ligada às juntas que se mexem.
import * as THREE from 'three';
import { h2, ramp, tone } from './pintura.js';

const PX = 0.5, HEAD = 173; // pixels por centímetro; altura padrão do topo da cabeça
export const PARTES = { tronco: 't', cabeca: 'c', bracoD: 'be', antebracoD: 'eb', bracoE: 'bd', antebracoE: 'ed', pernaD: 'pe', pernaE: 'pd', saia: 's', capa: 'k', base: '' };
const PAI = { t: '', pe: '', pd: '', c: 't', be: 't', bd: 't', s: 't', k: 't', eb: 'be', ed: 'bd' }, OUTRO = { be: 'bd', bd: 'be', eb: 'ed', ed: 'eb', pe: 'pd', pd: 'pe' };
const JUNTA = { t: [0, 90, 0], c: [0, 143, 0], be: [-24, 132, 0], eb: [-28, 105, 0], bd: [24, 132, 0], ed: [28, 105, 0], pe: [-10, 86, 0], pd: [10, 86, 0], s: [0, 90, 0], k: [0, 136, -8] };

// ---------- conferir ----------
const num = (v, a, b, d = 0) => (Number.isFinite(+v) && v !== null && v !== '' ? Math.min(b, Math.max(a, +v)) : d), r1 = v => Math.round(v * 10) / 10;
const cor = (v, d) => (/^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : /^#[0-9a-f]{3}$/i.test(v) ? '#' + [...v.slice(1).toLowerCase()].map(c => c + c).join('') : d);
const vec = (v, n, lim, d) => (Array.isArray(v) ? Array.from({ length: n }, (_, i) => r1(num(v[i], -lim, lim, d?.[i] ?? 0))) : d), pts = (l, n, max) => (Array.isArray(l) ? l.filter(Array.isArray).slice(0, max).map(p => vec(p, n, 400)) : []);
const TIPOS = { tubo: f => ({ aneis: pts(f.aneis, 5, 24).sort((a, b) => a[0] - b[0]) }), fio: f => ({ pontos: pts(f.pontos, 4, 24), achata: num(f.achata, 0.1, 6, 1) }), bola: f => ({ raio: vec(f.raio, 3, 200, [5, 5, 5]).map(v => Math.max(0.3, v)) }), bloco: f => ({ tam: vec(f.tam, 3, 300, [5, 5, 5]).map(v => Math.max(0.3, v)), topo: num(f.topo, 0, 3, 1) }), placa: f => ({ contorno: pts(f.contorno, 2, 48), grossura: num(f.grossura, 0.2, 60, 2) }), pano: f => ({ linhas: (Array.isArray(f.linhas) ? f.linhas : []).slice(0, 16).map(l => pts(l, 3, 24)) }) };
const vale = f => (f.tipo === 'tubo' ? f.aneis.length > 1 && f.aneis.at(-1)[0] - f.aneis[0][0] > 0.05 : f.tipo === 'fio' ? f.pontos.length > 1 : f.tipo === 'placa' ? f.contorno.length > 2 : f.tipo === 'pano' ? f.linhas.length > 1 && f.linhas.every(l => l.length > 1 && l.length === f.linhas[0].length) : true);
function forma(f, i) {
  if (!f || !Object.hasOwn(TIPOS, f.tipo)) return null;
  const o = { id: String(f.id || 'f' + i).slice(0, 40), parte: Object.hasOwn(PARTES, f.parte) ? f.parte : 'tronco', tipo: f.tipo, ...TIPOS[f.tipo](f), cor: cor(f.cor, '#888888'), estilo: Object.hasOwn(ESTILO, f.estilo) ? f.estilo : 'pano' };
  if (!vale(o)) return null; if (f.em) o.em = vec(f.em, 3, 400, [0, 0, 0]); if (f.gira) o.gira = vec(f.gira, 3, 360, [0, 0, 0]);
  if (f.lados) o.lados = Math.round(num(f.lados, 3, 16, 8)); if (f.espelha) o.espelha = true; if (f.rasgado) o.rasgado = true;
  if (Array.isArray(f.abre)) { const a = num(f.abre[0], -180, 340), b = num(f.abre[1], a + 10, a + 360, a + 180); o.abre = [a, Math.min(b, 340)]; if (o.abre[1] - a < 10) delete o.abre; }
  if (f.repete && num(f.repete.n, 0, 40) > 1) o.repete = { n: Math.round(num(f.repete.n, 2, 40)), passo: vec(f.repete.passo, 3, 200, [0, 0, 0]), giro: vec(f.repete.giro, 3, 360, [0, 0, 0]) };
  if (Array.isArray(f.faixas)) o.faixas = f.faixas.filter(Array.isArray).slice(0, 12).map(x => [num(x[0], 0, 1), num(x[1], 0, 1), cor(x[2], '#888888')]);
  if (Array.isArray(f.desenhos)) o.desenhos = f.desenhos.filter(d => d && Array.isArray(d.linhas)).slice(0, 6).map(d => ({ em: vec(d.em, 2, 400, [0, 0]), px: num(d.px, 0.6, 12, 2), linhas: d.linhas.slice(0, 48).map(l => String(l).slice(0, 64)), cores: Object.fromEntries(Object.entries(d.cores || {}).filter(([k, c]) => k.length === 1 && cor(c)).slice(0, 24).map(([k, c]) => [k, cor(c)])), ...(d.brilha ? { brilha: String(d.brilha).slice(0, 12) } : {}) }));
  return o;
}
export function limpa(e) {
  if (!e || typeof e !== 'object') return null; const seen = new Set(), formas = [];
  for (const [i, f] of (Array.isArray(e.formas) ? e.formas : []).slice(0, 160).entries()) { const o = forma(f, i); if (!o) continue; while (seen.has(o.id)) o.id = o.id.slice(0, 36) + '+' + i; seen.add(o.id); formas.push(o); }
  if (!formas.length) return null; const juntas = {}; for (const k in PARTES) if (PARTES[k] && Array.isArray(e.juntas?.[k])) juntas[k] = vec(e.juntas[k], 3, 400, JUNTA[PARTES[k]]);
  const o = { nome: String(e.nome || '').slice(0, 40), altura: num(e.altura, 40, 300, HEAD), porte: num(e.porte, 0.6, 1.5, 1), juntas, formas }; if (e.luz && Array.isArray(e.luz.em)) o.luz = { cor: cor(e.luz.cor, '#ffb765'), em: vec(e.luz.em, 3, 400) }; return o;
}
// Junta correções: formas com o mesmo id são trocadas, ids novos entram e "tirar" remove.
export function corrige(e, c) {
  if (!c || typeof c !== 'object') return e; const tirar = new Set([].concat(c.tirar || []).map(String)), novas = new Map((Array.isArray(c.formas) ? c.formas : []).filter(f => f?.id).map(f => [String(f.id).slice(0, 40), f]));
  const formas = e.formas.filter(f => !tirar.has(f.id)).map(f => { const n = novas.get(f.id); novas.delete(f.id); return n ? { ...f, ...n } : f; });
  return limpa({ ...e, ...(c.altura ? { altura: c.altura } : {}), ...(c.porte ? { porte: c.porte } : {}), ...(c.luz ? { luz: c.luz } : {}), juntas: { ...e.juntas, ...c.juntas }, formas: [...formas, ...novas.values()] }) || e;
}
// Lê uma resposta ainda pela metade, para mostrar o boneco nascendo.
export function parcial(t) { const a = t.indexOf('{'); if (a < 0) return null; for (let i = t.lastIndexOf('}'), n = 0; i > a && n < 12; i = t.lastIndexOf('}', i - 1), n++) { try { return limpa(JSON.parse(t.slice(a, i + 1) + ']}')); } catch { /* tenta a forma anterior */ } } return null; }

// ---------- pintar ----------
// Cada estilo devolve o tom (0 escuro a 5 claro) do pixel x, y; u e v vão de 0 a 1, com v = 0 no alto.
const g = (x, y, s) => h2(x, y, s) - 0.5;
export const ESTILO = {
  pano: (x, y, u, v) => 3.1 - v * 1.1 + Math.sin(u * 44 + Math.sin(y * 0.2)) * 0.5 + g(x, y >> 1, 3) * 0.3, liso: (x, y, u, v) => 3.2 - v * 0.7,
  couro: (x, y, u, v) => 3 - v * 0.9 + g(x >> 1, y >> 1, 8) * 0.9 + (y === 0 ? 1 : 0), pele: (x, y, u, v) => 3.4 - v * 0.6 + 0,
  metal: (x, y, u, v) => (y === 0 ? 5 : 3.2 - v * 1.3 + Math.cos((u - 0.44) * 12.6) * 0.9 + (h2(x, y, 5) > 0.92 ? -1 : 0)), cabelo: (x, y, u, v) => 2.8 + g(x, 1, 3) * 2.6 - v * 0.9 + (h2(x, y >> 1, 6) > 0.85 ? 1 : 0),
  pelo: (x, y, u, v) => { const l = y >> 2, k = (x + (l & 1) * 2) & 3; return 3.3 - v * 0.6 - (y & 3) * 0.55 + (k === 0 ? -1.2 : k === 2 ? 0.5 : 0) + g(x >> 2, l, 4) * 1.4; }, malha: (x, y, u, v) => ((x + y) & 1 ? 3.6 : 1.8) - v * 0.6 + g(x, y, 5) * 0.8,
  madeira: (x, y, u, v) => 3 + g(x, y >> 3, 5) * 2 + (h2(x, y >> 1, 9) > 0.9 ? -1 : 0) - v * 0.3, osso: (x, y, u, v) => 3.4 - v * 0.8 + g(x, y >> 1, 7) * 1.2, pedra: (x, y, u, v) => 3 + g(x >> 1, y >> 1, 7) * 1.8 + g(x, y, 2) * 0.8 - v * 0.6,
  escama: (x, y, u, v) => { const l = y >> 1, k = (x + (l & 1)) & 1; return 3.2 - v * 0.6 + (k ? 0.7 : -0.7) + (y & 1 ? -0.7 : 0.3); }, vidro: (x, y, u) => 3 + Math.cos((u - 0.42) * 12.6) * 1.4, brilho: (x, y, u, v) => 2.2 + Math.sin(v * 3.14) * 1.2 + g(x, y, 4) * 0.6,
};
function pinta(s, f, larg, alt, base) { // larg e alt em cm; base = altura do alto da textura nas medidas da forma
  const P = ramp(f.cor), F = (f.faixas || []).map(([a, b, c]) => [a, b, ramp(c)]), E = ESTILO[f.estilo], solta = f.rasgado;
  s.fill((x, y, u, v) => { if (solta && v > 0.78 && v > 1 - h2(Math.floor((x + 200) / 3), 4, f.id.length) * 0.22) return null; const q = F.find(([a, b]) => v >= a && v <= b); return tone(q ? q[2] : P, E(x, y, u, v)); });
  if (f.estilo === 'brilho') for (let i = 0; i < s.c.length; i++) if (s.c[i]) { s.g.set(i, s.c[i]); s.c[i] = P[1]; } // a cor vem da própria luz
  for (const d of f.desenhos || []) {
    const W = Math.max(...d.linhas.map(l => l.length)), H = d.linhas.length, kx = s.w / larg, ky = s.h / alt, cx = d.em[0], top = (base - d.em[1]) * (base === 0 ? -1 : 1) - H * d.px / 2;
    for (let y = Math.max(0, Math.floor(top * ky)); y < Math.min(s.h, (top + H * d.px) * ky); y++) { const l = d.linhas[Math.floor(((y + 0.5) / ky - top) / d.px)]; if (!l) continue;
      for (let x = Math.floor((cx - W * d.px / 2) * kx); x <= (cx + W * d.px / 2) * kx; x++) { const c = l[Math.floor(((x + 0.5) / kx - cx) / d.px + W / 2)]; if (c && d.cores[c]) s.set(x, y, d.cores[c], d.brilha?.includes(c)); } }
  }
}

// ---------- modelar ----------
const geom = (pos, uv, idx) => { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); o.setIndex(idx); o.computeVertexNormals(); return o; };
// Tubo que segue um caminho de pontos [x, y, z, raio].
function varre(P, n, flat) {
  const p = P.map(q => new THREE.Vector3(...q)), pos = [], uv = [], idx = [], T = p.map((q, i) => new THREE.Vector3().subVectors(p[Math.min(p.length - 1, i + 1)], p[Math.max(0, i - 1)]).normalize()); let L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.max(0.01, p[i].distanceTo(p[i - 1]))); const S = L.at(-1);
  let Z = new THREE.Vector3(0, 0, 1); if (Math.abs(T[0].z) > 0.9) Z.set(0, 1, 0);
  const rings = p.map((q, i) => { Z = Z.clone().addScaledVector(T[i], -Z.dot(T[i])); if (Z.lengthSq() < 1e-6) Z.set(T[i].y, T[i].z, T[i].x); Z.normalize(); const X = new THREE.Vector3().crossVectors(Z, T[i]).multiplyScalar(-1), r = Math.max(0.05, Math.abs(P[i][3])); return Array.from({ length: n + 1 }, (_, k) => { const a = ((k + 0.5) / n) * Math.PI * 2; return q.clone().addScaledVector(X, -Math.sin(a) * r * flat).addScaledVector(Z, -Math.cos(a) * r); }); });
  const V = i => 0.999 - 0.998 * L[i] / S; for (let i = 0; i + 1 < p.length; i++) for (let k = 0; k < n; k++) { const b = pos.length / 3; pos.push(...rings[i][k].toArray(), ...rings[i][k + 1].toArray(), ...rings[i + 1][k + 1].toArray(), ...rings[i + 1][k].toArray()); const a = (k + 0.5) / n, c = (k + 1.5) / n; uv.push(a, V(i), c, V(i), c, V(i + 1), a, V(i + 1)); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  for (const i of [0, p.length - 1]) { if (P[i][3] < 0.4) continue; const b = pos.length / 3; pos.push(...p[i].toArray()); uv.push(0.5, V(i)); rings[i].forEach((q, k) => { pos.push(...q.toArray()); uv.push((k + 0.5) / n, V(i)); }); for (let k = 1; k <= n; k++) idx.push(b, b + k, b + k + 1); }
  return { geo: geom(pos, uv, idx), alt: S };
}
function placa(C, gr) {
  const v = C.map(p => new THREE.Vector2(...p)), xs = C.map(p => p[0]), ys = C.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), W = Math.max(...xs) - x0 || 1, H = Math.max(...ys) - y0 || 1, pos = [], uv = [], idx = [], U = p => [0.002 + 0.996 * (p[0] - x0) / W, 0.002 + 0.996 * (p[1] - y0) / H];
  const tris = THREE.ShapeUtils.triangulateShape(v, []); for (const z of [gr / 2, -gr / 2]) { const b = pos.length / 3; for (const p of C) { pos.push(p[0], p[1], z); uv.push(...U(p)); } for (const t of tris) idx.push(...t.map(i => i + b)); }
  C.forEach((p, i) => { const q = C[(i + 1) % C.length], b = pos.length / 3; pos.push(p[0], p[1], gr / 2, q[0], q[1], gr / 2, q[0], q[1], -gr / 2, p[0], p[1], -gr / 2); uv.push(...U(p), ...U(q), ...U(q), ...U(p)); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); });
  return { geo: geom(pos, uv, idx), larg: W, alt: H, base: y0 + H, meio: x0 + W / 2 };
}
function pano(L) {
  const pos = [], uv = [], idx = [], n = L[0].length, m = L.length, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), larg = Math.max(...L.map(l => l.slice(1).reduce((s, p, i) => s + d(p, l[i]), 0))), alt = Math.max(1, L.slice(1).reduce((s, l, i) => s + d(l[n >> 1], L[i][n >> 1]), 0));
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { pos.push(...L[j][i]); uv.push(0.002 + 0.996 * i / (n - 1), 0.998 - 0.996 * j / (m - 1)); } for (let j = 0; j + 1 < m; j++) for (let i = 0; i + 1 < n; i++) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  return { geo: geom(pos, uv, idx), larg, alt };
}
// Devolve { geo, s (pintura) } de uma forma. tube e Skin vêm de personagem.js.
function modela(f, { tube, Skin }) {
  let r, n = f.lados || 8;
  if (f.tipo === 'bola' || f.tipo === 'bloco') { const [a, b, c] = f.tipo === 'bola' ? f.raio : f.tam, q = Math.SQRT1_2; if (f.tipo === 'bola') f = { ...f, aneis: [-1, -0.72, 0, 0.72, 1].map(y => { const k = Math.sqrt(1 - y * y); return [y * b, Math.max(0.05, a * k), Math.max(0.05, c * k)]; }) }; else { n = 4; f = { ...f, aneis: [[-b / 2, a * q, c * q], [b / 2, Math.max(0.05, a * q * f.topo), Math.max(0.05, c * q * f.topo)]] }; } }
  if (f.aneis) { const A = f.aneis.map(([y, x, z, dx, dz]) => [y, Math.max(0.05, Math.abs(x)), Math.max(0.05, Math.abs(z || x)), dx, dz]); r = { geo: tube(A, n, f.abre && f.abre.map(a => 0.5 + a / 360)), larg: Math.max(...A.map(a => a[1] + a[2])) * Math.PI, alt: A.at(-1)[0] - A[0][0], base: A.at(-1)[0] }; }
  else if (f.tipo === 'fio') { r = varre(f.pontos, f.lados || 6, f.achata); r.larg = Math.max(...f.pontos.map(p => Math.abs(p[3]))) * (1 + f.achata) * Math.PI; r.base = 0; } else if (f.tipo === 'placa') r = placa(f.contorno, f.grossura); else { r = pano(f.linhas); r.base = 0; }
  const k = Math.min(1.7, Math.max(PX, ...(f.desenhos || []).map(d => 1 / d.px))), s = new Skin(Math.min(345, Math.max(4, r.larg * k)), Math.min(400, Math.max(2, r.alt * k)));
  pinta(s, r.meio ? { ...f, desenhos: f.desenhos?.map(d => ({ ...d, em: [d.em[0] - r.meio, d.em[1]] })) } : f, r.larg, r.alt, r.base); return { geo: r.geo, s };
}
export function esculpe(e, stone, ferramentas) {
  const K = HEAD / 100 / e.altura, root = new THREE.Group(), J = {}, list = [], at = {}; root.scale.setScalar(1); for (const k in PARTES) if (PARTES[k]) at[PARTES[k]] = e.juntas[k] || JUNTA[PARTES[k]]; at[''] = [0, 0, 0];
  if (!e.juntas.saia) at.s = at.t; if (!e.juntas.capa) at.k = [0, at.c[1] - 6, at.c[2] - 8];
  for (const k of ['t', 'pe', 'pd', 'c', 'be', 'bd', 's', 'k', 'eb', 'ed']) { const p = PAI[k], a = at[k].map((v, i) => (v - at[p][i]) * K), o = new THREE.Group(); o.position.set(...a); o.userData.j = k; (p ? J[p].g : root).add(o); J[k] = { g: o, p, at: a }; }
  const { fundir } = ferramentas;
  const mao = {}; // onde ficam as mãos: o que tem nome de mão, luva ou garra no antebraço
  for (const f of e.formas) {
    const { geo, s } = modela(f, ferramentas), n = f.repete?.n || 1;
    for (const lado of f.espelha ? [1, -1] : [1]) { let j = PARTES[f.parte]; if (lado < 0) j = OUTRO[j] || j; if (/^e/.test(j) && !mao[j] && /m[aã]o|luva|garra|punho|hand/i.test(f.id)) mao[j] = (f.pontos?.at(-1).slice(0, 3) || [0, 0, 0]).map((v, i) => (v + (f.em?.[i] || 0)) * K * (i ? 1 : lado));
      for (let i = 0; i < n; i++) { const alvo = j ? J[j].g : root, o = new THREE.Group(), m = new THREE.Group(), G = f.gira || [0, 0, 0], E = f.em || [0, 0, 0], R = f.repete, gr = q => q * Math.PI / 180;
        o.scale.set(lado * K, K, K); o.position.set(...at[j].map(v => -v * K)); m.position.set(...E.map((v, q) => v + (R ? R.passo[q] * i : 0))); m.rotation.set(...G.map((v, q) => gr(v + (R ? R.giro[q] * i : 0)))); alvo.add(o); o.add(m); list.push({ m, s, geo: i || lado < 0 ? geo.clone() : geo, metal: f.estilo === 'metal' }); } }
  }
  const lift = (a, b) => { const v = new THREE.Vector3(...at[b]).sub(new THREE.Vector3(...at[a])); return v.lengthSq() ? v.angleTo(new THREE.Vector3(0, -1, 0)) : 0; };
  const M = fundir(root, list, stone); if (M.mat.emissiveMap) M.mat.emissiveIntensity = M.ghost.emissiveIntensity = 0.75; M.J = Object.keys(J).sort((a, b) => 'tpp'.includes(b) - 'tpp'.includes(a)).map(k => [k, J[k].p, J[k].at, M.geos[k]]); M.J.sort((a, b) => (a[1] ? (a[1] === 't' ? 1 : 2) : 0) - (b[1] ? (b[1] === 't' ? 1 : 2) : 0)); M.raiz = M.geos[''];
  return Object.assign(M, { mao, base: { be: [0, 0], bd: [0, 0], eb: [0], ed: [0], fe: lift('be', 'eb'), fd: lift('bd', 'ed') }, esc: 0.61 * e.porte, cab: 1, item: [true, true], perna: at.pe[1] * K, luz: 0, clarao: e.luz && [e.luz.cor, 2.4, e.luz.em, K] });
}
