// Makes the picture for the demo list from the real covers. Run it after build.mjs.
//   PLAYWRIGHT_DIR=<node_modules with playwright-core> node tools/popups/posters.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(path.resolve(process.env.PLAYWRIGHT_DIR || 'node_modules', 'x.js'))('playwright-core');
const browser = await chromium.launch({ channel: 'chrome' });
async function cover(game) {
  const page = await browser.newPage({ viewport: { width: 388, height: 640 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await page.goto(`${pathToFileURL(path.join(root, `popups/${game}.html`)).href}?lang=en`);
  await page.waitForSelector('.cover:not([hidden])'); await page.addStyleTag({ content: '.x { display: none !important; } .card { border-radius: 0 !important; }' }); await page.waitForTimeout(300);
  const picture = (await (await page.$('.card')).screenshot({ type: 'jpeg', quality: 92 })).toString('base64'); await page.close();
  return `<img src="data:image/jpeg;base64,${picture}">`;
}
const ORDER = ['mole', 'fish', 'claw', 'bush', 'cake', 'bird', 'egg'];
const covers = Object.fromEntries(await Promise.all(ORDER.map(async game => [game, await cover(game)])));
async function wall(file, games, width, height, tall) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<style>body { margin: 0; height: ${height}px; overflow: hidden; background: #bfe9c4; display: flex; gap: ${tall * .045}px; justify-content: center; align-items: center; }
    img { flex: none; height: ${tall}px; border-radius: ${tall * .045}px; box-shadow: 0 ${tall * .02}px ${tall * .06}px rgba(9, 70, 38, .28); } img:nth-child(odd) { transform: translateY(${tall * .06}px); } img:nth-child(even) { transform: translateY(-${tall * .06}px); }</style>${games.map(game => covers[game]).join('')}`);
  await page.waitForTimeout(200); await page.screenshot({ path: path.join(root, 'screenshots', file), type: 'jpeg', quality: 84 }); await page.close();
}
await wall('popup-games.jpg', ORDER, 2480, 900, 720);
await wall('popup-games-small.jpg', ['fish', 'claw', 'bush'], 1200, 750, 600);
await browser.close();
