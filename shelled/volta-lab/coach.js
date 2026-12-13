const MISTAKES = [
  ['short', 'shortPart', 'warn', 'Short circuit! What limits the current here?', 'Check this circuit: V = {volts} V, Vf = {vf} V, {leds} LED.', 'R = ({volts} - {vf} × {leds}) / {amps} = {ohms} Ω.'],
  ['burnt', 'burntPart', 'warn', 'That LED needs less current. What could limit it?', 'At {volts} V, Vf = {vf} V with {leds} LED, {amps} A is too much: raise R.', 'R = ({volts} - {vf} × {leds}) / {amps} = {ohms} Ω.'],
  ['reversed', 'reversedPart', 'think', 'The LED is reversed. Which way should the arrow point?', 'For this circuit, V = {volts} V and Vf = {vf} V: check LED direction.', 'R = ({volts} - {vf} × {leds}) / {amps} = {ohms} Ω.'],
  ['open', null, 'think', 'The loop is open. Which two terminals still need a wire?', 'This circuit has {volts} V, but no current path: close the loop.', 'R = ({volts} - {vf} × {leds}) / {amps} = {ohms} Ω.'],
  ['hog', null, 'think', 'One LED is hogging the current. What should each branch have?', 'With {leds} LEDs, give each branch its own resistor.', 'R = ({volts} - {vf} × {leds}) / {amps} = {ohms} Ω.'],
  ['hot', 'hotPart', 'warn', 'The resistor is hot. What would more resistance change?', 'This {ohms} Ω resistor is dissipating too much power: raise R.', 'R = ({volts} - {vf} × {leds}) / {amps} = {ohms} Ω.'],
  ['dim', 'dimPart', 'think', 'Almost! What happens if the resistor is a little smaller?', 'At {volts} V, {vf} V across each of {leds} LEDs leaves only {amps} A.', 'R = ({volts} - {vf} × {leds}) / {amps} = {ohms} Ω.']
];

function number(value, fallback = 0) { return Number.isFinite(Number(value)) ? Number(value) : fallback; }
function circuitValues(state) {
  const volts = number(state.volts), vf = number(state.vf), leds = number(state.leds, 1);
  const amps = number(state.amps, 0.015), ohms = number(state.ohms);
  return { volts, vf, leds, amps: amps < 1 ? amps.toFixed(3) : amps, ohms: ohms || 'the resistor' };
}
function fill(template, values) { return template.replace(/\{(\w+)\}/g, (_, key) => values[key]); }
function hintCount(state, kind) {
  const counts = state.hintCounts || state.hints || {};
  return Math.max(1, Math.min(3, number(counts[kind], 1)));
}

export function battleCoach({ battle, volts, vf, leds, ohms, outcome, amps, triesLeft } = {}) {
  const mA = Math.round(number(amps) * 1000);
  if (number(triesLeft) === 1) return { mood: 'warn', text: 'You have 1 try left, use the calculator' };
  const lines = {
    burnt: ['warn', `Too much current, ${mA} mA: go to a bigger resistor`],
    hot: ['warn', `The resistor is hot at ${mA} mA: choose more resistance`],
    dim: ['think', `Almost! ${mA} mA is dim, try a slightly smaller one`],
    off: ['think', 'No glow yet. Check the loop, LED direction, and resistor value'],
    capture: ['happy', 'Excellent! That resistor keeps the Spark glowing safely.']
  };
  const [mood, text] = lines[outcome] || ['think', 'Measure the circuit, then choose a safe resistor'];
  return { mood, text: text.slice(0, 120) };
}

export function coach(state = {}) {
  if (state.battle) return battleCoach(state);
  const match = MISTAKES.find(([kind]) => state[kind]);
  if (match) {
    const [kind, partKey, mood, question, nudge, formula] = match;
    const values = circuitValues(state);
    const level = hintCount(state, kind);
    const text = level === 1 ? question : fill(level === 2 ? nudge : formula, values);
    return { mood, text, highlight: partKey ? state[partKey] || null : null, kind, level };
  }
  if (state.ok) return { mood: 'happy', text: 'Beautiful work! This Spark is glowing safely.', highlight: null };
  return { mood: 'think', text: 'Let’s build a circuit and watch what the current teaches us.', highlight: null };
}
