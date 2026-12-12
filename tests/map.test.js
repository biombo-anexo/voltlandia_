import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAP, MAP_W, MAP_H, START_POS, VOLTA_POS, TOWN, ZONE_IDS, zoneAt, SIGNS, migratePos, reveal, isSeen, CHUNKS_X, CHUNKS_Y } from '../src/data/map.js';
import { SOLID, TILE_KEYS } from '../src/sprites.js';

const walkable = (x, y) => x >= 0 && y >= 0 && x < MAP_W && y < MAP_H && !SOLID.has(MAP[y][x]);

function reachable() {
  const seen = new Set([`${START_POS.x},${START_POS.y}`]);
  const q = [[START_POS.x, START_POS.y]];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, k = `${nx},${ny}`;
      if (!seen.has(k) && walkable(nx, ny)) { seen.add(k); q.push([nx, ny]); }
    }
  }
  return seen;
}

test('the map is a full rectangle made of known tiles', () => {
  assert.equal(MAP.length, MAP_H);
  for (const row of MAP) {
    assert.equal(row.length, MAP_W);
    for (const c of row) assert.ok(TILE_KEYS[c], `unknown tile ${c}`);
  }
});

test('the world edge is closed', () => {
  for (let x = 0; x < MAP_W; x++) { assert.ok(SOLID.has(MAP[0][x])); assert.ok(SOLID.has(MAP[MAP_H - 1][x])); }
  for (let y = 0; y < MAP_H; y++) { assert.ok(SOLID.has(MAP[y][0])); assert.ok(SOLID.has(MAP[y][MAP_W - 1])); }
});

test('the player starts on a free tile and Profe Volta stands on one', () => {
  assert.ok(walkable(START_POS.x, START_POS.y));
  assert.ok(walkable(VOLTA_POS.x, VOLTA_POS.y));
  assert.equal(zoneAt(START_POS.x, START_POS.y), 'town');
});

test('every zone has tall grass you can walk to and a sign you can read', () => {
  const reach = reachable();
  for (const zone of ZONE_IDS) {
    let grass = 0;
    for (const k of reach) {
      const [x, y] = k.split(',').map(Number);
      if (MAP[y][x] === ',' && zoneAt(x, y) === zone) grass++;
    }
    assert.ok(grass >= 20, `${zone} has ${grass} reachable tall grass tiles`);
    const signs = Object.entries(SIGNS).filter(([, z]) => z === zone);
    assert.ok(signs.length >= 1, `${zone} has a sign`);
    assert.ok(signs.some(([k]) => {
      const [x, y] = k.split(',').map(Number);
      return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => reach.has(`${x + dx},${y + dy}`));
    }), `${zone} sign can be reached`);
  }
});

test('Pueblo Ohm keeps its houses, lab and doors where they were', () => {
  const at = (x, y) => MAP[TOWN.y + y][TOWN.x + x];
  assert.equal(at(4, 4), 'D');
  assert.equal(at(16, 4), 'P');
  assert.equal(at(26, 16), 'D');
  assert.equal(at(8, 9), 's');
  assert.equal(at(17, 5), '.');
});

test('old saves move into the town in the bigger world', () => {
  assert.deepEqual(migratePos({ x: 16, y: 7 }), START_POS);
});

test('exploring reveals the minimap around the player', () => {
  let seen = reveal('', START_POS.x, START_POS.y);
  assert.equal(seen.length, CHUNKS_X * CHUNKS_Y);
  assert.ok(isSeen(seen, START_POS.x, START_POS.y));
  assert.ok(!isSeen(seen, 2, 2));
  seen = reveal(seen, 2, 2);
  assert.ok(isSeen(seen, 2, 2) && isSeen(seen, START_POS.x, START_POS.y));
});

import { makeEncounter, ZONE_SPAWNS, goodResistors } from '../src/logic.js';
import { upgrade, fresh } from '../src/save.js';

test('every zone gives Lumis that can be caught, with its own batteries', () => {
  let s = 7;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (const zone of ZONE_IDS) {
    for (let i = 0; i < 40; i++) {
      const e = makeEncounter(rand, zone);
      assert.ok(ZONE_SPAWNS[zone].volts.includes(e.volts), `${zone} ${e.volts} V`);
      assert.ok(goodResistors(e).length >= 2);
    }
  }
});

test('an old save keeps its progress and moves into the new world', () => {
  const old = { lang: 'es', name: 'Ana', mission: 'done', team: [{ color: 'red' }], pos: { x: 8, y: 15 }, stats: { stars: 3 } };
  const s = upgrade(old);
  assert.deepEqual(s.pos, { x: 8 + TOWN.x, y: 15 + TOWN.y });
  assert.equal(s.mapV, 2);
  assert.equal(s.name, 'Ana');
  assert.equal(s.stats.stars, 3);
  assert.deepEqual(s.zones, []);
  // a new save is left where it is
  assert.deepEqual(upgrade(fresh()).pos, START_POS);
});
