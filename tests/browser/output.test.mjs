import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

let server, browser;
before(async () => {
  server = await createServer({ server: { host: '127.0.0.1', port: 0, open: false } });
  await server.listen();
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
});
after(async () => {
  await browser?.close();
  await server?.close();
});

const button = (scope, name) => scope.getByRole('button', { name, exact: true }).click();
async function setup(t, width = 860) {
  const page = await browser.newPage({ viewport: { width, height: 800 } });
  t.after(() => page.close());
  page.setDefaultTimeout(4000);
  await page.addInitScript(() => {
    window.copies = [];
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async text => { window.copies.push(text); } }
    });
  });
  await page.goto(server.resolvedUrls.local[0]);
  await page.getByPlaceholder('Bob the Barbarian').fill('Example');
  await page.getByLabel('Skill name').fill('Lore');
  await page.getByLabel('Skill modifier', { exact: true }).fill('9');
  await button(page, 'Save');
  await page.locator('input[type=date]').first().fill('2026-12-01');
  await page.getByPlaceholder('7', { exact: true }).fill('1');
  await page.getByLabel('d20 face').fill('10');
  return page;
}

async function sheet(page) {
  await button(page, 'Generate Summary');
  await button(page, 'Sheet row');
  return page.locator('.output-section');
}

test('switching a stale template cannot undo an import, and Load recovers', async t => {
  const page = await setup(t);
  const output = await sheet(page);
  await button(output, 'New');
  await page.getByLabel('New template name').fill('Local');
  await button(output, 'Save');
  const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('pf2e-earn-income.characters.v1')));
  const backup = await read();
  const profile = backup.characters[0];
  profile.sheetTemplates[1].name = profile.activeSheetTemplate = 'Imported';
  page.once('dialog', dialog => dialog.accept());
  await page.getByLabel('Import character backup').setInputFiles({
    name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup))
  });
  await page.getByText(/Imported 1 character/).waitFor();
  const selector = page.getByLabel('Sheet template', { exact: true });
  await selector.selectOption('Default');
  assert.deepEqual(await read(), backup);
  await output.getByText(/load.*again/i).waitFor();
  await button(output, 'Edit columns');
  await button(output, 'Save');
  assert.deepEqual(await read(), backup);
  page.once('dialog', dialog => dialog.accept());
  await button(output, 'Delete');
  assert.deepEqual(await read(), backup);
  await button(page, 'Load');
  await button(page, 'Load character');
  await sheet(page);
  assert.equal(await selector.inputValue(), 'Imported');
  await selector.selectOption('Default');
  assert.equal((await read()).characters[0].activeSheetTemplate, 'Default');
});

test('edits clear generated output and the next payout reflects manual counts', async t => {
  const page = await setup(t, 375);
  await button(page, 'Manual Counts');
  const count = name => page.getByLabel(name, { exact: true });
  await count('Successes').fill('1');
  for (const [input, value] of [
    [page.getByPlaceholder('Bob the Barbarian'), 'Updated'],
    [page.getByPlaceholder(/Tell big/), 'Updated job'],
    [count('Discord Rolls Link'), 'https://example.org/roll'],
    [count('Critical Successes'), '0'], [count('Critical Failures'), '0'],
    [count('Failures'), '0'], [count('Successes'), '0']
  ]) {
    const output = await sheet(page);
    await input.fill(value);
    assert.equal(await output.count(), 0);
  }
  await count('Failures').fill('1');
  await button(page, 'Generate Summary');
  assert.match(await page.locator('pre').innerText(), /Updated[\s\S]*1 × Failures[\s\S]*1 cp/);
});

test('Enter in sheet text fields leaves the clipboard and calculator alone', async t => {
  const page = await setup(t);
  const output = await sheet(page);
  await button(output, 'Edit columns');
  await button(output, 'New');
  await page.evaluate(() => document.addEventListener('submit', () => { window.submitted = true; }));
  for (const name of ['New template name', 'Header 0']) {
    const field = page.getByLabel(name, { exact: true });
    await field.fill('Draft');
    await field.press('Enter');
    assert.equal(await page.evaluate(() => !!window.submitted), false);
    assert.equal(await page.evaluate(() => window.copies.length), 1);
  }
});

test('Negative retains an already negative adjustment in preview and copy', async t => {
  const page = await setup(t, 375);
  await page.getByLabel('Manual Adj.').fill('-3');
  const output = await sheet(page);
  await button(output, 'Edit columns');
  await page.getByLabel('Show DC Adjustment').check();
  await page.getByLabel('Negative DC Adjustment').check();
  assert.equal(await page.locator('.sheet-preview-value').last().innerText(), '-3');
  await button(output, 'Copy sheet row');
  assert.equal(await page.evaluate(() => window.copies.at(-1).split('\t').at(-1)), '-3');
  for (const width of [375, 320, 829, 830, 860, 1280, 375]) {
    await page.setViewportSize({ width, height: 800 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, String(width));
    assert.equal(await page.locator('.sheet-preview-value').last().innerText(), '-3');
  }
});
