import test from 'node:test';
import assert from 'node:assert/strict';
import { nearestE12, solveCircuit, LED_VF } from './solver.js';
import { ledResistor } from './calculator.js';
import { coach } from './coach.js';

test('nearest E12 keeps the correct decade', () => {
  assert.equal(nearestE12(467), 470);
  assert.equal(nearestE12(9.5), 10);
  assert.equal(nearestE12(1001), 1200);
  assert.equal(nearestE12(10000), 10000);
});

test('use on bench resolves a healthy lit LED', () => {
  const calculation = ledResistor(9, LED_VF.red, 1, 15);
  const ohms = nearestE12(calculation.ideal);
  const solved = solveCircuit({ volts: 9, vf: LED_VF.red, ohms, leds: 1, closed: true });

  assert.equal(ohms, 470);
  assert.equal(solved.state, 'OK');
  assert.ok(solved.amps * 1000 >= 10 && solved.amps * 1000 <= 25);
});

test('coach line reflects the post-bench solve', () => {
  const solved = solveCircuit({ volts: 9, vf: LED_VF.red, ohms: 470, closed: true });
  const line = coach({ ok: solved.state === 'OK', amps: solved.amps });
  assert.equal(line.text, 'Beautiful work! This Spark is glowing safely.');
});


test('coach escalates each mistake kind from question to numbers to formula', () => {
  const base = { burnt: true, volts: 9, vf: 2, leds: 1, amps: 0.015, ohms: 470 };
  const first = coach(base);
  const second = coach({ ...base, hintCounts: { burnt: 2 } });
  const third = coach({ ...base, hintCounts: { burnt: 3 } });
  assert.match(first.text, /What/);
  assert.match(second.text, /9.*2.*0\.015/);
  assert.match(third.text, /^R = \(9 - 2 × 1\) \/ 0\.015 = 470 Ω\.$/);
  assert.doesNotMatch(first.text, /470/);
  assert.doesNotMatch(second.text, /R =/);
});

test('battle coach covers every outcome and keeps lines short', () => {
  const input = { battle: true, volts: 9, vf: 2, leds: 1, ohms: 470, amps: 0.032, triesLeft: 2, attempt: 1 };
  const expected = { burnt: 'warn', hot: 'warn', dim: 'think', off: 'think', capture: 'happy' };
  for (const [outcome, mood] of Object.entries(expected)) {
    const line = coach({ ...input, outcome });
    assert.equal(line.mood, mood);
    assert.ok(line.text.length <= 120);
  }
  assert.deepEqual(coach({ ...input, outcome: 'burnt', triesLeft: 1 }), {
    mood: 'warn', text: 'You have 1 try left, use the calculator'
  });
});

