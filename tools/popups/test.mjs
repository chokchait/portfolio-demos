// Plays every pop-up game in Chrome, inside popup-games.html, at 320, 390 and 1440 px in Thai and English.
//   PLAYWRIGHT_DIR=<node_modules with playwright-core and axe-core> node tools/popups/test.mjs [--out <folder>]
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { BOTS, ended } from './bots.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(path.resolve(process.env.PLAYWRIGHT_DIR || 'node_modules', 'x.js'));
const { chromium } = require('playwright-core');
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const out = path.resolve(process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : '.check/popups');
fs.mkdirSync(out, { recursive: true });
const SIZES = [[320, 640], [390, 844], [1440, 900]], MAIN = { jar: 'flavour_jar_filled', plant: 'winback_plant_watered', cake: 'milestone_cake_finished', fish: 'daily_fishing_finished', toss: 'cart_toss_finished', claw: 'new_toy_claw_finished', trail: 'delivery_trail_finished', bush: 'welcome_hunt_finished', bird: 'weekly_flight_finished', egg: 'egg_rush_finished', mole: 'mole_hits_finished' };
const browser = await chromium.launch({ channel: 'chrome' });
const only = process.argv.includes('--only') ? new RegExp(process.argv[process.argv.indexOf('--only') + 1]) : null;
let failed = 0, passed = 0;

async function session(label, { size, lang = 'en', game, format = 'modal', calm = false }, run) {
  if (only && !only.test(label)) return;
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] }, reducedMotion: calm ? 'reduce' : 'no-preference' });
  const page = await context.newPage(), problems = [];
  page.setDefaultTimeout(9000);
  const check = (ok, what) => { if (!ok) problems.push(what); };
  page.on('console', m => { if (['error', 'warning'].includes(m.type())) problems.push('console: ' + m.text().slice(0, 160)); });
  page.on('pageerror', e => problems.push('page error: ' + e.message));
  try {
    await page.goto(`${pathToFileURL(path.join(root, 'popup-games.html')).href}?lang=${lang}&game=${game}&format=${format}`);
    const inside = async (atCover = f => f.click('.go-play')) => { const el = await page.waitForSelector('.phone iframe'); const f = await el.contentFrame(); await f.waitForSelector('.card:not([hidden])'); await f.waitForFunction(() => !document.getAnimations().some(a => a.playState === 'running')); await atCover(f); await f.waitForSelector('.cover', { state: 'hidden' }); return f; };
    const shot = name => page.screenshot({ path: path.join(out, `${label.replace(/\W+/g, '-')}-${name}.png`) });
    const events = () => page.evaluate(() => state.events.map(({ event, props, profile }) => ({ event, props, profile })));
    const audit = async (f, where) => {
      for (const target of [page, f]) {
        check(await target.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${where}: sideways overflow`);
        if (!await target.evaluate(() => !!window.axe)) await target.evaluate(axeSource);
        const bad = await target.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'], preload: false, iframes: false })).violations.map(v => `${v.id} ${v.nodes[0].target}`));
        check(!bad.length, `${where}: axe ${bad.join(', ')}`);
      }
      const cut = await f.evaluate(() => [...document.querySelectorAll('h1, .sub, .card button, .card button span, .prize p')].filter(e => e.offsetParent && (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' || e.getBoundingClientRect().right > innerWidth)).map(e => e.textContent));
      check(!cut.length, `${where}: text too wide: ${cut}`);
      const head = await f.evaluate(() => document.querySelector('.sub').getBoundingClientRect().bottom <= document.querySelector('.stage').getBoundingClientRect().top + 1);
      check(head, `${where}: heading runs into the picture`);
      const clear = await f.evaluate(() => { const x = document.querySelector('.x').getBoundingClientRect(); return [...document.querySelectorAll('h1, .sub')].every(el => { const range = document.createRange(); range.selectNodeContents(el); return [...range.getClientRects()].every(r => r.right <= x.left - 2 || r.top >= x.bottom || r.bottom <= x.top); }); });
      check(clear, `${where}: heading touches the close button`);
    };
    await run({ page, inside, shot, events, audit, check });
  } catch (error) { problems.push('stopped: ' + error.message.split('\n')[0]); }
  await context.close();
  problems.length ? failed++ : passed++;
  console.log(`${problems.length ? 'FAIL' : 'ok  '} ${label}${problems.map(p => '\n       ' + p).join('')}`);
}
const PLAY = {
  ...Object.fromEntries(Object.entries(BOTS).map(([name, bot]) => [name, (page, f, miss) => bot(page, f, null, miss)])),
  jar: async (page, f, picks = ['mango', 'coconut', 'mango', 'strawberry', 'mango', 'pistachio', 'coconut', 'mango']) => { for (const p of picks) { await f.click(`[data-f=${p}]`); await page.waitForTimeout(140); } await ended(f); },
  plant: async (page, f, goal = .7) => { const box = await (await f.$('.hold')).boundingBox(); await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); await f.waitForFunction(g => level >= g || state !== 'play', goal, { polling: 'raf' }); await page.mouse.up(); await ended(f); },
  cake: async (page, f, wild = 0) => { for (let i = 0; i < 5; i++) { await f.waitForFunction(([i, wild]) => index === i && !falling && clock > .15 && (wild ? Math.abs(swing() - under().x) > 85 : Math.abs(swing() - under().x) < 12), [i, wild], { polling: 'raf' }); const box = await (await f.$('.drop')).boundingBox(); await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); } await ended(f); },
};
const jobs = [];
for (const game of Object.keys(PLAY)) for (const lang of ['th', 'en']) for (const size of SIZES) jobs.push(() => session(`${game} ${lang} ${size[0]}`, { game, lang, size }, async ({ page, inside, shot, events, audit, check }) => {
  let f = await inside(async f => { await page.waitForTimeout(350); await shot('cover'); await audit(f, 'cover'); check(await f.evaluate(() => !!document.querySelector('.play').closest('[inert]')), 'game can be reached behind the cover'); await f.click('.go-play'); });
  await page.waitForFunction(() => state.events[0]?.event === 'popup_game_started'); await shot('open'); await audit(f, 'start');
  await PLAY[game](page, f); await page.waitForTimeout(450); await shot('end'); await audit(f, 'end');
  let list = await events(); check(list[0].event === MAIN[game] && !['none', 'none_left'].includes(list[0].props.reward), 'no winning event: ' + JSON.stringify(list[0]));
  check(list[0].props.seconds > .5 && list[0].props.seconds < 20, 'round took ' + list[0].props.seconds + ' s');
  await f.click('.end .again'); await f.waitForSelector('.play:not([hidden])'); await PLAY[game](page, f); check((await events())[0].props.plays === 2, 'second round not counted');
  await f.click('.end .cta'); await page.waitForSelector('.phone iframe', { state: 'detached' }); check(await page.isVisible('.saved'), 'reward not saved in the app'); await shot('saved');
  await page.click('.replay'); f = await inside(); await f.click('.x'); await page.waitForSelector('.phone iframe', { state: 'detached' });
  list = await events(); check(list[0].event === 'popup_game_closed' && list[0].props.finished === false, 'close was not sent');
}));
const phone = SIZES[1];
jobs.push(() => session('plant spill then retry', { game: 'plant', size: phone }, async ({ page, inside, shot, events, audit, check }) => { const f = await inside(); await PLAY.plant(page, f, .93); await page.waitForTimeout(300); await shot('end'); await audit(f, 'no prize'); check((await events())[0].props.reward === 'none', 'spill gave a prize'); check(await f.isHidden('.prize'), 'prize shown'); await f.click('.end .cta'); await PLAY.plant(page, f); check((await events())[0].props.reward === 'prize25', 'retry failed'); }));
jobs.push(() => session('plant two pours', { game: 'plant', size: phone }, async ({ page, inside, shot, events, check }) => { const f = await inside(); const b = await (await f.$('.hold')).boundingBox(); await page.mouse.move(b.x + 40, b.y + 30); await page.mouse.down(); await page.waitForTimeout(600); await page.mouse.up(); await page.waitForTimeout(200); await shot('between'); check(await f.isVisible('.play'), 'ended too early'); await PLAY.plant(page, f); check((await events())[0].props.reward === 'prize15', 'wrong prize'); }));
jobs.push(() => session('cake falls apart', { game: 'cake', lang: 'th', size: phone }, async ({ page, inside, shot, events, audit, check }) => { const f = await inside(); await PLAY.cake(page, f, 1); await page.waitForTimeout(300); await shot('end'); await audit(f, 'no prize'); check((await events())[0].props.reward === 'none', 'prize for ' + (await events())[0].props.layers); }));
for (const lang of ['th', 'en']) jobs.push(() => session(`no rewards left ${lang}`, { game: 'jar', lang, size: phone }, async ({ page, inside, shot, events, audit, check }) => { await inside(); await page.click('#gone'); await page.waitForTimeout(500); const f = await inside(); await PLAY.jar(page, f); await page.waitForTimeout(300); await shot('end'); await audit(f, 'none left'); check((await events())[0].props.reward === 'none_left', 'reward given'); await f.click('.end .cta'); await page.waitForTimeout(100); check(!await page.isVisible('.saved'), 'reward saved'); }));
for (const game of Object.keys(PLAY)) jobs.push(() => session(`${game} keyboard only, reduced motion`, { game, size: phone, calm: true }, async ({ page, inside, shot, events, check }) => {
  await inside(); await page.focus(`[data-game=${game}]`); await page.keyboard.press('Enter'); await page.waitForTimeout(500);
  const f = await inside(async f => { await f.waitForFunction(() => document.activeElement.classList.contains('card')); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); check(await f.evaluate(() => document.activeElement.className === 'go-play'), 'play is not the second stop on the cover'); await page.keyboard.press('Tab'); check(await f.evaluate(() => document.activeElement.className === 'x'), 'focus left the cover'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); });
  await f.waitForFunction(() => document.activeElement.classList.contains('card')); await page.keyboard.press('Tab'); check(await f.evaluate(() => document.activeElement.className === 'x'), 'close is not the first stop'); await page.keyboard.press('Tab');
  if (game === 'jar') for (let i = 0; i < 8; i++) { await page.keyboard.press(i % 3 ? 'Enter' : 'Space'); if (i === 4) await page.keyboard.press('Tab'); }
  if (game === 'plant') { await page.keyboard.down('Space'); await f.waitForFunction(() => level > .7, null, { polling: 'raf' }); await shot('pour'); await page.keyboard.up('Space'); }
  const key = (k, n = 1) => (async () => { for (let i = 0; i < n; i++) await page.keyboard.press(k); })(), done = () => f.evaluate(() => !!ending);
  if (game === 'fish') while (!await done()) { await key('Enter'); await page.waitForTimeout(120); }
  if (game === 'toss') while (!await done()) { await f.waitForFunction(() => ending || (!fly && done === null && Math.abs(basketX() - X) < 5), null, { polling: 'raf' }); await key('Enter'); await page.waitForTimeout(60); }
  if (game === 'claw') { await page.keyboard.down('ArrowRight'); await page.waitForTimeout(200); await page.keyboard.up('ArrowRight'); check(await f.evaluate(() => claw.x > CX + 5), 'arrow key did not move the claw'); await page.keyboard.press('Tab'); while (!await done()) { await f.waitForFunction(() => ending || (mode === 'move' && TOYS.some((_, i) => Math.abs(toyX(i) - claw.x) < 6)), null, { polling: 'raf' }); await key('Enter'); await page.waitForTimeout(80); } }
  if (game === 'trail') while (!await done()) { await f.waitForFunction(() => ending || over !== null || !goals.length); await key('Enter'); await page.waitForTimeout(40); }
  if (game === 'bush') { const at = await f.evaluate(() => Object.keys(who).map(Number).sort((a, b) => a - b)); for (let i = 0; i <= at.at(-1); i++) { if (at.includes(i)) await key('Enter'); if (i < at.at(-1)) await key('Tab'); } }
  if (game === 'bird') while (!await done()) { await f.waitForFunction(() => ending || state === 'ready' || (state === 'fly' && v > 0 && y > gates[Math.min(7, passed && gateX(passed - 1) > X0 - POLE - BODY ? passed - 1 : passed)] + 22), null, { polling: 'raf' }); await key('Enter'); }
  if (game === 'egg') { await page.keyboard.down('Enter'); await ended(f); await page.keyboard.up('Enter'); }
  if (game === 'mole') while (!await done()) { const n = await f.evaluate(() => (o => o ? o.i + 1 : 0)(up.find(o => !o.hit && o.kind !== 'bunny' && o.at > .1))); if (n) await key(String(n)); await page.waitForTimeout(50); }
  if (game === 'cake') for (let i = 0; i < 5; i++) { await f.waitForFunction(i => index === i && !falling && Math.abs(swing() - under().x) < 1, i, { polling: 'raf' }); await page.keyboard.press('Enter'); }
  await ended(f); await shot('end'); check(!['none'].includes((await events())[0].props.reward), 'did not win'); check(await f.evaluate(() => document.activeElement.classList.contains('cta')), 'focus lost at the end');
  for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); check(await f.evaluate(() => document.querySelector('.card').contains(document.activeElement)), 'focus left the pop-up'); }
  await page.keyboard.press('Escape'); await page.waitForSelector('.phone iframe', { state: 'detached' }); check(await page.evaluate(() => document.activeElement.className === 'replay'), 'focus did not return');
}));
for (const format of ['sheet', 'full']) for (const game of Object.keys(PLAY)) for (const size of [SIZES[0], phone]) jobs.push(() => session(`${game} ${format} ${size[0]}`, { game, format, lang: size[0] === 320 ? 'th' : 'en', size }, async ({ page, inside, shot, audit }) => { const f = await inside(async f => { await page.waitForTimeout(350); await shot('cover'); await audit(f, 'cover'); await f.click('.go-play'); }); await audit(f, 'start'); await PLAY[game](page, f); await page.waitForTimeout(300); await shot('end'); await audit(f, 'end'); }));
for (const game of ['toss', 'claw', 'trail', 'bush', 'bird']) jobs.push(() => session(`${game} lost round`, { game, lang: 'th', size: SIZES[0] }, async ({ page, inside, shot, events, audit, check }) => { const f = await inside(); await PLAY[game](page, f, true); await page.waitForTimeout(300); await shot('end'); await audit(f, 'no prize'); check((await events())[0].props.reward === 'none', 'prize for losing: ' + JSON.stringify((await events())[0])); await f.click('.end .cta'); check(await f.isVisible('.play'), 'no second round'); }));
for (const game of ['fish', 'egg', 'mole']) jobs.push(() => session(`${game} lost round`, { game, lang: 'th', size: SIZES[0] }, async ({ page, inside, shot, events, audit, check }) => { const f = await inside(); await f.evaluate(() => { begin(); running = true; left = .2; }); await ended(f); await page.waitForTimeout(300); await shot('end'); await audit(f, 'no prize'); check((await events())[0].props.reward === 'none', 'prize for losing'); }));
jobs.push(() => session('trail tap walks, drag pad works', { game: 'trail', size: phone }, async ({ page, inside, check }) => { const f = await inside(), b = await (await f.$('.drag')).boundingBox(); await page.mouse.move(b.x + 60, b.y + 30); await page.mouse.down(); await page.mouse.move(b.x + 140, b.y + 30, { steps: 8 }); await page.waitForTimeout(400); await page.mouse.up(); check(await f.evaluate(() => who.x > 100 && bumps === 0), 'pad did not move the frog'); }));
jobs.push(() => session('tapping on past the end saves nothing', { game: 'egg', size: phone }, async ({ page, inside, check }) => { const f = await inside(), b = await (await f.$('.crack')).boundingBox(); await page.mouse.move(b.x + 90, b.y + b.height - 24); await page.mouse.down(); await page.mouse.up(); await f.evaluate(() => { left = .4; eggs = 3; }); for (let i = 0; i < 40 && !await f.evaluate(() => ending); i++) { await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(50); } for (let i = 0; i < 4; i++) { await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(50); } check(await page.isVisible('.phone iframe'), 'the pop-up closed by accident'); }));
jobs.push(() => session('language switch keeps the round', { game: 'jar', size: phone }, async ({ page, inside, check }) => { const f = await inside(); await f.click('[data-f=mango]'); await page.click('[data-lang=th]'); await page.waitForTimeout(100); check((await f.textContent('.sub')).includes('7'), 'count lost'); check((await f.textContent('h1')).includes('โหล'), 'not Thai'); }));

jobs.push(() => session('CRM bridge calls, game on its own', { game: 'jar', size: phone }, async ({ page, check }) => {
  await page.addInitScript(() => { window.calls = []; const log = name => (...args) => { window.calls.push([name, ...args]); }; const user = { setCustomUserAttribute: log('attribute') };
    window.fakeBridge = { logCustomEvent: log('event'), getUser: () => user, requestImmediateDataFlush: log('flush'), logClick: log('click'), closeMessage: log('close') }; });
  await page.goto(pathToFileURL(path.join(root, 'popups/jar.html')).href + '?lang=en'); await page.waitForSelector('.card:not([hidden])');
  await page.evaluate(() => { window.brazeBridge = window.fakeBridge; dispatchEvent(new Event('ab.BridgeReady')); });
  await page.click('.go-play'); await PLAY.jar(page, page); await page.click('.end .cta'); const calls = await page.evaluate(() => window.calls), names = calls.filter(c => c[0] === 'event').map(c => c[1]);
  check(names.join() === 'popup_game_opened,popup_game_started,flavour_jar_filled,reward_saved,popup_game_closed', 'events: ' + names); check(calls.some(c => c[0] === 'attribute' && c[1] === 'favourite_flavour' && c[2] === 'mango'), 'attribute missing');
  check(calls.at(-2).join() === 'click,0' && calls.at(-1)[0] === 'close', 'close order: ' + JSON.stringify(calls.slice(-2))); }));
jobs.push(() => session('cover=0 starts the game at once', { game: 'jar', size: phone }, async ({ page, check }) => { await page.goto(pathToFileURL(path.join(root, 'popups/jar.html')).href + '?cover=0'); await page.waitForSelector('.play'); check(await page.isHidden('.cover'), 'cover shown'); }));
jobs.push(() => session('game on its own can open again', { game: 'cake', size: phone }, async ({ page, check }) => { await page.goto(pathToFileURL(path.join(root, 'popups/cake.html')).href); await page.click('.x'); await page.click('.reopen'); check(await page.isVisible('.card'), 'did not open'); }));

// --part 1/3 runs one third of the tests, so three runs can share the work.
const [part, parts] = process.argv.includes('--part') ? process.argv[process.argv.indexOf('--part') + 1].split('/').map(Number) : [1, 1];
const LANES = 6;
const queue = jobs.filter((_, i) => i % parts === part - 1);
await Promise.all(Array.from({ length: LANES }, async () => { while (queue.length) await queue.shift()(); }));
await browser.close();
console.log(`\n${passed} passed, ${failed} failed. Pictures: ${out}`);
process.exitCode = failed ? 1 : 0;
