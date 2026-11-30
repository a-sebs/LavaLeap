import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, ROCK_HEIGHT, ROCK_WIDTH, WALL_WIDTH } from '../config';

type G = Phaser.GameObjects.Graphics;

export class Preloader extends Phaser.Scene {
  constructor() {
    super('Preloader');
  }

  init() {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.add.text(cx, cy - 40, 'Aterrizando en Nyx-7...', { fontFamily: 'Arial', fontSize: '24px', color: '#ffffff' }).setOrigin(0.5);
    this.add.rectangle(cx, cy, 300, 24).setStrokeStyle(2, 0xffffff);
    const bar = this.add.rectangle(cx - 148, cy, 4, 20, COLORS.lava).setOrigin(0, 0.5);

    this.load.on('progress', (progress: number) => {
      bar.width = 4 + 292 * progress;
    });
  }

  preload() {
    // Los assets estáticos van en public/ y se cargan con rutas relativas,
    // por ejemplo: this.load.audio('jump', 'sounds/jump.mp3');
    this.load.svg('icon', 'favicon.svg', { width: 72, height: 72 });
  }

  create() {
    this.makeTextures();
    this.makeAnimations();
    this.scene.start('MainMenu');
  }

  // Todas las texturas se dibujan de forma procedural con Graphics
  private makeTextures() {
    const g = this.make.graphics({ x: 0, y: 0 }, false);

    this.makePlayer(g, 'player', false);
    this.makePlayer(g, 'player-jump', true);
    this.makeRocks(g);
    this.makeShip(g, 0);
    this.makeShip(g, 1);
    this.makeAlien(g, 0);
    this.makeAlien(g, 1);
    this.makeRescueShip(g);
    this.makeLava(g);
    this.makeBackground(g);
    this.makeWall(g);

    // Brasa (partícula)
    g.fillStyle(COLORS.lavaHot).fillCircle(3, 3, 3);
    g.generateTexture('ember', 6, 6);
    g.clear();

    // Botón táctil
    g.fillStyle(0xffffff, 0.18).fillCircle(40, 40, 40);
    g.lineStyle(3, 0xffffff, 0.5).strokeCircle(40, 40, 38);
    g.generateTexture('btn', 80, 80);

    g.destroy();
  }

  private makeAnimations() {
    for (const key of ['ship', 'alien']) {
      if (this.anims.exists(key)) continue;
      this.anims.create({ key, frames: [{ key: `${key}-0` }, { key: `${key}-1` }], frameRate: 5, repeat: -1 });
    }
  }

  // Kira con traje espacial. Al saltar levanta los brazos y el piolet, como si buscara agarre
  private makePlayer(g: G, key: string, jumping: boolean) {
    g.fillStyle(COLORS.accent).fillRoundedRect(2, 16, 7, 15, 2); // mochila de oxígeno
    g.fillStyle(COLORS.suitShade);
    if (jumping) g.fillRect(7, 29, 6, 6).fillRect(17, 29, 6, 6); // piernas separadas
    else g.fillRect(9, 29, 5, 8).fillRect(16, 29, 5, 8);
    g.fillStyle(0x30344a);
    if (jumping) g.fillRect(5, 34, 8, 4).fillRect(18, 34, 8, 4);
    else g.fillRect(8, 36, 7, 4).fillRect(16, 36, 7, 4); // botas
    g.fillStyle(COLORS.suit).fillRoundedRect(7, 17, 15, 14, 4); // torso
    g.fillStyle(COLORS.accent).fillRect(7, 25, 15, 3); // cinturón de escalada
    g.fillStyle(COLORS.suit);
    if (jumping) g.fillRect(22, 6, 4, 15).fillRect(3, 9, 4, 12); // brazos arriba
    else g.fillRect(20, 19, 5, 9);
    g.fillStyle(0x30344a);
    if (jumping) g.fillRect(22, 4, 5, 4).fillRect(2, 7, 5, 4);
    else g.fillRect(20, 27, 5, 4); // guantes
    if (jumping) g.fillStyle(COLORS.neon).fillRect(23, 0, 2, 5).fillRect(20, 0, 8, 2); // piolet
    g.fillStyle(COLORS.suit).fillCircle(14, 11, 9); // casco
    g.fillStyle(0x23477a).fillRoundedRect(11, 6, 13, 11, 4); // visor
    g.fillStyle(COLORS.skin).fillCircle(18, 12, 4);
    g.fillStyle(0x000000).fillCircle(17, 11, 1).fillCircle(20, 11, 1);
    g.fillStyle(0xffffff, 0.7).fillRect(13, 7, 5, 2); // reflejo
    g.generateTexture(key, 28, 40);
    g.clear();
  }

  // Salientes de roca: la parte de arriba es plana (donde se pisa) y la de abajo irregular
  private makeRocks(g: G) {
    const W = ROCK_WIDTH;
    const H = ROCK_HEIGHT;
    const shape = [
      { x: 2, y: 4 }, { x: 10, y: 1 }, { x: 40, y: 0 }, { x: 70, y: 1 }, { x: 88, y: 0 }, { x: W - 1, y: 5 },
      { x: W - 6, y: 14 }, { x: 80, y: 20 }, { x: 62, y: 18 }, { x: 48, y: H - 1 }, { x: 30, y: 19 }, { x: 14, y: 21 }, { x: 4, y: 13 },
    ];
    const rock = (key: string, color: number, detail: () => void) => {
      g.fillStyle(color).fillPoints(shape, true);
      g.fillStyle(0xffffff, 0.22).fillRect(8, 2, W - 16, 4); // borde iluminado
      g.fillStyle(0x000000, 0.25).fillCircle(24, 13, 3).fillCircle(66, 12, 2).fillCircle(44, 15, 2);
      detail();
      g.generateTexture(key, W, H);
      g.clear();
    };

    rock('rock-normal', COLORS.rock, () => {
      g.fillStyle(COLORS.crystal, 0.9).fillTriangle(74, 14, 82, 14, 79, 22).fillTriangle(18, 15, 24, 15, 20, 21);
    });
    rock('rock-crumbling', COLORS.crumbling, () => {
      g.lineStyle(2, COLORS.lavaHot);
      g.lineBetween(30, 1, 38, 10).lineBetween(38, 10, 32, 19);
      g.lineBetween(64, 1, 58, 11).lineBetween(58, 11, 66, 18);
      g.lineBetween(38, 10, 50, 13);
    });

    // Repisa inicial
    g.fillStyle(COLORS.wall).fillRect(0, 6, GAME_WIDTH, 34);
    g.fillStyle(COLORS.rockDark).fillRect(0, 0, GAME_WIDTH, 10);
    g.fillStyle(0xffffff, 0.18).fillRect(0, 0, GAME_WIDTH, 3);
    g.generateTexture('ground', GAME_WIDTH, 40);
    g.clear();
  }

  // Nave a la deriva: cubierta plana, luces que parpadean y motor debajo
  private makeShip(g: G, frame: number) {
    g.fillStyle(COLORS.neon, 0.35).fillEllipse(48, 28, 30 + frame * 8, 7); // empuje
    g.fillStyle(COLORS.neon, 0.9).fillEllipse(48, 20, 32, 12); // motor
    g.fillStyle(COLORS.hullDark).fillEllipse(48, 14, 74, 15);
    g.fillStyle(COLORS.hull).fillEllipse(48, 10, 94, 14);
    g.fillStyle(COLORS.hull).fillRoundedRect(8, 0, 80, 10, 4); // cubierta
    g.fillStyle(0xffffff, 0.7).fillRect(14, 1, 68, 2);
    [16, 32, 48, 64, 80].forEach((x, i) => {
      g.fillStyle((i + frame) % 2 ? COLORS.lavaHot : COLORS.neon).fillCircle(x, 11, 3);
    });
    g.generateTexture(`ship-${frame}`, ROCK_WIDTH, 32);
    g.clear();
  }

  // Trepador: caparazón plano, patas agarradas a la pared (izquierda) y cabeza hacia el centro
  private makeAlien(g: G, frame: number) {
    const step = frame ? 4 : -4;
    const legs: [number, number, number, number, number, number][] = [
      [22, 12, 9, 15 + step, 2, 27 + step],
      [40, 14, 27, 27 - step, 9, 35 - step],
      [58, 14, 54, 29 + step, 35, 37 + step / 2],
    ];
    legs.forEach(([x1, y1, x2, y2, x3, y3]) => {
      g.lineStyle(5, COLORS.alienDark).lineBetween(x1, y1, x2, y2).lineBetween(x2, y2, x3, y3);
      g.fillStyle(0xe9ffd9).fillCircle(x3, y3, 2.5); // garra
    });
    g.fillStyle(COLORS.alienDark).fillRoundedRect(8, 4, 66, 14, 7);
    g.fillStyle(COLORS.alien).fillRoundedRect(6, 0, 72, 14, 7); // caparazón
    g.fillStyle(0xffffff, 0.3).fillRect(14, 2, 54, 3);
    g.fillStyle(COLORS.alienDark).fillCircle(24, 9, 3).fillCircle(42, 8, 4).fillCircle(58, 10, 2.5);
    g.fillStyle(COLORS.alien).fillCircle(80, 14, 13); // cabeza
    g.fillStyle(0xffffff).fillCircle(78, 11, 5).fillCircle(88, 13, 4.5);
    g.fillStyle(0x14002b).fillCircle(80, 11, 2.5).fillCircle(89, 13, 2.2);
    g.lineStyle(2, 0x14002b).lineBetween(79, 21, 87, 21);
    g.generateTexture(`alien-${frame}`, ROCK_WIDTH, 40);
    g.clear();
  }

  // La Colibrí: la nave de Kira, meta de la partida
  private makeRescueShip(g: G) {
    g.fillStyle(COLORS.lavaHot, 0.8).fillTriangle(52, 52, 72, 52, 62, 76).fillTriangle(148, 52, 168, 52, 158, 76);
    g.fillStyle(COLORS.hullDark).fillRoundedRect(45, 40, 34, 16, 5).fillRoundedRect(141, 40, 34, 16, 5);
    g.fillStyle(COLORS.hullDark).fillEllipse(110, 28, 180, 40);
    g.fillStyle(COLORS.hull).fillEllipse(110, 18, 218, 28);
    g.fillStyle(COLORS.hull).fillRoundedRect(8, 0, 204, 18, 7); // cubierta
    g.fillStyle(COLORS.accent).fillRect(14, 13, 192, 4);
    for (let x = 50; x <= 170; x += 30) g.fillStyle(COLORS.neon).fillCircle(x, 30, 7);
    g.generateTexture('colibri', 220, 78);
    g.clear();
  }

  // Lava: superficie ondulada repetible + cuerpo con burbujas
  private makeLava(g: G) {
    const points: Phaser.Types.Math.Vector2Like[] = [{ x: 0, y: 32 }];
    for (let x = 0; x <= 64; x += 4) points.push({ x, y: 8 + Math.sin((x / 64) * Math.PI * 2) * 5 });
    points.push({ x: 64, y: 32 });
    g.fillStyle(COLORS.lava).fillPoints(points, true);
    g.lineStyle(3, COLORS.lavaHot);
    for (let x = 0; x < 64; x += 4) {
      const y1 = 8 + Math.sin((x / 64) * Math.PI * 2) * 5;
      const y2 = 8 + Math.sin(((x + 4) / 64) * Math.PI * 2) * 5;
      g.lineBetween(x, y1, x + 4, y2);
    }
    g.generateTexture('lava-surface', 64, 32);
    g.clear();

    g.fillStyle(COLORS.lava).fillRect(0, 0, 64, 64);
    g.fillStyle(COLORS.lavaDark, 0.6).fillCircle(12, 20, 7).fillCircle(46, 44, 9).fillCircle(30, 58, 5);
    g.fillStyle(COLORS.lavaHot, 0.7).fillCircle(50, 12, 3).fillCircle(20, 46, 2).fillCircle(8, 60, 2);
    g.generateTexture('lava-body', 64, 64);
    g.clear();
  }

  // Interior de la sima: estratos de roca alienígena y esporas luminosas
  private makeBackground(g: G) {
    const S = 256;
    // Dibuja el círculo también "al otro lado" para que el mosaico no tenga cortes
    const wrapped = (x: number, y: number, r: number) => {
      for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) g.fillCircle(x + dx, y + dy, r);
    };
    g.fillStyle(COLORS.background).fillRect(0, 0, S, S);
    for (let i = 0; i < 14; i++) {
      g.fillStyle(COLORS.strata, Phaser.Math.FloatBetween(0.4, 0.8));
      wrapped(Phaser.Math.Between(0, S), Phaser.Math.Between(0, S), Phaser.Math.Between(12, 34));
    }
    for (let i = 0; i < 28; i++) {
      g.fillStyle(i % 3 ? 0xffffff : COLORS.crystal, Phaser.Math.FloatBetween(0.2, 0.6));
      wrapped(Phaser.Math.Between(0, S), Phaser.Math.Between(0, S), Phaser.Math.FloatBetween(0.6, 1.5));
    }
    g.generateTexture('abyss', S, S);
    g.clear();
  }

  // Pared lateral (la izquierda; la derecha es la misma en espejo)
  private makeWall(g: G) {
    const W = WALL_WIDTH + 6;
    const edge = [W - 4, W, W - 8, W - 2, W - 6, W - 1, W - 9, W - 3, W - 4];
    const points = [{ x: 0, y: 0 }, ...edge.map((x, i) => ({ x, y: i * 32 })), { x: 0, y: 256 }];
    g.fillStyle(COLORS.wall).fillPoints(points, true);
    g.lineStyle(3, COLORS.wallLight);
    edge.slice(1).forEach((x, i) => g.lineBetween(edge[i], i * 32, x, (i + 1) * 32));
    g.lineStyle(2, 0x000000, 0.3);
    [40, 104, 150, 222].forEach((y) => g.lineBetween(0, y, 18, y + 9));
    g.fillStyle(COLORS.crystal, 0.85).fillTriangle(8, 70, 22, 76, 8, 80).fillTriangle(6, 184, 19, 178, 8, 192);
    g.generateTexture('wall', W, 256);
    g.clear();
  }
}
