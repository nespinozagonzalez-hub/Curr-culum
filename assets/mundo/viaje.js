/* El viaje de GamiAula. Sin librerías: mueve capas de imagen con transform.
   - Cada .escena tiene capas con data-z: cuanto mayor es z, más cerca está y más se mueve.
   - En la portada, el scroll avanza la cámara, cambia de escena tras la cortina y hace rodar el dado.
   - En las páginas interiores solo hay una escena, que reacciona al scroll y al mouse. */
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const corta = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mezcla = (a, b, t) => a + (b - a) * t, suave = (t) => t * t * (3 - 2 * t);
const vertical = matchMedia('(max-width:78rem),(max-aspect-ratio:21/20)');
const mouse = { x: 0, y: 0, sx: 0, sy: 0, px: -999, py: -999 };
if (!quieto && matchMedia('(pointer:fine)').matches) addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; mouse.px = e.clientX; mouse.py = e.clientY; }, { passive: true });

/* Las imágenes de cada escena se piden solo cuando falta poco para verla. */
function carga(esc) {
  esc.querySelectorAll('[data-srcset]').forEach((s) => { s.srcset = s.dataset.srcset; s.removeAttribute('data-srcset'); });
  esc.querySelectorAll('img[data-src]').forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
}
class Escena {
  constructor(el) { this.el = el; this.capas = [...el.querySelectorAll('.capa')].map((c) => ({ c, z: +c.dataset.z, m: '' })); this.vuelan = [...el.querySelectorAll('.vuela')]; }
  /* p: 0 al llegar, 1 al salir. Puede ser negativo durante la entrada. */
  /* pan: la cámara mira un poco hacia el panel abierto. */
  pinta(p, W, fuga = 0, q = 9, pan = 0) {
    const guardadas = quieto && fuga > .3; if (quieto) { fuga = 0; q = 9; }
    const amp = vertical.matches ? .6 : 1;
    for (const k of this.capas) {
      const e = 1 + Math.max(-.03, p) * k.z * amp, x = -(mouse.sx + pan) * W * .05 * k.z, y = -mouse.sy * W * .022 * k.z + p * k.z * W * .05;
      k.c.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) scale(${e.toFixed(4)})`;
    }
    this.vuelan.forEach((v, i) => {
      const t = suave(corta(vertical.matches ? (q - .1 - i * .07) / .32 : (q - .3 - i * .16) / .62)), fl = Math.sin(performance.now() / 1100 + i * 2) * (quieto ? 0 : 1);
      v.style.transform = `translate3d(0,${(mezcla(150, 0, t) + fl * 1.6 - fuga * (190 + i * 45)).toFixed(1)}%,0) rotateZ(${mezcla(-18 + i * 14, (i - 1) * 7, t) + fl + fuga * (i - 1) * 24}deg) rotateY(${mezcla(-200, 0, t) + mouse.sx * 16}deg) scale(${mezcla(.55, 1, t)})`; v.style.opacity = guardadas ? 0 : corta(t * 5);
    });
  }
}

/* Papelitos, polen y luciérnagas. Se apartan del mouse. */
const AIRE = {
  inicio: { n: 26, c: ['#ffffff', '#ffd9e0', '#fff1c9'], tipo: 'papel', vx: .35, vy: .22 },
  bosque: { n: 34, c: ['#fffbd0', '#ffffff'], tipo: 'luz', vx: .12, vy: -.1 },
  colegio: { n: 28, c: ['#ffffff', '#fff4cf', '#ffc24d'], tipo: 'papel', vx: .3, vy: .26 },
  juegos: { n: 38, c: ['#ffd98a', '#ff9f72', '#ffc6f0'], tipo: 'luz', vx: .08, vy: -.34 },
  noche: { n: 34, c: ['#ffe9a8', '#bfe0ff'], tipo: 'luz', vx: .07, vy: -.12 }
};
class Aire {
  constructor(lienzo) { this.l = lienzo; this.g = lienzo.getContext('2d'); this.p = []; this.medida(); }
  medida() { const r = this.l.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1.5); this.W = r.width; this.H = r.height; this.l.width = r.width * d; this.l.height = r.height * d; this.g.setTransform(d, 0, 0, d, 0, 0); }
  escena(n) {
    if (n === this.n) return; this.n = n; const a = this.a = AIRE[n], q = Math.round(a.n * (this.W < 700 ? .55 : 1));
    this.p = Array.from({ length: q }, () => ({ x: Math.random() * this.W, y: Math.random() * this.H, z: .4 + Math.random() * 1.2, g: Math.random() * 6.3, v: .6 + Math.random(), c: a.c[Math.floor(Math.random() * a.c.length)], ix: 0, iy: 0 }));
  }
  pinta(dt, dy) {
    const { g, W, H, a } = this; if (!a) return; g.clearRect(0, 0, W, H); const r = this.l.getBoundingClientRect(), mx = mouse.px - r.left, my = mouse.py - r.top, k = dt * 60;
    for (const o of this.p) {
      const dx = o.x - mx, dy2 = o.y - my, d = Math.hypot(dx, dy2); if (d < 150 && d > 1) { const f = (1 - d / 150) * .9; o.ix += dx / d * f * k; o.iy += dy2 / d * f * k; }
      o.ix *= .94; o.iy *= .94; o.g += .018 * o.v * k; o.x += (a.vx * o.z + Math.sin(o.g) * .3 + o.ix) * k; o.y += (a.vy * o.z + Math.cos(o.g * .8) * .16 + o.iy) * k - dy * .22 * o.z;
      if (o.x > W + 20) o.x = -20; if (o.x < -20) o.x = W + 20; if (o.y > H + 20) o.y = -20; if (o.y < -20) o.y = H + 20;
      g.fillStyle = o.c;
      if (a.tipo === 'papel') { g.save(); g.translate(o.x, o.y); g.rotate(o.g); g.scale(1, Math.abs(Math.cos(o.g * 1.7)) * .85 + .15); g.globalAlpha = .9; const s = 4.6 * o.z + 1.5; g.beginPath(); g.moveTo(-s, -s * .6); g.lineTo(s, -s * .75); g.lineTo(s * .8, s * .7); g.lineTo(-s * .9, s * .55); g.fill(); g.restore(); }
      else { const s = 1.5 * o.z + .7, b = .45 + .55 * Math.abs(Math.sin(o.g * 1.3)); g.globalAlpha = b * .22; g.beginPath(); g.arc(o.x, o.y, s * 4, 0, 6.3); g.fill(); g.globalAlpha = b; g.beginPath(); g.arc(o.x, o.y, s, 0, 6.3); g.fill(); }
    }
    g.globalAlpha = 1;
  }
}

/* El dado: 60 imágenes en una hoja. Las caras 1 a 6 caen en los cuadros 0, 10, 20, 30, 40 y 50. */
class Dado {
  constructor(el) { this.el = el; this.b = el.querySelector('b'); this.f = 0; this.meta = 0; this.salto = 0; this.quietud = 0; this.tiro = null; }
  cuadro() { const n = ((Math.round(this.f) % 60) + 60) % 60; this.b.style.backgroundPosition = `${(n % 10) / 9 * 100}% ${Math.floor(n / 10) / 5 * 100}%`; }
  rueda(dy, dt) {
    if (this.tiro) { const t = corta((performance.now() - this.tiro.t0) / this.tiro.ms), e = 1 - (1 - t) ** 3; this.f = mezcla(this.tiro.de, this.tiro.a, e); this.salto = this.tiro.botes > 1 ? Math.abs(Math.sin(t * Math.PI * 3)) * (1 - t) ** 1.4 : Math.sin(t * Math.PI) * .62; if (t >= 1) { const r = this.tiro.fin; this.meta = this.f; this.tiro = null; this.salto = 0; r(); } }
    else { this.meta += dy * .042; this.quietud = Math.abs(dy) > .5 ? 0 : this.quietud + dt; const m = this.quietud > .12 ? Math.round(this.meta / 10) * 10 : this.meta; if (this.quietud > .5) this.meta = m; this.f += (m - this.f) * Math.min(1, dt * 9); }
    this.cuadro();
  }
  /* Gira hasta mostrar la cara n. vueltas: giros completos antes de llegar. */
  lanzar(n, ms = 1500, vueltas = 2) {
    if (quieto) { this.f = this.meta = (n - 1) * 10; this.cuadro(); return Promise.resolve(); }
    this.tiro?.fin(); const de = this.f, falta = ((((n - 1) * 10 - de) % 60) + 60) % 60, a = de + falta + (falta < 12 ? 60 : 0) + 60 * (vueltas - 1) * (vueltas > 1); return new Promise((fin) => { this.tiro = { t0: performance.now(), ms, de, a, botes: vueltas > 1 ? 3 : 1, fin }; });
  }
}

/* Dónde se para el dado: sobre el borde de arriba del panel n. En teléfonos, en su esquina derecha. */
function percha(b, n, d) { const q = b.children[n].getBoundingClientRect(); return vertical.matches ? [q.right - d * .7, q.top - d * .3] : [q.left + q.width / 2, q.top - d * .455]; }
/* El panel acusa el golpe cuando el dado le cae encima. */
const golpea = (b, n) => { const l = b.children[n]; l.classList.remove('golpe'); void l.offsetWidth; l.classList.add('golpe'); };
const caraDe = (dado) => ((Math.round(dado.f / 10) % 6) + 6) % 6;

/* ---------------------------------------------------------------- Portada */
const viaje = document.querySelector('[data-viaje]');
if (viaje) {
  const mundo = viaje.querySelector('.mundo'), escenas = [...mundo.querySelectorAll('.escena')].map((e) => new Escena(e)), porNombre = Object.fromEntries(escenas.map((e, i) => [e.el.dataset.escena, i]));
  const lugares = [...viaje.querySelectorAll('.lugar')], cortina = mundo.querySelector('.cortina'), lapices = [...cortina.children];
  /* La banda de paneles de cada escena (la portada no tiene). */
  const bandas = escenas.map((e) => viaje.querySelector(`.lugar[data-lugar=${e.el.dataset.escena}] .panos`)), pasos = bandas.filter((b) => b && 'paso' in b.dataset).map((b) => ({ b, l: b.closest('.lugar') }));
  const dado = new Dado(viaje.querySelector('.viajero')), aire = quieto ? null : new Aire(mundo.querySelector('.aire')), senales = [...viaje.querySelectorAll('.senales li')].map((l) => ({ l, x: +l.dataset.x, y: +l.dataset.y, z: +l.dataset.z }));
  let W, H, cortes = [], tramos = [], activa = -1, yAnt = scrollY, entrada = quieto ? 0 : 1, previo = 0, vivo = false, visible = true;
  /* Dónde descansa el dado cuando no hay panel: portada y llegada a los juegos (fracción de pantalla). */
  const REPOSO = { 3: [.47, .86] }, REPOSO_V = { 3: [.84, .9] };
  /* En la portada el dado es el cursor del menú: salta a la tecla que se señala. */
  const teclado = viaje.querySelector('.inicio .teclas'), teclas = [...teclado.children]; let cursor = vertical.matches ? 2 : 0, brinco = null;
  const senala = (n) => { if (n === cursor) return; brinco = { de: cursor, t0: performance.now() }; teclas[cursor].classList.remove('cursor'); cursor = n; teclas[n].classList.add('cursor'); dado.lanzar(n % 6 + 1, 420, 1).then(() => { if (!quieto) golpea(teclado, n); }); };
  teclas[cursor].classList.add('cursor');
  teclas.forEach((t, n) => { t.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') senala(n); }); t.addEventListener('focusin', () => senala(n)); });
  const columnas = () => teclas.filter((t) => t.offsetTop === teclas[0].offsetTop).length;
  teclado.addEventListener('keydown', (e) => { const m = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columnas(), ArrowUp: -columnas() }[e.key]; const n = cursor + m; if (m && teclas[n]) { e.preventDefault(); teclas[n].firstElementChild.focus(); } });
  let pan = 0, viaja = null; /* viaja: salto del dado entre dos paneles de una banda */
  const ALTURAS = [.1, .55, .28, .82, .45, 1, .2, .7, .38];

  function mide() {
    W = innerWidth; H = mundo.clientHeight; const base = viaje.getBoundingClientRect().top + scrollY;
    const inicios = escenas.map((e) => { const l = lugares.find((s) => s.dataset.lugar === e.el.dataset.escena); return l.getBoundingClientRect().top + scrollY - base; });
    cortes = inicios.slice(1).map((y) => y - H * (vertical.matches ? .42 : .5)); tramos = escenas.map((_, i) => [i ? cortes[i - 1] : 0, i < cortes.length ? cortes[i] : viaje.offsetHeight - H * .6]); mide.base = base;
    senales.forEach((s) => { s.w = s.l.offsetWidth; s.h = s.l.offsetHeight; }); if (mide.W === W && mide.H === H) return; mide.W = W; mide.H = H; aire?.medida(); const n = aire?.n; if (aire && n) { aire.n = ''; aire.escena(n); }
  }
  function cambia(i) {
    if (i === activa) return; activa = i; escenas.forEach((e, k) => e.el.classList.toggle('activa', k === i)); carga(escenas[i].el); const sig = escenas[i + 1]?.el; if (sig) { carga(sig); sig.querySelectorAll('.capa img').forEach((m) => m.decode?.().catch(() => {})); }
    const nom = escenas[i].el.dataset.escena; document.body.classList.toggle('es-noche', nom === 'juegos' || nom === 'noche'); document.querySelector('meta[name=theme-color]')?.setAttribute('content', { inicio: '#8fd0ee', bosque: '#8bd6ea', colegio: '#7cc7e6', juegos: '#3d2c86', noche: '#081a40' }[nom]); aire?.escena(nom);
  }
  function lugarDado(i, d, m) {
    const b = bandas[i], R = (vertical.matches ? REPOSO_V : REPOSO)[i]; let x, y, arco = 0;
    if (i === 0) { [x, y] = percha(teclado, cursor, d); if (brinco) { const t = suave(corta((performance.now() - brinco.t0) / 420)), A = percha(teclado, brinco.de, d); x = mezcla(A[0], x, t); y = mezcla(A[1], y, t); if (t >= 1) brinco = null; } return [x - m.left, y - m.top, 0]; }
    if (b) {
      const g = b.gami; [x, y] = percha(b, Math.max(0, g?.n ?? 0), d);
      if (viaja?.b === b) { const t = suave(corta((performance.now() - viaja.t0) / viaja.ms)), A = percha(b, viaja.de, d), B = percha(b, viaja.a, d); x = mezcla(A[0], B[0], t); y = B[1]; if (t >= 1) viaja = null; }
      x -= m.left; y -= m.top;
    }
    if (R) { const llega = b ? suave(corta(vertical.matches ? (H * .72 - b.getBoundingClientRect().top + m.top) / (H * .1) : 1 - (b.getBoundingClientRect().top - m.top - H * .4) / (H * .7))) : 0; x = b ? mezcla(R[0] * W, x, llega) : R[0] * W; y = b ? mezcla(R[1] * H, y, llega) : R[1] * H; if (llega > 0 && llega < 1) arco = Math.sin(llega * Math.PI) * H * .16; }
    return [x, y, arco];
  }
  /* El dado cae en el panel n. */
  const salta = (b, de, a, ms, vueltas) => { viaja = { b, de, a, t0: performance.now(), ms }; return dado.lanzar(a + 1, ms, vueltas).then(() => { if (!quieto) golpea(b, a); }); };
  bandas.forEach((b) => b?.addEventListener('abre', () => { const g = b.gami; if (dado.tiro && viaja?.a === g.n && viaja.b === b) return; if (cara() !== g.n && bandas[activa] === b) salta(b, g.de, g.n, 620, 1); }));
  const cara = () => caraDe(dado);

  function cuadro(ahora) {
    const dt = corta((ahora - previo) / 1000, 0, .05); previo = ahora; const y = scrollY - mide.base, dy = scrollY - yAnt; yAnt = scrollY;
    mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 4); mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 4);
    let i = 0; while (i < cortes.length && y >= cortes[i]) i++; cambia(i);
    if (entrada > 0) entrada = Math.max(0, entrada - dt / 1.5);
    const [a, b] = tramos[i], p = quieto ? .12 : corta((y - a) / (b - a), 0, 1.05) - (i ? 0 : suave(entrada) * .16);
    /* Al llegar la baraja, las cartas salen volando hacia arriba y dejan libre el título. */
    const fuga = i === 3 ? suave(corta(1 - (bandas[3].getBoundingClientRect().top - H * .55) / (H * .5))) : 0;
    /* El scroll abre los paneles uno a uno y no los vuelve a cerrar. */
    if (!vertical.matches) for (const { b, l } of pasos) { const g = b.gami, r = l.getBoundingClientRect(); if (!g) continue; if (r.bottom < 0 || r.top > H) { g.tocada = false; continue; } const q = -r.top / Math.max(1, r.height - H); if (!quieto && q > -.3) { const n = Math.min(g.total - 1, Math.max(0, 1 + Math.floor((q - .05) / .7 * (g.total - 1)))); g.hasta(n); if (!g.tocada && q < 1.02) g.abre(n); } if (!quieto) b.style.setProperty('--ent', corta(r.top / H).toFixed(3)); }
    else if (!quieto) for (const { b } of pasos) { const g = b.gami, r = b.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) { g.tocada = false; continue; } let n = -1; for (const l of b.children) { if (l.getBoundingClientRect().top > H * .78) break; n++; } if (n >= 0) { g.hasta(n); if (!g.tocada) g.abre(n); } }
    /* En teléfonos el paisaje se apaga a medida que sube el texto, para que se lea bien. */
    if (vertical.matches) { const l = lugares.filter((s) => s.dataset.lugar === escenas[i].el.dataset.escena); let q = 0; if (i) for (const s of l) { const r = s.firstElementChild.getBoundingClientRect(); if (r.bottom > H * .15) q = Math.max(q, corta((H * .56 - r.top) / (H * .36))); } mundo.style.setProperty('--tapa', q.toFixed(3)); }
    const ga = bandas[i]?.gami; pan += ((ga && !quieto ? ga.n / (ga.total - 1) - .5 : 0) - pan) * Math.min(1, dt * 2.6);
    escenas[i].pinta(p, W, fuga, (y - a) / H, pan * 1.5); viaje.classList.toggle('en-ruta', y > H * .16);
    if (y < H) letreros(p);
    /* Cortina */
    const media = H * .47; let t = -1, k = 0; cortes.forEach((c, j) => { if (Math.abs(y - c) < media) { t = (y - c + media) / (2 * media); k = j; } });
    if (!quieto) { cortina.classList.toggle('pasa', t >= 0); if (t >= 0) { const S = H * .35, alto = lapices[0].offsetHeight, D = H + S + alto, n = vertical.matches ? 6 : 9; lapices.forEach((l, q) => { if (q < n) l.style.transform = `translate3d(0,${(H + ALTURAS[k % 2 ? n - 1 - q : q] * S - t * D).toFixed(1)}px,0)`; }); } }
    /* Dado */
    if (!quieto) {
      const d = dado.el.offsetWidth, m = mundo.getBoundingClientRect(); let [x, yy, arco] = lugarDado(i, d, m);
      if (t >= 0) { const A = lugarDado(k, d, m), B = lugarDado(k + 1, d, m), s = vertical.matches ? suave(corta((t - .32) / .36)) : suave(t); x = mezcla(A[0], B[0], s); yy = mezcla(A[1], B[1], s); arco = Math.sin((vertical.matches ? s : t) * Math.PI) * H * .46; }
      const g = bandas[i]?.gami, quieta = g && t < 0 && arco === 0 && yy < H * .9;
      if (quieta && !dado.tiro && cara() !== g.n) dado.lanzar(g.n + 1, 480, 1);
      dado.rueda(quieta ? 0 : dy, dt); const alto2 = arco + dado.salto * d * 1.5;
      dado.el.style.transform = `translate3d(${(x - d / 2).toFixed(1)}px,${(yy - d / 2 - alto2).toFixed(1)}px,0)`; dado.el.style.setProperty('--sombra', corta(1 - alto2 / (d * .5)).toFixed(2));
    } else { const d = dado.el.offsetWidth, [x, yy] = lugarDado(i, d, mundo.getBoundingClientRect()), g = bandas[i]?.gami; if (g) dado.lanzar(g.n + 1); dado.el.style.transform = `translate3d(${x - d / 2}px,${yy - d / 2}px,0)`; }
    aire?.pinta(dt, dy);
  }
  /* Los letreros siguen al objeto que nombran. */
  function letreros(p) {
    const c = escenas[0].capas[0].c.parentElement, est = c.querySelector('.capa.cerca'), w = est.offsetWidth, h = est.offsetHeight, x0 = est.offsetLeft, y0 = est.offsetTop, amp = vertical.matches ? .6 : 1; const cs = getComputedStyle(est).transformOrigin.split(' ').map(parseFloat);
    for (const s of senales) { const e = 1 + Math.max(-.03, p) * s.z * amp; const x = x0 + cs[0] + (s.x * w - cs[0]) * e - mouse.sx * W * .05 * s.z, y = y0 + cs[1] + (s.y * h - cs[1]) * e + p * s.z * W * .05 - mouse.sy * W * .022 * s.z; s.l.style.transform = `translate3d(${corta(x - s.w / 2, 8, W - s.w - 8).toFixed(1)}px,${(y - s.h - 10 + Math.max(0, scrollY - mide.base)).toFixed(1)}px,0)`; }
  }
  const sigue = (t) => { if (!visible) return; cuadro(t); requestAnimationFrame(sigue); };
  mide(); carga(escenas[0].el); viaje.classList.add('vivo'); mide(); cambia(0); requestAnimationFrame((t) => { previo = t; sigue(t); });
  addEventListener('resize', mide); addEventListener('load', mide); document.fonts?.ready.then(mide); new ResizeObserver(mide).observe(viaje);
  new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v && !visible) { visible = true; requestAnimationFrame((t) => { previo = t; yAnt = scrollY; sigue(t); }); } visible = v; if (!v) document.body.classList.remove('es-noche'); else if (activa >= 0) { const n = activa; activa = -1; cambia(n); } }, { rootMargin: '0px 0px 0px 0px' }).observe(viaje);
  bandas.forEach((b) => { if (b) b.lanza = (n) => salta(b, b.gami.n, n, 1500, 2); });
}

/* ------------------------------------------------- Páginas interiores
   Cada .escena fuera de la portada se mueve con el scroll y el mouse. Cada .con-banda lleva su propio dado. */
function mientrasSeVe(el, pinta, margen = '0px') {
  let previo = 0, ver = false; const pasa = (t) => { if (!ver) return; const dt = corta((t - previo) / 1000, 0, .05); previo = t; pinta(dt); requestAnimationFrame(pasa); };
  new IntersectionObserver(([x]) => { const a = x.isIntersecting; if (a && !ver) { ver = true; requestAnimationFrame((t) => { previo = t; pasa(t); }); } ver = a; }, { rootMargin: margen }).observe(el);
}
const interiores = [...document.querySelectorAll('main .escena')].filter((el) => !el.closest('[data-viaje]'));
if (interiores.length && !quieto) { let t0 = 0; const m = (t) => { const dt = corta((t - t0) / 1000, 0, .05); t0 = t; mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 4); mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 4); requestAnimationFrame(m); }; if (matchMedia('(pointer:fine)').matches) requestAnimationFrame(m); }
interiores.forEach((el, i) => {
  const e = new Escena(el), hero = el.closest('.hero'), lz = el.querySelector('.aire'), aire = !quieto && lz ? new Aire(lz) : null, g = hero.querySelector('.panos')?.gami; let yAnt = scrollY, ent = i || quieto ? 0 : 1, pan = 0;
  /* En teléfonos el paisaje va entre el texto y los paneles: mide justo hasta donde empiezan. */
  const piso = hero.querySelector('.panos,.tablero'), alto = () => { if (piso) hero.style.setProperty('--alto-escena', vertical.matches ? `${Math.round(piso.getBoundingClientRect().top - hero.getBoundingClientRect().top + 60)}px` : ''); };
  alto(); new ResizeObserver(alto).observe(hero);
  const prende = () => { carga(el); el.classList.add('activa'); };
  if (i) new IntersectionObserver(([x], o) => { if (x.isIntersecting) { prende(); o.disconnect(); } }, { rootMargin: '120% 0px' }).observe(hero); else prende();
  aire?.escena(el.dataset.escena); if (quieto) { e.pinta(0, innerWidth); return; } addEventListener('resize', () => aire?.medida());
  mientrasSeVe(hero, (dt) => {
    ent = Math.max(0, ent - dt / 1.3); pan += ((g ? g.n / (g.total - 1) - .5 : 0) - pan) * Math.min(1, dt * 2.6);
    e.pinta(corta(-hero.getBoundingClientRect().top / hero.offsetHeight) * .55 - suave(ent) * .12, innerWidth, 0, 9, pan * 1.5); aire?.pinta(dt, scrollY - yAnt); yAnt = scrollY;
  });
});
document.querySelectorAll('.con-banda>.viajero').forEach((el) => {
  const zona = el.parentElement, b = zona.querySelector('.panos'), g = b.gami, dado = new Dado(el); let sal = null, sale = null, cae = el.closest('.hero') && !quieto ? 1 : 0;
  const pone = () => {
    const d = el.offsetWidth, z = zona.getBoundingClientRect(); let [x, y] = percha(b, sal ? sal.a : Math.max(0, g.n), d);
    if (sal) { const t = suave(corta((performance.now() - sal.t0) / sal.ms)); x = mezcla(percha(b, sal.de, d)[0], x, t); if (t >= 1) sal = null; }
    const alto = dado.salto * d * 1.5 + cae * cae * innerHeight * .6; el.style.transform = `translate3d(${(x - z.left - d / 2).toFixed(1)}px,${(y - z.top - d / 2 - alto).toFixed(1)}px,0)`; el.style.setProperty('--sombra', corta(1 - alto / (d * .5)).toFixed(2));
  };
  const va = (de, a, ms, vueltas) => { sal = { de, a, t0: performance.now(), ms }; return dado.lanzar(a + 1, ms, vueltas).then(() => { if (!quieto) golpea(b, a); else pone(); }); };
  b.lanza = (n) => { sale = n; return va(g.n, n, 1500, 2); };
  b.addEventListener('abre', () => { sale = null; if (caraDe(dado) !== g.n && !(dado.tiro && sal?.a === g.n)) va(g.de, g.n, 620, 1); });
  el.classList.add('listo');
  if (quieto) { dado.lanzar(g.n + 1); pone(); addEventListener('resize', pone); b.addEventListener('abre', pone); return; }
  dado.f = dado.meta = g.n * 10; dado.cuadro(); if (cae) dado.lanzar(g.n + 1, 1100, 2).then(() => golpea(b, g.n));
  mientrasSeVe(zona, (dt) => { cae = Math.max(0, cae - dt / .75); dado.rueda(0, dt); if (!dado.tiro && caraDe(dado) !== (sale ?? g.n)) dado.lanzar((sale ?? g.n) + 1, 480, 1); pone(); });
});

/* ------------------------------------------------------- Cinta de fotos */
const cinta = document.querySelector('.cinta');
if (cinta && !quieto) {
  const [a, b] = cinta.children, mueve = () => { const r = cinta.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80) return; const t = corta((innerHeight - r.top) / (innerHeight + r.height)), k = innerWidth * .2; a.style.transform = `translate3d(${(-t * k).toFixed(1)}px,0,0)`; b.style.transform = `translate3d(${((t - 1) * k).toFixed(1)}px,0,0)`; };
  addEventListener('scroll', mueve, { passive: true }); addEventListener('resize', mueve); mueve();
}
