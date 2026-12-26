import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const { version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url)));
const file = process.argv[2] ? pathToFileURL(process.argv[2])
  : new URL(`../releases/pf2e-earn-income-v${version}.html`, import.meta.url);
await readFile(file);
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' });
try {
  const page = await browser.newPage({ offline: true, viewport: { width: 375, height: 800 } });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => {
    if (request.url() !== file.href && !request.url().startsWith('data:')) errors.push(request.url());
  });
  await page.goto(file.href);
  await page.getByLabel('Character Name').fill('Offline');
  await page.getByLabel('Skill name').fill('Lore');
  await page.getByLabel('Skill modifier', { exact: true }).fill('9');
  await page.getByLabel('Start Date').fill('2026-12-01');
  await page.getByLabel('Days', { exact: true }).fill('1');
  await page.getByLabel('d20 face').fill('10');
  await page.getByRole('button', { name: 'Generate Summary' }).click();
  assert.match(await page.locator('pre').innerText(), /Offline[\s\S]*Roll 19[\s\S]*5 cp/);
  await page.getByRole('button', { name: 'Sheet row', exact: true }).click();
  assert.equal(await page.locator('.sheet-preview-value').first().innerText(), 'Earn Income');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await page.getByRole('button', { name: 'Edit columns' }).click();
  await page.getByRole('button', { name: 'Add blank column' }).click();
  await page.getByRole('button', { name: 'Use once' }).click();
  assert.equal(await page.locator('.sheet-preview-value').last().textContent(), '');
  assert.deepEqual(errors, []);
  console.log('Verified standalone HTML offline', file.href);
} finally {
  await browser.close();
}
