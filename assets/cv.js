'use strict';
/* Menú en teléfonos. El resto de la interacción está en mundo/interfaz.js y mundo/viaje.js */
(() => {
  const menu = document.getElementById('menu'), boton = document.getElementById('abrir');
  const pone = (abierto) => { menu.classList.toggle('visible', abierto); boton.setAttribute('aria-expanded', abierto); boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú'); };
  boton.addEventListener('click', () => pone(!menu.classList.contains('visible')));
  document.addEventListener('click', (e) => { if (!e.target.closest('.barra') || e.target.closest('a')) pone(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('visible')) { pone(false); boton.focus(); } });
  document.addEventListener('focusin', (e) => { if (!e.target.closest('.barra')) pone(false); });
})();
