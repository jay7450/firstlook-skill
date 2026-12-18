import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, exampleBoard, makeBoardDir, writeData, openBoard } from './helpers.mjs';

let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

const msg = page => page.locator('#message').textContent();

async function start(data) {
  const dir = await makeBoardDir(data);
  const page = await openBoard(browser, dir, { clock: true });
  return { dir, page };
}

test('new round re-renders after 30s', async () => {
  const data = await exampleBoard();
  const { dir, page } = await start(data);
  await page.locator('#stage-questions').waitFor();
  await writeData(dir, { ...data, round: 2, message: '두 번째 라운드' });
  await page.clock.fastForward(29000);
  await page.waitForTimeout(200);
  assert.equal(await msg(page), data.message);
  await page.clock.fastForward(1500);
  await page.getByText('두 번째 라운드').waitFor({ timeout: 3000 });
  assert.equal(await page.evaluate(() => window.__lastRound), 2);
});

test('same round keeps selections', async () => {
  const data = await exampleBoard();
  const { dir, page } = await start(data);
  const opt = page.locator('.q[data-id="style"] .opt[data-label="픽셀 도트"]');
  await opt.click();
  await page.locator('.q[data-id="style"] .own').fill('눈은 더 크게');
  await writeData(dir, { ...data, message: '같은 라운드 다른 글' });
  await page.clock.fastForward(31000);
  await page.waitForTimeout(300);
  assert.match(await opt.getAttribute('class'), /\bsel\b/);
  assert.equal(await page.locator('.q[data-id="style"] .own').inputValue(), '눈은 더 크게');
  assert.equal(await msg(page), data.message);
});

test('check now reloads immediately', async () => {
  const data = await exampleBoard();
  const { dir, page } = await start(data);
  await page.locator('#stage-questions').waitFor();
  await writeData(dir, { ...data, round: 2, message: '바로 확인' });
  await page.locator('#check-now').click();
  await page.getByText('바로 확인').waitFor({ timeout: 3000 });
});

test('bad data keeps last board', async () => {
  const data = await exampleBoard();
  const { dir, page } = await start(data);
  await page.locator('#stage-questions').waitFor();
  await writeData(dir, 'window.BOARD = {round: 2, ');
  await page.clock.fastForward(31000);
  await page.waitForTimeout(300);
  assert.equal(await msg(page), data.message);
  assert.equal(await page.locator('#stage-questions').isVisible(), true);
  // The broken data file's own SyntaxError is expected; the board's code must not throw.
  const own = page.errors.filter(e => !/SyntaxError/.test(String(e)));
  assert.equal(own.length, 0, own.map(String).join('\n'));
  await writeData(dir, { ...data, round: 2, message: '고친 데이터' });
  await page.clock.fastForward(31000);
  await page.getByText('고친 데이터').waitFor({ timeout: 3000 });
});

test('waiting screen picks up data', async () => {
  const { dir, page } = await start(null);
  await page.getByText('Claude가 보드를 준비하고 있어요').waitFor();
  await writeData(dir, await exampleBoard());
  await page.clock.fastForward(31000);
  await page.locator('#stage-questions').waitFor({ timeout: 3000 });
});

test('stale script tags do not pile up', async () => {
  const data = await exampleBoard();
  const { page } = await start(data);
  await page.locator('#stage-questions').waitFor();
  for (let i = 0; i < 4; i++) { await page.clock.fastForward(30000); await page.waitForTimeout(100); }
  const n = await page.evaluate(() => document.querySelectorAll('script[src^="board-data.js"]').length);
  assert.ok(n <= 1, `found ${n} data script tags`);
});

test('broken first file shows a data error note', async () => {
  const { dir, page } = await start(null);
  await writeData(dir, "window.BOARD = {round: 1, svg: 'it's broken'};");
  await page.locator('#check-now').click();
  await page.locator('#data-error').waitFor({ timeout: 3000 });
  await writeData(dir, await exampleBoard());
  await page.locator('#check-now').click();
  await page.locator('#stage-questions').waitFor({ timeout: 3000 });
  assert.equal(await page.locator('#data-error').isVisible(), false);
});

test('data that throws while rendering is retried', async () => {
  const data = await exampleBoard();
  const { dir, page } = await start({ ...data, questions: { a: 1 } });
  await page.locator('#data-error').waitFor({ timeout: 3000 });
  assert.equal(await page.evaluate(() => window.__lastRound), undefined);
  await writeData(dir, data);
  await page.clock.fastForward(31000);
  await page.locator('.q').first().waitFor({ timeout: 3000 });
  assert.equal(await page.locator('#data-error').isVisible(), false);
});

test('returning to the tab reloads at once', async () => {
  const data = await exampleBoard();
  const { dir, page } = await start(data);
  await page.locator('#stage-questions').waitFor();
  await writeData(dir, { ...data, round: 2, message: '포커스로 갱신' });
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await page.getByText('포커스로 갱신').waitFor({ timeout: 3000 });
  await writeData(dir, { ...data, round: 3, message: '보이면 갱신' });
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await page.getByText('보이면 갱신').waitFor({ timeout: 3000 });
});
