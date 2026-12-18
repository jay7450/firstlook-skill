import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium, exampleBoard, makeBoardDir, openBoard } from './helpers.mjs';

let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(data, opts = {}) {
  const page = await openBoard(browser, await makeBoardDir(data), opts);
  await page.locator(`#stage-${data.stage}`).waitFor();
  return page;
}
const answer = page => page.evaluate(() => window.buildAnswerText());
const q = (page, id) => page.locator(`.q[data-id="${id}"]`);
const pick = (page, id, label) => q(page, id).locator(`.opt[data-label="${label}"]`).click();

test('question answer text', async () => {
  const data = await exampleBoard();
  data.round = 3;
  data.questions = data.questions.slice(0, 3);
  const page = await open(data);
  await pick(page, 'view', '옆에서 보기');
  await pick(page, 'style', '둥글고 귀여운 그림');
  await q(page, 'style').locator('.own').fill('눈은 더 크게');
  assert.equal(await answer(page), [
    '[보드 답변 · 질문 라운드 3]',
    '- 화면은 어느 쪽에서 볼까요?: 옆에서 보기',
    '- 고양이는 어떤 느낌일까요?: 둥글고 귀여운 그림, (직접) 눈은 더 크게',
    '- 게임은 언제 끝날까요?: (비움)',
  ].join('\n'));
});

test('multi select joins with comma', async () => {
  const data = await exampleBoard();
  const page = await open(data);
  await pick(page, 'end', '60초 시간 제한');
  await pick(page, 'end', '목숨 3개');
  assert.match(await answer(page), /^- 게임은 언제 끝날까요\?: 목숨 3개, 60초 시간 제한$/m);
});

test('free-text answer line', async () => {
  const data = await exampleBoard();
  const page = await open(data);
  await q(page, 'more').locator('.own').fill('친구랑 점수 겨루기');
  assert.match(await answer(page), /^- 그 밖에 떠오르는 것이 있나요\?: \(직접\) 친구랑 점수 겨루기$/m);
});

async function draftPage(lang = 'ko') {
  const data = await exampleBoard();
  data.stage = 'draft';
  data.lang = lang;
  data.draft.version = 2;
  return open(data);
}

test('draft yes text', async () => {
  const page = await draftPage();
  await page.locator('#ans-yes').click();
  assert.equal(await answer(page), '[보드 답변 · 초안 2]\n- 마음에 드나요: 예');
});

test('draft no text', async () => {
  const page = await draftPage();
  await page.locator('#ans-no').click();
  await page.locator('#fix').fill('폭탄 말고 물웅덩이로');
  assert.equal(await answer(page), '[보드 답변 · 초안 2]\n- 마음에 드나요: 아니오\n- 고칠 점: 폭탄 말고 물웅덩이로');
});

test('draft nothing chosen', async () => {
  const page = await draftPage();
  assert.equal(await answer(page), '[보드 답변 · 초안 2]\n- 마음에 드나요: (안 고름)');
});

test('english answer text', async () => {
  const data = await exampleBoard();
  data.lang = 'en';
  data.round = 3;
  data.questions = data.questions.slice(0, 2);
  const page = await open(data);
  await q(page, 'view').locator('.own').fill('both');
  assert.equal(await answer(page), [
    '[Board answer · Question round 3]',
    '- 화면은 어느 쪽에서 볼까요?: (direct) both',
    '- 고양이는 어떤 느낌일까요?: (empty)',
  ].join('\n'));

  const d = await draftPage('en');
  assert.equal(await answer(d), '[Board answer · Draft 2]\n- Do you like it: (not chosen)');
  await d.locator('#ans-yes').click();
  assert.equal(await answer(d), '[Board answer · Draft 2]\n- Do you like it: Yes');
  await d.locator('#ans-no').click();
  await d.locator('#fix').fill('bigger cat');
  assert.equal(await answer(d), '[Board answer · Draft 2]\n- Do you like it: No\n- What to fix: bigger cat');
});

test('clipboard copy', async () => {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
  const data = await exampleBoard();
  const page = await openBoard(browser, await makeBoardDir(data), { context });
  await page.locator('#stage-questions').waitFor();
  await pick(page, 'view', '위에서 보기');
  await page.locator('#copy').click();
  await page.getByText('복사했어요. 터미널에 붙여넣어 주세요.').waitFor();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  assert.equal(clip, await answer(page));
  await context.close();
});

test('clipboard fallback', async () => {
  const context = await browser.newContext();
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('blocked')) }, configurable: true,
    });
  });
  const data = await exampleBoard();
  const page = await openBoard(browser, await makeBoardDir(data), { context });
  await page.locator('#stage-questions').waitFor();
  await page.locator('#copy').click();
  await page.locator('#copy-fallback').waitFor();
  assert.equal(await page.locator('#copy-fallback textarea').inputValue(), await answer(page));
  assert.equal(await page.getByText('아래 글을 복사해 주세요').isVisible(), true);
  await context.close();
});

test('copy button hidden while working and done', async () => {
  for (const stage of ['working', 'done']) {
    const data = await exampleBoard();
    data.stage = stage;
    const page = await open(data);
    assert.equal(await page.locator('#copy').isVisible(), false, stage);
  }
});
