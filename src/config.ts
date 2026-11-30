// Constantes compartidas del juego
export const GAME_WIDTH = 480;
export const GAME_HEIGHT = 800;

export const GRAVITY = 1000;
export const PLAYER_SPEED = 260;
export const JUMP_VELOCITY = -640; // altura máx. de salto ≈ 205 px

export const ROCK_WIDTH = 96;
export const ROCK_HEIGHT = 24;

// Separación vertical entre rocas (debe ser menor que la altura de salto)
export const GAP_MIN = 75;
export const GAP_MAX = 135;

// La lava sube sola y cada vez más rápido (px/s)
export const LAVA_RISE_START = 22;
export const LAVA_RISE_MAX = 95;
export const LAVA_RISE_ACCEL = 1.3; // px/s ganados por segundo
export const LAVA_MIN_VISIBLE = 40; // la lava siempre asoma al menos esto al fondo de la pantalla
export const LAVA_CATCHUP = 2; // qué tan rápido alcanza ese mínimo si se queda atrás
export const LAVA_START_DELAY = 3000; // ms: si no te mueves, la lava empieza igual

// Meta de la historia: La Colibrí espera a esta altura (en metros)
export const SUMMIT_HEIGHT = 300;

// Paredes de la sima y separación horizontal máxima entre plataformas seguidas
export const WALL_WIDTH = 22;
export const MAX_STEP_X = 240;

export const COLORS = {
  background: 0x0c0a1f,
  strata: 0x191338,
  wall: 0x2c2346,
  wallLight: 0x4b3d6e,
  crystal: 0x4ff3d0,
  rock: 0x8d7a9e,
  rockDark: 0x5a4a6e,
  crumbling: 0xb0654a,
  hull: 0xc3cde2,
  hullDark: 0x66719a,
  neon: 0x5ef2ff,
  alien: 0x7ee05a,
  alienDark: 0x3d8f3a,
  lava: 0xff3d6e,
  lavaHot: 0xffc24a,
  lavaDark: 0xa3104f,
  skin: 0xf2c29b,
  suit: 0xf1f3f8,
  suitShade: 0xaab2c6,
  accent: 0xff9f1c,
};
