import { createRequire } from 'node:module';
import { mkdtemp, copyFile, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
export const { chromium } = require('playwright');

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Load examples/board-data.example.js and return a fresh copy of its BOARD object. */
export async function exampleBoard() {
  const src = await readFile(join(ROOT, 'examples', 'board-data.example.js'), 'utf8');
  const ctx = { window: {} };
  vm.runInNewContext(src, ctx);
  return structuredClone(ctx.window.BOARD);
}

/** Write board-data.js into dir: an object becomes `window.BOARD = <json>;`, a string is written raw. */
export async function writeData(dir, dataOrRaw) {
  const body = typeof dataOrRaw === 'string'
    ? dataOrRaw
    : `window.BOARD = ${JSON.stringify(dataOrRaw, null, 2)};\n`;
  await writeFile(join(dir, 'board-data.js'), body);
}

/** Temp dir with a copy of board.html and, unless data is null, a board-data.js. */
export async function makeBoardDir(data) {
  const dir = await mkdtemp(join(tmpdir(), 'board-'));
  await copyFile(join(ROOT, 'board.html'), join(dir, 'board.html'));
  if (data !== null) await writeData(dir, data);
  return dir;
}

/** Open dir/board.html in a new page. With clock:true, Playwright's fake clock is installed first. */
export async function openBoard(browser, dir, { clock = false, context } = {}) {
  const ctx = context || await browser.newContext();
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', e => page.errors.push(e));
  if (clock) await page.clock.install();
  await page.goto('file://' + join(dir, 'board.html'));
  return page;
}
