// O estudo de estilo de 22/12: a cena em que o visual da Dobra foi aprovado. Código original, adaptado para rodar dentro do case.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import * as P from './pintura.js';
import { criar } from './boneco.js';
import { FICHAS } from './fichas.js';
export function abre(host, { calma = false, mexeu } = {}) {
const R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); R.setPixelRatio(Math.min(matchMedia('(pointer: coarse)').matches ? 1.5 : 2, devicePixelRatio)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.25; host.append(R.domElement);
const S = new THREE.Scene(); S.background = new THREE.Color('#07070d'); S.fog = new THREE.FogExp2('#0b0b18', 0.022);
const C = new THREE.PerspectiveCamera(28, 1, 0.1, 100); C.position.set(11.5, 10.5, 14.5); const O = new OrbitControls(C, R.domElement); O.target.set(0, 0.9, 0); O.maxPolarAngle = 1.35; O.minDistance = 4; O.maxDistance = 30; O.enableDamping = true; O.enableZoom = O.enablePan = false; O.autoRotate = !calma; O.autoRotateSpeed = -.55; R.domElement.style.touchAction = 'pan-y';
const M = { brick: P.brick(), flag: P.flag(), wood: P.wood(), woodV: P.wood(true), iron: P.plain(['#14141c', '#23242f', '#363947', '#50556a'], { rough: 0.5, metal: 0.4 }), wax: P.plain(['#a8926b', '#cdb98d', '#e9dcb4']), cloth: P.plain(['#260c18', '#40132340'.slice(0, 7), '#5f1c2d']), paper: P.plain(['#8f7e5e', '#b8a57c', '#d8c9a0']), gold: P.plain(['#6a4a1e', '#a87c33', '#dcb558'], { rough: 0.4, metal: 0.5 }) };
function box(w, h, d, m, x, y, z, ry = 0, parent = S) { const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]], ox = P.h2(x * 97, z * 53), oy = 0; for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) u.setXY(f * 4 + i, (u.getX(f * 4 + i) * dims[f][0]) / m.userData.w + Math.round(ox * 24) / 24, (u.getY(f * 4 + i) * dims[f][1]) / m.userData.h + oy); const o = new THREE.Mesh(g, m); o.position.set(x, y + h / 2, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
const fit = (m, w, h) => { m.userData = { w, h }; return m; };
// sala
box(12, 0.5, 9, M.flag, 0, -0.5, 0); box(12.6, 0.35, 9.6, M.brick, 0, -0.85, 0);
const WH = 3.6; box(3.1, WH, 0.5, M.brick, -4.45, 0, -4.75); box(5.4, WH, 0.5, M.brick, 3.3, 0, -4.75); box(3.5, 1.1, 0.5, M.brick, -1.15, 0, -4.75); box(3.5, 0.5, 0.5, M.brick, -1.15, WH - 0.5, -4.75); box(0.5, WH, 9.5, M.brick, -6.25, 0, -0.25);
for (const [x, z] of [[-6.05, -4.55], [-2.95, -4.4], [0.65, -4.4], [6.05, -4.55], [-5.9, 0.2], [-6.05, 4.45]]) { box(0.7, WH + 0.25, 0.7, M.brick, x, 0, z); box(0.9, 0.35, 0.9, M.brick, x, 0, z); box(0.9, 0.25, 0.9, M.brick, x, WH, z); }
// janela com luar
const sky = P.paint(84, 48, (x, y) => { const lead = (x + y) % 12 === 0 || (x - y + 480) % 12 === 0 || x % 28 === 0; if (lead) return ['#08080e', 2]; const n = P.noise(x, y, 14, 84, 3), c = n > 0.62 ? '#9fc4ff' : n > 0.4 ? '#6d93e6' : '#4866b8'; return ['#20304f', 0, c]; }, { glow: 1.15 }); box(3.3, 2, 0.08, fit(sky, 3.3, 2), -1.15, 1.1, -4.72); for (const x of [-2.25, -1.15, -0.05]) box(0.12, 2, 0.2, M.iron, x, 1.1, -4.62); box(3.5, 0.14, 0.75, M.brick, -1.15, 1, -4.6);
// estante, mesa, livros, velas
const cd = (x, y, z, h = 0.22, p = S) => { box(0.12, h, 0.12, M.wax, x, y, z, 0, p); const f = new THREE.Mesh(new THREE.OctahedronGeometry(0.055).scale(1, 2, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc46b').multiplyScalar(2.4) })); f.position.set(x, y + h + 0.1, z); p.add(f); flames.push(f); }, flames = [];
for (const [x, k] of [[2.2, 0], [3.75, 1]]) { const bk = fit(P.books(36, 64), 1.5, 2.6667); box(1.5, 2.6667, 0.36, bk, x, 0.12, -4.27); box(0.08, 2.9, 0.46, M.woodV, x - 0.77, 0, -4.27); box(0.08, 2.9, 0.46, M.woodV, x + 0.77, 0, -4.27); box(1.66, 0.12, 0.5, M.wood, x, 2.8, -4.25); box(1.66, 0.12, 0.5, M.wood, x, 0, -4.25); }
box(0.5, 0.3, 0.32, M.paper, 2, 2.92, -4.25, 0.2); box(0.36, 0.34, 0.36, M.woodV, 3.9, 2.92, -4.25, 0.5);
box(2.2, 0.12, 1.05, M.wood, 3.4, 0.86, -2.1, 0.12); for (const [a, b] of [[-0.95, -0.4], [0.95, -0.4], [-0.95, 0.4], [0.95, 0.4]]) box(0.14, 0.86, 0.14, M.woodV, 3.4 + a + b * 0.12, 0, -2.1 + b - a * 0.12, 0.12); box(0.5, 0.06, 0.36, M.paper, 3.2, 0.98, -1.95, 0.4); box(0.34, 0.1, 0.28, M.cloth, 2.7, 0.98, -2.2, -0.2); box(0.32, 0.09, 0.26, M.paper, 2.71, 1.08, -2.2, 0.1); box(0.3, 0.09, 0.24, M.cloth, 2.7, 1.17, -2.2, -0.35); cd(4.1, 0.98, -2.25, 0.3); cd(4.27, 0.98, -2.05, 0.16); cd(3.95, 0.98, -2.02, 0.1); box(0.65, 0.5, 0.65, M.woodV, 3.1, 0, -0.95, 0.4);
// tapete, baú, caixas, escombros
const rug = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.5).rotateX(-Math.PI / 2), P.rug(96, 60)); rug.position.set(3.2, 0.012, -1.7); rug.rotation.y = 0.12; rug.receiveShadow = true; S.add(rug);
const ch = new THREE.Group(); ch.position.set(-5.2, 0, 2.6); ch.rotation.y = 1.35; S.add(ch); box(1.2, 0.55, 0.7, M.wood, 0, 0, 0, 0, ch); box(1.24, 0.22, 0.74, M.wood, 0, 0.55, 0, 0, ch); box(1.05, 0.1, 0.56, M.wood, 0, 0.77, 0, 0, ch); for (const x of [-0.45, 0.45]) box(0.1, 0.8, 0.78, M.iron, x, 0, 0, 0, ch); box(0.2, 0.22, 0.06, M.gold, 0, 0.45, 0.39, 0, ch);
box(0.9, 0.9, 0.9, M.wood, 5.1, 0, 2.9, 0.2); box(0.7, 0.7, 0.7, M.woodV, 4.2, 0, 3.4, -0.3); box(0.6, 0.6, 0.6, M.wood, 5.05, 0.9, 2.95, 0.6); for (let i = 0; i < 16; i++) { const k = P.h2(i, 1), s = 0.16 + P.h2(i, 2) * 0.34; box(s * 1.5, s, s, M.brick, -5.7 + k * 1.7, i > 11 ? 0.25 : 0, -3.9 + P.h2(i, 3) * 1.7, k * 6); }
for (const z of [-2.2, 2.1]) { box(0.05, 2, 0.95, M.cloth, -5.95, 1.1, z); box(0.09, 0.08, 1.15, M.gold, -5.93, 3.08, z); box(0.06, 0.4, 0.4, M.gold, -5.93, 1.95, z).rotation.x = 0.785; }
// círculo ritual
const sg = P.sigil(), RX = -1.7, RZ = 0.7, ring = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 5.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sg, transparent: true, color: new THREE.Color('#b13dff').multiplyScalar(2.1), depthWrite: false, blending: THREE.AdditiveBlending })); ring.position.set(RX, 0.02, RZ); S.add(ring); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.2832 - 1.57; cd(RX + Math.cos(a) * 2.45, 0, RZ + Math.sin(a) * 2.45, 0.1 + P.h2(k, 8) * 0.18); }
// luzes
const lit = (c, i, x, y, z, d, sh) => { const l = new THREE.PointLight(c, i, d, 1.7); l.position.set(x, y, z); if (sh) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.004; l.shadow.normalBias = 0.03; } l.userData.i = i; S.add(l); return l; };
S.add(new THREE.HemisphereLight('#5c6ba8', '#3a2a44', 1.7)); const moon = new THREE.SpotLight('#86a8ff', 210, 24, 0.42, 0.7, 1.5); moon.position.set(-2.4, 7.2, -10.5); moon.target.position.set(-0.6, 0, 1); S.add(moon, moon.target); const fill = new THREE.DirectionalLight('#a9a6e0', 1.25); fill.position.set(7, 6, 11); S.add(fill);
const LT = [lit('#ffa04a', 17, 4.05, 1.75, -2.05, 9, true), lit('#ffad5c', 9, 3.35, 0.75, 2.75, 8, true)], RI = lit('#a23cff', 15, RX, 0.7, RZ, 7);
const shaft = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-2.8, 3.1, -4.6, 0.5, 3.1, -4.6, 1.9, 0, 1.4, -2.8, 3.1, -4.6, 1.9, 0, 1.4, -2.4, 0, 1.4, -2.8, 1.2, -4.6, 0.5, 1.2, -4.6, 1.2, 0, -1.2, -2.8, 1.2, -4.6, 1.2, 0, -1.2, -2.6, 0, -1.2], 3)), new THREE.MeshBasicMaterial({ color: '#6f92ff', transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); S.add(shaft);
// personagens
const cast = []; function put(id, x, z, ry, float = 0) { const o = criar(FICHAS[id]); o.position.set(x, float, z); o.rotation.y = ry; S.add(o); cast.push({ o, float, ph: P.h2(x * 10, z * 10) * 9 }); return o; }
put('cacadora', 2.55, 1.75, 0.45); put('cavaleiro', 0.9, 3.1, 0.55); put('vulto', RX, RZ - 0.4, 0.62, 0.15); put('mago', 4.55, -0.6, 0.3); put('anao', 2.35, 3.55, 0.5);
// poeira e brasas
const N = 170, dp = new Float32Array(N * 3); for (let i = 0; i < N; i++) dp.set([P.h2(i, 1) * 11 - 5.5, P.h2(i, 2) * 3.4, P.h2(i, 3) * 8 - 4], i * 3); const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(dp, 3)), new THREE.PointsMaterial({ color: '#b9a3ff', size: 0.035, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })); S.add(dust);
const fx = new EffectComposer(R); fx.addPass(new RenderPass(S, C)); const bl = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.42, 0.55, 0.85); fx.addPass(bl); fx.addPass(new OutputPass());
const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w) return; R.setSize(w, h); fx.setPixelRatio(R.getPixelRatio()); fx.setSize(w, h); C.aspect = w / h; C.fov = w / h < 1 ? 44 : 28; C.updateProjectionMatrix(); }; new ResizeObserver(size).observe(host); size();

  // Uma volta curta pela cena: a câmera vai até o ponto e a pessoa pode seguir girando de lá.
  const PONTOS = { tudo: [[11.5, 10.5, 14.5], [0, .9, 0]], vulto: [[2.2, 2.3, 7.4], [-1.6, 1.25, .3]], janela: [[1.9, 2.6, 6.2], [-1.1, 1.7, -4]], grupo: [[5.4, 2.1, 9.2], [1.9, .75, 2.6]], mesa: [[1.3, 3, 2.4], [3.5, 1.15, -2.6]] };
  const estreita = () => (C.aspect < 1 ? 1.12 : 1);
  let voo = null, viva = false, quadro = 0, antes = 0, T = 0;
  function passo(agora) {
    quadro = viva ? requestAnimationFrame(passo) : 0; const dt = Math.min(.05, (agora - (antes || agora)) / 1000); antes = agora; T += dt; const t = T;
    if (voo) { voo.k = Math.min(1, voo.k + dt / 1.5); const e = voo.k < .5 ? 4 * voo.k ** 3 : 1 - (-2 * voo.k + 2) ** 3 / 2; C.position.lerpVectors(voo.p0, voo.p1, e); O.target.lerpVectors(voo.t0, voo.t1, e); if (voo.k === 1) voo = null; }
    O.update();
    if (!calma) {
      for (const c of cast) { c.o.userData.anima(t + c.ph); if (c.float) c.o.position.y = c.float + Math.sin(t * 1.4) * .06; }
      LT.forEach((l, i) => { l.intensity = l.userData.i * (.93 + .07 * Math.sin(t * 9 + i * 4) * Math.sin(t * 5.3 + i)); }); RI.intensity = RI.userData.i * (.85 + .15 * Math.sin(t * 2)); flames.forEach((f, i) => { f.scale.y = 1 + .2 * Math.sin(t * 11 + i * 2); });
      for (let i = 0; i < N; i++) dp[i * 3 + 1] = (dp[i * 3 + 1] + .0016) % 3.4; dust.geometry.attributes.position.needsUpdate = true;
    }
    fx.render();
  }
  O.addEventListener('start', () => { O.autoRotate = false; voo = null; mexeu?.(); });
  return {
    roda(v) { if (v === viva) return; viva = v; antes = 0; if (v && !quadro) quadro = requestAnimationFrame(passo); },
    vai(n) { const [p, a] = PONTOS[n]; O.autoRotate = n === 'tudo' && !calma; const t1 = new THREE.Vector3(...a), p1 = new THREE.Vector3(...p).sub(t1).multiplyScalar(estreita()).add(t1); if (calma) { C.position.copy(p1); O.target.copy(t1); return; } voo = { k: 0, p0: C.position.clone(), t0: O.target.clone(), p1, t1 }; },
    gira(a) { O.autoRotate = false; voo = null; const v = C.position.clone().sub(O.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), a); C.position.copy(O.target).add(v); },
    zoom(k) { O.autoRotate = false; voo = null; C.position.sub(O.target).multiplyScalar(k).clampLength(4, 30).add(O.target); },
  };
}
