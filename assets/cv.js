'use strict';
/* Menú del currículum. El resto de la interacción está en mundo/interfaz.js y mundo/viaje.js */
(() => {
  const menu = document.getElementById('menu'), boton = document.getElementById('abrir');
  const pone = (abierto) => { menu.classList.toggle('visible', abierto); boton.setAttribute('aria-expanded', abierto); boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú'); };
  boton.addEventListener('click', () => pone(!menu.classList.contains('visible')));
  document.addEventListener('click', (e) => { if (!e.target.closest('.barra') || e.target.closest('a')) pone(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('visible')) { pone(false); boton.focus(); } });
  document.addEventListener('focusin', (e) => { if (!e.target.closest('.barra')) pone(false); });

  // El menú de arriba aparece cuando el de la portada queda atrás, y marca la sección que se está viendo.
  const grande = document.querySelector('.teclas'), enlaces = [...menu.querySelectorAll('a')], metas = enlaces.map((a) => document.querySelector(a.hash));
  let pide = 0;
  const revisa = () => {
    pide = 0; document.body.classList.toggle('menu-abajo', grande.getBoundingClientRect().bottom > innerHeight * .3);
    let n = -1; metas.forEach((m, k) => { if (m.getBoundingClientRect().top <= innerHeight * .45) n = k; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) n = metas.length - 1;
    enlaces.forEach((a, k) => { if (k === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  const luego = () => { pide ||= requestAnimationFrame(revisa); };
  addEventListener('scroll', luego, { passive: true }); addEventListener('resize', luego); revisa();

  // Quien salta con el menú encuentra las tarjetas de esa sección abriéndose solas, una tras otra.
  const vertical = matchMedia('(max-width:78rem),(max-aspect-ratio:21/20)');
  function prepara(hash) {
    const meta = hash.length > 1 && document.getElementById(hash.slice(1)); if (!meta) return;
    if (vertical.matches) { // aquí abrir cambia el alto de la página: se abre todo antes de moverse
      document.querySelectorAll('.panos').forEach((b) => { b.classList.add('sin-anim'); b.gami.hasta(b.gami.total - 1); void b.offsetHeight; requestAnimationFrame(() => b.classList.remove('sin-anim')); });
      return;
    }
    const banda = meta.querySelector('.panos'); if (!banda) return;
    let k = 0; const abre = () => { banda.gami.hasta(k); if (++k < banda.gami.total) setTimeout(abre, 150); };
    const llega = () => { const y = meta.getBoundingClientRect().top; if (Math.abs(y) < innerHeight * .4) return abre(); if (performance.now() - t0 < 4000) setTimeout(llega, 100); }, t0 = performance.now(); llega();
  }
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a) prepara(a.hash); });
  if (location.hash) prepara(location.hash);
})();
