import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadUtility } from './loadUtility.mjs';

const { readProfiles, writeProfiles, persistSheetSettings } = loadUtility('characterStorage');
const { loadSheetSettings, savedSheetSettings } = loadUtility('sheetTemplates');
const key = 'pf2e-earn-income.characters.v2';
const alice = {
  name: 'Alice', selectedSkill: 0,
  skills: [{ name: 'Lore', modifier: 12, proficiency: 'expert', experienced: false }]
};
const bob = { ...alice, name: 'Bob', level: 4 };

function memory(initial = null) {
  let text = initial;
  return {
    getItem(name) { if(name.endsWith('.v1')) return null; assert.equal(name, key); return text; },
    setItem(name, next) { assert.equal(name, key); text = next; }
  };
}

test('empty storage and legacy profiles load without writing or caching', () => {
  const storage = memory();
  assert.deepEqual(readProfiles(storage), []);
  assert.equal(storage.getItem(key), null);
  const legacy = JSON.stringify({ app: 'pf2e-earn-income', version: 1, characters: [alice] });
  storage.setItem(key, legacy);
  assert.deepEqual(readProfiles(storage), [alice]);
  assert.equal(storage.getItem(key), legacy);
  writeProfiles([alice, { ...bob, unrelated: true }], storage);
  assert.deepEqual(readProfiles(storage), [alice, bob]);
});

test('malformed, inaccessible and unwritable storage fail without replacing existing data', () => {
  const storage = memory('not JSON');
  assert.throws(() => readProfiles(storage), /valid JSON/);
  assert.equal(storage.getItem(key), 'not JSON');
  assert.throws(() => readProfiles({ getItem() { throw new Error('Access denied'); } }), /Access denied/);

  writeProfiles([alice], storage);
  const before = storage.getItem(key);
  assert.throws(() => writeProfiles([bob, bob], storage), /duplicate character names/);
  assert.equal(storage.getItem(key), before);
  storage.setItem = () => { throw new Error('Quota exceeded'); };
  assert.throws(() => writeProfiles([bob], storage), /Quota exceeded/);
  assert.equal(storage.getItem(key), before);
});

test('template updates use the fresh profile, preserve unrelated fields and reject stale drafts', () => {
  const storage = memory();
  const original = loadSheetSettings();
  const next = savedSheetSettings(original, 'Campaign');
  const update = { owner: 'alice', character: ' ALICE ', templates: original.templates, next };
  writeProfiles([bob, { ...alice, level: 10 }], storage);
  persistSheetSettings(update, storage);
  const [other, updated] = readProfiles(storage);
  assert.deepEqual(other, bob);
  assert.equal(updated.level, 10);
  assert.deepEqual(updated.skills, alice.skills);
  assert.deepEqual(loadSheetSettings(updated), next);

  const before = storage.getItem(key);
  assert.throws(() => persistSheetSettings(update, storage), /Saved templates changed/);
  assert.throws(() => persistSheetSettings({ ...update, character: 'Bob' }, storage), /Load or save/);
  assert.throws(() => persistSheetSettings({ ...update, owner: '' }, storage), /Load or save/);
  assert.equal(storage.getItem(key), before);
  writeProfiles([bob], storage);
  assert.throws(() => persistSheetSettings(update, storage), /Save this character first/);
  assert.deepEqual(readProfiles(storage), [bob]);
});
test('v1 browser profiles stay intact after writing a designer backup',()=>{
  const old='pf2e-earn-income.characters.v1';
  const legacy=JSON.stringify({app:'pf2e-earn-income',version:1,characters:[alice]});
  const values=new Map([[old,legacy]]);
  const storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
  const [saved]=readProfiles(storage);
  assert.equal(values.size,1);
  const designs=loadUtility('designLibrary').libraryFor(saved);
  writeProfiles([{...saved,designs}],storage);
  assert.deepEqual(readProfiles(storage),[{...saved,designs}]);
  assert.equal(values.get(old),legacy);
  writeProfiles([],storage);
  assert.deepEqual(readProfiles(storage),[]);
});
