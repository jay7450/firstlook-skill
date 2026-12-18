import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exampleBoard } from './helpers.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFile(join(ROOT, f), 'utf8');

test('SKILL.md frontmatter', async () => {
  const md = await read('SKILL.md');
  const fm = md.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(fm, 'frontmatter block');
  assert.match(fm[1], /^name: firstlook$/m);
  const desc = fm[1].match(/^description: (.+)$/m);
  assert.ok(desc && desc[1].trim().length > 20, 'non-empty description');
});

test('SKILL.md carries the fixed decisions', async () => {
  const md = await read('SKILL.md');
  for (const s of [
    'board-data.js', 'plan.md', '30', 'writing-plans', 'board.html',
    '[보드 답변 · 질문 라운드', '[보드 답변 · 초안',
    '[Board answer · Question round', '[Board answer · Draft',
  ]) assert.ok(md.includes(s), `SKILL.md mentions ${s}`);
});

test('README install and usage', async () => {
  const md = await read('README.md');
  assert.ok(md.includes('~/.claude/skills/firstlook'));
  assert.ok(md.includes('/firstlook'));
  assert.ok(!/(^|[\s`(])\/board\b/m.test(md), 'old command name gone');
});

test('example data is a valid board', async () => {
  const b = await exampleBoard();
  assert.equal(typeof b.round, 'number');
  assert.ok(['questions', 'draft', 'working', 'done'].includes(b.stage));
  assert.ok(Array.isArray(b.questions) && b.questions.length > 0);
});

test('SKILL.md review fixes', async () => {
  const md = await read('SKILL.md');
  assert.ok(md.includes('node --check .board/board-data.js'), 'syntax check after every write');
  assert.ok(!md.includes('Never create any other HTML file'), 'HTML rule must be scoped to the board');
  assert.ok(md.includes('Never create a second board page'), 'scoped board-page rule');
  assert.ok(md.includes('window.BOARD = '), 'data file assigns window.BOARD');
  assert.ok(/whole object/i.test(md), 'each write is the whole object');
  assert.ok(/older than the board/i.test(md), 'stale answers are not accepted');
  assert.ok(/plan\.md[\s\S]*stage `done`/.test(md) && md.includes('When the first runnable result exists, set `.board/board-data.js` to stage `done`'), 'plan.md carries the report reminder');
});
