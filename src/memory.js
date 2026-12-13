// What the people of Voltlandia remember: how many times you talked to them and which of
// your deeds they already brought up. No Phaser here, so it can be tested.
import { HOME_BOSSES, GANG } from './bosses.js';
import { logProgress } from './extras.js';
import { SPECIES_IDS } from './logic.js';

/** Every deed the game can notice, worked out from the save. */
export function eventsDone(save) {
  const done = new Set();
  const team = save.team || [];
  const beaten = save.bosses || [];
  const log = logProgress(save);
  if (team.length > 0) done.add('firstCatch');
  if ((save.owned || []).length > 0) done.add('hat');
  if (save.rocksGone) done.add('rocks');
  if ((save.stats && save.stats.burnt) > 0) done.add('burnt');
  if (beaten.includes('supercap')) done.add('supercap');
  if (GANG.every((g) => beaten.includes(g))) done.add('gang');
  if (beaten.includes('esp32')) done.add('esp32');
  for (const sp of SPECIES_IDS) if (team.some((m) => (m.species || 'lumi') === sp)) done.add(`caught:${sp}`);
  if (log.kinds === log.total) done.add('allSpecies');
  if (log.kinds === log.total && log.missingColors === 0) done.add('logFull');
  if (HOME_BOSSES.every((b) => beaten.includes(b)) && done.has('logFull') && save.rocksGone) done.add('allDone');
  // the Volcán Watt, which opens after the party
  if (save.celebrated) done.add('volcanoOpen');
  if (beaten.includes('heater')) done.add('heater');
  const volc = logProgress(save, 'volcano');
  if (done.has('heater') && volc.kinds === volc.total && volc.missingColors === 0) done.add('volcanoDone');
  return done;
}

/** True when the player has beaten every boss, filled the log and opened the cave. */
export const allDone = (save) => eventsDone(save).has('allDone');

/** What each person cares about, in the order they would mention it. */
export const INTERESTS = {
  volta: ['burnt', 'hat', 'rocks', 'supercap', 'gang', 'esp32', 'allSpecies', 'logFull', 'heater', 'volcanoDone'],
  pila: ['firstCatch', 'hat', 'allDone'],
  tendera: ['hat', 'allDone'],
  faraday: ['burnt', 'supercap', 'allDone'],
  guarda: ['caught:sparkfly', 'allDone'],
  granjera: ['caught:bloomled', 'allDone'],
  pescador: ['supercap', 'caught:gemelux', 'allDone'],
  minera: ['rocks', 'caught:zaplet', 'allDone'],
  explorador: ['caught:crystalux', 'allDone'],
  amper: ['gang', 'esp32', 'allDone'],
  brasa: ['caught:magmi', 'heater', 'volcanoDone'],
};

/** Lines of the first talk that no longer hold once a deed is done (line index → deed). */
export const STALE = {
  pescador: { 1: 'supercap' },
  minera: { 0: 'rocks', 1: 'rocks' },
  amper: { 0: 'gang', 1: 'gang', 2: 'gang' },
};

/**
 * Talk to someone: count the talk and mark what they now know.
 * Returns whether it is the first talk, the deeds they bring up now and the intro lines that are stale.
 */
export function talkTo(id, save) {
  if (!save.talks || typeof save.talks !== 'object') save.talks = {};
  if (!save.heard || typeof save.heard !== 'object') save.heard = {};
  const done = eventsDone(save);
  const heard = Array.isArray(save.heard[id]) ? save.heard[id] : [];
  const first = !save.talks[id];
  const news = (INTERESTS[id] || []).filter((e) => done.has(e) && !heard.includes(e));
  const stale = Object.entries(STALE[id] || {}).filter(([, e]) => done.has(e)).map(([i]) => Number(i));
  save.talks[id] = (save.talks[id] || 0) + 1;
  save.heard[id] = [...heard, ...news];
  return { first, news, stale };
}

/**
 * The lines a townsperson says now. `text` holds the words:
 * intro[id] (array), alt[id] (index → line, for stale lines), again[id], hello[id] and news(id, deed).
 */
export function npcLines(id, save, text) {
  const { first, news, stale } = talkTo(id, save);
  const said = (e) => text.news(id, e);
  if (first) {
    const alt = (text.alt && text.alt[id]) || {};
    const intro = (text.intro[id] || [])
      .map((line, i) => (stale.includes(i) ? alt[i] : line))
      .filter(Boolean);
    // a deed already told by a replaced line is not told twice
    const covered = new Set(stale.map((i) => STALE[id][i]));
    return [...intro, ...news.filter((e) => !covered.has(e)).map(said).filter(Boolean)];
  }
  const lines = news.map(said).filter(Boolean);
  if (lines.length) return [text.hello[id], ...lines].filter(Boolean);
  return [text.again[id]].filter(Boolean);
}
