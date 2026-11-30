import Phaser from 'phaser';
import {
  COLORS,
  GAME_HEIGHT,
  GAME_WIDTH,
  GAP_MAX,
  GAP_MIN,
  JUMP_VELOCITY,
  LAVA_CATCHUP,
  LAVA_MIN_VISIBLE,
  LAVA_RISE_ACCEL,
  LAVA_RISE_MAX,
  LAVA_RISE_START,
  LAVA_START_DELAY,
  MAX_STEP_X,
  PLAYER_SPEED,
  ROCK_HEIGHT,
  ROCK_WIDTH,
  SUMMIT_HEIGHT,
  WALL_WIDTH,
} from '../config';
import { RADIO } from '../story';

// normal: saliente firme · crumbling: roca frágil · horizontal: nave · vertical: trepador
type RockType = 'normal' | 'horizontal' | 'vertical' | 'crumbling';

type Rock = Phaser.Physics.Arcade.Sprite & {
  kind: RockType;
  baseY: number;
  range: number;
  breaking: boolean;
};

const WORLD_TOP = -10_000_000;
const GROUND_TOP = GAME_HEIGHT - 110;
const LAVA_VISIBLE = 120; // cuánta lava se ve como mínimo al fondo de la pantalla
const LAVA_START_Y = GAME_HEIGHT - LAVA_MIN_VISIBLE; // empieza bajo la repisa inicial
const SUMMIT_Y = GROUND_TOP - SUMMIT_HEIGHT * 10;

export class Game extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Image;
  private rocks!: Phaser.Physics.Arcade.Group;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<'A' | 'D' | 'W', Phaser.Input.Keyboard.Key>;
  private background!: Phaser.GameObjects.TileSprite;
  private walls: Phaser.GameObjects.TileSprite[] = [];
  private shipGroup!: Phaser.Physics.Arcade.StaticGroup;
  private radio?: Phaser.GameObjects.Container;
  private radioIndex = 0;
  private shipPlaced = false;
  private lastX = GAME_WIDTH / 2;
  private lavaSurface!: Phaser.GameObjects.TileSprite;
  private lavaBody!: Phaser.GameObjects.TileSprite;
  private lavaGlow!: Phaser.GameObjects.Rectangle;
  private hudTime!: Phaser.GameObjects.Text;
  private hudHeight!: Phaser.GameObjects.Text;

  private touch = { left: false, right: false, jump: false };
  private elapsed = 0;
  private started = false;
  private finished = false;
  private riseSpeed = LAVA_RISE_START;
  private lavaY = LAVA_START_Y;
  private cameraBottom = GAME_HEIGHT; // límite inferior de la cámara: solo puede subir
  private highestRockY = 0;
  private lastKind: RockType = 'normal';
  private maxHeight = 0;

  constructor() {
    super('Game');
  }

  init() {
    // Reiniciar estado al volver a jugar
    this.touch = { left: false, right: false, jump: false };
    this.elapsed = 0;
    this.started = false;
    this.finished = false;
    this.riseSpeed = LAVA_RISE_START;
    this.lavaY = LAVA_START_Y;
    this.cameraBottom = GAME_HEIGHT;
    this.lastKind = 'normal';
    this.maxHeight = 0;
    this.radio = undefined;
    this.radioIndex = 0;
    this.shipPlaced = false;
    this.lastX = GAME_WIDTH / 2;
  }

  create() {
    // Límites del mundo: las paredes de la sima a los lados y sin suelo (abajo solo espera la lava)
    this.physics.world.setBounds(WALL_WIDTH, WORLD_TOP, GAME_WIDTH - WALL_WIDTH * 2, -WORLD_TOP + GAME_HEIGHT + 2000);
    this.physics.world.setBoundsCollision(true, true, true, false);

    this.background = this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'abyss').setOrigin(0).setScrollFactor(0);
    const wall = (x: number) => this.add.tileSprite(x, 0, WALL_WIDTH + 6, GAME_HEIGHT, 'wall').setScrollFactor(0).setDepth(1);
    this.walls = [wall(0).setOrigin(0), wall(GAME_WIDTH).setOrigin(1, 0).setFlipX(true)];

    // Plataformas
    this.rocks = this.physics.add.group({ allowGravity: false, immovable: true });
    this.shipGroup = this.physics.add.staticGroup();
    const ground = this.physics.add.staticImage(GAME_WIDTH / 2, GROUND_TOP + 20, 'ground').setDepth(2);

    this.highestRockY = GROUND_TOP;
    this.fillRocks(-GAME_HEIGHT);

    // Exploradora
    this.player = this.physics.add.image(GAME_WIDTH / 2, GROUND_TOP - 20, 'player');
    this.player.setCollideWorldBounds(true).setDepth(10);
    (this.player.body as Phaser.Physics.Arcade.Body).setSize(18, 38).setOffset(5, 2);

    this.physics.add.collider(this.player, ground);
    this.physics.add.collider(this.player, this.rocks, (_p, rock) => this.onLand(rock as Rock));
    this.physics.add.collider(this.player, this.shipGroup, () => this.win());

    // Lava: resplandor, superficie ondulada y cuerpo
    this.lavaGlow = this.add.rectangle(0, 0, GAME_WIDTH, 80, COLORS.lava, 0.18).setOrigin(0, 1).setDepth(19);
    this.lavaSurface = this.add.tileSprite(0, 0, GAME_WIDTH, 32, 'lava-surface').setOrigin(0).setDepth(20);
    this.lavaBody = this.add.tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'lava-body').setOrigin(0).setDepth(20);
    this.placeLava();

    this.add
      .particles(0, GAME_HEIGHT + 10, 'ember', {
        x: { min: 0, max: GAME_WIDTH },
        speedY: { min: -160, max: -60 },
        speedX: { min: -20, max: 20 },
        lifespan: 3500,
        scale: { start: 0.7, end: 0 },
        alpha: { start: 0.9, end: 0 },
        frequency: 90,
      })
      .setScrollFactor(0)
      .setDepth(25);

    // Cámara: sigue a la exploradora en vertical, pero su límite inferior solo sube
    this.cameras.main.startFollow(this.player, true, 0, 0.12);
    this.updateCameraBounds();

    // Controles
    const kb = this.input.keyboard!;
    this.cursors = kb.createCursorKeys();
    this.keys = kb.addKeys('A,D,W') as Record<'A' | 'D' | 'W', Phaser.Input.Keyboard.Key>;

    this.createHud();
    this.time.delayedCall(LAVA_START_DELAY, () => (this.started = true));
    if (this.sys.game.device.input.touch) this.createTouchControls();
  }

  update(_time: number, delta: number) {
    this.lavaSurface.tilePositionX += delta * 0.03;
    this.lavaBody.tilePositionY -= delta * 0.01;
    this.updateRocks();
    if (this.finished) return;

    const dt = delta / 1000;
    const body = this.player.body as Phaser.Physics.Arcade.Body;

    // Movimiento horizontal
    const left = this.cursors.left.isDown || this.keys.A.isDown || this.touch.left;
    const right = this.cursors.right.isDown || this.keys.D.isDown || this.touch.right;
    const dir = (right ? 1 : 0) - (left ? 1 : 0);
    this.player.setVelocityX(dir * PLAYER_SPEED);
    if (dir !== 0) {
      this.player.setFlipX(dir < 0);
      this.started = true;
    }

    // Salto
    const jump = this.cursors.up.isDown || this.cursors.space.isDown || this.keys.W.isDown || this.touch.jump;
    const onFloor = body.blocked.down || body.touching.down;
    if (jump && onFloor) {
      this.player.setVelocityY(JUMP_VELOCITY);
      this.started = true;
    }
    this.player.setAngle(onFloor ? 0 : Phaser.Math.Clamp(body.velocity.x / 30, -8, 8));
    // Umbral de velocidad para que la pose no parpadee sobre un trepador que baja
    this.player.setTexture(!onFloor && Math.abs(body.velocity.y) > 100 ? 'player-jump' : 'player');

    // Cronómetro y altura
    if (this.started) this.elapsed += dt;
    this.maxHeight = Phaser.Math.Clamp(Math.floor((GROUND_TOP - body.bottom) / 10), this.maxHeight, SUMMIT_HEIGHT);
    this.hudTime.setText(`Tiempo: ${this.elapsed.toFixed(1)} s`);
    this.hudHeight.setText(`Altura: ${this.maxHeight} / ${SUMMIT_HEIGHT} m`);
    if (this.radioIndex < RADIO.length && this.maxHeight >= RADIO[this.radioIndex].height) {
      this.showRadio(RADIO[this.radioIndex++].text);
    }

    // La lava sube cada vez más rápido y, si se queda atrás, alcanza el fondo de la pantalla
    const cam = this.cameras.main;
    if (this.started) {
      this.riseSpeed = Math.min(LAVA_RISE_MAX, this.riseSpeed + LAVA_RISE_ACCEL * dt);
      this.lavaY -= this.riseSpeed * dt;
      const target = cam.scrollY + GAME_HEIGHT - LAVA_MIN_VISIBLE;
      if (this.lavaY > target) this.lavaY -= (this.lavaY - target) * LAVA_CATCHUP * dt;
    }
    this.placeLava();

    // La cámara nunca baja y empuja hacia arriba junto con la lava
    this.cameraBottom = Math.min(this.cameraBottom, cam.scrollY + GAME_HEIGHT, this.lavaY + LAVA_VISIBLE);
    this.updateCameraBounds();

    this.background.tilePositionY = cam.scrollY * 0.3;
    // Las paredes se mueven a la par del mundo, para que los trepadores parezcan agarrados a ellas
    this.walls.forEach((w) => (w.tilePositionY = cam.scrollY));

    this.fillRocks(cam.scrollY - 200);
    this.meltRocks();

    // Perder: tocar la lava
    if (body.bottom > this.lavaY + 4) this.burn();
  }

  private placeLava() {
    this.lavaGlow.y = this.lavaY;
    this.lavaSurface.y = this.lavaY - 8; // el centro de la onda queda en lavaY
    this.lavaBody.y = this.lavaY + 22;
  }

  private updateCameraBounds() {
    this.cameras.main.setBounds(0, WORLD_TOP, GAME_WIDTH, this.cameraBottom - WORLD_TOP);
  }

  // ---------- Plataformas ----------

  private fillRocks(untilY: number) {
    while (!this.shipPlaced && this.highestRockY > untilY) {
      const kind = this.pickKind();
      // Junto a un trepador se deja menos hueco, porque puede estar en su punto más alto
      const maxGap = this.lastKind === 'vertical' || kind === 'vertical' ? GAP_MAX - 35 : GAP_MAX;
      this.highestRockY -= Phaser.Math.Between(GAP_MIN, maxGap);
      if (this.highestRockY <= SUMMIT_Y) {
        this.placeShip(this.highestRockY);
        return;
      }
      this.spawnRock(kind, this.highestRockY);
      this.lastKind = kind;
    }
  }

  // La Colibrí ocupa el lugar de la última plataforma, así el salto final siempre es alcanzable
  private placeShip(y: number) {
    this.shipPlaced = true;
    const top = y - ROCK_HEIGHT / 2;
    const beacon = this.add.rectangle(GAME_WIDTH / 2, top, 90, 420, 0x5ef2ff, 0.12).setOrigin(0.5, 1);
    this.tweens.add({ targets: beacon, alpha: 0.3, duration: 800, yoyo: true, repeat: -1 });

    const ship = this.shipGroup.create(GAME_WIDTH / 2, top + 39, 'colibri') as Phaser.Physics.Arcade.Sprite;
    ship.setDepth(3);
    const body = ship.body as Phaser.Physics.Arcade.StaticBody;
    body.setSize(204, 12, false).setOffset(8, 0);
    body.checkCollision.down = false;
    body.checkCollision.left = false;
    body.checkCollision.right = false;

    this.add
      .text(GAME_WIDTH / 2, top - 70, 'LA COLIBRÍ', { fontFamily: 'Arial Black, Arial', fontSize: '24px', color: '#5ef2ff', stroke: '#05040f', strokeThickness: 5 })
      .setOrigin(0.5);
  }

  private pickKind(): RockType {
    const height = (GROUND_TOP - this.highestRockY) / 10;
    if (height < 40) return 'normal';
    const d = Phaser.Math.Clamp(height / 400, 0, 1); // dificultad 0..1

    const r = Math.random();
    const pCrumble = 0.1 + 0.15 * d;
    const pHoriz = 0.15 + 0.15 * d;
    const pVert = 0.1 + 0.15 * d;

    // Nunca dos rocas frágiles seguidas, para que siempre haya camino
    if (r < pCrumble && this.lastKind !== 'crumbling') return 'crumbling';
    if (r < pCrumble + pHoriz) return 'horizontal';
    // Ni dos trepadores seguidos, para que no se monten uno encima del otro
    if (r < pCrumble + pHoriz + pVert && this.lastKind !== 'vertical') return 'vertical';
    return 'normal';
  }

  private spawnRock(kind: RockType, y: number) {
    const half = ROCK_WIDTH / 2;
    const minX = WALL_WIDTH + half + 4;
    const maxX = GAME_WIDTH - minX;
    const onLeft = this.lastX < GAME_WIDTH / 2;

    // El trepador va pegado a la pared más cercana a la plataforma anterior
    const x =
      kind === 'vertical'
        ? onLeft ? WALL_WIDTH + half - 6 : GAME_WIDTH - WALL_WIDTH - half + 6
        : Phaser.Math.Between(Math.max(minX, this.lastX - MAX_STEP_X), Math.min(maxX, this.lastX + MAX_STEP_X));
    this.lastX = x;

    const texture = kind === 'horizontal' ? 'ship-0' : kind === 'vertical' ? 'alien-0' : `rock-${kind}`;
    const rock = this.rocks.create(x, y, texture) as Rock;
    rock.setDepth(2);
    rock.kind = kind;
    rock.baseY = y;
    rock.range = 0;
    rock.breaking = false;
    if (kind === 'horizontal') rock.play('ship');
    if (kind === 'vertical') rock.play('alien').setFlipX(!onLeft);

    // Rocas de un solo sentido: se atraviesan desde abajo y se pisan desde arriba
    const body = rock.body as Phaser.Physics.Arcade.Body;
    body.checkCollision.down = false;
    body.checkCollision.left = false;
    body.checkCollision.right = false;
    body.setSize(ROCK_WIDTH - 6, ROCK_HEIGHT / 2).setOffset(3, 0);

    if (kind === 'horizontal') {
      rock.setCollideWorldBounds(true);
      rock.setBounce(1, 0);
      rock.setVelocityX(Phaser.Math.Between(60, 130) * (Math.random() < 0.5 ? -1 : 1));
    } else if (kind === 'vertical') {
      rock.range = Phaser.Math.Between(30, 50);
      rock.setVelocityY(Phaser.Math.Between(40, 80));
    }
  }

  private updateRocks() {
    for (const obj of this.rocks.getChildren()) {
      const rock = obj as Rock;
      if (rock.kind !== 'vertical') continue;
      const body = rock.body as Phaser.Physics.Arcade.Body;
      if (rock.y > rock.baseY + rock.range && body.velocity.y > 0) body.velocity.y *= -1;
      else if (rock.y < rock.baseY - rock.range && body.velocity.y < 0) body.velocity.y *= -1;
    }
  }

  // Las plataformas que alcanza la lava se derriten
  private meltRocks() {
    for (const obj of [...this.rocks.getChildren()]) {
      const rock = obj as Rock;
      if (rock.y > this.lavaY + 20) rock.destroy();
    }
  }

  private onLand(rock: Rock) {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (rock.kind !== 'crumbling' || rock.breaking || !body.touching.down) return;

    rock.breaking = true;
    rock.setTint(0xffb199);
    this.tweens.add({ targets: rock, x: rock.x + 3, duration: 50, yoyo: true, repeat: 3 });
    this.time.delayedCall(350, () => {
      if (!rock.active) return;
      (rock.body as Phaser.Physics.Arcade.Body).enable = false;
      this.tweens.add({
        targets: rock,
        y: rock.y + 60,
        alpha: 0,
        angle: Phaser.Math.Between(-25, 25),
        duration: 400,
        onComplete: () => rock.destroy(),
      });
    });
  }

  // ---------- HUD y controles táctiles ----------

  // Mensaje de radio: no detiene la partida y se desvanece solo
  private showRadio(message: string) {
    this.radio?.destroy();
    const text = this.add
      .text(GAME_WIDTH / 2, 0, message, { fontFamily: 'Arial', fontSize: '17px', color: '#d9fbff', align: 'center', wordWrap: { width: 380 } })
      .setOrigin(0.5);
    const box = this.add.rectangle(GAME_WIDTH / 2, 0, 410, text.height + 18, 0x05040f, 0.72).setStrokeStyle(1, 0x5ef2ff, 0.7);
    const radio = this.add.container(0, 72, [box, text]).setScrollFactor(0).setDepth(100).setAlpha(0);
    this.radio = radio;
    this.tweens.add({ targets: radio, alpha: 1, duration: 250, hold: 3800, yoyo: true, onComplete: () => radio.destroy() });
  }

  private createHud() {
    const style = { fontFamily: 'Arial', fontSize: '22px', color: '#ffffff', stroke: '#000000', strokeThickness: 4 };
    this.hudTime = this.add.text(12, 10, '', style).setScrollFactor(0).setDepth(100);
    this.hudHeight = this.add.text(GAME_WIDTH - 12, 10, '', style).setOrigin(1, 0).setScrollFactor(0).setDepth(100);
  }

  private createTouchControls() {
    const y = GAME_HEIGHT - 60;
    const makeButton = (x: number, label: string, key: keyof Game['touch']) => {
      const btn = this.add.image(x, y, 'btn').setScrollFactor(0).setDepth(100).setInteractive();
      this.add.text(x, y, label, { fontFamily: 'Arial', fontSize: '32px', color: '#ffffff' }).setOrigin(0.5).setScrollFactor(0).setDepth(101);
      btn.on('pointerdown', () => (this.touch[key] = true));
      btn.on('pointerup', () => (this.touch[key] = false));
      btn.on('pointerout', () => (this.touch[key] = false));
    };
    makeButton(60, '◀', 'left');
    makeButton(160, '▶', 'right');
    makeButton(GAME_WIDTH - 60, '▲', 'jump');
  }

  private burn() {
    this.finished = true;
    (this.player.body as Phaser.Physics.Arcade.Body).enable = false;
    this.player.setTint(0xff3300);
    this.cameras.main.flash(300, 255, 90, 31);
    this.cameras.main.shake(300, 0.012);
    this.tweens.add({ targets: this.player, y: this.player.y + 50, alpha: 0, angle: 20, duration: 600 });
    this.time.delayedCall(700, () => {
      this.scene.start('GameOver', { time: this.elapsed, height: this.maxHeight, won: false });
    });
  }

  // Kira pisa La Colibrí: la nave despega y se muestra el final
  private win() {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (this.finished || !body.touching.down) return;

    this.finished = true;
    body.enable = false;
    this.maxHeight = SUMMIT_HEIGHT;
    this.hudHeight.setText(`Altura: ${SUMMIT_HEIGHT} / ${SUMMIT_HEIGHT} m`);
    this.player.setTexture('player').setAngle(0);
    this.radio?.destroy();
    this.cameras.main.stopFollow();

    const ship = this.shipGroup.getChildren()[0] as Phaser.Physics.Arcade.Sprite;
    this.tweens.add({ targets: [ship, this.player], y: `-=${GAME_HEIGHT}`, delay: 500, duration: 1300, ease: 'Cubic.easeIn' });
    this.cameras.main.shake(900, 0.006);
    this.time.delayedCall(1900, () => {
      this.scene.start('GameOver', { time: this.elapsed, height: SUMMIT_HEIGHT, won: true });
    });
  }
}
