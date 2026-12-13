import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Phaser reuses a scene object each time it starts, so any "once" flag a scene
// sets to true must go back to false when the scene starts again. Without this,
// the second encounter of a session could never close.
const flags = [
  ['src/scenes/EncounterScene.js', 'exiting', 'init(enc) {'],
  ['src/scenes/BagScene.js', 'closing', 'init('],
  ['src/scenes/LessonScene.js', 'closing', 'init('],
  ['src/scenes/BlastScene.js', 'closing', 'init('],
  ['src/scenes/ShopScene.js', 'closing', 'init('],
  ['src/scenes/LogScene.js', 'closing', 'init('],
  ['src/scenes/NameScene.js', 'done', 'create() {'],
  ['src/scenes/BossScene.js', 'exiting', 'init(data) {'],
  ['src/scenes/WorkbenchScene.js', 'closing', 'init(data) {'],
];

for (const [file, flag, start] of flags) {
  test(`${file} resets ${flag} when it starts`, () => {
    const src = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    const at = src.indexOf(start);
    assert.ok(at >= 0, `${start} not found`);
    const body = src.slice(at, src.indexOf('\n  }\n', at));
    assert.match(body, new RegExp(`this\\.${flag} = false`));
  });
}

test('battles and boss fights forget an old explanation panel when they start', () => {
  for (const [file, start] of [['src/scenes/EncounterScene.js', 'init(enc) {'], ['src/scenes/BossScene.js', 'init(data) {']]) {
    const src = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    const at = src.indexOf(start);
    assert.match(src.slice(at, src.indexOf('\n  }\n', at)), /this\.explainClose = null/);
  }
});

// v6 lost WorldScene.startBoss while the talk code still called it, so every boss fight
// crashed. Every this.method(...) the town calls must be defined in the town.
test('the town defines every method it calls on itself', () => {
  const src = readFileSync(new URL('../src/scenes/WorldScene.js', import.meta.url), 'utf8');
  const called = new Set([...src.matchAll(/this\.([a-zA-Z_]\w*)\(/g)].map((m) => m[1]));
  const phaser = new Set(['add', 'make', 'tweens', 'time', 'scene', 'cameras', 'registry', 'events', 'input', 'textures', 'sys', 'game']);
  for (const name of called) {
    if (phaser.has(name)) continue;
    assert.match(src, new RegExp(`\\n  (get )?${name}\\(`), `WorldScene calls this.${name}() but does not define it`);
  }
});
