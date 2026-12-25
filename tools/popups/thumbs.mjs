// Small pictures for popup-games.html, put together from the same art as the games. Run after build.mjs.
//   PLAYWRIGHT_DIR=<node_modules with playwright-core> node tools/popups/thumbs.mjs
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { chromium } = createRequire(path.resolve(process.env.PLAYWRIGHT_DIR || 'node_modules', 'x.js'))('playwright-core');
const DRAW = {
  jar: () => {
    const u = 58, x = 200, y = 218; sprite('jar-back', x, y, u);
    [['mango', -88, 98, .3], ['strawberry', 0, 104, 0], ['pistachio', 88, 98, -.4], ['coconut', -46, 26, .2], ['mango', 46, 30, -.3], ['strawberry', -92, -42, .5], ['pistachio', 2, -46, .5], ['coconut', 92, -40, 0]].forEach(([f, dx, dy, a]) => sprite('sweet-' + f, x + dx, y + dy, 45, { angle: a }));
    sprite('jar-front', x, y, u); sprite('jar-lid', x, y - 2.62 * u, u);
  },
  plant: () => { const u = 43, x = 200, y = 246; sprite('vase-back', x, y, u); sprite('roots', x, y + 4, u); sprite('water', x, y, u); sprite('vase-front', x, y, u); sprite('sprout-29', x, y - 2.02 * u, u); sprite('bulb-happy', x, y - 1.03 * u, u); },
  cake: () => { const u = 47; let y = 322; sprite('cake-stand', 200, y, u); for (let i = 1; i <= 5; i++) { sprite('cake-' + i, 200, y, u); y -= .893 * u; } sprite('cake-topper', 200, y, u * .86); text('10', 200, y - 1.31 * u * .86, 32, '#0b2818'); [-1, 1].forEach(s => sprite('cake-candle', 200 + s * 36, y + 3, u * .8)); },
  fish: () => { sprite('fish-small-1', 130, 110, 48, { sx: -1 }); sprite('fish-mid-0', 262, 292, 54); sprite('fish-gold-2', 178, 200, 84); },
  claw: () => { sprite('toy-bear', 104, 304, 62); sprite('toy-frog', 298, 304, 62); sprite('toy-cat', 200, 252, 82); sprite('claw-half', 200, 98, 72); },
  mole: () => { const hole = (y, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(188, y, 150, 50, 0, 0, 7); ctx.fill(); }; hole(318, '#6d4630'); hole(306, '#93624a'); ctx.fillStyle = '#3a2418'; ctx.beginPath(); ctx.ellipse(188, 300, 116, 34, 0, 0, 7); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 400, 300); ctx.ellipse(188, 300, 116, 34, 0, 0, Math.PI); ctx.clip(); sprite('mole-gold', 188, 240, 82); ctx.restore(); sprite('mole-mallet', 312, 160, 60, { angle: -.7 }); },
  egg: () => { sprite('egg-bowl-back', 200, 288, 78); sprite('egg-yolk', 158, 284, 42); sprite('egg-yolk', 244, 288, 42); sprite('egg-bowl-front', 200, 288, 78); sprite('egg-2', 200, 130, 82, { angle: .14 }); },
  bird: () => { sprite('bird-0', 200, 232, 100, { angle: -.14 }); },
  bush: () => { sprite('toy-bunny', 200, 236, 74); sprite('bush-a', 200, 290, 94); },
  toss: () => { const u = 82; sprite('basket-back', 200, 236, u); sprite('sweet-strawberry', 152, 200, 52); sprite('sweet-pistachio', 252, 200, 52); sprite('sweet-mango', 202, 180, 56); sprite('basket-front', 200, 236, u); },
  trail: () => { ctx.lineCap = ctx.lineJoin = 'round'; [[104, '#fffdf3'], [86, '#ffe39a']].forEach(([w, c]) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(70, 330); ctx.lineTo(250, 330); ctx.lineTo(250, 210); ctx.lineTo(330, 210); ctx.stroke(); }); sprite('toy-frog', 160, 220, 84); },
};
const browser = await chromium.launch({ channel: 'chrome' });
for (const [name, draw] of Object.entries(DRAW)) {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(path.join(root, 'popups', name + '.html')).href);
  await page.waitForSelector('.card:not([hidden])');
  const url = await page.evaluate(code => {
    open = false; canvas.width = canvas.height = 400; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 400, 400);
    new Function('sprite', 'text', 'ctx', `(${code})()`)(sprite, text, ctx);
    return canvas.toDataURL('image/webp', .88);
  }, draw.toString());
  fs.writeFileSync(path.join(root, 'assets/img', `popup-${name}.webp`), Buffer.from(url.split(',')[1], 'base64'));
  await page.close();
}
for (const f of ['mango', 'strawberry']) fs.copyFileSync(path.join(root, `tools/popups/art/sprites/sweet-${f}.webp`), path.join(root, `assets/img/popup-${f}.webp`));
await browser.close();
