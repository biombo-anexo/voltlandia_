const KEY = 'voltlandia.save.v1';

export function fresh() {
  return { lang: null, name: '', follower: 0, mission: 'none', team: [], pos: { x: 16, y: 7 }, stats: { connects: 0, hints: 0, stars: 0, burnt: 0 } };
}
export function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); return s ? { ...fresh(), ...s, stats: { ...fresh().stats, ...s.stats } } : null; }
  catch { return null; }
}
export function store(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } }
export function wipe() { try { localStorage.removeItem(KEY); } catch { /* ignore */ } }
