import Phaser from 'phaser';
import { COLORS, GAME_HEIGHT, GAME_WIDTH } from '../config';

export class MainMenu extends Phaser.Scene {
  constructor() {
    super('MainMenu');
  }

  create() {
    const cx = GAME_WIDTH / 2;

    this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'cave').setOrigin(0);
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

    this.add.image(cx, 120, 'icon');
    this.add.text(cx, 200, 'LAVA LEAP', { fontFamily: 'Arial Black, Arial', fontSize: '56px', color: '#ff7a2f', stroke: '#2a0a00', strokeThickness: 8 }).setOrigin(0.5);
    this.add.text(cx, 248, 'Escape del Volcán', { fontFamily: 'Arial', fontSize: '22px', color: '#ffc93c' }).setOrigin(0.5);

    const help = [
      'El volcán despertó y la lava sube sin parar.',
      'Salta de roca en roca hasta la cima.',
      '¡Si tocas la lava, se acabó!',
      '',
      '← → / A D : moverse',
      '↑ / W / Espacio : saltar',
      'Móvil: botones en pantalla',
    ];
    this.add.text(cx, 375, help, { fontFamily: 'Arial', fontSize: '19px', color: '#ffffff', align: 'center' }).setOrigin(0.5);

    const legend: [string, string][] = [
      ['rock-normal', 'Basalto: firme'],
      ['rock-horizontal', 'Obsidiana: flota ← →'],
      ['rock-vertical', 'Pómez: flota ↑ ↓'],
      ['rock-crumbling', 'Roca agrietada: se rompe'],
    ];
    legend.forEach(([key, label], i) => {
      const y = 500 + i * 36;
      this.add.image(cx - 95, y, key).setScale(0.6);
      this.add.text(cx - 50, y, label, { fontFamily: 'Arial', fontSize: '18px', color: '#eeeeee' }).setOrigin(0, 0.5);
    });

    const start = this.add.text(cx, 680, 'Clic, toca o pulsa ENTER para jugar', { fontFamily: 'Arial', fontSize: '20px', color: '#ffc93c', stroke: '#000000', strokeThickness: 4 }).setOrigin(0.5);
    this.tweens.add({ targets: start, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });

    this.input.once('pointerdown', () => this.startGame());
    this.input.keyboard?.once('keydown-ENTER', () => this.startGame());
    this.input.keyboard?.once('keydown-SPACE', () => this.startGame());

    this.cameras.main.setBackgroundColor(COLORS.background);
  }

  private startGame() {
    this.scene.start('Game');
  }
}
