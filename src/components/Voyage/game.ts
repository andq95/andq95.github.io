// The sea with the turtle. It knows nothing about the texts: it only says what the turtle found.
import * as Phaser from 'phaser';
import { addMap, addSprite, faceLeft, loadSprites, playEffect, setupSprite, spriteInfo, type PlacedSprite } from '@site/static/game/sprites/sprites.js';
import { Sea, type Point } from './route';

export interface VoyageEvents {
  onReady(): void;
  onFail(): void;
  onIsland(id: string): void;
  onTreasure(id: string): void;
  onBug(id: string): void;
  /** The visitor steers, so the turtle no longer swims on its own. */
  onSteer(): void;
}
export interface VoyageGame {
  /** The turtle swims to this island on its own. */
  swimTo(island: string): void;
  stop(): void;
  /** Back to the start, as if nothing was found. */
  restart(): void;
  /** Calm: the scenery stands still. The turtle always swims, that is the game itself. */
  setCalm(calm: boolean): void;
  /** Off when the visitor has scrolled to the texts: the game waits and leaves the keys alone. */
  setActive(active: boolean): void;
  destroy(): void;
}

/** Pixels per second. */
const SPEED = 60;
/** On its own the turtle swims slowly, so that it is easy to follow. */
const ALONE = 1;
const FAST = 2;
/** Distances from the turtle, in pixels. */
const ARRIVE = 34, LEAVE = 60, REACH = 48, BUG_REACH = 96;
/** What fits on the screen at least. */
const VIEW = { width: 320, height: 160 };
/** How high the item of a chest is: still in it, and floating above it. */
const ITEM = { inside: 9, above: 20 };
const TAP = 250;
/** The front flippers push the water in this frame of the stroke. They are this far from the middle of the turtle. */
const PUSH = { frame: 3, aside: 15, behind: 3 };
/** All other sprites on the map are landmarks: one for each island. */
const SMALL = ['turtle', 'buoy', 'keepsakes', 'bug', 'scenery'];

type Direction = 'down' | 'up' | 'side';
type Keys = Record<'left' | 'right' | 'up' | 'down' | 'a' | 'd' | 'w' | 's' | 'shift', Phaser.Input.Keyboard.Key>;
interface Thing { id: string; sprite: Phaser.GameObjects.Sprite }
/** The sprite is the chest. The item in it shows when the chest is open. */
interface Treasure extends Thing { item: Phaser.GameObjects.Sprite; y: number }

class VoyageScene extends Phaser.Scene {
  private turtle!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private sea!: Sea;
  private keys?: Keys;
  private direction: Direction = 'down';
  private buoys: Thing[] = [];
  private treasures: Treasure[] = [];
  private bugs: Thing[] = [];
  private landmarks: Thing[] = [];
  private failed = false;
  private active = true;
  private listens = false;
  private start: Point = { x: 100, y: 100 };
  private placed: Phaser.GameObjects.Sprite[] = [];
  private at?: Thing;
  private found = new Set<string>();
  private path: Point[] = [];
  /** The island that the turtle swims to on its own. */
  private goal?: Thing;
  private steering?: Phaser.Input.Pointer;
  private happy = false;
  private still = { x: 0, y: 0, since: 0 };

  constructor(private readonly base: string, private calm: boolean, private readonly events_: VoyageEvents) { super('voyage'); }

  preload() {
    this.load.on('loaderror', () => { this.failed = true; });
    loadSprites(this, this.base);
  }

  create() {
    if (this.failed) {
      this.scene.pause();
      return void this.events_.onFail();
    }
    const map = addMap(this, 'ocean'), { legend, rows } = this.cache.json.get('sprites.pack').maps.ocean, land = Object.keys(legend).join('');
    const rocks = this.physics.add.staticGroup();
    const reefs: Point[] = [];
    for (const place of map.places) {
      if (place.sprite === 'turtle') { this.start = { x: place.x, y: place.y }; continue; }
      if (place.sprite === 'keepsakes') { this.hide(place); continue; }
      const sprite = this.put(place), thing = { id: place.name ?? '', sprite };
      if (place.sprite === 'buoy') this.buoys.push(thing);
      if (place.sprite === 'bug') this.addBug(thing);
      if (!SMALL.includes(place.sprite)) this.landmarks.push(thing);
      if (place.animation === 'reef') {
        reefs.push({ x: place.x, y: place.y - 7 });
        rocks.add(this.add.zone(place.x, place.y - 7, 24, 10));
      }
    }
    this.sea = new Sea(rows, 16, (letter) => land.includes(letter), reefs);

    const { body: [w, h] = [32, 32] } = spriteInfo(this, 'turtle');
    this.turtle = setupSprite(this.physics.add.sprite(this.start.x, this.start.y, 'turtle'));
    this.turtle.body.setSize(Math.round(w * 0.6), Math.round(h * 0.6), false);
    faceLeft(this.turtle, false);
    this.turtle.setCollideWorldBounds(true).play('idle_down');
    this.turtle.on('animationupdate', (animation: Phaser.Animations.Animation, frame: Phaser.Animations.AnimationFrame) => {
      if (animation.key.includes('swim_') && frame.index === PUSH.frame) this.paddle();
    });
    this.physics.world.setBounds(0, 0, map.width, map.height);
    this.physics.add.collider(this.turtle, map.block(land));
    this.physics.add.collider(this.turtle, rocks);

    this.cameras.main.setBounds(0, 0, map.width, map.height).startFollow(this.turtle, true, 0.12, 0.12);
    this.fit();
    this.scale.on('resize', this.fit, this);
    this.cameras.main.centerOn(this.turtle.x, this.turtle.y);

    this.listen();
    this.listens = true;
    this.setKeys(this.active);
    this.time.addEvent({ delay: 450, loop: true, callback: this.moveWater, callbackScope: this });
    this.events_.onReady();
  }

  /** Whole numbers only, so that all pixels have the same size. */
  private fit() {
    const { width, height } = this.scale.gameSize;
    this.cameras.main.setZoom(Math.max(2, Math.floor(Math.min(width / VIEW.width, height / VIEW.height))));
  }

  private put({ sprite: name, x, y, animation }: PlacedSprite) {
    const sprite = addSprite(this, name, x, y).setDepth(y), all = Object.keys(spriteInfo(this, name).animations);
    this.placed.push(sprite);
    this.show(sprite, animation ?? (all.includes('idle') ? 'idle' : all[0]));
    // Two palms must not move like one.
    if (!this.calm) sprite.anims.setProgress(((x * 7 + y * 13) % 100) / 100);
    return sprite;
  }

  /** The map says where a treasure is and which one. The game puts a closed chest over it. */
  private hide(place: PlacedSprite) {
    const sprite = this.put({ sprite: 'chest', x: place.x, y: place.y }), item = this.put(place).setDepth(place.y + 1).setVisible(false);
    this.show(sprite, 'closed');
    this.treasures.push({ id: place.name ?? '', sprite, item, y: place.y });
  }

  /** The lid opens first, then the item rises out of it and floats. */
  private open({ sprite, item, y }: Treasure) {
    sprite.play('open').once('animationcomplete-open', () => this.show(sprite, 'opened'));
    this.tweens.add({ targets: item, y: { from: y - ITEM.inside, to: y - ITEM.above }, delay: 220, duration: 450, ease: 'Back.easeOut', onStart: () => item.setVisible(true) });
  }

  private show(sprite: Phaser.GameObjects.Sprite, animation: string) {
    sprite.play(animation);
    if (this.calm) sprite.stop();
  }

  setCalm(calm: boolean) {
    this.calm = calm;
    for (const sprite of this.placed) this.show(sprite, sprite.anims.getName());
  }

  private addBug(bug: Thing) {
    this.bugs.push(bug);
    // A finger is bigger than a bug.
    bug.sprite.setInteractive({ hitArea: new Phaser.Geom.Rectangle(-6, -6, 28, 28), hitAreaCallback: Phaser.Geom.Rectangle.Contains, useHandCursor: true });
    bug.sprite.on('pointerdown', (_p: unknown, _x: unknown, _y: unknown, event: Phaser.Types.Input.EventData) => {
      event.stopPropagation();
      this.findBug(bug);
    });
  }

  private findBug({ id, sprite }: Thing) {
    if (sprite.anims.getName() === 'found' && sprite.anims.isPlaying) return;
    sprite.play('found').once('animationcomplete-found', () => this.show(sprite, 'sleep'));
    this.events_.onBug(id);
  }

  private listen() {
    const keyboard = this.input.keyboard;
    // No capture: the keys must still work for the buttons and links of the page.
    this.keys = keyboard?.addKeys({ left: 'LEFT', right: 'RIGHT', up: 'UP', down: 'DOWN', a: 'A', d: 'D', w: 'W', s: 'S', shift: 'SHIFT' }, false) as Keys | undefined;
    keyboard?.on('keydown-E', () => {
      const near = this.nearest(this.bugs, BUG_REACH);
      if (near) this.findBug(near);
    });
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => { this.stopAlone(); this.steering = pointer; this.events_.onSteer(); });
    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.steering !== pointer) return;
      this.steering = undefined;
      // A tap: swim there. A longer press was steering.
      if (pointer.getDuration() < TAP) this.path = this.sea.route(this.turtle, pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2);
    });
    this.input.on('gameout', () => { this.steering = undefined; });
  }

  setKeys(on: boolean) {
    this.active = on;
    const keyboard = this.listens ? this.input.keyboard : null;
    // Without a change, a key that is held down must go on.
    if (!keyboard || keyboard.enabled === on) return;
    keyboard.enabled = on;
    keyboard.resetKeys();
  }

  private distance({ sprite }: Thing) { return Math.hypot(sprite.x - this.turtle.x, sprite.y - 8 - this.turtle.y); }
  private nearest(things: Thing[], reach: number) {
    return things.filter((t) => this.distance(t) < reach).sort((a, b) => this.distance(a) - this.distance(b))[0];
  }

  swimTo(island: string) {
    const goal = this.buoys.find((b) => b.id === island);
    if (!goal) return;
    this.stopAlone();
    const target = { x: goal.sprite.x, y: goal.sprite.y - 8 };
    if (this.at === goal && this.distance(goal) < LEAVE) return void this.events_.onIsland(island);
    this.goal = goal;
    this.path = this.sea.route(this.turtle, target);
    // Swimming back over the whole map takes too long.
    if (this.distance(goal) > 900 || !this.path.length) this.jump();
  }

  restart() {
    this.stopAlone();
    this.at = undefined;
    this.happy = false;
    this.direction = 'down';
    this.found.clear();
    for (const { sprite } of this.buoys) this.show(sprite, 'waiting');
    for (const { sprite } of this.bugs) this.show(sprite, 'sleep');
    for (const { sprite, item } of this.treasures) {
      this.tweens.killTweensOf(item);
      item.setVisible(false);
      this.show(sprite.off('animationcomplete-open'), 'closed');
    }
    this.turtle.body.reset(this.start.x, this.start.y);
    this.cameras.main.setFollowOffset(0, 0).centerOn(this.start.x, this.start.y);
    if (!this.calm) this.cameras.main.fadeIn(400, 40, 169, 186);
  }

  /** Puts the turtle beside the island that it swims to. */
  private jump() {
    const { goal } = this;
    if (!goal) return;
    const beside = [[-28, 0], [28, 0], [0, 28], [0, -28]].map(([dx, dy]) => ({ x: goal.sprite.x + dx, y: goal.sprite.y - 8 + dy }));
    const free = beside.find(({ x, y }) => [-12, 12].every((dx) => [-10, 10].every((dy) => this.sea.isOpen(Math.floor((x + dx) / 16), Math.floor((y + dy) / 16))))) ?? beside[0];
    this.turtle.body.reset(free.x, free.y);
    this.path = [];
    this.cameras.main.centerOn(free.x, free.y);
    if (!this.calm) this.cameras.main.fadeIn(400, 40, 169, 186);
  }

  stopAlone() {
    this.path = [];
    this.goal = undefined;
  }

  update(time: number) {
    const { x, y, rate } = this.wish(time), moves = x !== 0 || y !== 0;
    this.turtle.setVelocity(x * SPEED * rate, y * SPEED * rate).setDepth(this.turtle.y);
    if (moves) this.face(x, y);
    if (moves) this.happy = false;
    if (!this.happy) this.turtle.play(`${moves ? 'swim' : 'idle'}_${this.direction}`, true);
    this.look();
    this.frame();
  }

  /** Each stroke leaves a ring on the water at both front flippers. */
  private paddle() {
    const { x, y, flipX } = this.turtle, side = this.direction === 'side', ahead = side ? (flipX ? -1 : 1) : this.direction === 'down' ? 1 : -1;
    for (const aside of [-PUSH.aside, PUSH.aside]) {
      const at = side ? { x: x - ahead * PUSH.behind, y: y + aside } : { x: x + aside, y: y - ahead * PUSH.behind };
      // Not on the sand.
      if ([-8, 8].every((dx) => [-8, 8].every((dy) => this.sea.isOpen(Math.floor((at.x + dx) / 16), Math.floor((at.y + dy) / 16))))) playEffect(this, 'wake', 'trail', at.x, at.y).setDepth(1);
    }
  }

  /** Where the turtle wants to go: a direction of length 1, or nothing. */
  private wish(time: number): Point & { rate: number } {
    const k = this.keys, down = (...keys: (Phaser.Input.Keyboard.Key | undefined)[]) => Number(keys.some((key) => key?.isDown));
    const typed = new Phaser.Math.Vector2(down(k?.right, k?.d) - down(k?.left, k?.a), down(k?.down, k?.s) - down(k?.up, k?.w));
    const rate = k?.shift.isDown ? FAST : 1;
    if (typed.length()) {
      this.stopAlone();
      this.events_.onSteer();
      typed.normalize();
      return { x: typed.x, y: typed.y, rate };
    }
    if (this.steering?.isDown && this.steering.getDuration() >= TAP) {
      const to = this.steering.positionToCamera(this.cameras.main) as Phaser.Math.Vector2, way = to.clone().subtract(this.turtle);
      if (way.length() < 10) return { x: 0, y: 0, rate: 1 };
      way.normalize();
      return { x: way.x, y: way.y, rate };
    }
    return this.follow(time);
  }

  private follow(time: number): Point & { rate: number } {
    const { turtle, goal, still } = this, stay = { x: 0, y: 0, rate: 1 };
    if (goal && this.distance(goal) < ARRIVE) this.stopAlone();
    while (this.path.length && Math.hypot(this.path[0].x - turtle.x, this.path[0].y - turtle.y) < 5) this.path.shift();
    if (!this.path.length) {
      still.since = time;
      return stay;
    }
    // Never hang on a corner for ever.
    if (Math.hypot(turtle.x - still.x, turtle.y - still.y) > 4) Object.assign(still, { x: turtle.x, y: turtle.y, since: time });
    else if (time - still.since > 1200) {
      if (goal) this.jump(); else this.stopAlone();
      still.since = time;
      return stay;
    }
    const way = new Phaser.Math.Vector2(this.path[0].x - turtle.x, this.path[0].y - turtle.y).normalize();
    return { x: way.x, y: way.y, rate: ALONE };
  }

  private face(x: number, y: number) {
    // Keep the direction while it still fits, so that the turtle does not flicker on a diagonal.
    const flat = Math.abs(x), steep = Math.abs(y);
    if (this.direction === 'side' ? steep > flat * 1.3 : flat > steep * 1.3 || (y > 0) !== (this.direction === 'down'))
      this.direction = flat > steep * 0.8 ? 'side' : y > 0 ? 'down' : 'up';
    faceLeft(this.turtle, this.direction === 'side' && x < 0);
  }

  /** The landmark nearest to the buoy. Measured from the turtle, it could be the one of the next island. */
  private landmarkOf(buoy: Point): Point | undefined {
    const far = ({ sprite }: Thing) => Math.hypot(sprite.x - buoy.x, sprite.y - buoy.y);
    return [...this.landmarks].sort((a, b) => far(a) - far(b))[0]?.sprite;
  }

  /** At an island, the camera shows the turtle together with the landmark. */
  private frame() {
    const { followOffset: now } = this.cameras.main, mark = this.at && this.landmarkOf(this.at.sprite);
    const x = mark ? (this.turtle.x - mark.x) / 2 : 0, y = mark ? (this.turtle.y - mark.y + 28) / 2 : 0, step = 0.05;
    // On a small screen both do not fit. Then the turtle must stay in view, and clear of the buttons.
    const { width, height } = this.cameras.main.worldView, most = { x: Math.max(0, width / 2 - 36), y: Math.max(0, height / 2 - 44) };
    const aim = { x: Phaser.Math.Clamp(x, -most.x, most.x), y: Phaser.Math.Clamp(y, -most.y, most.y) };
    now.set(now.x + (aim.x - now.x) * step, now.y + (aim.y - now.y) * step);
  }

  /** Is there something to tell? */
  private look() {
    if (this.at && this.distance(this.at) > LEAVE) {
      this.show(this.at.sprite, 'visited');
      this.at = undefined;
    }
    const buoy = this.nearest(this.buoys, ARRIVE + 4);
    // On its way to an island, the turtle does not stop at others.
    if (buoy && buoy !== this.at && (!this.goal || this.goal === buoy)) this.arrive(buoy);
    if (this.goal) return;
    for (const treasure of this.treasures) {
      const near = this.distance(treasure) < REACH, known = this.found.has(treasure.id);
      if (near && !known) this.pickUp(treasure);
      // Come back later to read it again.
      if (!near && known && this.distance(treasure) > REACH + 24) this.found.delete(treasure.id);
    }
  }

  private arrive(buoy: Thing) {
    if (this.at) this.show(this.at.sprite, 'visited');
    this.at = buoy;
    this.stopAlone();
    this.show(buoy.sprite, 'ready');
    playEffect(this, 'wake', 'splash', this.turtle.x, this.turtle.y).setDepth(2);
    this.happy = true;
    this.turtle.play(`happy_${this.direction}`).once('animationcomplete', () => { this.happy = false; });
    this.events_.onIsland(buoy.id);
  }

  private pickUp(treasure: Treasure) {
    this.found.add(treasure.id);
    // It stays open when you come back.
    if (!treasure.item.visible) this.open(treasure);
    this.events_.onTreasure(treasure.id);
  }

  /** Small waves and glints on the sea that you can see. */
  private moveWater() {
    if (this.calm) return;
    const { worldView: view } = this.cameras.main, x = Phaser.Math.Between(view.left, view.right), y = Phaser.Math.Between(view.top, view.bottom);
    const cells = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => [Math.floor(x / 16) + dx, Math.floor(y / 16) + dy]));
    if (cells.every(([cx, cy]) => this.sea.isOpen(cx, cy))) playEffect(this, 'water', Math.random() < 0.7 ? 'ripple' : 'glint', x, y).setDepth(0.5);
  }
}

export function startVoyage(parent: HTMLElement, base: string, calm: boolean, events: VoyageEvents): VoyageGame {
  const scene = new VoyageScene(base, calm, events);
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent, pixelArt: true, roundPixels: true, backgroundColor: '#2fb9c6', banner: false,
    scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
    physics: { default: 'arcade' }, audio: { noAudio: true }, scene,
  });
  return {
    swimTo: (island) => scene.swimTo(island),
    stop: () => scene.stopAlone(),
    restart: () => scene.restart(),
    setCalm: (value) => scene.setCalm(value),
    setActive: (active) => {
      scene.setKeys(active);
      if (active) game.resume(); else game.pause();
    },
    destroy: () => game.destroy(true),
  };
}
