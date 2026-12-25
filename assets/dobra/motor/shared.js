// Regras do mapa: dados, operações, o que o jogador pode ver e medidas.
export const MAX_SIDE = 200;
export const TERRAINS = {
  battle: [['1', 'Pedra'], ['2', 'Madeira'], ['3', 'Terra'], ['4', 'Grama'], ['5', 'Água'], ['6', 'Lava'], ['7', 'Areia'], ['8', 'Neve']],
  world: [['a', 'Mar'], ['b', 'Águas rasas'], ['c', 'Planície'], ['d', 'Floresta'], ['e', 'Colinas'], ['f', 'Montanhas'], ['g', 'Deserto'], ['h', 'Pântano'], ['i', 'Gelo'], ['j', 'Terra arrasada']],
};
import { LIMITE } from './modo.js';
import { cleanEfeitos } from './efeitos.js';
import { MAX_GUARDA, cleanCoisas } from './itens.js';
export const OBJECTS = {
  battle: { mesa: 'Mesa', mesa_redonda: 'Mesa redonda', mesa_comprida: 'Mesa comprida', mesa_longa: 'Mesa posta', cadeira: 'Cadeira', banco: 'Banco', poltrona: 'Poltrona', sofa: 'Sofá', cama: 'Cama', beliche: 'Beliche', guarda_roupa: 'Guarda-roupa', comoda: 'Cômoda', escrivaninha: 'Escrivaninha', estante: 'Prateleiras', lareira: 'Lareira', tapete: 'Tapete', tapete_redondo: 'Tapete redondo', espelho: 'Espelho', relogio: 'Relógio', piano: 'Piano', banheira: 'Banheira', biombo: 'Biombo', vaso: 'Vaso',
    quadro: 'Quadro', retrato: 'Retrato', trofeu: 'Troféu de caça', prateleira: 'Prateleira', escudo_parede: 'Brasão', correntes: 'Correntes', tocha_parede: 'Tocha de parede', estandarte: 'Estandarte',
    balcao: 'Balcão', fogao: 'Fogão', caldeirao: 'Caldeirão', garrafas: 'Garrafas', barril: 'Barril', barris: 'Barris', keg: 'Tonel', caixa: 'Caixa', caixas: 'Caixas', sacos: 'Sacos', cesto: 'Cesto de frutas', feno: 'Feno',
    bigorna: 'Bigorna', forja: 'Forja', alquimia: 'Alquimia', globo: 'Globo', livros: 'Livros', pulpito: 'Púlpito', armas: 'Escudo e espadas', manequim: 'Boneco de treino', alvo: 'Alvo', carroca: 'Carroça', canhao: 'Canhão', bau: 'Baú', bau_ouro: 'Baú de ouro', moedas: 'Moedas', achado: 'Item escondido',
    jaula: 'Jaula', caixao: 'Caixão', sarcofago: 'Sarcófago', lapide: 'Lápide', ossos: 'Ossos', mesa_tortura: 'Mesa de tortura', tronco_prisao: 'Tronco', coluna: 'Coluna', coluna_quebrada: 'Coluna quebrada', estatua: 'Estátua', escombros: 'Escombros', armadilha: 'Armadilha', teia: 'Teia', sangue: 'Sangue',
    altar: 'Altar', ritual: 'Círculo ritual', obelisco: 'Obelisco', cristais: 'Cristais', fungos: 'Fungos', ovos: 'Ovos', tentaculos: 'Tentáculos',
    bote: 'Bote', ancora: 'Âncora', cordas: 'Cordas', timao: 'Timão', mastro: 'Mastro',
    arvore: 'Árvore', pinheiro: 'Pinheiro', arvore_seca: 'Árvore seca', arbusto: 'Arbusto', flores: 'Flores', rocha: 'Rocha', toco: 'Toco', tronco_caido: 'Tronco caído', estalagmites: 'Estalagmites', poco: 'Poço', fonte: 'Fonte', barraca: 'Barraca', saco_dormir: 'Saco de dormir', placa: 'Placa',
    tocha: 'Tocha', velas: 'Velas', candelabro: 'Candelabro', lampiao: 'Lampião', braseiro: 'Braseiro', poste: 'Poste de luz', fogueira: 'Fogueira',
    escada: 'Escada baixa', plataforma: 'Piso de pedra', plataforma_madeira: 'Piso de madeira', guarda_corpo: 'Guarda-corpo', escada_alta: 'Escada de pedra', escada_madeira: 'Escada de madeira', escada_caracol: 'Escada caracol', escada_mao: 'Escada de mão', escada_desce: 'Escada que desce', alcapao: 'Alçapão', portal: 'Portal',
    nota: 'Nota do mestre' },
  world: { cidade: 'Cidade', vila: 'Vila', castelo: 'Castelo', torre: 'Torre', ruina: 'Ruína', templo: 'Templo', porto: 'Porto', caverna: 'Caverna', acampamento: 'Acampamento', tesouro: 'Tesouro', taverna: 'Taverna', mercado: 'Mercado', moinho: 'Moinho', ferraria: 'Ferraria', poco: 'Poço', nota: 'Nota do mestre' },
};
// Temas da paleta de objetos, na ordem em que aparecem.
export const TEMAS = {
  casa: ['Casa', 'mesa mesa_redonda mesa_comprida mesa_longa cadeira banco poltrona sofa cama beliche guarda_roupa comoda escrivaninha estante lareira tapete tapete_redondo espelho relogio piano banheira biombo vaso'],
  achados: ['Itens e tesouros', 'achado bau bau_ouro moedas'],
  parede: ['Na parede', 'quadro retrato trofeu prateleira escudo_parede correntes tocha_parede'],
  taverna: ['Cozinha e taverna', 'mesa_redonda mesa_comprida balcao fogao caldeirao garrafas barril barris keg caixa caixas sacos cesto feno'],
  oficina: ['Oficina e estudo', 'bigorna forja alquimia globo livros pulpito armas manequim alvo carroca canhao estandarte bau bau_ouro moedas'],
  masmorra: ['Masmorra', 'jaula caixao sarcofago lapide ossos mesa_tortura tronco_prisao coluna coluna_quebrada estatua escombros armadilha teia sangue'],
  ritual: ['Paranormal', 'altar ritual obelisco cristais fungos ovos tentaculos portal'],
  mar: ['Mar e porto', 'bote ancora cordas timao mastro'],
  natureza: ['Natureza e acampamento', 'arvore pinheiro arvore_seca arbusto flores rocha toco tronco_caido estalagmites poco fonte barraca saco_dormir placa'],
  luz: ['Luzes', 'tocha tocha_parede velas candelabro lampiao braseiro poste fogueira'],
  escadas: ['Escadas e desníveis', 'escada plataforma plataforma_madeira guarda_corpo escada_alta escada_madeira escada_caracol escada_mao escada_desce alcapao portal'],
  mestre: ['Só do mestre', 'nota armadilha'],
};
for (const k in TEMAS) TEMAS[k][1] = TEMAS[k][1].split(' ');
export const NA_PAREDE = new Set(['tocha_parede', 'quadro', 'retrato', 'trofeu', 'prateleira', 'escudo_parede', 'correntes']); // presos a um trecho de parede
export const PISO_ALTO = new Set(['plataforma', 'plataforma_madeira']), DEGRAU = 0.65; // piso elevado dentro do mesmo mapa e a altura dele
// Escadas que levam a outro mapa: para que lado vão e qual peça fica na outra ponta.
export const LIGA = { escada: ['cima', 'escada_desce'], escada_alta: ['cima', 'escada_desce'], escada_madeira: ['cima', 'escada_desce'], escada_caracol: ['cima', 'escada_desce'], escada_mao: ['cima', 'alcapao'], escada_desce: ['baixo', 'escada_alta'], alcapao: ['baixo', 'escada_mao'], portal: ['outro', 'portal'] };
export const POSES = { pe: 'Em pé', guarda: 'Em guarda', bloqueio: 'Bloqueando', arco: 'Mirando com arco', besta: 'Mirando com besta', conjura: 'Lançando magia', invoca: 'Invocando', ergue: 'Erguendo a mão', festa: 'Festejando', acena: 'Acenando', agachado: 'Agachado', ajoelhado: 'De joelhos', sentado: 'Sentado no chão', cadeira: 'Na cadeira', deitado: 'Dormindo', caido: 'Caído', caido2: 'Caído de bruços', rasteja: 'Rastejando', trabalha: 'Trabalhando', martela: 'Martelando', cava: 'Cavando', pesca: 'Pescando', tranca: 'Abrindo fechadura', morto_vivo: 'Morto-vivo', curva: 'Curvado' };
export const PATHS = { estrada: 'Estrada', trilha: 'Trilha', rio: 'Rio', fronteira: 'Fronteira' };
export const WALL = { PAREDE: 1, PORTA: 2, ABERTA: 3, SECRETA: 4, JANELA: 5, MADEIRA: 6, ROCHA: 7, CLARA: 8, GRADE: 9, CERCA: 10 };
export const PAREDES = { 1: 'Pedra', 8: 'Pedra clara', 6: 'Madeira', 7: 'Caverna', 9: 'Grade', 10: 'Cerca' };
export const PORTAS = { 2: 'Madeira', 11: 'Dupla', 13: 'Ferro', 15: 'Portão', 17: 'Cortina', 19: 'Arco' };
export const JANELAS = { 5: 'Simples', 20: 'Gótica', 21: 'Com grade', 22: 'Vitral', 23: 'Fresta', 24: 'Com tábuas' };
// Um clique na porta: fechada vira aberta e o contrário; a secreta vira porta comum. O arco não fecha.
export const VIRA = { 2: 3, 3: 2, 4: 2, 11: 12, 12: 11, 13: 14, 14: 13, 15: 16, 16: 15, 17: 18, 18: 17 };
const LIVRES = new Set([3, 12, 14, 16, 18, 19]), MAX_PAREDE = 28;
// Porta trancada: o tipo dela com a tranca passada. Só o mestre passa e tira; fechada para luz e névoa como a comum.
export const TRANCA = { 25: 2, 26: 11, 27: 13, 28: 15 }, tranca = v => ({ 2: 25, 3: 25, 11: 26, 12: 26, 13: 27, 14: 27, 15: 28, 16: 28 })[v] || 0, ehPorta = v => !!(PORTAS[v] || VIRA[v] || TRANCA[v]);
// Quanto da luz de fora passa por cada abertura; o que não está aqui barra a luz.
export const CLARO = { 3: 1.3, 5: 1, 9: 0.22, 10: 1, 12: 1.4, 14: 1.3, 15: 0.6, 16: 1.3, 18: 1.2, 19: 1.4, 20: 1.2, 21: 0.8, 22: 1, 23: 0.45, 24: 0.3, 28: 0.6 };
// Tipo da parede encostada: portas, janelas e portas secretas seguem o material da parede em volta.
export function vizinha(m, key) {
  const [d, a, b] = key.split(','), x = +a, y = +b, l = d === 'h' ? [`h,${x - 1},${y}`, `h,${x + 1},${y}`, `v,${x},${y}`, `v,${x},${y - 1}`, `v,${x + 1},${y}`, `v,${x + 1},${y - 1}`] : [`v,${x},${y - 1}`, `v,${x},${y + 1}`, `h,${x},${y}`, `h,${x - 1},${y}`, `h,${x},${y + 1}`, `h,${x - 1},${y + 1}`];
  for (const k of l) if ([1, 6, 7, 8].includes(m.walls[k])) return m.walls[k]; return 1;
}
export const CEU = { dia: 'Dia', tarde: 'Entardecer', noite: 'Noite de lua', nada: 'Nenhuma (subterrâneo)' };
export const SHAPES = { circulo: 'Círculo', cone: 'Cone', linha: 'Linha', cubo: 'Cubo' };
export const DIAG = { cheb: 'Diagonal conta 1', alt: 'Diagonal alterna 1 e 2', reta: 'Linha reta' };

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const TERR_OK = new Set([' ', ...TERRAINS.battle.map(t => t[0]), ...TERRAINS.world.map(t => t[0])]);
const num = (v, lo, hi, d = 0) => (Number.isFinite(+v) && v !== null && v !== '' ? Math.min(hi, Math.max(lo, +v)) : d);
const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
const color = (v, d) => (/^#[0-9a-f]{6}$/i.test(v) ? v : d);
const isId = v => typeof v === 'string' && /^[a-z0-9]{4,24}$/.test(v);

export function uid(n = 10) {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  return [...crypto.getRandomValues(new Uint8Array(n))].map(b => abc[b % abc.length]).join('');
}

// ---------- mapa ----------
export function newMap({ name, kind = 'battle', w = 40, h = 30 }) {
  kind = kind === 'world' ? 'world' : 'battle';
  w = Math.round(num(w, 5, MAX_SIDE, 40)); h = Math.round(num(h, 5, MAX_SIDE, 30));
  return {
    id: uid(), name: str(name, 60) || 'Mapa sem nome', kind, w, h,
    scale: kind === 'world' ? 10 : 1.5, unit: kind === 'world' ? 'km' : 'm', diag: kind === 'world' ? 'reta' : 'cheb',
    grid: true, fogOn: true, bg: null, ceu: 'noite', lampada: false, poeira: true,
    terrain: Array(w * h).fill(kind === 'world' ? 'a' : ' '), fog: Array(w * h).fill('0'), walls: {}, items: [],
  };
}
export const pack = m => ({ ...m, terrain: m.terrain.join(''), fog: m.fog.join('') });
export const unpack = m => ({ ...m, terrain: [...m.terrain], fog: [...m.fog] });

const cleanBg = b => (b && typeof b === 'object' && typeof b.url === 'string' && b.url.length < 200000 && /^(\/_blob\/[\w.\/-]+|data:image\/(webp|png|jpeg);base64,[\w+\/=]+)$/.test(b.url)
  ? { url: b.url, x: num(b.x, -500, 500), y: num(b.y, -500, 500), w: num(b.w, 0.5, 1000, 10), h: num(b.h, 0.5, 1000, 10) } : null);

function cleanMeta(p) {
  const o = {};
  if (!p || typeof p !== 'object') return o;
  if (has(p, 'name')) o.name = str(p.name, 60) || 'Mapa sem nome';
  if (has(p, 'scale')) o.scale = num(p.scale, 0.01, 100000, 1);
  if (has(p, 'unit')) o.unit = str(p.unit, 8);
  if (has(p, 'diag')) o.diag = has(DIAG, p.diag) ? p.diag : 'cheb';
  if (has(p, 'grid')) o.grid = !!p.grid;
  if (has(p, 'fogOn')) o.fogOn = !!p.fogOn;
  if (has(p, 'ceu')) o.ceu = has(CEU, p.ceu) ? p.ceu : 'noite';
  if (has(p, 'lampada')) o.lampada = !!p.lampada; // luz artificial: clareia tudo por cima
  if (has(p, 'poeira')) o.poeira = !!p.poeira; // poeira flutuando dentro das salas
  if (has(p, 'pai')) o.pai = isId(p.pai) ? p.pai : null; // andar de um prédio: o térreo é o pai
  if (has(p, 'nivel')) o.nivel = Math.round(num(p.nivel, -30, 30, 0));
  if (has(p, 'fechado')) o.fechado = !!p.fechado; // os jogadores veem o prédio por fora
  if (has(p, 'teto')) o.teto = has(TETOS, p.teto) ? p.teto : 'auto';
  if (has(p, 'entorno')) o.entorno = has(ENTORNOS, p.entorno) ? p.entorno : '4';
  if (has(p, 'bg')) o.bg = cleanBg(p.bg);
  if (has(p, 'nomes')) o.nomes = (Array.isArray(p.nomes) ? p.nomes : []).slice(0, 80).map(q => ({ x: Math.round(num(q?.x, 0, MAX_SIDE)), y: Math.round(num(q?.y, 0, MAX_SIDE)), nome: str(q?.nome, 40).trim() })).filter(q => q.nome); // nomes dos prédios, só para o mestre
  return o;
}

// Aparência de um personagem: só nomes de peças e cores; quem desenha confere se a peça existe.
export const ALTURAS = [0.7, 1.4]; // do personagem mais baixo ao mais alto, dentro do mesmo tamanho
export function cleanLook(l) {
  if (!l || typeof l !== 'object') return null;
  const o = {};
  for (const k of ['cab', 'corpo', 'bracos', 'pernas', 'chapeu', 'capa', 'dir', 'esq']) o[k] = /^[a-z0-9_]{1,24}$/.test(l[k]) ? l[k] : '';
  for (const k of ['pele', 'cabelo', 'roupa', 'detalhe']) o[k] = color(l[k], '');
  for (const k of ['raca', 'barba', 'rosto', 'ombros']) if (/^[a-z0-9_]{1,24}$/.test(l[k])) o[k] = l[k];
  for (const k of ['olhos', 'calca', 'botas', 'chapeucor', 'capacor', 'mao']) if (color(l[k], '')) o[k] = l[k];
  if (l.larg != null) o.larg = num(l.larg, 0.75, 1.45, 1);
  if (typeof l.peito === 'string' && /^[.1-6]{110}$/.test(l.peito)) o.peito = l.peito; // desenho do peito, 11 x 10 pixels
  o.alt = num(l.alt, ...ALTURAS, 1);
  if (typeof l.mod === 'string' && /^[\w-]{8,64}$/.test(l.mod)) { o.mod = l.mod; o.vira = num(l.vira, 0, 359, 0); } // modelo 3D importado
  return o;
}
export function cleanChar(c) {
  const look = cleanLook(c?.look);
  return look && isId(c.id) ? { id: c.id, name: str(c.name, 40) || 'Personagem', look, by: str(c.by, 80), who: str(c.who, 24) } : null;
}

export function cleanItem(i) {
  if (!i || typeof i !== 'object' || !isId(i.id)) return null;
  const base = { id: i.id, type: i.type, x: num(i.x, -50, 250), y: num(i.y, -50, 250), hidden: !!i.hidden, note: str(i.note, 2000) };
  if ((i.type === 'obj' || i.type === 'token') && i.itens?.length) { const l = cleanCoisas(i.itens, MAX_GUARDA); if (l.length) base.itens = l; } // guardado aqui: só o mestre sabe
  switch (i.type) {
    case 'token': return { ...base, name: str(i.name, 40), color: color(i.color, '#c8452f'), s: num(i.s, 0.5, 8, 1), pc: !!i.pc, r: num(i.r, -720, 720), pose: has(POSES, i.pose) ? i.pose : 'pe', look: cleanLook(i.look), ...(cleanEfeitos(i.fx).length && { fx: cleanEfeitos(i.fx) }), ...(i.pc && str(i.dono, 80) && { dono: str(i.dono, 80) }), ...(isId(i.ficha) && { ficha: i.ficha }) }; // dono: só esse jogador move; ficha: personagem do elenco
    case 'obj': return has(OBJECTS.battle, i.k) || has(OBJECTS.world, i.k)
      ? { ...base, k: i.k, s: num(i.s, 0.5, 12, 1), r: num(i.r, 0, 360), label: str(i.label, 60), ...(color(i.luz, '') && { luz: i.luz }), ...(has(LIGA, i.k) && isId(i.vai?.m) && isId(i.vai?.i) && { vai: { m: i.vai.m, i: i.vai.i } }) } : null;
    case 'text': return { ...base, text: str(i.text, 120), s: num(i.s, 0.3, 10, 1) };
    case 'path': {
      if (!has(PATHS, i.k) || !Array.isArray(i.pts)) return null;
      const pts = i.pts.slice(0, 1000).filter(Array.isArray).map(p => [num(p[0], -50, 250), num(p[1], -50, 250)]);
      return pts.length > 1 ? { ...base, x: 0, y: 0, k: i.k, w: num(i.w, 0.1, 5, 0.4), pts } : null;
    }
    case 'area': return has(SHAPES, i.shape)
      ? { ...base, shape: i.shape, tx: num(i.tx, -100, 300), ty: num(i.ty, -100, 300), color: color(i.color, '#e0492f'), owner: str(i.owner, 80), who: str(i.who, 24) } : null;
  }
  return null;
}

export function cleanMap(m) {
  if (!m || typeof m !== 'object' || !isId(m.id)) return null;
  const w = Math.round(num(m.w, 5, MAX_SIDE, 5)), h = Math.round(num(m.h, 5, MAX_SIDE, 5)), n = w * h;
  const casas = v => (typeof v === 'string' || Array.isArray(v) ? [...v] : []), terrain = casas(m.terrain), fog = casas(m.fog);
  if (terrain.length !== n || fog.length !== n) return null;
  const out = {
    ...newMap({ kind: m.kind, w, h }), ...cleanMeta(m), id: m.id,
    terrain: terrain.map(t => (TERR_OK.has(t) ? t : ' ')), fog: fog.map(f => (f === '1' ? '1' : '0')),
    items: (Array.isArray(m.items) ? m.items : []).slice(0, 5000).map(cleanItem).filter(Boolean),
  };
  for (const [k, v] of Object.entries(m.walls || {})) if (edgeOk(out, k) && v >= 1 && v <= MAX_PAREDE) out.walls[k] = Math.round(v);
  if (Array.isArray(m.predio)) { const l = m.predio.slice(0, 24).map(cleanFachada).filter(Boolean); if (l.length) out.predio = l; }
  if (typeof m.fora === 'string' && m.fora.length === n && /^[01]+$/.test(m.fora)) out.fora = m.fora; // vem pronto na visão do jogador
  return out;
}

// Paredes ficam nas arestas: "h,x,y" é o topo da casa (x,y); "v,x,y" é o lado esquerdo.
export function edgeOk(m, k) {
  const p = /^([hv]),(\d{1,3}),(\d{1,3})$/.exec(k);
  if (!p) return false;
  const x = +p[2], y = +p[3];
  return p[1] === 'h' ? x < m.w && y <= m.h : x <= m.w && y < m.h;
}
export function edgeCells(m, k) {
  const [d, a, b] = k.split(','), x = +a, y = +b;
  const c = d === 'h' ? [[x, y - 1], [x, y]] : [[x - 1, y], [x, y]];
  return c.filter(([u, v]) => u >= 0 && v >= 0 && u < m.w && v < m.h).map(([u, v]) => v * m.w + u);
}

// Vãos sem parede entre dois trechos de parede: deixam a luz entrar, mas não destelham a sala.
// Um vão de uma casa sempre conta; maior, até 6 casas, só onde o chão muda (piso de um lado, rua ou vazio do outro).
function vaosLivres(m, W) {
  const out = new Set(), tem = (d, x, y) => W[`${d},${x},${y}`], T = (x, y) => (x < 0 || y < 0 || x >= m.w || y >= m.h ? ' ' : m.terrain[y * m.w + x]);
  const ponta = (x, y) => tem('h', x, y) || tem('h', x - 1, y) || tem('v', x, y) || tem('v', x, y - 1);
  const linha = (d, fixo, n) => {
    const e = i => (d === 'h' ? [i, fixo] : [fixo, i]), muda = i => { const [x, y] = e(i); return d === 'h' ? T(x, y) !== T(x, y - 1) : T(x, y) !== T(x - 1, y); };
    for (let i = 0, ini = -1; i <= n; i++) {
      if (ponta(...e(i))) { const l = i - ini; if (ini >= 0 && l <= 6 && !tem(d, ...e(ini))) { let ok = true; if (m.nivel > 0) for (let j = ini; j < i; j++) ok &&= m.walls[`${d},${e(j)}`] !== WALL.CERCA; /* guarda-corpo de varanda não fecha sala */ for (let j = ini; j < i && l > 1; j++) ok &&= muda(j); if (ok) for (let j = ini; j < i; j++) out.add(`${d},${e(j)}`); } ini = i; }
    }
  };
  for (let y = 0; y <= m.h; y++) linha('h', y, m.w); for (let x = 0; x <= m.w; x++) linha('v', x, m.h); return out;
}
// Casas a céu aberto: as que alcançam a borda do mapa sem cruzar parede, porta, janela ou vão.
export function foraDasSalas(m) {
  const W = Object.fromEntries(Object.entries(m.walls).filter(e => e[1] !== WALL.CERCA)); for (const k of vaosLivres(m, W)) W[k] = 1;
  const f = new Uint8Array(m.w * m.h), q = [], add = (x, y) => { const i = y * m.w + x; if (!f[i]) { f[i] = 1; q.push(x, y); } };
  for (let x = 0; x < m.w; x++) { if (!W[`h,${x},0`]) add(x, 0); if (!W[`h,${x},${m.h}`]) add(x, m.h - 1); } for (let y = 0; y < m.h; y++) { if (!W[`v,0,${y}`]) add(0, y); if (!W[`v,${m.w},${y}`]) add(m.w - 1, y); }
  while (q.length) { const y = q.pop(), x = q.pop(); if (x > 0 && !W[`v,${x},${y}`]) add(x - 1, y); if (x < m.w - 1 && !W[`v,${x + 1},${y}`]) add(x + 1, y); if (y > 0 && !W[`h,${x},${y}`]) add(x, y - 1); if (y < m.h - 1 && !W[`h,${x},${y + 1}`]) add(x, y + 1); }
  return f;
}
// Por onde a luz de fora entra: janelas, portas abertas, grades e vãos entre o céu aberto e uma sala.
export function aberturas(m, fora) {
  const out = [], ve = (x, y) => (x < 0 || y < 0 || x >= m.w || y >= m.h ? 1 : fora[y * m.w + x]), visto = (x, y) => !m.fora || !m.fogOn || m.fog[y * m.w + x] === '1';
  const olha = (d, x, y) => {
    const v = m.walls[`${d},${x},${y}`] || 0; if (v && !CLARO[v]) return; const h = d === 'h', ax = h ? x : x - 1, ay = h ? y - 1 : y, A = ve(ax, ay), B = ve(x, y);
    if (!A === !B || !(A ? visto(x, y) : visto(ax, ay))) return; const s = A ? 1 : -1; out.push({ key: `${d},${x},${y}`, v, x: h ? x + 0.5 : x, y: h ? y : y + 0.5, nx: h ? 0 : s, ny: h ? s : 0 });
  };
  for (let y = 0; y <= m.h; y++) for (let x = 0; x <= m.w; x++) { if (x < m.w) olha('h', x, y); if (y < m.h) olha('v', x, y); } return out;
}

// ---------- mexer em paredes já colocadas ----------
const parte = k => { const [d, x, y] = k.split(','); return [d, +x, +y]; };
const colados = (k, n) => { const [d, x, y] = parte(k); return d === 'h' ? `h,${x + n},${y}` : `v,${x},${y + n}`; };
// Todos os trechos em linha reta ligados a este.
export function linhaDe(m, key) { const out = [key]; for (const s of [-1, 1]) for (let n = s, k; m.walls[k = colados(key, n)]; n += s) out.push(k); return out; }
// Trecho de parede em que uma tocha de parede está presa.
export function presaEm(i) { const x = Math.floor(i.x), y = Math.floor(i.y); return !NA_PAREDE.has(i.k) ? null : i.r === 0 ? `h,${x},${y}` : i.r === 180 ? `h,${x},${y + 1}` : i.r === 270 ? `v,${x},${y}` : `v,${x + 1},${y}`; }
// Apaga trechos e as tochas presas neles.
export function apagaParedes(m, keys) { const s = new Set(keys); return { o: 'multi', ops: [{ o: 'walls', c: keys.map(k => [k, 0]) }, ...m.items.filter(i => s.has(presaEm(i))).map(i => ({ o: 'del', id: i.id }))] }; }
// Move trechos de uma lista para outra, na mesma ordem, levando as tochas. Uma porta ou janela sozinha deixa parede no lugar de onde saiu.
export function moveParedes(m, de, para) {
  const c = new Map(de.map(k => [k, 0])), v = m.walls[de[0]];
  if (de.length === 1 && !PAREDES[v] && [-1, 1].some(n => PAREDES[m.walls[colados(de[0], n)]])) c.set(de[0], vizinha(m, de[0]));
  para.forEach((k, i) => c.set(k, m.walls[de[i]])); const ops = [{ o: 'walls', c: [...c] }];
  for (const i of m.items) { const n = de.indexOf(presaEm(i)); if (n < 0 || (de.length === 1 && !PAREDES[v])) continue; const [a, x, y] = parte(de[n]), [b, u, w] = parte(para[n]); if (a === b) { ops.push({ o: 'put', item: { ...i, x: i.x + u - x, y: i.y + w - y } }); continue; }
    const g = a === 'h' ? i.y - y : i.x - x; ops.push({ o: 'put', item: { ...i, ...(b === 'v' ? { x: u + g, y: w + 0.5, r: g > 0 ? 270 : 90 } : { x: u + 0.5, y: w + g, r: g > 0 ? 0 : 180 }) } }); }
  return { o: 'multi', ops };
}

// ---------- pincéis ----------
const acaso = (x, y, k) => { let h = Math.imul(x + 101, 374761393) + Math.imul(y + 57, 668265263) + Math.imul(k + 1, 974711) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const onda = (x, y, k) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (acaso(i, j, k) * (1 - u) + acaso(i + 1, j, k) * u) * (1 - v) + (acaso(i, j + 1, k) * (1 - u) + acaso(i + 1, j + 1, k) * u) * v; };
// Casas tocadas ao arrastar o pincel de a até b. Com semente, a borda sai irregular, com pontas e baías, sempre dentro do círculo do pincel.
export function pincel(m, a, b, size, semente = null) {
  const out = new Set(), n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2)), r = size / 2;
  for (let i = 0; i <= n; i++) {
    const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n;
    if (size === 1) { const u = Math.floor(x), v = Math.floor(y); if (u >= 0 && v >= 0 && u < m.w && v < m.h) out.add(v * m.w + u); continue; }
    for (let v = Math.max(0, Math.floor(y - r)); v < Math.min(m.h, y + r); v++) for (let u = Math.max(0, Math.floor(x - r)); u < Math.min(m.w, x + r); u++) { const k = semente == null ? 1 : 0.42 + 0.4 * onda(u / 2.6, v / 2.6, semente) + 0.34 * acaso(u, v, semente); if (Math.hypot(u + 0.5 - x, v + 0.5 - y) <= r * Math.min(1, k)) out.add(v * m.w + u); }
  }
  return [...out];
}
// Casas dentro de um contorno desenhado à mão, que se fecha sozinho.
export function dentroDe(m, pts) {
  const out = []; if (pts.length < 3) return out; const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), lim = (v, t) => Math.max(0, Math.min(t, v));
  for (let v = lim(Math.floor(Math.min(...ys)), m.h); v < lim(Math.ceil(Math.max(...ys)), m.h); v++) for (let u = lim(Math.floor(Math.min(...xs)), m.w); u < lim(Math.ceil(Math.max(...xs)), m.w); u++) {
    let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [x, y] = pts[i], [X, Y] = pts[j]; if (y > v + 0.5 !== Y > v + 0.5 && u + 0.5 < (X - x) * (v + 0.5 - y) / (Y - y) + x) d = !d; } if (d) out.push(v * m.w + u);
  } return out;
}
// Mar fundo encostado nas casas dadas: vira água rasa em volta da costa.
export function costaDe(m, cells) { const out = new Set(), s = new Set(cells); for (const i of cells) { const x = i % m.w, y = (i / m.w) | 0; for (let v = Math.max(0, y - 1); v <= Math.min(m.h - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(m.w - 1, x + 1); u++) { const k = v * m.w + u; if (m.terrain[k] === 'a' && !s.has(k)) out.add(k); } } return [...out]; }

// ---------- andares ----------
// Altura do chão num ponto, contando pisos elevados e degraus da escada baixa.
export const pisosDe = m => (m.kind === 'world' ? [] : m.items.filter(i => i.type === 'obj' && !i.hidden && (i.k === 'escada' || PISO_ALTO.has(i.k))));
export const soPiso = k => k === 'escada' || PISO_ALTO.has(k);
export function alturaEm(pisos, x, y) {
  let h = 0;
  for (const i of pisos) {
    const a = -i.r * Math.PI / 180, dx = (x - i.x) / i.s, dy = (y - i.y) / i.s, u = dx * Math.cos(a) - dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a);
    if (Math.abs(u) > 0.501 || Math.abs(v) > 0.501) continue; h = Math.max(h, i.k === 'escada' ? 0.13 * Math.min(5, Math.floor((0.5 - v) / 0.2 + 1e-6) + 1) : DEGRAU);
  } return h;
}
// Mapa do andar ligado a uma escada. Com planta, repete o contorno da construção em volta dela; sem planta, faz só uma sala.
export function outroAndar(m, i, planta) {
  const sobe = LIGA[i.k]?.[0], baixo = sobe === 'baixo', nome = sobe === 'cima' ? 'andar de cima' : baixo ? 'andar de baixo' : 'outro lado';
  const n = newMap({ name: `${m.name.slice(0, 42)}, ${nome}`, w: m.w, h: m.h }); Object.assign(n, { scale: m.scale, unit: m.unit, diag: m.diag, grid: m.grid, fogOn: m.fogOn, ceu: baixo ? 'nada' : m.ceu, poeira: m.poeira });
  const x = Math.min(m.w - 1, Math.max(0, Math.floor(i.x))), y = Math.min(m.h - 1, Math.max(0, Math.floor(i.y))), fora = foraDasSalas(m), dentro = new Set(), chao = baixo ? '3' : '2';
  if (planta && !fora[y * m.w + x]) { const q = [y * m.w + x]; dentro.add(q[0]); while (q.length) { const c = q.pop(), a = c % m.w, b = (c / m.w) | 0; for (const [u, v] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) { const k = v * m.w + u; if (u >= 0 && v >= 0 && u < m.w && v < m.h && !fora[k] && !dentro.has(k)) { dentro.add(k); q.push(k); } } } }
  else { const X = Math.max(0, Math.min(m.w - 7, x - 3)), Y = Math.max(0, Math.min(m.h - 7, y - 3)); for (let v = Y; v < Math.min(m.h, Y + 7); v++) for (let u = X; u < Math.min(m.w, X + 7); u++) dentro.add(v * m.w + u); }
  const tem = (u, v) => u >= 0 && v >= 0 && u < m.w && v < m.h && dentro.has(v * m.w + u);
  for (const c of dentro) {
    n.terrain[c] = '1234'.includes(m.terrain[c]) && planta && !baixo ? '2' : chao; const a = c % m.w, b = (c / m.w) | 0;
    for (const [k, u, v] of [[`h,${a},${b}`, a, b - 1], [`h,${a},${b + 1}`, a, b + 1], [`v,${a},${b}`, a - 1, b], [`v,${a + 1},${b}`, a + 1, b]]) if (!tem(u, v)) { const w = planta && m.walls[k]; n.walls[k] = !w ? 1 : (PAREDES[w] && w < 9) || (JANELAS[w] && !baixo) ? w : JANELAS[w] || ehPorta(w) ? vizinha(m, k) : 1; }
  }
  return n;
}
// Peça da outra ponta, já ligada de volta.
export const parDe = (m, i) => ({ id: uid(), type: 'obj', k: LIGA[i.k][1], x: i.x, y: i.y, s: i.k === 'escada' ? 1 : i.s, r: i.r, hidden: false, note: '', label: '', vai: { m: m.id, i: i.id } });
// Casas livres mais perto de uma escada, na mesma sala, para quem chega por ela. A primeira opção é o pé da escada.
export function chegada(m, i, n) {
  const x = Math.min(m.w - 1, Math.max(0, Math.floor(i.x))), y = Math.min(m.h - 1, Math.max(0, Math.floor(i.y))), a = i.r * Math.PI / 180, px = i.x - Math.sin(a), py = i.y + Math.cos(a), usado = new Set(m.items.filter(t => t.type === 'token' || (t.type === 'obj' && t.id !== i.id && !soPiso(t.k) && !NA_PAREDE.has(t.k) && t.s >= 1 && !/^(tapete|tapete_redondo|sangue|ritual|teia)$/.test(t.k))).map(t => Math.floor(t.y) * m.w + Math.floor(t.x)));
  const l = flood(m, x, y).filter(c => c !== y * m.w + x && !usado.has(c) && m.terrain[c] !== ' ').map(c => ({ x: c % m.w + 0.5, y: ((c / m.w) | 0) + 0.5 })); const d = c => Math.hypot(c.x - px, c.y - py);
  l.sort((p, q) => d(p) - d(q)); while (l.length < n) l.push({ x: x + 0.5, y: y + 0.5 }); return l.slice(0, n);
}
export const pertoDaEscada = (m, i) => { const casas = new Set(flood(m, Math.floor(i.x), Math.floor(i.y))), R = 1.6 * Math.max(1, i.s); return m.items.filter(t => t.type === 'token' && Math.hypot(t.x - i.x, t.y - i.y) <= R + (t.s - 1) / 2 && casas.has(Math.floor(t.y) * m.w + Math.floor(t.x))); };

// ---------- o prédio ----------
export const TETOS = { auto: 'Automático', telhazul: 'Ardósia azul', telha: 'Telha vermelha', palha: 'Palha', laje: 'Terraço de pedra', rocha: 'Rocha' };
export const ENTORNOS = { 4: 'Grama', 3: 'Terra', 7: 'Areia', 8: 'Neve', 1: 'Pedra', 5: 'Água', ' ': 'Nada' };
// Um prédio é um mapa só: o térreo guarda o nome e cada andar aponta para ele em `pai`, com a altura em `nivel`.
export const raizDe = m => m?.pai || m?.id || null;
export const predioDe = (maps, id) => { const m = maps.find(x => x.id === id), r = raizDe(m); return m ? maps.filter(x => x.id === r || x.pai === r).sort((a, b) => (a.nivel || 0) - (b.nivel || 0)) : []; };
export const raizes = maps => maps.filter(m => !m.pai || !maps.some(x => x.id === m.pai));
// O que vale para o prédio inteiro. A luz de fora não muda o subsolo.
export const COMUNS = ['name', 'scale', 'unit', 'diag', 'grid', 'fogOn', 'ceu', 'lampada', 'poeira', 'teto', 'entorno', 'fechado'];
const herda = m => ({ ...Object.fromEntries(COMUNS.filter(k => k !== 'ceu' && m[k] !== undefined).map(k => [k, m[k]])) });
// Dados para um mapa virar andar deste prédio, ou null se não couber: outro tamanho, já tem andares ou a altura está ocupada.
export function viraAndar(maps, m, novo, nivel) {
  const l = predioDe(maps, m.id), r = l.find(x => x.id === raizDe(m)); if (!r || nivel === 0 || novo.kind === 'world' || m.kind === 'world' || novo.w !== m.w || novo.h !== m.h || l.some(x => (x.nivel || 0) === nivel || x.id === novo.id) || predioDe(maps, novo.id).length > 1) return null;
  return { ...herda(r), pai: r.id, nivel };
}
// Campanhas antigas tinham um mapa por andar. Junta os que estão ligados por escada; devolve os que mudaram.
export function juntaPredios(maps) {
  const mudou = []; for (const m of [...maps]) {
    if (m.kind === 'world' || predioDe(maps, m.id).length > 1) continue; const l = andaresDe(maps, m.id), t = l.find(a => a.n === 0); if (l.length < 2 || !t || predioDe(maps, t.m.id).some(x => x.pai && x.id === t.m.id)) continue;
    for (const a of l) { if (a === t || a.dx !== t.dx || a.dy !== t.dy) continue; const p = viraAndar(maps, t.m, a.m, a.n); if (p) { Object.assign(a.m, p); mudou.push(a.m.id); } }
  } return mudou;
}
// Cópia de um prédio inteiro, com escadas ligadas entre os andares novos. Escadas para fora da cópia ficam soltas.
export function copiaPredio(lista, nome) {
  const l = lista.map(m => cleanMap(JSON.parse(JSON.stringify(pack(m))))).filter(Boolean), r = l.find(m => !m.pai) || l[0], novos = new Map(l.map(m => [m.id, uid()])), raiz = novos.get(r.id);
  for (const m of l) { m.pai = m === r ? null : raiz; m.id = novos.get(m.id); if (nome) m.name = str(nome, 60); for (const i of m.items) if (i.vai) { const v = novos.get(i.vai.m); if (v) i.vai = { ...i.vai, m: v }; else delete i.vai; } }
  return [r, ...l.filter(m => m !== r)];
}
// O que os jogadores recebem: o andar na mesa e os outros andares do prédio onde há personagens deles.
export function vistaJogador(maps, id) {
  const m = maps.find(x => x.id === id); if (!m) return []; const l = predioDe(maps, id), r = l.find(x => x.id === raizDe(m)) || m; if (r.fechado && r.kind !== 'world') { const f = porFora(maps, r, false); if (f) return [f]; }
  return [m, ...l.filter(x => x !== m && temGrupo(x))].map(x => visivel(x === r ? comEntorno(x, l.length > 1) : x));
}
export const temGrupo = m => m.items.some(i => i.type === 'token' && i.pc && !i.hidden);
export const mapaDoPedido = (maps, live, id) => { const m = maps.find(x => x.id === live), n = maps.find(x => x.id === id); return m && n && raizDe(m) === raizDe(n) && (m === n || n.fechado || temGrupo(n)) ? n : null; };
// Andares ligados por escadas a este mapa. n = 0 é o térreo: o mais baixo que não é subterrâneo.
export function andaresDe(maps, id) {
  const m0 = maps.find(m => m.id === id); if (!m0 || m0.kind === 'world') return []; const pr = predioDe(maps, id); if (pr.length > 1) return pr.map(m => ({ m, n: m.nivel || 0, dx: 0, dy: 0 })); const out = [{ m: m0, n: 0, dx: 0, dy: 0 }], vistos = new Set([id]);
  for (let q = 0; q < out.length && out.length < 24; q++) { const a = out[q]; for (const i of a.m.items) { const passo = { cima: 1, baixo: -1 }[LIGA[i.k]?.[0]], b = passo && i.vai && !vistos.has(i.vai.m) && maps.find(m => m.id === i.vai.m && predioDe(maps, m.id).length < 2), par = b && b.items.find(x => x.id === i.vai.i); if (!par || b.kind === 'world') continue; vistos.add(b.id); const igual = b.w === a.m.w && b.h === a.m.h; out.push({ m: b, n: a.n + passo, dx: a.dx + (igual ? 0 : Math.round(i.x - par.x)), dy: a.dy + (igual ? 0 : Math.round(i.y - par.y)) }); } }
  const ar = out.filter(a => a.m.ceu !== 'nada'), base = Math.min(...(ar.length ? ar : out).map(a => a.n)); for (const a of out) a.n -= base; return out.sort((a, b) => a.n - b.n);
}
export const nomeAndar = n => (n > 0 ? `${n}º andar` : n === 0 ? 'Térreo' : n === -1 ? 'Subsolo' : `Subsolo ${-n}`);
const QUENTES = new Set(['tocha', 'tocha_parede', 'velas', 'candelabro', 'lampiao', 'braseiro', 'fogueira', 'lareira', 'fogao', 'forja', 'caldeirao', 'poste', 'altar', 'mesa_longa', 'piano']);
// Só o que se vê da rua: paredes de fora, janelas acesas, chaminés e a planta para o telhado. Porta secreta vira parede.
// piso: varandas e terraços, o chão a céu aberto de um andar de cima. embaixo(x, y) diz se há sala no andar de baixo, nas medidas do térreo.
// Chão natural só conta em cima de uma sala; solto no ar, ele não existe.
const comPiso = f => !!f.piso?.trim();
const fachadas = l => { const out = []; for (const a of [...l].sort((p, q) => p.n - q.n)) { const b = out.filter(f => f.n === a.n - 1); out.push(fachadaDe(a, (x, y) => b.some(f => { const u = x - f.dx, v = y - f.dy; return u >= 0 && v >= 0 && u < f.w && v < f.h && f.cel[v * f.w + u] === '1'; }))); } return out; };
export function fachadaDe({ m, n, dx, dy }, embaixo = () => false) {
  const fora = foraDasSalas(m), f = { n, dx, dy, w: m.w, h: m.h, cel: [...fora].map(v => (v ? '0' : '1')).join(''), walls: {}, luz: [], cham: [] }, claras = new Set(), dentro = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !fora[y * m.w + x];
  if (n > 0) {
    const p = m.terrain.map((t, i) => (t !== ' ' && fora[i] && (t === '1' || t === '2' || embaixo(i % m.w + dx, ((i / m.w) | 0) + dy)) ? t : ' ')).join('');
    if (p.trim()) { f.piso = p; f.moveis = m.items.filter(i => i.type === 'obj' && !i.hidden && i.k !== 'achado' && !NA_PAREDE.has(i.k) && (p[Math.floor(i.y) * m.w + Math.floor(i.x)] || ' ') !== ' ').slice(0, 200).map(i => ({ id: i.id, type: 'obj', k: i.k, x: i.x, y: i.y, s: i.s, r: i.r, ...(i.luz && { luz: i.luz }) })); }
  }
  for (const i of m.items) if (i.type === 'obj' && !i.hidden && QUENTES.has(i.k)) { const x = Math.floor(i.x), y = Math.floor(i.y); if (!dentro(x, y)) continue; if (!claras.has(y * m.w + x)) for (const c of flood(m, x, y)) claras.add(c); if (/^(lareira|fogao|forja)$/.test(i.k)) f.cham.push([+i.x.toFixed(2), +i.y.toFixed(2)]); }
  for (const k in m.walls) { const [d, a, b] = k.split(','), x = +a, y = +b, A = d === 'h' ? [x, y - 1] : [x - 1, y], a1 = dentro(...A), b1 = dentro(x, y); if (a1 === b1) { if (!a1 && f.piso && edgeCells(m, k).some(i => f.piso[i] !== ' ')) f.walls[k] = m.walls[k]; continue; } const v = m.walls[k]; f.walls[k] = v === WALL.SECRETA ? vizinha(m, k) : v; const c = a1 ? A : [x, y]; if (JANELAS[v] && claras.has(c[1] * m.w + c[0])) f.luz.push(k); }
  return f;
}
function cleanFachada(f) {
  if (!f || typeof f !== 'object') return null; const w = Math.round(num(f.w, 5, MAX_SIDE)), h = Math.round(num(f.h, 5, MAX_SIDE)); if (typeof f.cel !== 'string' || f.cel.length !== w * h || !/^[01]+$/.test(f.cel)) return null;
  const o = { n: Math.round(num(f.n, 0, 24)), dx: Math.round(num(f.dx, -200, 200)), dy: Math.round(num(f.dy, -200, 200)), w, h, cel: f.cel, walls: {}, luz: [], cham: [] }; for (const [k, v] of Object.entries(f.walls || {})) if (edgeOk(o, k) && v >= 1 && v <= MAX_PAREDE) o.walls[k] = Math.round(v);
  if (typeof f.piso === 'string' && f.piso.length === w * h && [...f.piso].every(t => TERR_OK.has(t))) { o.piso = f.piso; o.moveis = (Array.isArray(f.moveis) ? f.moveis : []).slice(0, 200).map(cleanItem).filter(i => i?.type === 'obj'); }
  if (Array.isArray(f.luz)) o.luz = f.luz.filter(k => has(o.walls, k)); if (Array.isArray(f.cham)) o.cham = f.cham.slice(0, 40).filter(Array.isArray).map(c => [num(c[0], 0, 200), num(c[1], 0, 200)]); return o;
}
// O mapa visto da rua: nada de dentro entra. Para o jogador, vale o que a névoa já revelou do lado de fora.
export function porFora(maps, m, gm) {
  const l = andaresDe(maps.some(x => x.id === m.id) ? maps : [m, ...maps], m.id), eu = l.find(a => a.m.id === m.id); if (!eu) return null; const base = fachadas(l.filter(a => a.n >= eu.n).map(a => ({ ...a, n: a.n - eu.n, dx: a.dx - eu.dx, dy: a.dy - eu.dy }))); const cel = base.find(f => f.n === 0 && !f.dx && !f.dy && f.w === m.w && f.h === m.h)?.cel; if (!cel?.includes('1')) return null;
  const v = gm ? m : visivel(m), den = (x, y) => { x = Math.floor(x); y = Math.floor(y); return x >= 0 && y >= 0 && x < m.w && y < m.h && cel[y * m.w + x] === '1'; }, out = { ...v, predio: base, ceu: m.ceu === 'nada' ? 'noite' : m.ceu, fora: [...cel].map(c => (c === '1' ? '0' : '1')).join(''), fogOn: gm ? false : m.fogOn, walls: {} };
  out.terrain = v.terrain.map((t, i) => (cel[i] === '1' ? ' ' : t === ' ' ? m.entorno ?? '4' : t)); out.items = v.items.filter(i => i.type === 'path' || i.type === 'area' || !den(i.x, i.y)); if (!gm) for (const k of ['fechado']) delete out[k];
  for (const k in m.walls) { const c = edgeCells(m, k), n = c.filter(i => cel[i] === '1').length; if (n === 2 || (n === 1 && c.length === 1 ? false : n === 0 && !(k in v.walls))) continue; out.walls[k] = m.walls[k] === WALL.SECRETA && !gm ? vizinha(m, k) : m.walls[k]; }
  if (!gm && m.fogOn) { const f = [...m.fog]; for (let i = 0; i < f.length; i++) if (cel[i] === '1') { const x = i % m.w, y = (i / m.w) | 0; for (let b = Math.max(0, y - 1); b <= Math.min(m.h - 1, y + 1); b++) for (let a = Math.max(0, x - 1); a <= Math.min(m.w - 1, x + 1); a++) f[b * m.w + a] = '1'; } out.fog = f; }
  return out;
}
// O chão em volta do prédio. Vale igual para todos os andares e para a vista do telhado.
export function comEntorno(m, forca) {
  if (m.kind === 'world' || (!forca && m.entorno === undefined)) return m; const fora = foraDasSalas(m); if (!m.terrain.includes(' ') || fora.every(v => v)) return m; const e = m.entorno ?? '4'; return { ...m, terrain: m.terrain.map((t, i) => (t === ' ' && fora[i] ? e : t)) };
}
// Casas que a névoa abre ou cobre com um clique: a sala, e o que se alcança por portas abertas, sem passar de dentro para a rua nem da rua para dentro.
export function salaDe(m, x, y) {
  const l = new Set(flood(m, x, y)), fora = foraDasSalas(m), i0 = y * m.w + x, out = new Set([i0]), p = [i0]; if (!l.has(i0)) return [...l];
  while (p.length) { const c = p.pop(), u = c % m.w; for (const v of [u ? c - 1 : -1, u < m.w - 1 ? c + 1 : -1, c - m.w, c + m.w]) if (l.has(v) && !out.has(v) && !!fora[v] === !!fora[i0]) { out.add(v); p.push(v); } } return [...out];
}
// Separa as construções do mapa: cada casa do térreo recebe o número da construção, ou -1. Conta também o que só existe nos andares de cima.
function construcoes(lista, w, h) {
  const tem = new Uint8Array(w * h), num = new Int32Array(w * h).fill(-1); for (const f of lista) for (let i = 0; i < f.cel.length; i++) if (f.cel[i] === '1' || (f.piso && f.piso[i] !== ' ')) { const x = i % f.w + f.dx, y = ((i / f.w) | 0) + f.dy; if (x >= 0 && y >= 0 && x < w && y < h) tem[y * w + x] = 1; }
  let q = 0; for (let i = 0; i < tem.length; i++) { if (!tem[i] || num[i] >= 0) continue; const p = [i]; num[i] = q; while (p.length) { const c = p.pop(), x = c % w; for (const v of [x ? c - 1 : -1, x < w - 1 ? c + 1 : -1, c - w, c + w]) if (v >= 0 && v < tem.length && tem[v] && num[v] < 0) { num[v] = q; p.push(v); } } q++; } return num;
}
// Os prédios de uma cena: cada construção separada das outras, com os andares em que ela tem salas. As medidas são as do térreo.
// em(n) dá as casas do prédio no mapa daquele andar; borda(n) dá o contorno, em linhas retas.
export function casasDe(maps, id) {
  const l = andaresDe(maps, id), t = l.find(a => a.n === 0) || l[0]; if (!t) return []; const { w, h } = t.m;
  const fs = fachadas(l.map(a => ({ ...a, dx: a.dx - t.dx, dy: a.dy - t.dy }))), num_ = construcoes(fs, w, h), out = [], nomes = maps.find(x => x.id === raizDe(t.m))?.nomes || [];
  num_.forEach((q, i) => { if (q < 0) return; const x = i % w, y = (i / w) | 0, c = out[q] ||= { q, cel: [], x0: x, y0: y, x1: x + 1, y1: y + 1 }; c.cel.push(i); c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x + 1); c.y0 = Math.min(c.y0, y); c.y1 = Math.max(c.y1, y + 1); });
  for (const c of out) {
    const nivel = f => { const s = new Set(); for (const i of c.cel) { const x = i % w - f.dx, y = ((i / w) | 0) - f.dy; if (x >= 0 && y >= 0 && x < f.w && y < f.h && (f.cel[y * f.w + x] === '1' || (f.piso && f.piso[y * f.w + x] !== ' '))) s.add(y * f.w + x); } return s; }, tem = new Map(fs.map(f => [f.n, nivel(f)]).filter(e => e[1].size));
    c.niveis = [...tem.keys()]; c.em = n => tem.get(n) || new Set(); c.nome = nomes.find(p => num_[p.y * w + p.x] === c.q && p.x < w)?.nome || ''; c.rotulo = c.nome || `Prédio ${c.q + 1}`;
    const a = c.cel.reduce((m, i) => { const d = Math.hypot(i % w + 0.5 - (c.x0 + c.x1) / 2, ((i / w) | 0) + 0.5 - (c.y0 + c.y1) / 2); return d < m[0] ? [d, i] : m; }, [1e9, 0])[1]; c.ponto = { x: a % w, y: (a / w) | 0 };
    c.borda = n => { const f = fs.find(f => f.n === n), s = f ? c.em(n) : new Set(), T = (x, y) => x >= 0 && y >= 0 && x < f.w && y < f.h && s.has(y * f.w + x), r = []; if (!s.size) return r;
      for (let y = 0; y <= f.h; y++) for (let x = 0, i = -1; x <= f.w; x++) { const e = x < f.w && T(x, y) !== T(x, y - 1); if (e && i < 0) i = x; if (!e && i >= 0) { r.push([[i, y], [x, y]]); i = -1; } }
      for (let x = 0; x <= f.w; x++) for (let y = 0, i = -1; y <= f.h; y++) { const e = y < f.h && T(x, y) !== T(x - 1, y); if (e && i < 0) i = y; if (!e && i >= 0) { r.push([[x, i], [x, y]]); i = -1; } } return r; };
  } return out;
}
// Já há chão neste ponto do andar: sala ou área aberta.
export const temChao = (m, i) => { const c = Math.floor(i.y) * m.w + Math.floor(i.x); return m.terrain[c] !== ' ' || !foraDasSalas(m)[c]; };
// Varanda ou terraço num andar de cima: tira as paredes de dentro do retângulo, põe guarda-corpo na beira e mantém fechado o lado das salas.
export function areaAberta(m, ax, ay, bx, by, t) {
  const x0 = Math.max(0, Math.min(ax, bx)), x1 = Math.min(m.w - 1, Math.max(ax, bx)), y0 = Math.max(0, Math.min(ay, by)), y1 = Math.min(m.h - 1, Math.max(ay, by)), fora = foraDasSalas(m), c = [], w = [], conta = {}, em = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  for (const v of Object.values(m.walls)) if (PAREDES[v] && v !== WALL.CERCA) conta[v] = (conta[v] || 0) + 1; const comum = +Object.keys(conta).sort((a, b) => conta[b] - conta[a])[0] || WALL.PAREDE;
  const beira = (k, x, y) => { const v = m.walls[k] || 0; if (em(x, y)) return w.push([k, 0]); const i = y * m.w + x, dentro = x >= 0 && y >= 0 && x < m.w && y < m.h; w.push([k, dentro && !fora[i] ? (v && v !== WALL.CERCA ? v : comum) : dentro && m.terrain[i] !== ' ' ? 0 : WALL.CERCA]); };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { c.push([y * m.w + x, t]); beira(`h,${x},${y}`, x, y - 1); beira(`h,${x},${y + 1}`, x, y + 1); beira(`v,${x},${y}`, x - 1, y); beira(`v,${x + 1},${y}`, x + 1, y); }
  const some = new Set(w.filter(([, v]) => !v || v === WALL.CERCA).map(e => e[0])); return { o: 'multi', ops: [{ o: 'cells', l: 'terrain', c }, { o: 'walls', c: w }, ...m.items.filter(i => some.has(presaEm(i))).map(i => ({ o: 'del', id: i.id }))] };
}
// Traz a planta nova para um andar que já existe, sem mexer nas salas que estão lá. null se já houver sala no lugar da escada.
export function juntaPlanta(m, novo, i) {
  if (temChao(m, i)) return null; const fora = foraDasSalas(m);
  return { o: 'multi', ops: [{ o: 'cells', l: 'terrain', c: novo.terrain.flatMap((t, c) => (t !== ' ' && fora[c] ? [[c, t]] : [])) }, { o: 'walls', c: Object.entries(novo.walls).filter(([k]) => !m.walls[k]) }, ...novo.items.map(item => ({ o: 'put', item }))] };
}
// Tira um prédio de um andar só: piso, paredes e o que estiver nas casas dele.
export function limpaCasas(m, cel) {
  const dentro = i => cel.has(Math.floor(i.y) * m.w + Math.floor(i.x)), some = m.items.filter(i => i.type !== 'path' && i.type !== 'area' && dentro(i));
  return { some, op: { o: 'multi', ops: [{ o: 'cells', l: 'terrain', c: [...cel].map(c => [c, ' ']) }, { o: 'walls', c: Object.keys(m.walls).filter(k => edgeCells(m, k).some(c => cel.has(c))).map(k => [k, 0]) }, ...some.map(i => ({ o: 'del', id: i.id }))] } };
}
// O retângulo encosta em algum prédio da cena, em qualquer andar?
export const encosta = (casas, w, x0, y0, x1, y1) => casas.some(c => c.cel.some(i => { const x = i % w, y = (i / w) | 0; return (x >= x0 - 1 && x <= x1 + 1 && y >= y0 && y <= y1) || (x >= x0 && x <= x1 && y >= y0 - 1 && y <= y1 + 1); }));
// Prédio que ficou no ar, sem nada embaixo: desce inteiro até o térreo, com móveis, pessoas, névoa e escadas.
// Devolve [{ id, op }], um por andar mexido, ou null se faltar um andar no caminho.
// Com k e quais, move só esses andares k níveis (k negativo sobe): é o que fecha o vão quando se apaga um andar do meio.
export function desceCasa(maps, c, k = Math.min(...c.niveis), quais = c.niveis) {
  const l = [...quais].sort((a, b) => a - b); if (!l.length || (quais === c.niveis && !(k > 0))) return null; const de = n => maps.find(m => (m.nivel || 0) === n); if (l.some(n => !de(n) || !de(n - k) || de(n).w !== de(n - k).w || de(n).h !== de(n - k).h)) return null;
  const ops = new Map(maps.map(m => [m.id, []])), foi = new Map(), troca = i => (i.vai && foi.has(i.vai.i) ? { ...i, vai: { ...i.vai, m: foi.get(i.vai.i) } } : i), leva = new Map();
  for (const n of l) { const m = de(n), { some } = limpaCasas(m, c.em(n)); leva.set(n, some); for (const i of some) foi.set(i.id, de(n - k).id); }
  for (const n of l) {
    const m = de(n), a = de(n - k), cel = [...c.em(n)]; ops.get(m.id).push(...limpaCasas(m, c.em(n)).op.ops);
    ops.get(a.id).push({ o: 'cells', l: 'terrain', c: cel.map(i => [i, m.terrain[i]]) }, { o: 'cells', l: 'fog', c: cel.map(i => [i, m.fog[i]]) }, { o: 'walls', c: Object.keys(m.walls).filter(w => edgeCells(m, w).some(i => c.em(n).has(i))).map(w => [w, m.walls[w]]) }, ...leva.get(n).map(i => ({ o: 'put', item: troca(i) })));
  }
  for (const m of maps) for (const i of m.items) if (!foi.has(i.id) && i.vai && foi.has(i.vai.i)) ops.get(m.id).push({ o: 'put', item: troca(i) });
  return [...ops].filter(e => e[1].length).map(([id, o]) => ({ id, op: { o: 'multi', ops: o } }));
}
export const andarVazio = m => !Object.keys(m.walls).length && !m.items.length && m.terrain.every(t => t === ' ');
// Construções que se veem da rua: alguma casa a céu aberto encostada nelas já foi revelada.
function aVista(num, cel, m) {
  const out = new Set(), w = m.w, rua = i => i >= 0 && i < num.length && cel?.[i] !== '1' && (m.terrain[i] !== ' ' || m.entorno !== undefined) && (!m.fogOn || m.fog[i] === '1');
  num.forEach((q, i) => { if (q < 0 || out.has(q)) return; const x = i % w; if (rua(i) || rua(i - w) || rua(i + w) || (x && rua(i - 1)) || (x < w - 1 && rua(i + 1))) out.add(q); }); return out;
}
// Fachada só com as casas que passam em fica(x, y), nas medidas do térreo.
function recorta(f, fica) {
  const cel = [...f.cel].map((c, i) => (c === '1' && fica(i % f.w + f.dx, ((i / f.w) | 0) + f.dy) ? '1' : '0')), walls = {}, piso = f.piso && [...f.piso].map((t, i) => (t !== ' ' && fica(i % f.w + f.dx, ((i / f.w) | 0) + f.dy) ? t : ' ')).join(''); for (const k in f.walls) if (edgeCells(f, k).some(i => cel[i] === '1' || (piso && piso[i] !== ' '))) walls[k] = f.walls[k];
  return { ...f, cel: cel.join(''), walls, ...(piso && { piso, moveis: f.moveis.filter(i => piso[Math.floor(i.y) * f.w + Math.floor(i.x)] !== ' ') }), luz: f.luz.filter(k => k in walls), cham: f.cham.filter(([x, y]) => cel[Math.floor(y) * f.w + Math.floor(x)] === '1') };
}
// Na visão do jogador, a construção em que ele ainda não conhece nada deste andar aparece fechada: paredes inteiras, andares de cima e telhado.
function fechadas(rua, terreo, m, n, dx, dy) {
  if (!rua?.predio || !m.fogOn || n < 0) return null; const w = rua.w, num = construcoes(rua.predio, w, rua.h), vis = aVista(num, rua.predio.find(f => f.n === 0)?.cel, terreo), aqui = rua.predio.find(f => f.n === n); if (!aqui) return null;
  const tem = new Set(), abertas = new Set(), em = (x, y) => (x >= 0 && y >= 0 && x < w && y < rua.h ? num[y * w + x] : -1); for (let i = 0; i < aqui.cel.length; i++) if (aqui.cel[i] === '1') { const x = i % aqui.w + aqui.dx, y = ((i / aqui.w) | 0) + aqui.dy, q = em(x, y), u = x - dx, v = y - dy; tem.add(q); if (u >= 0 && v >= 0 && u < m.w && v < m.h && m.fog[v * m.w + u] === '1') abertas.add(q); }
  for (const i of m.items) if (i.type === 'token' && i.pc) abertas.add(em(Math.floor(i.x) + dx, Math.floor(i.y) + dy)); const ok = (x, y) => { const q = em(x, y); return q >= 0 && tem.has(q) && vis.has(q) && !abertas.has(q); };
  const lista = rua.predio.filter(f => f.n >= n).map(f => recorta(f, ok)).filter(f => f.cel.includes('1') || comPiso(f)); if (!lista.length) return null;
  const paredes = {}, f = lista.find(a => a.n === n); for (const k in f?.walls || {}) { const [d, a, b] = k.split(','); paredes[`${d},${+a + f.dx - dx},${+b + f.dy - dy}`] = f.walls[k]; } return { n, dx, dy, lista, paredes, teto: rua.teto };
}
// Um cenário só: o andar m no lugar dele, com o resto do prédio e a rua em volta.
// lista: [{ m, n, dx, dy }], o que se pode mostrar; rua: o térreo visto de fora, para quem não pode ver o térreo inteiro.
// Devolve { m, baixo, cima }. cima: construções fechadas para o jogador, deste andar até o telhado. baixo: { n, dx, dy, andares, predio, luz, pe }, tudo medido a partir do térreo.
export function montaCena(lista, m, rua = null) {
  const c = juntaCena(lista, m, rua), eu = lista.find(a => a.m.id === m.id); if (!rua || !eu || m.kind === 'world' || m.predio) return c;
  const t = lista.find(a => a.n === 0), cima = fechadas(rua, t?.m || rua, m, eu.n, eu.dx - (t?.dx || 0), eu.dy - (t?.dy || 0)); return cima ? { ...c, m: { ...c.m, walls: { ...cima.paredes, ...c.m.walls } }, cima } : c;
}
function juntaCena(lista, m, rua) {
  const eu = lista.find(a => a.m.id === m.id); if (!eu || m.kind === 'world' || m.predio) return { m, baixo: null }; const n = eu.n; if (n === 0) return { m: rua ? m : comEntorno(m, lista.some(a => a.n !== 0)), baixo: null };
  const t0 = lista.find(a => a.n === 0); if (!t0 && !rua) return { m, baixo: null };
  const o = { dx: t0?.dx || 0, dy: t0?.dy || 0 }, l = lista.map(a => ({ ...a, m: a === eu ? m : a.m, dx: a.dx - o.dx, dy: a.dy - o.dy })), aqui = l.find(a => a.m === m), real = t0?.m;
  let t = real ? (rua ? { ...real, terrain: real.terrain.map((c, i) => (c === ' ' ? rua.terrain[i] : c)), walls: { ...rua.walls, ...real.walls }, items: [...real.items, ...rua.items.filter(i => !real.items.some(j => j.id === i.id))], fora: rua.fora } : comEntorno(real, true)) : rua;
  if (t.predio) { t = { ...t }; delete t.predio; } const fach = rua ? rua.predio : fachadas(l.filter(a => a.n >= 0)), sala = (k, x, y) => { const f = fach.find(f => f.n === k); if (!f) return false; x -= f.dx; y -= f.dy; return x >= 0 && y >= 0 && x < f.w && y < f.h && f.cel[y * f.w + x] === '1'; }, base = { n, dx: aqui.dx, dy: aqui.dy, luz: t };
  if (n < 0) {
    // Subsolo: a rua continua em cima, com um buraco por onde se vê o andar.
    const F = 3, cava = new Uint8Array(t.w * t.h); m.terrain.forEach((c, i) => { if (c === ' ') return; const x = i % m.w + aqui.dx, y = ((i / m.w) | 0) + aqui.dy; for (let v = Math.max(0, y - F); v <= Math.min(t.h - 1, y + F); v++) for (let u = Math.max(0, x - F); u <= Math.min(t.w - 1, x + F); u++) cava[v * t.w + u] = 1; });
    const terrain = t.terrain.map((c, i) => (cava[i] || sala(0, i % t.w, (i / t.w) | 0) ? ' ' : c)), tem = i => terrain[Math.floor(i.y) * t.w + Math.floor(i.x)]?.trim();
    return { m: { ...m, ceu: t.ceu, fora: '0'.repeat(m.w * m.h) }, baixo: { ...base, predio: null, pe: null, andares: [{ m: { ...t, terrain, walls: {}, items: t.items.filter(i => (i.type === 'obj' || i.type === 'token' || i.type === 'text') && tem(i)) }, n: 0, dx: 0, dy: 0 }] } };
  }
  // Nos andares de cima, chão natural a céu aberto não existe: ali se vê a rua lá embaixo.
  const limpo = a => { if (a.n <= 0) return a.m.terrain; const f = a.m.fora ? Uint8Array.from(a.m.fora, c => +c) : foraDasSalas(a.m); return a.m.terrain.map((c, i) => (f[i] && '345678'.includes(c) && !sala(a.n - 1, i % a.m.w + a.dx, ((i / a.m.w) | 0) + a.dy) ? ' ' : c)); };
  const niveis = l.filter(a => a.n >= 0 && a.n <= n).map(a => ({ ...a, terrain: limpo(a) })), chao = (a, x, y) => { x -= a.dx; y -= a.dy; return x >= 0 && y >= 0 && x < a.m.w && y < a.m.h && a.terrain[y * a.m.w + x] !== ' '; };
  // Na visão do jogador, o que a névoa de um andar cobre também tapa o que está embaixo.
  const coberto = (a, x, y) => { if (!a.m.fora || !a.m.fogOn || !sala(a.n, x, y)) return false; x -= a.dx; y -= a.dy; return x >= 0 && y >= 0 && x < a.m.w && y < a.m.h && a.m.fog[y * a.m.w + x] !== '1'; };
  const aberto = (k, x, y) => !niveis.some(a => a.n > k && (chao(a, x, y) || coberto(a, x, y))) && !(sala(k, x, y) && !sala(k + 1, x, y));
  const eu2 = niveis.find(a => a.m === m), pe = m.terrain.map((_, i) => { const x = i % m.w + aqui.dx, y = ((i / m.w) | 0) + aqui.dy; return eu2.terrain[i] !== ' ' || sala(n - 1, x, y) || sala(n, x, y) ? '1' : '0'; }).join('');
  const andares = [{ m: t, n: 0, dx: 0, dy: 0 }, ...niveis.filter(a => a.n > 0 && a.n < n).map(a => ({ ...a, m: { ...a.m, terrain: a.terrain } }))].map(({ m: q, n: k, dx, dy }) => ({ n: k, dx, dy, m: { ...q, items: q.items.filter(i => (i.type === 'path' || i.type === 'area' ? k === 0 : aberto(k, Math.floor(i.x) + dx, Math.floor(i.y) + dy))) } }));
  const ceu = rua && m.fora ? { fora: [...m.fora].map((c, i) => (c === '1' || !sala(n, i % m.w + aqui.dx, ((i / m.w) | 0) + aqui.dy) ? '1' : '0')).join('') } : null; // a céu aberto há luz, mesmo sob a névoa deste andar
  return { m: { ...m, ...ceu, terrain: eu2.terrain, ceu: t.ceu }, baixo: { ...base, predio: fach.filter(f => f.n <= n), pe: pe.includes('1') ? pe : null, andares } };
}
export const niveis = maps => maps.map(m => ({ m, n: m.nivel || 0, dx: 0, dy: 0 }));
// Os prédios vistos de fora, para o jogador: todos os andares e o telhado das construções à vista da rua que ele já conhece.
// Quem está fora do térreo recebe também a rua, e as outras construções só até a altura dos andares que ele já conhece.
export function ruaDoJogador(maps, id) {
  const m = maps.find(x => x.id === id), r = m && predioDe(maps, id).find(x => x.id === raizDe(m)); if (!r || r.fechado || r.kind === 'world') return null; const v = [m, ...predioDe(maps, id).filter(x => x !== m && temGrupo(x))], topo = Math.max(0, ...v.map(x => x.nivel || 0)), saiu = v.some(x => x.nivel);
  const f = porFora(maps, r, false); if (!f) return null; const w = r.w, cel = f.predio.find(a => a.n === 0).cel, num = construcoes(f.predio, w, r.h), vis = r.ceu === 'nada' ? new Set() : aVista(num, cel, r); if (!saiu && !vis.size) return null;
  const fica = n => (x, y) => x >= 0 && y >= 0 && x < w && y < r.h && (vis.has(num[y * w + x]) || (saiu && n <= topo)); f.predio = f.predio.map(a => recorta(a, fica(a.n))).filter(a => a.n === 0 || a.cel.includes('1') || comPiso(a)); if (saiu) return f;
  // Construção escondida não deixa pista: nem planta, nem paredes, nem névoa aberta em volta.
  const c0 = f.predio.find(a => a.n === 0).cel, viu = visivel(r).walls; f.fora = [...c0].map(c => (c === '1' ? '0' : '1')).join(''); f.terrain = f.terrain.map((t, i) => (cel[i] === '1' && c0[i] !== '1' ? r.entorno ?? '4' : t)); for (const k in f.walls) if (!(k in viu) && !edgeCells(r, k).some(i => c0[i] === '1')) delete f.walls[k];
  if (r.fogOn) f.fog = f.fog.map((q, i) => { if (q !== '1' || r.fog[i] === '1') return q; const x = i % w, y = (i / w) | 0; for (let b = Math.max(0, y - 1); b <= Math.min(r.h - 1, y + 1); b++) for (let a = Math.max(0, x - 1); a <= Math.min(w - 1, x + 1); a++) if (c0[b * w + a] === '1') return '1'; return '0'; }); return f;
}
// Canto livre dentro de uma sala, perto de um ponto, para uma escada nova.
export function cantoLivre(m, px, py, so = null) {
  const fora = foraDasSalas(m), usado = new Set(m.items.filter(i => (i.type === 'obj' || i.type === 'token') && !NA_PAREDE.has(i.k)).map(i => Math.floor(i.y) * m.w + Math.floor(i.x))); let best = null, nota = -1e9;
  for (let i = 0; i < fora.length; i++) { if (fora[i] || usado.has(i) || (so && !so.has(i)) || ' 56'.includes(m.terrain[i])) continue; const x = i % m.w, y = (i / m.w) | 0, l = [`h,${x},${y}`, `h,${x},${y + 1}`, `v,${x},${y}`, `v,${x + 1},${y}`].map(k => m.walls[k]).filter(Boolean); const s = Math.min(2, l.length) * 3 - (l.some(ehPorta) ? 8 : 0) - Math.hypot(x + 0.5 - px, y + 0.5 - py) * 0.5; if (s > nota) { nota = s; best = { x: x + 0.5, y: y + 0.5 }; } } return best;
}

// ---------- operações (cada uma devolve a inversa, para o desfazer) ----------
export function applyOp(m, op) {
  if (!op || typeof op !== 'object') return null;
  switch (op.o) {
    case 'cells': {
      const arr = op.l === 'fog' ? m.fog : op.l === 'terrain' ? m.terrain : null;
      if (!arr || !Array.isArray(op.c)) return null;
      const inv = [];
      for (const e of op.c) {
        if (!Array.isArray(e)) continue;
        const [i, v] = e;
        if (!Number.isInteger(i) || i < 0 || i >= arr.length) continue;
        if (op.l === 'fog' ? v !== '0' && v !== '1' : !TERR_OK.has(v)) continue;
        if (arr[i] !== v) { inv.push([i, arr[i]]); arr[i] = v; }
      }
      return { o: 'cells', l: op.l, c: inv.reverse() };
    }
    case 'walls': {
      if (!Array.isArray(op.c)) return null;
      const inv = [];
      for (const e of op.c) {
        if (!Array.isArray(e) || typeof e[0] !== 'string' || !edgeOk(m, e[0]) || !(Number.isInteger(e[1]) && e[1] >= 0 && e[1] <= MAX_PAREDE)) continue;
        const old = m.walls[e[0]] || 0;
        if (old === e[1]) continue;
        inv.push([e[0], old]);
        if (e[1]) m.walls[e[0]] = e[1]; else delete m.walls[e[0]];
      }
      return { o: 'walls', c: inv.reverse() };
    }
    case 'put': {
      const it = cleanItem(op.item);
      if (!it) return null;
      const i = m.items.findIndex(x => x.id === it.id);
      if (i >= 0) { const old = m.items[i]; m.items[i] = it; return { o: 'put', item: old }; }
      if (m.items.length >= 5000) return null;
      m.items.push(it);
      return { o: 'del', id: it.id };
    }
    case 'del': {
      const i = m.items.findIndex(x => x.id === op.id);
      return i < 0 ? null : { o: 'put', item: m.items.splice(i, 1)[0] };
    }
    case 'meta': {
      const p = cleanMeta(op.p), old = {};
      for (const k of Object.keys(p)) { old[k] = m[k]; m[k] = p[k]; }
      return { o: 'meta', p: old };
    }
    case 'full': {
      const c = cleanMap({ ...op.map, id: m.id });
      if (!c) return null;
      const old = pack({ ...m });
      Object.assign(m, c);
      return { o: 'full', map: old };
    }
    case 'multi': {
      if (!Array.isArray(op.ops)) return null;
      return { o: 'multi', ops: op.ops.slice(0, 20000).filter(x => x?.o !== 'multi').map(x => applyOp(m, x)).filter(Boolean).reverse() };
    }
  }
  return null;
}

// Mudanças na campanha feitas pelo mestre.
export function applyRoom(room, msg) {
  switch (msg.t) {
    case 'op': { const m = room.maps.find(x => x.id === msg.map); return m ? applyOp(m, msg.op) : null; }
    case 'addMap': {
      const m = cleanMap(msg.map);
      if (!m) return false; delete m.predio; delete m.fora; // só existem na visão do jogador
      const i = room.maps.findIndex(x => x.id === m.id);
      if (i >= 0) room.maps[i] = m; else if (room.maps.length < LIMITE) room.maps.push(m); else return false;
      return true;
    }
    case 'delMap':
      room.maps = room.maps.filter(x => x.id !== msg.id);
      if (room.live === msg.id) room.live = null;
      return true;
    case 'live': room.live = room.maps.some(x => x.id === msg.id) ? msg.id : null; return true;
    case 'rename': room.name = str(msg.name, 60) || 'Campanha'; return true;
  }
  return false;
}

export function resized(m, w, h) {
  w = Math.round(num(w, 5, MAX_SIDE, m.w)); h = Math.round(num(h, 5, MAX_SIDE, m.h));
  const n = { ...m, w, h, terrain: [], fog: [], walls: {} };
  const empty = m.kind === 'world' ? 'a' : ' ';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const inside = x < m.w && y < m.h, i = y * m.w + x;
    n.terrain.push(inside ? m.terrain[i] : empty); n.fog.push(inside ? m.fog[i] : '0');
  }
  for (const k in m.walls) if (edgeOk(n, k)) n.walls[k] = m.walls[k];
  return pack(n);
}

// ---------- o que os jogadores podem receber ----------
export function visibleMap(m, maps = [m]) {
  if (m.fechado && m.kind !== 'world') { const f = porFora(maps, m, false); if (f) return f; }
  return visivel(m);
}
function visivel(m) {
  const seen = (x, y) => {
    x = Math.floor(x); y = Math.floor(y);
    return x >= 0 && y >= 0 && x < m.w && y < m.h && (!m.fogOn || m.fog[y * m.w + x] === '1');
  };
  const seenBox = (x, y, s) => {
    const r = Math.max(0, s / 2 - 0.01);
    for (let v = Math.floor(y - r); v <= Math.floor(y + r); v++) for (let u = Math.floor(x - r); u <= Math.floor(x + r); u++) if (seen(u, v)) return true;
    return false;
  };
  const out = { ...m, terrain: m.terrain.map((t, i) => (!m.fogOn || m.fog[i] === '1' ? t : ' ')), fog: [...m.fog], walls: {}, items: [] }; delete out.nomes;
  for (const k in m.walls) {
    if (!m.fogOn || edgeCells(m, k).some(i => m.fog[i] === '1')) out.walls[k] = m.walls[k] === WALL.SECRETA ? vizinha(m, k) : m.walls[k];
  }
  // O jogador não recebe as paredes escondidas, então o que é céu aberto vai calculado, só para o que ele vê.
  if (m.fogOn) { const f = foraDasSalas(m), v = m.fog.map((s, i) => (s === '1' && f[i] ? '1' : '0')); for (const { key } of aberturas(m, f)) { const c = edgeCells(m, key); if (c.some(i => m.fog[i] === '1')) for (const i of c) if (f[i]) v[i] = '1'; } out.fora = v.join(''); }
  for (const it of m.items) {
    if (it.hidden || it.k === 'achado') continue; // item escondido é marca do mestre
    const pub = { ...it, note: '' }; delete pub.vai; delete pub.itens; if (!pub.dono) delete pub.ficha; // o outro andar, o elenco do mestre e os itens guardados são segredo
    if (it.type === 'path') {
      let run = [], n = 0;
      const flush = () => { if (run.length > 1) out.items.push({ ...pub, id: it.id + n++, pts: run }); run = []; };
      for (const p of it.pts) if (seen(p[0], p[1])) run.push(p); else flush();
      flush();
    } else if (it.type === 'token' ? it.pc || seenBox(it.x, it.y, it.s)
      : it.type === 'area' ? it.owner !== 'gm' || seen(it.x, it.y) || seen(it.x - 0.01, it.y - 0.01)
      : it.type === 'text' || NA_PAREDE.has(it.k) ? seen(it.x, it.y) : seenBox(it.x, it.y, it.s)) out.items.push(pub);
  }
  return out;
}
export const isSeen = (m, x, y) => {
  x = Math.floor(x); y = Math.floor(y);
  return x >= 0 && y >= 0 && x < m.w && y < m.h && (!m.fogOn || m.fog[y * m.w + x] === '1');
};

// ---------- medidas ----------
export function distCells(m, a, b) {
  const dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y);
  if (m.diag === 'cheb') return Math.max(dx, dy);
  if (m.diag === 'alt') return Math.max(dx, dy) + Math.floor(Math.min(dx, dy) / 2);
  return Math.hypot(dx, dy);
}
export const fmt = (m, cells) => `${(Math.round(cells * m.scale * 10) / 10).toLocaleString('pt-BR')} ${m.unit}`;

// Forma da área e casas atingidas (a casa conta quando o centro está dentro).
export function areaShape(m, a) {
  const dx = a.tx - a.x, dy = a.ty - a.y;
  const len = Math.max(1, Math.round(a.shape === 'cubo' ? Math.max(Math.abs(dx), Math.abs(dy)) : Math.hypot(dx, dy)));
  const ang = Math.atan2(dy, dx), c = Math.cos(ang), s = Math.sin(ang);
  const rot = (u, v) => [a.x + u * c - v * s, a.y + u * s + v * c];
  let poly = null, inside;
  if (a.shape === 'circulo') inside = (x, y) => Math.hypot(x - a.x, y - a.y) <= len + 1e-6;
  else if (a.shape === 'cubo') {
    const sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1;
    const x0 = Math.min(a.x, a.x + sx * len), y0 = Math.min(a.y, a.y + sy * len);
    poly = [[x0, y0], [x0 + len, y0], [x0 + len, y0 + len], [x0, y0 + len]];
    inside = (x, y) => x >= x0 && y >= y0 && x <= x0 + len && y <= y0 + len;
  } else {
    const cone = a.shape === 'cone';
    poly = cone ? [[a.x, a.y], rot(len, -len / 2), rot(len, len / 2)] : [rot(0, -0.5), rot(len, -0.5), rot(len, 0.5), rot(0, 0.5)];
    inside = (x, y) => {
      const u = (x - a.x) * c + (y - a.y) * s, v = -(x - a.x) * s + (y - a.y) * c, e = 1e-6;
      return u >= -e && u <= len + e && Math.abs(v) <= (cone ? u / 2 : 0.5) + e;
    };
  }
  const cells = [], R = len * 1.5 + 1;
  for (let y = Math.max(0, Math.floor(a.y - R)); y < Math.min(m.h, a.y + R); y++)
    for (let x = Math.max(0, Math.floor(a.x - R)); x < Math.min(m.w, a.x + R); x++) if (inside(x + 0.5, y + 0.5)) cells.push([x, y]);
  return { len, poly, cells };
}

// Casas ligadas a (x,y), parando em paredes, portas fechadas e no fim do piso.
export function flood(m, x, y, sameTerrain = false) {
  if (x < 0 || y < 0 || x >= m.w || y >= m.h) return [];
  const start = m.terrain[y * m.w + x], seen = new Uint8Array(m.w * m.h), out = [], q = [[x, y]];
  const open = k => !m.walls[k] || LIVRES.has(m.walls[k]);
  seen[y * m.w + x] = 1;
  while (q.length) {
    const [a, b] = q.pop();
    out.push(b * m.w + a);
    for (const [u, v, k] of [[a + 1, b, `v,${a + 1},${b}`], [a - 1, b, `v,${a},${b}`], [a, b + 1, `h,${a},${b + 1}`], [a, b - 1, `h,${a},${b}`]]) {
      if (u < 0 || v < 0 || u >= m.w || v >= m.h) continue;
      const i = v * m.w + u, t = m.terrain[i];
      if (seen[i] || !open(k) || (sameTerrain ? t !== start : (t === ' ') !== (start === ' '))) continue;
      seen[i] = 1; q.push([u, v]);
    }
  }
  return out;
}

// ---------- pedidos dos jogadores, conferidos pela página do mestre ----------
export const facing = (a, b) => (Math.hypot(b.x - a.x, b.y - a.y) < 0.1 ? a.r || 0 : Math.round(Math.atan2(b.x - a.x, b.y - a.y) * 180 / Math.PI));
// O jogador só move o token que está no nome dele. Sem dono, só o mestre move.
export const podeMover = (i, id) => i?.type === 'token' && !!i.pc && !i.hidden && !!id && i.dono === id;
// Porta que este jogador alcança: à vista dele e a até duas casas de um personagem dele. A secreta não conta como porta.
export const ALCANCE = 2.6;
export function alcancaPorta(m, id, k) {
  if (typeof k !== 'string' || !has(m.walls, k)) return false; const v = m.walls[k]; if (v === WALL.SECRETA || !(VIRA[v] || TRANCA[v]) || (m.fogOn && !edgeCells(m, k).some(i => m.fog[i] === '1'))) return false;
  const [d, a, b] = k.split(','), x = +a + (d === 'h' ? 0.5 : 0), y = +b + (d === 'h' ? 0 : 0.5); return m.items.some(i => podeMover(i, id) && Math.hypot(i.x - x, i.y - y) <= ALCANCE + Math.max(0, (i.s || 1) - 1) / 2);
}
export function playerOp(map, owner, who, m) {
  if (!m || m.map !== map.id) return null;
  if (m.t === 'move') {
    const it = map.items.find(i => i.id === m.id);
    if (!podeMover(it, owner) || !Number.isFinite(m.x) || !Number.isFinite(m.y)) return null;
    const to = { x: Math.min(map.w, Math.max(0, m.x)), y: Math.min(map.h, Math.max(0, m.y)) };
    return { o: 'put', item: { ...it, ...to, r: Number.isFinite(m.r) ? m.r % 360 : facing(it, to) } }; // r: o jogador girou pelo teclado
  }
  if (m.t === 'porta') return alcancaPorta(map, owner, m.k) && VIRA[map.walls[m.k]] ? { o: 'walls', c: [[m.k, VIRA[map.walls[m.k]]]] } : null; // trancada: só o mestre
  if (m.t === 'pose') { const it = map.items.find(i => i.id === m.id); return podeMover(it, owner) && typeof m.pose === 'string' && has(POSES, m.pose) ? { o: 'put', item: { ...it, pose: m.pose } } : null; }
  if (m.t === 'area') { // só as que já estavam na cena: hoje a área some ao soltar
    const it = cleanItem({ ...m.item, type: 'area', owner, who, hidden: false, note: '' }), old = it && map.items.find(i => i.id === it.id);
    return it && old?.type === 'area' && old.owner === owner ? { o: 'put', item: it } : null;
  }
  if (m.t === 'delArea') { const it = map.items.find(i => i.id === m.id); return it?.type === 'area' && it.owner === owner ? { o: 'del', id: it.id } : null; }
  return null;
}
