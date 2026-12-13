// The Volcán Watt: a world that loads later, from its own file.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GRID, W, H, SOLID, ENCOUNTER, EXIT, ARRIVE, HEATER, GUIDE, SIGN } from '../src/volcano/data.js';
import { BOSSES, HOME_BOSSES, bossGood, bossValue, bossRange } from '../src/bosses.js';
import { ZONE_SPAWNS, makeEncounter, goodResistors, judge, worldsOpen, speciesIn, SPECIES } from '../src/logic.js';
import { logEntries } from '../src/extras.js';
import { WORLDS_OY, inLaterWorld, PORTAL, PORTAL_ARRIVE } from '../src/worlds.js';
import { LAB_OY, LAB_H, charAt } from '../src/data/map.js';
import { SOLID as TOWN_SOLID } from '../src/sprites.js';
import { installVolcano } from './helpers/volcano.js';
import { t, setLang } from '../src/i18n.js';

const at = (x, y) => (GRID[y] || '')[x];
const walk = (x, y) => at(x, y) !== undefined && !SOLID.includes(at(x, y));

test('the volcano map is a rectangle with one way back to the portal', () => {
  assert.ok(GRID.every((row) => row.length === W));
  assert.equal(GRID.length, H);
  assert.equal(GRID.join('').split(EXIT).length - 1, 1);
  assert.ok(walk(ARRIVE.x, ARRIVE.y));
  assert.equal(at(ARRIVE.x, ARRIVE.y + 1), EXIT);
  assert.equal(at(SIGN.x, SIGN.y), 's');
});

test('from the portal you can reach the heater, the guide and the hot ash', () => {
  const seen = new Set([`${ARRIVE.x},${ARRIVE.y}`]);
  const queue = [ARRIVE];
  while (queue.length) {
    const { x, y } = queue.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
      if (seen.has(k) || !walk(nx, ny)) continue;
      // people block the way, like in town
      if ((nx === HEATER.x && ny === HEATER.y) || (nx === GUIDE.x && ny === GUIDE.y)) continue;
      seen.add(k); queue.push({ x: nx, y: ny });
    }
  }
  const besides = (p) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${p.x + dx},${p.y + dy}`));
  assert.ok(walk(HEATER.x, HEATER.y) && besides(HEATER), 'heater reachable');
  assert.ok(walk(GUIDE.x, GUIDE.y) && besides(GUIDE), 'guide reachable');
  assert.ok(besides(SIGN), 'sign readable');
  const ash = [...seen].filter((k) => { const [x, y] = k.split(',').map(Number); return ENCOUNTER.includes(at(x, y)); });
  assert.ok(ash.length > 20, 'plenty of hot ash to find Magmis');
});

test('the volcano sits below the lab, out of the town, and the portal stands on open ground', () => {
  assert.ok(WORLDS_OY >= LAB_OY + LAB_H);
  assert.ok(inLaterWorld(WORLDS_OY) && !inLaterWorld(LAB_OY));
  assert.ok(!TOWN_SOLID.has(charAt(PORTAL.x, PORTAL.y)));
  assert.ok(!TOWN_SOLID.has(charAt(PORTAL_ARRIVE.x, PORTAL_ARRIVE.y)));
});

test('every phase of the heater can be won with a real resistor', () => {
  const h = BOSSES.heater;
  assert.equal(h.world, 'volcano');
  assert.ok(!HOME_BOSSES.includes('heater'));
  for (const ph of h.phases) {
    const good = bossGood(ph);
    assert.ok(good.length > 0, `${ph.volts} V, ${ph.lo}-${ph.hi} W`);
    for (const r of good) { const p = bossValue(ph, r); assert.ok(p >= ph.lo && p <= ph.hi); }
    const [rLo, rHi] = bossRange(ph);
    assert.ok(rLo <= rHi);
  }
  // P = V² ÷ R: 12 V on 100 Ω is 1.44 W
  assert.ok(Math.abs(bossValue(h.phases[0], 100) - 1.44) < 0.01);
});

test('every Chispa of the volcano can be caught without burning it', () => {
  for (const [species, color] of ZONE_SPAWNS.volcano.kinds) {
    const enc = makeEncounter(() => 0, 'volcano');
    const spawn = { ...enc, species, color, leds: SPECIES[species].leds };
    const good = goodResistors({ ...spawn, vf: spawn.vf });
    assert.ok(good.length > 0, `${species} ${color}`);
    assert.equal(judge(spawn, good[0]).outcome, 'capture');
  }
  assert.equal(SPECIES.magmi.leds, 3);
});

test('the volcano and its Magmis stay hidden until the party', () => {
  assert.deepEqual(worldsOpen({}), ['home']);
  assert.deepEqual(worldsOpen({ celebrated: true }), ['home', 'volcano']);
  assert.deepEqual(speciesIn('volcano'), ['magmi']);
  const save = { team: [], caught: [] };
  assert.ok(!logEntries(save).some((e) => e.id === 'magmi'));
  assert.ok(logEntries({ ...save, celebrated: true }).some((e) => e.id === 'magmi'));
});

test('the volcano file brings its people, its boss and its words in both languages', () => {
  const def = installVolcano();
  assert.equal(def.id, 'volcano');
  assert.equal(def.oy, WORLDS_OY);
  assert.deepEqual(def.arrive, { x: ARRIVE.x, y: ARRIVE.y + WORLDS_OY });
  assert.ok(def.npcs.some((n) => n.boss === 'heater' && n.y === HEATER.y + WORLDS_OY));
  for (const lang of ['es', 'en']) {
    setLang(lang);
    assert.ok(t('bossNames').heater);
    assert.equal(t('bossIntro').heater.length, 2);
    for (let i = 0; i < 3; i++) assert.ok(t('bossGoal', 'heater', i));
    assert.ok(t('bossGoal', 'supercap', 0), 'old bosses keep their words');
    assert.ok(t('logFacts').magmi && t('logFacts').lumi);
    assert.ok(t('signText', 'volcano').length >= 3);
    assert.ok(t('signText', 'town').length >= 2);
    assert.equal(t('npc').brasa.length, 3);
    assert.ok(t('npcNews', 'pescador', 'supercap'), 'old news still told');
    assert.ok(t('npcNews', 'brasa', 'heater'));
    assert.equal(t('npcNews', 'brasa', 'nothing'), null);
  }
  setLang('es');
  // installing twice changes nothing
  assert.equal(installVolcano().id, 'volcano');
});
