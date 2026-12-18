import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, exampleBoard, makeBoardDir, openBoard } from './helpers.mjs';

let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(data) {
  return openBoard(browser, await makeBoardDir(data));
}
const visible = (page, sel) => page.locator(sel).isVisible();

test('questions stage renders', async () => {
  const data = await exampleBoard();
  const page = await open(data);
  await page.locator('#stage-questions').waitFor();
  assert.equal(await visible(page, '#stage-questions'), true);
  for (const s of ['draft', 'working', 'done']) assert.equal(await visible(page, `#stage-${s}`), false);
  assert.equal(await page.locator('.q').count(), data.questions.length);
  const rec = page.locator('.q').first().locator('.opt.rec');
  assert.equal(await rec.count(), 1);
  assert.equal(await rec.getAttribute('data-label'), '옆에서 보기');
  assert.equal(await rec.getByText('추천').isVisible(), true);
  for (const q of await page.locator('.q').all()) assert.equal(await q.locator('.own').count(), 1);
  assert.equal((await page.locator('#steps .now').textContent()).trim(), '질문');
  assert.equal(await page.locator('#message').textContent(), data.message);
});

test('draft stage renders', async () => {
  const data = await exampleBoard();
  data.stage = 'draft';
  const page = await open(data);
  await page.locator('#stage-draft').waitFor();
  assert.equal(await visible(page, '#stage-questions'), false);
  assert.equal(await page.locator('.rule').count(), data.draft.rules.length);
  assert.equal((await page.locator('#rules-title').textContent()).trim(), data.draft.rulesTitle);
  assert.equal(await page.locator('.screen').count(), data.draft.screens.length);
  assert.match(await page.locator('#draft-version').textContent(), /초안 1/);
  assert.equal(await visible(page, '#fix'), false);
  await page.locator('#ans-no').click();
  assert.equal(await visible(page, '#fix'), true);
  await page.locator('#ans-yes').click();
  assert.equal(await visible(page, '#fix'), false);
  assert.equal((await page.locator('#steps .now').textContent()).trim(), '초안');
});

test('working stage renders', async () => {
  const data = await exampleBoard();
  data.stage = 'working';
  data.message = '만들고 있어요';
  const page = await open(data);
  await page.locator('#stage-working').waitFor();
  assert.equal(await page.locator('#message').textContent(), '만들고 있어요');
  assert.equal((await page.locator('#steps .now').textContent()).trim(), '작업 시작');
});

test('done stage renders', async () => {
  const data = await exampleBoard();
  data.stage = 'done';
  let page = await open(data);
  await page.locator('#stage-done').waitFor();
  const items = await page.locator('#stage-done li').allTextContents();
  assert.deepEqual(items, data.report.items);
  assert.match(await page.locator('#stage-done').textContent(), /game\/index\.html/);
  assert.equal(await page.locator('#stage-done svg').count(), 1);
  assert.equal(await page.locator('#stage-done img').count(), 0);

  data.report.image = 'report.png';
  page = await open(data);
  await page.locator('#stage-done').waitFor();
  assert.equal(await page.locator('#stage-done img').getAttribute('src'), 'report.png');
});

test('english strings', async () => {
  const data = await exampleBoard();
  data.lang = 'en';
  const page = await open(data);
  await page.locator('#stage-questions').waitFor();
  assert.equal((await page.locator('#steps .now').textContent()).trim(), 'Questions');
  assert.equal((await page.locator('#copy').textContent()).trim(), 'Copy answers');
});

test('waiting screen when data missing', async () => {
  const page = await open(null);
  await page.getByText('Claude가 보드를 준비하고 있어요').waitFor();
  for (const s of ['questions', 'draft', 'working', 'done']) assert.equal(await visible(page, `#stage-${s}`), false);
});

test('free-text question renders input only', async () => {
  const data = await exampleBoard();
  const page = await open(data);
  const q = page.locator('.q[data-id="more"]');
  await q.waitFor();
  assert.equal(await q.locator('.opt').count(), 0);
  assert.equal(await q.locator('.own').count(), 1);
});
