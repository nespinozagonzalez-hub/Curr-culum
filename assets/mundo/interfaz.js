'use strict';
/* Detalles de interfaz comunes a todas las páginas. Los menús, filtros y el carrito siguen en sus archivos de siempre. */
(() => {
  const barra = document.querySelector('.barra'), main = document.querySelector('main');
  // Sobre el paisaje la barra es transparente con un degradado. Al dejarlo atrás se vuelve blanca.
  if (document.body.classList.contains('con-paisaje') && barra && main) {
    const viaje = document.querySelector('[data-viaje]'), hero = main.querySelector('.hero');
    const revisar = () => {
      const fondo = viaje || hero, fija = fondo ? fondo.getBoundingClientRect().bottom < barra.offsetHeight : scrollY > 24;
      barra.classList.toggle('fija', fija);
    };
    addEventListener('scroll', revisar, { passive: true }); addEventListener('resize', revisar); revisar();
  }
  // En móvil, el botón del menú está después de la lista: el foco entra y sale en orden.
  const menu = document.getElementById('menu'), boton = document.getElementById('abrir');
  if (menu && boton) {
    const primero = menu.querySelector('a'), abierto = () => boton.getAttribute('aria-expanded') === 'true';
    boton.addEventListener('keydown', (e) => { if (e.key === 'Tab' && !e.shiftKey && abierto()) { e.preventDefault(); primero.focus(); } });
    menu.addEventListener('keydown', (e) => {
      if (!abierto() || e.key !== 'Tab') return;
      const lista = [...menu.querySelectorAll('a,summary')].filter((x) => x.getClientRects().length);
      if ((e.shiftKey && e.target === primero) || (!e.shiftKey && e.target === lista.at(-1))) { e.preventDefault(); boton.click(); boton.focus(); }
    });
  }
  // Bandas de paneles: cursos, talleres, juegos y Preu. Cada panel se abre por separado y se queda abierto.
  // viaje.js lee banda.gami para poner el dado sobre el panel abierto, y también lo abre al avanzar con el scroll.
  document.querySelectorAll('.panos').forEach((banda) => {
    const lista = [...banda.children], botones = lista.map((l) => l.querySelector('button')), principal = lista.map((l) => l.querySelector('[data-principal]'));
    const g = banda.gami = { n: -1, de: 0, total: lista.length, tocada: false, abre };
    const pone = (k, si) => { lista[k].classList.toggle('abierta', si); botones[k].setAttribute('aria-expanded', si); lista[k].querySelector('.dentro').inert = !si; };
    // abre(n): abre el panel n y lleva el dado hasta él. Los anteriores siguen abiertos.
    function abre(n) {
      if (!lista[n].classList.contains('abierta')) pone(n, true);
      if (n === g.n) return; g.de = Math.max(0, g.n); g.n = n; banda.dispatchEvent(new CustomEvent('abre'));
    }
    // hasta(n): abre todos los paneles desde el primero hasta el n.
    g.hasta = (n) => { for (let k = 0; k <= n; k++) if (!lista[k].classList.contains('abierta')) pone(k, true); };
    banda.classList.add('lista'); lista.forEach((l, k) => pone(k, false)); g.n = 0;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) g.hasta(g.total - 1);
    lista.forEach((l, k) => {
      if (principal[k]) l.classList.add('directo');
      // Cerrado: se abre. Abierto: tocar el dibujo entra al juego.
      l.addEventListener('click', (e) => { if (e.target.closest('a')) return; g.tocada = true; const ya = l.classList.contains('abierta'); abre(k); if (ya && e.detail && !e.target.closest('.dentro')) principal[k]?.click(); /* con teclado se entra por el enlace, no por el título */ });
    });
    // En pantallas verticales cada panel abierto mide lo que ocupa su contenido.
    const mide = () => lista.forEach((l) => { const d = l.querySelector('.dentro'); l.style.setProperty('--alto-abierto', `calc(${d.offsetHeight}px + 11.6rem)`); });
    // Los filtros de Cursos y del Blog esconden paneles: si se esconde el abierto, se abre el primero que queda.
    if (lista.some((l) => l.dataset.entry)) new MutationObserver(() => {
      const quedan = lista.map((l, k) => k).filter((k) => !lista[k].hidden); banda.style.setProperty('--n', Math.max(1, quedan.length)); if (banda.hidden === !!quedan.length) banda.hidden = !quedan.length; /* sin este if, «sin resultados» se avisaría a sí mismo sin parar */
      if (quedan.length && lista[g.n].hidden) abre(quedan[0]); dispatchEvent(new Event('resize'));
    }).observe(banda, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
    // Un enlace como /cursos/#biodex llega con ese panel abierto.
    const porEnlace = () => { const k = location.hash ? lista.findIndex((l) => '#' + l.id === location.hash) : -1; if (k >= 0) { g.tocada = true; abre(k); } };
    porEnlace(); addEventListener('hashchange', porEnlace);
    mide(); addEventListener('resize', mide); addEventListener('load', mide); document.fonts?.ready.then(mide);
  });
  const tirar = document.querySelector('[data-dado]');
  if (tirar) {
    const zona = tirar.closest('.con-banda'), banda = zona.querySelector('.panos'), estado = zona.querySelector('.estado'), g = banda.gami;
    tirar.hidden = false;
    tirar.addEventListener('click', async () => {
      if (tirar.getAttribute('aria-disabled') === 'true') return;
      tirar.setAttribute('aria-disabled', 'true'); g.tocada = true; let n; do { n = Math.floor(Math.random() * g.total); } while (n === g.n);
      await Promise.race([banda.lanza?.(n), new Promise((r) => setTimeout(r, 2600))]);
      g.abre(n); [...banda.children].forEach((l, k) => l.classList.toggle('elegida', k === n)); estado.textContent = `Salió ${n + 1}: ${banda.children[n].querySelector('h3').textContent}`; tirar.textContent = 'Lanzar otra vez'; tirar.removeAttribute('aria-disabled');
    });
  }
})();
