import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';

interface GameOverData {
  time: number;
  height: number;
}

const BEST_KEY = 'lava-leap-best';

export class GameOver extends Phaser.Scene {
  private elapsed = 0;
  private reached = 0;

  constructor() {
    super('GameOver');
  }

  init(data: GameOverData) {
    this.elapsed = data.time ?? 0;
    this.reached = data.height ?? 0;
  }

  create() {
    const cx = GAME_WIDTH / 2;

    const previousBest = this.loadBest();
    const best = Math.max(this.reached, previousBest);
    this.saveBest(best);

    this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'cave').setOrigin(0);
    this.add.tileSprite(0, GAME_HEIGHT - 190, GAME_WIDTH, 32, 'lava-surface').setOrigin(0);
    this.add.tileSprite(0, GAME_HEIGHT - 160, GAME_WIDTH, 160, 'lava-body').setOrigin(0);

    this.add.text(cx, 190, '¡TE ALCANZÓ\nLA LAVA!', { fontFamily: 'Arial Black, Arial', fontSize: '44px', color: '#ff5a1f', align: 'center', stroke: '#2a0a00', strokeThickness: 8 }).setOrigin(0.5);

    const lines = [`Altura: ${this.reached} m`, `Tiempo: ${this.elapsed.toFixed(1)} s`, '', `Récord: ${best} m`];
    if (this.reached > previousBest && this.reached > 0) lines.push('¡Nuevo récord!');
    this.add.text(cx, 370, lines, { fontFamily: 'Arial', fontSize: '28px', color: '#ffffff', align: 'center' }).setOrigin(0.5);

    const again = this.add.text(cx, 520, 'Clic, toca o ENTER para reintentar', { fontFamily: 'Arial', fontSize: '20px', color: '#ffc93c' }).setOrigin(0.5);
    this.tweens.add({ targets: again, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });
    this.add.text(cx, 556, 'M: menú principal', { fontFamily: 'Arial', fontSize: '16px', color: '#bbbbbb' }).setOrigin(0.5);

    // Pequeña espera para no reiniciar con el mismo toque que hizo perder
    this.time.delayedCall(400, () => {
      this.input.once('pointerdown', () => this.scene.start('Game'));
      this.input.keyboard?.once('keydown-ENTER', () => this.scene.start('Game'));
      this.input.keyboard?.once('keydown-M', () => this.scene.start('MainMenu'));
    });
  }

  private loadBest(): number {
    try {
      return Number(localStorage.getItem(BEST_KEY)) || 0;
    } catch {
      return 0;
    }
  }

  private saveBest(value: number) {
    try {
      localStorage.setItem(BEST_KEY, String(value));
    } catch {
      // sin almacenamiento disponible
    }
  }
}
