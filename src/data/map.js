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
export const ZONE_IDS = ['town', 'forest', 'meadow', 'lake', 'hills'];

/** Which zone a tile belongs to. */
export function zoneAt(x, y) {
  if (y < OY) return 'forest';
  if (y >= OY + TOWN_H) return 'hills';
  if (x < OX) return 'meadow';
  if (x >= OX + TOWN_W) return 'lake';
  return 'town';
}

// Deterministic noise, so the world is the same on every load.
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

function build() {
  const g = Array.from({ length: MAP_H }, () => new Array(MAP_W).fill('.'));
  const set = (x, y, c) => { if (x > 0 && y > 0 && x < MAP_W - 1 && y < MAP_H - 1) g[y][x] = c; };
  const get = (x, y) => (g[y] || [])[x];
  const fill = (x0, y0, x1, y1, fn) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = fn(x, y); if (c) set(x, y, c); } };
  const ellipse = (cx, cy, rx, ry, c, pad = 0) => fill(cx - rx - pad, cy - ry - pad, cx + rx + pad, cy + ry + pad,
    (x, y) => ((x - cx) / (rx + pad)) ** 2 + ((y - cy) / (ry + pad)) ** 2 <= 1 ? c : null);
  // a path made of straight runs between points
  const path = (pts, c = '=') => {
    for (let i = 1; i < pts.length; i++) {
      let [x, y] = pts[i - 1];
      const [x1, y1] = pts[i];
      set(x, y, c);
      while (x !== x1 || y !== y1) { x += Math.sign(x1 - x); if (x === x1) y += Math.sign(y1 - y); set(x, y, c); }
    }
  };

  // ---- Bosque Ánodo (north): a thick forest with clearings of tall grass ----
  let r = rng(101);
  fill(1, 1, MAP_W - 2, OY - 1, () => (r() < 0.55 ? (r() < 0.5 ? 'p' : 'T') : '.'));
  [[11, 6, 6, 3], [29, 4, 6, 2], [48, 6, 6, 3], [62, 11, 5, 3], [20, 12, 5, 2]].forEach(([cx, cy, rx, ry]) => {
    ellipse(cx, cy, rx, ry, '.', 1);
    ellipse(cx, cy, rx, ry, ',');
  });
  path([[OX + 16, OY], [OX + 16, 9], [8, 9], [8, 6]]);
  path([[OX + 16, 9], [62, 9], [62, 12]]);
  path([[29, 9], [29, 5]]);
  path([[48, 9], [48, 6]]);
  path([[20, 9], [20, 12]]);
  set(OX + 15, 11, 's');

  // ---- Pradera Serie (west): open meadow, flowers and fences ----
  r = rng(202);
  fill(1, OY, OX - 1, OY + TOWN_H - 1, () => (r() < 0.07 ? '*' : r() < 0.03 ? 'T' : '.'));
  ellipse(9, OY + 5, 6, 3, ',');
  ellipse(11, OY + 16, 7, 3, ',');
  fill(3, OY + 10, 14, OY + 10, (x) => (x % 5 === 0 ? null : 'f'));
  path([[OX, OY + 10], [17, OY + 10], [17, OY + 5], [4, OY + 5]]);
  path([[17, OY + 10], [17, OY + 16], [4, OY + 16]]);
  set(18, OY + 9, 's');

  // ---- Lago Capacitor (east): a big lake, a bridge and grass on the far shore ----
  r = rng(303);
  fill(OX + TOWN_W, OY, MAP_W - 2, OY + TOWN_H - 1, () => (r() < 0.05 ? 'T' : '.'));
  ellipse(62, OY + 8, 7, 6, 'd', 1);
  ellipse(62, OY + 8, 6, 5, '~');
  fill(68, OY + 1, MAP_W - 2, OY + 19, () => ',');
  ellipse(61, OY + 18, 6, 2, ',');
  path([[OX + TOWN_W, OY + 13], [54, OY + 13], [54, OY + 8], [55, OY + 8]]);
  path([[55, OY + 8], [69, OY + 8]], 'b');
  path([[54, OY + 13], [54, OY + 18], [58, OY + 18]]);
  set(53, OY + 12, 's');

  // ---- Cerro Tesla (south): dry hills with rocks; the strongest batteries ----
  r = rng(404);
  fill(1, OY + TOWN_H, MAP_W - 2, MAP_H - 2, () => (r() < 0.14 ? 'r' : 'd'));
  [[13, 47, 6, 3], [35, 50, 7, 3], [58, 46, 6, 3], [47, 52, 4, 1]].forEach(([cx, cy, rx, ry]) => {
    ellipse(cx, cy, rx, ry, 'd', 1);
    ellipse(cx, cy, rx, ry, ',');
  });
  path([[OX + 16, OY + TOWN_H - 1], [OX + 16, 44], [8, 44], [8, 47]]);
  path([[OX + 16, 44], [64, 44], [64, 46]]);
  path([[35, 44], [35, 49]]);
  path([[47, 44], [47, 52]]);
  set(OX + 18, OY + TOWN_H + 2, 's');

  // ---- Pueblo Ohm in the middle ----
  TOWN_RAW.forEach((row, y) => [...row].forEach((c, x) => { g[OY + y][OX + x] = c; }));

  // ---- the world's edge ----
  for (let x = 0; x < MAP_W; x++) { g[0][x] = 'T'; g[MAP_H - 1][x] = 'T'; }
  for (let y = 0; y < MAP_H; y++) { g[y][0] = 'T'; g[y][MAP_W - 1] = 'T'; }
  return g.map((row) => row.join(''));
}

export const MAP = build();

/** The zone each sign belongs to, by its tile. */
export const SIGNS = (() => {
  const out = {};
  MAP.forEach((row, y) => [...row].forEach((c, x) => { if (c === 's') out[`${x},${y}`] = zoneAt(x, y); }));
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
export function reveal(seen, x, y, rx = 10, ry = 6) {
  const a = (seen && seen.length === CHUNKS_X * CHUNKS_Y ? seen : '0'.repeat(CHUNKS_X * CHUNKS_Y)).split('');
  const cx0 = Math.max(0, Math.floor((x - rx) / CHUNK)), cx1 = Math.min(CHUNKS_X - 1, Math.floor((x + rx) / CHUNK));
  const cy0 = Math.max(0, Math.floor((y - ry) / CHUNK)), cy1 = Math.min(CHUNKS_Y - 1, Math.floor((y + ry) / CHUNK));
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) a[cy * CHUNKS_X + cx] = '1';
  return a.join('');
}

export function isSeen(seen, x, y) {
  if (!seen) return false;
  return seen[Math.floor(y / CHUNK) * CHUNKS_X + Math.floor(x / CHUNK)] === '1';
}
