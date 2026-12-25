// Browser check for the demos. Usage:
//   node tools/check.mjs funcrm.html [--out <folder>] [--flow <file.mjs>]
// Opens the page at 1440x900 and 390x844, saves screenshots, and reports console errors,
// sideways overflow, small text, small tap targets, contrast (axe-core) and banned words.
// A flow file exports `default async (page, { width, shot }) => {}` and drives the page.
// PLAYWRIGHT_DIR points at a node_modules folder that holds playwright-core and axe-core.
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const args = process.argv.slice(2);
const file = args[0];
const opt = (name) => { const i = args.indexOf(name); return i > 0 ? args[i + 1] : null; };
const out = path.resolve(opt('--out') || '.check');
fs.mkdirSync(out, { recursive: true });
const require = createRequire(path.resolve(process.env.PLAYWRIGHT_DIR || 'node_modules', 'x.js'));
const { chromium } = require('playwright-core');
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const flow = opt('--flow') ? (await import(pathToFileURL(path.resolve(opt('--flow'))))).default : null;
// Words that must not appear on screen, as a regular expression in BANNED_WORDS (kept out of the repo).
const BANNED = new RegExp('\\u2014' + (process.env.BANNED_WORDS ? '|' + process.env.BANNED_WORDS : ''), 'i');

const browser = await chromium.launch({ channel: 'chrome' });
const name = path.basename(file, '.html');
let failed = false;
for (const [width, height] of [[1440, 900], [390, 844]]) {
  const page = await (await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce' })).newPage();
  const errors = [];
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errors.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => errors.push('PAGE ERROR ' + e.message));
  await page.goto(pathToFileURL(path.resolve(file)).href);
  await page.waitForTimeout(700);
  const shots = [];
  const inspect = async (label) => {
    await page.screenshot({ path: path.join(out, `${name}-${width}-${label}.png`) });
    if (!await page.evaluate(() => !!window.axe)) await page.evaluate(axeSource);
    const r = await page.evaluate(async (bannedSource) => {
      const vis = (el) => { const b = el.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
      const axe = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'], preload: false });
      const texts = [...document.querySelectorAll('body *')].filter((el) => vis(el) && [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
      const small = [...new Set(texts.filter((el) => parseFloat(getComputedStyle(el).fontSize) < 11.5).map((el) => el.textContent.trim().slice(0, 30)))];
      const taps = [...document.querySelectorAll('button,a[href],input,select')].filter(vis).filter((el) => { const b = el.getBoundingClientRect(); return b.height < 32 && !['checkbox', 'radio'].includes(el.type); }).map((el) => (el.textContent || el.ariaLabel || el.type).trim().slice(0, 30));
      const banned = document.body.innerText.split('\n').filter((l) => new RegExp(bannedSource, 'i').test(l)).slice(0, 8);
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        axe: axe.violations.map((v) => `${v.id} x${v.nodes.length}: ${v.nodes[0].target.join(' ')} ${(v.nodes[0].any[0] || {}).message || ''}`.slice(0, 260)),
        small, taps: [...new Set(taps)].slice(0, 12), banned
      };
    }, BANNED.source);
    shots.push({ label, ...r });
  };
  await inspect('start');
  if (flow) await flow(page, { width, shot: inspect });
  console.log(`\n=== ${name} at ${width} ===`);
  for (const s of shots) {
    const bad = s.overflow > 0 || s.axe.length || s.banned.length;
    failed = failed || bad;
    console.log(`[${s.label}] overflow=${s.overflow} axe=${s.axe.length} smallText=${s.small.length} smallTaps=${s.taps.length} banned=${s.banned.length}`);
    for (const k of ['axe', 'banned', 'small', 'taps']) if (s[k].length) console.log(`   ${k}: ${s[k].join(' | ')}`);
  }
  if (errors.length) { failed = true; console.log('console:', [...new Set(errors)].join(' | ')); }
}
await browser.close();
process.exit(failed ? 1 : 0);
