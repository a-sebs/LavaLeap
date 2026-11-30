import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, ROCK_HEIGHT, ROCK_WIDTH } from '../config';

export class Preloader extends Phaser.Scene {
  constructor() {
    super('Preloader');
  }

  init() {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2;

    this.add.text(cx, cy - 40, 'Calentando el volcán...', { fontFamily: 'Arial', fontSize: '24px', color: '#ffffff' }).setOrigin(0.5);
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
    this.scene.start('MainMenu');
  }

  // Todas las texturas se dibujan de forma procedural con Graphics
  private makeTextures() {
    const g = this.make.graphics({ x: 0, y: 0 }, false);

    this.makePlayer(g);
    this.makeRocks(g);
    this.makeLava(g);
    this.makeBackground(g);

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

  // Exploradora: pelo, cara, camiseta, pantalón y botas
  private makePlayer(g: Phaser.GameObjects.Graphics) {
    g.fillStyle(COLORS.pants).fillRect(8, 28, 5, 10).fillRect(15, 28, 5, 10); // piernas
    g.fillStyle(0x2b1a10).fillRect(7, 36, 7, 4).fillRect(14, 36, 7, 4); // botas
    g.fillStyle(COLORS.shirt).fillRoundedRect(6, 16, 16, 14, 3); // torso
    g.fillStyle(COLORS.skin).fillRect(2, 18, 4, 9).fillRect(22, 18, 4, 9); // brazos
    g.fillStyle(0xf5a623).fillRect(6, 24, 16, 3); // cinturón
    g.fillStyle(COLORS.skin).fillCircle(14, 9, 8); // cabeza
    g.fillStyle(COLORS.hair).fillRect(6, 1, 16, 5).fillRect(6, 1, 3, 10); // pelo
    g.fillStyle(0x000000).fillCircle(17, 9, 1.5).fillCircle(12, 9, 1.5); // ojos
    g.fillStyle(0xffffff).fillRect(4, 4, 20, 2); // banda de la frente
    g.generateTexture('player', 28, 40);
    g.clear();
  }

  // Rocas con la parte de arriba plana (donde se pisa) y la de abajo irregular
  private makeRocks(g: Phaser.GameObjects.Graphics) {
    const W = ROCK_WIDTH;
    const H = ROCK_HEIGHT;
    const shape = [
      { x: 2, y: 4 }, { x: 10, y: 1 }, { x: 40, y: 0 }, { x: 70, y: 1 }, { x: 88, y: 0 }, { x: W - 1, y: 5 },
      { x: W - 6, y: 14 }, { x: 80, y: 20 }, { x: 62, y: 18 }, { x: 48, y: H - 1 }, { x: 30, y: 19 }, { x: 14, y: 21 }, { x: 4, y: 13 },
    ];
    const rock = (key: string, color: number, detail: () => void) => {
      g.fillStyle(color).fillPoints(shape, true);
      g.fillStyle(0xffffff, 0.18).fillRect(8, 2, W - 16, 4); // borde iluminado
      g.fillStyle(0x000000, 0.25).fillCircle(24, 13, 3).fillCircle(66, 12, 2).fillCircle(44, 15, 2);
      detail();
      g.generateTexture(key, W, H);
      g.clear();
    };

    rock('rock-normal', COLORS.basalt, () => {});
    rock('rock-horizontal', COLORS.obsidian, () => {
      g.fillStyle(0x7fe7ff, 0.9);
      g.fillTriangle(10, 10, 20, 5, 20, 15);
      g.fillTriangle(W - 10, 10, W - 20, 5, W - 20, 15);
    });
    rock('rock-vertical', COLORS.pumice, () => {
      g.fillStyle(0xe6c7ff, 0.9);
      g.fillTriangle(W / 2, 2, W / 2 - 6, 8, W / 2 + 6, 8);
      g.fillTriangle(W / 2, 18, W / 2 - 6, 12, W / 2 + 6, 12);
    });
    rock('rock-crumbling', COLORS.crumbling, () => {
      g.lineStyle(2, COLORS.lavaHot);
      g.lineBetween(30, 1, 38, 10).lineBetween(38, 10, 32, 19);
      g.lineBetween(64, 1, 58, 11).lineBetween(58, 11, 66, 18);
    });

    // Repisa inicial
    g.fillStyle(0x3a2f2b).fillRect(0, 6, GAME_WIDTH, 34);
    g.fillStyle(COLORS.basalt).fillRect(0, 0, GAME_WIDTH, 10);
    g.fillStyle(0xffffff, 0.15).fillRect(0, 0, GAME_WIDTH, 3);
    g.generateTexture('ground', GAME_WIDTH, 40);
    g.clear();
  }

  // Lava: superficie ondulada repetible + cuerpo con burbujas
  private makeLava(g: Phaser.GameObjects.Graphics) {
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

  // Fondo de cueva volcánica repetible
  private makeBackground(g: Phaser.GameObjects.Graphics) {
    g.fillStyle(COLORS.background).fillRect(0, 0, 256, 256);
    for (let i = 0; i < 18; i++) {
      g.fillStyle(0x2a1210, Phaser.Math.FloatBetween(0.5, 1));
      g.fillCircle(Phaser.Math.Between(0, 255), Phaser.Math.Between(0, 255), Phaser.Math.Between(10, 30));
    }
    for (let i = 0; i < 25; i++) {
      g.fillStyle(COLORS.lava, Phaser.Math.FloatBetween(0.2, 0.6));
      g.fillCircle(Phaser.Math.Between(0, 255), Phaser.Math.Between(0, 255), Phaser.Math.FloatBetween(0.6, 1.4));
    }
    g.generateTexture('cave', 256, 256);
    g.clear();
  }
}
