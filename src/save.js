import { START_POS, migratePos, zoneAt } from './data/map.js';

const KEY = 'voltlandia.save.v1';
// mapV 2: the world grew from Pueblo Ohm alone to five zones.
// mapV 3: the wild zones were redrawn and the cave was added; the town stayed the same.
const MAP_VERSION = 3;

export function fresh() {
  return {
    lang: null, name: '', follower: 0, mission: 'none', team: [], pos: { ...START_POS },
    mapV: MAP_VERSION, zones: [], seen: '', seenCave: '',
    stats: { connects: 0, hints: 0, stars: 0, burnt: 0 },
    // stars spent in the shop, hats bought and the one worn, the rocks at the cave, Sparks met
    spent: 0, owned: [], hat: null, rocksGone: false, seenSpecies: [],
    // boss fights won: the Supercapacitor, the ESP32 and its gang
    bosses: [],
    // what people remember: talks per person, deeds they already mentioned; Volta's party; mistakes per topic
    talks: {}, heard: {}, celebrated: false, mistakes: {}, reviews: {},
    // Volta's workshop: challenges done and tools already explained
    workshop: { done: [], guided: {} },
  };
}

/** Bring an old save up to date. */
export function upgrade(s) {
  const out = { ...fresh(), ...s, stats: { ...fresh().stats, ...s.stats } };
  if (!s.mapV) {
    out.pos = s.pos ? migratePos(s.pos) : { ...START_POS };
    out.mapV = MAP_VERSION;
  } else if (s.mapV < 3) {
    // the old wild zones are gone: what was explored there no longer matches, and the player wakes up in town
    if (!s.pos || zoneAt(s.pos.x, s.pos.y) !== 'town') out.pos = { ...START_POS };
    out.seen = '';
    out.mapV = MAP_VERSION;
  }
  if (!Array.isArray(out.zones)) out.zones = [];
  if (!Array.isArray(out.owned)) out.owned = [];
  if (!Array.isArray(out.bosses)) out.bosses = [];
  for (const k of ['talks', 'heard', 'mistakes', 'reviews']) if (!out[k] || typeof out[k] !== 'object' || Array.isArray(out[k])) out[k] = {};
  if (!out.workshop || typeof out.workshop !== 'object' || Array.isArray(out.workshop)) out.workshop = { done: [], guided: {} };
  if (!Array.isArray(out.workshop.done)) out.workshop.done = [];
  if (!out.workshop.guided || typeof out.workshop.guided !== 'object') out.workshop.guided = {};
  if (out.hat && !out.owned.includes(out.hat)) out.hat = null;
  // Sparks already caught count as met
  if (!Array.isArray(s.seenSpecies)) out.seenSpecies = [...new Set((out.team || []).map((m) => m.species || 'lumi'))];
  return out;
}

export function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); return s ? upgrade(s) : null; }
  catch { return null; }
}
export function store(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } }
export function wipe() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }
