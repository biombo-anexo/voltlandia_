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
  assert.deepEqual(TUTORIAL_ENCOUNTER, { species: 'lumi', color: 'red', volts: 9, vf: 2.0, leds: 1, zone: 'town' });
  assert.equal(judge(TUTORIAL_ENCOUNTER, 1000).outcome, 'dim');
  assert.equal(bestResistor(TUTORIAL_ENCOUNTER), 470);
});

test('tutorial runs only before the first Lumi and only once', () => {
  assert.equal(needsTutorial({ team: [] }), true);
  assert.equal(needsTutorial({ team: [], tutorialDone: true }), false);
  assert.equal(needsTutorial({ team: [{ species: 'lumi' }] }), false);
});

import { SPECIES, SPECIES_IDS, ZONE_SPAWNS, vfTotal, texOf, speciesCounts, LUMI_COLORS as COLORS6, RESISTORS as RS, speciesIn } from '../src/logic.js';
import { ZONE_IDS } from '../src/data/map.js';
const ZONES = ZONE_IDS.filter((z) => z !== 'lab');

test('there are six kinds of Spark and each one lives somewhere', () => {
  assert.equal(speciesIn('home').length, 6);
  const found = new Set();
  for (const zone of ZONES) for (const [sp, color] of ZONE_SPAWNS[zone].kinds) {
    found.add(sp);
    assert.ok(SPECIES[sp].colors.includes(color), `${sp} can be ${color}`);
    assert.ok(COLORS6[color], `${color} is a known colour`);
  }
  assert.deepEqual([...found].sort(), [...speciesIn('home')].sort());
});

test('every wild Spark in every zone can be caught with some resistor', () => {
  for (const zone of ZONES) for (let i = 0; i < 60; i++) {
    let seed = i * 7919 + zone.length;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const enc = makeEncounter(rnd, zone);
    assert.equal(enc.zone, zone);
    assert.ok(RS.some((r) => judge(enc, r).outcome === 'capture'), `${zone} ${enc.species} ${enc.color} ${enc.volts} V`);
    assert.equal(judge(enc, bestResistor(enc)).outcome, 'capture');
  }
});

test('a Gemelux has two LEDs in series, so their voltages add up', () => {
  const enc = { species: 'gemelux', color: 'blue', volts: 12, vf: 3.0, leds: 2 };
  assert.equal(vfTotal(enc), 6);
  assert.equal(bestResistor(enc), 390);
  const h = hintNumbers(enc);
  assert.equal(h.vf, 6);
  assert.equal(h.vfEach, 3);
  assert.equal(h.spare, 6);
  // on 9 V, the resistor for a single blue LED (390 Ω) leaves the pair too dim: you have to count both
  assert.equal(judge({ ...enc, volts: 9 }, 390).outcome, 'dim');
});

test('textures and counts know the species', () => {
  assert.equal(texOf({ color: 'red' }), 'lumi-red');
  assert.equal(texOf({ species: 'zaplet', color: 'white' }, true), 'zaplet-white-glow');
  assert.deepEqual(speciesCounts([{ color: 'red' }, { species: 'gemelux', color: 'blue' }]),
    { lumi: 1, sparkfly: 0, bloomled: 0, gemelux: 1, zaplet: 0, crystalux: 0, magmi: 0 });
});

import { battleGuide } from '../src/logic.js';

test('Profe Volta points the right way after each miss', () => {
  const enc = { species: 'lumi', color: 'red', volts: 9, vf: 2, leds: 1 };
  const low = battleGuide(enc, 100, 1, 3);
  assert.equal(low.dir, 'up');
  assert.equal(low.outcome, 'burnt');
  const high = battleGuide(enc, 1000, 1, 3);
  assert.equal(high.dir, 'down');
  assert.equal(high.outcome, 'dim');
  const off = battleGuide(enc, 10000, 1, 3);
  assert.equal(off.dir, 'down');
  assert.equal(off.far, true);
});

test('Volta says more on each miss, and the formula on the last bolt', () => {
  const enc = { species: 'lumi', color: 'red', volts: 9, vf: 2, leds: 1 };
  assert.equal(battleGuide(enc, 100, 1, 3).level, 1);
  assert.equal(battleGuide(enc, 100, 2, 2).level, 2);
  assert.equal(battleGuide(enc, 100, 3, 1).level, 3);
  assert.equal(battleGuide(enc, 100, 1, 1).level, 3); // last bolt: formula even on the first miss
  const g = battleGuide(enc, 100, 3, 1);
  assert.equal(g.spare, 7);
  assert.equal(g.ideal, 467);
  assert.equal(g.lastTry, true);
});

test('Volta tells near from far', () => {
  const enc = { species: 'lumi', color: 'red', volts: 9, vf: 2, leds: 1 };
  assert.equal(battleGuide(enc, 270, 1, 3).far, false); // hot, one step below 330
  assert.equal(battleGuide(enc, 33, 1, 3).far, true);
});

test('A capture needs no guide', () => {
  const enc = { species: 'lumi', color: 'red', volts: 9, vf: 2, leds: 1 };
  assert.equal(battleGuide(enc, 470, 1, 3), null);
});
