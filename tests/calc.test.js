import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, formatNum } from '../src/calc.js';

test('the calculator works out the battle recipe', () => {
  assert.equal(evaluate('(9 − 2) ÷ 0.015').toFixed(3), '466.667');
  assert.equal(evaluate('(5-2)/0,015'), 200);
  assert.equal(evaluate('2 + 3 × 4'), 14);
  assert.equal(evaluate('−3 + 5'), 2);
  assert.equal(evaluate('470 × 0.1'), 47);
});

test('the calculator says no to sums it cannot do', () => {
  assert.equal(evaluate(''), null);
  assert.equal(evaluate('5 ÷ 0'), null);
  assert.equal(evaluate('(2 + 3'), null);
  assert.equal(evaluate('2 ++'), null);
  assert.equal(evaluate('1.2.3'), null);
  assert.equal(evaluate('abc'), null);
});

test('results read cleanly in each language', () => {
  assert.equal(formatNum(466.6666666, 'es'), '466,666667');
  assert.equal(formatNum(0.015, 'en'), '0.015');
  assert.equal(formatNum(200, 'es'), '200');
});
