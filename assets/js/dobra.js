/* opedro. — Portfolio 3.0 · case da Dobra
   Os componentes da Home da Dobra (comparação, conversa e fitas) adaptados para o case,
   mais as duas peças 3D, que só carregam quando a pessoa chega perto (vulto) ou pede (estúdio). */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calma = matchMedia('(prefers-reduced-motion: reduce)').matches, HOME = 'assets/dobra/home/';
const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const varias = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

/* seletor segmentado: marca o botão e avisa */
function seg(no, faz) {
  const bs = $$('button', no), marca = v => bs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
  bs.forEach(b => b.addEventListener('click', () => { marca(b.dataset.v); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); faz(b.dataset.v); })); return marca;
}
const olha = (no, f, op = { threshold: .15 }) => new IntersectionObserver(l => f(l[l.length - 1].isIntersecting), op).observe(no);

/* imagens recortadas a zero não contam como visíveis para o carregamento tardio: baixam quando a seção chega perto */
const adianta = (no, l) => olha(no, v => { if (v) l.forEach(i => { i.loading = 'eager'; }); }, { rootMargin: '600px 0px' });

/* ---------- O vulto: carrega perto da tela e para quando sai dela */
{
  const c = $('.cena3'), palco = $('.cena3__palco'); let api = null, vista = false, pede = false;
  $('[data-gira="-1"]', c).onclick = () => api?.gira(.5); $('[data-gira="1"]', c).onclick = () => api?.gira(-.5); $('[data-zoom="1"]', c).onclick = () => api?.zoom(.8); $('[data-zoom="-1"]', c).onclick = () => api?.zoom(1.25);
  olha(c, async v => { if (!v || pede) return; pede = true; try { const m = await import('../dobra/vulto/cena.js'); api = m.abre(palco, { calma }); api.roda(vista); $('canvas', palco).setAttribute('aria-hidden', 'true'); setTimeout(() => c.classList.add('pronta'), 200); } catch (e) { console.warn('A cena 3D não abriu', e); $('.cena3__pe').hidden = true; } }, { rootMargin: '500px 0px' });
  olha(c, v => { vista = v; api?.roda(v); }, { threshold: 0 });
}

/* ---------- Mini estúdio */
{
  const T = {
    moveis: [['mesa_redonda', 'Mesa redonda'], ['mesa_comprida', 'Mesa comprida'], ['cadeira', 'Cadeira'], ['poltrona', 'Poltrona'], ['sofa', 'Sofá'], ['cama', 'Cama'], ['estante', 'Estante'], ['piano', 'Piano'], ['tapete_redondo', 'Tapete'], ['relogio', 'Relógio'], ['balcao', 'Balcão'], ['barril', 'Barril']],
    luzes: [['fogueira', 'Fogueira'], ['tocha', 'Tocha'], ['velas', 'Velas'], ['candelabro', 'Candelabro'], ['lampiao', 'Lampião'], ['braseiro', 'Braseiro'], ['poste', 'Poste'], ['cristais', 'Cristais']],
    oculto: [['ritual', 'Ritual'], ['obelisco', 'Obelisco'], ['portal', 'Portal'], ['altar', 'Altar'], ['tentaculos', 'Tentáculos'], ['caixao', 'Caixão'], ['estatua', 'Estátua'], ['ossos', 'Ossos'], ['fungos', 'Fungos'], ['bau_ouro', 'Baú de ouro']],
    fora: [['arvore', 'Árvore'], ['pinheiro', 'Pinheiro'], ['arvore_seca', 'Árvore seca'], ['arbusto', 'Arbusto'], ['flores', 'Flores'], ['rocha', 'Rocha'], ['poco', 'Poço'], ['fonte', 'Fonte'], ['barraca', 'Barraca'], ['placa', 'Placa']],
    gente: [['cavaleiro', 'Cavaleiro'], ['mago', 'Mago'], ['ladino', 'Ladino'], ['cacadora', 'Caçadora'], ['arqueiro', 'Arqueira'], ['anao', 'Anão'], ['orc', 'Orc'], ['barbaro', 'Bárbaro'], ['osso_guerreiro', 'Esqueleto'], ['vulto', 'Vulto']],
  };
  const SP = [...T.moveis, ...T.luzes, ...T.oculto, ...T.fora, ...T.gente].map(x => x[0]); // mesma ordem de thumbs.webp
  const r = $('.est'), palco = $('.est__palco', r), pecas = $('.est__pecas', r), msg = $('.est__msg', r), sel = $('.est__sel', r), capa = $('.est__abre', r), bAbre = $('[data-abre]', r); let api = null, vista = false, aba = 'moveis', nome = '';
  const diz = t => { msg.textContent = t; }, liga = v => { $$('.peca,.est__campo button,.est__fim button', r).forEach(b => { b.disabled = !v; }); };
  const lista = t => { aba = t; pecas.replaceChildren(...T[t].map(([k, n]) => { const i = SP.indexOf(k), b = el(`<button type="button" class="peca"><i style="--c:${i % 10};--l:${Math.floor(i / 10)}"></i><span>${n}</span></button>`); b.disabled = !api; b.onclick = () => { nome = n; diz(api.poe(k, aba === 'gente' ? 'gente' : 'obj') ? `${n} na cena. Arraste para mudar de lugar.` : 'A cena chegou ao limite. Tire alguma coisa para colocar outra.'); }; return b; })); };
  seg($('[data-abas]', r), lista); lista('moveis');
  $$('.cor-d', r).forEach(b => { b.onclick = () => { $$('.cor-d', r).forEach(x => x.setAttribute('aria-pressed', String(x === b))); api.fogo(b.dataset.cor); diz('Cor do fogo trocada em toda a cena.'); }; });
  const hora = seg($('[data-hora]', r), v => api.ceu(v)), volta = $('[data-desfaz]', r);
  for (const [k, f] of Object.entries({ gira: () => api.gira(), maior: () => api.tamanho(1.2), menor: () => api.tamanho(1 / 1.2), tira: () => { api.tira(); diz('Tirado da cena.'); }, esq: () => api.roda360(.4), dir: () => api.roda360(-.4), perto: () => api.zoom(.85), longe: () => api.zoom(1.18), desfaz: () => { const c = api.desfaz(); if (c) hora(c); diz('Desfeito.'); }, zera: () => { api.zera(); hora('noite'); $$('.cor-d', r).forEach((x, i) => x.setAttribute('aria-pressed', String(!i))); diz('Taverna de volta ao começo.'); } })) $$(`[data-${k}]`, r).forEach(b => { b.onclick = f; });
  $('[data-foto]', r).onclick = async () => { try { const b = await api.foto('assets/dobra/marca/logo-branco.svg'), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'minha-cena-na-dobra.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); diz('Foto salva no seu aparelho.'); } catch (e) { console.warn(e); diz('Não deu para salvar a foto neste navegador.'); } };
  palco.addEventListener('keydown', e => { const p = { ArrowLeft: [-.5, 0], ArrowRight: [.5, 0], ArrowUp: [0, -.5], ArrowDown: [0, .5] }[e.key]; if (!api || sel.hidden) return; if (p) { e.preventDefault(); api.anda(...p); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); api.tira(); } });
  bAbre.onclick = async () => {
    bAbre.disabled = true; bAbre.textContent = 'Acendendo as tochas…';
    try {
      await new Promise(f => setTimeout(f, 60)); const m = await import('../dobra/estudio.js');
      api = await m.abre(palco, { calma, muda: u => { sel.hidden = !u.sel; volta.disabled = !u.desfaz; } }); window.estudio = api;
      api.roda(vista); capa.hidden = true; $('.est__vista', r).style.backgroundImage = 'none'; $('.est__cam', r).hidden = false; liga(true); volta.disabled = true; palco.tabIndex = 0; palco.focus({ preventScroll: true }); diz('Escolha uma peça para colocar na taverna.');
    } catch (e) { console.warn('O estúdio não abriu', e); $('p', capa).textContent = 'Este navegador não conseguiu abrir o estúdio em 3D.'; bAbre.hidden = true; }
  };
  liga(false); olha(r, v => { vista = v; api?.roda(v); }, { threshold: 0 }); void nome;
}

/* ---------- Prédio */
{
  const TX = { telhado: 'De fora, só o prédio e as janelas acesas. É o que o grupo vê antes de entrar.', inteiras: 'As paredes ficam inteiras. Bom para mostrar a cena, ruim para enxergar o que está perto da câmera.', recorte: 'As paredes da frente abaixam sozinhas e as do fundo ficam. É o jeito padrão de montar e de jogar.', baixas: 'Todas as paredes viram uma mureta, para arrumar os móveis sem nada na frente.', cima: 'O andar de cima abre sobre o térreo, no mesmo lugar do mapa. Escada, janela e parede continuam alinhadas.' };
  const fs = $$('.predio img'), p = $('.predio__pe p'); seg($('.predio__pe .dseg'), v => { fs.forEach(f => { f.classList.toggle('on', f.dataset.v === v); f.setAttribute('aria-hidden', String(f.dataset.v !== v)); }); p.textContent = TX[v]; }); p.textContent = TX.recorte;
}

/* ---------- Mestre e jogador: balança sozinho até a pessoa pegar */
{
  const no = $('.compara'), r = $('input', no); let solta = calma, vista = false, anda = false, t0 = 0;
  const poe = () => { solta = true; no.style.setProperty('--x', r.value + '%'); }; r.oninput = poe; r.onpointerdown = r.onfocus = () => { solta = true; };
  const q = t => { if (solta || !vista) { anda = false; return; } t0 ||= t; const x = 62 + 20 * Math.sin((t - t0) / 1500); r.value = x; no.style.setProperty('--x', x + '%'); requestAnimationFrame(q); };
  olha(no, v => { vista = v; if (v && !anda) { anda = true; requestAnimationFrame(q); } });
}

/* ---------- Fitas de objetos */
{
  const F = [[1474, 1524, 1234], [1479, 1483, 1158]], no = $('.fitas');
  no.innerHTML = F.map((l, n) => `<div class="fita" style="--soma:${l.reduce((a, b) => a + b)}">${[0, 1].map(() => l.map((w, i) => `<img alt="" width="${w}" height="240" style="--w:${w}" data-fita="fita-${n + 1}-${i + 1}">`).join('')).join('')}</div>`).join('');
  let foi = false; olha(no, v => { if (v && !foi) { foi = true; $$('[data-fita]', no).forEach(i => { i.src = `${HOME}${i.dataset.fita}.webp`; }); } }, { rootMargin: '100% 0px' });
}

/* ---------- Conversa com o Claude */
{
  const P = [
    ['Faz uma taverna na beira da estrada, com quartos em cima e um porão com segredo.', 'Pronto. A Taverna do Corvo tem três andares, e no porão há uma sala que o taverneiro nega existir.'],
    ['Agora um templo abandonado no meio da floresta.', 'Feito. Vitrais inteiros, colunas em pé e o mato já entrando.'],
    ['Põe uma cripta embaixo dele, com um obelisco que brilha.', 'A cripta está no subsolo. O obelisco divide a sala com um baú e uma armadilha.'],
  ];
  const no = $('.conversa'), fotos = $$('.mapa-c img', no), pede = $('.fala-p', no), resp = $('.fala-c', no); let i = -1, solta = false, T = 0, vista = false;
  const marca = seg($('.dseg', no), v => { solta = true; mostra(+v); });
  const fim = () => { resp.classList.add('on'); fotos.forEach((f, k) => { f.classList.toggle('on', k === i); f.setAttribute('aria-hidden', String(k !== i)); }); clearTimeout(T); if (!solta && !calma && vista) T = setTimeout(() => mostra((i + 1) % P.length), 6500); };
  function mostra(n) {
    clearTimeout(T); i = n; marca(String(n)); const [p, a] = P[n]; pede.innerHTML = `<span class="inteira">${p}</span><span aria-hidden="true"></span>`; const l = pede.lastChild; resp.textContent = a; resp.classList.remove('on');
    if (calma) { l.textContent = p; return fim(); } let c = 0; const digita = () => { c = Math.min(p.length, c + 2); l.textContent = p.slice(0, c); T = setTimeout(c < p.length ? digita : fim, c < p.length ? 34 : 380); }; digita();
  }
  adianta(no, fotos);
  olha(no, v => { vista = v; if (v && i < 0) mostra(0); else if (v && !solta && resp.classList.contains('on')) fim(); else if (!v && resp.classList.contains('on')) clearTimeout(T); });
}

/* ---------- Três jeitos de criar um token */
{
  const pecas = $$('.mv-peca img'), carta = $('.carta-2d'), glb = $('.mv-glb'), [a, b] = $$('.modo .dseg');
  seg(a, v => pecas.forEach((f, i) => { const on = String(i + 1) === v; f.classList.toggle('on', on); f.setAttribute('aria-hidden', String(!on)); }));
  seg(b, v => carta.classList.toggle('vira', v === 'c')); $('input', glb).oninput = e => glb.style.setProperty('--m', e.target.value + '%');
}

/* ---------- Design system: a mesa que muda de tema */
{
  const no = $('.mesa-ds'), G = { ana: ['Ana', 'Cavaleira', '#F2A65A', 24, 30], bia: ['Bia', 'Maga', '#CDB4FF', 9, 18], caio: ['Caio', 'Arqueiro', '#7CC4F2', 21, 22], orc: ['Orc', 'Inimigo', '#FF7A66', 5, 32] }, ordem = Object.keys(G), tk = $$('.mt', no); let quem = 'ana', vez = 0;
  const pinta = () => { const [n, p, c, v, m] = G[quem], critico = v / m <= .25; $('.mp-quem', no).style.setProperty('--tom', c); $('.mp-quem b', no).textContent = n; $('.mp-quem span', no).textContent = p;
    $('.mp-vida p', no).innerHTML = `<span>Vida: ${v === 0 ? 'Caído' : critico ? 'Crítico' : v / m <= .5 ? 'Ferido' : 'Inteiro'}</span><b>${v} / ${m}</b>`; $('.mp-vida', no).classList.toggle('critico', critico); $('.mp-barra', no).style.setProperty('--v', v / m * 100 + '%'); tk.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tk === quem))); };
  const passa = () => { quem = ordem[vez]; $('.mp-vez', no).textContent = `Vez de ${G[quem][0]}`; pinta(); };
  tk.forEach(b => { b.onclick = () => { quem = b.dataset.tk; pinta(); }; }); $$('[data-d]', no).forEach(b => { b.onclick = () => { const g = G[quem]; g[3] = Math.max(0, Math.min(g[4], g[3] + 3 * b.dataset.d)); pinta(); }; });
  $('[data-vez]', no).onclick = () => { vez = (vez + 1) % ordem.length; passa(); }; seg($('[data-temas]', no), v => { no.dataset.tema = v; }); seg($('.trilho-ds', no), () => {}); passa();
}

/* ---------- O banco visto por cada papel */
{
  const no = $('.banco'); seg($('.dseg', no), v => { no.dataset.papel = v; $$('small', no).forEach(s => { s.textContent = v === 'mestre' ? s.dataset.m : s.dataset.jg; }); });
}
