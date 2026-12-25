// Cenário 3D: transforma o mapa em peças, terreno, personagens e névoa.
import { EFEITOS } from './efeitos.js';
import { icon } from './icones.js';
import { endereco } from './arquivos.js';
import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { NA_PAREDE, foraDasSalas, presaEm, PISO_ALTO, alturaEm, areaShape, distCells, fmt, pisosDe, soPiso, vizinha, JANELAS, PAREDES, PORTAS, TRANCA, VIRA } from './shared.js';
import { CH, Painter } from './terreno.js';
import { pixelTex } from './pintura.js';
import { CharacterKit, PRESETS } from './personagem.js';
import { Luz, u } from './luz.js';
import { ALTURA, desenhaPredio } from './predio.js';
import { Poeira } from './poeira.js';
import { BRILHA, FEITOS, FRIAS, LUZES, WH, fogo, materials, piece, tinge } from './pecas.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
const rnd = (x, y, k = 0) => { let h = Math.imul(x + 11, 374761393) + Math.imul(y + 7, 668265263) + Math.imul(k, 974711) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// ---------- modelos ----------
const image = src => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => no(Error('imagem ' + src)); i.src = src; });
// Toda a arte é pintada aqui, no navegador: nada para baixar.
export async function loadModels(onProgress) {
  const wait = () => new Promise(r => setTimeout(r)), mats = materials(), all = Object.keys(FEITOS); await wait();
  for (let i = 0; i < all.length; i++) { piece(all[i]); if (i % 8 === 7) { onProgress?.(i / all.length); await wait(); } }
  return { mats, kit: new CharacterKit() };
}
const DEPTH = { 5: -0.05, 6: -0.03, a: -0.26, b: -0.12 }, SLOTS = 7;

// Luz de fora em cada hora: céu, chão, sol ou lua, contraluz e a claridade mínima que sobra no escuro.
const CEUS = {
  dia: { ceu: ['#cbdcff', 2.7], chao: '#7d6f5e', sol: ['#fff0d0', 4.6], volta: ['#ffe2c4', 0.6], min: 1.4 }, tarde: { ceu: ['#b596bd', 1.9], chao: '#5e4048', sol: ['#ff9a58', 3.8], volta: ['#6f78d0', 0.7], min: 1.4 },
  noite: { ceu: ['#9aa3d4', 1.6], chao: '#35334a', sol: ['#bcc8f2', 2], volta: ['#5a68b0', 0.3], min: 1.4 }, nada: { ceu: ['#000000', 0], chao: '#000000', sol: ['#000000', 0], volta: ['#000000', 0], min: 1.4 },
};
// Peças de um trecho de parede, porta ou janela, na posição dentro da casa. Serve ao mapa e às miniaturas.
const ALTO = (WH + 0.1) / WH, em3 = (x, y = 0, ry = 0, sy = 1) => new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, 0).scale(new THREE.Vector3(1, sy, 1));
function partes(v, t, k = 0) {
  v = TRANCA[v] || v;
  if (v === 9 || v === 10) return [['muro' + v, em3(0, -0.02)]]; if (PAREDES[v] || v === 4) return [[`muro${t}_${k}`, em3(0, -0.1, 0, ALTO)]];
  if (JANELAS[v]) return [[v === 5 ? 'janela' + t : `j${v}_${t}`, em3(0)]]; if (v === 19) return [['arco' + t, em3(0)]];
  const f = PORTAS[v] ? v : VIRA[v], ab = f !== v, g = ab ? 1.75 : 0, out = [['jamba' + t, em3(0)]];
  if (f === 11) out.push(['folhad', em3(-0.33, 0, g)], ['folhad', em3(0.33, 0, Math.PI - g)]); else if (f === 15) out.push(['portao', ab ? em3(0, 0.84, 0, 0.32) : em3(0, 0.03)]); else if (f === 17) out.push([ab ? 'cortinab' : 'cortina', em3(0)]); else out.push([f === 13 ? 'folhaf' : 'folha', em3(-0.33, 0, g)]);
  return out;
}
// Formas simples para calcular sombra: r é cilindro, hx e hz são caixa, b é onde começa e H onde termina.
const CORPO = { pe: [{ r: 0.25, H: 0.78 }, { r: 0.16, b: 0.7, H: 1.08 }], sentado: [{ r: 0.27, H: 0.55 }, { r: 0.15, b: 0.5, H: 0.82 }], caido: [{ r: 0.34, H: 0.24 }] }, DEITA = /^(caido2?|deitado|rasteja)$/, BAIXA = /^(sentado|cadeira|ajoelhado|agachado)$/, porte = p => (DEITA.test(p) ? 'caido' : BAIXA.test(p) ? 'sentado' : 'pe');
const FORMAS = { mesa_redonda: [{ r: 0.46, b: 0.37, H: 0.49 }, { r: 0.1, H: 0.4 }], arvore: [{ r: 0.09, H: 0.7 }, { r: 0.42, b: 0.55, H: 1.5 }], pinheiro: [{ r: 0.08, H: 0.4 }, { r: 0.36, b: 0.3, H: 0.85 }, { r: 0.18, b: 0.8, H: 1.5 }], tocha: [{ r: 0.05, H: 0.9 }], estatua: [{ hx: 0.3, hz: 0.3, H: 0.34 }, { r: 0.22, b: 0.3, H: 1.1 }, { r: 0.14, b: 1, H: 1.4 }], guarda_corpo: null, sangue: null, teia: null, tentaculos: [{ r: 0.3, H: 0.75 }], cristais: [{ r: 0.24, H: 0.7 }], arvore_seca: [{ r: 0.11, H: 1.1 }], mastro: [{ r: 0.12, H: 2.4 }], candelabro: [{ r: 0.05, H: 0.8 }], braseiro: [{ r: 0.22, H: 0.62 }], lampiao: null, caldeirao: null, ritual: null, portal: null, forja: [{ hx: 0.48, hz: 0.34, z: -0.08, H: 0.5 }], fogao: [{ hx: 0.45, hz: 0.28, z: -0.14, H: 0.53 }], lareira: [{ hx: 0.5, hz: 0.1, z: -0.36, H: 1.1 }], poste: [{ r: 0.05, H: 1.3 }], tocha_parede: null, nota: null, velas: null, fogueira: null, moedas: null, armadilha: null }, REDONDO = new Set(['barril', 'coluna', 'arbusto', 'rocha', 'fonte', 'poco', 'globo', 'escada_caracol', 'manequim', 'cesto', 'vaso', 'fungos', 'ovos', 'toco', 'estalagmites']);
const CAIXAS = {};
function volumes(k) {
  if (NA_PAREDE.has(k)) return null; if (k in FORMAS) return FORMAS[k]; const b = new THREE.Box3(); for (const { geo, mat } of piece(k)) { if (BRILHA.has(mat) && LUZES[k] && !FRIAS.has(k)) continue; if (!geo.boundingBox) geo.computeBoundingBox(); b.union(geo.boundingBox); }
  const x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2, hx = (b.max.x - b.min.x) / 2, hz = (b.max.z - b.min.z) / 2, H = b.max.y; return FORMAS[k] = !(H > 0.12) ? null : REDONDO.has(k) ? [{ x, z, r: (hx + hz) / 2.15, H }] : [{ x, z, hx: hx * 0.96, hz: hz * 0.96, H, b: /^mesa(_longa|_comprida)?$/.test(k) ? H - 0.14 : 0 }];
}
// Paredes abaixadas continuam fazendo a sombra de uma parede inteira: a luz da sala não muda com a visão.
const BAIXO = 0.28, SO_SOMBRA = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const altura = i => i.look?.alt || 1, alto = i => i.s * altura(i) * (DEITA.test(i.pose) ? 0.7 : BAIXA.test(i.pose) ? 1.12 : 1.32); // onde fica o nome, acima do boneco
export class Scene3D {
  constructor(host, models) {
    this.host = host; this.mo = models; this.pintores = new Map(); this.painter = new Painter(); this.andares = new Map(); this.map = null; this.items = new Map(); this.dirty = true; this.modo = 'corte'; this.vira = [0, 0]; this.seen = 0; this.onload = () => {};
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.25; r.shadowMap.type = THREE.PCFSoftShadowMap; this.cv = r.domElement; this.cv.className = 'map'; this.cv.tabIndex = 0; this.cv.setAttribute('aria-label', 'Mapa em 3D');
    this.lb = new CSS2DRenderer(); this.lb.domElement.className = 'lbls'; host.prepend(this.cv, this.lb.domElement);
    const s = this.s = new THREE.Scene(); s.background = new THREE.Color('#07070d'); s.fog = new THREE.Fog('#07070d', 90, 420);
    this.cm = new THREE.PerspectiveCamera(32, 1, 0.3, 900); this.cm.position.set(10, 20, 24);
    // O céu só ilumina a céu aberto; dentro das salas a luz vem de tochas, velas, fogueiras e janelas (luz.js).
    this.luz = new Luz(r); this.luzB = new Luz(null, 'B'); this.clareia = false; this.po = new Poeira(); this.semPoeira = false; s.add(this.po.tudo);
    this.hemi = new THREE.HemisphereLight(); this.back = new THREE.DirectionalLight(); const sun = this.sun = new THREE.DirectionalLight(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; s.add(this.hemi, this.back, this.back.target, sun, sun.target);
    this.slots = Array.from({ length: SLOTS }, (_, i) => { const l = new THREE.PointLight('#ff9a45', 0, 6, 1.7); if (i < 2) { l.castShadow = true; l.shadow.mapSize.set(512, 512); l.shadow.bias = -0.004; l.shadow.normalBias = 0.03; } s.add(l); return { l, id: null, goal: 0, now: 0 }; });
    this.q = 0; this.shade = true; this.n = 0; this.lava = []; this.quality(0);
    this.g = {}; for (const k of ['base', 'chao', 'piso', 'mato', 'parede', 'itens', 'pisos', 'predio', 'andares', 'malha', 'nevoa', 'fx']) s.add(this.g[k] = new THREE.Group());
    const c = this.ctl = new MapControls(this.cm, this.cv); c.enableDamping = false; c.maxPolarAngle = 1.35; c.minDistance = 3; c.maxDistance = 330; c.zoomToCursor = true; c.mouseButtons = { LEFT: null, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.ROTATE }; c.touches = { ONE: null, TWO: THREE.TOUCH.DOLLY_ROTATE };
    c.addEventListener('change', () => { this.dirty = this.shade = true; });
    this.ray = new THREE.Raycaster(); this.floor = new THREE.Plane(UP, 0); this.fogCv = document.createElement('canvas'); this.mz = 32;
    this.flames = []; this.flat = o => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, ...o });
  }
  // 0: tudo ligado; 1: menos sombras e pixels; 2: sem brilho nem sombra das tochas.
  quality(q) {
    this.q = q; this.po.qualidade(q); this.slots.forEach((o, i) => { o.l.castShadow = i < 2 - q; }); this.pos?.dispose(); this.pos = null; this.dirty = this.shade = true; if (q > 1) return;
    const t = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: q ? 2 : 4 }), p = this.pos = new EffectComposer(this.r, t); p.addPass(new RenderPass(this.s, this.cm)); p.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.38, 0.5, 1)); p.addPass(new OutputPass()); if (this.W) this.resize();
  }
  mood() {
    const m = this.map, world = m.kind === 'world', tudo = world || m.lampada || this.clareia, C = CEUS[m.ceu] || CEUS.noite; this.dirty = this.shade = true; this.luz.ajusta(world ? 0 : tudo ? 0.45 : 1, tudo, tudo ? 0 : C.min);
    const set = (l, c, i) => { l.color.set(c); l.intensity = i; };
    if (world) { set(this.hemi, '#c9d3ff', 1.7); this.hemi.groundColor.set('#6a5560'); set(this.sun, '#ffd9a0', 3); set(this.back, '#8fa4ff', 0.5); } else if (!tudo) { set(this.hemi, ...C.ceu); this.hemi.groundColor.set(C.chao); set(this.sun, ...C.sol); set(this.back, ...C.volta); } else { set(this.hemi, '#b3b2cf', 2.9); this.hemi.groundColor.set('#5c4654'); set(this.sun, '#d2d6f0', 3.5); set(this.back, '#e0b8b4', 0.9); }
  }
  // Volumes que fazem sombra: no chão, nas paredes e uns nos outros.
  corpos(luz = this.luz) {
    let muda = this.nCorpos !== this.items.size; this.nCorpos = this.items.size;
    for (const e of this.items.values()) { if (!e.vol) continue; const p = e.node.position, a = e.char ? 0 : -(e.src.r || 0) * Math.PI / 180; if (e.px === undefined || Math.abs(p.x - e.px) + Math.abs(p.z - e.pz) + Math.abs(p.y - e.py) > 0.05) { e.py = p.y; e.px = p.x; e.pz = p.z; muda = true; const cs = Math.cos(a), sn = Math.sin(a), s = e.src.s || 1, L = p.y > 0.03 ? p.y : 0, sy = soPiso(e.src.k) ? 1 : s; e.corpos = e.vol.map((v, n) => ({ id: e.src.id, x: p.x + ((v.x || 0) * cs + (v.z || 0) * sn) * s, z: p.z + ((v.z || 0) * cs - (v.x || 0) * sn) * s, cs, sn, r: (v.r || 0) * s, hx: (v.hx || 0) * s, hz: (v.hz || 0) * s, b: (v.b || 0) * sy + L, H: v.H * sy + L, R: (v.r || Math.hypot(v.hx, v.hz)) * s, k: [e.src.id, n, p.x.toFixed(2), p.z.toFixed(2), a, s, v.H, L.toFixed(2)].join() })); } }
    if (muda) { luz.corpos = [...this.items.values()].flatMap(e => e.vol ? e.corpos : []); luz.versao++; }
  }
  // Tochas, velas e afins deste andar.
  fontes(C) { for (const [id, e] of this.items) { const L = e.luz || e.char?.luz; if (!L || e.src.hidden) continue; const p = e.node.position, s = e.src.s || 1; const o = L[4] || 0, a = e.char ? e.node.rotation.y : -(e.src.r || 0) * Math.PI / 180, f = L[5] ?? (o ? 0.32 : 0); C.push({ id, L, s, x: p.x + (Math.cos(a) * o + Math.sin(a) * f) * s, y: p.y + L[2] * s + (e.baixa ? -0.55 : 0), z: p.z + (Math.cos(a) * f - Math.sin(a) * o) * s }); } }
  // Luz da rua enquanto se olha outro andar: as luzes à vista também acendem de verdade.
  rua(C) {
    const b = this.baixo, l = []; for (const s of this.andares.values()) { const v = []; s.fontes(v); const p = s.raiz.position; for (const c of v) C.push({ ...c, id: 'b:' + c.id, x: c.x + p.x, y: c.y + p.y, z: c.z + p.z }); if (s.nivel === 0) { s.corpos(this.luzB); l.push(...v); } }
    const tem = new Set(l.map(c => c.id)); for (const c of this.fixas) if (!tem.has(c.id)) l.push(c); return this.luzB.acende(l);
  }
  // As luzes mais perto do centro da tela ficam acesas; as outras apagam aos poucos.
  lamps(dt, animate) {
    const t = this.ctl.target, C = [], T = performance.now() / 1000; let busy = false; this.alive = false;
    this.fontes(C);
    for (const q of this.lava) C.push(q); if (this.map?.kind === 'battle') { this.corpos(); if (this.luz.acende(C)) busy = true; if (this.baixo && this.rua(C)) busy = true; } for (const c of C) c.d = Math.hypot(c.x - t.x, c.z - t.z); C.sort((a, b) => a.d - b.d); const want = new Map(C.slice(0, SLOTS).map(c => [c.id, c]));
    const place = (o, c) => { o.id = c.id; o.goal = c.L[1] * Math.min(1.8, c.s ** 0.6); o.l.color.set(c.L[0]); o.l.distance = c.L[3] * Math.max(0.7, c.s); o.l.position.set(c.x, c.y, c.z); want.delete(c.id); };
    for (const o of this.slots) { const c = want.get(o.id); if (c) place(o, c); else o.goal = 0; }
    this.slots.forEach((o, i) => {
      if (!o.goal && (o.now < 0.05 || !animate) && want.size) { place(o, want.values().next().value); this.shade = true; }
      if (Math.abs(o.goal - o.now) < 0.05 || !animate) o.now = o.goal; else { o.now += (o.goal - o.now) * (1 - Math.exp(-Math.max(0, dt) * 9)); busy = true; } if (o.goal) this.alive = true;
      o.l.intensity = o.now * (animate ? 0.93 + 0.07 * Math.sin(T * 9 + i * 4) * Math.sin(T * 5.3 + i) : 1);
    }); return busy;
  }
  // Se a placa de vídeo não acompanha, a mesa reduz os efeitos sozinha.
  pace() {
    if (this.timing || this.q > 1 || document.hidden) return; this.timing = true;
    requestAnimationFrame(a => requestAnimationFrame(b => { this.timing = false; const g = b - a; if (g > 700) return; this.gap = (this.gap ?? 16) * 0.92 + g * 0.08; if (++this.seen > 45 && this.gap > 42) { this.seen = 0; this.gap = 16; this.quality(this.q + 1); } }));
  }
  get z() { return this.H / (2 * this.cm.position.distanceTo(this.ctl.target) * Math.tan(this.cm.fov * Math.PI / 360)); } // pixels por casa no centro
  resize() { const b = this.host.getBoundingClientRect(); this.W = b.width; this.H = b.height; if (!b.width) return; const k = Math.min([2, 1.25, 1][this.q], devicePixelRatio || 1); this.r.setPixelRatio(k); this.pos?.setPixelRatio(k); this.pos?.setSize(b.width, b.height); this.r.setSize(b.width, b.height, false); this.lb.setSize(b.width, b.height); this.cm.aspect = b.width / b.height; const l = this.lado || 0; if (l) this.cm.setViewOffset(b.width, b.height, -l / 2, 0, b.width, b.height); else this.cm.clearViewOffset(); this.cm.updateProjectionMatrix(); this.dirty = true; }
  get livre() { return Math.max(0.3, (this.W - (this.lado || 0)) / this.H); } // proporção da parte do mapa que o menu não cobre
  aim(px, py) { this.ray.setFromCamera(new THREE.Vector2(px / this.W * 2 - 1, 1 - py / this.H * 2), this.cm); }
  world(px, py) { this.aim(px, py); const p = this.ray.ray.intersectPlane(this.floor, V()); return p ? { x: p.x, y: p.z } : { x: -99, y: -99 }; }
  // Ponto do mapa num andar abaixo ou acima deste, n andares de distância.
  noNivel(px, py, n) { this.aim(px, py); const p = this.ray.ray.intersectPlane(new THREE.Plane(UP, -n * ALTURA), V()); return p ? { x: p.x, y: p.z } : null; }
  pick(px, py, so) { this.aim(px, py); const l = [this.g.itens]; if (this.doors) l.push(this.doors); const h = this.ray.intersectObjects(l.flatMap(o => o.children.flatMap(c => (c.userData.hit ? [c.userData.hit] : c.userData.door ? [c] : []))), false).find(h => !so || so(h.object.userData.id)); return h ? { id: h.object.userData.id, door: h.object.userData.door, d: h.distance } : null; }
  // Personagem ou objeto de outro andar que esteja à vista.
  pickBaixo(px, py) { this.aim(px, py); const l = []; for (const s of this.andares.values()) for (const e of s.items.values()) if (e.node.userData.hit && (e.src.type === 'token' || e.src.type === 'obj')) l.push(e.node.userData.hit); const h = this.ray.intersectObjects(l, false)[0]; if (!h) return null; for (const s of this.andares.values()) if (s.items.get(h.object.userData.id)?.node.userData.hit === h.object) return { id: h.object.userData.id, m: s.map.id, d: h.distance }; return null; }
  // Trecho de parede, porta ou janela debaixo do ponteiro.
  pickWall(px, py) {
    if (!this.map) return null; this.aim(px, py); const b = new THREE.Box3(), q = V(0, 0, 0); let out = null;
    for (const key in this.map.walls) { const [d, a, c] = key.split(','), x = +a, y = +c, t = 0.15, H = (this.map.walls[key] === 10 ? 0.7 : WH + 0.08) * (this.cortada(key) ? BAIXO : 1); if (d === 'h') { b.min.set(x, 0, y - t); b.max.set(x + 1, H, y + t); } else { b.min.set(x - t, 0, y); b.max.set(x + t, H, y + 1); } if (!this.ray.ray.intersectBox(b, q)) continue; const l = q.distanceTo(this.ray.ray.origin); if (!out || l < out.d) out = { key, d: l }; }
    return out;
  }
  fit(top = this.top) {
    const m = this.map; if (!m) return; const t = this.ctl.target.set(m.w / 2, 0, m.h / 2 + (top ? 0 : m.h * 0.03)), f = Math.tan(this.cm.fov * Math.PI / 360), d = Math.max(m.h * (top ? 0.54 : 0.5) / f, m.w * 0.54 / f / this.livre) * 1.04;
    this.top = top; this.cm.position.copy(t).add(top ? V(0, d, 0.01) : V(0, d * 0.8, d * 0.62)); this.ctl.update(); this.dirty = true;
  }
  // Câmera baixa, de frente para o prédio.
  fachada() {
    const P = this.map?.predio; if (!P) return this.fit(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, n = 0; for (const f of P) { n = Math.max(n, f.n); for (let i = 0; i < f.cel.length; i++) if (f.cel[i] === '1') { const x = i % f.w + f.dx, y = ((i / f.w) | 0) + f.dy; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); } }
    const h = (n + 1) * ALTURA + 1.5, t = this.ctl.target.set((x0 + x1) / 2, h * 0.35, (y0 + y1) / 2), f = Math.tan(this.cm.fov * Math.PI / 360), d = Math.max((x1 - x0 + 4) / 2 / f / this.livre, (h + (y1 - y0) * 0.6 + 2) / 2 / f) * 1.12 + (y1 - y0) * 0.3; this.top = false; this.cm.position.copy(t).add(V(d * 0.44, d * 0.3, d * 0.84)); this.ctl.update(); this.dirty = this.shade = true;
  }
  // Traz um retângulo do mapa para o meio da tela, sem mudar o ângulo da câmera.
  foca(x0, y0, x1, y1) {
    const c = this.cm.position, t = this.ctl.target, dir = c.clone().sub(t).normalize(), f = Math.tan(this.cm.fov * Math.PI / 360), d = Math.max((y1 - y0 + 7) * 0.5 / f, (x1 - x0 + 7) * 0.54 / f / this.livre) * 1.04;
    t.set((x0 + x1) / 2, 0, (y0 + y1) / 2); c.copy(t).addScaledVector(dir, d); this.ctl.update(); this.dirty = true;
  }
  zoom(k) { const t = this.ctl.target; this.cm.position.sub(t).multiplyScalar(1 / k).clampLength(3, 330).add(t); this.ctl.update(); this.dirty = true; }
  turn(a) { const t = this.ctl.target; this.cm.position.sub(t).applyAxisAngle(UP, a).add(t); this.ctl.update(); this.dirty = true; }
// Leva a câmera de um andar para outro, { n, dx, dy }: o prédio não sai do lugar na tela.
  troca(a, b) {
    const c = this.cm.position, t = this.ctl.target, dx = a.dx - b.dx, dy = (a.n - b.n) * ALTURA, dz = a.dy - b.dy; for (const v of [c, t]) { v.x += dx; v.y += dy; v.z += dz; }
    // O ponto de giro volta ao chão pela linha do olhar. Só se a câmera ficar rente ao chão ela sobe.
    const d = t.clone().sub(c), L = d.length(), k = d.y < -1e-3 ? -c.y / d.y : -1; if (k > 0 && L * k >= 3.2 && L * k <= 320) t.copy(c).addScaledVector(d, k); else { c.y -= t.y; t.y = 0; } this.ctl.update(); this.dirty = this.shade = true;
  }
  // Paredes inteiras ('altas'), só as do fundo ('corte') ou todas baixas ('baixas').
  walls(modo) { this.modo = modo; if (this.map) { this.olha(); this.building(this.gm); this.prende(); } this.dirty = this.shade = true; }
  // De que lado a câmera olha. No corte, isso decide quais paredes abaixam. A folga evita ficar trocando na diagonal.
  olha() { const d = this.ctl.target.clone().sub(this.cm.position), L = d.length() || 1, h = Math.hypot(d.x, d.z), lado = (v, a) => (h < L * 0.12 ? 0 : Math.abs(v / h) > (a ? 0.24 : 0.36) ? Math.sign(v) : 0), n = [lado(d.x, this.vira[0]), lado(d.z, this.vira[1])], muda = n[0] !== this.vira[0] || n[1] !== this.vira[1]; this.vira = n; return muda; }
  // A parede está abaixada? No corte: quando há uma sala logo atrás dela.
  cortada(key) {
    const m = this.map; if (this.modo === 'altas' || !m || m.predio || (this.cima && key in this.cima.paredes)) return false; if (this.modo === 'baixas') return true; const v = m.walls[key]; if (v === 9 || v === 10 || !this.fora) return false;
    const [d, a, b] = key.split(','), s = this.vira[d === 'h' ? 1 : 0]; if (!s) return false; const x = +a - (d === 'v' && s < 0 ? 1 : 0), y = +b - (d === 'h' && s < 0 ? 1 : 0); return x >= 0 && y >= 0 && x < m.w && y < m.h && !this.fora[y * m.w + x];
  }
  prende() { for (const e of this.items.values()) if (NA_PAREDE.has(e.src?.k)) { e.baixa = this.cortada(presaEm(e.src)); e.node.children[0].position.y = e.baixa ? -0.55 : 0; } }

  wipe(g) { for (const c of [...g.children]) { g.remove(c); c.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.userData.geoOnly) o.geometry.dispose(); if (o.userData.own) { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.emissiveMap?.dispose(); o.material?.dispose(); } if (o.isCSS2DObject) o.element.remove(); }); } }
  inst(g, name, list, { vary, sombra, seca } = {}) {
    // Em blocos de 20 casas: o que está fora da tela, ou longe de uma tocha, não é desenhado.
    const by = new Map(); for (const m of list) { const k = `${Math.floor(m.elements[12] / 20)},${Math.floor(m.elements[14] / 20)}`; by.has(k) ? by.get(k).push(m) : by.set(k, [m]); }
    for (const part of by.values()) for (const { geo, mat } of piece(name)) { const im = new THREE.InstancedMesh(geo, sombra ? SO_SOMBRA : this.mo.mats[mat], part.length), c = new THREE.Color(); part.forEach((m, i) => { im.setMatrixAt(i, m); if (vary) im.setColorAt(i, c.setScalar(0.78 + rnd(m.elements[12] * 50 | 0, m.elements[14] * 50 | 0) * 0.44)); }); im.castShadow = !seca; im.receiveShadow = !sombra; im.computeBoundingSphere(); g.add(im); }
  }
  mx(x, y, z, ry = 0, sx = 1, sy = sx, sz = sx) { return new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromAxisAngle(UP, ry), V(sx, sy, sz)); }

  sync(m, gm, baixo = null, cima = null) {
    this.dirty = this.shade = true;
    if (!m) { for (const k in this.g) this.wipe(this.g[k]); this.items.clear(); this.andar(null); this.pintores.clear(); this.painter = new Painter(); this.wk = this.fk = this.bk = this.lk = this.pk = this.pisoK = this.qk = this.map = null; this.po.liga = false; return; }
    this.map = m; this.gm = gm; this.baixo = baixo; this.cima = cima; const p = this.pintor(m.id), outro = p !== this.painter; this.painter = p; const r = p.sync(m), fresh = r.fresh || outro, changed = r.changed || outro;
    const bk = [m.id, m.w, m.h, m.kind, m.grid, JSON.stringify(m.bg)].join('|'); if (bk !== this.bk) { this.bk = bk; this.base(); }
    if (fresh) { this.wipe(this.g.chao); this.tiles = new Map(); }
    if (changed) { this.ground(); this.tiling(); this.growth(); }
    const lk = [m.id, m.kind, m.ceu, m.lampada, this.clareia].join(); if (lk !== this.lk) { this.lk = lk; this.mood(); } const pk = [m.id, m.w, m.h, m.kind, m.ceu, m.fora || '', JSON.stringify(m.walls)].join('|'); if (pk !== this.pk) { this.pk = pk; if (m.kind !== 'world') this.luz.planta(m); }
    this.olha(); const wk = m.id + gm + !!m.predio + JSON.stringify([m.walls, cima?.paredes]); if (wk !== this.wk) { this.wk = wk; this.building(gm); }
    const qk = m.predio ? JSON.stringify([m.id, m.predio, m.teto]) : baixo ? JSON.stringify([m.id, baixo.n, baixo.dx, baixo.dy, baixo.predio, baixo.luz.teto, baixo.andares.map(a => a.n), cima]) : cima ? JSON.stringify([m.id, cima]) : ''; if (qk !== this.qk) { this.qk = qk; this.wipe(this.g.predio); if (qk) desenhaPredio(this, this.g.predio, m, baixo, cima); }
    this.andar(baixo); for (const o of this.g.base.children) o.visible = !(baixo?.n > 0); const mk = baixo?.pe && m.grid ? m.id + m.w + baixo.pe : ''; if (mk !== this.mk) { this.mk = mk; this.malha(baixo?.pe); }
    const fk = m.id + (baixo?.pe || '') + m.fogOn + gm + (m.fogOn ? m.fog.join('') : ''); if (fk !== this.fk) { this.fk = fk; this.mist(gm); }
    this.po.planta(m, this.luz, m.poeira && !this.semPoeira, gm); this.things(gm); this.prende();
  }
  pintor(id) { let p = this.pintores.get(id); if (!p) { p = new Painter(); if (this.pintores.size > 5) this.pintores.delete(this.pintores.keys().next().value); } else this.pintores.delete(id); this.pintores.set(id, p); return p; }
  // Os outros andares à vista e a rua, no mesmo cenário. Só refaz o que mudou.
  andar(b) {
    const A = this.andares, some = k => { const s = A.get(k); for (const e of s.items.values()) s.drop(e); this.wipe(s.raiz); this.g.andares.remove(s.raiz); A.delete(k); }, quer = new Map((b?.andares || []).map(a => [a.n, a])); for (const k of [...A.keys()]) if (!quer.has(k)) some(k);
    const T = u.luzTeto.value, F = u.luzFaixaB.value; T.set(this.map?.predio || this.cima ? WH + 0.05 : b?.n < 0 ? -b.n * ALTURA - 0.35 : 1e3, b?.n > 0 ? -0.15 : -1e3); if (!b) return F.set(1, 0, 0);
    const y0 = -b.n * ALTURA; if (b.n > 0) F.set(-1e3, Math.min(-0.15, y0 + WH + 0.05), y0); else F.set(y0 - 0.35, 1e3, y0); u.luzAreaB.value.z = b.dx; u.luzAreaB.value.w = b.dy;
    const t = b.luz, pk = [t.id, t.w, t.h, t.ceu, t.fora || '', JSON.stringify(t.walls)].join('|'); if (pk !== this.pkB) { this.pkB = pk; this.luzB.planta(t); }
    this.fixas = t.items.filter(i => i.type === 'obj' && !i.hidden && LUZES[i.k]).map(i => { const L = tinge(LUZES[i.k], i.luz), s = i.s || 1, o = L[4] || 0, f = L[5] ?? (o ? 0.32 : 0), a = -(i.r || 0) * Math.PI / 180; return { id: i.id, L, s, x: i.x + (Math.cos(a) * o + Math.sin(a) * f) * s, y: L[2] * s, z: i.y + (Math.cos(a) * f - Math.sin(a) * o) * s }; });
    for (const [n, a] of quer) {
      const m = a.m, k = [m.id, m.w, m.h, m.grid, b.n < 0, m.terrain.join(''), JSON.stringify([m.walls, m.bg])].join('|'); let s = A.get(n); if (s && s.chave !== k) { some(n); s = null; }
      if (!s) {
        s = Object.create(this); const raiz = new THREE.Group(), g = {}; for (const q of ['base', 'chao', 'piso', 'pisos', 'parede', 'itens']) raiz.add(g[q] = new THREE.Group()); this.g.andares.add(raiz);
        for (const q of ['dirty', 'shade']) Object.defineProperty(s, q, { get: () => this[q], set: v => { this[q] = v; } });
        Object.assign(s, { raiz, g, chave: k, nivel: n, modo: 'altas', map: m, items: new Map(), tiles: new Map(), lava: [], pisos: [], pisoK: null, nCorpos: -1, bk: 'baixo' + k.length, painter: this.pintor(m.id) }); A.set(n, s);
        if (n === 0 && b.n > 0) s.base(); s.painter.sync(m); s.ground(); s.tiling(); s.building(false); if (b.n < 0) s.barranco(y0);
      }
      s.map = m; s.raiz.position.set(a.dx - b.dx, (n - b.n) * ALTURA, a.dy - b.dy); s.things(this.gm); s.prende();
    }
  }
  // Paredes de terra em volta do buraco do subsolo e na beira do mapa.
  barranco(alto) {
    const m = this.map; { const f = new THREE.Mesh(new THREE.PlaneGeometry(m.w, m.h).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#33251b', emissive: '#1e150f' })); f.position.set(m.w / 2, -alto - 0.09, m.h / 2); f.userData.own = true; f.receiveShadow = true; this.g.piso.add(f); }
    const P = [], c = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && m.terrain[y * m.w + x] !== ' ', q = (ax, az, bx, bz) => P.push(ax, -0.03, az, ax, -alto - 0.7, az, bx, -alto - 0.7, bz, ax, -0.03, az, bx, -alto - 0.7, bz, bx, -0.03, bz);
    for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { if (!c(x, y)) continue; if (!c(x, y + 1)) q(x, y + 1, x + 1, y + 1); if (!c(x, y - 1)) q(x + 1, y, x, y); if (!c(x + 1, y)) q(x + 1, y + 1, x + 1, y); if (!c(x - 1, y)) q(x, y, x, y + 1); }
    if (!P.length) return; const G = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.computeVertexNormals(); const o = new THREE.Mesh(G, new THREE.MeshLambertMaterial({ color: '#4a3627', emissive: '#22170f' })); o.userData.own = true; o.receiveShadow = true; this.g.piso.add(o);
  }
  // Grade só onde este andar existe ou pode crescer: em volta, vale a da rua.
  malha(pe) {
    const g = this.g.malha, m = this.map, p = []; this.wipe(g); if (!pe || !m.grid) return; const c = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && pe[y * m.w + x] === '1';
    for (let y = 0; y <= m.h; y++) for (let x = 0; x <= m.w; x++) { if (c(x, y) || c(x, y - 1)) p.push(x, 0, y, x + 1, 0, y); if (c(x, y) || c(x - 1, y)) p.push(x, 0, y, x, 0, y + 1); }
    const vazio = m.terrain.some((t, i) => t === ' ' && pe[i] === '1'); for (const [y, cor, op] of [[0.035, '#05050a', 0.42], ...(vazio ? [[0.03, '#6f6a92', 0.22]] : [])]) { const l = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), new THREE.LineBasicMaterial({ color: cor, transparent: true, opacity: op, depthWrite: false })); l.position.y = y; l.userData.own = true; g.add(l); }
  }
  base() {
    const m = this.map, g = this.g.base; this.wipe(g); const own = o => { o.userData.own = true; g.add(o); return o; }, world = m.kind === 'world';
    const slab = own(new THREE.Mesh(new THREE.BoxGeometry(m.w + 1.2, 0.7, m.h + 1.2), new THREE.MeshLambertMaterial({ color: '#1b1822' }))); slab.position.set(m.w / 2, -0.72, m.h / 2); slab.receiveShadow = true;
    const top = own(new THREE.Mesh(new THREE.PlaneGeometry(m.w, m.h).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: world ? '#1f4a6b' : '#171722' }))); top.position.set(m.w / 2, world ? -0.3 : -0.1, m.h / 2); top.receiveShadow = true;
    if (!world) { const side = own(new THREE.Mesh(new THREE.BoxGeometry(m.w, 0.3, m.h), new THREE.MeshLambertMaterial({ color: '#11111b' }))); side.position.set(m.w / 2, -0.255, m.h / 2); }
    if (m.bg) {
      const gx = new THREE.BufferGeometry(), x0 = Math.max(0, m.bg.x), y0 = Math.max(0, m.bg.y), x1 = Math.min(m.w, m.bg.x + m.bg.w), y1 = Math.min(m.h, m.bg.y + m.bg.h), u = x => (x - m.bg.x) / m.bg.w, v = y => 1 - (y - m.bg.y) / m.bg.h, id = this.bk;
      if (x1 > x0 && y1 > y0) {
        gx.setAttribute('position', new THREE.Float32BufferAttribute([x0, 0, y0, x1, 0, y0, x1, 0, y1, x0, 0, y1], 3)); gx.setAttribute('uv', new THREE.Float32BufferAttribute([u(x0), v(y0), u(x1), v(y0), u(x1), v(y1), u(x0), v(y1)], 2)); gx.setIndex([0, 2, 1, 0, 3, 2]); gx.computeVertexNormals();
        endereco(m.bg.url).then(image).then(im => { if (this.bk !== id) return; const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; const p = own(new THREE.Mesh(gx, new THREE.MeshLambertMaterial({ map: t, emissiveMap: t, emissive: '#fff', emissiveIntensity: 0.35 }))); p.position.y = -0.045; p.receiveShadow = true; this.dirty = true; }).catch(() => this.onfail?.('A imagem de fundo não abriu.'));
      }
    }
    if (m.grid) {
      const p = []; for (let x = 0; x <= m.w; x++) p.push(x, 0, 0, x, 0, m.h); for (let y = 0; y <= m.h; y++) p.push(0, 0, y, m.w, 0, y);
      const l = own(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), new THREE.LineBasicMaterial({ color: world ? '#0b1020' : '#05050a', transparent: true, opacity: world ? 0.16 : 0.42, depthWrite: false }))); l.position.y = 0.035;
      if (!world) { const v = own(new THREE.LineSegments(l.geometry.clone(), new THREE.LineBasicMaterial({ color: '#6f6a92', transparent: true, opacity: 0.32, depthWrite: false }))); v.position.y = -0.09; } // no vazio, linhas claras para desenhar
    }
  }
  ground() {
    const m = this.map, big = m.w * m.h > 12000, n = big ? 1 : 4, T = (x, y) => (x < 0 || y < 0 || x >= m.w || y >= m.h ? null : m.terrain[y * m.w + x]);
    const mundo = m.kind === 'world', dep = (x, y) => { let d = -9; if (mundo) { for (const [a, b] of big ? [[0, 0]] : [[-0.1, -0.1], [0.1, -0.1], [-0.1, 0.1], [0.1, 0.1]]) d = Math.max(d, DEPTH[this.painter.quem(x + a, y + b)] ?? 0); return d; } for (const [a, b] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) { const t = T(Math.floor(x + a), Math.floor(y + b)); if (t != null) d = Math.max(d, DEPTH[t] ?? 0); } return d; };
    for (let cy = 0; cy * CH < m.h; cy++) for (let cx = 0; cx * CH < m.w; cx++) {
      const k = `${cx},${cy}`, old = this.tiles.get(k); if (old && !this.painter.stale.has(k)) continue;
      let any = false; for (let y = cy * CH; y < Math.min(m.h, cy * CH + CH) && !any; y++) for (let x = cx * CH; x < Math.min(m.w, cx * CH + CH); x++) if (T(x, y) !== ' ') { any = true; break; }
      if (!any) { this.painter.stale.delete(k); if (old) { this.g.chao.remove(old); old.geometry.dispose(); old.material.map.dispose(); old.material.emissiveMap?.dispose(); old.material.dispose(); this.tiles.delete(k); } continue; }
      const cv = this.painter.chunk(cx, cy), g = new THREE.PlaneGeometry(CH, CH, CH * n, CH * n).rotateX(-Math.PI / 2).translate(cx * CH + CH / 2, 0, cy * CH + CH / 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, dep(p.getX(i), p.getZ(i)) - 0.03); g.computeVertexNormals();
      if (old) { old.geometry.dispose(); old.geometry = g; const M = old.material; M.map.needsUpdate = true; if (cv.brasa && !M.emissiveMap) { M.emissiveMap = pixelTex(cv.brasa, { wrap: false }); M.emissive.set('#fff'); M.emissiveIntensity = 0.9; M.needsUpdate = true; } else if (M.emissiveMap) { M.emissiveIntensity = cv.brasa ? 0.9 : 0; M.emissiveMap.needsUpdate = true; } continue; }
      const o = { map: pixelTex(cv, { wrap: false }), alphaTest: 0.5 }; if (cv.brasa) Object.assign(o, { emissiveMap: pixelTex(cv.brasa, { wrap: false }), emissive: '#fff', emissiveIntensity: 0.9 });
      const me = new THREE.Mesh(g, new THREE.MeshLambertMaterial(o)); me.receiveShadow = true; me.userData.own = true; this.g.chao.add(me); this.tiles.set(k, me);
    }
  }
  // Pedra e madeira: placas com relevo, manchas suaves e borda grossa onde o piso acaba.
  tiling() {
    const m = this.map, g = this.g.piso; this.wipe(g); this.lava = []; if (m.kind === 'world') return; const T = (x, y) => (x < 0 || y < 0 || x >= m.w || y >= m.h ? ' ' : m.terrain[y * m.w + x]);
    const hot = new Set(); m.terrain.forEach((t, i) => { if (t !== '6') return; const x = i % m.w, y = (i / m.w) | 0, k = `lava${(x / 3) | 0},${(y / 3) | 0}`; if (!hot.has(k)) { hot.add(k); this.lava.push({ id: k, L: ['#ff6a22', 2, 0.6, 5], s: 1, x: x + 0.5, y: 0.5, z: y + 0.5 }); } });
    const spot = (x, y) => { const f = (a, b) => rnd(a, b, 31), u = x / 4, v = y / 4, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return 0.7 + 0.42 * ((f(i, j) * (1 - a) + f(i + 1, j) * a) * (1 - b) + (f(i, j + 1) * (1 - a) + f(i + 1, j + 1) * a) * b); };
    for (const [id, mat] of [['1', 'piso'], ['2', 'assoalho']]) {
      const M = this.mo.mats[mat], U = M.userData.w, H = M.userData.h, P = [], N = [], C = [], W = [], I = []; const quad = (v, n, uv, c) => { const b = P.length / 3; v.forEach((q, k) => { P.push(...q); N.push(...n); W.push(uv[k][0] / U, -uv[k][1] / H); const l = c ?? spot(q[0], q[2]); C.push(l, l, l); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
      m.terrain.forEach((t, i) => {
        if (t !== id) return; const x = i % m.w, y = (i / m.w) | 0, e = [[x, y + 1], [x + 1, y + 1], [x + 1, y], [x, y]], low = q => q === ' ' || q === '5' || q === '6', d = -0.12;
        quad(e.map(q => [q[0], 0, q[1]]), [0, 1, 0], e); const side = (a, b, n) => quad([[a[0], d, a[1]], [b[0], d, b[1]], [b[0], 0, b[1]], [a[0], 0, a[1]]], n, [[0, 0.12], [1, 0.12], [1, 0], [0, 0]], 0.6);
        if (low(T(x, y + 1))) side(e[0], e[1], [0, 0, 1]); if (low(T(x + 1, y))) side(e[1], e[2], [1, 0, 0]); if (low(T(x, y - 1))) side(e[2], e[3], [0, 0, -1]); if (low(T(x - 1, y))) side(e[3], e[0], [-1, 0, 0]);
      });
      if (!I.length) continue; const G = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', P, 3], ['normal', N, 3], ['uv', W, 2], ['color', C, 3]]) G.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); G.setIndex(I);
      const me = new THREE.Mesh(G, M); me.receiveShadow = true; me.userData.geoOnly = true; g.add(me);
    }
  }
  growth() {
    const m = this.map, g = this.g.mato, by = {}; this.wipe(g); if (m.kind !== 'world') return; const count = {}; for (const t of m.terrain) count[t] = (count[t] || 0) + 1; const trees = count.d > 2500 ? 1 : 2;
    const put = (k, x, y, s, sy = s) => this.painter.quem(x, y) === m.terrain[Math.floor(y) * m.w + Math.floor(x)] && (by[k] ??= []).push(this.mx(x, -0.02, y, rnd(x * 97 | 0, y * 89 | 0, 5) * 6.28, s, sy));
    m.terrain.forEach((t, i) => {
      if (!'defghj'.includes(t)) return; const x = i % m.w, y = (i / m.w) | 0, a = rnd(x, y, 2), b = rnd(x, y, 3), c = rnd(x, y, 4);
      if (t === 'd') for (let k = 0; k < trees; k++) { const u = rnd(x, y, 10 + k), v = rnd(x, y, 20 + k); put(u > 0.45 ? 'n_pinho' : 'n_carvalho', x + (k + u) / trees, y + v, 0.8 + 0.4 * v); }
      else if (t === 'f') { if (c < 0.8) put('n_monte' + (a * 3 | 0), x + 0.3 + a * 0.4, y + 0.3 + b * 0.4, 0.8 + c * 0.35, 0.6 + b * 0.8); }
      else if (t === 'e') { if (c < 0.6) put('n_colina' + (a * 2 | 0), x + 0.5, y + 0.5, 0.75 + b * 0.4); }
      else if (t === 'h') put('n_junco', x + a, y + b, 0.9);
      else if (c < (t === 'j' ? 0.28 : 0.09)) put('n_rocha', x + a, y + b, 0.8 + c * 3);
    });
    for (const k in by) this.inst(g, k, by[k], { vary: true });
  }
  building(gm) {
    const m = this.map, g = this.g.parede, by = {}, em = (k, e) => (by[k] ??= []).push(e), deg = new Map(), up = (WH + 0.1) / WH; this.wipe(g); this.doors = new THREE.Group(); this.fora = this.modo === 'corte' && !m.predio && m.kind !== 'world' ? foraDasSalas(m) : null;
    const desce = new THREE.Matrix4().makeScale(1, BAIXO, 1), cai = {}, tampa = {}, poe = (k, M, c) => { if (!c) return em(k, M); (tampa[k] ??= []).push(M); (cai[k] ??= []).push(desce.clone().multiply(M)); };
    const peso = t => (t === 10 ? 1 : t === 9 ? 2 : t === 7 ? 3 : 4), touch = (x, y, d, t, c) => { const k = x + ',' + y, e = deg.get(k) || [0, 0, 10, true]; e[d]++; e[3] &&= c; if (peso(t) > peso(e[2])) e[2] = t; deg.set(k, e); };
    const hitG = this.hitG ??= new THREE.BoxGeometry(1, WH, 0.34).translate(0, WH / 2, 0), none = this.none ??= new THREE.MeshBasicMaterial({ visible: true });
    for (const key in m.walls) {
      const [d, a, b] = key.split(','), x = +a, y = +b, h = d === 'h', v = m.walls[key], px = h ? x + 0.5 : x, pz = h ? y : y + 0.5, ry = h ? 0 : Math.PI / 2;
      const t = PAREDES[v] ? v : vizinha(m, key), c = this.cortada(key); touch(x, y, h ? 0 : 1, t, c); touch(h ? x + 1 : x, h ? y : y + 1, h ? 0 : 1, t, c);
      const B = this.mx(px, 0, pz, ry); for (const [n, M] of partes(v, t, h ? x % 4 : 3 - y % 4)) poe(n, B.clone().multiply(M), c);
      if ((VIRA[v] || TRANCA[v]) && (gm || v !== 4)) { const p = new THREE.Mesh(hitG, none); p.position.set(px, 0, pz); p.rotation.y = ry; p.scale.y = c ? BAIXO : 1; p.visible = false; p.userData.door = key; p.updateMatrixWorld(); this.doors.add(p); if (gm && TRANCA[v]) { const l = this.label('', 'segredo tranca'); l.element.innerHTML = icon('tranca'); l.element.title = 'Trancada'; l.position.set(px, (WH + 0.1) * (c ? BAIXO : 1), pz); g.add(l); } if (v === 4) { const l = this.label('Secreta', 'segredo'); l.position.set(px, (WH + 0.1) * (c ? BAIXO : 1), pz); g.add(l); } }
    }
    for (const [k, [h, v, t, c]] of deg) if (!(h === 2 && !v) && !(v === 2 && !h)) { const [x, y] = k.split(','); poe('poste' + t, this.mx(+x, -0.1, +y, 0, 1, up), c); }
    for (const k in by) this.inst(g, k, by[k]); for (const k in cai) { this.inst(g, k, cai[k], { seca: true }); this.inst(g, k, tampa[k], { sombra: true }); } g.add(this.doors);
  }
  mist(gm) {
    const pe = this.baixo?.pe, m = this.map, g = this.g.nevoa, f = this.fogCv, k = m.w * m.h > 12000 ? 6 : 12; this.wipe(g); if (!m.fogOn) return; f.width = m.w * k; f.height = m.h * k; const c = f.getContext('2d'); c.fillStyle = '#fff';
    for (let y = 0; y < m.h; y++) for (let x = 0, s = -1; x <= m.w; x++) { const hid = x < m.w && m.fog[y * m.w + x] !== '1' && (!pe || pe[y * m.w + x] === '1'); if (hid && s < 0) s = x; if (!hid && s >= 0) { c.fillRect(s * k, y * k, (x - s) * k, k); s = -1; } }
    // Para o mestre, o coberto fica listrado e contornado: uma mancha escura sumiria num mapa escuro.
    this.marca = null; if (gm) {
      const W = f.width, H = f.height, id = x => m.fog[x] !== '1' && (!pe || pe[x] === '1'); c.globalCompositeOperation = 'source-in'; const l = document.createElement('canvas'), n = l.width = l.height = k; const z = l.getContext('2d'); z.fillStyle = 'rgba(38,44,92,.62)'; z.fillRect(0, 0, n, n); z.strokeStyle = 'rgba(150,164,255,.34)'; z.lineWidth = n / 7; for (const o of [-n, 0, n]) { z.beginPath(); z.moveTo(o - 1, n + 1); z.lineTo(o + n + 1, -1); z.stroke(); } c.fillStyle = c.createPattern(l, 'repeat'); c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#c3ccff'; const b = Math.max(1, k / 6); for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const i = y * m.w + x; if (!id(i)) continue; if (x && !id(i - 1)) c.fillRect(x * k, y * k, b, k); if (x < m.w - 1 && !id(i + 1)) c.fillRect((x + 1) * k - b, y * k, b, k); if (y && !id(i - m.w)) c.fillRect(x * k, y * k, k, b); if (y < m.h - 1 && !id(i + m.w)) c.fillRect(x * k, (y + 1) * k - b, k, b); }
    }
    const t = new THREE.CanvasTexture(f); t.colorSpace = gm ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
    for (const [y, a, col] of gm ? [[0.05, 1, '#ffffff']] : [[0.05, 1, '#090912'], [0.22, 0.4, '#151628'], [0.42, 0.22, '#262845']]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(m.w, m.h).rotateX(-Math.PI / 2), this.flat({ map: t, color: col, opacity: a, fog: false, depthTest: !gm })); if (gm) this.marca = p.material; p.position.set(m.w / 2, y, m.h / 2); p.userData.own = true; p.renderOrder = 2 + y; g.add(p);
    }
  }

  // ---------- itens ----------
  label(text, cls = '') { const e = document.createElement('div'); e.className = 'lbl ' + cls; e.textContent = text; const o = new CSS2DObject(e); o.center.set(0.5, 1); return o; }
  // Altura do chão debaixo de um item: pisos elevados e degraus.
  chaoEm(i, x, y) { return !this.pisos?.length || (i.type !== 'token' && i.type !== 'obj') || soPiso(i.k) || NA_PAREDE.has(i.k) ? 0 : alturaEm(this.pisos, x, y); }
  things(gm) {
    const seen = new Set(), pisos = pisosDe(this.map), pk = JSON.stringify(pisos.map(i => [i.k, i.x, i.y, i.s, i.r])), sobe = pk !== this.pisoK; this.pisos = pisos; this.pisoK = pk;
    // Os pisos elevados são desenhados todos de uma vez: um salão inteiro deles custa quase nada.
    if (sobe) { this.wipe(this.g.pisos); for (const k of PISO_ALTO) { const l = pisos.filter(i => i.k === k); if (l.length) this.inst(this.g.pisos, k, l.map(i => this.mx(i.x, 0, i.y, -i.r * Math.PI / 180, i.s, 1, i.s))); } this.dirty = this.shade = true; }
    for (const i of this.map.items) {
      seen.add(i.id); const old = this.items.get(i.id); if (old?.src === i) continue;
      const mov = i.type === 'token' || i.type === 'obj', key = JSON.stringify(mov ? { ...i, x: 0, y: 0, r: i.type === 'token' ? 0 : i.r, note: '', fx: 0 } : i) + this.map.scale + this.map.unit;
      if (old && old.key === key) { old.src = i; if (mov) this.goTo(old, i); this.efeitos(old, i); continue; }
      if (old) this.drop(old); const e = this.build(i); Object.assign(e, { src: i, key, pos: { x: i.x, y: i.y } });
      if (old && i.type === 'token') { e.node.position.copy(old.node.position); e.node.rotation.copy(old.node.rotation); this.goTo(e, i); } this.g.itens.add(e.node); this.items.set(i.id, e);
    }
    for (const [id, e] of this.items) if (!seen.has(id)) { this.drop(e); this.items.delete(id); } else if (sobe && (e.src.type === 'obj' || e.char)) e.node.position.y = this.chaoEm(e.src, e.node.position.x, e.node.position.z);
  }
  // Os efeitos ficam por cima do nome. Trocar um efeito não refaz o boneco.
  efeitos(e, i) {
    const l = i.type === 'token' && i.fx || [], k = l.join(); if (k === (e.fxK || '')) return; e.fxK = k; this.dirty = true; if (e.fx) { e.node.remove(e.fx); e.fx.element.remove(); e.fx = null; } if (!l.length) return;
    const o = e.fx = this.label('', 'fxs' + (i.name ? ' com-nome' : '')); for (const f of l) { const c = document.createElement('span'); c.className = 'fx'; c.style.setProperty('--tom', EFEITOS[f][1]); c.innerHTML = icon('fx-' + f); c.append(EFEITOS[f][0]); o.element.append(c); } o.position.y = alto(i); e.node.add(o);
  }
  drop(e) { e.char?.dispose(); this.g.itens.remove(e.node); e.node.traverse(o => { if (o.userData.own) { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); } if (o.isCSS2DObject) o.element.remove(); }); }
  // Prévia da altura, sem refazer o boneco. O que está gravado continua o mesmo.
  estica(id, alt) { const e = this.items.get(id); if (!e?.char) return; const i = e.src, k = alt / altura(i); e.char.node.scale.setScalar(i.s * k); for (const l of [e.nome, e.fx]) if (l) l.position.y = alto(i) * k; this.dirty = true; }
  redo(id) { for (const s of [this, ...this.andares.values()]) { for (const e of s.items.values()) if (e.src?.look?.mod === id) e.src = e.key = null; if (s.map) s.things(); } this.gk = 'refazer'; this.dirty = true; } // o modelo 3D terminou de baixar
  goTo(e, i) { e.pos = { x: i.x, y: i.y }; e.face = i.r || 0; if (i.type !== 'token' || this.still) { e.node.position.set(i.x, this.chaoEm(i, i.x, i.y), i.y); } }
  hit(node, id, w, h) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w).translate(0, h / 2, 0), this.none ??= new THREE.MeshBasicMaterial()); b.visible = false; b.userData = { id, own: false }; node.add(b); node.userData.hit = b; }
  // Área de clique de um objeto: a caixa do modelo, com folga para os pequenos.
  pega(node, b, i) {
    const c = CAIXAS[i.k] ??= (() => { const c = new THREE.Box3(); for (const { geo } of piece(i.k)) { if (!geo.boundingBox) geo.computeBoundingBox(); c.union(geo.boundingBox); } if (i.k === 'estatua') c.max.y = 1.3; const q = c.getSize(V()), p = c.getCenter(V()); q.set(Math.max(0.3, q.x), Math.max(0.12, q.y), Math.max(0.3, q.z)); return new THREE.BoxGeometry(q.x, q.y, q.z).translate(p.x, Math.max(p.y, q.y / 2), p.z); })();
    const h = new THREE.Mesh(c, this.none ??= new THREE.MeshBasicMaterial()); h.visible = false; h.userData = { id: i.id, own: false }; b.add(h); node.userData.hit = h;
  }
  build(i) {
    const node = new THREE.Group(), e = { node }, M = this.mo;
    if (i.type === 'obj') {
      node.position.set(i.x, this.chaoEm(i, i.x, i.y), i.y); const b = new THREE.Group(); b.scale.set(i.s, soPiso(i.k) ? 1 : i.s, i.s); b.rotation.y = -i.r * Math.PI / 180; node.add(b); if (!PISO_ALTO.has(i.k) || i.hidden) this.model(b, i.k, i.hidden, i.luz); e.luz = tinge(LUZES[i.k], i.luz); if (!i.hidden) e.vol = volumes(i.k); this.pega(node, b, i);
      if (i.itens?.length) { const l = this.label(i.itens.length === 1 ? '1 item' : `${i.itens.length} itens`, 'segredo'); l.position.set(0, i.s * 0.75, 0); node.add(l); }
      if (i.label) { const l = this.label(i.label, this.map.kind === 'world' ? 'lugar' : ''); l.center.set(0.5, 0); l.position.set(0, 0.05, i.s * 0.5); node.add(l); }
    } else if (i.type === 'token') {
      node.position.set(i.x, this.chaoEm(i, i.x, i.y), i.y); node.rotation.y = (i.r || 0) * Math.PI / 180; e.face = i.r || 0;
      const base = new THREE.Mesh(this.discG ??= new THREE.CylinderGeometry(0.42, 0.46, 0.07, 32), new THREE.MeshLambertMaterial({ color: i.color, emissive: i.color, emissiveIntensity: 0.25, transparent: !!i.hidden, opacity: i.hidden ? 0.5 : 1 })); base.position.y = 0.055; base.receiveShadow = true; base.scale.set(i.s, 1, i.s); node.add(base);
      if (i.pc) { const r = new THREE.Mesh(this.ringG ??= new THREE.TorusGeometry(0.43, 0.022, 8, 40).rotateX(Math.PI / 2), this.white ??= new THREE.MeshBasicMaterial({ color: '#e9e6f2' })); r.position.y = 0.09; r.scale.set(i.s, 1, i.s); node.add(r); }
      e.char = M.kit.make(i.look || PRESETS[i.pc ? 'cavaleiro' : 'osso_lacaio'][1], { ghost: i.hidden, pose: i.pose }); e.char.node.position.y = 0.09; e.char.node.scale.setScalar(i.s); if (!i.hidden) e.vol = CORPO[porte(i.pose)]; node.add(e.char.node);
      this.hit(node, i.id, i.s * 0.85, i.s * (DEITA.test(i.pose) ? 0.45 : 1.15 * altura(i))); if (i.name) { const l = this.label(i.name, i.pc ? 'nome' : 'nome inimigo'); l.element.style.setProperty('--tom', i.color); e.tag = l.element; e.nome = l; l.position.y = alto(i); node.add(l); } this.efeitos(e, i);
      if ('sobe' in e.char) e.char.sobe = y => { for (const l of [e.nome, e.fx]) if (l) l.position.y = y * i.s; }; // figura 2D: o topo muda com a câmera
    } else if (i.type === 'text') { const t = this.ink(i.text, i.s); t.position.set(i.x, 0.07, i.y); if (i.hidden) t.material.opacity = 0.45; node.add(t); this.hit(node, i.id, 0.1, 0.05); node.userData.hit.position.set(i.x, 0, i.y); node.userData.hit.scale.set(t.userData.w * 10, 1, i.s * 10); }
    else if (i.type === 'path') this.road(node, i); else if (i.type === 'area') { this.spell(node, i); this.hit(node, i.id, 0.5, 0.35); node.userData.hit.position.set(i.x, 0, i.y); }
    return e;
  }
  // Miniatura de um tipo de parede, porta ou janela.
  amostra(b, v, cor) { const add = (n, M) => { for (const { geo, mat } of piece(n)) { const o = new THREE.Mesh(geo, cor && mat.startsWith('chama') ? fogo(mat, cor) : this.mo.mats[mat]); o.applyMatrix4(M); b.add(o); } }; if (v === 'tocha') { add('muro1_0', em3(0, -0.1, 0, ALTO)); add('tocha_parede', em3(0).setPosition(0, 0, 0.14)); return; }
    for (const [n, M] of partes(v, PAREDES[v] ? v : 1)) add(n, M); if (v === 4) add('segredo', em3(0));
    if (JANELAS[v] || v === 15 || v === 19) { const ceu = new THREE.Mesh(this.ceuG ??= new THREE.PlaneGeometry(0.72, 1), this.ceuM ??= new THREE.MeshBasicMaterial({ color: '#86a9e6' })); ceu.position.set(0, v === 19 || v === 15 ? 0.52 : 0.66, -0.09); ceu.scale.y = v === 19 || v === 15 ? 1 : 0.86; b.add(ceu); } }
  model(b, k, ghost, cor) {
    const A = this.mo.mats;
    for (const { geo, mat } of piece(k)) { const M = cor && BRILHA.has(mat) ? fogo(mat, cor) : A[mat], m = new THREE.Mesh(geo, ghost ? A.fantasma(M) : M); m.castShadow = !ghost && !M.isMeshBasicMaterial; m.receiveShadow = true; b.add(m); }
    const L = LUZES[k]; if (L && !ghost && this.map?.kind !== 'world') { const hc = cor || (FRIAS.has(k) ? L[0] : '#ff9a45'), H = this.halos ??= {}, f = new THREE.Sprite(H[hc] ??= new THREE.SpriteMaterial({ map: this.glow ??= this.glowTex(), color: hc, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: cor ? 0.45 : 0.35 })); f.position.set(L[4] || 0, L[2] * (L[5] ? 0.97 : 0.85), L[5] ? 0.14 : 0); f.scale.setScalar(L[3] * 0.24); b.add(f); }
    if (k === 'estatua') { const c = this.mo.kit.make({ ...PRESETS.cavaleiro[1], dir: 'espadao', esq: '' }, { stone: true, ghost, pose: 'pe' }); c.node.position.y = 0.33; b.add(c.node); }
  }
  glowTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.75)'); r.addColorStop(0.3, 'rgba(255,255,255,.22)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
  ink(text, s) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), font = '600 72px "Bahnschrift","DIN Alternate","Roboto Condensed",system-ui,sans-serif'; g.font = font; c.width = Math.min(4096, g.measureText(text).width + 40); c.height = 104; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = 'rgba(10,24,34,.8)'; g.strokeText(text, c.width / 2, 54); g.fillStyle = '#fff'; g.fillText(text, c.width / 2, 54);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const w = c.width / 72 * s, m = new THREE.Mesh(new THREE.PlaneGeometry(w, 104 / 72 * s).rotateX(-Math.PI / 2), this.flat({ map: t })); m.userData = { own: true, w }; m.renderOrder = 6; return m;
  }
  ribbon(pts, w, y, color, o = {}) {
    const p = [], ix = []; pts.forEach((a, i) => { const q = pts[Math.max(0, i - 1)], r = pts[Math.min(pts.length - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2; p.push(a[0] + nx, y, a[1] + ny, a[0] - nx, y, a[1] - ny); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, this.flat({ color, ...o })); m.userData.own = true; m.renderOrder = 1; return m;
  }
  road(node, i) {
    const c = new THREE.CatmullRomCurve3(i.pts.map(p => V(p[0], 0, p[1]))), n = Math.min(900, i.pts.length * 6), L = c.getPoints(n).map(p => [p.x, p.z]), a = i.hidden ? 0.45 : 1, add = (w, y, col) => node.add(this.ribbon(L, w, y, col, { opacity: a }));
    if (i.k === 'rio') { add(i.w * 1.3, 0.012, '#173a52'); add(i.w, 0.018, '#3f86ab'); } else if (i.k === 'estrada') { add(i.w * 1.15, 0.012, '#4a3626'); add(i.w * 0.8, 0.018, '#a08058'); }
    else { const on = i.k === 'trilha' ? 0.35 : 0.6; let run = [], len = 0; for (let k = 0; k < L.length; k++) { if (k) len += Math.hypot(L[k][0] - L[k - 1][0], L[k][1] - L[k - 1][1]); if (len % (on * 1.8) < on) run.push(L[k]); else { if (run.length > 1) node.add(this.ribbon(run, i.w * 0.45, 0.02, i.k === 'trilha' ? '#5b412c' : '#c0392b', { opacity: a })); run = []; } } if (run.length > 1) node.add(this.ribbon(run, i.w * 0.45, 0.02, i.k === 'trilha' ? '#5b412c' : '#c0392b', { opacity: a })); }
  }
  spell(node, i) {
    const s = areaShape(this.map, i), a = i.hidden ? 0.5 : 1, p = []; for (const [x, y] of s.cells) { const e = 0.03, q = [x + e, y + e, x + 1 - e, y + 1 - e]; p.push(q[0], 0, q[1], q[0], 0, q[3], q[2], 0, q[1], q[2], 0, q[1], q[0], 0, q[3], q[2], 0, q[3]); }
    const f = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), this.flat({ color: i.color, opacity: 0.42 * a })); f.position.y = 0.06; f.renderOrder = 4; f.userData.own = true; node.add(f);
    const loop = s.poly ? [...s.poly, s.poly[0]] : Array.from({ length: 65 }, (_, k) => [i.x + Math.cos(k / 32 * Math.PI) * s.len, i.y + Math.sin(k / 32 * Math.PI) * s.len]), w = [], col = [], c = new THREE.Color(i.color);
    for (let k = 1; k < loop.length; k++) { const [x0, y0] = loop[k - 1], [x1, y1] = loop[k]; w.push(x0, 0, y0, x1, 0, y1, x0, 0.75, y0, x0, 0.75, y0, x1, 0, y1, x1, 0.75, y1); for (const t of [0.85, 0.85, 0, 0, 0.85, 0]) col.push(c.r, c.g, c.b, t * a); }
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(w, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); const wall = new THREE.Mesh(g, this.flat({ vertexColors: true })); wall.userData.own = true; wall.position.y = 0.05; wall.renderOrder = 5; node.add(wall);
    const an = Math.atan2(i.ty - i.y, i.tx - i.x), l = this.label(fmt(this.map, s.len) + (i.who && i.owner !== 'gm' ? ` · ${i.who}` : ''), 'medida'), q = s.poly && i.shape === 'cubo' ? [(s.poly[0][0] + s.poly[2][0]) / 2, (s.poly[0][1] + s.poly[2][1]) / 2] : i.shape === 'circulo' ? [i.x, i.y] : [i.x + Math.cos(an) * s.len * 0.62, i.y + Math.sin(an) * s.len * 0.62]; l.position.set(q[0], 0.2, q[1]); node.add(l);
  }

  // ---------- efeitos passageiros: régua, prévias, seleção ----------
  effects(list) {
    const tag_ = this.items.get(list.find(e => e.sel)?.sel)?.tag; if (tag_ !== this.tagSel) { this.tagSel?.classList.remove('sel'); tag_?.classList.add('sel'); this.tagSel = tag_; }
    const g = this.g.fx; this.wipe(g); const quad = (x, y, w, h, c, a) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), this.flat({ color: c, opacity: a, depthTest: !(this.baixo?.n < 0) })); m.position.set(x + w / 2, 0.075, y + h / 2); m.userData.own = true; m.renderOrder = 7; g.add(m); }, line = (p, c = '#b8e56c', w = 0.08) => { const m = this.ribbon(p, w, 0.085, c, { depthTest: false }); m.renderOrder = 8; g.add(m); };
    const circle = (x, y, r) => Array.from({ length: 49 }, (_, k) => [x + Math.cos(k / 24 * Math.PI) * r, y + Math.sin(k / 24 * Math.PI) * r]), rect = (x, y, w, h) => { for (const p of [[[x, y], [x + w, y]], [[x + w, y], [x + w, y + h]], [[x + w, y + h], [x, y + h]], [[x, y + h], [x, y]]]) line(p); }, tag = (s, x, y, h = 0.3) => { const l = this.label(s, 'medida'); l.position.set(x, h, y); g.add(l); };
    let ghost = null;
    for (const e of list) {
      if (e.casa) { const { borda, nome, forte, cheio, x, y } = e.casa; for (const p of borda) line(p, '#b8e56c', forte ? 0.13 : 0.07); if (cheio) for (const [a, b, w, d] of cheio) quad(a, b, w, d, '#b8e56c', 0.3); if (nome) tag(nome, x, y, 1.6); }
      if (e.laco) line([...e.laco, e.laco[0]], '#ddf5b2', 0.14);
      if (e.box) { const [x, y, w, h] = e.box; quad(x, y, w, h, '#b8e56c', 0.3); rect(x, y, w, h); if (e.size) tag(`${w} × ${h}`, x + w / 2, y + h / 2); }
      if (e.circle) line(circle(...e.circle)); if (e.edge) { const [d, x, y] = e.edge.split(','); line(d === 'h' ? [[+x, +y], [+x + 1, +y]] : [[+x, +y], [+x, +y + 1]], '#b8e56c', 0.2); }
      if (e.muros) for (const key of e.muros) {
        const [d, a, c] = key.split(','), h = d === 'h', x = +a + (h ? 0.5 : 0), y = +c + (h ? 0 : 0.5), H = (this.map.walls[key] === 10 && !e.novo ? 0.75 : WH + 0.12) * (this.cortada(key) ? BAIXO : 1), G = new THREE.BoxGeometry(h ? 1.02 : 0.36, H, h ? 0.36 : 1.02).translate(x, H / 2, y), m = new THREE.Mesh(G, this.flat({ color: '#b8e56c', opacity: e.novo ? 0.3 : 0.1, depthTest: false }));
        m.userData.own = true; m.renderOrder = 8; g.add(m); const l = new THREE.LineSegments(new THREE.EdgesGeometry(G), new THREE.LineBasicMaterial({ color: '#ddf5b2', depthTest: false, transparent: true })); l.userData.own = true; l.renderOrder = 9; g.add(l);
      }
      if (e.rule) { const [a, b, c, who] = e.rule; if (Math.hypot(a.x - b.x, a.y - b.y) > 0.01) line([[a.x, a.y], [b.x, b.y]], c, 0.1); line(circle(a.x, a.y, 0.12), c); line(circle(b.x, b.y, 0.3), c); tag(fmt(this.map, distCells(this.map, a, b)) + (who ? ` · ${who}` : ''), b.x, b.y, 1.5); }
      if (e.area) { const n = new THREE.Group(); this.spell(n, e.area); g.add(n); } if (e.path) { const n = new THREE.Group(); this.road(n, e.path); g.add(n); }
      if (e.ping) { const t = (performance.now() % 900) / 900; line(circle(e.ping.x, e.ping.y, 0.2 + t * Math.max(0.9, 40 / this.z)), e.ping.color, 0.12); tag(e.ping.name, e.ping.x, e.ping.y, 0.5); }
      if (e.sel) { const n = this.items.get(e.sel); if (n && n.src.type !== 'path') { const p = n.src.type === 'token' || n.src.type === 'obj' ? n.node.position : { x: n.src.x, z: n.src.y }; line(circle(p.x, p.z, n.src.type === 'area' ? 0.3 : (n.src.s || 1) * 0.58), '#b8e56c', 0.09); } else if (n) line(n.src.pts, '#b8e56c', 0.12); }
      if (e.ghost) ghost = e.ghost;
    }
    const gk = ghost && JSON.stringify({ ...ghost, x: 0, y: 0 }); if (gk !== this.gk) { this.gk = gk; if (this.gh) { this.gh.char?.dispose(); this.s.remove(this.gh.node); this.gh.node.traverse(o => o.isCSS2DObject && o.element.remove()); this.gh = null; } if (ghost) { this.gh = this.build({ ...ghost, id: 'fantasma', hidden: true, label: '', name: '' }); this.s.add(this.gh.node); } }
    if (this.gh) this.gh.node.position.set(ghost.x, this.chaoEm(ghost, ghost.x, ghost.y), ghost.y);
  }
  // Leva cada personagem até o lugar dele.
  passos(dt, drag, animate) {
    let busy = false;
    for (const [id, e] of this.items) {
      if (!e.char) continue; const p = e.node.position, d = drag?.id === id ? drag.to : e.pos, dx = d.x - p.x, dz = d.y - p.z, l = Math.hypot(dx, dz);
      if (drag?.id === id || !animate) { p.x = d.x; p.z = d.y; p.y = this.chaoEm(e.src, p.x, p.z) + (drag?.id === id ? 0.18 : 0); if (l > 0.02 && drag?.id === id) e.node.rotation.y = Math.atan2(dx, dz); }
      else { const alvo = this.chaoEm(e.src, p.x, p.z); if (Math.abs(alvo - p.y) > 0.004) { p.y += (alvo - p.y) * Math.min(1, dt * 11); busy = true; } else p.y = alvo; if (l > 0.02) { const v = Math.max(3.2, l * 1.6) * dt, k = Math.min(1, v / l); p.x += dx * k; p.z += dz * k; e.node.rotation.y = Math.atan2(dx, dz); e.char.play('Walking_A'); e.walk = busy = true; } else if (e.walk) { e.walk = false; e.char.rest(e.src.pose); } }
      if (l <= 0.02 && drag?.id !== id && e.face != null) e.node.rotation.y = e.face * Math.PI / 180; if (animate) e.char.tick(dt);
    }
    return busy;
  }
  // Anda com os personagens e desenha. Devolve true se algo ainda se mexe.
  // Retrato do mapa como está na tela, para o cartão da mesa.
  foto(w = 480, h = 270) {
    if (!this.W || !this.map) return null; const nv = this.g.nevoa.visible; this.g.nevoa.visible = false; this.draw(0, null, [], false); this.g.nevoa.visible = nv; this.dirty = true; const k = this.cv.width / this.W, l = (this.lado || 0) * k, W = this.cv.width - l, H = this.cv.height, e = Math.min(W / w, H / h), c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(this.cv, l + (W - w * e) / 2, (H - h * e) / 2, w * e, h * e, 0, 0, w, h); return c.toDataURL('image/jpeg', 0.74);
  }
  // Ao sair da mesa: solta a placa de vídeo, que só aceita algumas cenas abertas por vez.
  fim() { for (const e of this.items.values()) this.drop(e); this.sync(null, false); this.pos?.dispose(); this.ctl.dispose(); this.r.dispose(); this.r.forceContextLoss(); }
  draw(dt, drag, fx, animate) {
    let busy = false; this.still = !animate; if (this.modo === 'corte' && this.map && this.map.kind !== 'world' && !this.map.predio && this.olha()) { this.building(this.gm); this.prende(); this.shade = true; }
    if (this.passos(dt, drag, animate)) busy = true; for (const q of this.andares.values()) if (q.passos(dt, null, animate)) busy = true;
    const o = drag && this.items.get(drag.id); if (o && !o.char) { const f = drag.from, t = drag.to; o.node.position.set(o.src.type === 'obj' ? t.x : t.pts ? t.pts[0][0] - f.pts[0][0] : t.x - f.x, o.src.type === 'obj' ? this.chaoEm(o.src, t.x, t.y) : 0, o.src.type === 'obj' ? t.y : t.pts ? t.pts[0][1] - f.pts[0][1] : t.y - f.y); this.moved = o; } else if (this.moved && !drag) { const m = this.moved; if (m.src.type === 'obj') m.node.position.set(m.src.x, this.chaoEm(m.src, m.src.x, m.src.y), m.src.y); else m.node.position.set(0, 0, 0); this.moved = null; }
    this.effects(fx); if (this.lamps(dt, animate)) busy = true; const t = this.ctl.target; if (this.po.anda(animate ? dt : 0, this.cm, t, this.r.domElement.height, this.r.getPixelRatio(), this.luz.deFora || this.luz.feitas.size > 0)) this.alive = true; const R = Math.min(46, Math.max(9, this.cm.position.distanceTo(t) * 0.62)), sh = this.sun.shadow.camera; this.sun.target.position.copy(t); this.sun.position.set(t.x - R * 0.75, R * 1.45, t.z - R * 0.35); this.back.target.position.copy(t); this.back.position.set(t.x + 6, 7, t.z + 11); if (sh.right !== R) { sh.left = sh.bottom = -R; sh.right = sh.top = R; sh.near = 0.5; sh.far = R * 4; sh.updateProjectionMatrix(); }
    this.lb.domElement.classList.toggle('longe', this.z < 15); if (this.shade || busy || drag || ++this.n % 6 === 0) { this.r.shadowMap.needsUpdate = true; this.shade = false; } this.pos ? this.pos.render(dt) : this.r.render(this.s, this.cm); this.pace(); this.lb.render(this.s, this.cm); return busy;
  }
}
