import assert from 'node:assert/strict';
import { test } from 'node:test';
import { button, setup, sheet, renameBlock } from './fixtures.mjs';

test('switching a stale template cannot undo an import, and Load recovers', async (t) => {
  const page = await setup(t);
  const output = await sheet(page);
  await button(output, 'Edit columns');
  await button(page, 'Duplicate template');
  await page.getByLabel('New template name').fill('Local');
  await button(page, 'Save and use');
  const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('pf2e-earn-income.characters.v2')));
  const backup = await read();
  const profile = backup.characters[0];
  profile.designs.sheet.templates[1].name = profile.designs.sheet.active = 'Imported';
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByLabel('Import character backup').setInputFiles({
    name: 'backup.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup)),
  });
  await page.getByText(/Imported 1 character/).waitFor();
  const selector = page.getByLabel('Sheet template', { exact: true });
  await selector.selectOption('Default');
  assert.deepEqual(await read(), backup);
  await page.getByText(/load.*again/i).waitFor();
  await button(output, 'Edit columns');
  await button(page, 'Save template');
  assert.deepEqual(await read(), backup);
  page.once('dialog', (dialog) => dialog.accept());
  await button(page, 'Delete');
  await button(page, 'Earn Income');
  assert.deepEqual(await read(), backup);
  await button(page, 'Load');
  await button(page, 'Load character');
  await sheet(page);
  assert.equal(await selector.inputValue(), 'Imported');
  await selector.selectOption('Default');
  assert.equal((await read()).characters[0].designs.sheet.active, 'Default');
});

test('edits clear generated output and the next payout reflects manual counts', async (t) => {
  const page = await setup(t, 375);
  await button(page, 'Manual Counts');
  const count = (name) => page.getByLabel(name, { exact: true });
  await count('Successes').fill('1');
  for (const [input, value] of [
    [page.getByPlaceholder('Bob the Barbarian'), 'Updated'],
    [page.getByPlaceholder(/Tell big/), 'Updated job'],
    [count('Discord Rolls Link'), 'https://example.org/roll'],
    [count('Critical Successes'), '0'],
    [count('Critical Failures'), '0'],
    [count('Failures'), '0'],
    [count('Successes'), '0'],
  ]) {
    const output = await sheet(page);
    await input.fill(value);
    assert.equal(await output.count(), 0);
  }
  await count('Failures').fill('1');
  await button(page, 'Generate Summary');
  assert.match(await page.locator('pre').innerText(), /Updated[\s\S]*1 × Failures[\s\S]*1 cp/);
});

test('Enter in sheet text fields leaves the clipboard and calculator alone', async (t) => {
  const page = await setup(t);
  const output = await sheet(page);
  await button(output, 'Edit columns');
  await button(page, 'Duplicate template');
  await page.evaluate(() =>
    document.addEventListener('submit', () => {
      window.submitted = true;
    }),
  );
  for (const name of ['New template name', 'Column header']) {
    if (name === 'Column header') await button(page, 'Edit Activity');
    const field = page.getByLabel(name, { exact: true });
    await field.fill('Draft');
    await field.press('Enter');
    assert.equal(await page.evaluate(() => !!window.submitted), false);
    assert.equal(await page.evaluate(() => window.copies.length), 1);
  }
});

test('Negative retains an already negative adjustment in preview and copy', async (t) => {
  const page = await setup(t, 375);
  await page.getByLabel('Manual Adj.').fill('-3');
  const output = await sheet(page);
  await button(output, 'Edit columns');
  await page.getByLabel('Show DC Adjustment').check();
  await page.getByLabel('Negative DC Adjustment').check();
  await button(page, 'Use once');
  assert.equal(await page.locator('.sheet-preview-value').last().innerText(), '-3');
  await button(output, 'Copy sheet row');
  assert.equal(await page.evaluate(() => window.copies.at(-1).split('\t').at(-1)), '-3');
  for (const width of [375, 320, 829, 830, 860, 1280, 375]) {
    await page.setViewportSize({ width, height: 800 });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      true,
      String(width),
    );
    const clipped = await page
      .locator('.output-section button')
      .evaluateAll((buttons) =>
        buttons
          .filter(
            (button) =>
              button.scrollWidth > button.clientWidth + 1 || button.scrollHeight > button.clientHeight + 1,
          )
          .map((button) => button.getAttribute('aria-label') || button.textContent),
      );
    assert.deepEqual(clipped, [], `Clipped editor controls at ${width}px`);
    assert.equal(await page.locator('.sheet-preview-value').last().innerText(), '-3');
  }
});

test('copied TSV and preview agree for default and customized column order', async (t) => {
  const page = await setup(t, 375);
  await page.getByLabel('Description').fill('=Job');
  await page.getByLabel('Difficulty').selectOption('2');
  const output = await sheet(page);
  const labels = output.locator('.sheet-preview-label');
  const cells = output.locator('.sheet-preview-value');
  const lastCopy = () => page.evaluate(() => window.copies.at(-1));
  const headers =
    'Activity\tDate\tCharacter\tDescription\tStatus\tTask Level\tDC Mod\tDC\tAssured?\tRoll Result';
  const row = "Earn Income\t2026-12-01\tExample\t'=Job\tSuccess (Roll 19)\t0\tHard\t16\tFALSE\t19";
  assert.equal((await labels.allTextContents()).join('\t'), headers);
  assert.equal((await cells.allTextContents()).join('\t'), row);
  await button(output, 'Copy with headers');
  assert.equal(await lastCopy(), headers + '\n' + row);

  await button(output, 'Edit columns');
  await renameBlock(page, '0', 'Job');
  await button(page, 'Move Date up');
  await page.getByLabel('Show Income (gp)').check();
  await page.getByLabel('Negative Income (gp)').check();
  await button(page, 'Add blank column');
  await button(page, 'Use once');
  const customHeaders =
    'Date\tJob\tCharacter\tDescription\tStatus\tTask Level\tDC Mod\tDC\tAssured?\tRoll Result\tIncome (gp)\t';
  const customRow =
    "2026-12-01\tEarn Income\tExample\t'=Job\tSuccess (Roll 19)\t0\tHard\t16\tFALSE\t19\t-0.05\t";
  assert.equal((await cells.allTextContents()).join('\t'), customRow);
  await button(output, 'Copy sheet row');
  assert.equal(await lastCopy(), customRow);
  await button(output, 'Copy with headers');
  assert.equal(await lastCopy(), customHeaders + '\n' + customRow);
});
