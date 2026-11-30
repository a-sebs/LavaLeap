// Arma el sitio completo para GitHub Pages:
//   dist/index.html   ← landing page (index.html de la raíz del repo)
//   dist/landing/     ← recursos de la landing
//   dist/jugar/       ← juego compilado por Vite (lo que se sube a itch.io)
import { cpSync, existsSync } from 'node:fs';

if (!existsSync('dist/jugar/index.html')) {
  console.error('Falta dist/jugar: ejecuta primero "vite build".');
  process.exit(1);
}
cpSync('index.html', 'dist/index.html');
cpSync('landing', 'dist/landing', { recursive: true });
console.log('Sitio listo en dist/ (landing + jugar/)');
