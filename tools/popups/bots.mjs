// Plays a round of each newer game with a real mouse. Used by test.mjs. page = the browser page, f = the frame that holds the game.
export const ended = f => f.waitForSelector('.end.ready:not([hidden])', { timeout: 22000 });
/** Turns a place in the drawing into a place on the page. */
async function onPage(f, x, y) {
  const box = await (await f.$('.stage canvas')).boundingBox(), v = await f.evaluate(() => ({ ...view }));
  return [box.x + v.x + x * v.s, box.y + v.y + y * v.s];
}
const middle = async (f, selector) => { const b = await (await f.$(selector)).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
const poll = { polling: 'raf' };
export const BOTS = {
  fish: async (page, f, during) => {
    await page.mouse.move(...await onPage(f, 160, 150)); await page.mouse.down();
    for (let i = 0; i < 400; i++) {
      const to = await f.evaluate(() => { if (over || ending) return null; const n = fishes.filter(o => o.kind !== 'boot' && o.x > 20 && o.x < W - 20).sort((a, b) => Math.hypot(a.x - hook.x, a.y - hook.y) - Math.hypot(b.x - hook.x, b.y - hook.y))[0]; return n ? [n.x + n.dir * 4, n.y] : [W / 2, 200]; });
      if (!to) break; await page.mouse.move(...await onPage(f, ...to)); await page.waitForTimeout(40); if (i === 35 && during) await during();
    }
    await page.mouse.up(); await ended(f);
  },
  toss: async (page, f, during, miss = false) => {
    for (let i = 0; i < 5; i++) {
      if (await f.evaluate(() => done !== null)) break;
      await f.waitForFunction(() => !fly && !drag && Math.abs(reach - [40, 66, 84][inside.length]) < 3, null, poll);
      const [x, y] = await onPage(f, 170, 286); await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y - 20);
      const to = await f.evaluate(() => X + Math.sin((clock + FLY + .05) * (1.25 + inside.length * .22)) * reach), dy = 100;
      await page.mouse.move(x + (miss ? 1.6 : (to - 170) / 188) * dy, y - dy); await page.mouse.up(); if (i === 1 && during) { await page.waitForTimeout(420); await during(); }
      await f.waitForFunction(() => !fly, null, poll);
    }
    await ended(f);
  },
  claw: async (page, f, during, miss = false) => {
    for (let i = 0; i < 3; i++) {
      if (await f.evaluate(() => mode === 'show')) break;
      const at = await middle(f, '.grab'); await page.mouse.move(...at); if (during && !i) await during();
      await f.waitForFunction(miss => mode === 'move' && TOYS.some((_, i) => miss ? Math.abs(Math.abs(toyX(i) - claw.x) - 42) < 3 : Math.abs(toyX(i) - claw.x) < 6), miss, poll); await page.mouse.click(...at);
      await f.waitForFunction(() => mode === 'move' || mode === 'show', null, poll);
    }
    await ended(f);
  },
  trail: async (page, f, during, miss = false) => {
    const path = await f.evaluate(() => PATH), to = async (x, y, steps) => page.mouse.move(...await onPage(f, x, y), { steps });
    if (miss) { for (let i = 0; i < 3; i++) { await f.waitForFunction(() => shake <= .2, null, poll); await page.mouse.click(...await onPage(f, 40, 250)); await page.waitForTimeout(250); } return ended(f); }
    await to(...path[0]); await page.mouse.down(); for (let i = 1; i < path.length; i++) { await to(...path[i], 14); if (i === 5) { await page.waitForTimeout(700); if (during) await during(); } }
    await ended(f); await page.mouse.up();
  },
  bush: async (page, f, during, miss = false) => {
    if (during) { await f.waitForFunction(() => sign && sign.at > .35, null, poll); await during(); }
    const picks = await f.evaluate(miss => SPOTS.map((_, i) => i).filter(i => miss ? !who[i] : who[i]).slice(0, 5), miss);
    for (const i of picks) { const b = (await f.$$('.spot'))[i]; await b.click(); await page.waitForTimeout(260); } await ended(f);
  },
  bird: async (page, f, during, miss = false) => {
    const at = await middle(f, '.go'); await page.mouse.click(...at); if (miss) return ended(f);
    for (let i = 0; i < 90; i++) { const go = await f.waitForFunction(() => state !== 'fly' ? 'stop' : v > 0 && y > gates[Math.min(7, passed && gateX(passed - 1) > X0 - POLE - BODY ? passed - 1 : passed)] + 22 ? 'flap' : 0, null, poll).then(h => h.jsonValue()); if (go === 'stop') break; await page.mouse.down(); await page.mouse.up(); if (i === 7 && during) await during(); }
    await ended(f);
  },
  egg: async (page, f, during) => { const at = await middle(f, '.crack'); await page.mouse.move(...at); for (let i = 0; i < 46; i++) { if (await f.evaluate(() => over !== null)) break; await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(70); if (i === 21 && during) await during(); } await ended(f); },
  mole: async (page, f, during) => {
    for (let i = 0; i < 60; i++) { const hole = await f.waitForFunction(() => over !== null ? 'stop' : (o => o ? 'h' + o.i : 0)(up.find(o => !o.hit && o.kind !== 'bunny' && o.at > .12)), null, poll).then(h => h.jsonValue()); if (hole === 'stop') break; await (await f.$$('.spot'))[+hole[1]].click({ timeout: 1500 }).catch(() => {}); if (i === 6 && during) { await page.waitForTimeout(90); await during(); } }
    await ended(f);
  },
};
