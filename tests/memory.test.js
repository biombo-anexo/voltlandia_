import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fresh, upgrade } from '../src/save.js';
import { eventsDone, talkTo, npcLines, allDone, INTERESTS } from '../src/memory.js';
import { COLOR_HOMES, logEntries } from '../src/extras.js';
import { SPECIES, SPECIES_IDS } from '../src/logic.js';
import { setLang, t } from '../src/i18n.js';

const text = () => ({ intro: t('npc'), alt: t('npcAlt'), again: t('npcAgain'), hello: t('npcHello'), news: (id, e) => t('npcNews', id, e) });
const full = () => {
  const s = fresh();
  s.team = SPECIES_IDS.flatMap((sp) => SPECIES[sp].colors.map((color) => ({ species: sp, color })));
  s.bosses = ['supercap', 'esp32', 'diode', 'cap', 'transistor', 'pot'];
  s.rocksGone = true;
  return s;
};

test('old saves get the memory fields', () => {
  const s = upgrade({ team: [], stats: {} });
  for (const k of ['talks', 'heard', 'mistakes', 'reviews']) assert.deepEqual(s[k], {});
  assert.equal(s.celebrated, false);
});

test('Volta hears about the Supercapacitor once', () => {
  const s = fresh();
  s.team = [{ species: 'lumi', color: 'red' }];
  s.bosses = ['supercap'];
  assert.ok(eventsDone(s).has('supercap'));
  assert.deepEqual(talkTo('volta', s).news, ['supercap']);
  assert.deepEqual(talkTo('volta', s).news, []);
});

test('the first report of Volta knows the Supercapacitor is beaten', () => {
  setLang('es');
  const s = fresh(); s.bosses = ['supercap'];
  const lines = t('voltaDone', 1, 'Ana', s);
  assert.ok(lines.some((l) => l.includes('venciste al Supercondensador')));
  assert.ok(!lines.some((l) => l.includes('no deja pescar')));
});

test('a townsperson remembers the first talk', () => {
  setLang('es');
  const s = fresh();
  const first = npcLines('pila', s, text());
  assert.deepEqual(first, t('npc').pila);
  const again = npcLines('pila', s, text());
  assert.deepEqual(again, [t('npcAgain').pila]);
  assert.equal(s.talks.pila, 2);
});

test('news reaches people who already talked to you', () => {
  setLang('es');
  const s = fresh();
  npcLines('pescador', s, text());
  s.bosses = ['supercap'];
  const lines = npcLines('pescador', s, text());
  assert.equal(lines[0], t('npcHello').pescador);
  assert.ok(lines[1].includes('Supercondensador'));
  assert.deepEqual(npcLines('pescador', s, text()), [t('npcAgain').pescador]);
});

test('stale lines are replaced on a first talk and the deed is not told twice', () => {
  setLang('es');
  const s = fresh(); s.rocksGone = true;
  const lines = npcLines('minera', s, text());
  assert.deepEqual(lines, [t('npcAlt').minera[0], t('npcAlt').minera[1]]);
});

test('every interest has words in both languages', () => {
  installVolcano(); // Brasa's words come with the volcano file
  for (const lang of ['es', 'en']) {
    setLang(lang);
    for (const [id, deeds] of Object.entries(INTERESTS)) {
      for (const e of deeds) {
        const line = id === 'volta' ? t('voltaNews')[e] : t('npcNews', id, e);
        assert.ok(line, `${lang} ${id} ${e}`);
      }
      if (id !== 'volta') { assert.ok(t('npcAgain')[id]); assert.ok(t('npcHello')[id]); }
    }
  }
  setLang('es');
});

test('everything done is noticed', () => {
  const s = full();
  assert.ok(allDone(s));
  s.rocksGone = false;
  assert.ok(!allDone(s));
  const t2 = full(); t2.team = t2.team.filter((m) => m.species !== 'crystalux' || m.color !== 'white');
  assert.ok(!allDone(t2));
});

test('every colour of every kind has a biome', () => {
  for (const sp of SPECIES_IDS) for (const c of SPECIES[sp].colors) assert.ok((COLOR_HOMES[sp][c] || []).length, `${sp} ${c}`);
});

test('the log lists missing colours with their biome', () => {
  const s = fresh(); s.team = [{ species: 'gemelux', color: 'blue' }];
  const g = logEntries(s).find((e) => e.id === 'gemelux');
  assert.deepEqual(g.missing, [{ color: 'green', zones: ['lake'] }, { color: 'violet', zones: ['cave'] }]);
});

import { explainMiss, explainBoss, topicOfBoss, noteMistake, reviewDue, reviewGiven, REVIEW_AT } from '../src/explain.js';
import { BOSSES } from '../src/bosses.js';
import { installVolcano } from './helpers/volcano.js';

test('Volta explains a burnt LED with the real numbers', () => {
  setLang('es');
  const enc = { species: 'lumi', color: 'red', volts: 9, vf: 2, leds: 1 };
  const d = explainMiss(enc, 100, false);
  assert.equal(d.outcome, 'burnt');
  assert.equal(d.spare, 7);
  assert.equal(d.ma, 70);
  assert.equal(d.dir, 'up');
  assert.equal(d.ideal, null);
  const ex = t('explainLed', d, '100 Ω');
  assert.ok(ex.lines.some((l) => l.includes('7 V ÷ 100 Ω = 70 mA')));
  assert.ok(explainMiss(enc, 100, true).ideal > 0);
});

test('twin LEDs add their voltages in the explanation', () => {
  setLang('en');
  const enc = { species: 'gemelux', color: 'blue', volts: 12, vf: 3, leds: 2 };
  const d = explainMiss(enc, 1000, false);
  assert.equal(d.outcome, 'dim');
  assert.equal(d.dir, 'down');
  assert.ok(t('explainLed', d, '1 kΩ').lines[1].includes('3 × 2 = 6 V'));
  setLang('es');
});

test('every boss miss has an explanation in both languages', () => {
  for (const lang of ['es', 'en']) {
    setLang(lang);
    for (const b of Object.values(BOSSES)) for (const ph of b.phases) {
      for (const ohms of [1, 1000000]) {
        const d = explainBoss(ph, ohms, true);
        if (d.result === 'hit') continue;
        const ex = t('explainBoss', d, `${ohms} Ω`, String(d.value), 'x');
        assert.ok(ex.title && ex.lines.length >= 4);
      }
    }
  }
  setLang('es');
});

test('mistakes per topic lead to one review', () => {
  const s = fresh();
  for (let i = 1; i < REVIEW_AT; i++) assert.equal(noteMistake(s, 'led'), false);
  assert.equal(noteMistake(s, 'led'), true);
  assert.equal(reviewDue(s), 'led');
  reviewGiven(s, 'led');
  assert.equal(reviewDue(s), null);
  assert.equal(s.reviews.led, 1);
  assert.equal(topicOfBoss(BOSSES.supercap.phases[1]), 'cap');
  assert.equal(topicOfBoss(BOSSES.pot.phases[0]), 'series');
  assert.equal(topicOfBoss(BOSSES.esp32.phases[0]), 'led');
  assert.equal(topicOfBoss(BOSSES.supercap.phases[0]), 'ohm');
  for (const lang of ['es', 'en']) { setLang(lang); for (const k of ['led', 'ohm', 'cap', 'series']) assert.ok(t('review', k).length >= 4); }
  setLang('es');
});
