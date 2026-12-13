// Pure rules for the side content: the rocks at Cueva Tesla, the hat shop and the Spark log.
// No Phaser here, so it can be tested.
import { SPECIES, SPECIES_IDS, ZONE_SPAWNS, LUMI_COLORS, worldOf, worldsOpen } from './logic.js';

// ---------- the rocks over the cave mouth ----------
// A crystal charge cracks the rocks when the right current goes through it. The player
// chooses how many 60 Ω resistors go in each branch and how many branches run side by side.
export const BLAST = { volts: 9, ohms: 60, minMa: 250, maxMa: 400, maxSeries: 3, maxBranches: 3, stars: 3 };
export const BLAST_START = { series: 3, branches: 1 };

/** Total resistance of `branches` equal branches, each with `series` resistors in a row. */
export const blastOhms = (series, branches) => (BLAST.ohms * series) / branches;

/** What happens when the player closes the switch. */
export function blastCircuit(series, branches) {
  const ohms = blastOhms(series, branches);
  const ma = Math.round((BLAST.volts / ohms) * 1000);
  const outcome = ma < BLAST.minMa ? 'weak' : ma > BLAST.maxMa ? 'fuse' : 'boom';
  return { ohms: +ohms.toFixed(1), ma, outcome };
}

/** Every (series, branches) choice that cracks the rocks. */
export function blastSolutions() {
  const out = [];
  for (let s = 1; s <= BLAST.maxSeries; s++) for (let p = 1; p <= BLAST.maxBranches; p++) {
    if (blastCircuit(s, p).outcome === 'boom') out.push({ series: s, branches: p });
  }
  return out;
}

// ---------- the hat shop (paid with stars) ----------
export const HATS = [
  { id: 'beanie', price: 1 },
  { id: 'santa', price: 2 },
  { id: 'hardhat', price: 3 },
  { id: 'antenna', price: 4 },
  { id: 'crown', price: 5 },
];
export const HAT_IDS = HATS.map((h) => h.id);

/** Stars the player can still spend. stats.stars counts every star ever earned. */
export const wallet = (save) => Math.max(0, (save.stats.stars || 0) - (save.spent || 0));

/** Buy a hat and put it on. Returns 'bought', 'owned' or 'poor' (and changes nothing unless bought). */
export function buyHat(save, id) {
  const hat = HATS.find((h) => h.id === id);
  if (!hat) return 'unknown';
  if (save.owned.includes(id)) return 'owned';
  if (wallet(save) < hat.price) return 'poor';
  save.spent = (save.spent || 0) + hat.price;
  save.owned.push(id);
  save.hat = id;
  return 'bought';
}

/** Put on a hat the player owns, or take it off with null. */
export function wearHat(save, id) {
  if (id && !save.owned.includes(id)) return false;
  save.hat = id;
  return true;
}

// ---------- the Spark log ----------
/** Zones where each kind of Spark lives, read from the spawn tables. */
export const HOMES = (() => {
  const out = Object.fromEntries(SPECIES_IDS.map((k) => [k, []]));
  for (const [zone, sp] of Object.entries(ZONE_SPAWNS)) {
    for (const [kind] of sp.kinds) if (!out[kind].includes(zone)) out[kind].push(zone);
  }
  return out;
})();

/** One line per species: unknown, seen or caught, with what the player has found out. */
/** Where each colour of each kind lives: COLOR_HOMES[species][color] → zones. */
export const COLOR_HOMES = (() => {
  const out = Object.fromEntries(SPECIES_IDS.map((k) => [k, {}]));
  for (const [zone, sp] of Object.entries(ZONE_SPAWNS)) {
    for (const [kind, color] of sp.kinds) {
      const list = out[kind][color] || (out[kind][color] = []);
      if (!list.includes(zone)) list.push(zone);
    }
  }
  return out;
})();

/** The log's lines. A kind from a world that is still locked stays off the log. */
export function logEntries(save, world) {
  const seen = save.seenSpecies || [];
  const open = worldsOpen(save);
  const ids = SPECIES_IDS.filter((id) => (world ? worldOf(id) === world : open.includes(worldOf(id))));
  return ids.map((id) => {
    const mine = save.team.filter((m) => (m.species || 'lumi') === id);
    const status = mine.length ? 'caught' : seen.includes(id) ? 'seen' : 'unknown';
    const colors = SPECIES[id].colors;
    return {
      id, status, count: mine.length, leds: SPECIES[id].leds,
      colors, caughtColors: colors.filter((c) => mine.some((m) => m.color === c)),
      vfs: colors.map((c) => LUMI_COLORS[c].vf), homes: HOMES[id],
      // the colours still to catch and where to find each one
      missing: colors.filter((c) => !mine.some((m) => m.color === c)).map((c) => ({ color: c, zones: COLOR_HOMES[id][c] || [] })),
    };
  });
}

/**
 * How full the Spark log is for one world (Voltlandia by default): kinds caught, total kinds,
 * and colours still missing among caught kinds.
 */
export function logProgress(save, world = 'home') {
  const list = logEntries(save, world);
  const caught = list.filter((e) => e.status === 'caught');
  return {
    kinds: caught.length,
    total: list.length,
    missingColors: caught.reduce((n, e) => n + e.colors.length - e.caughtColors.length, 0),
  };
}

/** Note that the player met a species. Returns true the first time. */
export function markSeen(save, species) {
  if (!Array.isArray(save.seenSpecies)) save.seenSpecies = [];
  if (save.seenSpecies.includes(species)) return false;
  save.seenSpecies.push(species);
  return true;
}

/** True when this capture is the first of its species (call before adding it to the team). */
export const firstOfKind = (save, species) => !save.team.some((m) => (m.species || 'lumi') === species);
