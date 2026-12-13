import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BLAST_START, blastCircuit, blastSolutions, buyHat, wearHat, wallet, logEntries, markSeen, firstOfKind, HOMES } from '../src/extras.js';
import { fresh, upgrade } from '../src/save.js';
import { SPECIES_IDS } from '../src/logic.js';

test('the crystal charge has one answer: two branches of one resistor', () => {
  assert.deepEqual(blastSolutions(), [{ series: 1, branches: 2 }]);
  assert.equal(blastCircuit(1, 2).ma, 300);
});

test('the puzzle starts too weak and too much current blows the fuse', () => {
  assert.equal(blastCircuit(BLAST_START.series, BLAST_START.branches).outcome, 'weak');
  assert.equal(blastCircuit(1, 3).outcome, 'fuse');
  assert.equal(blastCircuit(1, 1).outcome, 'weak');
});

test('hats cost stars from the wallet and can be worn or taken off', () => {
  const s = fresh();
  assert.equal(buyHat(s, 'santa'), 'poor');
  s.stats.stars = 3;
  assert.equal(buyHat(s, 'santa'), 'bought');
  assert.equal(wallet(s), 1);
  assert.equal(s.hat, 'santa');
  assert.equal(buyHat(s, 'santa'), 'owned');
  assert.equal(wallet(s), 1);
  assert.equal(buyHat(s, 'crown'), 'poor');
  assert.equal(wearHat(s, 'crown'), false);
  assert.equal(wearHat(s, null), true);
  assert.equal(s.hat, null);
});

test('old saves get the new fields and keep their caught species as seen', () => {
  const s = upgrade({ ...fresh(), team: [{ species: 'sparkfly', color: 'yellow' }], seenSpecies: undefined, owned: undefined, hat: 'crown' });
  assert.deepEqual(s.seenSpecies, ['sparkfly']);
  assert.deepEqual(s.owned, []);
  assert.equal(s.hat, null);
});

test('the Spark log tells unknown, seen and caught apart', () => {
  const s = fresh();
  s.team.push({ species: 'lumi', color: 'red' });
  markSeen(s, 'lumi');
  assert.equal(markSeen(s, 'zaplet'), true);
  assert.equal(markSeen(s, 'zaplet'), false);
  const byId = Object.fromEntries(logEntries(s).map((e) => [e.id, e]));
  assert.equal(byId.lumi.status, 'caught');
  assert.deepEqual(byId.lumi.caughtColors, ['red']);
  assert.equal(byId.zaplet.status, 'seen');
  assert.equal(byId.crystalux.status, 'unknown');
  assert.equal(firstOfKind(s, 'lumi'), false);
  assert.equal(firstOfKind(s, 'zaplet'), true);
});

test('every species lives somewhere', () => {
  for (const id of SPECIES_IDS) assert.ok(HOMES[id].length > 0, id);
});
