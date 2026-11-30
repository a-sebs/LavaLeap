# Lava Leap · Escape del Volcán

Juego de plataformas vertical hecho con **Phaser 3 + TypeScript + Vite**.
Una vulcanóloga salta de roca en roca para escapar del volcán: la lava sube sin parar y, si la tocas, pierdes.

## Rocas
| Roca | Comportamiento |
|---|---|
| Basalto (gris) | Firme |
| Obsidiana (azul) | Se mueve de izquierda a derecha |
| Piedra pómez (morada) | Flota de arriba a abajo |
| Roca agrietada (rojiza) | Se rompe al poco de pisarla |

## Controles
- `←` `→` / `A` `D`: moverse
- `↑` / `W` / `Espacio`: saltar
- Móvil: botones táctiles en pantalla

## Ejecutar en local
```bash
npm install
npm run dev      # abre el juego en modo desarrollo
npm run build    # genera dist/ (landing + dist/jugar/)
npm run preview  # sirve dist/ completo: landing en / y juego en /jugar/
```

## Estructura
```
index.html                 landing page (raíz del repo)
landing/                   imágenes e icono de la landing
jugar/index.html           página del juego (raíz de Vite)
src/
  main.ts                  configuración de Phaser
  config.ts                constantes (gravedad, salto, velocidad de la lava...)
  style.css                estilos para centrar el lienzo
  scenes/
    Boot.ts                arranque mínimo
    Preloader.ts           barra de progreso y texturas procedurales
    MainMenu.ts            título, instrucciones y leyenda de rocas
    Game.ts                mundo, físicas, rocas, lava, cámara y HUD
    GameOver.ts            resultados (altura y tiempo) y reinicio
public/                    assets estáticos del juego (sonidos, música...)
scripts/build-site.mjs     junta la landing y el juego en dist/
.github/workflows/deploy.yml   CI/CD: GitHub Pages + itch.io
```

Resultado de `npm run build`:
- `dist/`: el sitio completo para GitHub Pages.
- `dist/jugar/`: solo el juego, autocontenido. Es lo que se sube a itch.io.

## GitHub Pages (landing + juego)
1. Sube el proyecto a la rama `main`.
2. En GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Cada `push` a `main` compila y publica el sitio. Revisa **Actions** / **Deployments** para ver el enlace.

## itch.io con CI/CD (Misión Legendaria)
1. Crea tu cuenta en https://itch.io y luego un proyecto nuevo (**Create new project**):
   - Kind of project: **HTML**
   - URL: por ejemplo `lava-leap`
   - Guárdalo como borrador.
2. Genera una API key en **Settings → API keys → Generate new API key**.
3. En tu repositorio de GitHub:
   - **Settings → Secrets and variables → Actions → Secrets**: crea `BUTLER_API_KEY` con la API key.
   - En la pestaña **Variables** crea:
     - `ITCH_USER` = tu usuario de itch.io
     - `ITCH_GAME` = la URL del proyecto (`lava-leap`)
4. Haz `push` a `main`. El job `itch` sube `dist/jugar` al canal `html5` usando Butler.
5. La primera vez, entra a la página de edición del juego en itch.io y haz esto:
   - Marca la subida como **This file will be played in the browser**.
   - Pon el tamaño del viewport en **480 × 800**.
   - Publica la página.
6. Cambia el enlace "Ver en itch.io" de `index.html` por el de tu juego.

Mientras no exista la variable `ITCH_USER`, el job de itch.io se salta y solo se despliega GitHub Pages.
