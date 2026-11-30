import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';

// El juego vive en jugar/ y se compila a dist/jugar/ de forma autocontenida:
// esa carpeta es la que se sube a itch.io y la que enlaza el botón JUGAR de la landing.
export default defineConfig({
  root: 'jugar',
  publicDir: '../public',
  // En "npm run dev", jugar/index.html pide ../src/main.ts y el navegador lo convierte en /src/main.ts
  resolve: { alias: { '/src': fileURLToPath(new URL('./src', import.meta.url)) } },
  base: './', // rutas relativas: funciona en GitHub Pages (cualquier repo) y en itch.io
  build: {
    outDir: '../dist/jugar',
    emptyOutDir: true,
    assetsDir: 'assets',
    chunkSizeWarningLimit: 2000, // Phaser pesa ~1.5 MB
  },
});
