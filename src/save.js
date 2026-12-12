import { START_POS, migratePos } from './data/map.js';

const KEY = 'voltlandia.save.v1';
// mapV 2: the world grew from Pueblo Ohm alone to five zones.
const MAP_VERSION = 2;

export function fresh() {
  return {
    lang: null, name: '', follower: 0, mission: 'none', team: [], pos: { ...START_POS },
    mapV: MAP_VERSION, zones: [], seen: '',
    stats: { connects: 0, hints: 0, stars: 0, burnt: 0 },
  };
}

/** Bring an old save up to date. */
export function upgrade(s) {
  const out = { ...fresh(), ...s, stats: { ...fresh().stats, ...s.stats } };
  if (!s.mapV) {
    out.pos = s.pos ? migratePos(s.pos) : { ...START_POS };
    out.mapV = MAP_VERSION;
  }
  if (!Array.isArray(out.zones)) out.zones = [];
  return out;
}

export function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); return s ? upgrade(s) : null; }
  catch { return null; }
}
export function store(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } }
export function wipe() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }
