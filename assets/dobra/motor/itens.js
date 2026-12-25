// Itens, mochilas e o que está guardado nos objetos da cena. Só regras: não sabe nada da tela nem do banco.
import { BIBLIOTECA } from './biblioteca.js';
export const MAX_ITENS = 60, MAX_GUARDA = 20; // por mochila; por objeto da cena
// figura: nome sugerido. A ordem é a da paleta.
export const FIGURAS = {
  chave: 'Chave', carta: 'Carta', mapa: 'Mapa', livro: 'Livro', pergaminho: 'Pergaminho', moedas: 'Moedas', gema: 'Joia', anel: 'Anel', amuleto: 'Amuleto', caveira: 'Relíquia',
  espada: 'Espada', adaga: 'Adaga', machado: 'Machado', arco: 'Arco', revolver: 'Revólver', municao: 'Munição', escudo: 'Escudo', armadura: 'Armadura',
  pocao: 'Poção', remedio: 'Remédio', erva: 'Erva', comida: 'Comida', garrafa: 'Garrafa', lampiao: 'Lampião', tocha: 'Tocha', corda: 'Corda', martelo: 'Ferramenta', saco: 'Outro',
};
// Todas as figuras, por categoria: as nossas primeiro, depois a biblioteca. FIGURA[k] diz nome, categoria e, nas da biblioteca, a posição na folha.
export const FIGURA = Object.create(null), CATEGORIAS = [];
{ let n = 0; const poe = (nome, l) => CATEGORIAS.push({ nome, l }); poe('Principais', Object.entries(FIGURAS).map(([k, nome]) => FIGURA[k] = { k, nome, cat: 'Principais' }));
  for (const [cat, l] of BIBLIOTECA) poe(cat, l.split(';').map(e => { const [k, nome, lado] = e.split('|'); return FIGURA[k] = { k, nome, cat, lado: +lado, n: n++ }; })); }
const plano = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// Procura pelo começo das palavras, sem ligar para acento, plural ou ordem. Sem texto, devolve a categoria inteira.
export function buscaFiguras(texto, cat = '') {
  const p = plano(texto).split(/[^a-z0-9]+/).filter(Boolean).map(w => (w.length > 3 ? w.replace(/s$/, '') : w)), l = CATEGORIAS.filter(c => !cat || c.nome === cat).flatMap(c => c.l); if (!p.length) return l;
  const nota = f => { const n = plano(f.nome).split(/[^a-z0-9]+/), c = plano(f.cat).split(/[^a-z0-9]+/); let s = 0; for (const w of p) { const i = n.findIndex(x => x.startsWith(w)); if (i < 0 && !c.some(x => x.startsWith(w))) return -1; s += i < 0 ? 100 : i; } return s; };
  return l.map(f => [f, nota(f)]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]).map(x => x[0]);
}
const linha = (s, n) => (typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n) : '');
export function cleanCoisa(c) {
  const nome = linha(c?.nome, 40); if (!nome || !/^[a-z0-9]{4,24}$/.test(c.id)) return null;
  return { id: c.id, nome, k: typeof c.k === 'string' && FIGURA[c.k] ? c.k : 'saco', q: Number.isFinite(+c.q) ? Math.min(9999, Math.max(1, Math.round(+c.q))) : 1, desc: typeof c.desc === 'string' ? c.desc.trim().slice(0, 300) : '' };
}
export function cleanCoisas(l, max = MAX_ITENS) {
  const vistos = new Set(), out = []; for (const x of Array.isArray(l) ? l : []) { const c = cleanCoisa(x); if (!c || vistos.has(c.id)) continue; vistos.add(c.id); out.push(c); if (out.length >= max) break; } return out;
}
export const cleanMochilas = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k]) => /^[a-z0-9]{4,24}$/.test(k)).map(([k, l]) => [k, cleanCoisas(l)]).filter(([, l]) => l.length));
// Põe na mochila. Item igual soma na quantidade. Devolve a lista nova, ou null se não cabe.
export function guarda(lista, coisa, max = MAX_ITENS) {
  const c = cleanCoisa(coisa); if (!c) return null; const i = lista.findIndex(x => x.nome === c.nome && x.k === c.k && x.desc === c.desc && x.q + c.q <= 9999);
  if (i >= 0) return lista.map((x, j) => (j === i ? { ...x, q: x.q + c.q } : x)); return lista.length >= max || lista.some(x => x.id === c.id) ? null : [...lista, c];
}
// O que apareceu de novo entre duas versões da mochila, para avisar o jogador.
export const chegou = (antes, agora) => agora.map(c => ({ ...c, q: c.q - (antes.find(a => a.id === c.id)?.q || 0) })).filter(c => c.q > 0);
export const escreve = c => (c.q > 1 ? `${c.nome} ×${c.q}` : c.nome);
