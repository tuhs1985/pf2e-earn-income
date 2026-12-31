import { after, before } from 'node:test';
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

export const button = (scope, name) => scope.getByRole('button', { name, exact: true }).click();
export async function openPage(t, width = 860) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, timezoneId: 'America/New_York' });
  t.after(() => page.close());
  page.setDefaultTimeout(4000);
  await page.addInitScript(() => {
    window.copies = [];
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          window.copies.push(text);
        },
      },
    });
  });
  await page.goto(server.resolvedUrls.local[0]);
  return page;
}

export async function setup(t, width) {
  const page = await openPage(t, width);
  await page.getByLabel('Character Name').fill('Example');
  await page.getByLabel('Skill name').fill('Lore');
  await page.getByLabel('Skill modifier', { exact: true }).fill('9');
  await button(page, 'Save');
  await page.getByLabel('Start Date').fill('2026-12-01');
  await page.getByLabel('Days', { exact: true }).fill('1');
  await page.getByLabel('d20 face').fill('10');
  return page;
}

export async function sheet(page) {
  await button(page, 'Generate Summary');
  await button(page, 'Sheet row');
  return page.locator('.output-section');
}
export async function renameBlock(page, id, value) {
  await page.locator('.block-list [data-reorder-id="' + id + '"] .field-button').click();
  const label = page.getByRole('dialog').getByRole('textbox').first();
  await label.fill(value);
  await button(page, 'Apply');
}
