import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAP, MAP_W, MAP_H, START_POS, VOLTA_POS, TOWN, ZONE_IDS, zoneAt, SIGNS, migratePos, reveal, isSeen, CHUNKS_X, CHUNKS_Y,
  CAVE, CAVE_W, CAVE_H, CAVE_OY, CAVE_DOOR, CAVE_EXIT, CAVE_ARRIVE, WORLD_ARRIVE, charAt, areaOf,
  LAB, LAB_W, LAB_H, LAB_OY, LAB_DOOR, LAB_ARRIVE, TOWN_ARRIVE, NPCS, npcAt } from '../src/data/map.js';
import { SOLID, TILE_KEYS, ENCOUNTER } from '../src/sprites.js';

const walkable = (x, y) => x >= 0 && y >= 0 && x < MAP_W && !SOLID.has(charAt(x, y)) && !npcAt(x, y)
  && (y < MAP_H || (y >= CAVE_OY && y < CAVE_OY + CAVE_H) || y >= LAB_OY);

/** Every tile the player can walk to from the start, going in and out of the cave. */
function reachable() {
  const seen = new Set([`${START_POS.x},${START_POS.y}`]);
  const q = [[START_POS.x, START_POS.y]];
  while (q.length) {
    const [x, y] = q.shift();
    const next = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
    if (charAt(x, y) === 'C') next.push([CAVE_ARRIVE.x, CAVE_ARRIVE.y]);
    if (charAt(x, y) === 'X') next.push([WORLD_ARRIVE.x, WORLD_ARRIVE.y]);
    if (charAt(x, y) === 'Y') next.push([TOWN_ARRIVE.x, TOWN_ARRIVE.y]);
    if (x === TOWN_ARRIVE.x && y === TOWN_ARRIVE.y) next.push([LAB_ARRIVE.x, LAB_ARRIVE.y]); // facing the lab door
    for (const [nx, ny] of next) {
      const k = `${nx},${ny}`;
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
  // the lab has no wild Chispas and no sign: a gang of components lives there instead
  for (const zone of ZONE_IDS.filter((z) => z !== 'lab')) {
    let grass = 0;
    for (const k of reach) {
      const [x, y] = k.split(',').map(Number);
      if (ENCOUNTER.has(charAt(x, y)) && zoneAt(x, y) === zone) grass++;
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
  for (const zone of ZONE_IDS.filter((z) => ZONE_SPAWNS[z])) {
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
  assert.equal(s.mapV, 3);
  assert.equal(s.name, 'Ana');
  assert.equal(s.stats.stars, 3);
  assert.deepEqual(s.zones, []);
  // a new save is left where it is
  assert.deepEqual(upgrade(fresh()).pos, START_POS);
});

test('a v2 save in a redrawn wild zone wakes up in town, and one in town stays put', () => {
  const base = { name: 'Ana', mission: 'done', team: [{ color: 'red' }], zones: ['town', 'forest'], seen: '0101', mapV: 2 };
  const wild = upgrade({ ...base, pos: { x: 10, y: 5 } });
  assert.deepEqual(wild.pos, START_POS);
  assert.equal(wild.seen, '');
  assert.deepEqual(wild.zones, ['town', 'forest']);
  assert.equal(wild.mapV, 3);
  const inTown = upgrade({ ...base, pos: { x: TOWN.x + 5, y: TOWN.y + 6 } });
  assert.deepEqual(inTown.pos, { x: TOWN.x + 5, y: TOWN.y + 6 });
  assert.equal(inTown.seenCave, '');
});

test('the cave is a closed rectangle of known tiles, below the world', () => {
  assert.equal(CAVE.length, CAVE_H);
  for (const row of CAVE) {
    assert.equal(row.length, CAVE_W);
    for (const c of row) assert.ok(TILE_KEYS[c], `unknown cave tile ${c}`);
  }
  for (let x = 0; x < CAVE_W; x++) { assert.ok(SOLID.has(CAVE[CAVE_H - 1][x])); }
  for (let y = 0; y < CAVE_H; y++) { assert.ok(SOLID.has(CAVE[y][0])); assert.ok(SOLID.has(CAVE[y][CAVE_W - 1])); }
  assert.ok(CAVE_OY > MAP_H);
  assert.equal(areaOf(CAVE_OY), 'cave');
  assert.equal(areaOf(MAP_H - 1), 'world');
  assert.equal(zoneAt(5, CAVE_OY + 5), 'cave');
});

test('you can walk into the cave from Cerro Tesla and back out', () => {
  assert.equal(zoneAt(CAVE_DOOR.x, CAVE_DOOR.y), 'hills');
  assert.equal(charAt(CAVE_EXIT.x, CAVE_EXIT.y), 'X');
  assert.ok(walkable(CAVE_ARRIVE.x, CAVE_ARRIVE.y));
  assert.ok(walkable(WORLD_ARRIVE.x, WORLD_ARRIVE.y));
  const reach = reachable();
  assert.ok(reach.has(`${CAVE_DOOR.x},${CAVE_DOOR.y}`), 'cave door reachable');
  assert.ok(reach.has(`${CAVE_EXIT.x},${CAVE_EXIT.y}`), 'cave exit reachable');
});

test('each zone looks like its name', () => {
  const count = (zone, chars) => {
    let n = 0;
    for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) if (zoneAt(x, y) === zone && chars.includes(MAP[y][x])) n++;
    return n;
  };
  assert.ok(count('forest', 'OTpFml') > 400, 'the forest is full of trees');
  assert.ok(count('meadow', '*yvwH') > 120, 'the meadow has flowers and wheat');
  assert.ok(count('lake', '~u') > 120, 'the lake has a lot of water');
  assert.ok(count('lake', 'k') >= 10, 'the lake has its two docks');
  assert.ok(count('hills', 'Mcz') > 200, 'the hills have mountains, cliffs and coils');
  let crystals = 0;
  for (const row of CAVE) for (const c of row) if (c === 'K' || c === 'g') crystals++;
  assert.ok(crystals > 40, 'the cave has crystals and glowing moss');
});

test('the cave map is revealed on its own grid', () => {
  const seen = reveal('', 3, 3, 2, 2, 'cave');
  assert.ok(isSeen(seen, 3, 3, 'cave'));
  assert.ok(!isSeen(seen, 30, 20, 'cave'));
});

test('the hidden lab is closed, known tiles, and you get in through the lab door', () => {
  assert.equal(LAB.length, LAB_H);
  for (const row of LAB) { assert.equal(row.length, LAB_W); for (const c of row) assert.ok(TILE_KEYS[c], `unknown tile ${c}`); }
  assert.equal(charAt(LAB_DOOR.x, LAB_DOOR.y), 'P');
  assert.equal(areaOf(LAB_ARRIVE.y), 'lab');
  assert.equal(zoneAt(LAB_ARRIVE.x, LAB_ARRIVE.y), 'lab');
  assert.ok(walkable(LAB_ARRIVE.x, LAB_ARRIVE.y));
  assert.ok(walkable(TOWN_ARRIVE.x, TOWN_ARRIVE.y));
});

test('everyone stands on a free tile and can be talked to', () => {
  const reach = reachable();
  const ids = new Set();
  for (const n of NPCS) {
    assert.ok(!ids.has(n.id), `${n.id} twice`); ids.add(n.id);
    assert.ok(!SOLID.has(charAt(n.x, n.y)), `${n.id} stands on ${charAt(n.x, n.y)}`);
    assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => reach.has(`${n.x + dx},${n.y + dy}`)), `${n.id} can't be reached`);
    assert.ok(!(n.x === VOLTA_POS.x && n.y === VOLTA_POS.y));
  }
  assert.ok(NPCS.filter((n) => !n.boss).length >= 8);
  assert.ok(NPCS.some((n) => n.boss === 'supercap') && NPCS.some((n) => n.boss === 'esp32'));
});
