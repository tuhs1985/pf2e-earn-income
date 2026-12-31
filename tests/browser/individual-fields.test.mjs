import test from 'node:test';
import assert from 'node:assert/strict';
import { button, setup } from './fixtures.mjs';
const groups = ['Character', 'Activity', 'Downtime', 'Difficulty', 'Checks', 'Earnings', 'Text'];
test('both designers group every choice once and retain help and repeated values', async (t) => {
  const p = await setup(t, 375);
  await button(p, 'Designer');
  for (const mode of ['Summary', 'Sheet']) {
    await button(p, mode);
    await button(p, mode === 'Summary' ? 'Add line' : 'Add column');
    const field = p.getByLabel('Field 1', { exact: true });
    assert.deepEqual(await field.locator('optgroup').evaluateAll((xs) => xs.map((x) => x.label)), groups);
    const choices = await field.locator('option').evaluateAll((xs) => xs.map((x) => x.value));
    assert.equal(choices.length, 39);
    assert.equal(new Set(choices).size, 39);
    await field.selectOption('difficultyAdjustment');
    await field.press('ArrowDown');
    assert.equal(await field.inputValue(), 'manualAdjustment');
    await field.selectOption('baseDC');
    await field.click();
    await p.keyboard.press('ArrowDown');
    await p.keyboard.press('Enter');
    assert.equal(await field.inputValue(), 'difficultyName');
    const touch = await p.context().newCDPSession(p);
    const box = await field.boundingBox();
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + 12, y: box.y + 12 }],
    });
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await p.keyboard.press('Escape');
    await field.selectOption('characterLevel');
    assert.match(await p.locator('dialog .field-help').first().innerText(), /6/);
    await button(p, '+ Field');
    await p.getByLabel('Field 2', { exact: true }).selectOption('characterLevel');
    assert.equal(await field.locator('option:checked').innerText(), 'Character level');
    for (const width of [320, 375, 930]) {
      await p.setViewportSize({ width, height: 850 });
      assert.ok(await p.locator('dialog').evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
    }
    await button(p, 'Cancel');
  }
});
test('real calculator components render, copy and roundtrip in saved templates', async (t) => {
  const p = await setup(t, 930);
  await p.getByLabel('Level', { exact: true }).fill('6');
  await p.getByLabel('Skill modifier', { exact: true }).fill('9+1[item]');
  await p.getByLabel('Difficulty').selectOption('2');
  await p.getByLabel('Manual Adj.').fill('-1');
  await p.getByLabel('Modifier override', { exact: true }).fill('12-1[penalty]');
  await p.getByLabel('d20 face').fill('20');
  p.once('dialog', (d) => d.accept());
  await button(p, 'Save');
  await button(p, 'Generate Summary');
  await button(p, 'Sheet row');
  await button(p, 'Edit columns');
  await button(p, 'Duplicate template');
  await p.getByLabel('New template name').fill('Components');
  await button(p, 'Add column');
  await p.getByLabel('Column header', { exact: true }).fill('Modifier');
  await p.getByLabel('Field 1', { exact: true }).selectOption('effectiveModifier');
  await button(p, 'Apply');
  await p.getByLabel('Negative Modifier').check();
  await button(p, 'Save and use');
  await button(p, 'Copy sheet row');
  assert.equal(await p.evaluate(() => window.copies.at(-1).split('\t').at(-1)), '-11');
  const backup = await p.evaluate(() => JSON.parse(localStorage.getItem('pf2e-earn-income.characters.v2')));
  const layout = backup.characters[0].designs.sheet.templates.find((t) => t.name === 'Components').layout;
  assert.equal(layout.at(-1).parts[0].key, 'effectiveModifier');
  await button(p, 'Edit columns');
  await p.getByLabel('Negative Modifier').uncheck();
  const fieldData = [
    ['characterLevel', '6'],
    ['skillModifierExpression', '9+1[item]'],
    ['skillModifierTotal', '10'],
    ['baseDC', '14'],
    ['difficultyAdjustment', '2'],
    ['manualAdjustment', '-1'],
    ['d20Face', '20'],
    ['naturalDieStatus', 'Natural 20'],
    ['checkMethod', 'd20 + modifier'],
  ];
  for (const [key, expected] of fieldData) {
    const rows = p.locator('.block-list [data-reorder-id]');
    await rows.last().locator('.field-button').click();
    await p.getByLabel('Field 1', { exact: true }).selectOption(key);
    await button(p, 'Apply');
    await button(p, 'Use once');
    const value = await p.locator('.sheet-preview-value').last().innerText();
    assert.equal(value, expected, key);
    await button(p, 'Edit columns');
  }
  await button(p, 'Summary');
  await button(p, 'Add line');
  await p.getByLabel('Field 1', { exact: true }).selectOption('outcomeOnly');
  await button(p, 'Apply');
  await button(p, 'Use once');
  assert.ok((await p.locator('.output-pre').innerText()).endsWith('Critical success'));
});
