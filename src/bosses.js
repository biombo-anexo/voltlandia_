// Boss fights: the Supercapacitor of Lago Capacitor, the ESP32 in Volta's lab, and the ESP32's gang.
// Each fight has phases. In every phase the player picks one resistor, and the phase is won when
// the circuit's reading lands inside [lo, hi]. No Phaser here, so it can be tested.
import { RESISTORS } from './logic.js';

/**
 * Phase kinds:
 *  - 'ohm':     current through a resistor after a part keeps vf volts, in mA: (volts - vf) / R.
 *  - 'tau':     time constant of a resistor charging a capacitor of c farads, in seconds: R × C.
 *  - 'divider': voltage across rb in a divider fed by volts, in V: volts × rb / (R + rb).
 *  - 'power':   power the resistor turns into heat, in W: volts² / R.
 * part: what the circuit drawing shows on the right side.
 */
export const BOSSES = {
  supercap: {
    tex: 'boss-supercap', hp: 3, tries: 6, stars: 4,
    phases: [
      { kind: 'ohm', part: 'cap', volts: 5, vf: 0, lo: 50, hi: 150 },
      { kind: 'tau', part: 'cap', volts: 5, c: 0.47, lo: 10, hi: 30 },
      { kind: 'tau', part: 'cap', volts: 5, c: 0.1, lo: 50, hi: 120 },
    ],
  },
  esp32: {
    tex: 'boss-esp32', hp: 3, tries: 6, stars: 5, needs: ['diode', 'cap', 'transistor', 'pot'],
    phases: [
      { kind: 'ohm', part: 'led', volts: 3.3, vf: 2.0, lo: 5, hi: 12 },
      { kind: 'ohm', part: 'led', volts: 3.3, vf: 3.0, lo: 5, hi: 12 },
      { kind: 'ohm', part: 'button', volts: 3.3, vf: 0, lo: 0.3, hi: 1 },
    ],
  },
  // the ESP32's gang, one phase each
  diode: { tex: 'gang-diode', hp: 1, tries: 4, stars: 1, phases: [{ kind: 'ohm', part: 'diode', volts: 5, vf: 0.7, lo: 10, hi: 20 }] },
  cap: { tex: 'gang-cap', hp: 1, tries: 4, stars: 1, phases: [{ kind: 'tau', part: 'cap', volts: 5, c: 0.001, lo: 0.5, hi: 1.5 }] },
  transistor: { tex: 'gang-transistor', hp: 1, tries: 4, stars: 1, phases: [{ kind: 'ohm', part: 'base', volts: 5, vf: 0.7, lo: 0.5, hi: 2 }] },
  pot: { tex: 'gang-pot', hp: 1, tries: 4, stars: 1, phases: [{ kind: 'divider', part: 'divider', volts: 9, rb: 1000, lo: 2.5, hi: 3.5 }] },
  // the Volcán Watt's guardian: a heater that only cools down when the power is just right
  heater: {
    tex: 'boss-heater', world: 'volcano', hp: 3, tries: 6, stars: 5,
    phases: [
      { kind: 'power', part: 'heater', volts: 12, lo: 1, hi: 2 },
      { kind: 'power', part: 'heater', volts: 24, lo: 4, hi: 6 },
      { kind: 'power', part: 'heater', volts: 12, lo: 0.1, hi: 0.2 },
    ],
  },
};
export const BOSS_IDS = Object.keys(BOSSES);
/** Bosses of Voltlandia itself; the ones of unlockable worlds don't count for finishing it. */
export const HOME_BOSSES = BOSS_IDS.filter((id) => !BOSSES[id].world);
export const GANG = ['diode', 'cap', 'transistor', 'pot'];

/** The reading of a phase's circuit with this resistor, in the phase's unit. */
export function bossValue(ph, ohms) {
  if (ph.kind === 'tau') return ohms * ph.c;
  if (ph.kind === 'divider') return (ph.volts * ph.rb) / (ohms + ph.rb);
  if (ph.kind === 'power') return (ph.volts * ph.volts) / ohms;
  return ((ph.volts - (ph.vf || 0)) / ohms) * 1000;
}

/** The unit the reading is shown in. */
export const bossUnit = (ph) => ({ tau: 's', divider: 'V', power: 'W' })[ph.kind] || 'mA';

/** True when more resistance makes the reading bigger (only the RC time does). */
export const growsWithR = (ph) => ph.kind === 'tau';

/** Judge one connection: 'hit' inside the range, 'low' or 'high' outside, and which way to turn the resistor. */
export function bossJudge(ph, ohms) {
  const value = bossValue(ph, ohms);
  const result = value < ph.lo ? 'low' : value > ph.hi ? 'high' : 'hit';
  const dir = result === 'hit' ? null : (result === 'low') === growsWithR(ph) ? 'up' : 'down';
  return { value, result, dir };
}

/** The range of resistance that wins the phase, from the formula, in ohms. */
export function bossRange(ph) {
  let a, b;
  if (ph.kind === 'tau') { a = ph.lo / ph.c; b = ph.hi / ph.c; }
  else if (ph.kind === 'power') { a = (ph.volts * ph.volts) / ph.hi; b = (ph.volts * ph.volts) / ph.lo; }
  else if (ph.kind === 'divider') { a = (ph.volts * ph.rb) / ph.hi - ph.rb; b = (ph.volts * ph.rb) / ph.lo - ph.rb; }
  else { const spare = ph.volts - (ph.vf || 0); a = (spare / ph.hi) * 1000; b = (spare / ph.lo) * 1000; }
  return [Math.round(a), Math.round(b)];
}

/** E12 resistors that win the phase. */
export function bossGood(ph) {
  return RESISTORS.filter((r) => bossJudge(ph, r).result === 'hit');
}

/** Is the fight open? The ESP32 waits until its gang is beaten. */
export function bossOpen(id, beaten = []) {
  return (BOSSES[id].needs || []).every((n) => beaten.includes(n));
}

/** Where the resistor starts in a phase: far from the answer, so the player has to think. */
export function bossStartIndex(ph) {
  const good = bossGood(ph);
  const mid = RESISTORS.indexOf(good[Math.floor(good.length / 2)]);
  return mid < RESISTORS.length / 2 ? Math.min(RESISTORS.length - 1, mid + 9) : Math.max(0, mid - 9);
}
