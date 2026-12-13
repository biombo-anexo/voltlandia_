// Volta's workshop in the lab: a bench with an ESP32, a parts rack and an oscilloscope.
// Pure rules here (no Phaser), so they can be tested.
import { LUMI_COLORS } from './logic.js';

/** The three tools of the workshop and the map tile each one sits on. */
export const TOOLS = { R: 'rack', B: 'bench', Q: 'scope' };
export const TOOL_IDS = ['rack', 'bench', 'scope'];

/** Where the bench gets its voltage. Only the GPIO pin is driven by the ESP32's program. */
export const SOURCES = {
  gpio: { volts: 3.3, gpio: true },
  v5: { volts: 5 },
  bat9: { volts: 9 },
};
export const SOURCE_IDS = ['gpio', 'v5', 'bat9'];

/** An ESP32 pin should give at most about 20 mA; past 40 mA it can be damaged. */
export const PIN_SAFE_MA = 20;
export const PIN_MAX_MA = 40;
/** An LED is happy from 5 to 20 mA, glows too hard up to 30 mA and burns above that. */
export const LED_GOOD = [5, 20];
export const LED_BURN_MA = 30;

export const BENCH_RESISTORS = [10, 22, 47, 68, 100, 150, 220, 330, 470, 680, 1000, 2200, 4700, 10000];
export const BENCH_COLORS = ['red', 'yellow', 'green', 'blue', 'white', 'violet'];
export const PROGRAMS = ['on', 'blink', 'button', 'pot'];

/** Pins the sketches use: the LED on GPIO 2, the button on GPIO 4, the potentiometer on GPIO 34. */
export const PINS = { led: 2, button: 4, pot: 34 };

/** LED + resistor from a source, with what a multimeter would read. */
export function benchCircuit({ source, color, ohms }) {
  const src = SOURCES[source];
  const vf = LUMI_COLORS[color].vf;
  const base = { volts: src.volts, vf, ohms, gpio: !!src.gpio };
  if (src.volts <= vf) return { ...base, state: 'tooLow', mA: 0, vR: 0, vLed: src.volts, mW: 0, pin: 'ok' };
  const mA = ((src.volts - vf) / ohms) * 1000;
  const vR = (mA / 1000) * ohms;
  let state = 'faint';
  if (mA > LED_BURN_MA) state = 'burnt';
  else if (mA > LED_GOOD[1]) state = 'bright';
  else if (mA >= LED_GOOD[0]) state = 'good';
  else if (mA >= 1) state = 'dim';
  let pin = 'ok';
  if (src.gpio && mA > PIN_MAX_MA) pin = 'damage';
  else if (src.gpio && mA > PIN_SAFE_MA) pin = 'hot';
  return { ...base, state, mA, vR, vLed: vf, mW: vR * mA, pin };
}

/** What analogRead gives on the ESP32 (12 bits) for a knob turned from 0 to 1. */
export const adcRead = (frac) => Math.round(Math.min(1, Math.max(0, frac)) * 4095);
/** The 8-bit PWM duty the pot sketch writes: analogRead ÷ 16. */
export const dutyFromAdc = (adc) => Math.floor(adc / 16);

/**
 * How much the program drives the LED pin right now, from 0 to 1.
 * t: milliseconds since the program started; pressed: the button; pot: knob from 0 to 1.
 */
export function pinLevel(program, { t = 0, pressed = false, pot = 0.5 } = {}) {
  if (program === 'on') return 1;
  if (program === 'blink') return Math.floor(t / 500) % 2 === 0 ? 1 : 0;
  if (program === 'button') return pressed ? 1 : 0;
  if (program === 'pot') return dutyFromAdc(adcRead(pot)) / 255;
  return 0;
}

/** The Arduino sketch for each program, as the ESP32 would run it. */
export function sketch(program) {
  const { led, button, pot } = PINS;
  if (program === 'blink') return [
    'void setup() {', `  pinMode(${led}, OUTPUT);`, '}', 'void loop() {',
    `  digitalWrite(${led}, HIGH);`, '  delay(500);', `  digitalWrite(${led}, LOW);`, '  delay(500);', '}',
  ];
  if (program === 'button') return [
    'void setup() {', `  pinMode(${led}, OUTPUT);`, `  pinMode(${button}, INPUT_PULLUP);`, '}', 'void loop() {',
    `  bool pressed = digitalRead(${button}) == LOW;`, `  digitalWrite(${led}, pressed ? HIGH : LOW);`, '}',
  ];
  if (program === 'pot') return [
    'void setup() {', `  ledcAttach(${led}, 5000, 8);`, '}', 'void loop() {',
    `  int raw = analogRead(${pot});   // 0..4095`, `  ledcWrite(${led}, raw / 16);  // 0..255`, '}',
  ];
  return ['void setup() {', `  pinMode(${led}, OUTPUT);`, '}', 'void loop() {', `  digitalWrite(${led}, HIGH);`, '}'];
}

// ---------- the oscilloscope ----------
export const SCOPE_RESISTORS = [1000, 2200, 4700, 10000, 22000, 47000, 100000];
export const SCOPE_CAPS = [1, 10, 47, 100, 220, 470, 1000]; // microfarads
export const SCOPE_WINDOW = 5; // default seconds shown on screen
const SCOPE_WINDOWS = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20];
export const SCOPE_MAX_WINDOW = SCOPE_WINDOWS[SCOPE_WINDOWS.length - 1];

/** The time window the scope shows: the smallest round span that fits 5τ (almost full), capped. */
export const scopeWindow = (tau) => SCOPE_WINDOWS.find((w) => w >= 5 * tau) ?? SCOPE_MAX_WINDOW;

/** Time constant in seconds: τ = R × C. */
export const tauOf = (ohms, microfarads) => ohms * microfarads * 1e-6;

/** Voltage on a charging capacitor at time t: V × (1 − e^(−t/τ)). */
export const rcVolts = (volts, tau, t) => volts * (1 - Math.exp(-t / tau));

/** Points of the charging curve from 0 to `window` seconds. */
export function rcCurve(volts, ohms, microfarads, n = 60, window = SCOPE_WINDOW) {
  const tau = tauOf(ohms, microfarads);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = (i / n) * window;
    return { t, v: rcVolts(volts, tau, t) };
  });
}

/** Points of a PWM square wave: `periods` cycles, high for `duty` (0 to 1) of each. */
export function pwmWave(volts, duty, periods = 4) {
  const pts = [];
  for (let p = 0; p < periods; p++) {
    const hi = duty > 0 ? volts : 0, lo = duty < 1 ? 0 : volts;
    pts.push({ t: p, v: hi }, { t: p + duty, v: hi }, { t: p + duty, v: lo }, { t: p + 1, v: lo });
  }
  return pts;
}
/** The average voltage a PWM pin gives, which is what sets the LED's brightness. */
export const pwmAverage = (volts, duty) => volts * duty;

// ---------- the workshop challenges ----------
export const CHALLENGES = ['safeLed', 'blink', 'button', 'pot', 'tau1', 'pwmHalf'];
export const CHALLENGE_STARS = 1;

/**
 * Whether a challenge is met by what the player just did on a tool.
 * st: { tool, source, program, circuit, ran, pressed, potMoved, tau, duty }
 */
export function challengeMet(id, st) {
  const fromPin = st.tool === 'bench' && st.source === 'gpio' && st.circuit && st.circuit.state === 'good';
  switch (id) {
    case 'safeLed': return fromPin && st.program === 'on' && !!st.ran;
    case 'blink': return fromPin && st.program === 'blink' && !!st.ran;
    case 'button': return fromPin && st.program === 'button' && !!st.pressed;
    case 'pot': return fromPin && st.program === 'pot' && !!st.potMoved;
    case 'tau1': return st.tool === 'scope' && typeof st.tau === 'number' && Math.abs(st.tau - 1) <= 0.1;
    case 'pwmHalf': return st.tool === 'scope' && st.duty === 0.5;
    default: return false;
  }
}

/** The workshop record in a save, made if missing. */
export function workshopOf(save) {
  if (!save.workshop || typeof save.workshop !== 'object') save.workshop = {};
  const w = save.workshop;
  if (!Array.isArray(w.done)) w.done = [];
  if (!w.guided || typeof w.guided !== 'object') w.guided = {};
  return w;
}

/** The first challenge not done yet, or null. */
export const nextChallenge = (save) => CHALLENGES.find((c) => !workshopOf(save).done.includes(c)) || null;

/** Mark the challenges `st` meets as done and pay their stars. Returns the ids just finished. */
export function claimChallenges(save, st) {
  const w = workshopOf(save);
  const won = CHALLENGES.filter((c) => !w.done.includes(c) && challengeMet(c, st));
  if (won.length) {
    w.done.push(...won);
    save.stats.stars = (save.stats.stars || 0) + won.length * CHALLENGE_STARS;
  }
  return won;
}
