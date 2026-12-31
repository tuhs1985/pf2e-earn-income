import test from 'node:test';
import assert from 'node:assert/strict';
import { button, setup, openPage } from './fixtures.mjs';

const names = (page) =>
  page
    .locator('.block-list .reorder-list > [data-reorder-id]')
    .evaluateAll((rows) => rows.map((row) => row.dataset.reorderId));
async function drag(page, source, target, after = true) {
  const from = await source.boundingBox(),
    to = await target.boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, after ? to.y + to.height - 2 : to.y + 2, { steps: 8 });
}
test('grips delay changes until drop, support Undo, restore focus and cancel cleanly', async (t) => {
  const p = await openPage(t, 930);
  await button(p, 'Designer');
  const grips = p.locator('.block-list .drag-grip');
  assert.ok((await grips.count()) > 1);
  const before = await names(p);
  const rows = p.locator('.block-list .reorder-list > [data-reorder-id]');
  await drag(p, grips.nth(0), rows.nth(2));
  assert.deepEqual(await names(p), before);
  assert.equal(await p.locator('.block-list [data-drag-source=true]').count(), 1);
  assert.equal(await p.locator('.block-list [data-drop-before=true]').count(), 1);
  await p.mouse.up();
  assert.deepEqual((await names(p)).slice(0, 3), [before[1], before[2], before[0]]);
  assert.equal(
    await p.evaluate(() => document.activeElement.closest('[data-reorder-id]').dataset.reorderId),
    before[0],
  );
  await button(p, 'Undo');
  assert.deepEqual(await names(p), before);
  await drag(p, grips.nth(2), rows.nth(0), false);
  await p.keyboard.press('Escape');
  await p.mouse.up();
  assert.deepEqual(await names(p), before);
});
test('save actions distinguish persisted selection from temporary guest output', async (t) => {
  const p = await setup(t, 375);
  await button(p, 'Designer');
  await button(p, 'Duplicate template');
  await p.getByLabel('New template name').fill('Compact');
  await button(p, 'Save template');
  assert.equal(await p.getByLabel('Design template').inputValue(), 'Compact');
  await p.getByText('In use: Default', { exact: true }).waitFor();
  await button(p, 'Save and use');
  await p.reload();
  await button(p, 'Load');
  await button(p, 'Load character');
  await button(p, 'Designer');
  await p.getByText('In use: Compact', { exact: true }).waitFor();
  await button(p, 'Files');
  assert.ok(await p.getByRole('button', { name: 'Export layout', exact: true }).isVisible());
});
test('grip tap, outside release, lost capture and movement from row content do not reorder', async (t) => {
  const p = await openPage(t, 930);
  await button(p, 'Designer');
  const before = await names(p);
  const grip = p.locator('.block-list .drag-grip').first();
  await grip.click();
  await drag(p, grip, p.locator('.block-list [data-reorder-id]').nth(2));
  await p.mouse.move(920, 100);
  await p.mouse.up();
  assert.deepEqual(await names(p), before);
  await drag(p, grip, p.locator('.block-list [data-reorder-id]').nth(2));
  await grip.evaluate((el) => {
    if (el.hasPointerCapture(1)) el.releasePointerCapture(1);
  });
  await p.mouse.up();
  assert.deepEqual(await names(p), before);
  const row = p.locator('.block-list [data-reorder-id]').first();
  const box = await row.locator('.row-name').boundingBox();
  await p.mouse.move(box.x + box.width - 2, box.y + box.height - 2);
  await p.mouse.down();
  await p.mouse.move(box.x, box.y + 120, { steps: 5 });
  await p.mouse.up();
  assert.deepEqual(await names(p), before);
  assert.equal(await p.getByRole('button', { name: 'Undo', exact: true }).isDisabled(), true);
});

test('touch and pen reorder columns in both directions and retain arrows', async (t) => {
  const p = await openPage(t, 930);
  await button(p, 'Designer');
  await button(p, 'Sheet');
  const before = await names(p);
  const cdp = await p.context().newCDPSession(p);
  const rows = p.locator('.block-list .reorder-list > [data-reorder-id]');
  const grips = p.locator('.block-list .drag-grip');
  const a = await grips.nth(0).boundingBox(),
    b = await rows.nth(2).boundingBox();
  const start = { x: a.x + a.width / 2, y: a.y + a.height / 2 },
    end = { x: b.x + 10, y: b.y + b.height - 2 };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
  for (let i = 1; i <= 8; i++)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: start.x + ((end.x - start.x) * i) / 8, y: start.y + ((end.y - start.y) * i) / 8 }],
    });
  assert.deepEqual(await names(p), before);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert.deepEqual((await names(p)).slice(0, 3), [before[1], before[2], before[0]]);
  const from = await grips.nth(2).boundingBox(),
    to = await rows.nth(0).boundingBox();
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mousePressed',
    x: from.x + 12,
    y: from.y + 12,
    button: 'left',
    buttons: 1,
    clickCount: 1,
    pointerType: 'pen',
  });
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mouseMoved',
    x: to.x + 10,
    y: to.y + 2,
    buttons: 1,
    pointerType: 'pen',
  });
  await cdp.send('Input.dispatchMouseEvent', {
    type: 'mouseReleased',
    x: to.x + 10,
    y: to.y + 2,
    button: 'left',
    buttons: 0,
    clickCount: 1,
    pointerType: 'pen',
  });
  assert.deepEqual(await names(p), before);
  await p.getByRole('button', { name: 'Move Activity down', exact: true }).press('Enter');
  assert.deepEqual((await names(p)).slice(0, 2), [before[1], before[0]]);
  await button(p, 'Undo');
  assert.deepEqual(await names(p), before);
});

test('component grips preserve cancel and commit as one undoable edit', async (t) => {
  const p = await openPage(t, 930);
  await button(p, 'Designer');
  await p.setViewportSize({ width: 930, height: 1400 });
  await button(p, 'Edit Task Level Attempted:');
  const parts = p.locator('dialog .part-list > fieldset');
  const before = await parts.locator('.part-choice').evaluateAll((xs) => xs.map((x) => x.value));
  await drag(p, parts.nth(0).locator('.drag-grip'), parts.nth(2));
  await p.mouse.up();
  assert.deepEqual(await parts.locator('.part-choice').evaluateAll((xs) => xs.map((x) => x.value)), [
    before[1],
    before[2],
    before[0],
  ]);
  await button(p, 'Cancel');
  assert.equal(await p.getByRole('button', { name: 'Undo', exact: true }).isDisabled(), true);
  await p.waitForFunction(
    () => document.activeElement.getAttribute('aria-label') === 'Edit Task Level Attempted:',
  );
  await button(p, 'Edit name Task Level Attempted:');
  assert.deepEqual(await parts.locator('.part-choice').evaluateAll((xs) => xs.map((x) => x.value)), before);
  await drag(p, parts.nth(2).locator('.drag-grip'), parts.nth(0), false);
  await p.mouse.up();
  await button(p, 'Apply');
  await button(p, 'Undo');
  await button(p, 'Edit Task Level Attempted:');
  assert.deepEqual(await parts.locator('.part-choice').evaluateAll((xs) => xs.map((x) => x.value)), before);
});
test('edge dragging reaches the last position at 830px without scrolling preview', async (t) => {
  const p = await openPage(t, 830);
  await button(p, 'Designer');
  await button(p, 'Sheet');
  const before = await names(p);
  const root = p.locator('.block-list .reorder-list');
  const grip = root.locator('.drag-grip').first();
  const pane = p.locator('.designer .income-input-pane');
  const preview = p.locator('.designer .income-results-pane');
  const pos = await grip.boundingBox(),
    bounds = await pane.boundingBox();
  const originalPreview = await preview.evaluate((el) => el.scrollTop);
  await p.mouse.move(pos.x + 12, pos.y + 12);
  await p.mouse.down();
  await p.mouse.move(pos.x + 12, bounds.y + bounds.height - 8, { steps: 10 });
  await p.waitForFunction(() => {
    const pane = document.querySelector('.designer .income-input-pane');
    return pane.scrollTop > pane.scrollHeight - pane.clientHeight - 3;
  });
  const last = await root.locator(':scope > [data-reorder-id]').last().boundingBox();
  await p.mouse.move(last.x + 30, Math.min(last.y + last.height - 2, bounds.y + bounds.height - 3));
  await p.mouse.up();
  const actions = await p.getByRole('button', { name: 'Save and use', exact: true }).boundingBox();
  assert.ok(actions.y >= bounds.y && actions.y + actions.height <= bounds.y + bounds.height);
  assert.equal((await names(p)).at(-1), before[0]);
  assert.equal(await preview.evaluate((el) => el.scrollTop), originalPreview);
  await button(p, 'Undo');
  assert.deepEqual(await names(p), before);
  const bottomGrip = root.locator('.drag-grip').last();
  await bottomGrip.scrollIntoViewIfNeeded();
  const bottom = await bottomGrip.boundingBox();
  await p.mouse.move(bottom.x + 12, bottom.y + 12);
  await p.mouse.down();
  await p.mouse.move(bottom.x + 12, bounds.y + 8, { steps: 10 });
  await p.waitForFunction(() => document.querySelector('.designer .income-input-pane').scrollTop === 0);
  const first = await root.locator(':scope > [data-reorder-id]').first().boundingBox();
  await p.mouse.move(first.x + 12, first.y + 2);
  await p.mouse.up();
  assert.equal((await names(p))[0], before.at(-1));
  assert.equal(await preview.evaluate((el) => el.scrollTop), originalPreview);
  await button(p, 'Undo');
  assert.deepEqual(await names(p), before);
});

test('at 829px edge dragging scrolls the page and outside release cancels', async (t) => {
  const p = await openPage(t, 829);
  await button(p, 'Designer');
  await button(p, 'Sheet');
  const before = await names(p);
  const grip = p.locator('.block-list .drag-grip').first();
  await grip.scrollIntoViewIfNeeded();
  const start = await p.evaluate(() => scrollY);
  const box = await grip.boundingBox();
  await p.mouse.move(box.x + 12, box.y + 12);
  await p.mouse.down();
  await p.mouse.move(box.x + 12, 790, { steps: 10 });
  await p.waitForFunction((start) => scrollY > start + 50, start);
  await p.mouse.move(825, 20);
  await p.mouse.up();
  assert.deepEqual(await names(p), before);
  assert.equal(await p.getByRole('button', { name: 'Undo', exact: true }).isDisabled(), true);
});

test('Use once and Save and use failure preserve stored layouts and other tab edits', async (t) => {
  const p = await setup(t, 930);
  const read = () => p.evaluate(() => localStorage.getItem('pf2e-earn-income.characters.v2'));
  const original = await read();
  await button(p, 'Designer');
  await p.getByLabel('Show Character:', { exact: true }).uncheck();
  await button(p, 'Sheet');
  await p.getByLabel('Show Activity', { exact: true }).uncheck();
  p.once('dialog', (d) => d.dismiss());
  await button(p, 'Use once');
  assert.equal(await p.getByRole('button', { name: 'Save and use', exact: true }).isVisible(), true);
  await p.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error('No space');
    };
  });
  p.on('dialog', (d) => d.accept());
  await button(p, 'Save and use');
  await p.getByText('No space', { exact: true }).waitFor();
  assert.equal(await read(), original);
  assert.equal(await p.getByLabel('Show Activity', { exact: true }).isChecked(), false);
});
test('guest can use a layout temporarily, and saving cannot report false success', async (t) => {
  const p = await openPage(t, 375);
  await button(p, 'Designer');
  await button(p, 'Duplicate template');
  await p.getByLabel('New template name').fill('Guest');
  await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new Error('Storage full')}});
  await button(p, 'Save and use');
  await p.getByText('Storage full', { exact: true }).waitFor();
  assert.equal(await p.getByLabel('New template name').inputValue(), 'Guest');
  await button(p, 'Use once');
  assert.equal(await p.getByLabel('Character Name').isVisible(), true);
  assert.equal(await p.evaluate(() => localStorage.getItem('pf2e-earn-income.characters.v2')), null);
  await button(p, 'Designer');
  await p.getByText('In use: Temporary layout', { exact: true }).waitFor();
});

test('in-place drop and pointer cancellation leave Undo disabled', async (t) => {
  const p = await openPage(t, 930);
  await button(p, 'Designer');
  const before = await names(p),
    grip = p.locator('.block-list .drag-grip').first();
  const box = await grip.boundingBox();
  await p.mouse.move(box.x + 12, box.y + 12);
  await p.mouse.down();
  await p.mouse.move(box.x + 20, box.y + 12);
  await p.mouse.up();
  assert.deepEqual(await names(p), before);
  const row = p.locator('.block-list [data-reorder-id]').nth(2);
  await drag(p, grip, row);
  await p.evaluate(() => window.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1 })));
  await p.mouse.up();
  assert.deepEqual(await names(p), before);
  assert.equal(await p.getByRole('button', { name: 'Undo', exact: true }).isDisabled(), true);
});
test('template chooser and Files share the main navigation in both modes', async (t) => {
  const p = await openPage(t, 930);
  const nav = p.getByRole('navigation', { name: 'Workspace' });
  assert.equal(await nav.locator('select').count(), 1);
  assert.equal(await nav.getByRole('button', { name: 'Files', exact: true }).count(), 1);
  await button(p, 'Designer');
  assert.equal(await nav.getByLabel('Design template').count(), 1);
  assert.equal(await p.locator('.design-card select[aria-label="Design template"]').count(), 0);
  for (const width of [375, 930]) {
    await p.setViewportSize({ width, height: 800 });
    const mode = await nav.getByRole('button', { name: 'Designer', exact: true }).boundingBox();
    const chooser = await nav.locator('select').boundingBox();
    assert.ok(width < 830 ? chooser.y >= mode.y + mode.height : Math.abs(mode.y - chooser.y) < 3);
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  }
});
test('calculator header Files stages an imported layout without saving or generating',async t=>{
  const p=await setup(t,375);
  const saved=await p.evaluate(()=>localStorage.getItem('pf2e-earn-income.characters.v2'));
  await button(p.getByRole('navigation',{name:'Workspace'}),'Files');
  await p.getByLabel('Layout file',{exact:true}).setInputFiles({
    name:'summary.json',mimeType:'application/json',
    buffer:Buffer.from(JSON.stringify({app:'pf2e-earn-income',version:2,kind:'summary',
      layout:[{id:'import',label:'Hero:',enabled:true,parts:[{key:'character'}]}]}))
  });
  await p.getByRole('heading',{name:'Template designer',exact:true}).waitFor();
  assert.equal(await p.locator('.formatted').innerText(),'Hero: Kosta');
  assert.equal(await p.getByLabel('Design template').inputValue(),'');
  assert.equal(await p.evaluate(()=>localStorage.getItem('pf2e-earn-income.characters.v2')),saved);
  assert.equal(await p.evaluate(()=>window.copies.length),0);
  await button(p,'Use once');await button(p,'Generate Summary');
  assert.equal(await p.locator('.output-pre').innerText(),'**Hero:** Example');
});
