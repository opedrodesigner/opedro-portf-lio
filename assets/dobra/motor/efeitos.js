// Efeitos que o mestre põe num personagem. Só marcam: não mudam regra nenhuma. Aparecem acima do boneco, com ícone e nome.
// chave: [nome, cor do ícone, desenho em 24 × 24, só traço]
const CONDICOES = {
  agarrado: ['Agarrado', '#E8B27A', 'M7 12V7.500a1.500 1.500 0 0 1 3 0V11V5.500a1.500 1.500 0 0 1 3 0V11V6.500a1.500 1.500 0 0 1 3 0V12V9a1.500 1.500 0 0 1 3 0v5.500a6 6 0 0 1-6 6h-1.500a6 6 0 0 1-4.800-2.400L4 14.500a1.600 1.600 0 0 1 2.500-2z'],
  amedrontado: ['Amedrontado', '#C9A6FF', 'M5 20V11a7 7 0 0 1 14 0v9l-2.300-2-2.400 2-2.300-2-2.300 2-2.400-2zM9.500 10v1M14.500 10v1M11 14.500h2'],
  atordoado: ['Atordoado', '#FFD95E', 'M12 3.500l2.500 5.300 5.800.7-4.300 4 1.100 5.800L12 16.500l-5.100 2.800L8 13.500l-4.300-4 5.800-.7z'],
  caido: ['Caído', '#D9CDB8', 'M12 4v10M7.500 9.500L12 14l4.500-4.500M4 19.500h16'],
  cego: ['Cego', '#D9CDB8', 'M3 12s3.500-6 9-6 9 6 9 6-3.500 6-9 6-9-6-9-6zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM4.500 4l15 16'],
  confuso: ['Confuso', '#FF9ED2', 'M8.500 9a3.500 3.500 0 1 1 5.500 2.900c-1.300.9-2 1.600-2 3.100M12 19v.01'],
  dormindo: ['Dormindo', '#9CC4FF', 'M4 6h7l-7 8h7M14 12h6l-6 7h6'],
  enfeiticado: ['Enfeitiçado', '#FF8FB8', 'M12 20S4 15 4 9.300A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300C20 15 12 20 12 20z'],
  exausto: ['Exausto', '#D9CDB8', 'M3.500 8.500h14v8h-14zM20.500 11v3M6.500 11.500v2'],
  impedido: ['Impedido', '#E8B27A', 'M10 14l4-4M8.500 11L6 13.500a3.200 3.200 0 0 0 4.500 4.500L13 15.500M11 8.500L13.500 6a3.200 3.200 0 0 1 4.500 4.500L15.500 13'],
  incapacitado: ['Incapacitado', '#FF9B85', 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM6.500 6.500l11 11'],
  inconsciente: ['Inconsciente', '#9CC4FF', 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM7.800 9l2.400 2.400M10.200 9l-2.400 2.400M13.800 9l2.400 2.400M16.200 9l-2.400 2.400M9.500 15.500h5'],
  lento: ['Lento', '#A9D6E5', 'M7 4h10M7 20h10M8 4c0 4 4 5 4 8s-4 4-4 8M16 4c0 4-4 5-4 8s4 4 4 8'],
  paralisado: ['Paralisado', '#FFE36E', 'M13.500 3.500L6 13.500h5.500L10.500 20.500 18 10.500h-5.500z'],
  petrificado: ['Petrificado', '#C3C9C0', 'M8 5l7-1 5 6-1.500 8L9 20l-5-6zM8 5l3 6 9-1M11 11l-2 9'],
  silenciado: ['Silenciado', '#D9CDB8', 'M4 5h16v11h-8l-4 4v-4H4zM9.500 8.500l5 4.500M14.500 8.500l-5 4.500'],
  surdo: ['Surdo', '#D9CDB8', 'M7.500 10a4.500 4.500 0 0 1 9 0c0 3.500-3 4-3 6.500a2.700 2.700 0 0 1-5 1.200M10.500 10.500a1.700 1.700 0 0 1 3.200-.8M4 4l16 16'],
};
const DANOS = {
  amaldicoado: ['Amaldiçoado', '#C58BFF', 'M6 16.500A7.500 7.500 0 1 1 18 16.500h-2V20H8v-3.500zM9.300 10.500v1.500M14.700 10.500v1.500M12 14v.5M11 20v-2M13 20v-2'],
  congelado: ['Congelado', '#8FE3FF', 'M12 3.500v17M4.600 7.700l14.800 8.600M19.400 7.700L4.600 16.300M9.500 5l2.500 2 2.500-2M9.500 19l2.500-2 2.500 2'],
  eletrocutado: ['Eletrocutado', '#7FD0FF', 'M9.500 3.500L5 11.500h4L7 19M17.500 5L13 12.500h4L14.500 20.500'],
  chamas: ['Em chamas', '#FF9A4C', 'M12 3.500c.5 3.500 6 5.500 6 11a6 6 0 0 1-12 0c0-2.500 1.500-3.800 2-5.500 1.500.5 2 1.500 2 2.500 1.500-1.500 2.500-4.500 2-8zM12 20.500a2.500 2.500 0 0 1-2.500-2.500c0-1.500 1.500-2 2.500-3.500 1 1.500 2.500 2 2.500 3.500a2.500 2.500 0 0 1-2.500 2.500z'],
  envenenado: ['Envenenado', '#9BE36B', 'M10 4h4M10.500 4v5L5.800 17a2.300 2.300 0 0 0 2 3.500h8.400a2.300 2.300 0 0 0 2-3.500L13.500 9V4M8 14h8M11 17v.01M14 17.500v.01'],
  sangrando: ['Sangrando', '#FF6B6B', 'M12 3.500s6 6.500 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11zM9 14.500a3 3 0 0 0 3 3'],
};
const AJUDAS = {
  abencoado: ['Abençoado', '#FFE9A3', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400'],
  acelerado: ['Acelerado', '#B8E56C', 'M5 6l6 6-6 6M12.500 6l6 6-6 6'],
  concentrado: ['Concentrado', '#9CC4FF', 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 2.500V7M12 17v4.500M2.500 12H7M17 12h4.500M12 12v.01'],
  curando: ['Regenerando', '#7FE0A8', 'M9.500 4h5v5.500H20v5h-5.500V20h-5v-5.500H4v-5h5.500z'],
  enfurecido: ['Enfurecido', '#FF7A59', 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM7.500 8.500l3 2M16.500 8.500l-3 2M8.500 16a4 4 0 0 1 7 0M9.500 12v.01M14.500 12v.01'],
  inspirado: ['Inspirado', '#FFD95E', 'M9 18V6.500L19 4.500V16M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z'],
  invisivel: ['Invisível', '#CFE8FF', 'M8 4.500A8 8 0 0 1 12 4M15.500 4.800a8 8 0 0 1 3.200 2.800M20 11v2M18.700 16.400a8 8 0 0 1-3.200 2.800M12 20a8 8 0 0 1-4-.5M5.300 16.400A8 8 0 0 1 4 13M4 10.500a8 8 0 0 1 1.300-2.900M9.500 10.500v1M14.500 10.500v1'],
  protegido: ['Protegido', '#8FC7FF', 'M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6z'],
  voando: ['Voando', '#CFE8FF', 'M3.500 8.500h10a2.500 2.500 0 1 0-2.500-2.500M3.500 12.500h14.500a2.500 2.500 0 1 1-2.500 2.500M3.500 16.500h7a2 2 0 1 1-2 2'],
};
export const GRUPOS_FX = [['Condições', CONDICOES], ['Dano e maldição', DANOS], ['A favor', AJUDAS]];
export const EFEITOS = Object.freeze({ __proto__: null, ...CONDICOES, ...DANOS, ...AJUDAS });
export const MAX_EFEITOS = 6; // por personagem: mais que isso cobre a cena
export const cleanEfeitos = l => (Array.isArray(l) ? [...new Set(l)].filter(k => typeof k === 'string' && k in EFEITOS).slice(0, MAX_EFEITOS) : []);
export const troca = (l, k) => cleanEfeitos((l || []).includes(k) ? l.filter(x => x !== k) : [...(l || []), k]);
