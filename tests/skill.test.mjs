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
  assert.match(fm[1], /^name: board$/m);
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
  assert.ok(md.includes('~/.claude/skills/board'));
  assert.ok(md.includes('/board'));
});

test('example data is a valid board', async () => {
  const b = await exampleBoard();
  assert.equal(typeof b.round, 'number');
  assert.ok(['questions', 'draft', 'working', 'done'].includes(b.stage));
  assert.ok(Array.isArray(b.questions) && b.questions.length > 0);
});
