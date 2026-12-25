// Um esqueleto só para todos os personagens: os montados por peças, os esculpidos a partir de imagem e os .glb com ossos (Mixamo e outros).
// Cada corpo entra na posição em que foi feito; os movimentos guardam o giro de cada osso a partir da posição de T.
import * as THREE from 'three';
import { MOVIMENTOS, OSSOS } from './movimentos.js';

const Q = THREE.Quaternion, V = THREE.Vector3, I = new Q();
export const PAI = { h: 'r', s: 'h', p: 's', c: 'p', k: 'p', aD: 'p', fD: 'aD', mD: 'fD', aE: 'p', fE: 'aE', mE: 'fE', xD: 'h', nD: 'xD', eD: 'nD', xE: 'h', nE: 'xE', eE: 'nE' };
export const ORDEM = ['r', 'h', 's', 'p', 'c', 'k', 'aD', 'fD', 'mD', 'aE', 'fE', 'mE', 'xD', 'nD', 'eD', 'xE', 'nE', 'eE'], N = ORDEM.length, IX = Object.fromEntries(ORDEM.map((k, i) => [k, i]));
const NO_CLIPE = ORDEM.map(k => OSSOS.indexOf(k)), pais = ORDEM.map(k => IX[PAI[k]] ?? -1);

// ---------- movimentos ----------
const lidos = new Map(), i16 = s => new Int16Array(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer);
export function clipe(nome) {
  let c = lidos.get(nome); if (c) return c; const [dur, n, p, q, e] = MOVIMENTOS[nome], P = i16(p), G = i16(q); c = { nome, dur, n, P: Float32Array.from(P, v => v / 8000), G: Float32Array.from(G, v => v / 32767), E: Float32Array.from(i16(e), v => v / 8000) }; lidos.set(nome, c);
  if (/^(caido|caido2|deitado|rasteja|sentado|cadeira)$/.test(nome)) { let x = 0, z = 0; for (let i = 0; i < n; i++) { x += c.P[i * 3] / n; z += c.P[i * 3 + 2] / n; } for (let i = 0; i < n; i++) { c.P[i * 3] -= x; c.P[i * 3 + 2] -= z; } } return c;
}
const ESP = OSSOS.map(k => OSSOS.indexOf(/[DE]$/.test(k) ? k.slice(0, -1) + (k.endsWith('D') ? 'E' : 'D') : k)), qa = new Q(), qb = new Q();
// Giro do osso b (posição em OSSOS) no instante t; espelho troca direita e esquerda.
function amostra(c, t, volta, b, espelho, out) {
  const f = c.n < 2 ? 0 : (volta ? (t % c.dur) / c.dur : Math.min(1, t / c.dur)) * (c.n - 1), i = Math.min(c.n - 1, Math.floor(f)), j = Math.min(c.n - 1, i + 1), m = OSSOS.length * 4, o = (espelho ? ESP[b] : b) * 4;
  qa.fromArray(c.G, i * m + o); qb.fromArray(c.G, j * m + o); out.slerpQuaternions(qa, qb, f - i); if (espelho) { out.y = -out.y; out.z = -out.z; } return out;
}
function quadril(c, t, volta, espelho, out) { const f = c.n < 2 ? 0 : (volta ? (t % c.dur) / c.dur : Math.min(1, t / c.dur)) * (c.n - 1), i = Math.min(c.n - 1, Math.floor(f)), j = Math.min(c.n - 1, i + 1), g = f - i; for (let k = 0; k < 3; k++) out[k] = c.P[i * 3 + k] * (1 - g) + c.P[j * 3 + k] * g; if (espelho) out[0] = -out[0]; return out; }

const SOLTAS = /^(caido|caido2|deitado|rasteja|sentado|cadeira)$/; // aqui os pés não seguram o corpo
function pes(c, t, volta, espelho, out) { const f = c.n < 2 ? 0 : (volta ? (t % c.dur) / c.dur : Math.min(1, t / c.dur)) * (c.n - 1), i = Math.min(c.n - 1, Math.floor(f)), j = Math.min(c.n - 1, i + 1), g = f - i; for (let k = 0; k < 2; k++) out[espelho ? 1 - k : k] = c.E[i * 2 + k] * (1 - g) + c.E[j * 2 + k] * g; return out; }

// ---------- poses ----------
const DUAS = /^(espadao|machadao|lanca|foice|cajado|martelo)$/, TIRO = /^(arco|besta)$/;
// Cada pose da mesa: movimento, e se os braços ficam como o personagem foi feito (quando ele segura algo).
const POSE = {
  pe: { c: 'parado', braco: true, junto: 0.22 }, ajoelhado: { c: 'parado', braco: true, junto: 0.22, joelho: true }, guarda: a => (DUAS.test(a.d) ? { c: 'guarda2' } : { c: 'guarda' }), bloqueio: { c: 'bloqueio' }, arco: a => ({ c: 'arco', espelho: a.d === 'arco' }), besta: { c: 'besta' }, invoca: { c: 'invoca' },
  agachado: { c: 'agachado' }, sentado: { c: 'sentado' }, cadeira: { c: 'cadeira' }, caido: { c: 'caido' }, caido2: { c: 'caido2' }, deitado: { c: 'deitado' }, acena: { c: 'acena' }, festa: { c: 'festa' }, trabalha: { c: 'trabalha' }, martela: { c: 'martela' }, pesca: { c: 'pesca' }, tranca: { c: 'tranca' }, cava: { c: 'cava' }, conjura: { c: 'conjura' }, ergue: { c: 'ergue' }, morto_vivo: { c: 'morto_vivo' }, curva: { c: 'curva' }, rasteja: { c: 'rasteja', para: 0 },
};
const escolhe = (p, arma) => { const x = POSE[p] || (MOVIMENTOS[p] ? { c: p } : POSE.pe); return typeof x === 'function' ? x(arma) : x; };
const GOLPE = a => (DUAS.test(a.d) ? 'golpe2' : a.d === 'arco' || a.e === 'arco' ? 'dispara' : a.d === 'varinha' ? 'raio' : a.d === '' ? 'soco' : 'golpe');

// ---------- corpo ----------
const liga = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// O chão segura a roupa e a capa: nada desce abaixo dele.
export function chao(mat) { mat.onBeforeCompile = function (s, r) { THREE.Material.prototype.onBeforeCompile.call(this, s, r); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#ifdef USE_SKINNING\n  transformed.y = max( transformed.y, 0.004 );\n#endif\n#include <project_vertex>'); }; return mat; }

// Prepara um corpo. at: posição de cada osso, em pé; malhas: [{ geo, mat, ghost }] com pesos; punho: { D, E } onde o antebraço termina; apoio: vértices que tocam o chão.
export class Corpo {
  constructor({ at, malhas, punho = {}, solto = false, arma = { d: '', e: '' }, base = null, item = {} }) {
    Object.assign(this, { at, malhas, arma, base, item, solto, refs: 0, baixos: new Map() }); this.pos = ORDEM.map(k => new V(...(at[k] || at[PAI[k]] || [0, 0, 0]))); this.alto = Math.max(0.05, (this.pos[IX.xD].y + this.pos[IX.xE].y) / 2);
    // giro que leva cada membro, da posição em que o corpo foi feito, até a posição de T
    this.T = ORDEM.map(() => new Q()); const dir = (a, b) => new V().subVectors(b, a).normalize(), poe = (k, de, para, antes = I) => { const d = de.clone().applyQuaternion(antes); this.T[IX[k]].setFromUnitVectors(d, para).multiply(antes); return this.T[IX[k]]; }, P = k => this.pos[IX[k]];
    for (const [l, s] of [['D', -1], ['E', 1]]) {
      const fora = new V(s, 0, 0), baixo = new V(0, -1, 0), a = poe('a' + l, dir(P('a' + l), P('f' + l)), fora), m = punho[l] ? new V(...punho[l]) : P('m' + l), d = dir(P('f' + l), m), f = poe('f' + l, d.lengthSq() ? d : dir(P('a' + l), P('f' + l)), fora, a); this.T[IX['m' + l]].copy(f);
      const x = poe('x' + l, dir(P('x' + l), P('n' + l)), baixo); poe('n' + l, dir(P('n' + l), P('e' + l)), baixo, x);
    }
    this.pernas = malhas.some(({ geo }) => { const J = geo.attributes.skinIndex.array, W = geo.attributes.skinWeight.array, A = geo.userData.apoio; for (let i = 0; i < J.length; i += 4) if ((!A || A[i / 4]) && (J[i] === IX.nD || J[i] === IX.nE || J[i] === IX.eD || J[i] === IX.eE) && W[i] > 0.4) return true; return false; });
    this.inversas = this.pos.map(p => new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z)); this.raio = new THREE.Sphere(new V(0, this.alto, 0), this.alto * 5);
  }
  // Giros de todos os ossos e lugar do quadril num movimento.
  pose(o, t, volta, giros, lugar) {
    const c = clipe(o.c), tt = o.para != null ? o.para * c.dur : t * (o.lento || 1); quadril(c, tt, volta, o.espelho, lugar);
    for (let i = 0; i < N; i++) { const b = NO_CLIPE[i], g = giros[i]; if (b < 0) g.identity(); else { amostra(c, tt, volta, b, o.espelho, g); if (!this.jeito(i, g, giros, o)) g.multiply(this.T[i]); } }
    if (o.junto) for (const [l, s] of [['D', 1], ['E', -1]]) { if (o.braco && (this.base ? this.item[l] : this.solto)) continue; const p = giros[IX.p]; qb.setFromAxisAngle(Z, s * o.junto); qa.copy(p).multiply(qb).multiply(qc.copy(p).invert()); for (const k of 'afm') giros[IX[k + l]].premultiply(qa); }
    if (o.joelho) this.ajoelha(giros); else if (!SOLTAS.test(o.c)) this.pisa(c, tt, volta, o.espelho, giros, lugar);
    // a capa segue as costas, mas pende um pouco para baixo
    const p = giros[IX.p], pe = qa.set(0, p.y, 0, p.w); if (pe.lengthSq() > 1e-6) { pe.normalize(); const tomba = p.angleTo(pe); giros[IX.k].slerpQuaternions(p, pe, tomba < 1 ? 0.55 : 0.55 * Math.max(0, 1 - (tomba - 1) * 3)); } else giros[IX.k].copy(p);
    return c;
  }
  // Um joelho no chão: a perna direita dobra para trás e a esquerda apoia na frente.
  ajoelha(giros) { const h = giros[IX.h]; for (const [k, a] of [['xD', 0.12], ['nD', 1.62], ['eD', 1.2], ['xE', -1.42], ['nE', 0.1], ['eE', 0]]) giros[IX[k]].copy(h).multiply(qb.setFromAxisAngle(X, a)).multiply(this.T[IX[k]]); }
  // Ajusta coxa e canela para o pé ficar na altura certa, qualquer que seja o tamanho das pernas.
  pisa(c, t, volta, espelho, giros, lugar) {
    pes(c, t, volta, espelho, PE); if (/^(guarda|bloqueio|tranca)$/.test(c.nome)) for (const [q, l] of ['D', 'E'].entries()) { PE[q] *= 0.3; const g = giros[IX['e' + l]], h = giros[1]; qb.set(0, h.y, 0, h.w).normalize().multiply(this.T[IX['e' + l]]); g.slerp(qb, 0.7); }
    for (let q = 0; q < 2; q++) {
      const l = q ? 'E' : 'D', x = IX['x' + l], n = IX['n' + l], e = IX['e' + l], H = va.set(lugar[0], lugar[1], lugar[2]).multiplyScalar(this.alto).add(this.pos[1]).add(vb.subVectors(this.pos[x], this.pos[1]).applyQuaternion(giros[1]));
      const c1 = vb.subVectors(this.pos[n], this.pos[x]).applyQuaternion(giros[x]), c2 = vc.subVectors(this.pos[e], this.pos[n]).applyQuaternion(giros[n]), a = c1.length(), b = c2.length(), alvo = vd.copy(H).add(c1).add(c2); alvo.y = this.pos[e].y + PE[q] * this.alto; const D = alvo.sub(H), d = Math.min((a + b) * 0.9995, Math.max(Math.abs(a - b) * 1.02 + 1e-5, D.length())); D.normalize();
      const polo = ve.copy(c1).addScaledVector(D, -c1.dot(D)); if (polo.length() < a * 0.05) { polo.set(0, 0, 1).applyQuaternion(giros[1]); polo.addScaledVector(D, -polo.dot(D)); } polo.normalize(); const u = (a * a - b * b + d * d) / (2 * d), v = Math.sqrt(Math.max(0, a * a - u * u)), J = vf.copy(D).multiplyScalar(u).addScaledVector(polo, v), K = vg.copy(D).multiplyScalar(d).sub(J);
      giros[x].premultiply(qb.setFromUnitVectors(c1.normalize(), J.normalize())); giros[n].premultiply(qb.setFromUnitVectors(c2.normalize(), K.normalize()));
    }
  }
  // Braço no jeito em que o personagem foi feito e objeto virado na mão. Devolve true se já resolveu o osso.
  jeito(i, g, giros, o) {
    const k = ORDEM[i], l = k[1]; if (!l) return false; const peito = giros[IX.p];
    if (o.braco && 'afm'.includes(k[0]) && (this.base ? this.item[l] : this.solto)) { g.copy(peito); const b = this.base?.[k]; if (b) g.multiply(b); return true; }
    if (k[0] === 'm' && this.item[l]) { const v = VIRA[this.item[l]] ?? 0; if (v === null) { const f = giros[IX['f' + l]]; g.set(0, f.y, 0, f.w); if (g.lengthSq() < 1e-4) g.identity(); g.normalize(); return true; } g.multiply(this.T[i]).multiply(qb.setFromAxisAngle(X, v)); return true; } return false;
  }
  // Quanto subir ou descer para o corpo encostar no chão neste movimento.
  baixo(o, volta) {
    if (!SOLTAS.test(o.c) && !o.joelho) return 0; const id = o.c + (o.joelho ? 'j' : '') + (o.espelho ? 'e' : '') + (o.braco ? 'b' : ''); if (this.baixos.has(id)) return this.baixos.get(id); const c = clipe(o.c), giros = ORDEM.map(() => new Q()), lugar = [0, 0, 0], M = ORDEM.map(() => new THREE.Matrix4()), l = [], v = new V(), w = new V(); let n = 0;
    for (let q = 0; q < (c.n > 1 ? 4 : 1); q++) { this.pose(o, c.dur * q / 4 / (o.lento || 1), volta, giros, lugar); this.monta(giros, lugar, 0, M); let m = Infinity;
      for (const { geo } of this.malhas) { const P = geo.attributes.position, J = geo.attributes.skinIndex.array, W = geo.attributes.skinWeight.array, A = geo.userData.apoio, passo = Math.max(1, Math.floor(P.count / 2500)); for (let i = 0; i < P.count; i += passo) { if (A && !A[i]) continue; v.fromBufferAttribute(P, i); let y = 0; for (let k = 0; k < 4; k++) { const z = W[i * 4 + k]; if (z) y += w.copy(v).applyMatrix4(M[J[i * 4 + k]]).y * z; } m = Math.min(m, y / (W instanceof Uint8Array ? 255 : 1)); n++; } } if (!this.pernas) for (const k of ['xD', 'nD', 'eD', 'xE', 'nE', 'eE']) { const p = this.pos[IX[k]], folga = k[0] === 'e' ? p.y : this.alto * 0.12; m = Math.min(m, v.copy(p).applyMatrix4(M[IX[k]]).y - folga); n++; } l.push(m); }
    l.sort((a, b) => a - b); const r = n && Number.isFinite(l[0]) ? -l[Math.floor((l.length - 1) / 2)] : 0; this.baixos.set(id, r); return r;
  }
  // Matrizes finais (osso no lugar × inversa), só para medir.
  monta(giros, lugar, sobe, M) { const pos = []; for (let i = 0; i < N; i++) { const a = pais[i], p = pos[i] = new V(); if (a < 0) p.set(0, 0, 0); else if (ORDEM[i] === 'h') p.set(lugar[0], lugar[1], lugar[2]).multiplyScalar(this.alto).add(this.pos[i]).setY(p.y + sobe); else p.subVectors(this.pos[i], this.pos[a]).applyQuaternion(giros[a]).add(pos[a]); M[i].compose(p, giros[i], UM).multiply(this.inversas[i]); } return M; }

  // Um personagem na cena. Mesma interface de sempre: { node, play, rest, tick, dispose }.
  veste({ ghost, pose = 'pe', escala = [1, 1, 1], vira = 0 } = {}) {
    const node = new THREE.Group(), body = new THREE.Group(), ossos = ORDEM.map(() => new THREE.Bone()); node.add(body); body.scale.set(...escala); body.rotation.y = vira; ossos.forEach((b, i) => { if (pais[i] >= 0) { ossos[pais[i]].add(b); b.position.subVectors(this.pos[i], this.pos[pais[i]]); } else b.position.copy(this.pos[i]); });
    const esq = new THREE.Skeleton(ossos, this.inversas); body.add(ossos[0]);
    for (const m of this.malhas) { const s = new THREE.SkinnedMesh(m.geo, ghost ? m.ghost : m.mat); s.bind(esq, new THREE.Matrix4()); s.boundingSphere = this.raio; s.castShadow = !ghost; s.receiveShadow = true; body.add(s); }
    const antes = ORDEM.map(() => new Q()), agora = ORDEM.map(() => new Q()), alvo = ORDEM.map(() => new Q()), l0 = [0, 0, 0, 0], l1 = [0, 0, 0, 0], l2 = [0, 0, 0]; let parado = pose, modo = '', t = Math.random() * 6, mistura = 1, fim = false, primeiro = true; this.refs++;
    const qual = () => (modo === 'anda' ? (parado === 'agachado' ? { c: 'furtivo' } : { c: 'anda', braco: true, lento: 1.25, junto: 0.3 }) : modo === 'golpe' ? { c: GOLPE(this.arma), lento: 1.3 } : modo === 'festa' ? { c: 'festa' } : escolhe(parado, this.arma));
    const poe = () => {
      const o = qual(), volta = modo !== 'golpe', c = this.pose(o, t, volta, alvo, l2), k = primeiro ? 1 : mistura * mistura * (3 - 2 * mistura), sobe = o.c === 'cadeira' ? Math.max(this.baixo(o, volta), ASSENTO / escala[1] + this.alto * 0.24 - this.pos[1].y - l2[1] * this.alto) : this.baixo(o, volta); l1[0] = l2[0] * this.alto; l1[1] = l2[1] * this.alto + sobe; l1[2] = l2[2] * this.alto + (o.c === 'cadeira' ? 0.03 : 0); primeiro = false;
      for (let i = 0; i < N; i++) { agora[i].slerpQuaternions(antes[i], alvo[i], k); const p = pais[i]; if (p < 0) ossos[i].quaternion.copy(agora[i]); else ossos[i].quaternion.copy(agora[p]).invert().multiply(agora[i]); }
      for (let i = 0; i < 3; i++) l1[i] = l0[i] + (l1[i] - l0[i]) * k; ossos[1].position.set(l1[0], l1[1], l1[2]).add(this.pos[1]); return c.dur / (o.lento || 1);
    };
    const muda = () => { for (let i = 0; i < N; i++) antes[i].copy(agora[i]); for (let i = 0; i < 3; i++) l0[i] = l1[i]; mistura = 0; }; poe();
    const play = n => { const m = { Walking_A: 'anda', Cheer: 'festa', '1H_Melee_Attack_Chop': 'golpe' }[n] || ''; if (m !== modo) { muda(); modo = m; t = 0; } }, rest = p => { p ||= 'pe'; if (p === parado && !modo) return; muda(); parado = p; modo = ''; t = 0; };
    return { node, play, rest: p => { rest(p); poe(); }, tick: dt => { t += dt; mistura = Math.min(1, mistura + dt * 6); const dur = poe(); if ((modo === 'golpe' && t > dur) || (modo === 'festa' && t > 1.8)) { muda(); modo = ''; t = 0; } }, dispose: () => { if (!fim) { fim = true; this.refs--; esq.dispose(); } } };
  }
}
const X = new V(1, 0, 0), Z = new V(0, 0, 1), qc = new Q(), PE = [0, 0], [va, vb, vc, vd, ve, vf, vg] = Array.from({ length: 7 }, () => new V()), UM = new V(1, 1, 1), R90 = Math.PI / 2, ASSENTO = 0.22; // altura do assento das cadeiras, a partir da base do token
// Como cada objeto fica na mão na posição de T: para onde vira a partir de "em pé". null = sempre em pé (o que pende ou derrama).
const VIRA = { espada: -(R90 - 0.45), espadao: -(R90 - 0.95), adaga: -(R90 - 0.9), machado: R90, machadao: R90, martelo: R90, lanca: R90, foice: R90, cajado: R90, varinha: R90, tocha: R90, arco: R90, escudo: -R90, redondo: -R90, besta: 0, lampiao: null, caneca: null, livro: null };

// ---------- pesos ----------
// Corta os triângulos na altura dos joelhos e tornozelos, para a perna dobrar em vez de esticar.
function fatia(g, alturas) {
  let P = [...g.attributes.position.array], U = [...g.attributes.uv.array], K = [...g.index.array];
  for (const h of alturas) { const novo = [], meio = (a, b) => { const f = (h - P[a * 3 + 1]) / (P[b * 3 + 1] - P[a * 3 + 1]), n = P.length / 3; for (let k = 0; k < 3; k++) P.push(P[a * 3 + k] + (P[b * 3 + k] - P[a * 3 + k]) * f); for (let k = 0; k < 2; k++) U.push(U[a * 2 + k] + (U[b * 2 + k] - U[a * 2 + k]) * f); return n; };
    for (let i = 0; i < K.length; i += 3) { const t = [K[i], K[i + 1], K[i + 2]], c = t.map(v => P[v * 3 + 1] > h + 1e-5), n = c.filter(Boolean).length; if (n === 0 || n === 3 || t.some((v, j) => !c[j] && P[v * 3 + 1] > h - 1e-5)) { novo.push(...t); continue; } const s = c.findIndex(v => v === (n === 1)), a = t[s], b = t[(s + 1) % 3], d = t[(s + 2) % 3], x = meio(a, b), y = meio(a, d); novo.push(a, x, y, x, b, d, x, d, y); } K = novo; }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.setIndex(K); return o;
}
// Junta as partes de um boneco nosso (molde ou escultura) numa malha só, com pesos. M.J: [parte, pai, lugar, geometria].
export function corpoDe(M) {
  if (M.corpo) return M.corpo; const at = { '': [0, 0, 0] }; for (const [k, p, a] of M.J) at[k] = a.map((v, i) => v + at[p][i]);
  const H = at.pe?.[1] ?? at.pd?.[1] ?? M.perna, tr = at.t || [0, H, 0], alto = (at.c?.[1] ?? tr[1] + 0.5) - tr[1], jo = H * 0.5, to = H * 0.13, lado = k => at[k] || [k === 'pe' ? -0.1 : 0.1, H, 0], O = { r: [0, 0, 0], h: tr, s: [tr[0], tr[1] + alto * 0.15, tr[2]], p: [tr[0], tr[1] + alto * 0.45, tr[2]], c: at.c || [0, tr[1] + alto, 0], k: at.k || [0, tr[1] + alto * 0.85, -0.05] };
  for (const [l, a, f, x, m, s] of [['D', 'be', 'eb', 'pe', 'md', -1], ['E', 'bd', 'ed', 'pd', 'me', 1]]) { O['a' + l] = at[a] || [s * 0.25, tr[1] + alto * 0.8, 0]; O['f' + l] = at[f] || O['a' + l].map((v, i) => v - (i === 1 ? 0.26 : 0)); O['m' + l] = at[m] || M.mao?.[f] || O['f' + l].map((v, i) => v - (i === 1 ? 0.28 : 0)); const q = lado(x); O['x' + l] = q; O['n' + l] = [q[0], jo, q[2]]; O['e' + l] = [q[0], to, q[2]]; }
  const P = [], U = [], K = [], J = [], W = [], A = [], fix = { '': 'r', c: 'c', be: 'aD', bd: 'aE', eb: 'fD', ed: 'fE', md: 'mD', me: 'mE' };
  const pesos = (k, x, y, z) => {
    if (fix[k]) return [[fix[k], 1]]; if (k === 't') { const u = (y - tr[1]) / alto, a = liga(u, 0.04, 0.26), b = liga(u, 0.32, 0.6); return [['h', 1 - a], ['s', a * (1 - b)], ['p', a * b]]; }
    if (k === 'pe' || k === 'pd') { const l = k === 'pe' ? 'D' : 'E', a = 1 - liga(y, jo - H * 0.05, jo + H * 0.05), b = 1 - liga(y, to - H * 0.01, to + H * 0.08); return [['x' + l, 1 - a], ['n' + l, a * (1 - b)], ['e' + l, a * b]]; }
    if (k === 's') { const d = H + 0.02 - y, w = liga(d, 0, H * 0.4) * (z < tr[2] - 0.02 ? 0.8 : 1), e = liga(x - tr[0], -0.07, 0.07), a = 0.85 * (1 - liga(y, jo - H * 0.14, jo + H * 0.04)); return [['h', 1 - w], ['xD', w * (1 - e) * (1 - a)], ['nD', w * (1 - e) * a], ['xE', w * e * (1 - a)], ['nE', w * e * a]].sort((p, q) => q[1] - p[1]).slice(0, 4); }
    if (k === 'k') { const a = liga(O.k[1] - y, 0, H * 0.3); return [['p', 1 - a], ['k', a]]; } return [['h', 1]];
  };
  const mete = (k, geo, cab = 1) => { const o = at[k] || [0, 0, 0]; let g = geo; if (k === 'pe' || k === 'pd') g = fatia(geo, [jo + H * 0.05, jo, jo - H * 0.05, to + H * 0.06].map(h => h - o[1])); else if (k === 's') g = fatia(geo, [H * 0.8, jo + H * 0.04, jo - H * 0.1].map(h => h - o[1])); const n = P.length / 3, p = g.attributes.position; for (const v of g.index.array) K.push(v + n); U.push(...g.attributes.uv.array); const apoia = !/^(s|k|md|me)$/.test(k) && !(M.mao && /^(eb|ed)$/.test(k));
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) * cab + o[0], y = p.getY(i) * cab + o[1], z = p.getZ(i) * cab + o[2], w = pesos(k, x, y, z), s = w.reduce((q, e) => q + e[1], 0) || 1; P.push(x, y, z); for (let j = 0; j < 4; j++) { J.push(w[j] ? IX[w[j][0]] : 0); W.push(w[j] ? w[j][1] / s : 0); } A.push(apoia); } if (g !== geo) g.dispose(); };
  if (M.raiz) mete('', M.raiz); for (const [k, , , geo] of M.J) if (geo) mete(k, geo, k === 'c' ? M.cab : 1);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(J, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(W, 4)); geo.setIndex(K); geo.computeVertexNormals(); geo.userData.apoio = A;
  const e = (x, z = 0) => new Q().setFromEuler(new THREE.Euler(x || 0, 0, z || 0)), B = M.base, temMao = !!at.md, base = temMao ? { aD: e(...B.be), aE: e(...B.bd), fD: e(...B.be).multiply(e(B.eb[0])), fE: e(...B.bd).multiply(e(B.ed[0])), mD: e(0), mE: e(0) } : null, punho = temMao || M.mao ? {} : {};
  const c = M.corpo = new Corpo({ at: O, punho, solto: !temMao, base, arma: M.arma || { d: M.item?.[0] ? 'espada' : '', e: '' }, item: temMao ? { D: M.arma?.d || '', E: M.arma?.e || '' } : {}, malhas: [{ geo, mat: chao(M.mat), ghost: chao(M.ghost) }] }); const solta = M.free; M.free = () => { geo.dispose(); solta?.call(M); }; return c;
}
