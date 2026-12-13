// The world of Voltlandia: Pueblo Ohm in the middle and four wild zones around it.
// Legend in sprites.js (TILE_KEYS). North is up (y grows to the south, x to the east).

// Pueblo Ohm, 30 x 22 tiles, with an exit on each side.
const TOWN_RAW = [
  'TTTTTTTTTTTTTTTT=TTTTTTTTTTTTT',
  'T...............=............T',
  'T..^^^^.......AAAAAA.....**..T',
  'T..hhhh.......LLLLLL.........T',
  'T..hDhh.......LLPLLL.....**..T',
  'T...=...........=............T',
  'T...=============............T',
  'T...............=.........~~~T',
  'T..**...........=........~~~~T',
  'T.......s.......=........~~~~T',
  '=================.........~~~T',
  'T..ffffff.......=............T',
  'T...............======.......T',
  'T....................========.',
  'T..,,,,,,,,,.........=...^^^^T',
  'T..,,,,,,,,,,,.......=...hhhhT',
  'T..,,,,,,,,,,,,......=...hDhhT',
  'T...,,,,,,,,,,,,======...=...T',
  'T....,,,,,,,,,..=.....====...T',
  'T......,,,,,....=............T',
  'T...............=.....T......T',
  'TTTTTTTTTTTTTTTT=TTTTTTTTTTTTT',
];
export const TOWN_W = 30;
export const TOWN_H = 22;

export const MAP_W = 72;
export const MAP_H = 56;
/** Where Pueblo Ohm sits in the world (its top-left tile). */
export const TOWN = { x: 21, y: 17 };
const OX = TOWN.x, OY = TOWN.y;

export const VOLTA_POS = { x: OX + 17, y: OY + 5 };
export const START_POS = { x: OX + 16, y: OY + 7 };
export const ZONE_IDS = ['town', 'forest', 'meadow', 'lake', 'hills', 'cave', 'lab'];

/** Which zone a tile belongs to. */
export function zoneAt(x, y) {
  if (y >= LAB_OY) return 'lab';
  if (y >= CAVE_OY) return 'cave';
  if (y < OY) return 'forest';
  if (y >= OY + TOWN_H) return 'hills';
  if (x < OX) return 'meadow';
  if (x >= OX + TOWN_W) return 'lake';
  return 'town';
}

// Deterministic noise, so the world is the same on every load.
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

/** Smooth noise in 0..1: random values on a coarse grid, blended between them. */
function smooth(seed, cell) {
  const r = rng(seed);
  const gw = Math.ceil(MAP_W / cell) + 2, gh = Math.ceil(MAP_H / cell) + 2;
  const grid = Array.from({ length: gh }, () => Array.from({ length: gw }, () => r()));
  const ease = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    x = Math.max(0, Math.min(MAP_W - 1, x)); y = Math.max(0, Math.min(MAP_H - 1, y));
    const gx = x / cell, gy = y / cell, x0 = Math.floor(gx), y0 = Math.floor(gy);
    const fx = ease(gx - x0), fy = ease(gy - y0);
    const a = grid[y0][x0] * (1 - fx) + grid[y0][x0 + 1] * fx;
    const b = grid[y0 + 1][x0] * (1 - fx) + grid[y0 + 1][x0 + 1] * fx;
    return a * (1 - fy) + b * fy;
  };
}

function build() {
  const g = Array.from({ length: MAP_H }, () => new Array(MAP_W).fill('.'));
  const inside = (x, y) => x > 0 && y > 0 && x < MAP_W - 1 && y < MAP_H - 1;
  const set = (x, y, c) => { if (inside(x, y)) g[y][x] = c; };
  const get = (x, y) => (g[y] || [])[x];
  const fill = (x0, y0, x1, y1, fn) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = fn(x, y, get(x, y)); if (c) set(x, y, c); } };
  // an ellipse with a wobbly edge, so lakes and clearings don't look drawn with a compass
  const blob = (cx, cy, rx, ry, c, seed = 1, pad = 0, only) => {
    const n = smooth(seed, 3);
    fill(Math.floor(cx - rx - pad - 2), Math.floor(cy - ry - pad - 2), Math.ceil(cx + rx + pad + 2), Math.ceil(cy + ry + pad + 2), (x, y, old) => {
      const d = ((x - cx) / (rx + pad)) ** 2 + ((y - cy) / (ry + pad)) ** 2;
      if (only && !only.includes(old)) return null;
      return d <= 0.75 + n(x, y) * 0.5 ? c : null;
    });
  };
  // a winding path through points; wide = 2 makes a road two tiles wide
  const path = (pts, c = '=', wide = 1) => {
    for (let i = 1; i < pts.length; i++) {
      let [x, y] = pts[i - 1];
      const [x1, y1] = pts[i];
      const put = () => { set(x, y, c); if (wide > 1) set(x + 1, y, c); };
      put();
      while (x !== x1 || y !== y1) {
        const dx = Math.abs(x1 - x), dy = Math.abs(y1 - y);
        if (dx >= dy && dx) x += Math.sign(x1 - x); else y += Math.sign(y1 - y);
        put();
      }
    }
  };
  const scatter = (x0, y0, x1, y1, chance, c, on, seed) => {
    const r = rng(seed);
    fill(x0, y0, x1, y1, (x, y, old) => (on.includes(old) && r() < chance ? c : null));
  };

  // ---- Bosque Ánodo (north): an old, dark forest with mushrooms, fallen logs and a stream ----
  const fy1 = OY - 1;
  const dense = smooth(101, 5), pick = rng(102);
  fill(1, 1, MAP_W - 2, fy1, (x, y) => {
    const d = dense(x, y) + (y < 4 ? 0.2 : 0);
    if (d > 0.5) { const k = pick(); return k < 0.45 ? 'O' : k < 0.75 ? 'T' : 'p'; }
    if (d > 0.4 && pick() < 0.5) return pick() < 0.5 ? 'T' : 'p';
    return 'F';
  });
  // clearings with tall grass, where the Sparkflies live
  [[10, 6, 5, 3], [25, 4, 5, 2.5], [45, 5, 5, 2.5], [62, 10, 5, 3], [18, 12, 4, 2.5], [33, 12, 4, 2]].forEach(([cx, cy, rx, ry], i) => {
    blob(cx, cy, rx, ry, 'F', 110 + i, 1.5);
    blob(cx, cy, rx, ry, ',', 120 + i);
  });
  scatter(1, 1, MAP_W - 2, fy1, 0.06, 'm', ['F'], 131);
  scatter(1, 1, MAP_W - 2, fy1, 0.025, 'l', ['F'], 132);
  // the stream runs from the hills of the north down into Lago Capacitor
  path([[52, 1], [53, 4], [55, 7], [55, 10], [57, 13], [58, 16]], '~');
  path([[53, 1], [54, 4], [56, 7], [56, 10], [58, 13], [59, 16]], '~');
  path([[OX + 16, OY], [OX + 16, 13], [33, 10], [26, 9], [18, 9], [12, 8], [10, 6]]);
  path([[33, 10], [33, 12]]);
  path([[18, 9], [18, 12]]);
  path([[OX + 16, 13], [44, 9], [45, 6]]);
  path([[44, 9], [50, 9], [60, 9], [62, 10]]);
  path([[26, 9], [25, 5]]);
  fill(54, 8, 57, 10, (x, y, old) => (old === '~' ? 'b' : null)); // a bridge where the path crosses the stream
  set(OX + 15, 14, 's');

  // ---- Pradera Serie (west): sunny fields, flowers planted in rows (in series!) and fenced wheat ----
  const mx0 = 1, mx1 = OX - 1, my0 = OY, my1 = OY + TOWN_H - 1;
  const meadow = smooth(201, 4), mr = rng(202);
  fill(mx0, my0, mx1, my1, (x, y) => {
    const v = meadow(x, y);
    if (v > 0.72) return mr() < 0.5 ? '*' : 'y';
    if (v < 0.22 && mr() < 0.4) return 'v';
    return mr() < 0.02 ? 'T' : '.';
  });
  // flower rows, one colour after another, like parts in series
  for (let x = 3; x <= 16; x++) { set(x, OY + 2, x % 3 === 0 ? '*' : x % 3 === 1 ? 'y' : 'v'); set(x, OY + 3, x % 3 === 2 ? '*' : x % 3 === 0 ? 'y' : 'v'); }
  // two fenced wheat fields with a gate each
  const field = (x0, y0, x1, y1, gate) => {
    fill(x0, y0, x1, y1, (x, y) => (x === x0 || x === x1 || y === y0 || y === y1 ? 'f' : 'w'));
    set(gate[0], gate[1], '.');
  };
  field(2, OY + 6, 11, OY + 11, [11, OY + 8]);
  field(3, OY + 15, 14, OY + 20, [14, OY + 17]);
  blob(17, OY + 14, 2.5, 2, ',', 210);
  [[13, OY + 6], [15, OY + 12], [2, OY + 13], [17, OY + 20]].forEach(([x, y]) => set(x, y, 'H'));
  path([[OX, OY + 10], [16, OY + 10], [14, OY + 8], [12, OY + 8]]);
  path([[16, OY + 10], [16, OY + 17], [15, OY + 17]]);
  path([[16, OY + 10], [16, OY + 5], [8, OY + 4], [3, OY + 4]]);
  set(18, OY + 9, 's');

  // ---- Lago Capacitor (east): a big lake with reeds, lily pads, an island and two parallel docks ----
  const lx0 = OX + TOWN_W, ly0 = OY, ly1 = OY + TOWN_H - 1;
  const lr = rng(303);
  fill(lx0, ly0, MAP_W - 2, ly1, () => (lr() < 0.04 ? 'T' : '.'));
  blob(62, OY + 9, 8, 7, 'd', 301, 2);
  blob(62, OY + 9, 8, 7, 'q', 302, 1);
  blob(62, OY + 9, 8, 7, '~', 303);
  scatter(lx0, ly0, MAP_W - 2, ly1, 0.09, 'u', ['~'], 304);
  // the island, with a bridge from the west shore
  blob(64, OY + 8, 2.5, 2, 'q', 305, 1);
  blob(64, OY + 8, 2.5, 2, 'd', 306);
  set(64, OY + 8, 's');
  path([[OX + TOWN_W, OY + 13], [53, OY + 13], [53, OY + 8], [54, OY + 8]]);
  path([[54, OY + 8], [61, OY + 8]], 'b');
  blob(58, ly1 - 1, 4, 1.5, 'q', 307);
  // two docks side by side, like the two plates of a capacitor
  path([[60, OY + 20], [60, OY + 14]], 'k');
  path([[64, OY + 20], [64, OY + 14]], 'k');
  path([[53, OY + 13], [53, OY + 20], [64, OY + 20]]);
  set(52, OY + 12, 's');

  // ---- Cerro Tesla (south): dry hills, cliffs, mountains, Tesla coils and a cave ----
  const hy0 = OY + TOWN_H;
  const hills = smooth(401, 4), hr = rng(402);
  fill(1, hy0, MAP_W - 2, MAP_H - 2, (x, y) => {
    const v = hills(x, y);
    if (v > 0.68) return 'x';
    return hr() < 0.08 ? 'r' : 'd';
  });
  // the mountain range at the bottom, with a jagged top edge
  const ridge = smooth(403, 3);
  fill(1, hy0, MAP_W - 2, MAP_H - 2, (x, y) => (y >= MAP_H - 4 - Math.round(ridge(x, y) * 3) ? 'M' : null));
  // a cliff band across the middle, with passes through it
  const cliffY = hy0 + 7;
  fill(1, cliffY, MAP_W - 2, cliffY, (x) => ([8, 9, 22, 23, 36, 37, 38, 52, 53, 64, 65].includes(x) ? null : 'c'));
  // patches of dry grass where Zaplets hide
  [[12, hy0 + 3, 5, 2], [30, hy0 + 4, 5, 2], [58, hy0 + 3, 6, 2], [16, hy0 + 11, 5, 2], [46, hy0 + 11, 5, 2]].forEach(([cx, cy, rx, ry], i) => blob(cx, cy, rx, ry, 'x', 410 + i, 0, ['d', 'r']));
  // Tesla coils on the high ground
  [[26, hy0 + 2], [44, hy0 + 2], [6, hy0 + 10], [62, hy0 + 10]].forEach(([x, y]) => set(x, y, 'z'));
  path([[OX + 16, OY + TOWN_H - 1], [OX + 16, hy0 + 3], [37, cliffY], [37, hy0 + 11]]);
  path([[OX + 16, hy0 + 3], [24, hy0 + 3], [9, hy0 + 4], [9, hy0 + 10]]);
  path([[OX + 16, hy0 + 3], [52, hy0 + 4], [53, hy0 + 12]]);
  path([[37, hy0 + 11], [48, hy0 + 12], [56, hy0 + 12]]);
  // the cave: a dark mouth in the mountain face
  const door = { x: 56, y: hy0 + 13 };
  fill(door.x - 2, door.y - 1, door.x + 2, door.y + 1, () => 'M');
  set(door.x, door.y, 'C');
  set(door.x - 1, door.y, 'c'); set(door.x + 1, door.y, 'c');
  path([[48, hy0 + 12], [56, hy0 + 12], [56, door.y - 1]]);
  set(OX + 18, hy0 + 2, 's');

  // ---- Pueblo Ohm in the middle ----
  TOWN_RAW.forEach((row, y) => [...row].forEach((c, x) => { g[OY + y][OX + x] = c; }));

  // ---- the world's edge ----
  for (let x = 0; x < MAP_W; x++) { g[0][x] = 'T'; g[MAP_H - 1][x] = 'M'; }
  for (let y = 0; y < MAP_H; y++) { g[y][0] = y > OY + TOWN_H ? 'M' : 'T'; g[y][MAP_W - 1] = y > OY + TOWN_H ? 'M' : 'T'; }
  return g.map((row) => row.join(''));
}

// ---- Cueva Tesla: a cave under the hills, kept apart from the world ----
export const CAVE_W = 40;
export const CAVE_H = 28;
/** The cave sits below the world in the same tile space, so every tile has one (x, y). */
export const CAVE_OY = MAP_H + 6;

function buildCave() {
  const g = Array.from({ length: CAVE_H }, () => new Array(CAVE_W).fill('W'));
  const set = (x, y, c) => { if (x > 0 && y > 0 && x < CAVE_W - 1 && y < CAVE_H - 1) g[y][x] = c; };
  const get = (x, y) => (g[y] || [])[x];
  const n = (() => { const r = rng(501); const grid = Array.from({ length: 12 }, () => Array.from({ length: 16 }, () => r())); return (x, y) => grid[Math.floor(y / 3)][Math.floor(x / 3)]; })();
  const room = (cx, cy, rx, ry) => {
    for (let y = cy - ry - 1; y <= cy + ry + 1; y++) for (let x = cx - rx - 1; x <= cx + rx + 1; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 0.8 + n(x, y) * 0.35) set(x, y, 'n');
    }
  };
  const tunnel = (pts) => {
    for (let i = 1; i < pts.length; i++) {
      let [x, y] = pts[i - 1];
      const [x1, y1] = pts[i];
      set(x, y, 'n'); set(x + 1, y, 'n'); set(x, y + 1, 'n');
      while (x !== x1 || y !== y1) {
        if (Math.abs(x1 - x) >= Math.abs(y1 - y) && x !== x1) x += Math.sign(x1 - x); else y += Math.sign(y1 - y);
        set(x, y, 'n'); set(x + 1, y, 'n'); set(x, y + 1, 'n');
      }
    }
  };
  // the entrance hall, then deeper chambers
  room(20, 5, 6, 3);
  room(8, 11, 5, 4);
  room(31, 11, 6, 4);
  room(12, 21, 7, 4);
  room(29, 22, 7, 4);
  tunnel([[18, 7], [10, 9]]);
  tunnel([[22, 7], [30, 9]]);
  tunnel([[8, 14], [11, 19]]);
  tunnel([[31, 14], [29, 19]]);
  tunnel([[17, 22], [24, 22]]);
  // an underground pool
  for (let y = 20; y <= 23; y++) for (let x = 27; x <= 32; x++) if (((x - 29.5) / 3) ** 2 + ((y - 21.5) / 1.7) ** 2 <= 1) set(x, y, '~');
  // glowing moss where Crystaluxes hide
  const r = rng(502);
  const mossAt = [[8, 11, 3, 2], [31, 10, 3, 2], [12, 21, 4, 2], [33, 24, 3, 1]];
  mossAt.forEach(([cx, cy, rx, ry]) => {
    for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) if (get(x, y) === 'n' && r() < 0.85) set(x, y, 'g');
  });
  // crystals along the walls and stalagmites here and there
  for (let y = 1; y < CAVE_H - 1; y++) for (let x = 1; x < CAVE_W - 1; x++) {
    if (g[y][x] !== 'n') continue;
    const byWall = ['W'].includes(get(x, y - 1)) || get(x - 1, y) === 'W' || get(x + 1, y) === 'W';
    if (byWall && r() < 0.12) g[y][x] = 'K';
    else if (r() < 0.025) g[y][x] = 'I';
  }
  // the way out, and a sign by it
  g[1][20] = 'X';
  for (const [x, y] of [[20, 2], [20, 3], [19, 2], [21, 2], [20, 4]]) g[y][x] = 'n';
  for (let y = 2; y <= 7; y++) g[y][20] = 'n';
  g[3][22] = 'S';
  g[3][21] = 'n'; g[4][22] = 'n';
  return g.map((row) => row.join(''));
}

// ---- Volta's lab: a hidden room behind the lab door in Pueblo Ohm, taken over by a gang of components ----
export const LAB_W = 26;
export const LAB_H = 16;
/** The lab sits below the cave in the same tile space. */
export const LAB_OY = CAVE_OY + CAVE_H + 6;

function buildLab() {
  const g = Array.from({ length: LAB_H }, (_, y) => Array.from({ length: LAB_W }, (_, x) => (x === 0 || y === 0 || x === LAB_W - 1 || y === LAB_H - 1 ? 'J' : 'j')));
  const put = (x, y, s) => [...s].forEach((c, i) => { g[y][x + i] = c; });
  // shelves of parts along the back wall, with oscilloscopes on them
  put(1, 1, 'RRQRR'); put(LAB_W - 6, 1, 'RRQRR');
  // workbenches with breadboards
  put(3, 4, 'BBB'); put(LAB_W - 6, 4, 'BBB');
  put(2, 9, 'BQB'); put(LAB_W - 5, 9, 'BQB');
  put(10, 12, 'B'); put(15, 12, 'B');
  // the door back to Pueblo Ohm
  g[LAB_H - 1][13] = 'Y';
  return g.map((row) => row.join(''));
}

export const MAP = build();
export const CAVE = buildCave();
export const LAB = buildLab();

/** The tile at (x, y), in the world or in the cave below it. Off the map is solid. */
export function charAt(x, y) {
  if (y >= LAB_OY) return (LAB[y - LAB_OY] || '')[x] || 'J';
  if (y >= CAVE_OY) return (CAVE[y - CAVE_OY] || '')[x] || 'W';
  return (MAP[y] || '')[x] || 'T';
}
export const areaOf = (y) => (y >= LAB_OY ? 'lab' : y >= CAVE_OY ? 'cave' : 'world');

function findIn(grid, ch, oy = 0) {
  for (let y = 0; y < grid.length; y++) { const x = grid[y].indexOf(ch); if (x >= 0) return { x, y: y + oy }; }
  return null;
}
/** The cave's mouth in Cerro Tesla, and the hole you climb out through inside the cave. */
export const CAVE_DOOR = findIn(MAP, 'C');
export const CAVE_EXIT = findIn(CAVE, 'X', CAVE_OY);
/** Where the player lands after going in or coming out. */
export const CAVE_ARRIVE = { x: CAVE_EXIT.x, y: CAVE_EXIT.y + 1 };
export const WORLD_ARRIVE = { x: CAVE_DOOR.x, y: CAVE_DOOR.y - 1 };
/** The lab door in Pueblo Ohm, where you land inside the lab, and where you land back in town. */
export const LAB_DOOR = { x: OX + 16, y: OY + 4 };
export const LAB_EXIT = findIn(LAB, 'Y', LAB_OY);
export const LAB_ARRIVE = { x: LAB_EXIT.x, y: LAB_EXIT.y - 1 };
export const TOWN_ARRIVE = { x: LAB_DOOR.x, y: LAB_DOOR.y + 1 };

// ---- people and components standing around the world ----
const OPEN = new Set(['.', 'F', 'd', '*', 'y', 'v', 'n', 'j', 'k', '=', 'b']);
/** The free tile nearest to (x, y), searching outward, that is not on a path or in tall grass. */
function spotNear(x, y, taken) {
  for (let r = 0; r < 8; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const c = charAt(x + dx, y + dy);
    if (c === '=' || !OPEN.has(c) || taken.has(`${x + dx},${y + dy}`)) continue;
    return { x: x + dx, y: y + dy };
  }
  return { x, y };
}

/**
 * Everyone you can talk to besides Profe Volta. tex: their sprite. boss: the fight they start.
 * Positions are looked up near a wish, so they never stand inside a tree.
 */
export const NPCS = (() => {
  const wish = [
    { id: 'pila', tex: 'npc-kid', x: OX + 10, y: OY + 8 },
    { id: 'tendera', tex: 'npc-shop', x: OX + 28, y: OY + 17 },
    { id: 'faraday', tex: 'npc-old', x: OX + 24, y: OY + 9 },
    { id: 'guarda', tex: 'npc-ranger', x: OX + 17, y: OY - 3 },
    { id: 'granjera', tex: 'npc-farmer', x: 17, y: OY + 11 },
    { id: 'pescador', tex: 'npc-fisher', x: 57, y: OY + 18 },
    { id: 'minera', tex: 'npc-miner', x: 54, y: OY + TOWN_H + 11 },
    { id: 'explorador', tex: 'npc-explorer', x: 24, y: CAVE_OY + 6 },
    { id: 'amper', tex: 'npc-assistant', x: 11, y: LAB_OY + 13 },
    // bosses: the Supercapacitor waits at the tip of the left dock, the ESP32 at the back of the lab
    { id: 'supercap', tex: 'boss-supercap', x: 60, y: OY + 14, boss: 'supercap', exact: true },
    { id: 'esp32', tex: 'boss-esp32', x: 13, y: LAB_OY + 2, boss: 'esp32', exact: true },
    { id: 'diode', tex: 'gang-diode', x: 5, y: LAB_OY + 7, boss: 'diode', exact: true },
    { id: 'cap', tex: 'gang-cap', x: 20, y: LAB_OY + 7, boss: 'cap', exact: true },
    { id: 'transistor', tex: 'gang-transistor', x: 8, y: LAB_OY + 10, boss: 'transistor', exact: true },
    { id: 'pot', tex: 'gang-pot', x: 17, y: LAB_OY + 10, boss: 'pot', exact: true },
  ];
  const taken = new Set();
  return wish.map((n) => {
    const at = n.exact ? { x: n.x, y: n.y } : spotNear(n.x, n.y, taken);
    taken.add(`${at.x},${at.y}`);
    return { ...n, ...at };
  });
})();
/** The person or component standing on a tile, if any. */
export function npcAt(x, y) { return NPCS.find((n) => n.x === x && n.y === y) || null; }

/** The zone each sign belongs to, by its tile. */
export const SIGNS = (() => {
  const out = {};
  MAP.forEach((row, y) => [...row].forEach((c, x) => { if (c === 's') out[`${x},${y}`] = zoneAt(x, y); }));
  CAVE.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'S') out[`${x},${y + CAVE_OY}`] = 'cave'; }));
  return out;
})();

/** Old saves were made on the 30 x 22 town alone. */
export function migratePos(pos) {
  return { x: pos.x + OX, y: pos.y + OY };
}

// ---- explored areas, for the minimap ----
export const CHUNK = 6;
export const CHUNKS_X = Math.ceil(MAP_W / CHUNK);
export const CHUNKS_Y = Math.ceil(MAP_H / CHUNK);

/** Mark the chunks around (x, y) as seen. `seen` is a string of 0 and 1. Returns the new string. */
// The cave is small and dark, so it is revealed in smaller pieces.
export const CAVE_CHUNK = 3;
const dims = (area) => (area === 'cave'
  ? { size: CAVE_CHUNK, nx: Math.ceil(CAVE_W / CAVE_CHUNK), ny: Math.ceil(CAVE_H / CAVE_CHUNK) }
  : { size: CHUNK, nx: CHUNKS_X, ny: CHUNKS_Y });

/** Mark the chunks around (x, y) as seen. `seen` is a string of 0 and 1. Returns the new string.
 *  For the cave, x and y are counted from the cave's own corner. */
export function reveal(seen, x, y, rx = 10, ry = 6, area = 'world') {
  const { size, nx, ny } = dims(area);
  const a = (seen && seen.length === nx * ny ? seen : '0'.repeat(nx * ny)).split('');
  const cx0 = Math.max(0, Math.floor((x - rx) / size)), cx1 = Math.min(nx - 1, Math.floor((x + rx) / size));
  const cy0 = Math.max(0, Math.floor((y - ry) / size)), cy1 = Math.min(ny - 1, Math.floor((y + ry) / size));
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) a[cy * nx + cx] = '1';
  return a.join('');
}

export function isSeen(seen, x, y, area = 'world') {
  if (!seen) return false;
  const { size, nx } = dims(area);
  return seen[Math.floor(y / size) * nx + Math.floor(x / size)] === '1';
}
