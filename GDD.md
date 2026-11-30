# Lava Leap: Escape de Nyx-7

**Game Design Document** · Versión 1.0 · 29 de noviembre de 2026 · Trabajo individual de **Angel Pastaz**

[Jugar en el navegador](https://a-sebs.github.io/LavaLeap/jugar/) · [Página en itch.io](https://a-sebs.itch.io/lava-leap-escape-del-volcn) · [Repositorio](https://github.com/a-sebs/LavaLeap)

> **Cómo leer este documento:** ✅ ya está en el prototipo jugable · 🔜 está diseñado pero **todavía no implementado**.

**Contenido:** [1. Ficha técnica](#1-portada-y-ficha-técnica) · [2. Pilares](#2-pilares-de-diseño-y-experiencia-mda) · [3. Core loop y mecánicas](#3-core-loop-y-mecánicas) · [4. Narrativa](#4-narrativa-mundo-y-personajes) · [5. Niveles](#5-diseño-de-niveles-y-progresión) · [6. Arte, audio y UI](#6-arte-audio-y-uiux) · [7. Alcance](#7-alcance-técnico-y-plan-de-producción-mvp)

---

## 1. Portada y ficha técnica

> **Elevator pitch:** *Lava Leap* es un plataformas 2D vertical donde Kira, una vulcanóloga, trepa una sima alienígena
> saltando entre rocas, naves a la deriva y criaturas escaladoras para llegar a su nave antes de que la lava la alcance.

| Campo | Detalle |
|---|---|
| **Título** | Lava Leap: Escape de Nyx-7 |
| **Integrantes y roles** | Angel Pastaz: diseño de juego, programación, arte, narrativa y pruebas |
| **Género** | Plataformas vertical de ascenso con presión de tiempo |
| **Plataforma objetivo** | Navegador web (PC y móvil), publicado en GitHub Pages e itch.io |
| **Público objetivo** | A partir de 10 años; jugadores casuales que buscan partidas cortas en el móvil o el navegador |
| **Clasificación** | Para todos (autoclasificación): peligro caricaturesco, sin sangre |
| **Estilo visual** | 2D plano con figuras simples dibujadas por código; ciencia ficción en una cueva alienígena |
| **Duración** | Intentos cortos, de alrededor de un minuto o menos |
| **Formato de pantalla** | Vertical, 480 × 800 |
| **Idioma** | Español |

---

## 2. Pilares de diseño y experiencia (MDA)

### Tres pilares innegociables

| # | Pilar | Regla | Cómo se cumple |
|---|---|---|---|
| 1 | **Siempre hacia arriba** | Quedarse quieto o retroceder nunca es seguro | La cámara no baja y la lava no se detiene |
| 2 | **Se lee de un vistazo** | Cada apoyo tiene forma y color propios y un solo comportamiento | Roca lila firme, roca rojiza que se rompe, nave que va de lado, alien que sube y baja |
| 3 | **Justo y de reintento inmediato** | Ningún hueco generado puede superar el salto de Kira | El mayor ascenso exigido es de unos 16 m frente a un salto de unos 20 m; se reintenta con un toque |

### Experiencia buscada

| Estética (emoción) | Dinámica que la produce | Mecánicas que la sostienen |
|---|---|---|
| **Tensión y desafío** | Decidir en segundos si saltar ya o esperar | Lava que acelera, roca frágil, cámara sin retorno |
| **Dominio** | Aprender a medir el salto y anticipar lo que se mueve | Salto de altura fija, naves y trepadores con movimiento regular |
| **Narrativa y descubrimiento** | Querer subir más para saber qué pasa | Bitácora inicial, radio según la altura, final abierto |

---

## 3. Core loop y mecánicas

### 3.1 Bucle principal

```mermaid
flowchart LR
  A["1. Observar<br/>el siguiente apoyo"] --> B["2. Saltar y corregir<br/>en el aire"]
  B --> C["3. Reaccionar<br/>al apoyo pisado"]
  C --> D["4. Ganar altura<br/>y recibir radio"]
  D --> A
  C -. "toca la lava" .-> L(["Derrota"])
  D -. "pisa La Colibrí" .-> W(["Victoria"])
  L --> R["Reintentar:<br/>sima nueva"]
  W --> R
  R --> A
```

| Escala | Qué hace el jugador |
|---|---|
| **Segundo a segundo** | Moverse, saltar y corregir la trayectoria |
| **Cada pocos segundos** | Resolver un apoyo difícil: esperar una nave o un trepador, o no detenerse en una roca frágil |
| **Cada partida** | Menú → bitácora → trepar 300 m → victoria o derrota → récord → reintentar |

### 3.2 Mecánicas del jugador

| Mecánica | Input | Regla | Feedback |
|---|---|---|---|
| ✅ **Moverse** | `←` `→`, `A` `D`, botones ◀ ▶ | 26 m/s, sin inercia, también en el aire. Las paredes de la sima son sólidas | Kira mira hacia donde avanza y se inclina en el aire |
| ✅ **Saltar** | `↑`, `W`, `Espacio`, botón ▲ | Solo con apoyo. Altura fija de unos 20 m. Si se mantiene pulsado, vuelve a saltar al aterrizar | Pose con brazos arriba y piolet |
| ✅ **Atravesar y aterrizar** | Automático | Los apoyos se atraviesan desde abajo y solo se pisan desde arriba | Kira queda de pie sobre el apoyo |
| ✅ **Subir de altura** | Automático | Se registra la mayor altura alcanzada; 10 px = 1 m | Contador `Altura: X / 300 m` |
| ✅ **Radio** | Automático | Seis mensajes según la altura; no pausan la partida | Recuadro cian durante unos 4 s |
| 🔜 **Recoger muestras** | Tocarlas | Cinco cristales por partida sobre salientes firmes; opcionales para ganar | Destello, sonido y contador `0/5` |
| 🔜 **Pausar** | `Esc`, `P`, botón ❚❚ | Detiene partida, cronómetro y lava | Pantalla de pausa |

### 3.3 Apoyos y amenaza

| Elemento | Regla | Feedback |
|---|---|---|
| ✅ **Saliente de roca** | No se mueve ni se rompe | Roca lila con cristales |
| ✅ **Roca frágil** | Se rompe 0,35 s después de pisarla. Nunca salen dos seguidas | Tiembla, cambia de color, cae y se desvanece |
| ✅ **Nave a la deriva** | Va de lado a 6–13 m/s y rebota en las paredes. **No arrastra a Kira**: hay que acompañarla o saltar antes de quedar fuera | Luces que parpadean |
| ✅ **Trepador** | Pegado a una pared, sube y baja 3–5 m desde su centro a 4–8 m/s. Nunca salen dos seguidos | Patas animadas |
| ✅ **Lava** | Empieza con la primera acción (o a los 3 s) y acelera de 2,2 a 9,5 m/s en unos 56 s. Siempre asoma al fondo de la pantalla y destruye lo que cubre | Ola animada, resplandor y brasas |

### 3.4 Victoria y derrota

| | Condición | Qué pasa después |
|---|---|---|
| **Victoria** | Kira aterriza sobre la cubierta de La Colibrí, a unos 300 m | La nave despega y aparecen el epílogo, el tiempo, el mejor tiempo y «Continuará» |
| **Derrota** | Los pies de Kira tocan la lava, por quedarse atrás o por caer | Destello y temblor; aparecen la altura, el tiempo y el récord de altura |
| **Al fallar** | Sin vidas ni puntos de control | Se pierde el avance y se conservan los récords en el navegador. El reintento salta la bitácora y genera otra sima |

### 3.5 Valores de ajuste

Están en `src/config.ts`; el lienzo mide 480 × 800 px.

| Parámetro | Valor | Parámetro | Valor |
|---|---|---|---|
| Gravedad | 1000 px/s² | Velocidad inicial de la lava | 22 px/s |
| Velocidad horizontal | 260 px/s | Velocidad máxima de la lava | 95 px/s |
| Impulso de salto | 640 px/s | Aceleración de la lava | 1,3 px/s² |
| Altura máxima de salto | ≈ 205 px | Hueco vertical entre apoyos | 75–135 px |
| Ancho de un apoyo | 96 px | Altura de la meta | 300 m |

---

## 4. Narrativa, mundo y personajes

### Premisa y contexto

Tras sobrevivir al volcán Monte Ardiente, la vulcanóloga Kira acepta el encargo más lejano posible: estudiar los volcanes del planeta **Nyx-7**. Baja a la **Gran Sima** a tomar muestras y el planeta despierta bajo sus botas: la lava sube y funde el cable que la devolvía a la superficie.

La única salida es trepar 300 m hasta su nave, **La Colibrí**, guiada por radio por la IA **NOVA**. Por el camino encuentra naves antiguas que aún flotan (alguien más intentó salir) y criaturas nativas que huyen del mismo peligro. Al despegar, algo golpea dentro de la bolsa de muestras: un huevo de trepador está a punto de abrirse.

### Personajes y entidades

| Nombre | Rol | Motivación | Habilidades o patrón de comportamiento |
|---|---|---|---|
| **Kira** | Protagonista (la controla el jugador) | Salir viva con sus muestras | Se mueve y salta; no ataca |
| **NOVA** | NPC guía: IA de La Colibrí | Recuperar a Kira | Habla a los 0, 30, 90, 210 y 265 m (a los 150 m habla Kira); enciende la baliza al final |
| **La Lava** | Antagonista | Fuerza de la naturaleza | Sube sin pausa, acelera y acorta distancia si Kira se aleja mucho |
| **Trepadores** | NPC neutral: fauna nativa | Huir de la lava | Suben y bajan pegados a la pared; no atacan y su caparazón sirve de escalón |
| **Naves a la deriva** | Objeto móvil | Restos de otra expedición | Patrullan en línea recta de pared a pared |
| **La Colibrí** | Objeto meta | Esperar a su tripulante | Quieta en la cima con una baliza de luz |

**No hay enemigos que ataquen.** La presión viene de la lava y la dificultad, de leer los apoyos (pilar 2).

---

## 5. Diseño de niveles y progresión

El prototipo tiene **un nivel**, «La Gran Sima», que se genera al azar en cada intento y se divide en cuatro zonas por altura.

| Zona | Altura | Objetivo | Qué se introduce |
|---|---|---|---|
| 1 · Arranque | 0–40 m | Aprender a moverse y saltar | Solo salientes firmes y la lava |
| 2 · Fauna y chatarra | 40–150 m | Leer y distinguir los apoyos | Roca frágil, nave y trepador |
| 3 · Naves antiguas | 150–265 m | Mantener el ritmo | Sin mecánicas nuevas: más apoyos difíciles, lava más rápida y pista de la historia |
| 4 · Baliza | 265–300 m | Llegar a la nave | La meta, visible con su baliza |

### Curva de dificultad ✅

| Altura | Firme | Frágil | Nave | Trepador |
|---|---|---|---|---|
| Menos de 40 m | 100 % | 0 % | 0 % | 0 % |
| 40 m | 60 % | 12 % | 16 % | 12 % |
| 150 m | 48 % | 16 % | 20 % | 16 % |
| 265 m | 35 % | 20 % | 25 % | 20 % |
| 300 m | 31 % | 21 % | 27 % | 21 % |

*Probabilidades base aproximadas, antes de aplicar las reglas de no repetición.*

| Tiempo de partida | 0 s | 15 s | 30 s | 45 s | 56 s o más |
|---|---|---|---|---|---|
| Velocidad de la lava | 2,2 m/s | 4,2 m/s | 6,1 m/s | 8,1 m/s | 9,5 m/s |

### Reglas del generador

- Hueco vertical de 7,5 a 13,5 m (máximo 10 m junto a un trepador).
- Separación horizontal máxima de 24 m entre apoyos al generarse.
- Nunca dos rocas frágiles ni dos trepadores seguidos.
- La Colibrí ocupa el lugar del último apoyo, así el salto final siempre alcanza.
- **Comprobado:** en 1000 niveles generados (30 241 apoyos), el mayor ascenso exigido fue de 15,8 m.

### Mapa conceptual del nivel

<p align="center"><img src="docs/gdd/mapa-nivel.svg" width="440" alt="Mapa del nivel con inicio, cuatro zonas, apoyos, trepadores, lava, coleccionables planificados y meta"></p>

**Escenas del programa:** `Boot` → `Preloader` (carga y creación de figuras) → `MainMenu` → `Story` (bitácora) → `Game` → `GameOver` (victoria o derrota).

---

## 6. Arte, audio y UI/UX

### 6.1 Dirección de arte ✅

**Estilo:** 2D de formas planas y siluetas claras, dibujado por código con Phaser (sin imágenes externas dentro del juego). Fondo oscuro para que los apoyos y la lava destaquen.

<p align="center"><img src="docs/gdd/paleta.svg" width="520" alt="Paleta: fondo #0c0a1f, lava #ff3d6e, ámbar #ffc24a, neón #5ef2ff, verde #7ee05a"></p>

**Moodboard**

| <img src="docs/gdd/ref-lava-io.jpg" width="250" alt="Flujos de lava en la luna Ío"> | <img src="docs/gdd/ref-estratos.jpg" width="250" alt="Pared con estratos en Marte"> | <img src="docs/gdd/ref-salientes.jpg" width="250" alt="Acantilado con salientes en Marte"> |
|---|---|---|
| **Volcanismo de otro mundo:** lava en la luna Ío | **Paredes de la sima:** estratos en Marte | **Apoyos:** salientes rocosos en Marte |
| [NASA/Caltech-JPL/SwRI/LPI/USRA](https://images.nasa.gov/details/PIA26489) | [NASA/JPL-Caltech/Univ. of Arizona](https://images.nasa.gov/details/PIA19961) | [NASA/JPL-Caltech/Univ. of Arizona](https://images.nasa.gov/details/PIA21760) |

### 6.2 Diseño de audio 🔜

El prototipo **todavía no tiene sonido**. Diseño previsto:

**Música (BGM):** sintetizador ambiental lento, en bucle, con sensación de cueva alienígena. Desde los 150 m se suma percusión para subir la tensión. Empieza tras el primer toque, porque los navegadores bloquean el audio antes.

| Efecto (SFX) | Cuándo suena | Carácter | Prioridad |
|---|---|---|---|
| Salto | Al despegar | Soplido corto y agudo | Alta |
| Aterrizaje | Al pisar un apoyo | Golpe seco | Alta |
| Roca frágil | Al pisarla | Crujido y desprendimiento | Alta |
| Victoria | Al subir a La Colibrí | Motores y acorde ascendente | Alta |
| Derrota | Al tocar la lava | Siseo y nota descendente | Alta |
| Botón | En menús | Clic suave | Media |
| Radio | Mensaje de NOVA | Doble pitido | Media |
| Lava | Cuando está cerca | Rugido en bucle, más fuerte al acercarse | Media |
| Nave y trepador | Al aterrizar encima | Zumbido eléctrico o chirrido | Baja |

### 6.3 Interfaz (UI/UX)

<p align="center"><img src="docs/gdd/hud.svg" width="440" alt="Boceto del HUD en partida y de la pantalla de pausa planificada"></p>

| N.º | Elemento del HUD | Posición | Estado |
|---|---|---|---|
| ① | Cronómetro | Arriba a la izquierda | ✅ |
| ② | Altura sobre la meta | Arriba a la derecha | ✅ |
| ③ | Mensaje de radio | Bajo los contadores | ✅ |
| ④ | Zona de juego | Centro | ✅ |
| ⑤ | Lava | Borde inferior | ✅ |
| ⑥ | Botones táctiles | Abajo (solo pantallas táctiles) | ✅ |

No hay barra de vida, puntaje ni minimapa: un toque de lava termina la partida y la altura ya indica el progreso.

**Flujo de menús**

```mermaid
flowchart LR
  C["Carga"] --> M["Menú principal"]
  M --> B["Bitácora"]
  B --> J["Partida"]
  J --> V["Victoria"]
  J --> D["Derrota"]
  V -- "clic o Enter" --> J
  D -- "clic o Enter" --> J
  V -- "tecla M" --> M
  D -- "tecla M" --> M
  J -. "Esc o P" .-> P["Pausa (planificado)"]
  P -.-> J
  P -.-> M
```

<p align="center">
  <img src="landing/menu.png" width="150" alt="Menú principal">
  <img src="docs/gdd/pantalla-bitacora.png" width="150" alt="Bitácora">
  <img src="landing/gameplay.png" width="150" alt="Partida">
  <img src="docs/gdd/pantalla-final.png" width="150" alt="Pantalla de victoria">
</p>

---

## 7. Alcance técnico y plan de producción (MVP)

### 7.1 Motor y herramientas

| Área | Herramienta |
|---|---|
| Motor | Phaser 3.90.0 (física Arcade) |
| Lenguaje y compilación | TypeScript 5.8.3 y Vite 6.4.5 |
| Arte | `Graphics` de Phaser y SVG |
| Audio 🔜 | [jsfxr](https://sfxr.me) para efectos y [BeepBox](https://www.beepbox.co) para música |
| Editor | Visual Studio Code |
| Asistencia de IA | Claude Code: apoyo en programación y redacción |
| Repositorio | GitHub: [a-sebs/LavaLeap](https://github.com/a-sebs/LavaLeap) |
| Publicación | GitHub Actions → GitHub Pages e itch.io (Butler) |

### 7.2 Matriz MoSCoW

| Prioridad | Alcance | Estado |
|---|---|---|
| **Must Have** | Moverse y saltar (teclado y táctil) · cuatro apoyos con comportamiento propio · lava, derrota y victoria · generación al azar con huecos alcanzables · HUD, menú, bitácora y pantallas finales · versión web publicada | ✅ |
| **Should Have** | Efectos de sonido y música · menú de pausa y botón de silencio · cinco muestras de cristal coleccionables | 🔜 |
| **Could Have** | Fondo distinto por zona · polvo al aterrizar · que la nave arrastre a Kira | 🔜 |
| **Won't Have** | Enemigos que atacan o combate · más niveles o planetas · agarre y escalada libre · multijugador o clasificación en línea · puntos de control, 3D, cinemáticas o doblaje | Fuera |

### 7.3 Plan de lo pendiente

| Orden | Hito | Está terminado cuando… |
|---|---|---|
| 1 | Audio básico | Suenan los efectos de prioridad alta y la música, y se pueden silenciar |
| 2 | Pausa | `Esc`, `P` o ❚❚ detienen lava y cronómetro, y se puede volver |
| 3 | Muestras de cristal | Se recogen, se cuentan en el HUD y salen en la pantalla final |
| 4 | Prueba con 5 personas | Al menos 3 llegan a La Colibrí en 5 intentos; si no, se frena la lava |

| Riesgo | Situación actual | Respuesta |
|---|---|---|
| Dificultad mal calibrada | Probada con un bot automático (ganó en 23–33 s), no con un grupo de jugadores | Hito 4 |
| Comportamiento en móviles | Probado en un navegador con pantalla táctil emulada | Probar en teléfonos reales |
| Alcance del audio | Es el bloque pendiente más grande | Empezar por los cinco efectos de prioridad alta |

### Créditos y licencias

Phaser (MIT) · TypeScript (Apache 2.0) · Vite (MIT) · Imágenes de referencia: NASA, con los créditos indicados en el moodboard.
