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

export class Px {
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

// Hats from the shop, drawn over the player's cap. 16 x 20: row 4 of the hat lines up with row 0 of the player.
export function hat(id, dir) {
  const p = new Px(16, 20);
  const r = (x, y, w, h, c) => p.rect(x, y + 4, w, h, c);
  const d = (x, y, c) => p.set(x, y + 4, c);
  const side = dir === 'side';
  if (id === 'beanie') {
    r(5, 0, 6, 1, PAL.e); r(4, 1, 8, 3, PAL.e); r(4, 3, 8, 1, PAL.l);
    r(6, 1, 1, 2, PAL.E); r(9, 1, 1, 2, PAL.E);
    d(7, -1, PAL.Y); d(8, -1, PAL.Y);
  } else if (id === 'santa') {
    r(6, 0, 4, 1, PAL.r); r(5, 1, 6, 1, PAL.r); r(4, 2, 8, 1, PAL.r); r(3, 3, 10, 1, PAL.w);
    const tip = side ? [[5, -1], [4, -1], [3, 0]] : [[10, -1], [11, -1], [12, 0]];
    tip.slice(0, 2).forEach(([x, y]) => d(x, y, PAL.r));
    const [bx, by] = tip[2]; d(bx, by, PAL.w); d(bx, by + 1, PAL.w); d(bx + (side ? -1 : 1), by + 1, PAL.w);
  } else if (id === 'hardhat') {
    r(5, 0, 6, 1, PAL.Y); r(4, 1, 8, 2, PAL.Y); r(3, 3, 10, 1, '#d8a020');
    r(7, 0, 2, 3, PAL.w); d(5, 1, PAL.w);
  } else if (id === 'antenna') {
    r(5, 1, 6, 2, PAL.B); r(4, 2, 8, 1, PAL.B); r(3, 3, 10, 1, PAL.b);
    d(8, 0, PAL.g); d(8, -1, PAL.g); d(8, -2, PAL.g);
    d(7, -3, PAL.r); d(8, -3, PAL.R); d(9, -3, PAL.r); d(8, -4, PAL.r);
  } else if (id === 'crown') {
    r(4, 1, 8, 3, PAL.Y); r(4, 3, 8, 1, '#d8a020');
    [4, 7, 8, 11].forEach((x) => d(x, 0, PAL.Y)); d(4, -1, PAL.Y); d(11, -1, PAL.Y); d(7, -1, PAL.Y); d(8, -1, PAL.Y);
    d(5, 2, PAL.r); d(8, 2, PAL.C); d(10, 2, PAL.l);
  }
  p.outline();
  // no outline across the face: the brim already sits right on it
  for (let y = 8; y < 20; y++) for (let x = 0; x < 16; x++) p.set(x, y, null);
  return p;
}

/** Boulders piled over the cave mouth, on a clear background. */
function rockPile() {
  const p = new Px(16, 16);
  p.disc(4.5, 10.5, 4, PAL.G); p.disc(11, 10, 4.5, '#7a6a5a'); p.disc(8, 5.5, 4, PAL.g);
  p.rect(2, 13, 12, 3, PAL.G);
  p.set(7, 4, PAL.w); p.set(6, 3, PAL.w); p.set(3, 9, PAL.g); p.set(12, 8, '#a08a74');
  p.set(9, 12, PAL.k); p.set(5, 12, PAL.k);
  return p.outline();
}

/** A small star hung over the shop door. */
function shopStar() {
  const p = new Px(9, 9);
  p.rows(0, 0, ['....Y....', '...YYY...', 'YYYYwYYYY', '.YYYYYYY.', '..YYYYY..', '..YY.YY..', '.YY...YY.']);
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

// ---------- people of Voltlandia (16 x 16), all facing down ----------

/** A townsperson: hair or hat on top, a face, a shirt, trousers. o.extra draws a prop. */
function person(o) {
  const p = new Px(16, 16);
  p.rect(4, 4, 8, 4, o.skin || PAL.s);
  p.set(6, 5, PAL.k); p.set(9, 5, PAL.k);
  p.rect(7, 7, 2, 1, o.mouth || PAL.n);
  if (o.hair) { p.rect(4, 1, 8, 3, o.hair); p.rect(3, 2, 1, 4, o.hair); p.rect(12, 2, 1, 4, o.hair); }
  if (o.cap) { p.rect(5, 1, 6, 3, o.cap); p.rect(3, 3, 10, 1, o.brim || o.cap); }
  p.rect(4, 8, 8, 4, o.shirt);
  p.rect(3, 9, 1, 3, o.skin || PAL.s); p.rect(12, 9, 1, 3, o.skin || PAL.s);
  p.rect(5, 12, 6, 2, o.pants || PAL.b);
  p.rect(5, 14, 2, 1, o.shoes || PAL.k); p.rect(9, 14, 2, 1, o.shoes || PAL.k);
  if (o.extra) o.extra(p);
  return p.outline();
}

const PEOPLE = {
  'npc-kid': () => person({ hair: '#c97c35', shirt: PAL.c, pants: PAL.B, extra: (p) => { p.rect(13, 6, 1, 6, PAL.n); p.disc(13.5, 4.5, 1.6, PAL.r); } }),
  'npc-shop': () => person({ hair: PAL.k, shirt: PAL.r, pants: PAL.G, extra: (p) => { p.rect(5, 9, 6, 4, PAL.w); p.set(7, 10, PAL.Y); p.set(8, 10, PAL.Y); } }),
  'npc-old': () => person({ hair: PAL.w, shirt: PAL.G, pants: PAL.b, extra: (p) => { p.rect(5, 6, 6, 2, PAL.w); p.rect(13, 8, 1, 7, PAL.n); } }),
  'npc-ranger': () => person({ cap: PAL.E, brim: PAL.e, shirt: PAL.e, pants: PAL.n, extra: (p) => { p.set(6, 9, PAL.Y); } }),
  'npc-farmer': () => person({ cap: PAL.y, brim: '#d8a020', shirt: PAL.B, pants: PAL.b, extra: (p) => { p.rect(4, 8, 1, 4, PAL.c); p.rect(11, 8, 1, 4, PAL.c); } }),
  'npc-fisher': () => person({ cap: PAL.Y, brim: '#d8a020', shirt: PAL.R, pants: PAL.G, extra: (p) => { p.rect(13, 2, 1, 11, PAL.n); p.set(14, 2, PAL.g); p.set(14, 3, PAL.g); } }),
  'npc-miner': () => person({ cap: PAL.Y, brim: '#d8a020', shirt: '#c97c35', pants: PAL.G, extra: (p) => { p.set(7, 1, PAL.w); p.set(8, 1, PAL.C); } }),
  'npc-explorer': () => person({ cap: '#a08a74', brim: '#7a6a5a', shirt: '#7a6a5a', pants: PAL.n, extra: (p) => { p.disc(13, 10, 1.6, PAL.Y); } }),
  'npc-assistant': () => person({ hair: PAL.Y, shirt: PAL.w, pants: PAL.B, extra: (p) => { p.disc(6, 5, 1.2, PAL.C); p.disc(9.5, 5, 1.2, PAL.C); p.set(6, 5, PAL.k); p.set(9, 5, PAL.k); } }),
};

// ---------- the component gang and the bosses (16 x 16, drawn bigger in a fight) ----------

/** Angry little eyes, so every component reads as a rival. */
function grumpy(p, y, x0 = 5, x1 = 10) {
  p.set(x0, y, PAL.w); p.set(x0 + 1, y, PAL.k); p.set(x1, y, PAL.k); p.set(x1 + 1, y, PAL.w);
  p.set(x0, y - 1, PAL.k); p.set(x1 + 1, y - 1, PAL.k);
}

function supercap() {
  const p = new Px(16, 16);
  p.rect(3, 2, 10, 12, PAL.b); p.rect(3, 2, 10, 2, PAL.g); // can with a silver top
  p.rect(10, 4, 2, 10, PAL.c); // the stripe that marks the minus leg
  p.rect(10, 7, 2, 1, PAL.w);
  p.rect(5, 10, 4, 1, PAL.C); p.rect(5, 11, 1, 1, PAL.C); // a big "F" for farads
  p.rect(5, 12, 3, 1, PAL.C);
  grumpy(p, 7, 4, 7);
  p.rect(5, 14, 1, 2, PAL.g); p.rect(10, 14, 1, 2, PAL.g);
  return p.outline();
}

function esp32() {
  const p = new Px(16, 16);
  p.rect(1, 2, 14, 13, '#1f2a3a'); // board
  for (let y = 4; y < 14; y += 2) { p.set(0, y, PAL.Y); p.set(15, y, PAL.Y); } // pins
  p.rect(3, 6, 10, 7, PAL.g); p.rect(3, 6, 10, 1, PAL.w); // metal shield
  // the zigzag antenna at the top
  [[3, 3], [4, 4], [5, 3], [6, 4], [7, 3], [8, 4], [9, 3], [10, 4], [11, 3], [12, 4]].forEach(([x, y]) => p.set(x, y, '#d8a020'));
  p.set(5, 9, PAL.r); p.set(6, 9, PAL.R); p.set(9, 9, PAL.R); p.set(10, 9, PAL.r); // red eyes
  p.set(4, 8, PAL.k); p.set(11, 8, PAL.k);
  p.rect(6, 11, 4, 1, PAL.k);
  p.set(13, 13, PAL.l); // power LED
  return p.outline();
}

function gangDiode() {
  const p = new Px(16, 16);
  p.rect(0, 8, 3, 1, PAL.g); p.rect(13, 8, 3, 1, PAL.g);
  p.rect(3, 5, 10, 7, PAL.k); p.rect(10, 5, 2, 7, PAL.g); // black body, silver band
  grumpy(p, 8, 4, 7);
  p.rect(5, 10, 3, 1, PAL.r);
  p.rect(5, 12, 1, 3, PAL.g); p.rect(10, 12, 1, 3, PAL.g);
  return p.outline();
}

function gangCap() {
  const p = new Px(16, 16);
  p.rect(4, 2, 8, 10, PAL.B); p.rect(4, 2, 8, 1, PAL.g); p.rect(9, 3, 2, 9, PAL.c);
  p.set(9, 5, PAL.w); p.set(10, 5, PAL.w);
  grumpy(p, 6, 5, 7);
  p.rect(5, 9, 3, 1, PAL.k);
  p.rect(5, 12, 1, 4, PAL.g); p.rect(10, 12, 1, 3, PAL.g);
  return p.outline();
}

function gangTransistor() {
  const p = new Px(16, 16);
  p.rect(3, 2, 10, 8, PAL.k); p.rect(3, 2, 2, 8, '#333c57'); // TO-92: flat front, round back
  p.rect(4, 1, 8, 1, PAL.k);
  grumpy(p, 5, 5, 9);
  p.rect(6, 7, 4, 1, PAL.R);
  p.rect(4, 10, 1, 5, PAL.g); p.rect(7, 10, 1, 5, PAL.g); p.rect(11, 10, 1, 5, PAL.g); // three legs: E B C
  return p.outline();
}

function gangPot() {
  const p = new Px(16, 16);
  p.rect(2, 4, 12, 9, PAL.B);
  p.disc(8, 8, 3.5, PAL.w); p.rect(8, 5, 1, 3, PAL.k); // knob
  grumpy(p, 6, 3, 11);
  p.rect(4, 13, 1, 3, PAL.g); p.rect(8, 13, 1, 3, PAL.g); p.rect(11, 13, 1, 3, PAL.g);
  return p.outline();
}

/** The hat shop's banner: a red cloth on two poles with a top hat on it. */

// ---------- small icons for the corner buttons (11 x 11) ----------
function icon(rows) { const p = new Px(11, 11); p.rows(0, 0, rows); return p; }
const ICONS = {
  'ico-calc': () => icon([ // the calculator: a screen and keys
    '.kkkkkkkkk.',
    'kwwwwwwwwwk',
    'kwGGGGGGGwk',
    'kwwwwwwwwwk',
    'kwGwGwGwRwk',
    'kwwwwwwwwwk',
    'kwGwGwGwRwk',
    'kwwwwwwwwwk',
    'kwGwGwGwRwk',
    'kwwwwwwwwwk',
    '.kkkkkkkkk.']),
  'ico-log': () => icon([ // the Bitácora: an open book
    '...........',
    '.kkkk.kkkk.',
    'kwwwwkwwwwk',
    'kwGGwkwGGwk',
    'kwwwwkwwwwk',
    'kwGGwkwGGwk',
    'kwwwwkwwwwk',
    'kwGGwkwGGwk',
    'kwwwwkwwwwk',
    '.kkkkkkkkk.',
    '...........']),
  'ico-bag': () => icon([ // the Mochila: a backpack
    '....kkk....',
    '...k...k...',
    '..kkkkkkk..',
    '.krRRRRRrk.',
    '.kRRRRRRRk.',
    '.kRkkkkkRk.',
    '.kRkYYYkRk.',
    '.kRkkkkkRk.',
    '.kRRRRRRRk.',
    '.krrrrrrrk.',
    '..kkkkkkk..']),
  'ico-lessons': () => icon([ // the Clases: a little chalkboard with Ohm's law
    'kkkkkkkkkkk',
    'kEEEEEEEEEk',
    'kEwEEwwwEEk',
    'kEwEEEEEEEk',
    'kEwwwEwwwEk',
    'kEEEEEEEEEk',
    'kEEwwwEEEEk',
    'kEEEEEEEEEk',
    'kkkkkkkkkkk',
    '..n.....n..',
    '.nn.....nn.']),
  'ico-sound': () => icon([
    '.....kk....',
    '.....kYk...',
    '.....kYYk..',
    '.....kYkYk.',
    '.....kYk.k.',
    '.....kYk...',
    '..kkkkYk...',
    '.kYYYYYk...',
    '.kYYYYYk...',
    '..kYYYk....',
    '...kkk.....']),
  'ico-mute': () => icon([
    'r....kk...r',
    '.r...kGk.r.',
    '..r..kGGr..',
    '...r.kGr...',
    '....rkr..k.',
    '.....r.....',
    '..kkrkrk...',
    '.kGrGGGr...',
    '.krGGGGkr..',
    '.rkGGGk...r',
    'r..kkk.....']),
};

function hatBanner() {
  const p = new Px(40, 18);
  p.rect(0, 0, 2, 18, PAL.n); p.rect(38, 0, 2, 18, PAL.n); // poles
  p.rect(2, 1, 36, 13, PAL.r); p.rect(2, 1, 36, 1, PAL.Y); p.rect(2, 13, 36, 1, PAL.Y);
  // the cloth hangs in points at the bottom
  for (let x = 2; x < 38; x += 4) { p.rect(x, 14, 3, 1, PAL.r); p.set(x + 1, 15, PAL.r); }
  // a top hat with a yellow band
  p.rect(14, 3, 12, 7, PAL.k); p.rect(14, 7, 12, 1, PAL.Y); p.rect(11, 10, 18, 2, PAL.k);
  p.set(17, 4, PAL.G); p.set(17, 5, PAL.G);
  // little stars either side: hats cost stars
  [[6, 6], [33, 6]].forEach(([x, y]) => { p.set(x, y - 1, PAL.Y); p.rect(x - 1, y, 3, 1, PAL.Y); p.set(x, y + 1, PAL.Y); });
  return p.outline();
}

// ---------- Chispas (32 x 32) ----------

// the face every Chispa makes: 'happy' by default, 'scared' right after its LED burns
let MOOD = 'happy';

export function eyes(p, cx, cy, gap = 3.5) {
  const lx = Math.round(cx - gap - 1), rx = Math.round(cx + gap - 1);
  if (MOOD === 'scared') {
    // wide eyes with tiny pupils and worried brows
    p.rect(lx, cy - 1, 3, 4, PAL.w); p.rect(rx, cy - 1, 3, 4, PAL.w);
    p.set(lx + 1, cy + 1, PAL.k); p.set(rx + 1, cy + 1, PAL.k);
    p.set(lx, cy - 2, PAL.k); p.set(lx + 1, cy - 3, PAL.k);
    p.set(rx + 2, cy - 2, PAL.k); p.set(rx + 1, cy - 3, PAL.k);
    return;
  }
  p.rect(lx, cy, 3, 3, PAL.w); p.rect(rx, cy, 3, 3, PAL.w);
  p.rect(lx + 1, cy + 1, 2, 2, PAL.k); p.rect(rx + 1, cy + 1, 2, 2, PAL.k);
}

export function mouth(p, x, y, w, smile = false) {
  if (MOOD === 'scared') {
    // an open "oh!" mouth
    const mx = x + Math.floor(w / 2) - 1;
    p.rect(mx, y - 1, 2, 3, PAL.k);
    return;
  }
  p.rect(x, y, w, 1, PAL.k);
  if (smile) { p.set(x - 1, y - 1, PAL.k); p.set(x + w, y - 1, PAL.k); }
}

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
  eyes(p, 15.5, 12, 3.5);
  mouth(p, 14, 17, 4, true);
  // legs: cathode (short, left) and anode (long, right)
  p.rect(11, 22, 2, 5, PAL.g);
  p.rect(19, 22, 2, 9, PAL.g);
  p.outline();
  // a small "+" mark next to the long leg
  p.rect(24, 26, 3, 1, PAL.R); p.rect(25, 25, 1, 3, PAL.R);
  return p;
}

// ---------- the other Chispas (32 x 32) ----------

/** Sparkfly: a firefly with an LED for a tail. */
export function sparkfly(color = 'yellow', glow = 0) {
  const c = LUMI_COLORS[color];
  const p = new Px(32, 32);
  // wings
  p.disc(8, 9, 5, PAL.C); p.disc(23, 9, 5, PAL.C); p.disc(8, 9, 3, PAL.w); p.disc(23, 9, 3, PAL.w);
  // antennae
  p.set(12, 2, PAL.G); p.set(13, 3, PAL.G); p.set(13, 4, PAL.G); p.set(19, 2, PAL.G); p.set(18, 3, PAL.G); p.set(18, 4, PAL.G);
  p.set(11, 1, PAL.Y); p.set(20, 1, PAL.Y);
  // head and body
  p.disc(15.5, 9, 5, PAL.b);
  p.disc(15.5, 20, 6.5, glow ? c.light : c.body);
  p.rect(12, 16, 8, 2, c.dark);
  if (glow) { p.disc(15.5, 21, 4, PAL.Y); p.disc(15.5, 21, 2, PAL.w); }
  else p.rect(12, 18, 2, 5, c.light);
  eyes(p, 15.5, 8, 2.5);
  // little wire legs
  p.rect(12, 26, 1, 4, PAL.g); p.rect(19, 26, 1, 5, PAL.g);
  return p.outline();
}

/** Bloomled: a flower whose centre is an LED. */
export function bloomled(color = 'red', glow = 0) {
  const c = LUMI_COLORS[color];
  const p = new Px(32, 32);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    p.disc(15.5 + Math.cos(a) * 7.5, 12 + Math.sin(a) * 7.5, 4, i % 2 ? c.light : c.dark);
  }
  p.disc(15.5, 12, 6, glow ? c.light : c.body);
  if (glow) { p.disc(15.5, 10, 3, PAL.Y); p.disc(15.5, 10, 1.5, PAL.w); }
  eyes(p, 15.5, 11, 2.5);
  mouth(p, 14, 15, 3);
  // stem with a leaf, and a wire leg next to it
  p.rect(15, 19, 2, 12, PAL.e);
  p.disc(11, 25, 2.5, PAL.l); p.disc(20.5, 23, 2, PAL.l);
  p.rect(21, 25, 1, 6, PAL.g);
  return p.outline();
}

/** Gemelux: twin LEDs joined in series, always together. */
export function gemelux(color = 'blue', glow = 0) {
  const c = LUMI_COLORS[color];
  const p = new Px(32, 32);
  // the wire that joins them (series: cathode of one to anode of the other)
  p.rect(9, 3, 14, 2, PAL.g); p.rect(9, 3, 2, 5, PAL.g); p.rect(21, 3, 2, 5, PAL.g);
  for (const cx of [9.5, 21.5]) {
    p.disc(cx, 12, 5, glow ? c.light : c.body);
    p.rect(Math.round(cx - 5), 12, 11, 8, glow ? c.light : c.body);
    p.rect(Math.round(cx - 6), 19, 13, 2, c.dark);
    if (glow) p.disc(cx, 10, 2, PAL.Y);
    else p.rect(Math.round(cx - 3), 9, 1, 5, c.light);
    eyes(p, cx, 13, 2);
    mouth(p, Math.round(cx - 1), 17, 3);
  }
  p.rect(7, 21, 2, 8, PAL.g); p.rect(23, 21, 2, 10, PAL.g);
  p.rect(13, 21, 6, 1, PAL.g);
  p.outline();
  p.rect(26, 27, 3, 1, PAL.R); p.rect(27, 26, 1, 3, PAL.R);
  return p;
}

/** Zaplet: a white LED shaped like a lightning bolt. */
export function zaplet(color = 'white', glow = 0) {
  const c = LUMI_COLORS[color];
  const p = new Px(32, 32);
  const body = glow ? PAL.Y : c.body;
  // the bolt
  const bolt = [[14, 4, 10], [12, 7, 10], [10, 10, 10], [8, 13, 14], [12, 16, 8], [12, 18, 7], [11, 20, 6], [10, 22, 5], [9, 24, 4], [8, 26, 3]];
  bolt.forEach(([x, y, w]) => p.rect(x, y, w, 3, body));
  p.rect(16, 5, 2, 7, glow ? PAL.w : c.light);
  // LED dome on top
  p.disc(19, 4, 3.5, glow ? PAL.w : c.light);
  eyes(p, 15, 10, 2.5);
  mouth(p, 13, 14, 4);
  p.outline();
  [[4, 6], [27, 10], [25, 22], [4, 20]].forEach(([x, y]) => { p.set(x, y, PAL.Y); p.set(x + 1, y, PAL.Y); p.set(x, y + 1, PAL.Y); });
  return p;
}

/** Crystalux: an LED growing inside a cave crystal. */
export function crystalux(color = 'violet', glow = 0) {
  const c = LUMI_COLORS[color];
  const p = new Px(32, 32);
  for (let y = 0; y < 26; y++) {
    const half = y < 12 ? Math.round(y * 0.9) : Math.round((25 - y) * 0.8);
    for (let x = -half; x <= half; x++) p.set(15 + x, 2 + y, x < 0 ? c.dark : x === 0 ? c.light : c.body);
  }
  p.rect(11, 8, 1, 6, c.light); p.rect(19, 10, 1, 5, c.light);
  if (glow) { p.disc(15.5, 14, 5, c.light); p.disc(15.5, 14, 3, PAL.Y); p.disc(15.5, 14, 1.5, PAL.w); }
  else p.disc(15.5, 14, 3, c.light);
  eyes(p, 15.5, 12, 3);
  mouth(p, 14, 17, 3);
  p.rect(11, 27, 2, 4, PAL.g); p.rect(19, 27, 2, 5, PAL.g);
  p.outline();
  [[4, 4], [27, 6], [26, 18], [5, 16]].forEach(([x, y]) => { p.set(x, y, PAL.w); p.set(x - 1, y, c.light); p.set(x + 1, y, c.light); p.set(x, y - 1, c.light); p.set(x, y + 1, c.light); });
  return p;
}

export const CREATURES = { lumi, sparkfly, bloomled, gemelux, zaplet, crystalux };

/** The same Chispa, frightened: wide eyes, an open mouth and a drop of sweat. */
export function scared(sp, color) {
  MOOD = 'scared';
  try {
    const p = CREATURES[sp](color, 0);
    p.disc(27, 7, 1.5, PAL.C); p.set(27, 4, PAL.C); p.set(27, 5, PAL.C); p.set(26, 6, PAL.w);
    return p;
  } finally { MOOD = 'happy'; }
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
  // ---- forest ----
  forest(p) { grassBase(p, 41, '#1f5a3a'); const r = rng(43); for (let i = 0; i < 6; i++) p.set(r() * 16, r() * 16, r() < 0.5 ? PAL.n : PAL.E); },
  mushroom(p) {
    TILES.forest(p);
    [[4, 8, PAL.r], [10, 4, PAL.R]].forEach(([x, y, c]) => { p.rect(x + 1, y + 3, 2, 3, PAL.w); p.rect(x, y, 4, 3, c); p.rect(x - 1, y + 1, 6, 2, c); p.set(x + 1, y, PAL.w); p.set(x + 3, y + 1, PAL.w); });
  },
  bigtree(p) {
    TILES.forest(p);
    const q = new Px(16, 16);
    q.rect(6, 11, 4, 5, PAL.n); q.set(5, 15, PAL.n); q.set(10, 15, PAL.n);
    q.disc(8, 6.5, 7.5, '#143d2e'); q.disc(7, 5.5, 5.5, '#1f5a3a'); q.disc(5.5, 4, 2.5, PAL.E); q.disc(11, 8, 2, PAL.E);
    q.outline();
    q.d.forEach((c, i) => { if (c) p.d[i] = c; });
  },
  log(p) {
    TILES.forest(p);
    const q = new Px(16, 16);
    q.rect(1, 7, 14, 6, '#a0674d'); q.rect(1, 8, 14, 1, '#c49a5f'); q.rect(1, 11, 14, 1, PAL.n);
    q.disc(13.5, 9.5, 3, '#d9b77e'); q.set(13, 9, PAL.n); q.set(14, 10, PAL.n); q.set(4, 5, PAL.l); q.set(5, 6, PAL.e);
    q.outline();
    q.d.forEach((c, i) => { if (c) p.d[i] = c; });
  },
  // ---- meadow ----
  yflowers(p) {
    grassBase(p, 47, '#5ac54f');
    [[2, 3, PAL.Y], [9, 2, PAL.w], [5, 9, PAL.Y], [12, 8, PAL.Y], [8, 13, PAL.w], [1, 13, PAL.Y]].forEach(([x, y, c]) => { p.set(x, y, c); p.set(x + 1, y, c); p.set(x, y + 1, c); p.set(x + 1, y + 1, PAL.R); });
  },
  vflowers(p) {
    grassBase(p, 53, '#5ac54f');
    [[3, 2], [11, 4], [6, 8], [13, 11], [2, 12], [8, 14]].forEach(([x, y]) => { p.set(x, y, '#9b4dd8'); p.set(x + 1, y, '#d8adff'); p.set(x, y + 1, '#d8adff'); p.set(x + 1, y + 1, '#9b4dd8'); p.set(x, y + 2, PAL.E); });
  },
  wheat(p) {
    const r = rng(59);
    p.rect(0, 0, 16, 16, '#c98f2e');
    for (let x = 0; x < 16; x += 2) {
      const h = 3 + Math.floor(r() * 3);
      p.rect(x, h, 1, 16 - h, '#e8b84a'); p.rect(x, h - 2, 1, 2, '#ffd977'); p.set(x + 1, h - 1, '#ffd977');
    }
    p.rect(0, 15, 16, 1, '#a0672a');
  },
  hay(p) {
    grassBase(p, 61, '#5ac54f');
    const q = new Px(16, 16);
    q.disc(8, 9, 6.5, '#e8b84a'); q.disc(8, 9, 4.5, '#c98f2e'); q.disc(8, 9, 2.5, '#e8b84a'); q.set(8, 9, '#a0672a');
    q.rect(2, 8, 12, 1, '#ffd977');
    q.outline();
    q.d.forEach((c, i) => { if (c) p.d[i] = c; });
  },
  // ---- lake ----
  reeds(p) {
    grassBase(p, 67, '#4a9a6a');
    for (let x = 1; x < 16; x += 3) {
      const top = 2 + ((x * 7) % 5);
      p.rect(x, top + 3, 1, 13 - top, PAL.e); p.rect(x, top, 1, 3, PAL.n); p.set(x + 1, top + 6, PAL.l);
    }
    p.rect(0, 14, 16, 2, PAL.B);
  },
  lily(p) {
    TILES.water(p);
    p.disc(7, 8, 4.5, PAL.e); p.disc(7, 8, 3, '#5ac54f'); p.set(7, 4, PAL.B); p.set(7, 5, PAL.B); p.set(8, 5, PAL.B);
    p.set(8, 8, '#ff9ecf'); p.set(9, 8, PAL.w); p.set(8, 7, '#ff9ecf'); p.disc(13, 13, 1.5, PAL.e);
  },
  dock(p) {
    p.rect(0, 0, 16, 16, PAL.B);
    p.rect(2, 0, 12, 16, '#a0674d');
    for (let y = 3; y < 16; y += 4) p.rect(2, y, 12, 1, PAL.n);
    p.rect(2, 0, 1, 16, PAL.k); p.rect(13, 0, 1, 16, PAL.k);
  },
  // ---- hills ----
  drygrass(p) {
    const r = rng(71);
    p.rect(0, 0, 16, 16, '#d8b878');
    for (let x = 0; x < 16; x += 2) {
      const top = 3 + Math.floor(r() * 5);
      p.rect(x, top, 1, 16 - top, r() < 0.5 ? '#b08a4a' : '#c9a05a'); p.set(x + (r() < 0.5 ? 1 : -1), top, '#e8d0a0');
    }
  },
  cliff(p) {
    p.rect(0, 0, 16, 16, '#8a6a52');
    p.rect(0, 0, 16, 3, '#c9a07a'); p.rect(0, 3, 16, 1, PAL.k);
    [[1, 6, 6], [8, 7, 7], [3, 10, 8], [0, 13, 5], [10, 12, 6]].forEach(([x, y, w]) => { p.rect(x, y, w, 1, '#6a4a3a'); p.rect(x, y - 1, w - 1, 1, '#a0806a'); });
    p.rect(0, 15, 16, 1, '#4a3428');
  },
  mountain(p) {
    p.rect(0, 0, 16, 16, PAL.G);
    const r = rng(73);
    for (let i = 0; i < 10; i++) { const x = r() * 14, y = r() * 14; p.rect(x, y, 2, 1, PAL.g); p.set(x, y + 1, '#3a4466'); }
    p.rect(0, 0, 16, 1, '#3a4466'); p.rect(4, 3, 3, 1, PAL.w); p.rect(10, 9, 2, 1, PAL.w);
  },
  tesla(p) {
    TILES.sand(p);
    const q = new Px(16, 16);
    q.rect(7, 6, 2, 10, PAL.G); q.rect(5, 14, 6, 2, PAL.G);
    for (let y = 7; y < 14; y += 2) q.rect(6, y, 4, 1, '#c97c35');
    q.disc(8, 3.5, 3, PAL.g); q.set(7, 2, PAL.w);
    q.outline();
    q.d.forEach((c, i) => { if (c) p.d[i] = c; });
    p.set(2, 2, PAL.Y); p.set(3, 3, PAL.Y); p.set(13, 1, PAL.Y); p.set(12, 2, PAL.Y); p.set(14, 5, PAL.C);
  },
  caveDoor(p) {
    TILES.cliff(p);
    p.disc(8, 11, 6, PAL.k); p.rect(2, 11, 12, 5, PAL.k); p.rect(3, 8, 10, 1, '#4a3428');
    p.set(5, 13, '#3a3346'); p.set(10, 14, '#3a3346');
  },
  // ---- cave ----
  caveFloor(p) {
    const r = rng(79);
    p.rect(0, 0, 16, 16, '#3a3346');
    for (let i = 0; i < 12; i++) p.set(r() * 16, r() * 16, r() < 0.5 ? '#4a4058' : '#2a2434');
  },
  caveWall(p) {
    p.rect(0, 0, 16, 16, '#26202f');
    [[0, 0, 7], [8, 0, 8], [3, 5, 9], [0, 10, 6], [7, 10, 9]].forEach(([x, y, w]) => { p.rect(x, y, w, 4, '#3a3048'); p.rect(x, y, w, 1, '#56486a'); p.rect(x, y + 4, w, 1, '#16121e'); });
  },
  crystal(p) {
    TILES.caveFloor(p);
    const q = new Px(16, 16);
    [[4, 6, 3, '#9b4dd8'], [9, 3, 4, '#73eff7'], [12, 9, 2, '#d8adff']].forEach(([x, y, w, c]) => {
      for (let j = 0; j < 16 - y; j++) { const hw = Math.min(w, Math.floor(j / 2) + 1); q.rect(x - hw + 1, y + j, hw * 2 - 1, 1, c); }
      q.set(x, y + 2, PAL.w);
    });
    q.outline();
    q.d.forEach((c, i) => { if (c) p.d[i] = c; });
  },
  stalagmite(p) {
    TILES.caveFloor(p);
    const q = new Px(16, 16);
    for (let j = 0; j < 13; j++) { const hw = Math.floor(j / 3) + 1; q.rect(8 - hw, 3 + j, hw * 2, 1, j % 4 ? '#6a5a7a' : '#8a7a9a'); }
    q.outline();
    q.d.forEach((c, i) => { if (c) p.d[i] = c; });
  },
  glowmoss(p) {
    TILES.caveFloor(p);
    for (let x = 1; x < 16; x += 3) for (let y = 2; y < 16; y += 5) {
      const ox = (y * 3) % 2;
      p.set(x + ox, y, '#257179'); p.set(x + ox, y + 1, '#41a6f6'); p.set(x + ox + 1, y + 1, '#257179'); p.set(x + ox, y + 2, '#257179');
      p.set(x + ox, y - 1, '#73eff7');
    }
  },
  caveExit(p) {
    TILES.caveWall(p);
    p.disc(8, 10, 5.5, '#f7e26b'); p.rect(3, 10, 11, 6, '#f7e26b'); p.disc(8, 10, 3.5, PAL.w); p.rect(5, 10, 7, 6, PAL.w);
    for (let y = 9; y < 16; y += 2) p.rect(6, y, 5, 1, PAL.n);
  },
  labFloor(p) {
    // pale lab tiles in a checker, with a thin grout line
    p.rect(0, 0, 16, 16, '#c8d4de');
    p.rect(0, 0, 8, 8, '#dfe8f2'); p.rect(8, 8, 8, 8, '#dfe8f2');
    p.rect(0, 15, 16, 1, PAL.g); p.rect(15, 0, 1, 16, PAL.g);
  },
  labWallIn(p) {
    p.rect(0, 0, 16, 16, PAL.b);
    p.rect(0, 12, 16, 4, '#1f2a3a');
    p.rect(2, 3, 12, 6, '#333c57'); p.rect(3, 4, 4, 1, PAL.l); p.rect(3, 6, 7, 1, PAL.c); // a wall screen
  },
  bench(p) {
    TILES.labFloor(p);
    p.rect(0, 4, 16, 9, '#a08a74'); p.rect(0, 4, 16, 2, '#c4ab8e');
    p.rect(2, 6, 12, 5, PAL.w); // breadboard
    for (let x = 3; x < 14; x += 2) { p.set(x, 7, PAL.g); p.set(x, 9, PAL.g); }
    p.set(5, 8, PAL.r); p.set(9, 8, PAL.l); p.set(12, 8, PAL.Y);
    p.rect(1, 13, 2, 3, PAL.n); p.rect(13, 13, 2, 3, PAL.n);
  },
  scope(p) {
    TILES.bench(p);
    p.rect(3, 1, 10, 9, PAL.G); p.rect(4, 2, 7, 6, '#0f2a1c');
    for (let x = 4; x < 11; x++) p.set(x, 5 + Math.round(Math.sin(x * 1.3) * 1.5), PAL.l);
    p.set(12, 3, PAL.r); p.set(12, 5, PAL.Y);
  },
  rack(p) {
    p.rect(0, 0, 16, 16, PAL.b);
    p.rect(1, 1, 14, 14, '#7a4841'); p.rect(1, 5, 14, 1, PAL.n); p.rect(1, 10, 14, 1, PAL.n);
    [[2, 2, PAL.r], [5, 2, PAL.Y], [9, 3, PAL.c], [3, 7, PAL.l], [7, 6, PAL.w], [11, 7, PAL.R], [4, 12, PAL.c], [9, 11, PAL.Y]]
      .forEach(([x, y, c]) => p.rect(x, y, 3, 3, c));
  },
  labExit(p) {
    TILES.labWallIn(p);
    p.rect(3, 4, 10, 12, '#f7e26b'); p.rect(5, 6, 6, 10, PAL.w);
    for (let y = 7; y < 16; y += 2) p.rect(6, y, 4, 1, '#f7e26b');
  },
  caveSign(p) {
    TILES.caveFloor(p);
    p.rect(7, 9, 2, 6, PAL.n);
    p.rect(2, 3, 12, 7, '#c49a5f'); p.rect(2, 3, 12, 1, PAL.k); p.rect(2, 9, 12, 1, PAL.k);
    p.rect(4, 5, 8, 1, PAL.n); p.rect(4, 7, 6, 1, PAL.n);
  },
};

export const TILE_KEYS = {
  '.': 'grass', ',': 'tall', '=': 'path', '~': 'water', T: 'tree', '^': 'roof', h: 'wall', D: 'door',
  A: 'labroof', L: 'labwall', '*': 'flowers', f: 'fence', s: 'sign', P: 'door',
  d: 'sand', r: 'rock', b: 'bridge', p: 'pine',
  F: 'forest', m: 'mushroom', O: 'bigtree', l: 'log',
  y: 'yflowers', v: 'vflowers', w: 'wheat', H: 'hay',
  q: 'reeds', u: 'lily', k: 'dock',
  x: 'drygrass', c: 'cliff', M: 'mountain', z: 'tesla', C: 'caveDoor',
  n: 'caveFloor', W: 'caveWall', K: 'crystal', I: 'stalagmite', g: 'glowmoss', X: 'caveExit', S: 'caveSign',
  j: 'labFloor', J: 'labWallIn', B: 'bench', Q: 'scope', R: 'rack', Y: 'labExit',
};
export const SOLID = new Set(['~', 'T', '^', 'h', 'D', 'A', 'L', 'f', 's', 'P', 'r', 'p', 'O', 'l', 'H', 'u', 'c', 'M', 'z', 'W', 'K', 'I', 'S', 'J', 'B', 'Q', 'R']);
/** Tiles where wild Chispas hide: tall grass, wheat, reeds, dry grass and glowing moss. */
export const ENCOUNTER = new Set([',', 'w', 'q', 'x', 'g']);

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
  for (const id of ['beanie', 'santa', 'hardhat', 'antenna', 'crown']) for (const dir of ['down', 'up', 'side']) add(scene, `hat-${id}-${dir}`, hat(id, dir));
  add(scene, 'rockpile', rockPile());
  add(scene, 'shopstar', shopStar());
  add(scene, 'hatbanner', hatBanner());
  for (const [key, draw] of Object.entries(ICONS)) add(scene, key, draw());
  for (const [key, draw] of Object.entries(PEOPLE)) add(scene, key, draw());
  add(scene, 'boss-supercap', supercap());
  add(scene, 'boss-esp32', esp32());
  add(scene, 'gang-diode', gangDiode());
  add(scene, 'gang-cap', gangCap());
  add(scene, 'gang-transistor', gangTransistor());
  add(scene, 'gang-pot', gangPot());
  add(scene, 'volta-portrait', voltaPortrait());
  add(scene, 'ohmito', ohmito());
  // every species in every colour, so any Chispa can be drawn anywhere
  for (const [sp, draw] of Object.entries(CREATURES)) for (const color of Object.keys(LUMI_COLORS)) {
    add(scene, `${sp}-${color}`, draw(color, 0));
    add(scene, `${sp}-${color}-glow`, draw(color, 1));
    add(scene, `${sp}-${color}-scared`, scared(sp, color));
  }
  // the dark of the cave: clear around the player, black further out
  if (!scene.textures.exists('dark')) {
    // big enough to cover the whole view (320 x 180 world pixels) even when the camera stops at the cave's edge
    const S = 768, c = S / 2;
    const cv = document.createElement('canvas'); cv.width = S; cv.height = S;
    const ctx = cv.getContext('2d');
    const grad = ctx.createRadialGradient(c, c, 30, c, c, 118);
    grad.addColorStop(0, 'rgba(8,5,16,0)'); grad.addColorStop(0.45, 'rgba(8,5,16,0.6)'); grad.addColorStop(1, 'rgba(8,5,16,0.95)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, S, S);
    scene.textures.addCanvas('dark', cv);
  }
  const glow = new Px(16, 16); glow.disc(7.5, 7.5, 7, '#9b4dd855'); glow.disc(7.5, 7.5, 4.5, '#d8adff77'); glow.disc(7.5, 7.5, 2, '#ffffffaa');
  add(scene, 'glow', glow);
  const dot = new Px(4, 4); dot.rect(1, 0, 2, 4, PAL.Y); dot.rect(0, 1, 4, 2, PAL.Y); dot.rect(1, 1, 2, 2, PAL.w);
  add(scene, 'spark', dot);
  // "!" speech mark over Profe Volta, drawn in pixels so it looks the same in every browser
  const bang = new Px(5, 10); bang.rect(1, 1, 3, 5, PAL.Y); bang.rect(1, 7, 3, 2, PAL.Y); bang.outline();
  add(scene, 'bang', bang);
}
