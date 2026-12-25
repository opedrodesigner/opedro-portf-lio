// Ar das salas: poeira fina e os feixes de luz que descem das janelas.
// Os grãos vivem na placa de vídeo, numa caixa que acompanha a câmera: o mapa pode ser enorme e o total não muda.
// Cada grão lê o mapa de luz (luz.js) e só aparece onde há luz, com a cor dela.
import * as THREE from 'three';
import { u } from './luz.js';

const N = 6000, LADO = 40, ALTURA = 1.9;
const VS = `uniform sampler2D luzTex, sombraTex, salas; uniform vec4 luzArea; uniform vec2 centro; uniform float tempo, escala, ponto; attribute vec2 jeito; varying vec4 cor;
void main() {
  vec3 p = position * vec3( ${LADO}.0, ${ALTURA}, ${LADO}.0 ); float t = tempo * ( 0.6 + jeito.x * 0.8 ), f = jeito.y * 6.2832;
  p.x += t * 0.035 + sin( t * 0.31 + f ) * 0.3; p.z += sin( t * 0.23 + f * 1.7 ) * 0.35; p.y = mod( p.y + t * 0.03 + sin( t * 0.4 + f ) * 0.05, ${ALTURA} );
  p.xz = mod( p.xz - centro + ${LADO / 2}.0, ${LADO}.0 ) - ${LADO / 2}.0; float borda = 1.0 - smoothstep( ${LADO * 0.36}, ${LADO / 2}.0, length( p.xz ) ); p.xz += centro;
  vec2 q = p.xz * luzArea.xy; vec4 L = texture2D( luzTex, clamp( q, 0.0, 1.0 ) ); vec4 O = texture2D( sombraTex, clamp( q, 0.0, 1.0 ) ); vec3 c = L.rgb * L.rgb * ( 1.0 - O.rgb * step( p.y, O.a * 3.0 ) ); float m = max( c.r, max( c.g, c.b ) );
  float dentro = q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0 ? 0.0 : texture2D( salas, q ).r;
  float a = dentro * borda * smoothstep( 0.004, 0.16, m ) * smoothstep( 0.0, 0.25, p.y ) * ( 1.0 - smoothstep( ${ALTURA * 0.75}, ${ALTURA}, p.y ) ) * ( 0.55 + 0.45 * sin( t * 0.9 + f * 3.0 ) );
  vec4 v = viewMatrix * vec4( p, 1.0 ); gl_Position = projectionMatrix * v; float s = escala * ( 0.02 + jeito.x * 0.018 ) / - v.z; float z = clamp( s, 1.3 * ponto, 2.6 * ponto ); gl_PointSize = z; a *= min( 1.0, s / z ); // fina sempre, de perto ou de longe
  cor = vec4( mix( c / max( m, 0.001 ), vec3( 1.0 ), 0.3 ), a * ( 0.16 + 0.36 * jeito.x * jeito.x ) ); if ( a < 0.01 ) gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 );
}`;
const FS = `varying vec4 cor; void main() { float d = length( gl_PointCoord - 0.5 ); gl_FragColor = vec4( cor.rgb, cor.a * ( 1.0 - smoothstep( 0.3, 0.62, d ) ) );
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export class Poeira {
  constructor() {
    const p = new Float32Array(N * 3).map(() => Math.random()), j = new Float32Array(N * 2).map(() => Math.random()), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('jeito', new THREE.BufferAttribute(j, 2));
    this.un = { luzTex: u.luzTex, sombraTex: u.sombraTex, luzArea: u.luzArea, salas: { value: null }, centro: { value: new THREE.Vector2() }, tempo: { value: 0 }, escala: { value: 1 }, ponto: { value: 1 } };
    const o = this.node = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.un, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); o.frustumCulled = false; o.renderOrder = 1; o.visible = false; // antes da névoa, que cobre por cima
    const f = this.feixes = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); f.frustumCulled = false; f.renderOrder = 1; f.visible = false; this.tudo = new THREE.Group(); this.tudo.add(o, f);
  }
  qualidade(q) { this.fraca = q > 1; this.node.geometry.setDrawRange(0, q ? N / 2 : N); }
  // Casas com poeira: piso dentro de sala e já revelado. O que está na névoa fica sem, para não entregar nada.
  planta(m, luz, liga, gm) {
    const fora = luz.fora;
    const n = m.w * m.h, d = new Uint8Array(n); this.liga = false; if (liga && m.kind !== 'world') for (let i = 0; i < n; i++) if (!fora[i] && m.terrain[i] !== ' ' && (gm || !m.fogOn || m.fog[i] === '1')) { d[i] = 255; this.liga = true; }
    if (!this.liga) return; const v = this.salas; if (this.vaos === luz.vaos && v?.length === n && v.every((x, i) => x === d[i])) return; // nada mudou nas salas
    this.vaos = luz.vaos; this.salas = d; this.temFeixe = false; this.raios(luz, m, d); let t = this.un.salas.value; if (t?.image.width !== m.w || t.image.height !== m.h) { t?.dispose(); t = this.un.salas.value = new THREE.DataTexture(d, m.w, m.h, THREE.RedFormat); t.unpackAlignment = 1; } t.image.data = d; t.needsUpdate = true;
  }
  // Um feixe por janela ou porta aberta: folhas finas, claras na abertura e sumindo até o chão. Para onde houver parede.
  raios(luz, m, d) {
    const P = [], C = [], c = new THREE.Color(), quad = (a, b, e, f, k0, k1) => { for (const [p, k] of [[a, k0], [b, k0], [e, k1], [a, k0], [e, k1], [f, k1]]) { P.push(...p); C.push(c.r * k, c.g * k, c.b * k); } };
    for (const { v, F } of luz.vaos) {
      const X = Math.floor(v.x + v.nx * 0.5), Y = Math.floor(v.y + v.ny * 0.5); if (!d[Y * m.w + X]) continue; c.set(F[0]);
      const porta = v.v < 5 || (v.v > 8 && v.v < 20), topo = porta ? 1 : 1.12, base = porta ? 0.05 : 0.5, dx = v.nx + v.ny * 0.28, dz = v.ny - v.nx * 0.28, cai = 0.45, k = 0.05 * Math.min(1.2, v.k) * Math.min(1.1, F[2] / 7);
      let livre = 0.2; while (livre < topo / cai && luz.livre(v.x + v.nx * 0.02, v.y + v.ny * 0.02, v.x + dx * (livre + 0.1), v.y + dz * (livre + 0.1))) livre += 0.1;
      const at = (s, y, t) => [v.x + v.ny * s + dx * t, Math.max(0.03, y - cai * t), v.y - v.nx * s + dz * t], T = y => Math.min(livre, y / cai), k1 = (t, y) => k * (1 - t / (topo / cai)) * (livre < y / cai ? 0.5 : 0.35);
      for (const y of [topo, (topo + base) / 2, base]) quad(at(-0.33, y, 0.05), at(0.33, y, 0.05), at(0.33, y, T(y)), at(-0.33, y, T(y)), k, k1(T(y), y));
      for (const s of [-0.33, -0.11, 0.11, 0.33]) quad(at(s, base, 0.05), at(s, topo, 0.05), at(s, topo, T(topo)), at(s, base, T(base)), k, k1(T(topo), topo));
    }
    const g = this.feixes.geometry; g.deleteAttribute('position'); g.dispose(); this.temFeixe = P.length > 0; if (P.length) { const n = this.feixes.geometry = new THREE.BufferGeometry(); n.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); n.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); }
  }
  // Devolve se há grãos à mostra, para a mesa continuar desenhando.
  anda(dt, cm, alvo, altura, ponto, iluminado) { const v = this.node.visible = !!this.liga && !this.fraca && iluminado && cm.position.distanceTo(alvo) < 90; this.feixes.visible = !!this.liga && !this.fraca && this.temFeixe; if (v) { this.un.tempo.value += dt; this.un.centro.value.set(alvo.x, alvo.z); this.un.ponto.value = ponto; this.un.escala.value = altura / (2 * Math.tan(cm.fov * Math.PI / 360)); } return v; }
}
