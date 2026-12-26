import assert from 'node:assert/strict';
import { buffer } from 'node:stream/consumers';
import { test } from 'node:test';
import { button, openPage, setup, sheet, renameBlock } from './fixtures.mjs';

async function loadCharacter(page) {
  await button(page, 'Load');
  await button(page, 'Load character');
}

async function overwrite(page, confirm) {
  let prompt;
  page.once('dialog', async (dialog) => {
    prompt = dialog.message();
    if (confirm) await dialog.accept();
    else await dialog.dismiss();
  });
  await button(page, 'Save');
  assert.match(prompt, /Overwrite saved character: Example/);
}

test('multi-skill saves respect overwrite and round-trip with the active sheet template', async (t) => {
  const page = await setup(t);
  const level = page.getByLabel('Level', { exact: true });
  await level.fill('12');
  await overwrite(page, false);
  await loadCharacter(page);
  assert.equal(await level.inputValue(), '');

  await level.fill('12');
  await button(page, 'Add Skill');
  await page.getByLabel('Skill name').fill('Sailing Lore');
  await page.getByLabel('Skill modifier', { exact: true }).fill('19+1[item]');
  await page.getByLabel('Proficiency').selectOption('master');
  await overwrite(page, true);

  const output = await sheet(page);
  await button(output, 'Edit columns');
  await button(page, 'Duplicate template');
  await page.getByLabel('New template name').fill('Campaign');
  await renameBlock(page, '0', 'Job');
  await button(page, 'Save and use');

  async function verifySavedCharacter(view) {
    await loadCharacter(view);
    assert.equal(await view.getByLabel('Level', { exact: true }).inputValue(), '12');
    assert.equal(await view.getByLabel('Skill Used').inputValue(), '1');
    assert.equal(await view.getByLabel('Skill name').inputValue(), 'Sailing Lore');
    assert.equal(await view.getByLabel('Skill modifier', { exact: true }).inputValue(), '19+1[item]');
    assert.equal(await view.getByLabel('Proficiency').inputValue(), 'master');
    await view.getByLabel('Start Date').fill('2026-12-01');
    await view.getByLabel('Days', { exact: true }).fill('1');
    await view.getByLabel('d20 face').fill('10');
    await sheet(view);
    assert.equal(await view.getByLabel('Sheet template', { exact: true }).inputValue(), 'Campaign');
    assert.equal(await view.locator('.sheet-preview-label').first().innerText(), 'Job');
    await view.getByLabel('Skill Used').selectOption('0');
    assert.equal(await view.getByLabel('Skill name').inputValue(), 'Lore');
    assert.equal(await view.getByLabel('Skill modifier', { exact: true }).inputValue(), '9');
  }

  await page.reload();
  await verifySavedCharacter(page);
  const downloaded = page.waitForEvent('download');
  await button(page, 'Export');
  const backup = await downloaded;
  const data = await buffer(await backup.createReadStream());
  const other = await openPage(t, 375);
  await other.getByLabel('Import character backup').setInputFiles({
    name: backup.suggestedFilename(),
    mimeType: 'application/json',
    buffer: data,
  });
  await other.getByText(/Imported 1 character/).waitFor();
  await verifySavedCharacter(other);
});

test('each pair of dates and days works across Eastern daylight saving and resets cleanly', async (t) => {
  const page = await openPage(t, 375);
  const start = page.getByLabel('Start Date');
  const days = page.getByLabel('Days', { exact: true });
  const end = page.getByLabel('End Date');
  const values = () => Promise.all([start, days, end].map((field) => field.inputValue()));
  assert.deepEqual(await values(), ['', '', '']);
  for (const [first, second] of [
    [start, days],
    [days, end],
    [start, end],
  ]) {
    for (const field of [first, second]) {
      await field.fill(field === start ? '2026-03-07' : field === end ? '2026-03-09' : '3');
    }
    assert.deepEqual(await values(), ['2026-03-07', '3', '2026-03-09']);
    await button(page, 'Clear Dates');
    assert.deepEqual(await values(), ['', '', '']);
  }
  await end.fill('2026-11-02');
  await days.fill('3');
  assert.deepEqual(await values(), ['2026-10-31', '3', '2026-11-02']);
  await start.fill('2026-11-01');
  assert.deepEqual(await values(), ['2026-11-01', '3', '2026-11-03']);
});

test('resizing retains drafts, sheet edits and separate pane scrolling', async (t) => {
  const page = await setup(t);
  const description = 'Downtime job '.repeat(50).trim();
  await page.getByLabel('Description', { exact: true }).fill(description);
  const output = await sheet(page);
  await button(output, 'Edit columns');
  await renameBlock(page, '0', 'Unsaved title');
  const header = page.getByRole('button', { name: 'Edit name Unsaved title', exact: true });
  const saved = () => page.evaluate(() => localStorage.getItem('pf2e-earn-income.characters.v2'));
  const original = await saved();
  assert.ok(original);
  for (const width of [860, 375, 830, 829, 1280, 320, 860]) {
    await page.setViewportSize({ width, height: 560 });
    const layout = await page.evaluate(() => {
      const [left, right] = document.querySelectorAll('.designer > section');
      const scroll = () => [left.scrollTop, right.scrollTop, window.scrollY];
      window.scrollTo(0, 0);
      left.scrollTop = right.scrollTop = 0;
      left.scrollTop = 40;
      const afterLeft = scroll();
      right.scrollTop = 60;
      return {
        afterLeft,
        afterRight: scroll(),
        pageScroll: document.documentElement.scrollHeight > innerHeight,
        overflow: [document.documentElement, left, right].some((el) => el.scrollWidth > el.clientWidth),
      };
    });
    const wide = width >= 830;
    assert.deepEqual(
      layout,
      {
        afterLeft: wide ? [40, 0, 0] : [0, 0, 0],
        afterRight: wide ? [40, 60, 0] : [0, 0, 0],
        pageScroll: !wide,
        overflow: false,
      },
      String(width),
    );
    assert.equal(await page.locator('form textarea').inputValue(), description);
    assert.equal(
      await page.getByRole('button', { name: 'Sheet', exact: true }).getAttribute('aria-pressed'),
      'true',
    );
    assert.equal(await header.innerText(), 'Unsaved title');
    assert.equal(await page.locator('.designer .sheet-preview-label').first().innerText(), 'Unsaved title');
    assert.equal(await page.locator('.designer .sheet-preview-value').first().innerText(), 'Earn Income');
    assert.equal(await saved(), original);
  }
  await button(page, 'Use once');
  assert.equal(await page.getByLabel('d20 face').inputValue(), '10');
  assert.equal(
    await page.getByRole('textbox', { name: 'Description', exact: true }).inputValue(),
    description,
  );
});

test('instructions are keyboard accessible above both panes', async (t) => {
  const page = await openPage(t);
  const toggle = page.locator('.instructions-toggle');
  const details = page.locator('#instructions-content details');
  for (const width of [375, 860]) {
    await page.setViewportSize({ width, height: 800 });
    await toggle.press('Enter');
    assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
    assert.deepEqual(await details.locator('summary').allTextContents(), [
      'Character & saves',
      'Downtime & difficulty',
      'Checks & manual results',
      'Summary & sheet row',
      'Designer & templates',
    ]);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Space');
    assert.equal(await details.first().getAttribute('open'), '');
    const header = await page.locator('.workspace-header').boundingBox();
    const [left, right] = await page.locator('.income-workspace > section').all();
    const input = await left.boundingBox();
    const results = await right.boundingBox();
    assert.ok(header.y + header.height <= Math.min(input.y, results.y));
    assert.equal(header.x, input.x);
    assert.equal(header.x + header.width, results.x + results.width);
    await toggle.press('Space');
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(await details.count(), 0);
  }
});

test('downtime adjustments affect the DC while earnings follow task level', async (t) => {
  const page = await setup(t);
  await page.getByLabel('Days', { exact: true }).fill('3');
  await page.getByLabel('Task Level').fill('3');
  await page.getByLabel('Difficulty').selectOption('2');
  await page.getByLabel('Manual Adj.').fill('-1');
  await button(page, 'Generate Summary');
  const summary = await page.locator('pre').innerText();
  assert.match(summary, /12\/01 - 12\/03/);
  assert.match(summary, /Level 3; \*\*DC\*\* 19/);
  assert.match(summary, /3 × Successes \(Roll 19\)/);
  assert.match(summary, /Money Earned:\*\* 1 gp, 5 sp/);
  await page.getByLabel('Manual Adj.').fill('0');
  assert.equal(await page.locator('pre').count(), 0);
  await button(page, 'Generate Summary');
  assert.match(await page.locator('pre').innerText(), /3 × Failures \(Roll 19\)[\s\S]*2 sp, 4 cp/);
});

test('manual counts validate totals and preserve both drafts across mode changes', async (t) => {
  const page = await setup(t, 375);
  const successes = page.getByLabel('Successes', { exact: true });
  const apply = page.getByLabel('Apply one result to all downtime days');
  await page.getByLabel('Days', { exact: true }).fill('3');
  await button(page, 'Manual Counts');
  await successes.fill('1');
  await button(page, 'Generate Summary');
  assert.match(await page.getByRole('alert').innerText(), /must equal the number of downtime days/);
  await apply.check();
  assert.equal(await page.getByRole('alert').count(), 0);
  await button(page, 'Generate Summary');
  assert.match(
    await page.locator('pre').innerText(),
    /One result applied to all 3 downtime days[\s\S]*1 sp, 5 cp/,
  );
  await button(page, 'Check List');
  assert.equal(await page.locator('pre').count(), 0);
  assert.equal(await page.getByLabel('d20 face').inputValue(), '10');
  await button(page, 'Manual Counts');
  assert.equal(await successes.inputValue(), '1');
  assert.ok(await apply.isChecked());
  await page.getByLabel('Failures', { exact: true }).fill('1');
  await button(page, 'Generate Summary');
  assert.match(await page.getByRole('alert').innerText(), /exactly one result field/);
});

test('failed storage writes keep the saved character and the current draft intact', async (t) => {
  const page = await setup(t);
  const level = page.getByLabel('Level', { exact: true });
  await level.fill('7');
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error('Storage is full');
    };
  });
  await overwrite(page, true);
  await page.getByText('Storage is full').waitFor();
  assert.equal(await level.inputValue(), '7');
  await loadCharacter(page);
  assert.equal(await level.inputValue(), '');
  await page.getByLabel('Character Name').click();
  assert.ok(await page.getByLabel('Character Name').evaluate((field) => field === document.activeElement));
});
