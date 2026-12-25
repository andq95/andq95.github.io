// Loads a pack from Sprite Factory into a Phaser game. "bun run sprite pack" writes
// this file, so change it only in a copy.
const KEY = "sprites.pack";

/** Call this in preload(). `base` is the folder of the pack, as the browser sees it. */
export function loadSprites(scene, base = "sprites") {
  scene.load.once(`filecomplete-json-${KEY}`, (_key, _type, { sprites, files }) => {
    // The version makes the browser load a file again after it changed.
    const url = (file) => `${base}/${file}?v=${files[file].slice(0, 8)}`;
    for (const [name, { image, data }] of Object.entries(sprites)) scene.load.aseprite(name, url(image), url(data));
  });
  scene.load.json(KEY, `${base}/sprites.pack.json?t=${Date.now()}`);
}

/** What the pack knows about a sprite: anchor, body, animations, speeds. */
export function spriteInfo(scene, name) {
  const info = scene.cache.json.get(KEY)?.sprites[name];
  if (!info) throw new Error(`"${name}" is not in the sprite pack.`);
  return info;
}

/** Gives a sprite its anchor and its own animations, so that two sprites can both have an "idle". */
export function setupSprite(sprite) {
  const name = sprite.texture.key, { animations } = spriteInfo(sprite.scene, name);
  for (const animation of sprite.scene.anims.createFromAseprite(name, undefined, sprite))
    animation.repeat = animations[animation.key].loop ? -1 : 0;
  return faceLeft(sprite, false);
}

/** Adds a sprite with its feet (or the middle of an effect or a swimmer) at x, y. */
export const addSprite = (scene, name, x, y) => setupSprite(scene.add.sprite(x, y, name));

/** Mirrors a sprite around its anchor, and keeps its physics body in place. */
export function faceLeft(sprite, left) {
  const { anchor, floats, size: [width, height] } = spriteInfo(sprite.scene, sprite.texture.key);
  const x = left ? width - anchor[0] : anchor[0], { body } = sprite;
  sprite.setFlipX(left).setOrigin(x / width, anchor[1] / height);
  body?.setOffset?.(x - body.sourceWidth / 2, anchor[1] - (floats ? body.sourceHeight / 2 : body.sourceHeight));
  return sprite;
}

/** Plays an effect once, for example playEffect(this, "fx", "coins", x, y). */
export function playEffect(scene, name, animation, x, y) {
  const sprite = addSprite(scene, name, x, y);
  sprite.once("animationcomplete", () => sprite.destroy());
  return sprite.play({ key: animation, repeat: 0 });
}

// Tiles. The masks are explained under "Tiles" in the documentation of Sprite Factory.
/** Picks a stable "random" number below `count` for a cell. */
function pick(x, y, count) {
  let h = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) % count;
}

/** Turns a text map into frame numbers (-1 is empty), one grid for each layer, from bottom to top. */
export function pickTiles({ autotile = [], animations }, rows, legend, { floor = true } = {}) {
  if (!rows.length || !rows[0] || rows.some((row) => row.length !== rows[0].length)) throw new Error("Each row of the map must have the same length.");
  const terrains = [autotile].flat(), bases = terrains.map((t) => t.base), width = rows[0].length;
  const names = new Map(Object.entries(legend).map(([letter, value]) => [letter, [value].flat()]));
  for (const [letter, list] of names) {
    if (letter.length !== 1) throw new Error(`"${letter}" must be one letter of the map.`);
    for (const name of list) if (!Object.hasOwn(animations, name)) throw new Error(`"${name}" is not in the tiles. They have: ${Object.keys(animations).join(", ")}.`);
  }
  const has = (x, y, name) => names.get(rows[y][x])?.includes(name) ?? false;
  const oneOf = (name, x, y) => animations[name].frames[0] + pick(x, y, animations[name].frames[1] - animations[name].frames[0] + 1);
  const grid = (extra, tile) => Array.from({ length: rows.length + extra }, (_, y) => Array.from({ length: width + extra }, (_, x) => tile(x, y)));
  const near = (n, count) => Math.max(0, Math.min(count - 1, n));
  const layers = terrains.map(({ base, mode = "sides", variants = {} }, i) => {
    const masked = (mask, x, y) => (variants[mask] ? oneOf(variants[mask], x, y) : animations[base].frames[0] + mask);
    if (mode === "fill") return { name: base, offset: 0, data: grid(0, (x, y) => ((floor && !i) || has(x, y, base) ? oneOf(base, x, y) : -1)) };
    if (mode === "corners") {
      // These tiles sit between the cells, so there is one more in each direction. Cells outside repeat the edge.
      const at = (x, y) => has(near(x, width), near(y, rows.length), base);
      return { name: base, offset: -0.5, data: grid(1, (x, y) => {
        const mask = at(x - 1, y - 1) * 1 + at(x, y - 1) * 2 + at(x, y) * 4 + at(x - 1, y) * 8;
        return mask ? masked(mask, x, y) : -1;
      }) };
    }
    return { name: base, offset: 0, data: grid(0, (x, y) => {
      if (!has(x, y, base)) return -1;
      const same = (cx, cy) => (rows[cy]?.[cx] ?? rows[y][x]) === rows[y][x];
      return masked(same(x, y - 1) * 1 + same(x + 1, y) * 2 + same(x, y + 1) * 4 + same(x - 1, y) * 8, x, y);
    }) };
  });
  // Other animations of the tiles are decoration, on top.
  for (const name of new Set([...names.values()].flat())) if (!bases.includes(name))
    layers.push({ name, offset: 0, data: grid(0, (x, y) => (has(x, y, name) ? oneOf(name, x, y) : -1)) });
  return layers;
}

/**
 * Draws a text map, for example
 * addTileMap(this, "ground", ["....", ".ss.", ".sg."], { s: "sand", g: ["sand", "grass"] }).
 */
export function addTileMap(scene, name, rows, legend, { x = 0, y = 0, floor = true } = {}) {
  const info = spriteInfo(scene, name), [w, h] = info.size;
  if (info.type !== "tile") throw new Error(`"${name}" is not a set of tiles.`);
  const layer = (data, offset) => {
    const map = scene.make.tilemap({ data, tileWidth: w, tileHeight: h });
    return map.createLayer(0, map.addTilesetImage(name), x + offset * w, y + offset * h);
  };
  const layers = Object.fromEntries(pickTiles(info, rows, legend, { floor }).map(({ name, data, offset }) => [name, layer(data, offset)]));
  return {
    layers, width: rows[0].length * w, height: rows.length * h,
    /** A hidden layer that blocks the way into the cells with these letters. */
    block: (letters) => layer(rows.map((row) => [...row].map((c) => (letters.includes(c) ? 0 : -1))), 0).setVisible(false).setCollisionByExclusion([-1]),
    /** The middle of the bottom edge of each cell with this letter: where something stands. */
    find: (letter) => rows.flatMap((row, r) => [...row].flatMap((c, i) => (c === letter ? [{ x: x + (i + 0.5) * w, y: y + (r + 1) * h }] : []))),
  };
}

/**
 * Draws a map from the map editor. The game makes the sprites itself. A place has an
 * `animation` when it shows a special one, such as the reef of a sprite with scenery:
 * for (const p of map.places) addSprite(this, p.sprite, p.x, p.y).play(p.animation ?? "idle");
 */
export function addMap(scene, name, options = {}) {
  const pack = scene.cache.json.get(KEY), map = pack?.maps?.[name], { x = 0, y = 0 } = options;
  if (!map) throw new Error(`There is no map "${name}" in the sprite pack.`);
  // A sprite that is planned but not made yet does not stop the game.
  const places = map.places.filter((p) => Object.hasOwn(pack.sprites, p.sprite)).map((p) => ({ ...p, x: p.x + x, y: p.y + y }));
  return { ...addTileMap(scene, map.tiles, map.rows, map.legend, options), places };
}
