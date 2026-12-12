import { test } from 'node:test';
import assert from 'node:assert/strict';
import { padDirection, PAD } from '../src/dpad.js';

const at = (dx, dy) => [{ x: PAD.x + dx, y: PAD.y + dy }];

test('a finger on each arrow walks that way', () => {
  assert.equal(padDirection(at(0, -60)), 'up');
  assert.equal(padDirection(at(0, 60)), 'down');
  assert.equal(padDirection(at(-60, 0)), 'left');
  assert.equal(padDirection(at(60, 0)), 'right');
});

test('a finger slightly off the arrow still counts, by the closer axis', () => {
  assert.equal(padDirection(at(-70, 25)), 'left');
  assert.equal(padDirection(at(20, -85)), 'up');
});

test('the dead centre and far away do nothing', () => {
  assert.equal(padDirection(at(0, 0)), null);
  assert.equal(padDirection(at(300, 0)), null);
  assert.equal(padDirection([]), null);
});

test('no finger down means no direction, so nothing can stay stuck', () => {
  assert.equal(padDirection([]), null);
});

test('a second finger elsewhere (the A button) does not hide the pad finger', () => {
  assert.equal(padDirection([{ x: 880, y: 450 }, { x: PAD.x - 60, y: PAD.y }]), 'left');
});
