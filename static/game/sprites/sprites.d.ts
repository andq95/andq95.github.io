import type * as Phaser from "phaser";

export interface PackedAnimation {
  /** The first and the last frame in the sheet. */
  frames: [number, number];
  loop: boolean;
  /** How long it takes, in milliseconds. */
  ms: number;
  /** Pixels per second at which the feet do not slide. */
  speed?: number;
}
/** One terrain of a set of tiles. */
export interface Autotile {
  base: string;
  mode?: "sides" | "corners" | "fill";
  /** Mask -> an animation with other tiles for the same place. */
  variants?: Record<string, string>;
}
export interface PackedSprite {
  type: "prop" | "character" | "effect" | "tile";
  view?: "side" | "topdown";
  image: string;
  data: string;
  /** Width and height of a frame. */
  size: [number, number];
  /** The point in a frame that you place: between the feet, the body of a flyer, or the middle of an effect. */
  anchor: [number, number];
  /** True for a swimmer or a flyer: the anchor is in the middle of the body, not at the feet. */
  floats?: boolean;
  /** Width and height of the visible sprite when it stands still. */
  body?: [number, number];
  animations: Record<string, PackedAnimation>;
  /** How tiles join: see "Tiles" in the documentation of Sprite Factory. */
  autotile?: Autotile | Autotile[];
}

export function loadSprites(scene: Phaser.Scene, base?: string): void;
export function spriteInfo(scene: Phaser.Scene, name: string): PackedSprite;
export function setupSprite<T extends Phaser.GameObjects.Sprite>(sprite: T): T;
export function addSprite(scene: Phaser.Scene, name: string, x: number, y: number): Phaser.GameObjects.Sprite;
export function faceLeft<T extends Phaser.GameObjects.Sprite>(sprite: T, left: boolean): T;
export function playEffect(scene: Phaser.Scene, name: string, animation: string, x: number, y: number): Phaser.GameObjects.Sprite;

/**
 * A letter of the map -> its terrain, a list of terrains that lie on each other, or decoration.
 * All are names of animations in the tiles. Letters that are not here stay empty.
 */
export type Legend = Record<string, string | string[]>;
export interface TileMapOptions {
  /** The top left corner of the map. */
  x?: number;
  y?: number;
  /** The first terrain is everywhere, if its mode is "fill". Set false to draw it only at its letters. */
  floor?: boolean;
}
export interface TileMap {
  /** From bottom to top. The name is the terrain or the decoration. */
  layers: Record<string, Phaser.Tilemaps.TilemapLayer>;
  width: number;
  height: number;
  /** A hidden layer that blocks the way into the cells with these letters. Give it to physics.add.collider. */
  block(letters: string): Phaser.Tilemaps.TilemapLayer;
  /** The middle of the bottom edge of each cell with this letter. */
  find(letter: string): { x: number; y: number }[];
}
/** A sprite on a map. x and y are the place of its anchor, in pixels. */
export interface PlacedSprite { sprite: string; x: number; y: number; /** To tell two of the same sprite apart. */ name?: string; /** Which animation of the sprite this one shows. */ animation?: string }
/** Draws a map from the map editor. `places` has only the sprites that are in the pack. */
export function addMap(scene: Phaser.Scene, name: string, options?: TileMapOptions): TileMap & { places: PlacedSprite[] };
export function addTileMap(scene: Phaser.Scene, name: string, rows: string[], legend: Legend, options?: TileMapOptions): TileMap;
/** Only the frame numbers of each layer (-1 is empty). `offset` is in tiles. */
export function pickTiles(info: Pick<PackedSprite, "autotile" | "animations">, rows: string[], legend: Legend, options?: Pick<TileMapOptions, "floor">): { name: string; offset: number; data: number[][] }[];
