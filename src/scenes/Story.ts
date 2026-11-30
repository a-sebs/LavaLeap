import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config';
import { INTRO } from '../story';

// Bitácora previa a la partida. Un toque muestra todo el texto; el siguiente empieza a trepar.
export class Story extends Phaser.Scene {
  constructor() {
    super('Story');
  }

  create() {
    const cx = GAME_WIDTH / 2;
    this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'abyss').setOrigin(0);
    this.add.rectangle(cx, 380, 430, 600, 0x05040f, 0.8).setStrokeStyle(2, 0x5ef2ff, 0.6);

    this.add.text(cx, 118, 'BITÁCORA · PLANETA NYX-7', { fontFamily: 'Arial Black, Arial', fontSize: '22px', color: '#5ef2ff' }).setOrigin(0.5);

    let y = 160;
    const paragraphs = INTRO.map((line) => {
      const text = this.add
        .text(cx, y, line, { fontFamily: 'Arial', fontSize: '20px', color: '#ffffff', align: 'center', lineSpacing: 5, wordWrap: { width: 390 } })
        .setOrigin(0.5, 0)
        .setAlpha(0);
      y += text.height + 30;
      return text;
    });

    const prompt = this.add.text(cx, 720, 'Toca o pulsa ENTER para trepar', { fontFamily: 'Arial', fontSize: '20px', color: '#ffc24a' }).setOrigin(0.5);
    this.tweens.add({ targets: prompt, alpha: 0.3, duration: 700, yoyo: true, repeat: -1 });

    const reveals = paragraphs.map((text, i) => this.tweens.add({ targets: text, alpha: 1, delay: i * 1600, duration: 700 }));

    const advance = () => {
      if (paragraphs.some((text) => text.alpha < 1)) {
        reveals.forEach((tween) => tween.remove());
        paragraphs.forEach((text) => text.setAlpha(1));
      } else {
        this.scene.start('Game');
      }
    };

    // Pequeña espera para no saltarse la historia con el mismo toque del menú
    this.time.delayedCall(300, () => {
      this.input.on('pointerdown', advance);
      this.input.keyboard?.on('keydown-ENTER', advance);
      this.input.keyboard?.on('keydown-SPACE', advance);
    });
  }
}
