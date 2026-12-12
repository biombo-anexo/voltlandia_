import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeDpad } from '../src/dpad.js';

const fresh = () => ({ up: false, down: false, left: false, right: false, a: false });

test('holding a direction and lifting the finger stops it', () => {
  const touch = fresh(); const pad = makeDpad(touch);
  pad.press(1, 'left'); assert.equal(touch.left, true);
  pad.release(1); assert.equal(touch.left, false);
});

test('a finger lifted while the pad could not hear it still lets go after releaseAll', () => {
  // The encounter starts while ◀ is held, the overlay sleeps, the finger lifts
  // unheard. When the overlay sleeps or wakes, every direction must let go.
  const touch = fresh(); const pad = makeDpad(touch);
  pad.press(1, 'left');
  pad.releaseAll();
  assert.equal(touch.left, false);
});

test('lifting one finger does not stop a direction another finger holds', () => {
  const touch = fresh(); const pad = makeDpad(touch);
  pad.press(1, 'left'); pad.press(2, 'up');
  pad.release(2);
  assert.equal(touch.left, true); assert.equal(touch.up, false);
});

test('sliding one finger to another arrow moves only that way', () => {
  const touch = fresh(); const pad = makeDpad(touch);
  pad.press(1, 'left'); pad.press(1, 'up');
  assert.equal(touch.left, false); assert.equal(touch.up, true);
});

test('releaseAll leaves the A button alone', () => {
  const touch = fresh(); const pad = makeDpad(touch);
  touch.a = true; pad.releaseAll();
  assert.equal(touch.a, true);
});
