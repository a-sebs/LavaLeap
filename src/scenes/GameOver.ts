import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SUMMIT_HEIGHT } from '../config';
import { DEFEAT_LINE, EPILOGUE } from '../story';

interface GameOverData {
  time: number;
  height: number;
  won: boolean;
}

const BEST_HEIGHT_KEY = 'lava-leap-nyx-height';
const BEST_TIME_KEY = 'lava-leap-nyx-time';

export class GameOver extends Phaser.Scene {
  private elapsed = 0;
  private reached = 0;
  private won = false;

  constructor() {
    super('GameOver');
  }

  init(data: GameOverData) {
    this.elapsed = data.time ?? 0;
    this.reached = data.height ?? 0;
    this.won = data.won ?? false;
  }

  create() {
    const cx = GAME_WIDTH / 2;

    this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'abyss').setOrigin(0);
    this.add.tileSprite(0, GAME_HEIGHT - 150, GAME_WIDTH, 32, 'lava-surface').setOrigin(0);
    this.add.tileSprite(0, GAME_HEIGHT - 120, GAME_WIDTH, 120, 'lava-body').setOrigin(0);

    const title = this.won ? '¡A BORDO!' : '¡TE ALCANZÓ\nLA LAVA!';
    this.add
      .text(cx, 110, title, { fontFamily: 'Arial Black, Arial', fontSize: '44px', color: this.won ? '#5ef2ff' : '#ff5c85', align: 'center', stroke: '#05040f', strokeThickness: 8 })
      .setOrigin(0.5);

    this.add
      .text(cx, 190, this.won ? EPILOGUE : DEFEAT_LINE, { fontFamily: 'Arial', fontSize: '19px', color: '#d9fbff', align: 'center', lineSpacing: 4, wordWrap: { width: 410 } })
      .setOrigin(0.5, 0);

    if (this.won) {
      const ship = this.add.image(cx, 346, 'colibri').setScale(0.7);
      this.tweens.add({ targets: ship, y: 334, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }

    this.add.text(cx, 450, this.results(), { fontFamily: 'Arial', fontSize: '26px', color: '#ffffff', align: 'center' }).setOrigin(0.5);

    if (this.won) {
      this.add.text(cx, 538, 'CONTINUARÁ...', { fontFamily: 'Arial Black, Arial', fontSize: '24px', color: '#7ee05a' }).setOrigin(0.5);
    }

    const label = this.won ? 'Clic, toca o ENTER para volver a trepar' : 'Clic, toca o ENTER para reintentar';
    const again = this.add.text(cx, 586, label, { fontFamily: 'Arial', fontSize: '20px', color: '#ffc24a' }).setOrigin(0.5);
    this.tweens.add({ targets: again, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });
    this.add.text(cx, 620, 'M: menú principal', { fontFamily: 'Arial', fontSize: '16px', color: '#bbbbbb' }).setOrigin(0.5);

    // Pequeña espera para no reiniciar con el mismo toque con el que terminó la partida
    this.time.delayedCall(this.won ? 1500 : 400, () => {
      this.input.once('pointerdown', () => this.scene.start('Game'));
      this.input.keyboard?.once('keydown-ENTER', () => this.scene.start('Game'));
      this.input.keyboard?.once('keydown-M', () => this.scene.start('MainMenu'));
    });
  }

  // Al ganar importa el mejor tiempo; al perder, la mayor altura
  private results(): string[] {
    const previousHeight = this.readBest(BEST_HEIGHT_KEY);
    const bestHeight = Math.max(this.reached, previousHeight);
    this.save(BEST_HEIGHT_KEY, bestHeight);

    const lines = [`Altura: ${this.reached} / ${SUMMIT_HEIGHT} m`, `Tiempo: ${this.elapsed.toFixed(1)} s`, ''];

    if (this.won) {
      const previousTime = this.readBest(BEST_TIME_KEY);
      const isRecord = previousTime === 0 || this.elapsed < previousTime;
      const bestTime = isRecord ? this.elapsed : previousTime;
      this.save(BEST_TIME_KEY, bestTime);
      lines.push(`Mejor tiempo: ${bestTime.toFixed(1)} s`);
      if (isRecord && previousTime > 0) lines.push('¡Nuevo récord!');
    } else {
      lines.push(`Récord: ${bestHeight} m`);
      if (this.reached > previousHeight && this.reached > 0) lines.push('¡Nuevo récord!');
    }
    return lines;
  }

  private readBest(key: string): number {
    try {
      return Number(localStorage.getItem(key)) || 0;
    } catch {
      return 0;
    }
  }

  private save(key: string, value: number) {
    try {
      localStorage.setItem(key, String(value));
    } catch {
      // sin almacenamiento disponible
    }
  }
}
