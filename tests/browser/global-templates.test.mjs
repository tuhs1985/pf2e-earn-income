import { loadUtility } from '../loadUtility.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { button, openPage, setup, renameBlock } from './fixtures.mjs';

const profiles = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('pf2e-earn-income.characters.v2')));
const globalKey = (kind) => 'pf2e-earn-income.guest.' + kind + '.v1';
const readGlobal = (page, kind) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)), globalKey(kind));
async function duplicate(p, name) {
  await button(p, 'Duplicate template');
  await p.getByLabel('New template name').fill(name);
}
async function saveCharacter(p, name) {
  await p.getByLabel('Character Name').fill(name);
  await p.getByLabel('Skill name').fill('Lore');
  await p.getByLabel('Skill modifier', { exact: true }).fill('7');
  await button(p, 'Save');
}

test('guest Summary and Sheet saves survive refresh and are copied for new characters', async (t) => {
  const p = await openPage(t, 375);
  await button(p, 'Designer');
  await duplicate(p, 'Realm');
  await renameBlock(p, 'character', 'Hero');
  await button(p, 'Save template');
  assert.equal((await readGlobal(p, 'summary'))?.active, 'Default');
  await button(p, 'Sheet');
  await duplicate(p, 'Ledger');
  await renameBlock(p, '0', 'Work');
  await button(p, 'Save and use');
  await p.reload();
  assert.equal(await profiles(p), null);
  await p.getByLabel('Summary template', { exact: true }).selectOption('Realm');
  await p.reload();
  assert.equal(await p.getByLabel('Summary template', { exact: true }).inputValue(), 'Realm');
  await button(p, 'Designer');
  assert.match(await p.locator('.formatted').innerText(), /^Hero Kosta/);
  await button(p, 'Sheet');
  assert.equal(await p.getByLabel('Design template').inputValue(), 'Ledger');
  assert.equal(await p.locator('.sheet-preview-label').first().innerText(), 'Work');
  await button(p, 'Earn Income');
  await saveCharacter(p, 'Alice');
  const saved = (await profiles(p)).characters[0];
  assert.equal(saved.designs.sheet.active, 'Ledger');
  assert.equal(saved.designs.summary.active, 'Realm');
  const original = await readGlobal(p, 'summary');
  await button(p, 'Designer');
  await button(p, 'Summary');
  await renameBlock(p, 'character', 'Private');
  p.once('dialog', (d) => d.accept());
  await button(p, 'Save and use');
  assert.deepEqual(await readGlobal(p, 'summary'), original);
  assert.equal((await profiles(p)).characters[0].designs.summary.templates[1].layout[0].label, 'Private');
});

test('saving an unloaded matching name keeps both private libraries and their active choices', async (t) => {
  const p = await setup(t);
  await button(p, 'Designer');
  await duplicate(p, 'Private');
  await button(p, 'Save and use');
  await button(p, 'Designer');
  await button(p, 'Sheet');
  await duplicate(p, 'Log');
  await button(p, 'Save and use');
  const original = (await profiles(p)).characters[0].designs;
  await p.reload();
  p.once('dialog', (d) => d.accept());
  await saveCharacter(p, 'EXAMPLE');
  const saved = (await profiles(p)).characters[0];
  assert.equal(saved.skills[0].modifier, 7);
  assert.deepEqual(saved.designs, original);
});

const scope = (p) => p.getByLabel('Template library');
const picker = (p) => p.getByLabel('Design template');
const summaryChoice = (p) => p.getByLabel('Summary template', { exact: true });
const load = async (p) => {
  await button(p, 'Load');
  await button(p, 'Load character');
};

test('global use is a snapshot, private copies survive global deletion and drafts stay separate', async (t) => {
  const p = await setup(t, 320);
  await button(p, 'Designer');
  assert.equal(await scope(p).inputValue(), 'character');
  await duplicate(p, 'Campaign');
  await renameBlock(p, 'character', 'Private');
  await button(p, 'Save and use');
  const before = await profiles(p);
  await button(p, 'Designer');
  await scope(p).selectOption('global');
  await duplicate(p, 'Campaign');
  await renameBlock(p, 'character', 'Shared');
  for (const width of [320, 375, 829, 830, 930]) {
    await p.setViewportSize({ width, height: 740 });
    const tops = await p
      .locator('.template-tools button')
      .evaluateAll((buttons) => buttons.map((b) => b.getBoundingClientRect().top));
    assert.equal(new Set(tops).size, 1);
    assert.ok(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          Array.from(
            document.querySelectorAll(
              '.library-tools, .template-tools, .design-card, .income-input-pane:not([hidden])',
            ),
          ).every((el) => el.scrollWidth <= el.clientWidth + 1),
      ),
    );
  }
  await button(p, 'Save and use');
  assert.deepEqual(await profiles(p), before);
  assert.equal(await summaryChoice(p).locator('option:checked').innerText(), 'Global · Campaign');
  await button(p, 'Generate Summary');
  assert.match(await p.locator('.output-pre').innerText(), /Shared/);
  await button(p, 'Designer');
  assert.match(await p.locator('.formatted').innerText(), /^Private/);
  await scope(p).selectOption('global');
  await button(p, 'Copy to character');
  assert.equal(await scope(p).inputValue(), 'character');
  assert.equal(await p.getByLabel('New template name').inputValue(), 'Campaign (copy)');
  assert.deepEqual(await profiles(p), before);
  await button(p, 'Save and use');
  await button(p, 'Designer');
  await renameBlock(p, 'character', 'Unsaved');
  await scope(p).selectOption('global');
  assert.match(await p.locator('.formatted').innerText(), /^Shared/);
  p.once('dialog', (d) => d.accept());
  await button(p, 'Delete');
  assert.equal((await readGlobal(p, 'summary')).active, 'Default');
  await scope(p).selectOption('character');
  assert.match(await p.locator('.formatted').innerText(), /^Unsaved/);
  await button(p, 'Undo');
  await button(p, 'Earn Income');
  await p.reload();
  await load(p);
  assert.equal(await summaryChoice(p).inputValue(), 'Campaign (copy)');
  await button(p, 'Designer');
  assert.match(await p.locator('.formatted').innerText(), /^Shared/);
  await picker(p).selectOption('Campaign');
  assert.match(await p.locator('.formatted').innerText(), /^Private/);
});

test('corrupt and stale global formats cannot be overwritten and Use once stays temporary', async (t) => {
  const p = await openPage(t, 375);
  await p.evaluate((key) => localStorage.setItem(key, 'broken'), globalKey('summary'));
  await p.reload();
  await button(p, 'Designer');
  await duplicate(p, 'Recovery');
  await button(p, 'Save and use');
  await p.getByText(/Cannot read global summary/).waitFor();
  assert.equal(await p.getByLabel('New template name').inputValue(), 'Recovery');
  await button(p, 'Use once');
  assert.equal(await p.evaluate((key) => localStorage.getItem(key), globalKey('summary')), 'broken');
  await button(p, 'Designer');
  await button(p, 'Sheet');
  await duplicate(p, 'Ledger');
  await button(p, 'Save template');
  const fromAnotherTab = await readGlobal(p, 'sheet');
  fromAnotherTab.active = 'Ledger';
  await p.evaluate(
    ([key, value]) => localStorage.setItem(key, JSON.stringify(value)),
    [globalKey('sheet'), fromAnotherTab],
  );
  await duplicate(p, 'Keep me');
  await button(p, 'Save and use');
  await p.getByText(/changed in another tab/).waitFor();
  assert.equal(await p.getByLabel('New template name').inputValue(), 'Keep me');
  await button(p, 'Use once');
  assert.deepEqual(await readGlobal(p, 'sheet'), fromAnotherTab);
  assert.equal(await profiles(p), null);
});

test('loaded characters can use global templates at capacity without writing or sharing private layouts', async (t) => {
  const p = await setup(t, 375);
  const full = await profiles(p);
  const collection = full.characters[0].designs.summary;
  for (let i = 1; i <= 9; i++)
    collection.templates.push({ ...collection.templates[0], name: 'Private ' + i });
  collection.active = 'Private 9';
  await p.evaluate(
    (data) => localStorage.setItem('pf2e-earn-income.characters.v2', JSON.stringify(data)),
    full,
  );
  await load(p);
  await button(p, 'Designer');
  await scope(p).selectOption('global');
  await p.getByText(/Character limit of 10/).waitFor();
  assert.ok(await p.getByRole('button', { name: 'Copy to character' }).isDisabled());
  await renameBlock(p, 'character', 'Temporary');
  await button(p, 'Use once');
  assert.equal(await readGlobal(p, 'summary'), null);
  assert.deepEqual(await profiles(p), full);
  await load(p);
  assert.equal(await summaryChoice(p).inputValue(), 'Private 9');
  await p.getByLabel('Character Name').fill('Different');
  await button(p, 'Designer');
  assert.equal(await picker(p).locator('option').count(), 1);
  await duplicate(p, 'Public');
  await button(p, 'Save and use');
  assert.deepEqual(await profiles(p), full);
  assert.equal((await readGlobal(p, 'summary')).templates.length, 2);
  await button(p, 'Save');
  const next = await profiles(p);
  assert.equal(next.characters[1].designs.summary.active, 'Public');
  assert.deepEqual(next.characters[0], full.characters[0]);
});

test('updating a legacy character keeps its customized sheet choices out of Global', async (t) => {
  const p = await openPage(t, 375);
  const layout = loadUtility('sheetLayout').defaultSheetLayout();
  layout[0].label = 'Historical job';
  const saved = {
    name: 'Legacy',
    skills: [{ name: 'Lore', modifier: 2, proficiency: 'trained', experienced: false }],
    selectedSkill: 0,
    sheetTemplates: [
      { name: 'Default', layout },
      { name: 'Private', layout },
    ],
    activeSheetTemplate: 'Private',
  };
  const original = JSON.stringify({ app: 'pf2e-earn-income', version: 1, characters: [saved] });
  await p.evaluate((raw) => localStorage.setItem('pf2e-earn-income.characters.v1', raw), original);
  await button(p, 'Designer');
  await button(p, 'Sheet');
  await duplicate(p, 'Global only');
  await button(p, 'Save and use');
  p.once('dialog', (d) => d.accept());
  await saveCharacter(p, 'Legacy');
  const updated = (await profiles(p)).characters[0];
  assert.deepEqual(updated.sheetTemplates, saved.sheetTemplates);
  assert.equal(updated.activeSheetTemplate, 'Private');
  assert.equal(updated.designs, undefined);
  assert.equal(await p.evaluate(() => localStorage.getItem('pf2e-earn-income.characters.v1')), original);
  await button(p, 'Designer');
  await button(p, 'Sheet');
  assert.equal(await picker(p).inputValue(), 'Private');
  assert.equal(await p.locator('.sheet-preview-label').first().innerText(), 'Historical job');
  await scope(p).selectOption('global');
  assert.equal(await picker(p).inputValue(), 'Global only');
});
