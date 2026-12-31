import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { loadUtility } from './loadUtility.mjs';
const e = loadUtility('earnIncome'),
  s = loadUtility('sheetOutput'),
  l = loadUtility('sheetLayout');
const input = {
  character: 'Alice',
  endDate: '2026-03-09',
  days: 3,
  description: 'Work',
  skill: 'Lore',
  taskLevel: 1,
  proficiency: 'trained',
  counts: { criticalSuccess: 0, success: 3, failure: 0, criticalFailure: 0 },
  rollsLink: '',
  hasExperiencedProfessional: false,
};
const check = { ...e.newCheck(1), method: 'assurance', total: '18' };
const cases = [
  [input],
  [
    { ...input, dcAdjustment: 2, dcAdjustmentLabel: 'Hard', rollsLink: 'https://discord.com/channels/1/2/3' },
    [
      { ...check, days: '2' },
      { ...check, id: 2, method: 'total', days: '1', total: '23' },
    ],
  ],
  [input, [check]],
  [
    {
      ...input,
      applyOneResultToAllDays: true,
      hasExperiencedProfessional: true,
      counts: { ...input.counts, success: 0, criticalFailure: 1 },
    },
  ],
];
const baseline = cases.map((args) => [
  s.buildDiscordSummary(...args),
  l.formatLayoutWithHeaders(s.formatSheetRow(...args), l.defaultSheetLayout()),
]);
test('legacy Discord and sheet fixtures', () =>
  assert.deepEqual(baseline, JSON.parse(readFileSync('tests/output-baseline.json', 'utf8'))));
const d = loadUtility('outputDesign');
test('starters render the original output exactly', () => {
  cases.forEach((args, i) => {
    const values = s.snapshot(...args);
    assert.equal(d.summary(values, d.starter('summary')), baseline[i][0]);
    assert.equal(d.sheet(values, d.starter('sheet')).withHeaders, baseline[i][1]);
  });
});
test('composed cells omit decorations and protect assembled text', () => {
  const values = s.snapshot(input);
  const block = {
    id: 'b',
    label: '=job',
    enabled: true,
    parts: [
      { key: 'rollTotal' },
      { key: 'skill', separator: '/' },
      { key: 'rollTotal', prefix: '(' },
      { key: 'skill', separator: ' — ' },
      { key: 'rollTotal', suffix: ')' },
    ],
  };
  const blank = { id: 'blank', label: '', enabled: true, parts: [] };
  assert.equal(d.sheet(values, [blank, block, blank]).withHeaders, "\t'=job\t\n\tLore — Lore\t");
  assert.equal(
    d.sheet(values, [{ ...block, parts: [{ key: 'rollTotal' }, { text: '=1\t+\n2' }] }]).row,
    "'=1 + 2",
  );
  const neg = { ...block, negative: true, parts: [{ key: 'income' }] };
  for (const n of [0, -1, 1.7, ''])
    assert.equal(d.sheet({ ...values, income: n }, [neg]).row, n === '' ? '' : String(-Math.abs(n)));
});
test('safe links and plain text', () => {
  const layout = d.starter('summary');
  assert.match(d.summary(s.snapshot(...cases[1]), layout, true), /Assurance 18.*Roll 23.*https:/);
  assert.doesNotMatch(
    d.summary(s.snapshot({ ...input, rollsLink: 'javascript:alert(1)' }), layout),
    /javascript:/,
  );
});
const lib = loadUtility('designLibrary'),
  profiles = loadUtility('characterProfiles');
test('legacy layouts migrate and complete collections survive backups', () => {
  for (const n of [9, 10, 15, 16, 17]) {
    const columns = l.defaultSheetLayout().filter((c) => c.id < n);
    columns[0].label = 'Job';
    const text = JSON.stringify({ app: 'pf2e-earn-income', version: 1, columns });
    assert.deepEqual(
      lib.importLayout(text, 'sheet'),
      lib.libraryFor({ sheetLayout: columns }).sheet.templates[0].layout,
    );
  }
  const sheetTemplates = Array.from({ length: 10 }, (_, i) => ({
    name: i ? 'T' + i : 'Default',
    layout: l.defaultSheetLayout(),
  }));
  const designs = lib.libraryFor({ sheetTemplates, activeSheetTemplate: 'T8' });
  designs.summary = lib.saveTemplate(designs.summary, 'Recap', d.starter('summary'), 'summary');
  const p = {
    name: 'Alice',
    selectedSkill: 0,
    skills: [{ name: 'Lore', modifier: 5, proficiency: 'trained', experienced: false }],
    designs,
  };
  assert.deepEqual(profiles.parseProfiles(profiles.serializeProfiles([p])), [p]);
  assert.throws(() => lib.saveTemplate(designs.sheet, 'Extra', d.starter('sheet'), 'sheet'));
  assert.throws(() => lib.saveTemplate(designs.summary, 'recap', d.starter('summary'), 'summary'));
});
test('layout files are bounded, typed and exclude unexpected data', () => {
  const layout = d.starter('summary');
  const text = lib.exportLayout(layout, 'summary');
  assert.deepEqual(lib.importLayout(text, 'summary'), layout);
  assert.throws(() => lib.importLayout(text, 'sheet'));
  assert.throws(() => lib.importLayout(' '.repeat(100001), 'summary'));
  for (const bad of [
    [],
    [layout[0], layout[0]],
    [{ ...layout[0], negative: true }],
    [{ ...layout[0], parts: [{ key: 'unknown' }] }],
    [{ ...layout[0], enabled: 'true' }],
  ]) {
    assert.throws(() => lib.importLayout(JSON.stringify({ ...JSON.parse(text), layout: bad }), 'summary'));
  }
});
test('literal parts remain text rather than Discord links or emphasis',()=>{
  const values=s.snapshot(input);
  const template=[{id:'a',enabled:true,label:'',parts:[{text:'[click](https://example.com) **bold**'}]}];
  assert.equal(d.summary(values,template,true),template[0].parts[0].text);
  assert.ok(d.summary(values,template).startsWith('\\[click\\]'));
  assert.equal(d.summary(values,[{...template[0],parts:[{key:'rollTotal',prefix:'('}]}]),'');
  assert.equal(d.sheet(values,[template[0]]).row,template[0].parts[0].text);
});

test('legacy composed quote retains emphasis, punctuation and layout identity', () => {
  const values = s.snapshot(input);
  const layout = [{ id: 'old', enabled: true, label: 'Job:', quote: true, emphasis: 'italic',
    parts: [{key:'skill'}, {key:'rollTotal', separator:' - ', prefix:'(', suffix:')'}, {text:'paid', separator:' / '}] }];
  const old = JSON.stringify({app:'pf2e-earn-income',version:2,kind:'summary',layout});
  const loaded = lib.importLayout(old,'summary');
  assert.deepEqual(loaded,layout);
  assert.equal(d.summary(values,loaded),'> **Job:** *Lore / paid*');
  assert.equal(d.summary(values,loaded,true),'Job: Lore / paid');
});
test('headings roundtrip as summary emphasis only and stay plain in plain text', () => {
  const layout = [{id:'title',enabled:true,label:'',emphasis:'heading',parts:[{key:'skill'}]}];
  const loaded = lib.importLayout(lib.exportLayout(layout,'summary'),'summary');
  assert.equal(d.summary(s.snapshot(input),loaded),'## Lore');
  assert.equal(d.summary(s.snapshot(input),loaded,true),'Lore');
  assert.throws(()=>lib.exportLayout([{...layout[0],label:'Job'}],'sheet'));
});
