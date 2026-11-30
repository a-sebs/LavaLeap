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

export const COLORS = {
  background: 0x1a0b0b,
  basalt: 0x6d5d55,
  obsidian: 0x3d4a6b,
  pumice: 0x7a5a8c,
  crumbling: 0x8a4b3a,
  lava: 0xff5a1f,
  lavaHot: 0xffc93c,
  lavaDark: 0xc0280f,
  skin: 0xf2c29b,
  hair: 0x3b2314,
  shirt: 0x2bb5a5,
  pants: 0x34495e,
};
