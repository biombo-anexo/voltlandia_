// Pure game rules for the LED capture puzzle (no Phaser here, so it can be tested).
import { ledCircuit, ledChain, E12 } from './solver.js';

export const TARGET_AMPS = 0.015;
export const CAPTURE_MIN = 0.010;
export const CAPTURE_MAX = 0.025;
export const MAX_TRIES = 4;

// Each LED colour has its own forward voltage (Vf), as in real parts.
export const LUMI_COLORS = {
  red: { vf: 2.0, body: '#e43b44', light: '#ff8a8a', dark: '#9e2835' },
  yellow: { vf: 2.1, body: '#f2c12e', light: '#fff1a0', dark: '#a87a14' },
  green: { vf: 2.2, body: '#3ec85a', light: '#a7f070', dark: '#257144' },
  blue: { vf: 3.0, body: '#3b8cf0', light: '#9fd7ff', dark: '#29366f' },
  white: { vf: 3.2, body: '#dfe8f2', light: '#ffffff', dark: '#8a9bb0' },
  violet: { vf: 3.4, body: '#9b4dd8', light: '#d8adff', dark: '#5d275d' },
};

/** Every kind of Chispa. leds: how many LEDs it has in series. */
export const SPECIES = {
  lumi: { leds: 1, colors: ['red', 'green', 'blue'] },
  sparkfly: { leds: 1, colors: ['yellow', 'green'] },
  bloomled: { leds: 1, colors: ['red', 'yellow', 'violet'] },
  gemelux: { leds: 2, colors: ['blue', 'green', 'violet'] },
  zaplet: { leds: 1, colors: ['white'] },
  crystalux: { leds: 1, colors: ['violet', 'white'] },
  // lives only in the Volcán Watt, the world that opens after Profe Volta's party
  magmi: { leds: 3, colors: ['red', 'yellow', 'green'], world: 'volcano' },
};
export const SPECIES_IDS = Object.keys(SPECIES);
/** Which world a kind of Chispa lives in: 'home' (Voltlandia) or an unlockable world. */
export const worldOf = (id) => (SPECIES[id] && SPECIES[id].world) || 'home';
/** The kinds of Chispa of one world. */
export const speciesIn = (world) => SPECIES_IDS.filter((id) => worldOf(id) === world);
/** Worlds the player can visit: home always, the volcano once Volta has celebrated. */
export const worldsOpen = (save) => (save && save.celebrated ? ['home', 'volcano'] : ['home']);
/** Texture key of a Chispa, with an optional "-glow". */
export const texOf = (m, glow) => `${m.species || 'lumi'}-${m.color}${glow ? '-glow' : ''}`;
/** Total voltage its LEDs take together. */
export const vfTotal = (enc) => +(enc.vf * (enc.leds || 1)).toFixed(2);

/** Every resistor the player can pick: E12 values from 10 Ω to 10 kΩ. */
export const RESISTORS = (() => {
  const out = [];
  for (const mult of [1, 10, 100]) for (const v of E12) out.push(v * mult);
  out.push(10000);
  return out;
})();

// Each zone of the map has its own wild Chispas and batteries. A pair repeated is more common.
export const ZONE_SPAWNS = {
  town: { kinds: [['lumi', 'red'], ['lumi', 'green'], ['lumi', 'blue']], volts: [5, 9] },
  forest: { kinds: [['sparkfly', 'yellow'], ['sparkfly', 'yellow'], ['sparkfly', 'green'], ['lumi', 'green']], volts: [9] },
  meadow: { kinds: [['bloomled', 'red'], ['bloomled', 'yellow'], ['bloomled', 'violet'], ['lumi', 'red']], volts: [5, 9] },
  lake: { kinds: [['gemelux', 'blue'], ['gemelux', 'green'], ['lumi', 'blue'], ['lumi', 'blue']], volts: [9, 12] },
  hills: { kinds: [['zaplet', 'white'], ['zaplet', 'white'], ['lumi', 'red'], ['lumi', 'blue']], volts: [12] },
  cave: { kinds: [['crystalux', 'violet'], ['crystalux', 'white'], ['gemelux', 'violet'], ['zaplet', 'white']], volts: [9, 12] },
  volcano: { kinds: [['magmi', 'red'], ['magmi', 'yellow'], ['magmi', 'green'], ['magmi', 'red'], ['zaplet', 'white']], volts: [12] },
};

export function makeEncounter(rand = Math.random, zone) {
  const spawn = ZONE_SPAWNS[zone] || ZONE_SPAWNS.town;
  const [species, color] = spawn.kinds[Math.floor(rand() * spawn.kinds.length)];
  const volts = spawn.volts[Math.floor(rand() * spawn.volts.length)];
  return { species, color, volts, vf: LUMI_COLORS[color].vf, leds: SPECIES[species].leds, zone: zone || 'town' };
}

/** What happens when the player connects a resistor. */
export function judge(enc, ohms) {
  const c = (enc.leds || 1) > 1
    ? ledChain({ volts: enc.volts, ohms, vfs: Array(enc.leds).fill(enc.vf) })
    : ledCircuit({ volts: enc.volts, ohms, vf: enc.vf });
  let outcome;
  if (c.burnt) outcome = 'burnt';
  else if (!c.ledOn || c.amps < 0.002) outcome = 'off';
  else if (c.amps < CAPTURE_MIN) outcome = 'dim';
  else if (c.amps <= CAPTURE_MAX) outcome = 'capture';
  else outcome = 'hot';
  return { outcome, amps: c.amps, ledOn: c.ledOn };
}

/** Resistor values that would capture this Lumi. */
export function goodResistors(enc) {
  return RESISTORS.filter((r) => judge(enc, r).outcome === 'capture');
}

/** The commercial value closest to the ideal (V - Vf) / 15 mA that still captures. */
export function bestResistor(enc) {
  const ideal = (enc.volts - vfTotal(enc)) / TARGET_AMPS;
  const good = goodResistors(enc);
  return good.reduce((best, r) => (Math.abs(r - ideal) < Math.abs(best - ideal) ? r : best), good[0]);
}

/** Numbers that Profe Volta's hints need. */
export function hintNumbers(enc) {
  const leds = enc.leds || 1;
  const vf = vfTotal(enc);
  const spare = +(enc.volts - vf).toFixed(2);
  const ideal = Math.round(spare / TARGET_AMPS);
  return { volts: enc.volts, vf, vfEach: enc.vf, leds, spare, ideal, best: bestResistor(enc), ma: TARGET_AMPS * 1000 };
}

/** The first Lumi is always the same, so Profe Volta's tutorial can use fixed, friendly numbers. */
export const TUTORIAL_ENCOUNTER = { species: 'lumi', color: 'red', volts: 9, vf: LUMI_COLORS.red.vf, leds: 1, zone: 'town' };

/** Profe Volta teaches the circuit before the player's first capture, once. */
export function needsTutorial(save) {
  return !save.tutorialDone && (save.team || []).length === 0;
}

export const NAME_MAX = 12;
/** Tidy a typed player name: letters, digits, spaces and . _ - only, at most NAME_MAX characters. Empty means invalid. */
export function cleanName(raw) {
  return String(raw || '').normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim();
}

/** The Lumi that walks behind the player, or null with an empty team. */
export function followerOf(save) {
  const team = save.team || [];
  if (!team.length) return null;
  const i = Number.isInteger(save.follower) && save.follower >= 0 && save.follower < team.length ? save.follower : 0;
  return { index: i, ...team[i] };
}

/** How many Lumis of each colour the team has. */
export function teamCounts(team = []) {
  const out = Object.fromEntries(Object.keys(LUMI_COLORS).map((c) => [c, 0]));
  team.forEach((m) => { if (m.color in out) out[m.color]++; });
  return out;
}

/** How many of each species the team has (old saves have no species: they are Lumis). */
export function speciesCounts(team = []) {
  const out = Object.fromEntries(SPECIES_IDS.map((k) => [k, 0]));
  team.forEach((m) => { const k = m.species in out ? m.species : 'lumi'; out[k]++; });
  return out;
}

/**
 * What Profe Volta says after a missed connection in a battle.
 * miss: how many misses so far in this battle (1 = first). triesLeft: bolts left after this miss.
 * level 1: which way to turn the resistor and whether it is near; 2: also the voltage left for the resistor;
 * 3 (third miss, or the last bolt): the formula with this Spark's numbers. Null on a capture.
 */
export function battleGuide(enc, ohms, miss, triesLeft) {
  const r = judge(enc, ohms);
  if (r.outcome === 'capture') return null;
  const h = hintNumbers(enc);
  const dir = r.outcome === 'burnt' || r.outcome === 'hot' ? 'up' : 'down';
  const ratio = ohms / h.best;
  const far = ratio > 2.5 || ratio < 0.4;
  const lastTry = triesLeft === 1;
  const level = lastTry ? 3 : Math.min(3, Math.max(1, miss));
  return { outcome: r.outcome, dir, far, level, lastTry, ma: +(r.amps * 1000).toFixed(1), spare: h.spare, ideal: h.ideal, vf: h.vf, volts: h.volts };
}
