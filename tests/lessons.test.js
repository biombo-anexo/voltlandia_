import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lessons, TOPICS, ledExample, seriesR, parallelR, tau, chargeFraction, num } from '../src/lessons.js';
import { cleanName, followerOf, teamCounts, LUMI_COLORS } from '../src/logic.js';

test('both languages have the same lessons and pages', () => {
  const es = lessons('es'), en = lessons('en');
  assert.deepEqual(es.map((l) => l.id), TOPICS);
  assert.deepEqual(en.map((l) => l.id), TOPICS);
  es.forEach((l, i) => assert.equal(l.pages.length, en[i].pages.length, l.id));
});

test('pages are short enough for the book', () => {
  for (const lang of ['es', 'en']) for (const color of Object.keys(LUMI_COLORS)) for (const volts of [5, 9, 12]) {
    const enc = { color, volts, vf: LUMI_COLORS[color].vf };
    for (const l of lessons(lang, enc)) for (const p of l.pages) {
      assert.ok(p.text.length <= 330, `${lang} ${l.id}: ${p.text.length}`);
      assert.ok(!p.text.includes('undefined') && !p.text.includes('NaN'), `${lang} ${l.id}`);
    }
  }
});

test('worked LED example uses the circuit numbers', () => {
  const e = ledExample({ color: 'red', volts: 9, vf: 2 });
  assert.equal(e.spare, 7);
  assert.equal(e.ideal, 467);
  assert.equal(e.best, 470);
  assert.equal(e.ma, 14.9);
  assert.equal(e.watts, 0.104);
  assert.deepEqual(e.bands, ['yellow', 'violet', 'brown', 'gold']);
  const page = lessons('es', { color: 'red', volts: 9, vf: 2 })[1].pages[3].text;
  assert.match(page, /470 Ω/);
  assert.match(page, /14,9 mA/);
  for (const color of Object.keys(LUMI_COLORS)) for (const volts of [5, 9, 12]) {
    assert.ok(ledExample({ color, volts, vf: LUMI_COLORS[color].vf }).watts < 0.25, `${color} ${volts}`);
  }
});

test('the example numbers in the lessons are right', () => {
  assert.equal(seriesR(100, 220), 320);
  assert.equal(parallelR(100, 100), 50);
  const rt = seriesR(1000, parallelR(1000, 1000));
  assert.equal(rt, 1500);
  assert.equal(12 / rt, 0.008);
  assert.equal(0.008 * 1000, 8);
  assert.equal(9 / 450, 0.02);
  assert.equal(+tau(10000, 100e-6).toFixed(6), 1);
  assert.equal(Math.round(chargeFraction(1, 1) * 100), 63);
  assert.equal(Math.round(chargeFraction(5, 1) * 100), 99);
  assert.equal(num(0.015, 'es'), '0,015');
  assert.equal(num(0.015, 'en'), '0.015');
});

test('player names are tidied', () => {
  assert.equal(cleanName('  Matías  '), 'Matías');
  assert.equal(cleanName('<b>Ana</b>'), 'bAnab');
  assert.equal(cleanName('a'.repeat(30)).length, 12);
  assert.equal(cleanName('   '), '');
  assert.equal(cleanName('José  Luis'), 'José Luis');
});

test('the follower is the chosen Lumi, or the first one', () => {
  assert.equal(followerOf({ team: [] }), null);
  const team = [{ color: 'red' }, { color: 'blue' }];
  assert.equal(followerOf({ team }).color, 'red');
  assert.equal(followerOf({ team, follower: 1 }).color, 'blue');
  assert.equal(followerOf({ team, follower: 7 }).color, 'red');
  assert.deepEqual(teamCounts(team), { red: 1, yellow: 0, green: 0, blue: 1, white: 0, violet: 0 });
});
