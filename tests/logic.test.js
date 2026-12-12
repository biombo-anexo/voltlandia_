import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeEncounter, judge, goodResistors, bestResistor, hintNumbers, RESISTORS, LUMI_COLORS } from '../src/logic.js';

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
