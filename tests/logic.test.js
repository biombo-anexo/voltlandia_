import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeEncounter, judge, goodResistors, bestResistor, hintNumbers, RESISTORS, LUMI_COLORS } from '../src/logic.js';
import { ledCircuit } from '../src/solver.js';

test('every possible encounter can be captured', () => {
  for (const color of Object.keys(LUMI_COLORS)) {
    for (const volts of [5, 9, 12]) {
      const enc = { species: 'lumi', color, volts, vf: LUMI_COLORS[color].vf };
      assert.ok(goodResistors(enc).length >= 2, `${color} ${volts} V`);
      assert.equal(judge(enc, bestResistor(enc)).outcome, 'capture');
    }
  }
});

test('outcomes cover the range', () => {
  const enc = { color: 'red', volts: 9, vf: 2 };
  assert.equal(judge(enc, 10).outcome, 'burnt');
  assert.equal(judge(enc, 470).outcome, 'capture');
  assert.equal(judge(enc, 10000).outcome, 'off');
  assert.equal(judge(enc, 1000).outcome, 'dim');
});

test('hint numbers use the player circuit', () => {
  const h = hintNumbers({ color: 'red', volts: 9, vf: 2 });
  assert.equal(h.spare, 7);
  assert.equal(h.ideal, 467);
  assert.equal(h.best, 470);
});

test('encounters are random but valid', () => {
  let seed = 1;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 50; i++) {
    const e = makeEncounter(rand);
    assert.ok([5, 9, 12].includes(e.volts));
    assert.equal(e.vf, LUMI_COLORS[e.color].vf);
  }
  assert.ok(RESISTORS.includes(470) && RESISTORS.includes(10000));
});

test('hint math and the game agree: 9 V red with 470 ohms gives 7/470 A', () => {
  const enc = { volts: 9, vf: 2.0, color: 'red' };
  const r = ledCircuit({ volts: enc.volts, ohms: 470, vf: enc.vf });
  const h = hintNumbers(enc);
  assert.ok(Math.abs(r.amps - h.spare / 470) < 1e-9);
});

import { TUTORIAL_ENCOUNTER, needsTutorial } from '../src/logic.js';

test('tutorial encounter is a red Lumi on 9 V that the default 1 kΩ leaves dim', () => {
  assert.deepEqual(TUTORIAL_ENCOUNTER, { species: 'lumi', color: 'red', volts: 9, vf: 2.0 });
  assert.equal(judge(TUTORIAL_ENCOUNTER, 1000).outcome, 'dim');
  assert.equal(bestResistor(TUTORIAL_ENCOUNTER), 470);
});

test('tutorial runs only before the first Lumi and only once', () => {
  assert.equal(needsTutorial({ team: [] }), true);
  assert.equal(needsTutorial({ team: [], tutorialDone: true }), false);
  assert.equal(needsTutorial({ team: [{ species: 'lumi' }] }), false);
});
