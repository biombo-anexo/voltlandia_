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
