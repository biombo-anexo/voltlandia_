import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BOSSES, BOSS_IDS, GANG, bossValue, bossJudge, bossRange, bossGood, bossOpen, bossStartIndex } from '../src/bosses.js';
import { RESISTORS } from '../src/logic.js';

test('every phase of every boss can be won with at least two E12 resistors', () => {
  for (const id of BOSS_IDS) for (const ph of BOSSES[id].phases) {
    const good = bossGood(ph);
    assert.ok(good.length >= 2, `${id} ${ph.kind} has ${good.length} winning values`);
  }
});

test('the winning resistors sit inside the range the formula gives', () => {
  for (const id of BOSS_IDS) for (const ph of BOSSES[id].phases) {
    const [a, b] = bossRange(ph);
    for (const r of bossGood(ph)) assert.ok(r >= a - 1 && r <= b + 1, `${id}: ${r} outside ${a}..${b}`);
  }
});

test('readings follow the physics', () => {
  assert.equal(bossValue({ kind: 'tau', c: 0.47 }, 47), 47 * 0.47);
  assert.ok(Math.abs(bossValue({ kind: 'ohm', volts: 3.3, vf: 2 }, 130) - 10) < 1e-9);
  assert.ok(Math.abs(bossValue({ kind: 'divider', volts: 9, rb: 1000 }, 2000) - 3) < 1e-9);
});

test('a miss says which way to turn the resistor', () => {
  const led = BOSSES.esp32.phases[0];
  assert.equal(bossJudge(led, 10).dir, 'up'); // too much current: more ohms
  assert.equal(bossJudge(led, 10000).dir, 'down');
  const tau = BOSSES.supercap.phases[1];
  assert.equal(bossJudge(tau, 10).dir, 'up'); // too fast: more ohms
  assert.equal(bossJudge(tau, 10000).dir, 'down');
  assert.equal(bossJudge(tau, 33).result, 'hit');
});

test('the ESP32 waits for its gang', () => {
  assert.equal(bossOpen('esp32', []), false);
  assert.equal(bossOpen('esp32', GANG.slice(0, 3)), false);
  assert.equal(bossOpen('esp32', GANG), true);
  assert.equal(bossOpen('supercap', []), true);
});

test('a phase never starts on a winning resistor', () => {
  for (const id of BOSS_IDS) for (const ph of BOSSES[id].phases) {
    const i = bossStartIndex(ph);
    assert.ok(i >= 0 && i < RESISTORS.length);
    assert.notEqual(bossJudge(ph, RESISTORS[i]).result, 'hit', `${id} starts on a win`);
  }
});
