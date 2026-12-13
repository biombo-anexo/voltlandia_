import { test } from 'node:test';
import assert from 'node:assert/strict';
import { logProgress } from '../src/extras.js';
import { fresh } from '../src/save.js';
import { SPECIES } from '../src/logic.js';
import { t, setLang } from '../src/i18n.js';

const ALL_BOSSES = ['supercap', 'diode', 'cap', 'transistor', 'pot', 'esp32'];
const fullTeam = () => Object.entries(SPECIES).flatMap(([species, s]) => s.colors.map((color) => ({ species, color })));

test('a full Spark log counts every kind and colour', () => {
  const save = { ...fresh(), team: fullTeam() };
  assert.deepEqual(logProgress(save), { kinds: 6, total: 6, missingColors: 0 });
});

test('Volta no longer says kinds are missing when the log is full', () => {
  const save = { ...fresh(), name: 'Matías', mission: 'done', bosses: ALL_BOSSES, team: fullTeam() };
  for (const l of ['es', 'en']) {
    setLang(l);
    const last = t('voltaLater', save, logProgress(save)).at(-1);
    assert.match(last, l === 'es' ? /completa/ : /complete/);
    assert.doesNotMatch(last, /faltan|missing/);
  }
  setLang('es');
});

test('Volta counts the kinds and colours that really are missing', () => {
  const save = { ...fresh(), name: 'Ana', mission: 'done', bosses: ALL_BOSSES, team: [{ species: 'lumi', color: 'red' }] };
  setLang('es');
  assert.match(t('voltaLater', save, logProgress(save)).at(-1), /faltan 5 especies/);
  const noColors = { ...save, team: Object.keys(SPECIES).map((species) => ({ species, color: SPECIES[species].colors[0] })) };
  assert.match(t('voltaLater', noColors, logProgress(noColors)).at(-1), /quedan 8/);
});
