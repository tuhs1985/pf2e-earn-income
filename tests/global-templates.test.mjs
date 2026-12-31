import assert from 'node:assert/strict';
import test from 'node:test';
import { loadUtility } from './loadUtility.mjs';
const { copyName, loadGlobals, persistGlobal } = loadUtility('globalTemplates');
const { libraryFor, saveTemplate } = loadUtility('designLibrary');

test('global writes validate before committing, refuse stale selections and keep formats separate', (t) => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  });
  const original = loadGlobals().library;
  assert.deepEqual(original, libraryFor());
  assert.equal(store.size, 0);
  const next = saveTemplate(original.sheet, 'Custom', original.sheet.templates[0].layout, 'sheet');
  assert.throws(() => persistGlobal('sheet', original, { ...next, active: 'absent' }));
  assert.equal(store.size, 0);
  const saved = persistGlobal('sheet', original, next);
  assert.equal(store.size, 1);
  assert.deepEqual(loadGlobals().library, saved);
  assert.throws(() => persistGlobal('sheet', original, original.sheet), /another tab/);
  const valid = store.get('pf2e-earn-income.guest.sheet.v1');
  store.set('pf2e-earn-income.guest.sheet.v1', JSON.stringify({ ...next, active: 'missing' }));
  assert.match(loadGlobals().errors.sheet, /unavailable/);
  assert.throws(() => persistGlobal('sheet', saved, next), /Cannot read/);
  assert.notEqual(store.get('pf2e-earn-income.guest.sheet.v1'), valid);
  assert.equal(persistGlobal('summary', saved, saved.summary).summary.active, 'Default');
  storage.getItem = () => {
    throw Error('Access denied');
  };
  assert.deepEqual(loadGlobals().library, libraryFor());
  assert.throws(() => persistGlobal('sheet', saved, next), /Access denied/);
});

test('copy names respect case-insensitive collisions and the 50 character limit', () => {
  const names = ['Default', 'default (COPY)', 'a'.repeat(50)];
  const destination = { templates: names.map((name) => ({ name })) };
  assert.equal(copyName('Default', destination), 'Default (copy 2)');
  assert.equal(copyName('A'.repeat(50), destination), 'A'.repeat(43) + ' (copy)');
  assert.equal(copyName('Open', destination), 'Open');
});
