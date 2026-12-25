// Pinta o chão natural (água, grama, costa...) em pixel art, com bordas orgânicas; vira textura no cenário 3D.
import { canvas, ramp, rgb } from './pintura.js';
export const CH = 8;
const PX = 24, SZ = PX * CH, NS = 512; // pixels por casa, casas por bloco

// ---------- texturas ----------
function noise(seed, oct0) {
  let s = seed; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const out = new Float32Array(NS * NS); let amp = 1, sum = 0;
  for (let f = oct0; f <= 256; f *= 2) {
    const g = Float32Array.from({ length: f * f }, rnd), st = f / NS;
    for (let y = 0; y < NS; y++) {
      const gy = y * st, y0 = gy | 0, y1 = (y0 + 1) % f; let v = gy - y0; v = v * v * (3 - 2 * v);
      for (let x = 0; x < NS; x++) {
        const gx = x * st, x0 = gx | 0, x1 = (x0 + 1) % f; let u = gx - x0; u = u * u * (3 - 2 * u);
        const a = g[y0 * f + x0], b = g[y0 * f + x1], c = g[y1 * f + x0], d = g[y1 * f + x1];
        out[y * NS + x] += amp * (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v);
      }
    }
    sum += amp; amp *= 0.55;
  }
  for (let i = 0; i < out.length; i++) out[i] = out[i] / sum - 0.5;
  return out;
}
const N1 = noise(7, 8), N2 = noise(99, 8), N3 = noise(2024, 32);
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

const BASE = { 1: '#474352', 2: '#5b3825', 3: '#5a4632', 4: '#45633a', 5: '#275674', 6: '#b8431c', 7: '#94794c', 8: '#8f9db3', a: '#285a80', b: '#4d91ab', c: '#7d9450', d: '#48693f', e: '#85854c', f: '#6d6875', g: '#c09f60', h: '#55663f', i: '#c3d2e2', j: '#5a4848' };
const TONES = Object.fromEntries(Object.entries(BASE).map(([k, c]) => [k, ramp(c).map(rgb)])), LAVA = ['#3a1512', '#5e1d12', '#a3330f', '#ff7a1e', '#ffb03a', '#ffe08a'].map(rgb);
export const swatch = t => (t === ' ' ? 'transparent' : BASE[t]);
// Terrenos viram números no laço de pixels: 0 é fora do mapa, 1 é vazio.
const KEYS = ['', ' ', ...Object.keys(BASE)], CODE = Object.fromEntries(KEYS.map((k, i) => [k, i]));
const table = s => Uint8Array.from(KEYS, k => (k && s.includes(k) ? 1 : 0));
const NAT = table('345678abcdefghij'), WET = table('56ab'), COL = KEYS.map(k => (k === '6' ? LAVA : TONES[k]));
const SIN = Float32Array.from({ length: 1024 }, (_, i) => Math.sin(i / 1024 * Math.PI * 2)), sin = v => SIN[(v * 162.97) & 1023];
const C1 = CODE[1], C2 = CODE[2], C5 = CODE[5], C6 = CODE[6], CA = CODE.a, CB = CODE.b;

// Devolve o tom de 0 (sombra) a 5 (luz).
function shade(t, x, y, n) {
  const q = hash(x, y);
  switch (t) {
    case C1: case C2: return 2.6 + n * 4;
    case C5: case CA: case CB: { const w = sin(y * 0.36 + n * 14 + sin(x * 0.08) * 1.4); return 2.3 + n * 4 + (w > 0.9 ? 1.6 : 0); }
    case C6: { const v = Math.abs(n); return v < 0.012 ? 5 : v < 0.026 ? 4 : v < 0.05 ? 3 : 2.2 - v * 6 + (q > 0.9 ? 0.8 : 0); }
    default: return 2.6 + n * 6 + (q > 0.93 ? 1.2 : q < 0.07 ? -1.1 : 0);
  }
}

// Terreno de um pixel perto de uma divisa: o ruído entorta a linha, então a borda não segue os quadradinhos.
function contorno(at, own, wx, wy, amp) {
  const i = (wy & 511) * NS + (wx & 511), u = (wx + N1[i] * amp) / PX - 0.5, v = (wy + N2[i] * amp) / PX - 0.5, x0 = Math.floor(u), y0 = Math.floor(v), fu = u - x0, fv = v - y0;
  const a = at(x0, y0) || own, b = at(x0 + 1, y0) || own, c2 = at(x0, y0 + 1) || own, d = at(x0 + 1, y0 + 1) || own; let t = own;
  if ((a !== own || b !== own || c2 !== own || d !== own) && NAT[a] && NAT[b] && NAT[c2] && NAT[d]) {
    const wa = (1 - fu) * (1 - fv), wb = fu * (1 - fv), wc = (1 - fu) * fv, wd = fu * fv; let best = -1;
    for (let n = 0; n < 4; n++) { const q = n === 0 ? a : n === 1 ? b : n === 2 ? c2 : d; const w = (q === a ? wa : 0) + (q === b ? wb : 0) + (q === c2 ? wc : 0) + (q === d ? wd : 0); if (w > best) { best = w; t = q; } }
  } return t;
}
const TORTO = { world: 66, battle: 16 }; // quanto a divisa entorta, em pixels do ruído

export class Painter {
  constructor() { this.chunks = new Map(); this.stale = new Set(); this.map = null; this.last = null; }
  // Marca só os blocos que mudaram; devolve true se o terreno é outro.
  sync(m) {
    this.map = m; const L = this.last;
    const fresh = !L || L.id !== m.id || L.w !== m.w || L.h !== m.h; let changed = fresh;
    if (fresh) { this.chunks.clear(); this.stale.clear(); }
    else for (let i = 0; i < m.terrain.length; i++) if (L.t[i] !== m.terrain[i]) {
      changed = true; const x = i % m.w, y = (i / m.w) | 0;
      const R = m.kind === 'world' ? 2 : 1; for (const u of [x - R, x + R]) for (const v of [y - R, y + R]) this.stale.add(`${Math.max(0, u) >> 3},${Math.max(0, v) >> 3}`);
    }
    if (changed) this.last = { id: m.id, w: m.w, h: m.h, t: m.terrain.slice() };
    return { fresh, changed };
  }
  // Terreno desenhado num ponto do mapa, já com a borda torta. Serve ao relevo e às árvores.
  quem(x, y) {
    const m = this.map, wx = Math.max(0, Math.min(m.w * PX - 1, Math.round(x * PX))), wy = Math.max(0, Math.min(m.h * PX - 1, Math.round(y * PX))), at = (u, v) => (u < 0 || v < 0 || u >= m.w || v >= m.h ? 0 : CODE[m.terrain[v * m.w + u]]), own = at((wx / PX) | 0, (wy / PX) | 0);
    return KEYS[NAT[own] ? contorno(at, own, wx, wy, TORTO[m.kind] ?? 16) : own];
  }
  chunk(cx, cy) {
    const k = `${cx},${cy}`; let c = this.chunks.get(k);
    if (c && !this.stale.has(k)) return c;
    this.stale.delete(k);
    const m = this.map, X = cx * SZ, Y = cy * SZ, S = SZ + 2;
    const T = (x, y) => (x < 0 || y < 0 || x >= m.w || y >= m.h ? null : m.terrain[y * m.w + x]);
    const E = CH + 5, G = new Uint8Array(E * E), gx = cx * CH - 2, gy = cy * CH - 2;
    for (let y = 0; y < E; y++) for (let x = 0; x < E; x++) G[y * E + x] = CODE[T(gx + x, gy + y) ?? ''];
    const at = (x, y) => (x -= gx, y -= gy, x < 0 || y < 0 || x >= E || y >= E ? 0 : G[y * E + x]);
    const ids = new Uint8Array(S * S), amp = TORTO[m.kind] ?? 16, R = m.kind === 'world' ? 2 : 1;
    let any = false;
    const flat = new Uint8Array((CH + 1) * (CH + 1)); // casas cercadas pelo mesmo terreno não precisam de contorno
    for (let v = 0; v <= CH; v++) for (let u = 0; u <= CH; u++) {
      const x = cx * CH + u, y = cy * CH + v, t = T(x, y); let same = 1;
      for (let j = -R; j <= R && same; j++) for (let i = -R; i <= R; i++) if ((T(x + i, y + j) ?? t) !== t) { same = 0; break; }
      flat[v * (CH + 1) + u] = same;
    }
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const wx = X + x, wy = Y + y, own = at((wx / PX) | 0, (wy / PX) | 0);
      let t = own;
      if (own > 1) {
        any = true;
        if (NAT[own] && !flat[((y / PX) | 0) * (CH + 1) + ((x / PX) | 0)]) {
          t = contorno(at, own, wx, wy, amp);
        }
      }
      ids[y * S + x] = t;
    }
    if (c?.width === SZ) c.getContext('2d').clearRect(0, 0, SZ, SZ); else { c = document.createElement('canvas'); c.width = c.height = SZ; }
    if (any) {
      const g = c.getContext('2d'), im = g.createImageData(SZ, SZ), D = im.data; let E2 = null, eg;
      for (let y = 0; y < SZ; y++) for (let x = 0; x < SZ; x++) {
        const t = ids[y * S + x]; if (t < 2) continue;
        const wx = X + x, wy = Y + y, r = ids[y * S + x + 1], b = ids[(y + 1) * S + x];
        let s = shade(t, wx, wy, N2[((wy * 2) & 511) * NS + ((wx * 2) & 511)]);
        if (r !== t || b !== t) { const o = r !== t ? r : b; if (NAT[o] && NAT[t]) s -= WET[o] !== WET[t] ? 2.4 : 0.8; }
        const v = Math.max(0, Math.min(5, Math.round(s))), q = COL[t][v], j = (y * SZ + x) * 4; D[j] = q[0]; D[j + 1] = q[1]; D[j + 2] = q[2]; D[j + 3] = 255;
        if (t === C6 && v > 2) { if (!E2) { c.brasa ??= canvas(SZ, SZ); eg = c.brasa.getContext('2d'); E2 = eg.createImageData(SZ, SZ); for (let k = 3; k < E2.data.length; k += 4) E2.data[k] = 255; } E2.data[j] = q[0]; E2.data[j + 1] = q[1]; E2.data[j + 2] = q[2]; }
      }
      g.putImageData(im, 0, 0); if (E2) eg.putImageData(E2, 0, 0); else if (c.brasa) { const k = c.brasa.getContext('2d'); k.fillStyle = '#000'; k.fillRect(0, 0, SZ, SZ); }
    }
    this.chunks.set(k, c); return c;
  }
}
