/* site-fabrica · agência, composição «crepusculo» (Porto Path, 26/11). Por cima do agencia.js (reservas, álbum) e do motor-parado.js
   (topo, visor): entrar ao aparecer, as palavras que correm, as fotos desencontradas, a foto que se alarga, a colagem presa, divisão a
   divisão, a fita das comodidades, a foto que flutua (Base), os caminhos na planta e «hoje no Porto» (data, hora e pôr do sol, sem
   serviços de fora). */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tm = () => innerWidth <= 760;
  document.documentElement.classList.add('c-js');

  /* ---------- entrar ao aparecer ---------- */
  const rev = $$('[data-rev]');
  if ('IntersectionObserver' in window && !calmo) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    rev.forEach((e) => io.observe(e));
  } else rev.forEach((e) => e.classList.add('vis'));

  /* ---------- o que mexe com o scroll (um só ciclo) ---------- */
  const corre = $$('[data-corre]').map((e) => ({ e, s: +e.dataset.corre, span: e.firstElementChild }));
  const par = $$('[data-par]').map((e) => ({ e, k: +e.dataset.par }));
  const alarga = $$('[data-alarga]');
  const col = $('[data-colagem]');
  const div = $('[data-divisoes]');
  const prog = (el) => { const r = el.getBoundingClientRect(); const d = r.height - innerHeight; return d > 0 ? Math.min(1, Math.max(0, -r.top / d)) : (r.top < 0 ? 1 : 0); };
  let pedido = 0;
  const ciclo = () => {
    pedido = 0;
    const H = innerHeight;
    corre.forEach(({ e, s, span }) => {
      const r = e.getBoundingClientRect();
      if (r.bottom < -100 || r.top > H + 100) return;
      const c = (r.top + r.height / 2 - H / 2) / H;      // -1 … 1 ao atravessar o ecrã
      span.style.setProperty('--x', `${(c * s * (tm() ? 4 : 14)).toFixed(2)}vw`);
    });
    if (!tm()) par.forEach(({ e, k }) => {
      const r = e.getBoundingClientRect();
      if (r.bottom < -200 || r.top > H + 200) return;
      const c = (r.top + r.height / 2 - H / 2) / H;
      e.style.setProperty('--y', `${(c * k * 120).toFixed(1)}px`);
    });
    alarga.forEach((a) => {
      // landing: a cidade abre (q de 1 para 0); Destaque: a foto alarga (q de 0 para 1)
      const p = prog(a);
      const q = a.classList.contains('c-dh') ? Math.min(1, p * 1.35) : Math.max(0, 1 - p * 1.6);
      a.style.setProperty('--q', q.toFixed(4));
    });
    if (col && !tm()) col.style.setProperty('--q', prog(col).toFixed(4));
    if (div && !tm()) {
      const p = prog($('.c-div__pista', div));
      const sl = $$('.c-div__s', div), n = sl.length;
      const pos = p * (n - 1) * 1.12;          // fica um pouco na última
      sl.forEach((s, j) => { if (j) s.style.setProperty('--v', Math.min(1, Math.max(0, (pos - (j - 1)) * 1.25)).toFixed(4)); });
      const at = Math.min(n - 1, Math.max(0, Math.round(pos - .1)));
      $$('.c-div__i li', div).forEach((li) => li.classList.toggle('ativo', at >= +li.dataset.de && at <= +li.dataset.ate));
      const nn = $('[data-div-n]', div);
      if (nn) nn.textContent = String(at + 1).padStart(2, '0');
    }
  };
  const pede = () => { if (!pedido) pedido = requestAnimationFrame(ciclo); };
  if (!calmo) { addEventListener('scroll', pede, { passive: true }); addEventListener('resize', pede); ciclo(); }
  else alarga.forEach((a) => a.style.setProperty('--q', a.classList.contains('c-dh') ? 1 : 0));

  // divisão a divisão: carregar no índice leva à foto dessa divisão
  if (div) $$('[data-vai]', div).forEach((b) => b.addEventListener('click', () => {
    const pista = $('.c-div__pista', div), n = $$('.c-div__s', div).length;
    const alvo = pista.getBoundingClientRect().top + scrollY + (pista.offsetHeight - innerHeight) * ((+b.dataset.vai + .25) / ((n - 1) * 1.12));
    scrollTo({ top: alvo, behavior: 'smooth' });
  }));

  /* ---------- a fita (anda sozinha, pára com o rato, arrasta-se) ---------- */
  $$('[data-corrida]').forEach((f) => {
    let parado = false, arr = null, x0 = 0, s0 = 0, acc = 0;
    const meia = () => f.firstElementChild.offsetWidth;
    f.addEventListener('mouseenter', () => { parado = true; });
    f.addEventListener('mouseleave', () => { parado = false; arr = null; f.classList.remove('arrasta'); });
    f.addEventListener('focusin', () => { parado = true; });
    f.addEventListener('focusout', () => { parado = false; });
    f.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; arr = e.clientX; x0 = e.clientX; s0 = f.scrollLeft; f.classList.add('arrasta'); });
    addEventListener('pointerup', () => { arr = null; f.classList.remove('arrasta'); });
    f.addEventListener('pointermove', (e) => { if (arr === null) return; f.scrollLeft = s0 - (e.clientX - x0); });
    f.addEventListener('touchstart', () => { parado = true; }, { passive: true });
    f.addEventListener('touchend', () => setTimeout(() => { parado = false; }, 1800), { passive: true });
    if (calmo) return;
    const anda = () => {
      if (!parado && f.getBoundingClientRect().top < innerHeight) {
        acc += .45;
        if (acc >= 1) { const d = Math.floor(acc); acc -= d; f.scrollLeft += d; }
      }
      if (f.scrollLeft >= meia()) f.scrollLeft -= meia();
      requestAnimationFrame(anda);
    };
    requestAnimationFrame(anda);
  });

  /* ---------- Base: a foto pequena que flutua (contador e setas) ---------- */
  $$('[data-flut]').forEach((m) => {
    const sl = $$('.c-flut__s', m), n = $('[data-flut-n]', m);
    let i = 0;
    const vai = (d) => { sl[i].classList.remove('ativa'); i = (i + d + sl.length) % sl.length; sl[i].classList.add('ativa'); n.textContent = i + 1; };
    $$('[data-flut-v]', m).forEach((b) => b.addEventListener('click', () => vai(+b.dataset.flutV)));
    if (!calmo && sl.length > 1) {
      let t = setInterval(() => vai(1), 5200);
      m.addEventListener('mouseenter', () => clearInterval(t));
      m.addEventListener('mouseleave', () => { t = setInterval(() => vai(1), 5200); });
    }
  });

  /* ---------- planta: apontar um lugar desenha o caminho a pé ---------- */
  $$('.c-onde__g').forEach((g) => {
    const acende = (k) => {
      $$('.c-rota[data-k], .c-num, .c-lug', g).forEach((e) => e.classList.toggle('ativa', !!k && (e.dataset.k === k || e.dataset.lug === k)));
    };
    $$('.c-lug', g).forEach((l) => {
      l.addEventListener('mouseenter', () => acende(l.dataset.lug));
      l.addEventListener('focus', () => acende(l.dataset.lug));
      l.addEventListener('click', () => acende(l.dataset.lug));
    });
    $$('.c-num', g).forEach((nm) => nm.addEventListener('mouseenter', () => acende(nm.dataset.k)));
    g.addEventListener('mouseleave', () => acende(null));
    // ao aparecer, o primeiro caminho desenha-se sozinho
    const pl = $('.c-planta', g);
    if (pl && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => { if (es[0].isIntersecting) { const l = $('.c-lug', g); if (l && !$('.c-lug.ativa', g)) acende(l.dataset.lug); io.disconnect(); } }, { threshold: .5 });
      io.observe(pl);
    }
  });

  /* ---------- a barra do apartamento: a secção onde se está ---------- */
  const subL = $$('.c-sub__l a');
  if (subL.length) {
    const alvos = subL.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const marca = () => {
      let at = -1;
      alvos.forEach((s, j) => { if (s.getBoundingClientRect().top < innerHeight * .35) at = j; });
      subL.forEach((a, j) => a.classList.toggle('ativo', j === at));
    };
    addEventListener('scroll', marca, { passive: true });
    marca();
  }

  /* ---------- hoje no Porto: o dia, a hora e o pôr do sol (equação do nascer do sol) ---------- */
  const hj = $('[data-hoje]');
  if (hj) {
    const lat = +hj.dataset.lat, lon = +hj.dataset.lon, TZ = 'Europe/Lisbon', R = Math.PI / 180;
    const fmt = (o) => new Intl.DateTimeFormat('pt-PT', { timeZone: TZ, ...o });
    const porSol = (d) => {
      const n = Math.round((d.getTime() / 864e5 + 2440587.5) - 2451545 + .0008);
      const Js = n - lon / 360;
      const M = (357.5291 + .98560028 * Js) % 360;
      const C = 1.9148 * Math.sin(M * R) + .02 * Math.sin(2 * M * R) + .0003 * Math.sin(3 * M * R);
      const L = (M + C + 180 + 102.9372) % 360;
      const Jt = 2451545 + Js + .0053 * Math.sin(M * R) - .0069 * Math.sin(2 * L * R);
      const dec = Math.asin(Math.sin(L * R) * Math.sin(23.44 * R));
      const w = Math.acos((Math.sin(-.833 * R) - Math.sin(lat * R) * Math.sin(dec)) / (Math.cos(lat * R) * Math.cos(dec)));
      return new Date((Jt + w / R / 360 - 2440587.5) * 864e5);
    };
    const poe = () => {
      const d = new Date();
      $('[data-ano]', hj).textContent = fmt({ year: 'numeric' }).format(d);
      $('[data-dia]', hj).textContent = fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(d);
      $('[data-hora]', hj).textContent = fmt({ hour: '2-digit', minute: '2-digit' }).format(d);
      $('[data-sol]', hj).textContent = fmt({ hour: '2-digit', minute: '2-digit' }).format(porSol(d));
      const [h, m] = fmt({ hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).format(d).split(':').map(Number);
      $('.c-relogio__h', hj).style.transform = `rotate(${(h % 12) * 30 + m / 2}deg)`;
      $('.c-relogio__mn', hj).style.transform = `rotate(${m * 6}deg)`;
    };
    poe();
    setInterval(poe, 20000);
  }
  /* ---------- ronda 4 (26/11): o Premium próprio ----------
     Por dentro ([data-portas]): secção presa; cada foto entra da direita como uma porta de correr, ligada ao scroll (a imagem vem a
     40% da velocidade da porta; a anterior recua um pouco à sombra dela). O nome da divisão sobe com a primeira foto dela, no mesmo
     frame; a frase troca a meio; o traço de cada divisão enche com as suas fotos. Cada foto fica parada ~.3 de ecrã; a primeira e a
     última têm a sua paragem antes de a secção prender ou soltar.
     O pátio ([data-cresce]): a moldura abre-se com faixas na cor do fundo que saem para fora (só transform); o fundo passa do papel ao
     violeta; o título e a legenda afastam-se com as faixas e esvaem-se; no fim, a frase e «Ver as fotografias» sobre a foto. */
  const cl = (x) => Math.min(1, Math.max(0, x));
  const suave = (x) => x * x * (3 - 2 * x);
  const pt = $('[data-portas]');
  let PT = null;
  if (pt) {
    const fs = $$('.cp__f', pt);
    const ini = [];
    fs.forEach((f, j) => { const d = +f.dataset.d; if (ini[d] === undefined) ini[d] = j; });
    ini.push(fs.length);
    PT = { fs, ins: fs.map((f) => $('.cp__in', f)), ini, nomes: $$('.cp__nome', pt), frases: $$('.cp__frase', pt), bts: $$('.cp__ind button', pt),
           tracos: $$('.cp__traco > i', pt), n: $('[data-cp-n]', pt), leg: $('[data-cp-leg]', pt), cur: 0, ant: [] };
    const N = fs.length, folga = .7;
    PT.t = () => {
      const r = pt.getBoundingClientRect();
      return cl(-r.top / (pt.offsetHeight - innerHeight)) * (N - 1 + folga) - folga / 2;
    };
    PT.bts.forEach((b) => b.addEventListener('click', () => {
      const t = +b.dataset.ir + .05;
      const p = (t + folga / 2) / (N - 1 + folga);
      scrollTo({ top: pt.getBoundingClientRect().top + scrollY + p * (pt.offsetHeight - innerHeight), behavior: 'smooth' });
    }));
  }
  function portas() {
    if (!PT) return;
    const r = pt.getBoundingClientRect();
    if (r.bottom < -50 || r.top > innerHeight + 50) return;
    const N = PT.fs.length;
    const t = Math.min(N - 1, Math.max(0, PT.t()));
    const a = PT.fs.map((f, j) => { if (!j) return 1; const x = cl((t - (j - 1) - .3) / .7); return calmo ? (x > .5 ? 1 : 0) : suave(x); });
    let cur = 0;
    a.forEach((x, j) => { if (x > .5) cur = j; });
    // escrever (tudo medido acima)
    PT.fs.forEach((f, j) => {
      const nx = a[j + 1] || 0;
      const tx = ((1 - a[j]) * 100 - nx * 8).toFixed(3), ti = (-(1 - a[j]) * 60).toFixed(3);
      if (PT.ant[j] !== tx + ti) {
        PT.ant[j] = tx + ti;
        f.style.transform = `translate3d(${tx}%,0,0)`;
        PT.ins[j].style.transform = `translate3d(${ti}%,0,0)`;
      }
      f.classList.toggle('mexe', (a[j] > 0 && a[j] < 1) || (nx > 0 && nx < 1));
      f.classList.toggle('fora', a[j] <= 0);
    });
    const D = PT.ini.length - 1;
    for (let i = 0; i < D; i++) {
      const en = i ? a[PT.ini[i]] : 1, sa = i + 1 < D ? a[PT.ini[i + 1]] : 0;
      PT.nomes[i].style.transform = `translate3d(0,${((1 - en) * 110 - sa * 110).toFixed(2)}%,0)`;
      PT.frases[i].style.opacity = Math.min(cl((en - .5) * 2), cl((.5 - sa) * 2)).toFixed(3);
      PT.tracos[i].style.transform = `scaleX(${Math.max(.001, cl((t - PT.ini[i] + 1) / (PT.ini[i + 1] - PT.ini[i]))).toFixed(4)})`;
    }
    if (cur !== PT.cur || !PT.ja) {
      PT.cur = cur; PT.ja = 1;
      const d = +PT.fs[cur].dataset.d;
      PT.n.textContent = String(cur + 1).padStart(2, '0');
      PT.leg.textContent = PT.fs[cur].dataset.leg;
      PT.bts.forEach((b, i) => b.classList.toggle('ativo', i === d));
    }
  }

  const cx = $('[data-cresce]');
  let CX = null;
  if (cx) {
    CX = { palco: $('.cx__palco', cx), f: $('.cx__f', cx), sobre: $('.cx__sobre', cx), q: -1 };
    const mede = () => CX.palco.style.setProperty('--hf', `${CX.f.offsetHeight}px`);
    mede(); addEventListener('resize', mede);
  }
  const PAPEL = [245, 240, 238], VIOLETA = [42, 32, 50];
  function cresce() {
    if (!CX) return;
    const r = cx.getBoundingClientRect();
    if (r.bottom < -50 || r.top > innerHeight + 50) return;
    const p = cl(-r.top / (cx.offsetHeight - innerHeight));
    const q = calmo ? 1 : suave(cl((p - .06) / .7));
    if (Math.abs(q - CX.q) < .0005) return;
    CX.q = q;
    const s0 = tm() ? .62 : .42;
    const P = CX.palco.style;
    P.setProperty('--s', (s0 + (1 - s0) * q).toFixed(4));
    P.setProperty('--o1', cl(1 - q * 2.2).toFixed(3));
    P.setProperty('--o2', cl((q - .82) / .18).toFixed(3));
    P.setProperty('--cx-bg', `rgb(${PAPEL.map((c, i) => Math.round(c + (VIOLETA[i] - c) * q ** 1.6)).join(',')})`);
    CX.sobre.classList.toggle('vis', q > .9);
  }
  let pedido4 = 0;
  const ciclo4 = () => { pedido4 = 0; portas(); cresce(); };
  if (PT || CX) {
    addEventListener('scroll', () => { if (!pedido4) pedido4 = requestAnimationFrame(ciclo4); }, { passive: true });
    addEventListener('resize', () => { if (CX) CX.q = -1; if (PT) PT.ant = []; ciclo4(); });
    ciclo4();
  }
})();
