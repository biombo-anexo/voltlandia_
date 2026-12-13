import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  benchCircuit, scopeWindow, SCOPE_MAX_WINDOW, adcRead, dutyFromAdc, pinLevel, sketch, tauOf, rcVolts, rcCurve, pwmWave, pwmAverage,
  challengeMet, claimChallenges, nextChallenge, workshopOf, CHALLENGES, PROGRAMS, BENCH_RESISTORS, BENCH_COLORS, SOURCE_IDS,
  SCOPE_RESISTORS, SCOPE_CAPS, TOOLS,
} from '../src/workbench.js';

test('a red LED with 68 Ω on a GPIO pin is good and safe for the pin', () => {
  const c = benchCircuit({ source: 'gpio', color: 'red', ohms: 68 });
  assert.equal(c.state, 'good');
  assert.equal(c.pin, 'ok');
  assert.ok(Math.abs(c.mA - (1.3 / 68) * 1000) < 1e-9);
  assert.ok(Math.abs(c.vR + c.vLed - 3.3) < 1e-9, 'Kirchhoff: the drops add up to the source');
});

test('too little resistance on a GPIO pin heats it, and even more damages it', () => {
  assert.equal(benchCircuit({ source: 'gpio', color: 'red', ohms: 47 }).pin, 'hot');
  const c = benchCircuit({ source: 'gpio', color: 'red', ohms: 22 });
  assert.equal(c.pin, 'damage');
  assert.equal(c.state, 'burnt');
});

test('a violet LED cannot light from 3.3 V', () => {
  const c = benchCircuit({ source: 'gpio', color: 'violet', ohms: 10 });
  assert.equal(c.state, 'tooLow');
  assert.equal(c.mA, 0);
});

test('the 9 V battery never warns about the ESP32 pin', () => {
  const c = benchCircuit({ source: 'bat9', color: 'red', ohms: 10 });
  assert.equal(c.state, 'burnt');
  assert.equal(c.pin, 'ok');
});

test('every LED colour has a safe resistor from the GPIO pin, except the ones that need more than 3.3 V', () => {
  for (const color of BENCH_COLORS) {
    const ok = BENCH_RESISTORS.some((ohms) => benchCircuit({ source: 'gpio', color, ohms }).state === 'good');
    const lit = benchCircuit({ source: 'gpio', color, ohms: 1000 }).state !== 'tooLow';
    assert.equal(ok, lit, color);
  }
  for (const s of SOURCE_IDS) assert.ok(BENCH_RESISTORS.some((ohms) => benchCircuit({ source: s, color: 'green', ohms }).state === 'good'), s);
});

test('the ADC reads 12 bits and the pot sketch divides by 16 for 8-bit PWM', () => {
  assert.equal(adcRead(0), 0);
  assert.equal(adcRead(1), 4095);
  assert.equal(adcRead(2), 4095);
  assert.equal(dutyFromAdc(4095), 255);
  assert.equal(dutyFromAdc(adcRead(0.5)), 128);
});

test('the programs drive the pin as their sketches say', () => {
  assert.equal(pinLevel('on'), 1);
  assert.equal(pinLevel('blink', { t: 100 }), 1);
  assert.equal(pinLevel('blink', { t: 600 }), 0);
  assert.equal(pinLevel('button', { pressed: false }), 0);
  assert.equal(pinLevel('button', { pressed: true }), 1);
  assert.equal(pinLevel('pot', { pot: 1 }), 1);
  assert.equal(pinLevel('pot', { pot: 0 }), 0);
  for (const p of PROGRAMS) {
    const code = sketch(p).join('\n');
    assert.match(code, /void setup\(\)/);
    assert.match(code, /void loop\(\)/);
  }
  assert.match(sketch('button').join('\n'), /INPUT_PULLUP/);
  assert.match(sketch('pot').join('\n'), /analogRead\(34\)/);
});

test('τ = R × C, and the capacitor reaches 63 % at one τ', () => {
  assert.ok(Math.abs(tauOf(10000, 100) - 1) < 1e-12);
  assert.ok(Math.abs(rcVolts(5, 1, 1) / 5 - (1 - Math.exp(-1))) < 1e-12);
  const pts = rcCurve(5, 10000, 100, 50);
  assert.equal(pts.length, 51);
  assert.equal(pts[0].v, 0);
  assert.ok(pts[50].v > 4.9 && pts[50].v < 5);
  assert.ok(SCOPE_RESISTORS.some((r) => SCOPE_CAPS.some((c) => Math.abs(tauOf(r, c) - 1) <= 0.1)), 'τ = 1 s can be built');
});

test('PWM: the wave is high for the duty cycle and its average sets the brightness', () => {
  const w = pwmWave(3.3, 0.25, 2);
  assert.equal(w.length, 8);
  assert.deepEqual(w.slice(0, 4).map((p) => p.t), [0, 0.25, 0.25, 1]);
  assert.ok(Math.abs(pwmAverage(3.3, 0.5) - 1.65) < 1e-12);
});

test('challenges are met only by what they ask', () => {
  const good = benchCircuit({ source: 'gpio', color: 'red', ohms: 100 });
  const bench = { tool: 'bench', source: 'gpio', circuit: good };
  assert.ok(challengeMet('safeLed', { ...bench, program: 'on', ran: true }));
  assert.ok(!challengeMet('safeLed', { ...bench, program: 'on', ran: false }));
  assert.ok(!challengeMet('safeLed', { ...bench, source: 'v5', program: 'on', ran: true }));
  assert.ok(challengeMet('blink', { ...bench, program: 'blink', ran: true }));
  assert.ok(challengeMet('button', { ...bench, program: 'button', pressed: true }));
  assert.ok(challengeMet('pot', { ...bench, program: 'pot', potMoved: true }));
  const hot = benchCircuit({ source: 'gpio', color: 'red', ohms: 47 });
  assert.ok(!challengeMet('safeLed', { ...bench, circuit: hot, program: 'on', ran: true }));
  assert.ok(challengeMet('tau1', { tool: 'scope', tau: tauOf(2200, 470) }));
  assert.ok(!challengeMet('tau1', { tool: 'scope', tau: tauOf(1000, 470) }));
  assert.ok(challengeMet('pwmHalf', { tool: 'scope', duty: 0.5 }));
});

test('claiming a challenge pays its star once and moves to the next one', () => {
  const save = { stats: { stars: 2 } };
  assert.equal(nextChallenge(save), CHALLENGES[0]);
  const st = { tool: 'bench', source: 'gpio', program: 'on', ran: true, circuit: benchCircuit({ source: 'gpio', color: 'red', ohms: 100 }) };
  assert.deepEqual(claimChallenges(save, st), ['safeLed']);
  assert.equal(save.stats.stars, 3);
  assert.deepEqual(claimChallenges(save, st), []);
  assert.equal(save.stats.stars, 3);
  assert.equal(nextChallenge(save), 'blink');
  assert.deepEqual(workshopOf({}).done, []);
});

test('each workshop tool sits on its own lab tile', () => {
  assert.deepEqual(Object.values(TOOLS).sort(), ['bench', 'rack', 'scope']);
});

test('the scope zooms its time window to fit about 5τ', () => {
  assert.equal(scopeWindow(tauOf(1000, 1)), 0.005);
  assert.equal(scopeWindow(tauOf(1000, 100)), 0.5);
  assert.equal(scopeWindow(tauOf(10000, 100)), 5);
  assert.equal(scopeWindow(tauOf(100000, 1000)), SCOPE_MAX_WINDOW);
  for (const r of [1000, 4700, 22000]) for (const c of [1, 47, 220]) {
    const tau = tauOf(r, c);
    assert.ok(scopeWindow(tau) >= Math.min(5 * tau, SCOPE_MAX_WINDOW));
  }
});
