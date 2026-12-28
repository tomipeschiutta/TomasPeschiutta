# Portfolio de Tomás Peschiutta

Sitio estático (HTML, CSS y JavaScript sin dependencias ni compilación).

- `public/data/projects.json`: proyectos. `featured: true` = bloque grande; `draft: true` = oculto.
- `public/data/site.json`: experiencia, formación y stack.
- `public/languages/`: textos en español e inglés.
- `cv/generar.mjs`: arma los dos PDF con esos mismos datos. Después de cambiar los datos: `node cv/generar.mjs`.
- `infra/desplegar.sh`: publica en la VPS. `infra/preparar.sh`: configuración inicial, una sola vez.

Verlo local: `npx serve public`.
