import { test } from 'node:test';
import assert from 'node:assert/strict';
import { noteFreq, parseVoice, SONGS } from '../src/music.js';

test('note names become the right frequencies', () => {
  assert.equal(noteFreq('A4'), 440);
  assert.ok(Math.abs(noteFreq('C4') - 261.63) < 0.01);
  assert.ok(Math.abs(noteFreq('G#5') - 830.61) < 0.01);
  assert.ok(Math.abs(noteFreq('Bb3') - 233.08) < 0.01);
});

test('holds extend the previous note and rests are silent', () => {
  const ev = parseVoice('C4 - - . E4 . G4 -');
  assert.deepEqual(ev.map((e) => [e.step, e.len, e.note]), [[0, 3, 'C4'], [4, 1, 'E4'], [6, 2, 'G4']]);
  assert.equal(ev.steps, 8);
});

test('every song loops cleanly: all voices have the same length in whole bars', () => {
  for (const [name, song] of Object.entries(SONGS)) {
    const lens = Object.values(song.voices).map((v) => parseVoice(v.notes).steps);
    assert.ok(lens.every((l) => l === lens[0]), `${name}: ${lens}`);
    assert.equal(lens[0] % song.stepsPerBar, 0, name);
  }
});
