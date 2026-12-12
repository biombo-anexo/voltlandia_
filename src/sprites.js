// All Voltlandia pixel art is drawn here in code, pixel by pixel.
// A 16-colour palette, a 1 px dark outline added automatically.
import { LUMI_COLORS } from './logic.js';

export const PAL = {
  k: '#1a1c2c', // outline
  w: '#f4f4f4',
  g: '#94b0c2',
  G: '#566c86',
  r: '#b13e53',
  R: '#ef7d57',
  y: '#ffcd75',
  Y: '#f7e26b',
  l: '#a7f070',
  e: '#38b764',
  E: '#257179',
  b: '#29366f',
  B: '#3b5dc9',
  c: '#41a6f6',
  C: '#73eff7',
  n: '#7a4841',
  s: '#f0c8a0', // skin
};

class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) this.set(x, y, c);
  }
  rows(x0, y0, rows) { // rows of palette letters, '.' is transparent
    rows.forEach((row, j) => [...row].forEach((ch, i) => { if (ch !== '.') this.set(x0 + i, y0 + j, PAL[ch] || ch); }));
  }
  outline(c = PAL.k) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.get(x, y)) continue;
      if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const v = this.get(x + dx, y + dy); return v && v !== c; })) add.push([x, y]);
    }
    add.forEach(([x, y]) => this.set(x, y, c));
    return this;
  }
  flipX() {
    const p = new Px(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) p.set(this.w - 1 - x, y, this.get(x, y));
    return p;
  }
  canvas() {
    const cv = document.createElement('canvas');
    cv.width = this.w; cv.height = this.h;
    const ctx = cv.getContext('2d');
    this.d.forEach((c, i) => { if (c) { ctx.fillStyle = c; ctx.fillRect(i % this.w, (i / this.w) | 0, 1, 1); } });
    return cv;
  }
}

// Deterministic noise so tiles look the same every load.
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

// ---------- characters (16 x 16) ----------

function player(frame, dir) {
  const p = new Px(16, 16);
  // cap
  p.rect(5, 1, 6, 3, PAL.B);
  p.rect(4, 2, 8, 2, PAL.B);
  p.rect(dir === 'up' ? 4 : 3, 3, 10, 1, PAL.b);
  p.set(7, 1, PAL.Y); // little bolt on the cap
  // face
  p.rect(4, 4, 8, 4, dir === 'up' ? PAL.n : PAL.s);
  if (dir === 'down') { p.set(6, 5, PAL.k); p.set(9, 5, PAL.k); p.rect(7, 7, 2, 1, PAL.R); }
  if (dir === 'side') { p.set(9, 5, PAL.k); p.rect(4, 4, 2, 4, PAL.n); }
  // body
  p.rect(4, 8, 8, 4, PAL.R);
  p.rect(7, 8, 2, 4, PAL.Y); // backpack strap / zipper
  p.rect(3, 9, 1, 3, PAL.s); p.rect(12, 9, 1, 3, PAL.s);
  // legs, two walking frames
  p.rect(5, 12, 6, 2, PAL.b);
  if (frame === 0) { p.rect(5, 14, 2, 1, PAL.b); p.rect(9, 14, 2, 1, PAL.b); }
  else { p.rect(4, 14, 2, 1, PAL.b); p.rect(10, 13, 2, 1, PAL.b); }
  return p.outline();
}

function profeVolta() {
  const p = new Px(16, 16);
  p.rect(6, 0, 4, 2, PAL.g); // + terminal
  p.rect(4, 2, 8, 2, PAL.Y); // copper cap
  p.rect(4, 4, 8, 10, PAL.b); // battery body
  p.rect(3, 6, 10, 8, PAL.w); // lab coat
  p.rect(7, 7, 2, 7, PAL.b); // coat opening shows the battery
  p.set(7, 9, PAL.Y); p.set(8, 10, PAL.Y); p.set(7, 11, PAL.Y); // bolt on the chest
  // round glasses
  p.disc(5.5, 4.5, 1.6, PAL.C); p.disc(10.5, 4.5, 1.6, PAL.C);
  p.set(5, 4, PAL.k); p.set(10, 4, PAL.k); p.set(8, 4, PAL.k);
  p.rect(6, 6, 4, 1, PAL.w); // moustache
  // cable arms
  p.set(2, 7, PAL.r); p.set(1, 8, PAL.r); p.set(1, 9, PAL.r);
  p.set(13, 7, PAL.k); p.set(14, 8, PAL.k); p.set(14, 9, PAL.k);
  p.rect(5, 14, 2, 2, PAL.G); p.rect(9, 14, 2, 2, PAL.G);
  return p.outline();
}

// ---------- Chispas (32 x 32) ----------

export function lumi(color = 'red', glow = 0) {
  const c = LUMI_COLORS[color];
  const p = new Px(32, 32);
  p.disc(15.5, 11, 7.5, c.body);
  p.rect(8, 11, 16, 10, c.body);
  p.rect(6, 19, 20, 3, c.dark); // flange
  p.rect(10, 6, 2, 9, c.light); // shine
  p.set(12, 5, c.light);
  if (glow) { p.disc(15.5, 11, 6.5, c.light); p.rect(9, 11, 14, 9, c.light); p.disc(15.5, 7, 3, PAL.Y); p.disc(15.5, 6.5, 1.5, PAL.w); }
  // eyes and smile
  p.rect(11, 12, 3, 3, PAL.w); p.rect(18, 12, 3, 3, PAL.w);
  p.rect(12, 13, 2, 2, PAL.k); p.rect(19, 13, 2, 2, PAL.k);
  p.rect(14, 17, 4, 1, PAL.k); p.set(13, 16, PAL.k); p.set(18, 16, PAL.k);
  // legs: cathode (short, left) and anode (long, right)
  p.rect(11, 22, 2, 5, PAL.g);
  p.rect(19, 22, 2, 9, PAL.g);
  p.outline();
  // a small "+" mark next to the long leg
  p.rect(24, 26, 3, 1, PAL.R); p.rect(25, 25, 1, 3, PAL.R);
  return p;
}

export function ohmito() {
  const p = new Px(32, 32);
  p.rect(0, 15, 6, 2, PAL.g); p.rect(26, 15, 6, 2, PAL.g); // wire arms
  p.disc(9, 16, 5, '#e8c39e'); p.disc(22, 16, 5, '#e8c39e');
  p.rect(9, 12, 13, 9, '#e8c39e');
  // colour bands
  p.rect(8, 11, 2, 11, '#c97c35'); p.rect(13, 12, 2, 9, PAL.k); p.rect(17, 12, 2, 9, '#c97c35'); p.rect(21, 11, 2, 11, PAL.Y);
  // face sits on top of the body
  p.rect(10, 6, 12, 6, '#e8c39e');
  p.rect(12, 7, 2, 2, PAL.k); p.rect(18, 7, 2, 2, PAL.k); p.rect(15, 10, 2, 1, PAL.r);
  p.rect(11, 21, 2, 4, PAL.g); p.rect(19, 21, 2, 4, PAL.g); // feet
  return p.outline();
}

export function voltaPortrait() {
  const p = new Px(32, 32);
  p.rect(12, 0, 8, 3, PAL.g);
  p.rect(7, 3, 18, 5, PAL.Y);
  p.rect(7, 8, 18, 24, PAL.b);
  p.rect(5, 18, 22, 14, PAL.w);
  p.rect(14, 18, 4, 14, PAL.b);
  p.disc(11.5, 12, 3.5, PAL.C); p.disc(20.5, 12, 3.5, PAL.C);
  p.rect(11, 11, 2, 2, PAL.k); p.rect(20, 11, 2, 2, PAL.k); p.rect(15, 12, 2, 1, PAL.k);
  p.rect(11, 16, 10, 2, PAL.w);
  p.set(15, 22, PAL.Y); p.set(16, 23, PAL.Y); p.set(15, 24, PAL.Y); p.set(16, 25, PAL.Y);
  return p.outline();
}

// ---------- tiles (16 x 16) ----------

function grassBase(p, seed, base = PAL.e) {
  const r = rng(seed);
  p.rect(0, 0, 16, 16, base);
  for (let i = 0; i < 10; i++) p.set(r() * 16, r() * 16, r() < 0.5 ? PAL.l : PAL.E);
}

const TILES = {
  grass(p) { grassBase(p, 7); },
  tall(p) {
    grassBase(p, 11, PAL.E);
    for (let x = 1; x < 16; x += 3) for (let y = 3; y < 16; y += 6) {
      p.set(x, y, PAL.l); p.set(x, y + 1, PAL.e); p.set(x + 1, y + 1, PAL.l); p.set(x, y + 2, PAL.e);
    }
  },
  path(p) {
    const r = rng(23);
    p.rect(0, 0, 16, 16, '#d9b77e');
    for (let i = 0; i < 12; i++) p.set(r() * 16, r() * 16, r() < 0.5 ? '#c49a5f' : PAL.y);
  },
  water(p) {
    p.rect(0, 0, 16, 16, PAL.B);
    for (let x = 0; x < 16; x++) { p.set(x, 4 + Math.round(Math.sin(x / 2)), PAL.c); p.set(x, 11 + Math.round(Math.sin(x / 2 + 2)), PAL.c); }
    p.set(3, 7, PAL.C); p.set(11, 2, PAL.C);
  },
  tree(p) {
    grassBase(p, 5);
    const q = new Px(16, 16);
    q.rect(7, 11, 3, 5, PAL.n);
    q.disc(8, 7, 6.5, PAL.E); q.disc(7, 6, 4.5, PAL.e); q.disc(6, 5, 1.5, PAL.l);
    q.outline();
    q.d.forEach((c, i) => { if (c) p.d[i] = c; });
  },
  roof(p) {
    p.rect(0, 0, 16, 16, PAL.r);
    for (let y = 3; y < 16; y += 4) p.rect(0, y, 16, 1, '#7d2a3c');
    p.rect(0, 15, 16, 1, PAL.k);
  },
  wall(p) {
    p.rect(0, 0, 16, 16, PAL.w);
    p.rect(3, 4, 4, 4, PAL.c); p.rect(3, 4, 4, 1, PAL.k); p.set(5, 5, PAL.C);
    p.rect(0, 14, 16, 2, PAL.g);
  },
  door(p) {
    p.rect(0, 0, 16, 16, PAL.w);
    p.rect(4, 3, 8, 13, PAL.n); p.rect(4, 3, 8, 1, PAL.k); p.set(10, 10, PAL.Y);
  },
  labroof(p) {
    p.rect(0, 0, 16, 16, PAL.B);
    for (let y = 3; y < 16; y += 4) p.rect(0, y, 16, 1, PAL.b);
    p.rect(0, 15, 16, 1, PAL.k);
    p.set(7, 6, PAL.Y); p.set(8, 7, PAL.Y); p.set(7, 8, PAL.Y); p.set(8, 9, PAL.Y);
  },
  labwall(p) {
    p.rect(0, 0, 16, 16, PAL.g);
    p.rect(2, 4, 12, 5, PAL.C); p.rect(2, 4, 12, 1, PAL.k);
    p.rect(2, 6, 12, 1, PAL.Y); // a glowing wire in the window
    p.rect(0, 14, 16, 2, PAL.G);
  },
  flowers(p) {
    grassBase(p, 3);
    [[3, 3, PAL.R], [10, 5, PAL.Y], [6, 11, PAL.w], [13, 12, PAL.R]].forEach(([x, y, c]) => { p.set(x, y, c); p.set(x + 1, y, c); p.set(x, y + 1, c); p.set(x + 1, y + 1, PAL.Y); });
  },
  fence(p) {
    grassBase(p, 9);
    p.rect(0, 6, 16, 2, PAL.n); p.rect(0, 10, 16, 2, PAL.n);
    p.rect(2, 4, 2, 10, '#a0674d'); p.rect(11, 4, 2, 10, '#a0674d');
  },
  sign(p) {
    grassBase(p, 13);
    p.rect(7, 9, 2, 6, PAL.n);
    p.rect(2, 3, 12, 7, '#c49a5f'); p.rect(2, 3, 12, 1, PAL.k); p.rect(2, 9, 12, 1, PAL.k);
    p.rect(4, 5, 8, 1, PAL.n); p.rect(4, 7, 6, 1, PAL.n);
  },
  sand(p) {
    const r = rng(31);
    p.rect(0, 0, 16, 16, '#f2e3b8');
    for (let i = 0; i < 14; i++) p.set(r() * 16, r() * 16, r() < 0.5 ? '#dcc58f' : '#fbf1d2');
  },
  rock(p) {
    const r = rng(37);
    p.rect(0, 0, 16, 16, '#f2e3b8');
    for (let i = 0; i < 8; i++) p.set(r() * 16, r() * 16, '#dcc58f');
    const q = new Px(16, 16);
    q.disc(8, 9, 6, PAL.G); q.disc(7, 8, 4.5, PAL.g); q.rect(5, 6, 3, 1, PAL.w); q.rect(9, 11, 3, 1, PAL.G);
    q.outline();
    q.d.forEach((c, i) => { if (c) p.d[i] = c; });
  },
  bridge(p) {
    p.rect(0, 0, 16, 16, PAL.B);
    p.rect(0, 2, 16, 12, '#a0674d');
    for (let x = 3; x < 16; x += 4) p.rect(x, 2, 1, 12, PAL.n);
    p.rect(0, 2, 16, 1, PAL.k); p.rect(0, 13, 16, 1, PAL.k);
  },
  pine(p) {
    grassBase(p, 17);
    const q = new Px(16, 16);
    q.rect(7, 12, 2, 4, PAL.n);
    for (let j = 0; j < 4; j++) q.rect(7 - j * 1.5, 1 + j * 3, 2 + j * 3, 3, j % 2 ? PAL.E : '#1f5a5f');
    q.set(8, 2, PAL.l); q.set(6, 6, PAL.e); q.set(10, 9, PAL.e);
    q.outline();
    q.d.forEach((c, i) => { if (c) p.d[i] = c; });
  },
};

export const TILE_KEYS = {
  '.': 'grass', ',': 'tall', '=': 'path', '~': 'water', T: 'tree', '^': 'roof', h: 'wall', D: 'door',
  A: 'labroof', L: 'labwall', '*': 'flowers', f: 'fence', s: 'sign', P: 'door',
  d: 'sand', r: 'rock', b: 'bridge', p: 'pine',
};
export const SOLID = new Set(['~', 'T', '^', 'h', 'D', 'A', 'L', 'f', 's', 'P', 'r', 'p']);

function add(scene, key, px) { if (!scene.textures.exists(key)) scene.textures.addCanvas(key, px.canvas()); }

/** Draw every texture once. Call from the Boot scene. */
export function buildTextures(scene) {
  // one tileset image, tiles side by side, for the tilemap
  const names = Object.keys(TILES);
  const sheet = new Px(16 * names.length, 16);
  names.forEach((name, i) => {
    const t = new Px(16, 16);
    TILES[name](t);
    t.d.forEach((c, j) => { if (c) sheet.set(i * 16 + (j % 16), (j / 16) | 0, c); });
  });
  add(scene, 'tiles', sheet);
  scene.registry.set('tileIndex', Object.fromEntries(names.map((n, i) => [n, i])));

  for (const dir of ['down', 'up', 'side']) for (const f of [0, 1]) add(scene, `player-${dir}-${f}`, player(f, dir));
  add(scene, 'volta', profeVolta());
  add(scene, 'volta-portrait', voltaPortrait());
  add(scene, 'ohmito', ohmito());
  for (const color of Object.keys(LUMI_COLORS)) {
    add(scene, `lumi-${color}`, lumi(color, 0));
    add(scene, `lumi-${color}-glow`, lumi(color, 1));
  }
  const dot = new Px(4, 4); dot.rect(1, 0, 2, 4, PAL.Y); dot.rect(0, 1, 4, 2, PAL.Y); dot.rect(1, 1, 2, 2, PAL.w);
  add(scene, 'spark', dot);
  // "!" speech mark over Profe Volta, drawn in pixels so it looks the same in every browser
  const bang = new Px(5, 10); bang.rect(1, 1, 3, 5, PAL.Y); bang.rect(1, 7, 3, 2, PAL.Y); bang.outline();
  add(scene, 'bang', bang);
}
