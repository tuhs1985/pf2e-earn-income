import test from 'node:test';
import assert from 'node:assert/strict';
import { button, setup, openPage } from './fixtures.mjs';

test('New isolates an empty draft, suggests labels and commits one undoable line', async (t) => {
  const p = await setup(t, 375);
  await button(p, 'Designer');
  const rows = p.locator('.block-row');
  const count = await rows.count();
  await button(p, 'New');
  assert.equal(await rows.count(), 0);
  await button(p, 'Cancel');
  assert.equal(await rows.count(), count);
  await button(p, 'New');
  await p.getByLabel('New template name').fill('Compact');
  await button(p, 'Add line');
  const dialog = p.getByRole('dialog');
  const field = dialog.getByLabel('Field 1', { exact: true });
  const caption = dialog.getByLabel('Line label');
  assert.equal(await field.inputValue(), '');
  assert.ok(await dialog.getByRole('button', { name: 'Apply' }).isDisabled());
  await field.selectOption('character');
  assert.equal(await caption.inputValue(), 'Character');
  await caption.fill('');
  await field.selectOption('skill');
  assert.equal(await caption.inputValue(), '');
  await button(dialog, '+ Field');
  await p.waitForFunction(() => document.activeElement.getAttribute('aria-label') === 'Field 2');
  await dialog.getByLabel('Field 2', { exact: true }).selectOption('description');
  assert.equal(await dialog.locator('.part-choice:visible').count(), 1);
  await dialog.getByText('Formatting', { exact: true }).last().click();
  await dialog.getByRole('combobox', { name: 'Separator', exact: true }).selectOption('custom');
  const sep = dialog.getByRole('textbox', { name: 'Custom separator' });
  await sep.focus();
  await p.keyboard.type(' :: ');
  assert.equal(await sep.inputValue(), ' :: ');
  await dialog.getByRole('textbox', { name: 'Before', exact: true }).fill('(');
  await dialog.getByRole('textbox', { name: 'After', exact: true }).fill(')');
  const preview = dialog.locator('.row-sample');
  assert.equal(await preview.innerText(), 'Smithing Lore :: (Repairing armor)');
  await dialog.getByRole('combobox', { name: 'Sample', exact: true }).selectOption('Missing values');
  assert.equal(await preview.innerText(), 'Smithing Lore');
  await dialog.getByText('Line formatting').click();
  await dialog.getByLabel('Display as').selectOption('heading');
  await button(dialog, 'Apply');
  assert.equal(await rows.count(), 1);
  await button(p, 'Undo');
  assert.equal(await rows.count(), 0);
  await button(p, 'Add line');
  await button(dialog, '+ Text');
  await p.waitForFunction(() => document.activeElement.classList.contains('part-text'));
  await p.keyboard.type('Campaign recap');
  assert.equal(await dialog.locator('.part-text').inputValue(), 'Campaign recap');
  assert.equal(await dialog.locator('fieldset').count(), 1);
  await dialog.getByText('Line formatting').click();
  await dialog.getByLabel('Display as').selectOption('heading');
  await button(dialog, 'Apply');
  await button(p, 'Save template');
  await p.getByText('Saved Compact.').waitFor();
  assert.equal(await p.locator('.design-in-use').innerText(), 'In use: Default');
  await button(p, 'Discord Markdown');
  assert.equal(await p.locator('.designer .output-pre').innerText(), '## Campaign recap');
  await p.getByLabel('Design template').selectOption('Default');
  assert.equal(await rows.count(), count);
  await p.getByLabel('Design template').selectOption('Compact');
  assert.equal(await rows.count(), 1);
});

test('editing legacy lines preserves their style, custom separators and exact output', async (t) => {
  const p = await openPage(t, 930);
  await button(p, 'Designer');
  await button(p, 'Discord Markdown');
  const preview = p.locator('.designer .output-pre');
  const before = await preview.innerText();
  for (const edit of await p.locator('.field-button').all()) {
    await edit.click();
    await button(p, 'Apply');
    assert.equal(await preview.innerText(), before);
  }
  await button(p, 'Edit Task Level Attempted:');
  await button(p, 'Edit value 2');
  await p.locator('dialog summary:visible').first().click();
  assert.equal(await p.getByRole('textbox', { name: 'Custom separator' }).inputValue(), ' Level ');
  await p.getByRole('textbox', { name: 'Custom separator' }).fill('change');
  await p.keyboard.press('Escape');
  await p.waitForFunction(
    () => document.activeElement.getAttribute('aria-label') === 'Edit Task Level Attempted:',
  );
  assert.equal(await preview.innerText(), before);
});

test('numeric and blank cells, missing samples and mobile dialog boundaries', async (t) => {
  const p = await openPage(t, 320);
  await button(p, 'Designer');
  await button(p, 'Sheet');
  await button(p, 'New');
  await button(p, 'Add blank column');
  await button(p, 'Add column');
  const dialog = p.getByRole('dialog');
  const field = dialog.getByLabel('Field 1', { exact: true });
  await field.selectOption('rollTotal');
  await dialog.getByLabel('Negative value').check();
  const preview = dialog.locator('.row-sample');
  assert.match(await preview.innerText(), /-23/);
  await dialog.getByRole('combobox', { name: 'Sample', exact: true }).selectOption('Missing values');
  assert.match(await preview.innerText(), /Empty cell/);
  await field.selectOption('manualAdjustment');
  assert.equal(await preview.locator('span').innerText(), '0');
  await dialog.getByLabel('Column header').fill('Custom');
  await field.selectOption('income');
  assert.equal(await dialog.getByLabel('Column header').inputValue(), 'Custom');
  await button(dialog, '+ Text');
  await dialog.getByLabel('Literal text', { exact: true }).fill('gp');
  await dialog.locator('summary:visible').first().click();
  for (const width of [320, 375, 829, 830, 930, 375]) {
    await p.setViewportSize({ width, height: width === 829 ? 390 : 670 });
    assert.ok(
      await dialog.evaluate((el) =>
        [el, el.querySelector('.composer-body'), document.documentElement].every(
          (x) => x.scrollWidth <= x.clientWidth + 1,
        ),
      ),
    );
    assert.ok(
      await dialog.locator('footer').evaluate((el) => el.getBoundingClientRect().bottom <= innerHeight),
    );
    assert.equal(await dialog.getByLabel('Literal text', { exact: true }).inputValue(), 'gp');
  }
  await button(dialog, 'Remove value 2');
  assert.ok(await dialog.getByLabel('Negative value').isChecked());
  await button(dialog, 'Apply');
  const cells = p.locator('.designer .sheet-preview-value');
  assert.equal(await cells.count(), 2);
  assert.equal(await cells.first().innerText(), '');
  assert.match(await cells.last().innerText(), /^-/);
});

test('a temporary design cannot silently replace a saved template', async (t) => {
  const p = await setup(t, 830);
  await button(p, 'Designer');
  await button(p, 'New');
  await button(p, 'Add line');
  await p.getByLabel('Field 1', { exact: true }).selectOption('skill');
  await button(p, 'Apply');
  await button(p, 'Use once');
  const read = () => p.evaluate(() => JSON.stringify(localStorage));
  const before = await read();
  await button(p, 'Designer');
  let prompt;
  p.once('dialog', async (d) => {
    prompt = d.message();
    await d.dismiss();
  });
  await button(p, 'Save template');
  assert.match(prompt, /Replace Default/);
  assert.equal(await read(), before);
  assert.equal(await p.locator('.block-row').count(), 1);
});

test('dialog Undo groups typing separately from the layout and Remove returns focus', async (t) => {
  const p = await openPage(t, 375);
  await button(p, 'Designer');
  const count = await p.locator('.block-row').count();
  await button(p, 'Edit Character:');
  const dialog = p.getByRole('dialog');
  const caption = dialog.getByLabel('Line label');
  await caption.selectText();
  await p.keyboard.type('Hero');
  await button(dialog, '+ Text');
  await button(dialog, 'Undo');
  assert.equal(await dialog.locator('fieldset').count(), 1);
  assert.equal(await caption.inputValue(), 'Hero');
  await button(dialog, 'Undo');
  assert.equal(await caption.inputValue(), 'Character:');
  await button(dialog, 'Remove');
  await p.waitForFunction(() => document.activeElement.classList.contains('row-label'));
  assert.equal(await p.locator('.block-row').count(), count - 1);
  await button(p, 'Undo');
  assert.equal(await p.locator('.block-row').count(), count);
  assert.ok(await p.getByRole('button', { name: 'Undo', exact: true }).isDisabled());
});
