// Pure game rules for the LED capture puzzle (no Phaser here, so it can be tested).
import { ledCircuit, E12 } from './solver.js';

export const TARGET_AMPS = 0.015;
export const CAPTURE_MIN = 0.010;
export const CAPTURE_MAX = 0.025;
export const MAX_TRIES = 4;

export const LUMI_COLORS = {
  red: { vf: 2.0, body: '#e43b44', light: '#ff8a8a', dark: '#9e2835' },
  green: { vf: 2.2, body: '#3ec85a', light: '#a7f070', dark: '#257144' },
  blue: { vf: 3.0, body: '#3b8cf0', light: '#9fd7ff', dark: '#29366f' },
};

/** Every resistor the player can pick: E12 values from 10 Ω to 10 kΩ. */
export const RESISTORS = (() => {
  const out = [];
  for (const mult of [1, 10, 100, 1000]) for (const v of E12) out.push(v * mult);
  out.push(10000);
  return out;
})();

// Each zone of the map has its own wild Lumis and batteries.
export const ZONE_SPAWNS = {
  town: { colors: ['red', 'green', 'blue'], volts: [5, 9] },
  forest: { colors: ['green', 'green', 'red'], volts: [9] },
  meadow: { colors: ['red', 'red', 'green'], volts: [5, 9] },
  lake: { colors: ['blue', 'blue', 'green'], volts: [9, 12] },
  hills: { colors: ['red', 'green', 'blue'], volts: [12] },
};

export function makeEncounter(rand = Math.random, zone) {
  const spawn = ZONE_SPAWNS[zone];
  const colors = spawn ? spawn.colors : Object.keys(LUMI_COLORS);
  const voltsList = spawn ? spawn.volts : [5, 9, 12];
  const color = colors[Math.floor(rand() * colors.length)];
  const volts = voltsList[Math.floor(rand() * voltsList.length)];
  return { species: 'lumi', color, volts, vf: LUMI_COLORS[color].vf };
}

/** What happens when the player connects a resistor. */
export function judge(enc, ohms) {
  const c = ledCircuit({ volts: enc.volts, ohms, vf: enc.vf });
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
  const ideal = (enc.volts - enc.vf) / TARGET_AMPS;
  const good = goodResistors(enc);
  return good.reduce((best, r) => (Math.abs(r - ideal) < Math.abs(best - ideal) ? r : best), good[0]);
}

/** Numbers that Profe Volta's hints need. */
export function hintNumbers(enc) {
  const spare = +(enc.volts - enc.vf).toFixed(2);
  const ideal = Math.round(spare / TARGET_AMPS);
  return { volts: enc.volts, vf: enc.vf, spare, ideal, best: bestResistor(enc), ma: TARGET_AMPS * 1000 };
}

/** The first Lumi is always the same, so Profe Volta's tutorial can use fixed, friendly numbers. */
export const TUTORIAL_ENCOUNTER = { species: 'lumi', color: 'red', volts: 9, vf: LUMI_COLORS.red.vf };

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
