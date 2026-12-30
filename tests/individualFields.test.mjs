import assert from 'node:assert/strict';
import test from 'node:test';
import { loadUtility } from './loadUtility.mjs';
const e = loadUtility('earnIncome'),
  s = loadUtility('sheetOutput'),
  d = loadUtility('outputDesign'),
  lib = loadUtility('designLibrary');
const input = {
  character: 'Kosta',
  characterLevel: 6,
  skill: 'Lore',
  skillModifierExpression: '9+1[item]',
  endDate: '2026-12-03',
  days: 3,
  description: 'Work',
  taskLevel: 2,
  proficiency: 'expert',
  difficultyAdjustment: 2,
  manualAdjustment: -1,
  dcAdjustment: 1,
  dcAdjustmentLabel: 1,
  counts: { criticalSuccess: 0, success: 3, failure: 0, criticalFailure: 0 },
  rollsLink: '',
};
const check = { ...e.newCheck(1), die: '20', modifier: '12-1[penalty]' };
test('single rolled components retain source values without changing combined output', () => {
  const v = s.snapshot(input, [check]);
  assert.equal(v.characterLevel, 6);
  assert.equal(v.skillModifierExpression, '9+1[item]');
  assert.equal(v.skillModifierTotal, 10);
  assert.equal(v.baseDC, 16);
  assert.equal(v.difficultyName, 'Hard');
  assert.equal(v.difficultyAdjustment, 2);
  assert.equal(v.manualAdjustment, -1);
  assert.equal(v.checkMethod, 'd20 + modifier');
  assert.equal(v.d20Face, 20);
  assert.equal(v.naturalDieStatus, 'Natural 20');
  assert.equal(v.effectiveModifier, 11);
  assert.equal(v.outcomeOnly, 'Critical success');
});
test('known totals and Assurance do not invent missing dice or modifiers', () => {
  for (const [method, expected] of [
    ['total', 'Known roll total'],
    ['assurance', 'Assurance'],
  ]) {
    const v = s.snapshot(input, [{ ...check, method, total: '18', natural: '1' }]);
    assert.equal(v.checkMethod, expected);
    assert.equal(v.d20Face, '');
    assert.equal(v.effectiveModifier, '');
    assert.equal(v.naturalDieStatus, method === 'total' ? 'Natural 1' : '');
  }
  const v = s.snapshot(input, [{ ...check, die: '2', modifier: '0' }]);
  assert.equal(v.effectiveModifier, 0);
  assert.equal(v.naturalDieStatus, 'Normal (2–19)');
});
test('mixed checks and manual counts expose days while scalar check metadata stays blank', () => {
  const mixed = s.snapshot(input, [
    { ...check, days: '1' },
    { ...check, days: '2', method: 'assurance', total: '18' },
  ]);
  assert.equal(mixed.outcomeOnly, '');
  assert.equal(mixed.criticalSuccessDays, 1);
  assert.equal(mixed.successDays, 2);
  for (const v of [mixed, s.snapshot(input)]) {
    for (const key of ['checkMethod', 'd20Face', 'naturalDieStatus', 'effectiveModifier'])
      assert.equal(v[key], '');
  }
  const v = s.snapshot({
    ...input,
    applyOneResultToAllDays: true,
    hasExperiencedProfessional: true,
    counts: { ...input.counts, success: 0, criticalFailure: 1 },
  });
  assert.equal(v.failureDays, 3);
  assert.equal(v.criticalFailureDays, 0);
  assert.equal(v.outcomeOnly, 'Failure');
});
test('new numeric fields preserve zero, missing values and negative formatting', () => {
  const v = s.snapshot({
    ...input,
    characterLevel: undefined,
    skillModifierExpression: undefined,
    difficultyAdjustment: 0,
    manualAdjustment: 0,
  });
  assert.equal(v.characterLevel, '');
  assert.equal(v.skillModifierTotal, '');
  assert.equal(v.difficultyName, '');
  for (const key of ['manualAdjustment', 'difficultyAdjustment', 'failureDays', 'baseDC', 'characterLevel']) {
    const b = { id: 'a', label: 'Number', enabled: true, negative: true, parts: [{ key }] };
    assert.ok(d.numeric(b));
    lib.validateDesign([b], 'sheet');
    assert.equal(d.sheet(v, [b]).row, v[key] === '' ? '' : String(-Math.abs(v[key])));
  }
  const b = { id: 'a', label: 'Expression', enabled: true, parts: [{ key: 'skillModifierExpression' }] };
  assert.equal(d.sheet(s.snapshot({ ...input, skillModifierExpression: '-2[item]' }), [b]).row, "'-2[item]");
});
test('groups include every field once and legacy IDs and defaults stay fixed', () => {
  const keys = d.fieldGroups.flatMap((g) => g.keys);
  assert.equal(new Set(keys).size, keys.length);
  assert.deepEqual([...keys].sort(), d.fields.map((f) => f.key).sort());
  assert.deepEqual(
    d.fieldGroups.map((g) => g.label),
    ['Character', 'Activity', 'Downtime', 'Difficulty', 'Checks', 'Earnings'],
  );
  assert.equal(d.fields.length, 37);
  assert.equal(loadUtility('sheetColumns').columnsById.length, 17);
  for (const kind of ['summary', 'sheet']) {
    const design = d.starter(kind);
    assert.deepEqual(lib.importLayout(lib.exportLayout(design, kind), kind), design);
  }
});

test('new component templates and character backups retain keys and formatting', () => {
  const p = loadUtility('characterProfiles');
  const keys = ['outcomeOnly', 'checkMethod', 'characterLevel', 'effectiveModifier', 'manualAdjustment'];
  const layout = keys.map((key, i) => ({
    id: 'new-' + i,
    label: key,
    enabled: true,
    parts: [{ key }],
    ...(key === 'effectiveModifier' ? { negative: true } : {}),
  }));
  assert.deepEqual(lib.importLayout(lib.exportLayout(layout, 'sheet'), 'sheet'), layout);
  const designs = lib.libraryFor();
  designs.sheet = lib.saveTemplate(designs.sheet, 'Components', layout, 'sheet');
  const profile = {
    name: 'Kosta',
    level: 6,
    selectedSkill: 0,
    skills: [{ name: 'Lore', modifier: '9+1[item]', proficiency: 'expert', experienced: false }],
    designs,
  };
  assert.deepEqual(p.parseProfiles(p.serializeProfiles([profile])), [profile]);
  const v = s.snapshot({ ...input, skillModifierExpression: '', characterLevel: 99 });
  assert.equal(v.skillModifierTotal, '');
  assert.equal(v.characterLevel, '');
});
