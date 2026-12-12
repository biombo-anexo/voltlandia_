import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VOICES, blipFor, voiceForPortrait } from '../src/voices.js';

test('each character has its own voice', () => {
  const sigs = Object.values(VOICES).map((v) => `${v.wave}:${v.base}`);
  assert.equal(new Set(sigs).size, sigs.length);
  assert.ok(VOICES.volta.base < VOICES.sign.base && VOICES.sign.base < VOICES.lumi.base);
});

test('the same letter always makes the same sound, different letters can differ', () => {
  assert.deepEqual(blipFor('volta', 'a'), blipFor('volta', 'A'));
  const freqs = new Set('abcdefg'.split('').map((c) => blipFor('volta', c).freq));
  assert.ok(freqs.size > 2);
});

test('spaces and punctuation are silent', () => {
  for (const c of [' ', '.', ',', '!', '¡', '?', '¿', '…']) assert.equal(blipFor('volta', c), null);
});

test('pitches stay in a soft range', () => {
  for (const v of Object.keys(VOICES)) for (const c of 'aeiouxyzáéñ0123') {
    const b = blipFor(v, c);
    assert.ok(b.freq > 80 && b.freq < 2000, `${v} ${c} ${b.freq}`);
    assert.ok(b.vol <= 0.08);
  }
});

test('portraits map to voices', () => {
  assert.equal(voiceForPortrait('volta-portrait'), 'volta');
  assert.equal(voiceForPortrait(null), 'sign');
});
