# Currículum web de Nicolás Espinoza González

Sitio estático publicado con GitHub Pages en https://nespinozagonzalez-hub.github.io/Curr-culum/

Usa el mismo diseño de gamiaula.com: cinco paisajes en capas, paneles que se abren y un dado que marca el panel abierto.

## Archivos

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | La página principal. Aquí se cambian todos los textos. |
| `cv.html` | El CV en hojas A4, para leer o imprimir. |
| `CV-Nicolas-Espinoza.pdf` | El CV en PDF que abre el botón del menú. |
| `assets/cv.css` y `assets/cv.js` | Lo propio del currículum: tablas, listas, contacto y menú en teléfonos. |
| `assets/mundo/` | Paisajes, dibujos, letra y movimiento, copiados de gamiaula.com. |

## Cómo actualizar

1. Un cargo nuevo va en la tabla «Trayectoria completa» de `index.html` y también en `cv.html`.
2. Un panel es un `<li class="pano">`. Al agregar o quitar uno, corregir `--i` y el número de puntos de su cara.
3. Después de editar `cv.html`, abrirlo en Chrome, imprimir como PDF en A4 sin márgenes y con gráficos de fondo, y reemplazar `CV-Nicolas-Espinoza.pdf`.
4. Después de editar un CSS o un JS, subir el número de versión en `index.html` (`cv.css?v=1` pasa a `cv.css?v=2`).

Las direcciones antiguas (`#cv`, `#experiencia`, `#formacion`, `#investigacion`, `#impacto`, `#gamiaula`, `#portafolio`, `#charlas`, `#contacto`) siguen funcionando.

## Versiones anteriores

La página de octubre de 2026 está en la rama `respaldo-octubre-2026` y la anterior a esa en `respaldo-previo-cv-2026`.
