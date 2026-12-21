import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadUtility } from './loadUtility.mjs';

const { parseProfiles } = loadUtility('characterProfiles');
const { loadSheetSettings } = loadUtility('sheetTemplates');
const { formatSheetRow } = loadUtility('sheetOutput');
const { columnsById: registry } = loadUtility('sheetColumns');
const {
  defaultSheetLayout, formatLayoutWithHeaders, isNumericSheetColumn,
  parseSheetLayout, serializeSheetLayout, validateSheetLayout
} = loadUtility('sheetLayout');

// Fixed v1 file and clipboard expectations, independent of the app's column definitions.
const labelsById = [
  'Activity', 'Date', 'Character', 'Description', 'Status', 'Task Level', 'DC', 'Assured?',
  'Roll Result', 'Discord roll link', 'Income (gp)', 'Skill', 'Proficiency', 'Days', 'Start date',
  'DC Mod', 'DC Adjustment'
];
const columnsById = labelsById.map((label, id) => ({ id, label, enabled: true }));
const input = {
  character: '=A1', description: '@job\tone', skill: 'Lore', proficiency: 'trained',
  endDate: '2026-03-09', days: 3, taskLevel: 1, dcAdjustment: -2, dcAdjustmentLabel: 'Easy',
  counts: { criticalSuccess: 0, success: 3, failure: 0, criticalFailure: 0 },
  rollsLink: 'https://discord.com/channels/1/2/3'
};
const checks = [{ id: 1, method: 'assurance', total: '17', natural: 'normal', days: null }];

test('registry keys are unique and saved IDs remain contiguous TSV positions', () => {
  assert.equal(new Set(registry.map(c => c.key)).size, registry.length);
  registry.forEach((column, index) => assert.equal(column.id, index));
});

test('saved IDs and default display order retain the exact v1 values and headers', () => {
  const layout = defaultSheetLayout();
  assert.deepEqual(layout.map(c => c.id), [0, 1, 2, 3, 4, 5, 15, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16]);
  assert.deepEqual([...layout].sort((a, b) => a.id - b.id).map(c => c.label), labelsById);
  assert.deepEqual(columnsById.filter(c => isNumericSheetColumn(c.id)).map(c => c.id), [5, 6, 8, 10, 13, 16]);
  const row = formatSheetRow(input, checks);
  assert.equal(row, "Earn Income\t2026-03-09\t'=A1\t'@job one\tSuccess (Assurance 17)\t1\t13\tTRUE\t17\thttps://discord.com/channels/1/2/3\t0.6\tLore\ttrained\t3\t2026-03-07\tEasy\t-2");
  assert.equal(formatLayoutWithHeaders(row, layout),
    "Activity\tDate\tCharacter\tDescription\tStatus\tTask Level\tDC Mod\tDC\tAssured?\tRoll Result\n" +
    "Earn Income\t2026-03-09\t'=A1\t'@job one\tSuccess (Assurance 17)\t1\tEasy\t13\tTRUE\t17");
});

test('custom sheets round-trip reordered columns, literal text, blank cells and signed numbers', () => {
  const custom = [
    { id: 10, label: '+Amount', enabled: true, negative: true },
    { id: 'blank-1', label: '', enabled: true },
    { id: 16, label: 'Adjustment', enabled: true, negative: true },
    { id: 2, label: 'Name', enabled: true },
    { id: 'blank-2', label: '', enabled: true },
    ...columnsById.filter(c => ![10, 16, 2].includes(c.id)).map(c => ({ ...c, enabled: false }))
  ];
  const restored = parseSheetLayout(serializeSheetLayout(custom));
  assert.deepEqual(restored, custom);
  assert.equal(formatLayoutWithHeaders(formatSheetRow(input, checks), restored),
    "'+Amount\t\tAdjustment\tName\t\n-0.6\t\t-2\t'=A1\t");
});

test('legacy layout files and single-layout profiles append only the missing IDs as hidden', () => {
  for (const count of [9, 10, 15, 16]) {
    const original = columnsById.slice(0, count).reverse();
    original[0] = { ...original[0], label: 'Custom', enabled: false };
    original.splice(1, 0, { id: 'blank-8', label: '', enabled: true });
    const expected = [...original, ...columnsById.slice(count).map(c => ({ ...c, enabled: false }))];
    const envelope = { app: 'pf2e-earn-income', version: 1 };
    const layout = parseSheetLayout(JSON.stringify({ ...envelope, columns: original }));
    assert.deepEqual(layout, expected);
    assert.deepEqual(parseSheetLayout(serializeSheetLayout(layout)), expected);

    const character = {
      name: 'Alice', selectedSkill: 0, sheetLayout: original,
      skills: [{ name: 'Lore', modifier: 5, proficiency: 'trained', experienced: false }]
    };
    const [profile] = parseProfiles(JSON.stringify({ ...envelope, characters: [character] }));
    const settings = loadSheetSettings(profile);
    assert.equal(settings.active, 'Default');
    assert.deepEqual(settings.layout, expected);
  }
  for (const count of [8, 11, 12, 13, 14]) {
    assert.throws(() => validateSheetLayout(columnsById.slice(0, count)));
  }
  assert.throws(() => validateSheetLayout([...columnsById.slice(0, 8), columnsById[9]]));
});
