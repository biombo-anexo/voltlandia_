export const LED_VF = { red: 2, yellow: 2.1, green: 2.2, blue: 3, white: 3.2, violet: 3.4 };
export function solveCircuit({ volts = 0, vf = 0, ohms = 1, leds = 1, closed = true }) {
  if (!closed) return { amps: 0, state: 'OPEN', power: 0 };
  const available = volts - vf * leds;
  if (available <= 0) return { amps: 0, state: 'REVERSED', power: 0 };
  const amps = available / Math.max(ohms, 0.01);
  return { amps, power: amps * amps * ohms, state: amps > 0.03 ? 'BURNT' : amps < 0.01 ? 'DIM' : 'OK' };
}
const E12_VALUES = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];

export function nearestE12(value) {
  if (!(value > 0)) return 0;
  const target = Math.min(value, 10000);
  // E12 values are 10–82 multiplied by a decade: 467 -> 47 × 10.
  const decade = 10 ** Math.max(0, Math.floor(Math.log10(target)) - 1);
  return (E12_VALUES.find(base => base * decade >= target) || 10) * decade;
}
