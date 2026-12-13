// Volta's Lab inside a battle: the resistor calculator built with Shelled
// (shelled/volta-lab), used on this Spark's battery and LEDs.
import { ledResistor } from '../shelled/volta-lab/calculator.js';
import { nearestE12, solveCircuit } from '../shelled/volta-lab/solver.js';
import { battleCoach } from '../shelled/volta-lab/coach.js';
import { RESISTORS, TARGET_AMPS } from './logic.js';

/** What the lab shows for a Spark: ideal resistor, the E12 part to use, and its current. */
export function labReading(enc) {
  const leds = enc.leds || 1;
  const targetmA = TARGET_AMPS * 1000;
  const { ideal, enoughVoltage } = ledResistor(enc.volts, enc.vf, leds, targetmA);
  if (!enoughVoltage) return { enoughVoltage: false, ideal: 0, ohms: 0, mA: 0, index: -1 };
  const ohms = nearestE12(ideal);
  const solved = solveCircuit({ volts: enc.volts, vf: enc.vf, leds, ohms, closed: true });
  return { enoughVoltage: true, ideal, ohms, mA: solved.amps * 1000, state: solved.state, index: RESISTORS.indexOf(ohms), targetmA };
}

/** True when Profe Volta should point the player to the lab: the last try is left. */
export function labNudge(triesLeft) {
  return battleCoach({ battle: true, triesLeft }).text === 'You have 1 try left, use the calculator';
}
