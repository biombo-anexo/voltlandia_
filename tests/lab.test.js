import { test } from 'node:test';
import assert from 'node:assert/strict';
import { labReading, labNudge } from '../src/lab.js';
import { ZONE_SPAWNS, LUMI_COLORS, SPECIES, RESISTORS, judge } from '../src/logic.js';

// every Spark the map can spawn, with every battery of its zone
const all = [];
for (const [zone, s] of Object.entries(ZONE_SPAWNS))
  for (const [species, color] of s.kinds)
    for (const volts of s.volts)
      all.push({ species, color, volts, vf: LUMI_COLORS[color].vf, leds: SPECIES[species].leds, zone });

test('the lab picks a resistor the player can choose for every Spark', () => {
  for (const enc of all) {
    const r = labReading(enc);
    assert.ok(r.enoughVoltage, JSON.stringify(enc));
    assert.ok(RESISTORS.includes(r.ohms), `${r.ohms} for ${JSON.stringify(enc)}`);
    assert.equal(RESISTORS[r.index], r.ohms);
  }
});

test('the lab resistor always captures, and its current matches the game', () => {
  for (const enc of all) {
    const r = labReading(enc);
    const j = judge(enc, r.ohms);
    assert.equal(j.outcome, 'capture', `${r.ohms} Ω for ${JSON.stringify(enc)}`);
    assert.ok(Math.abs(j.amps * 1000 - r.mA) < 0.05, `${r.mA} vs ${j.amps * 1000}`);
  }
});

test('first Spark: 9 V red LED gives 467 Ω ideal, 470 Ω part, 14.9 mA', () => {
  const r = labReading({ volts: 9, vf: 2, leds: 1 });
  assert.equal(Math.round(r.ideal), 467);
  assert.equal(r.ohms, 470);
  assert.equal(r.mA.toFixed(1), '14.9');
});

test('Profe Volta sends the player to the lab only on the last try', () => {
  assert.equal(labNudge(1), true);
  assert.equal(labNudge(2), false);
  assert.equal(labNudge(4), false);
});
