import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH, SUMMIT_HEIGHT } from '../config';

export class MainMenu extends Phaser.Scene {
  constructor() {
    super('MainMenu');
  }

  create() {
    const cx = GAME_WIDTH / 2;

    this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'abyss').setOrigin(0);
    // Las dos lunas de Nyx-7
    this.add.circle(412, 70, 34, 0xb48cff, 0.5);
    this.add.circle(424, 62, 28, COLORS.background, 0.45);
    this.add.circle(62, 128, 13, COLORS.crystal, 0.45);

    this.add.tileSprite(0, GAME_HEIGHT - 70, GAME_WIDTH, 32, 'lava-surface').setOrigin(0);
    this.add.tileSprite(0, GAME_HEIGHT - 40, GAME_WIDTH, 40, 'lava-body').setOrigin(0);
    this.add.particles(0, GAME_HEIGHT, 'ember', {
      x: { min: 0, max: GAME_WIDTH },
      speedY: { min: -120, max: -40 },
      speedX: { min: -15, max: 15 },
      lifespan: 4000,
      scale: { start: 0.8, end: 0 },
      alpha: { start: 1, end: 0 },
      frequency: 120,
    });

    this.add.image(cx, 92, 'icon');
    this.add.text(cx, 170, 'LAVA LEAP', { fontFamily: 'Arial Black, Arial', fontSize: '56px', color: '#ff5c85', stroke: '#2a0016', strokeThickness: 8 }).setOrigin(0.5);
    this.add.text(cx, 218, 'Escape de Nyx-7', { fontFamily: 'Arial', fontSize: '22px', color: '#ffc24a' }).setOrigin(0.5);

    const premise = ['El planeta despertó y la lava sube sin parar.', `Trepa ${SUMMIT_HEIGHT} metros hasta tu nave.`, '¡Si tocas la lava, se acabó!'];
    this.add.text(cx, 280, premise, { fontFamily: 'Arial', fontSize: '19px', color: '#ffffff', align: 'center' }).setOrigin(0.5);

    const legend: [string, string][] = [
      ['rock-normal', 'Saliente de roca: firme'],
      ['rock-crumbling', 'Roca frágil: se rompe'],
      ['ship-0', 'Nave a la deriva: ← →'],
      ['alien-0', 'Trepador: sube y baja'],
    ];
    legend.forEach(([key, label], i) => {
      const y = 366 + i * 46;
      this.add.image(cx - 110, y, key).setScale(0.7);
      this.add.text(cx - 62, y, label, { fontFamily: 'Arial', fontSize: '18px', color: '#eeeeee' }).setOrigin(0, 0.5);
    });

    const controls = ['← → / A D : moverse', '↑ / W / Espacio : saltar', 'Móvil: botones en pantalla'];
    this.add.text(cx, 585, controls, { fontFamily: 'Arial', fontSize: '17px', color: '#c9c3e6', align: 'center' }).setOrigin(0.5);

    const start = this.add.text(cx, 672, 'Clic, toca o pulsa ENTER para jugar', { fontFamily: 'Arial', fontSize: '20px', color: '#ffc24a', stroke: '#000000', strokeThickness: 4 }).setOrigin(0.5);
    this.tweens.add({ targets: start, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });

    this.input.once('pointerdown', () => this.startGame());
    this.input.keyboard?.once('keydown-ENTER', () => this.startGame());
    this.input.keyboard?.once('keydown-SPACE', () => this.startGame());

    this.cameras.main.setBackgroundColor(COLORS.background);
  }

  private startGame() {
    this.scene.start('Story');
  }
}
