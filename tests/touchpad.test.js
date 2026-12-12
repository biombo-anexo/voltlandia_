import test from 'node:test';
import assert from 'node:assert/strict';
import { layoutFor, padDirIn, BAR_MIN } from '../src/touchpad.js';

test('an upright phone puts the game on top and the controls under it', () => {
  const L = layoutFor(390, 844);
  assert.equal(L.mode, 'below');
  assert.equal(L.gameH, Math.round(390 * 540 / 960));
  assert.ok(844 - L.gameH >= BAR_MIN);
});

test('a sideways phone keeps the whole screen for the game', () => {
  assert.equal(layoutFor(844, 390).mode, 'overlay');
  assert.equal(layoutFor(1366, 768).mode, 'overlay');
});

test('the pad reads each arrow from where the finger is inside it', () => {
  const s = 180, c = s / 2;
  assert.equal(padDirIn([{ x: c, y: 10 }], s), 'up');
  assert.equal(padDirIn([{ x: c, y: s - 10 }], s), 'down');
  assert.equal(padDirIn([{ x: 10, y: c }], s), 'left');
  assert.equal(padDirIn([{ x: s - 10, y: c }], s), 'right');
  assert.equal(padDirIn([{ x: c, y: c }], s), null);
  assert.equal(padDirIn([], s), null);
});
