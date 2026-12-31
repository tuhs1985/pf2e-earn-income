import test from 'node:test';
import assert from 'node:assert/strict';
import { button, openPage, setup, renameBlock } from './fixtures.mjs';

test('guest can design before generating, undo and leave without copying', async (t) => {
  const page = await openPage(t, 375);
  await button(page, 'Designer');
  await page.getByLabel('Sample character').fill('<img src=x>');
  assert.ok((await page.locator('.formatted').innerText()).includes('<img src=x>'));
  assert.equal(await page.locator('.formatted img').count(), 0);
  await button(page, 'Duplicate Character:');
  await button(page, 'Undo');
  await button(page, 'Use once');
  assert.equal(await page.getByLabel('Character Name').inputValue(), '');
  assert.equal(await page.evaluate(() => window.copies.length), 0);
});

test('Summary and Sheet drafts stay separate and plain output copies real data', async (t) => {
  const page = await setup(t);
  await button(page, 'Designer');
  await renameBlock(page, 'character', 'Hero');
  await button(page, 'Sheet');
  await button(page, 'Summary');
  await button(page, 'Plain text');
  await button(page, 'Use once');
  await button(page, 'Generate Summary');
  const result = await page.locator('.output-pre').innerText();
  assert.match(result, /^Hero Example/);
  assert.doesNotMatch(result, /\*\*/);
  assert.equal(await page.evaluate(() => window.copies.at(-1)), result);
});
test('composite columns follow the sample, apply to the real row and copy safely', async (t) => {
  const p = await setup(t, 320);
  await p.getByLabel('Description', { exact: true }).fill('Repairing armor');
  await button(p, 'Generate Summary');
  await button(p, 'Sheet row');
  await button(p, 'Edit columns');
  await button(p, 'Edit Description');
  await button(p, '+ Field');
  await p.getByLabel('Field 2', { exact: true }).selectOption('skill');
  await button(p, 'Move value 2 up');
  await button(p, 'Edit value 2');
  await p.locator('dialog summary:visible').first().click();
  await p.getByLabel('Separator').selectOption(' — ');
  await button(p, 'Apply');
  const preview = p.locator('.designer .sheet-preview-value').nth(3);
  assert.equal(await preview.innerText(), 'Smithing Lore — Repairing armor');
  await p.getByLabel('Sample skill').fill('');
  assert.equal(await preview.innerText(), 'Repairing armor');
  await button(p, 'Reset sample');
  await button(p, 'Edit Description');
  await p.getByLabel('Field 1', { exact: true }).selectOption('literal');
  await p.getByLabel('Literal text', { exact: true }).fill('discard me');
  await button(p, 'Cancel');
  assert.equal(await preview.innerText(), 'Smithing Lore — Repairing armor');
  await button(p, 'Preview ↓');
  await button(p, '↑ Editor');
  await button(p, 'Use once');
  assert.equal(await p.evaluate(() => window.copies.length), 1);
  await button(p, 'Copy sheet row');
  assert.equal(await p.evaluate(() => window.copies.at(-1).split('\t')[3]), 'Lore — Repairing armor');
});

test('layout import, cancellation and failed save preserve edits and stored profiles', async (t) => {
  const p = await setup(t);
  const read = () => p.evaluate(() => localStorage.getItem('pf2e-earn-income.characters.v2'));
  const before = await read();
  await button(p, 'Designer');
  const input = p.getByLabel('Layout file');
  const file = (data) =>
    input.setInputFiles({
      name: 'layout.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(data)),
    });
  await file({ version: 500 });
  await p.getByText(/Invalid summary layout/).waitFor();
  await file({
    app: 'pf2e-earn-income',
    kind: 'summary',
    version: 2,
    layout: [{ id: 'x', label: 'Hero', enabled: true, parts: [{ key: 'character' }] }],
  });
  await p.getByText(/Imported for preview/).waitFor();
  assert.equal(await p.locator('.formatted').innerText(), 'Hero Kosta');
  assert.equal(await read(), before);
  p.once('dialog', (d) => d.dismiss());
  await button(p, 'Earn Income');
  await button(p, 'Undo');
  assert.match(await p.locator('.formatted').innerText(), /Money Earned/);
  await renameBlock(p, 'character', 'Name');
  await p.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error('Storage is full');
    };
  });
  p.once('dialog', (d) => d.accept());
  await button(p, 'Save template');
  await p.getByText('Storage is full').waitFor();
  assert.equal(await read(), before);
  assert.match(await p.locator('.formatted').innerText(), /^Name Kosta/);
});
test('a named Summary survives reload and its layout download excludes both sample and character data', async (t) => {
  const p = await setup(t, 410);
  await button(p, 'Designer');
  await button(p, 'Duplicate template');
  await p.getByLabel('New template name').fill('Short');
  await p.getByLabel('Sample character').fill('Private sample');
  await renameBlock(p, 'character', 'Hero:');
  await button(p, 'Save template');
  const download = p.waitForEvent('download');
  await button(p, 'Files');
  await button(p, 'Export layout');
  const stream = await (await download).createReadStream();
  let text = '';
  for await (const chunk of stream) text += chunk;
  assert.doesNotMatch(text, /Private sample|Example|2026-12-01|discord.com/);
  assert.equal(JSON.parse(text).layout[0].label, 'Hero:');
  await button(p, 'Save and use');
  await p.reload();
  await button(p, 'Load');
  await button(p, 'Load character');
  await button(p, 'Designer');
  assert.equal(await p.getByLabel('Design template').inputValue(), 'Short');
  await button(p, 'Sheet');
  assert.equal(await p.getByLabel('Design template').inputValue(), 'Default');
  await p.getByLabel('Sample link').fill('https://discord.com/' + 'a'.repeat(300));
  await p.getByLabel('Show Discord roll link').check();
  for (const width of [320, 375, 410, 829, 830, 860, 1280]) {
    await p.setViewportSize({ width, height: 700 });
    assert.equal(
      await p.evaluate(() =>
        [document.documentElement, ...document.querySelectorAll('.designer section,.designer button')].every(
          (el) => el.scrollWidth <= el.clientWidth + 1,
        ),
      ),
      true,
      String(width),
    );
  }
});

test('calculator and Designer keep the same navigation and accessible instructions', async (t) => {
  const page = await openPage(t);
  for (const width of [320, 375, 860, 1280]) {
    await page.setViewportSize({ width, height: 740 });
    const nav = page.getByRole('navigation', { name: 'Workspace' });
    const header = await nav.boundingBox();
    await button(nav, 'Designer');
    assert.deepEqual(await nav.boundingBox(), header);
    await button(page, 'Show Instructions');
    await page.getByText('Designer & templates', { exact: true }).waitFor();
    await button(page, 'Hide Instructions');
    await button(nav, 'Earn Income');
    assert.deepEqual(await nav.boundingBox(), header);
  }
});
test('each field explains its output and optional values in both designers', async (t) => {
  const page = await openPage(t, 320);
  await button(page, 'Designer');
  for (const mode of ['Summary', 'Sheet']) {
    await button(page, mode);
    await button(page, mode === 'Summary' ? 'Add line' : 'Add column');
    const field = page.getByLabel('Field 1', { exact: true });
    const help = page.locator('dialog .field-help').first();
    assert.ok(await field.getAttribute('aria-describedby'));
    assert.equal(await field.getAttribute('aria-describedby'), await help.getAttribute('id'));
    const descriptions = new Set();
    const options = await field.locator('option:enabled').evaluateAll((items) => items.map((item) => item.value));
    for (const key of options) {
      await field.selectOption(key);
      const text = await help.innerText();
      assert.ok(text.length > 15 && !descriptions.has(text), key);
      descriptions.add(text);
      if (key === 'rollTotal') assert.match(text, /blank/i);
      if (key === 'endDate') assert.ok(text.includes(mode === 'Summary' ? '12/05' : '2026-12-05'));
      if (key === 'income') assert.match(text, /1\.7/);
      if (key === 'money') assert.match(text, /1 gp, 7 sp/);
    }
    await button(page, '+ Field');
    await page.getByLabel('Field 2', { exact: true }).selectOption('dcMod');
    assert.match(await page.locator('dialog .field-help').last().innerText(), /manual/i);
    for (const width of [320, 375, 860]) {
      await page.setViewportSize({ width, height: 740 });
      assert.ok(await page.locator('dialog').evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    }
    await button(page, 'Cancel');
  }
});
