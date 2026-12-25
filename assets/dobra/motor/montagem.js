// Cena da Home que se monta em cinco passos: chão, paredes, objetos, luzes e gente.
import * as S from './shared.js';
import { PRESETS } from './personagem.js';
export function montagem(passo) {
  const W = 14, H = 12, m = S.newMap({ name: 'Taverna', w: W, h: H }); Object.assign(m, { fogOn: false, ceu: passo > 3 ? 'noite' : 'dia', lampada: passo < 4, teto: 'telha', entorno: '4', grid: passo < 3, poeira: false });
  const chao = (x0, y0, x1, y1, t) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) m.terrain[y * W + x] = t; }, hz = (y, x0, x1, v) => { for (let x = x0; x < x1; x++) m.walls[`h,${x},${y}`] = v; }, vt = (x, y0, y1, v) => { for (let y = y0; y < y1; y++) m.walls[`v,${x},${y}`] = v; };
  const poe = (k, x, y, r = 0, s = 1, mais = {}) => S.applyOp(m, { o: 'put', item: { id: `${k}${x}${y}`.replace(/[\W_]/g, ''), type: 'obj', k, x, y, r, s, ...mais } });
  const gente = (look, x, y, r, pose, color) => S.applyOp(m, { o: 'put', item: { id: 'tk' + look, type: 'token', name: '', look: PRESETS[look][1], color, s: 1, x, y, r, pose } });
  chao(0, 0, W, H, '4'); chao(5, 9, 8, 12, '3'); chao(9, 9, 13, 10, '3'); chao(2, 2, 12, 9, '2'); chao(8, 2, 12, 5, '1');
  if (passo < 2) return [m];
  hz(2, 2, 12, 8); hz(9, 2, 12, 6); vt(2, 2, 9, 8); vt(12, 2, 9, 6); vt(8, 2, 5, 6); hz(5, 8, 12, 6); for (const [k, v] of Object.entries({ 'h,6,9': 12, 'h,3,9': 5, 'h,9,9': 5, 'v,2,4': 22, 'v,2,6': 5, 'h,4,2': 20, 'h,10,5': 2, 'v,12,7': 5 })) m.walls[k] = v;
  if (passo < 3) return [m];
  for (const x of [3.5, 4.5, 5.5]) poe('balcao', x, 4); poe('estante', 3.5, 2.5); poe('garrafas', 5.6, 2.6); poe('keg', 2.6, 8.3); poe('banco', 4, 5, 0, 0.7); poe('banco', 5.4, 5, 0, 0.7);
  poe('mesa_redonda', 4.4, 7); poe('cadeira', 3.3, 7, 270); poe('cadeira', 5.5, 7, 90); poe('tapete_redondo', 7.8, 7.1, 0, 1.5); poe('piano', 11.2, 6.7, 90); poe('barris', 8.7, 2.8); poe('caixas', 11.3, 2.8); poe('bau_ouro', 10, 2.7); poe('sacos', 11.3, 4.2);
  poe('trofeu', 7.2, 2.14); poe('arvore', 0.9, 1.2); poe('pinheiro', 13.1, 1.1); poe('pinheiro', 0.9, 10.7); poe('arbusto', 12.9, 5.5); poe('barril', 8.6, 9.6); poe('placa', 4.6, 10.2); poe('poco', 11.6, 10.6); poe('flores', 2.6, 10.4); poe('arvore', 13.1, 8.6, 0, 0.8);
  if (passo < 4) return [m];
  poe('lareira', 7.2, 2.5); poe('lampiao', 2.6, 5.4); poe('lampiao', 9.2, 8.4); poe('candelabro', 6.7, 5.4); poe('velas', 3.5, 4.1); poe('poste', 4.6, 9.7); poe('poste', 8.9, 10.6); poe('cristais', 8.7, 4.2, 0, 0.7, { luz: '#a04dff' }); poe('velas', 11.4, 3.4, 0, 1, { luz: '#4dc3ff' });
  if (passo < 5) return [m];
  gente('aldeao', 4.4, 3.1, 0, 'pe', '#b87a18'); gente('ladino', 3.3, 7, 90, 'cadeira', '#6a45c4'); gente('cacadora', 5.5, 7, 270, 'cadeira', '#b8382c'); gente('anao', 7.8, 7.1, 20, 'festa', '#b9601f'); gente('arqueiro', 10.1, 7.4, 300, 'acena', '#4f8f30'); gente('mago', 9.9, 3.7, 0, 'conjura', '#2c6db0'); gente('cavaleiro', 6.5, 10.3, 180, 'guarda', '#1f8a72');
  return [m];
}
