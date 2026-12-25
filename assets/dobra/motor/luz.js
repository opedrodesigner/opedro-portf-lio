// Luz do ambiente: cada tocha, vela, lampião, lava e janela ilumina só o que alcança, e as paredes barram.
// O resultado fica em duas texturas do tamanho do mapa:
//   luzTex: cor da luz sem contar objetos (rgb) e quanto o céu aparece ali (a);
//   sombraTex: quanto dessa luz os objetos e personagens tapam (rgb) e até que altura a sombra sobe (a), para ela dobrar nas paredes.
import * as THREE from 'three';
import { CLARO, aberturas, foraDasSalas } from './shared.js';

const MAX = 8, TOPO = 3, FORCA = 0.94, FRESTA = { dia: ['#fff1d2', 6, 14], tarde: ['#ff9d5c', 5, 11], noite: ['#9db2ff', 3.4, 7] };
export const u = { luzTex: { value: null }, sombraTex: { value: null }, luzArea: { value: new THREE.Vector4(1, 1, 0, 1) }, luzMin: { value: new THREE.Color(0, 0, 0) }, luzTeto: { value: new THREE.Vector2(1e3, -1e3) },
  luzTexB: { value: null }, sombraTexB: { value: null }, luzAreaB: { value: new THREE.Vector4(1, 1, 0, 0) }, luzFaixaB: { value: new THREE.Vector3(1, 0, 0) } }; // B: a luz da rua, quando se olha outro andar; faixa: de que altura até que altura ela vale, e onde fica o chão dela
// // luzTeto: acima e abaixo dessas alturas é céu aberto
const PRE = `vec3 lzN = inverseTransformDirection( normal, viewMatrix ); vec3 lzP = cameraPosition + ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz;
vec4 lzT = texture2D( luzTex, clamp( ( lzP.xz + lzN.xz * 0.42 ) * luzArea.xy, 0.0, 1.0 ) ); vec4 lzO = texture2D( sombraTex, clamp( ( lzP.xz + lzN.xz * 0.42 ) * luzArea.xy, 0.0, 1.0 ) ); float lzH = lzO.a * ${TOPO}.0; vec3 lzV = 1.0 - lzO.rgb * ( 1.0 - smoothstep( lzH - 0.06, lzH + 0.16, lzP.y - 0.05 ) );
float lzF = max( step( luzTeto.x, lzP.y ), step( lzP.y, luzTeto.y ) ); lzT = mix( lzT, vec4( 0.0, 0.0, 0.0, 1.0 ), lzF ); lzV = mix( lzV, vec3( 1.0 ), lzF );
if ( lzP.y > luzFaixaB.x && lzP.y < luzFaixaB.y ) { vec2 lzU = clamp( ( lzP.xz + lzN.xz * 0.42 + luzAreaB.zw ) * luzAreaB.xy, 0.0, 1.0 ); lzT = texture2D( luzTexB, lzU ); vec4 lzQ = texture2D( sombraTexB, lzU ); float lzJ = lzQ.a * ${TOPO}.0; lzV = 1.0 - lzQ.rgb * ( 1.0 - smoothstep( lzJ - 0.06, lzJ + 0.16, lzP.y - luzFaixaB.z - 0.05 ) ); }
vec3 lzB = lzT.rgb * lzT.rgb * ${MAX}.0;
float lzS = max( lzT.a, luzArea.w ), lzM = max( luzArea.w, smoothstep( 0.0, 0.12, max( lzB.r, max( lzB.g, lzB.b ) ) ) );\n`;
const troca = (s, a, b) => { if (!s.includes(a)) console.warn('luz: trecho não encontrado', a); return s.replace(a, a + b); };
const TRECHO = PRE + [['getPointLightInfo( pointLight, geometryPosition, directLight );', '\n directLight.color *= lzM;\n#if ! ( defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) )\n directLight.color *= mix( vec3( 1.0 ), lzV, step( 0.01, luzArea.z ) );\n#endif\n'], ['getDirectionalLightInfo( directionalLight, directLight );', ' directLight.color *= lzS;'], ['vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );', ' irradiance += luzMin + lzB * lzV * luzArea.z * ( 0.8 + 0.2 * lzN.y );'], ['getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal )', ' * lzS']].reduce((s, [a, b]) => troca(s, a, b), THREE.ShaderChunk.lights_fragment_begin);

// Desenho do facho no chão: s é o lado, t a distância da parede. Devolve a força ou a cor do vidro.
const VIDRO = ['#ff4a4a', '#ffc23d', '#3f8dff', '#4fdc7a', '#c25bff'].map(c => new THREE.Color(c));
function facho(tipo, s, t) {
  const a = Math.abs(s), fim = 3; if (t < 0.3 || t > fim) return 0;
  if (tipo === 23) return a < 0.08 + t * 0.02 ? 1.6 : 0; if (tipo === 24) return a < 0.34 && ((t + s * 0.5) % 0.62) < 0.13 ? 2 : 0;
  if (tipo === 20 || tipo === 22) { const l = 0.38 * Math.min(1, Math.sqrt((fim - t) / 1.1)); if (a > l || a < 0.035) return 0; return tipo === 20 ? 1 : (Math.abs((t % 0.45) - 0.22) > 0.19 ? 0 : VIDRO[(Math.floor((s + 1) / 0.19) + Math.floor(t / 0.45) * 2) % 5]); }
  if (a > 0.36 + t * 0.04) return 0; if (tipo === 5) return a < 0.06 || Math.abs(t - 1.6) < 0.09 ? 0 : 1;
  if (tipo === 9 || tipo === 15 || tipo === 28 || tipo === 21) return ((s + 1) % 0.17) < 0.055 ? 0 : 1; return 1;
}
export class Luz {
  constructor(renderer, sufixo = '') {
    this.t = { luz: u['luzTex' + sufixo], sombra: u['sombraTex' + sufixo], area: u['luzArea' + sufixo] };
    // Todos os materiais desenhados por este renderizador leem o mapa de luz; as miniaturas usam outro e não mudam.
    if (renderer) THREE.Material.prototype.onBeforeCompile = function (s, r) { if (r !== renderer || !s.fragmentShader.includes('#include <lights_fragment_begin>')) return; Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D luzTex, sombraTex; uniform vec4 luzArea; uniform vec3 luzMin; uniform vec2 luzTeto; uniform sampler2D luzTexB, sombraTexB; uniform vec4 luzAreaB; uniform vec3 luzFaixaB;').replace('#include <lights_fragment_begin>', TRECHO); };
    this.feitas = new Map(); this.vaos = []; this.corpos = []; this.versao = 0; this.last = 0; this.tam(1, 1, 1);
  }
  tam(w, h, q) { this.w = w; this.h = h; this.q = q; this.W = w * q; this.H = h * q; this.t.luz.value?.dispose(); this.px = new Uint8Array(this.W * this.H * 4); const t = this.t.luz.value = new THREE.DataTexture(this.px, this.W, this.H); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; this.t.sombra.value?.dispose(); this.ps = new Uint8Array(this.W * this.H * 4); const o = this.t.sombra.value = new THREE.DataTexture(this.ps, this.W, this.H); o.magFilter = o.minFilter = THREE.LinearFilter; o.needsUpdate = true; this.t.area.value.x = 1 / w; this.t.area.value.y = 1 / h; }
  // força: quanto o mapa de luz pesa; tudo: luz de cima em toda parte; min: claridade que sobra no escuro.
  ajusta(forca, tudo, min) { u.luzArea.value.z = forca; u.luzArea.value.w = tudo ? 1 : 0; u.luzMin.value.set('#8d93c8').multiplyScalar(min); }
  planta(m) {
    const n = m.w * m.h, q = n <= 2500 ? 8 : n <= 12000 ? 5 : 3; if (this.w !== m.w || this.h !== m.h || this.q !== q) this.tam(m.w, m.h, q);
    this.hp = new Uint8Array(m.w * (m.h + 1)); this.vp = new Uint8Array((m.w + 1) * m.h); const fora = this.fora = m.fora ? Uint8Array.from(m.fora, c => +c) : foraDasSalas(m);
    for (const k in m.walls) { const v = m.walls[k], [d, a, b] = k.split(','); if (CLARO[v]) continue; if (d === 'h') this.hp[+b * m.w + +a] = 1; else this.vp[+b * (m.w + 1) + +a] = 1; }
    const F = FRESTA[m.ceu]; this.vaos = F ? aberturas(m, fora).map(v => ({ v: { ...v, k: CLARO[v.v] || 1.3 }, F })) : []; this.deFora = this.vaos.length > 0; this.feitas.clear(); this.suja = true;
  }
  // Existe parede entre dois pontos?
  livre(x0, y0, x1, y1) {
    let x = Math.floor(x0), y = Math.floor(y0); const X = Math.floor(x1), Y = Math.floor(y1), dx = x1 - x0, dy = y1 - y0, sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, ax = Math.abs(1 / (dx || 1e-9)), ay = Math.abs(1 / (dy || 1e-9)); let tx = (dx > 0 ? x + 1 - x0 : x0 - x) * ax, ty = (dy > 0 ? y + 1 - y0 : y0 - y) * ay;
    for (let i = 0; (x !== X || y !== Y) && i < 80; i++) { if (tx < ty) { const e = sx > 0 ? x + 1 : x; if (y >= 0 && y < this.h && e >= 0 && e <= this.w && this.vp[y * (this.w + 1) + e]) return false; x += sx; tx += ax; } else { const e = sy > 0 ? y + 1 : y; if (x >= 0 && x < this.w && e >= 0 && e <= this.h && this.hp[e * this.w + x]) return false; y += sy; ty += ay; } } return true;
  }
  janelaDe(x, y, R) { const q = this.q, c = (v, m) => Math.max(0, Math.min(m, v)); return [c(Math.floor((x - R) * q), this.W), c(Math.floor((y - R) * q), this.H), c(Math.ceil((x + R) * q), this.W), c(Math.ceil((y + R) * q), this.H)]; }
  // Corpos perto de uma luz, já medidos a partir dela. O dono da luz não tapa a si mesmo.
  perto(x, z, R, dono) {
    const out = []; for (const c of this.corpos) { if (c.id === dono) continue; const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz); if (d - c.R < R) out.push(c); } return out;
  }
  // Quanto da luz os corpos tapam num ponto do chão, e até que altura a sombra subiria ali. A luz sai de (x0, z0) na altura h.
  // Quanto mais baixa a luz, ou mais perto ela está, mais comprida a sombra.
  tapa(cs, x0, z0, h, X, Z) {
    const dx = X - x0, dz = Z - z0, d2 = dx * dx + dz * dz || 1e-6, d = Math.sqrt(d2); let passa = 1, topo = 0;
    for (const c of cs) {
      const ox = c.x - x0, oz = c.z - z0, al = (ox * dx + oz * dz) / d; if (al < -c.R || al > d + c.R || Math.abs(ox * dz - oz * dx) / d > c.R) continue;
      let a, b;
      if (c.r) { const B = (ox * dx + oz * dz) / d2, D = B * B - (ox * ox + oz * oz - c.r * c.r) / d2; if (D <= 0) continue; const q = Math.sqrt(D); a = B - q; b = B + q; }
      else { const px = -ox * c.cs + oz * c.sn, pz = -ox * c.sn - oz * c.cs, vx = dx * c.cs - dz * c.sn, vz = dx * c.sn + dz * c.cs, ix = 1 / (vx || 1e-9), iz = 1 / (vz || 1e-9), a1 = (-c.hx - px) * ix, a2 = (c.hx - px) * ix, b1 = (-c.hz - pz) * iz, b2 = (c.hz - pz) * iz; a = Math.max(Math.min(a1, a2), Math.min(b1, b2)); b = Math.min(Math.max(a1, a2), Math.max(b1, b2)); }
      if (a >= b || b <= 0.001 || a >= 1 || b >= 1 || (a < 0 && h >= c.H && h * (1 - b) >= c.H)) continue; // fora do caminho, ou o ponto está dentro do próprio corpo
      if (a < 0 && h < c.H) continue; // a luz está dentro do corpo
      const sai = h * (1 - b), entra = h * (1 - Math.max(0, a)); let f = Math.min(1, (c.H - sai) / 0.12 + 0.5) * Math.min(1, (entra - c.b) / 0.12 + 0.5); if (f <= 0) continue;
      f *= Math.min(1, (b - Math.max(0, a)) * d / (0.07 + 0.13 * (1 - b) * d)); passa *= 1 - f * FORCA; topo = Math.max(topo, h + (c.H - h) / b);
    }
    this.topo = Math.min(TOPO, Math.max(0, topo)); return 1 - passa;
  }
  // Luz de fora por uma janela ou porta aberta: claridade em volta e o facho desenhado no chão.
  vao(v, [cor, I, forca], cs) {
    const c = new THREE.Color(cor), R = 6.5, ox = v.x + v.nx * 0.02, oy = v.y + v.ny * 0.02, [x0, y0, x1, y1] = this.janelaDe(v.x, v.y, R), k = v.k, w = Math.max(0, x1 - x0), h = Math.max(0, y1 - y0), A = new Float32Array(w * h * 3), S = cs.length ? new Float32Array(w * h * 3) : null, T = S && new Float32Array(w * h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      const X = (i + 0.5) / this.q, Y = (j + 0.5) / this.q, dx = X - v.x, dy = Y - v.y, t = dx * v.nx + dy * v.ny; if (t <= 0) continue; const d = Math.hypot(dx, dy); if (d >= R || !this.livre(ox, oy, X, Y)) continue;
      const e = I * k * (0.25 + 0.75 * t / d) / (1 + 0.55 * d * d) * (1 - (d / R) ** 4) ** 2, s = dx * v.ny - dy * v.nx - t * 0.28; // o facho entra um pouco de lado
      const fx = facho(v.v, s, t), g = forca * Math.min(1, k) * (1 - t * 0.24); let r = c.r, gg = c.g, b = c.b, z = fx * g; if (fx.isColor) { r = fx.r; gg = fx.g; b = fx.b; z = g * 2.6; }
      const p = ((j - y0) * w + i - x0) * 3; A[p] = c.r * e + r * z; A[p + 1] = c.g * e + gg * z; A[p + 2] = c.b * e + b * z;
      if (!S) continue; const o1 = this.tapa(cs, ox, oy, 0.95, X, Y); let alto = this.topo, o2 = 0; if (z) { o2 = this.tapa(cs, ox + v.ny * s, oy - v.nx * s, 0.1 + t * 0.45, X, Y); alto = Math.max(alto, this.topo); } // sol e lua: raios paralelos
      S[p] = c.r * e * o1 + r * z * o2; S[p + 1] = c.g * e * o1 + gg * z * o2; S[p + 2] = c.b * e * o1 + b * z * o2; T[p / 3] = alto;
    }
    return { x0, y0, w, h, A, S, T };
  }
  foco(L, cs) {
    const R = this.raio(L), I = L.L[1] * 1.8 * Math.min(1.5, L.s ** 0.4), [x0, y0, x1, y1] = this.janelaDe(L.x, L.z, R), w = Math.max(0, x1 - x0), h = Math.max(0, y1 - y0), a = new Float32Array(w * h), o = cs.length ? new Float32Array(w * h) : null, T = o && new Float32Array(w * h), alt = Math.max(0.3, L.y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = (x0 + i + 0.5) / this.q, Y = (y0 + j + 0.5) / this.q, d = Math.hypot(X - L.x, Y - L.z); if (d >= R || !this.livre(L.x, L.z, X, Y)) continue; const p = j * w + i; a[p] = I / (1.4 + 0.32 * d * d) * (1 - (d / R) ** 4) ** 2; if (o && (o[p] = this.tapa(cs, L.x, L.z, alt, X, Y))) T[p] = this.topo; }
    return { x0, y0, w, h, a, o, T, c: new THREE.Color(L.L[0]) };
  }
  raio(L) { return Math.min(22, L.L[3] * 1.7 * Math.max(0.7, L.s ** 0.7)); }
  // Devolve true enquanto falta refazer alguma luz que se mexeu, ou que teve um corpo mexido por perto.
  acende(luzes) {
    if (!this.hp) return false; const chave = l => [l.x.toFixed(1), l.y.toFixed(1), l.z.toFixed(1), l.s, ...l.L].join(), novas = new Set(); let muda = this.suja || this.versao !== this.vista; for (const l of luzes) { novas.add(l.id); if (this.feitas.get(l.id)?.k !== chave(l)) muda = true; } for (const id of this.feitas.keys()) if (!novas.has(id)) muda = true;
    if (!muda) return false; const now = performance.now(); if (!this.suja && now - this.last < this.custo * 4) return true;
    for (const id of [...this.feitas.keys()]) if (!novas.has(id)) this.feitas.delete(id); const sinal = cs => cs.map(c => c.k).join('|'); let mudou = this.suja;
    for (const l of luzes) { const k = chave(l), cs = this.perto(l.x, l.z, this.raio(l), l.id), q = sinal(cs), f = this.feitas.get(l.id); if (f?.k !== k || f.q !== q) { this.feitas.set(l.id, { k, q, ...this.foco(l, cs) }); mudou = true; } }
    for (const o of this.vaos) { const cs = this.perto(o.v.x, o.v.y, 6.5), q = sinal(cs); if (o.q !== q) { o.q = q; o.f = this.vao(o.v, o.F, cs); mudou = true; } }
    if (novas.size !== this.quantas) mudou = true; this.quantas = novas.size; this.vista = this.versao; if (!mudou) return false;
    // T: luz sem objetos; S: luz tapada; A e B: média da altura das sombras.
    const W = this.W, n = W * this.H, P = this.px, Q = this.ps, T = new Float32Array(n * 3), S = new Float32Array(n * 3), A = new Float32Array(n), B = new Float32Array(n);
    for (const { f } of this.vaos) for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) { const a = j * f.w + i, p = (f.y0 + j) * W + f.x0 + i; for (let c = 0; c < 3; c++) T[p * 3 + c] += f.A[a * 3 + c]; if (f.T?.[a]) { let l = 0; for (let c = 0; c < 3; c++) { const v = f.S[a * 3 + c]; S[p * 3 + c] += v; l += v; } A[p] += l * f.T[a]; B[p] += l; } }
    for (const f of this.feitas.values()) for (let j = 0; j < f.h; j++) for (let i = 0; i < f.w; i++) { const a = j * f.w + i, e = f.a[a]; if (!e) continue; const g = (f.y0 + j) * W + f.x0 + i, p = g * 3; T[p] += f.c.r * e; T[p + 1] += f.c.g * e; T[p + 2] += f.c.b * e; if (f.o?.[a]) { const l = e * f.o[a], m = l * (f.c.r + f.c.g + f.c.b); S[p] += f.c.r * l; S[p + 1] += f.c.g * l; S[p + 2] += f.c.b * l; A[g] += m * f.T[a]; B[g] += m; } }
    for (let p = 0, o = 0; p < n; p++, o += 4) { for (let c = 0; c < 3; c++) { const v = T[p * 3 + c]; P[o + c] = v ? Math.min(255, Math.sqrt(v / MAX) * 255) : 0; Q[o + c] = v ? S[p * 3 + c] / v * 255 : 0; } Q[o + 3] = B[p] ? A[p] / B[p] / TOPO * 255 : 0; P[o + 3] = this.fora[Math.floor(((p / W) | 0) / this.q) * this.w + Math.floor((p % W) / this.q)] ? 255 : 0; }
    this.t.luz.value.needsUpdate = this.t.sombra.value.needsUpdate = true; this.suja = false; this.last = performance.now(); this.custo = Math.max(12, this.last - now); return false;
  }
}
