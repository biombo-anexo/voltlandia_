import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solve, ledCircuit, divider, colorBands, formatOhms } from '../src/solver.js';

const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

test('Ohm law: 9 V across 1 kΩ gives 9 mA', () => {
  const r = solve([
    { type: 'V', a: 1, b: 0, volts: 9 },
    { type: 'R', a: 1, b: 0, ohms: 1000 },
  ]);
  near(r.parts[1].amps, 0.009);
  near(r.parts[0].amps, 0.009); // out of the + terminal
});

test('series resistors add', () => {
  const r = solve([
    { type: 'V', a: 1, b: 0, volts: 10 },
    { type: 'R', a: 1, b: 2, ohms: 1000 },
    { type: 'R', a: 2, b: 0, ohms: 4000 },
  ]);
  near(r.parts[1].amps, 0.002);
  near(r.nodeVolts[2], 8);
});

test('parallel resistors: two 2 kΩ act like 1 kΩ', () => {
  const r = solve([
    { type: 'V', a: 1, b: 0, volts: 5 },
    { type: 'R', a: 1, b: 0, ohms: 2000 },
    { type: 'R', a: 1, b: 0, ohms: 2000 },
  ]);
  near(r.parts[0].amps, 0.005);
});

test('divider', () => {
  const d = divider({ volts: 12, r1: 1000, r2: 2000 });
  near(d.vout, 8);
});

test('LED with 330 Ω on 5 V, Vf 2 V: about 9.1 mA, on, not burnt', () => {
  const c = ledCircuit({ volts: 5, ohms: 330, vf: 2 });
  near(c.amps, 3 / 330, 1e-6); // ideal LED: (V - Vf) / R, as taught in class
  assert.equal(c.ledOn, true);
  assert.equal(c.burnt, false);
});

test('LED with 47 Ω on 9 V burns', () => {
  const c = ledCircuit({ volts: 9, ohms: 47, vf: 2 });
  assert.ok(c.amps > 0.03);
  assert.equal(c.burnt, true);
});

test('LED below its forward voltage stays off', () => {
  const c = ledCircuit({ volts: 1.5, ohms: 100, vf: 2 });
  assert.equal(c.ledOn, false);
  near(c.amps, 0);
});

test('reversed LED stays off', () => {
  const r = solve([
    { type: 'V', a: 1, b: 0, volts: 5 },
    { type: 'R', a: 1, b: 2, ohms: 330 },
    { type: 'LED', a: 0, b: 2, vf: 2 },
  ]);
  assert.equal(r.parts[2].on, false);
  near(r.parts[2].amps, 0, 1e-6);
});

test('color bands', () => {
  assert.deepEqual(colorBands(330), ['orange', 'orange', 'brown', 'gold']);
  assert.deepEqual(colorBands(4700), ['yellow', 'violet', 'red', 'gold']);
  assert.deepEqual(colorBands(10), ['brown', 'black', 'black', 'gold']);
  assert.deepEqual(colorBands(100), ['brown', 'black', 'brown', 'gold']);
});

test('formatOhms', () => {
  assert.equal(formatOhms(330), '330 Ω');
  assert.equal(formatOhms(4700), '4.7 kΩ');
});
