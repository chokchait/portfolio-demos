// Draws the 3D art for the pop-up games and saves it as small WebP pictures.
//   THREE_DIR=<folder of the three package> PLAYWRIGHT_DIR=<node_modules with playwright-core> node tools/popups/art/render.mjs [name-filter]
import { createRequire } from 'node:module';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const three = path.resolve(process.env.THREE_DIR || 'node_modules/three');
const { chromium } = createRequire(path.resolve(process.env.PLAYWRIGHT_DIR || 'node_modules', 'x.js'))('playwright-core');
const page404 = '<!doctype html><script type="importmap">{"imports":{"three":"/three/build/three.module.js"}}</script><script type="module" src="/covers.js"></script>';
const server = http.createServer((req, res) => {
  const js = file => { res.setHeader('content-type', 'text/javascript'); res.end(fs.readFileSync(file)); };
  if (/^\/(scene|covers)\.js$/.test(req.url)) return js(path.join(here, req.url.slice(1)));
  if (/^\/three\/build\/three\.[a-z.]+js$/.test(req.url)) return js(path.join(three, req.url.slice(7)));
  res.setHeader('content-type', 'text/html'); res.end(req.url === '/' ? page404 : '');
}).listen(0, '127.0.0.1');
await new Promise(done => server.once('listening', done));

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
page.on('console', m => { if (m.type() === 'error') console.error(m.text()); });
page.on('pageerror', e => console.error(e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
await page.waitForFunction(() => window.ready, null, { timeout: 60000 });
const out = path.join(here, 'sprites');
fs.mkdirSync(out, { recursive: true });
const names = (await page.evaluate(() => window.names)).filter(n => !process.argv[2] || new RegExp(process.argv[2]).test(n));
let total = 0;
for (const name of names) {
  const url = await page.evaluate(([n, q]) => window.draw(n, q), [name, name.startsWith('sprout') ? 0.8 : 0.86]);
  const data = Buffer.from(url.split(',')[1], 'base64');
  total += data.length;
  fs.writeFileSync(path.join(out, name + '.webp'), data);
}
fs.writeFileSync(path.join(out, 'sizes.json'), JSON.stringify(await page.evaluate(() => window.sheetSize), null, 1) + '\n');
console.log(`${names.length} pictures, ${(total / 1024).toFixed(0)} KB`);
await browser.close();
server.close();
