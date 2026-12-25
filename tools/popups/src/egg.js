// Crack the eggs. Purpose: a short flash sale. Tap as fast as you can: more eggs, bigger discount.
const TIME = 8, HITS = 4, MOST = 10, CX = W / 2, EY = 132, BOWL = 268, U = 47;
let left, hits, eggs, taps, running, over, squash, shells, yolks, drop, holding, auto, clock;

const discount = n => Math.min(MOST, n) * 2;
function crack() {
  if (over !== null || ending) return; begin(); running = true; taps += 1; hits += 1; squash = 0;
  if (hits >= HITS) {
    hits = 0; eggs += 1; drop = 0; shells = [...shells, { top: true, x: CX, y: EY, vx: -150, vy: -260, a: 0, va: -5 }, { top: false, x: CX, y: EY, vx: 170, vy: -210, a: 0, va: 5 }];
    const k = yolks.length, ring = k % 5; yolks = [...yolks, { x: CX + [0, -44, 42, -21, 24][ring] + (k > 4 ? 6 : 0), y: BOWL + [-2, 1, 2, -10, -11][ring] - Math.floor(k / 5) * 9, at: 0 }];
    pop(eggs === MOST ? t('max') : '×' + eggs, CX + 76, EY - 34, '#ffdf4d', 30);
  }
  GAME.paint();
}

const GAME = {
  id: 'egg_rush',
  text: {
    th: { title: 'ตอกไข่ให้ไวที่สุด', sub: 'กดรัว ๆ 8 วินาที ฟองละ 2%', go: 'ตอกเลย!', wait: 'หมดเวลา', max: 'เต็มแล้ว!', count: n => n >= 10 ? 'ลดเต็ม 20% แล้ว' : `ตอนนี้ลด ${n * 2}%`, off: r => `ลด ${discount(r.eggs)}% ใช้ได้ถึงเที่ยง`, good: r => `ตอกได้ ${r.eggs} ฟอง`, goodSub: r => `กดไป ${r.taps} ครั้งใน 8 วินาที`, bad: 'ไข่ยังไม่แตกเลย', badSub: 'กดปุ่มรัว ๆ หรือกดค้างไว้ก็ได้', picture: 'ไข่ใบใหญ่อยู่เหนือชาม' },
    en: { title: 'Crack them fast', sub: '8 seconds of tapping, 2% off per egg', go: 'Crack!', wait: 'Time is up', max: 'Max!', count: n => n >= 10 ? 'Full 20% off reached' : `${n * 2}% off so far`, off: r => `${discount(r.eggs)}% off until noon`, good: r => r.eggs === 1 ? 'One egg cracked' : `${r.eggs} eggs cracked`, goodSub: r => `${r.taps} taps in 8 seconds`, bad: 'Not one egg cracked', badSub: 'Tap fast, or just hold the button', picture: 'A big egg above a bowl' },
  },
  reset() { left = TIME; hits = eggs = taps = auto = clock = 0; running = false; over = null; squash = 9; shells = []; yolks = []; drop = 9; holding = false; },
  paint() { headline(t('title'), running ? t('count', eggs) : t('sub')); const b = $('.crack'); b.querySelector('span').textContent = t(over === null ? 'go' : 'wait'); b.disabled = over !== null; },
  ending(r) { return r.prize ? [t('good', r), t('goodSub', r)] : [t('bad'), t('badSub')]; },
  draw(dt) {
    clock += dt; squash += dt; drop += dt;
    if (running && over === null) { left -= dt; if (holding && (auto += dt) > .5) { auto -= .2; crack(); } if (left <= 0) { over = 0; holding = false; GAME.paint(); } }
    if (over !== null && !ending && (over += dt) > .7) { if (eggs) party(CX, 90, ['#ffcf26', '#fffdf3', '#ffb91f', '#27a562']); finish({ event: 'egg_rush_finished', props: { eggs, taps, discount_percent: discount(eggs) }, profile: eggs ? { flash_sale_discount: discount(eggs) } : null, prize: eggs ? 'off' : null, eggs, taps }); }
    $('.crack').style.setProperty('--left', over !== null ? 0 : clamp(left / TIME));
    shadow(CX, BOWL + 56, 100, 13, .3); sprite('egg-bowl-back', CX, BOWL, U);
    yolks = yolks.map(k => ({ ...k, at: k.at + dt }));
    yolks.filter(k => k.at >= .3 || calm).slice(-10).forEach(k => sprite('egg-yolk', k.x, k.y, 25));
    yolks.filter(k => k.at < .3 && !calm).forEach(k => { const p = k.at / .3; sprite('egg-yolk', CX + (k.x - CX) * p, EY + (k.y - EY) * p * p, 25, { sx: .72 + .28 * p, sy: 1.35 - .35 * p }); });
    sprite('egg-bowl-front', CX, BOWL, U);
    const hit = calm ? 0 : Math.exp(-squash * 14) * Math.cos(squash * 34), into = calm ? 1 : ease(drop / .16);
    if (over === null) sprite('egg-' + Math.min(2, Math.ceil(hits * .67)), CX, EY + hit * 7 - (1 - into) * 150, U * 1.08, { sx: 1 + hit * .1, sy: 1 - hit * .13, angle: calm ? 0 : hit * .1 * (taps % 2 ? 1 : -1) });
    if (!calm && squash < .16 && over === null) { ctx.strokeStyle = '#fffdf3'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .62, r = 74 + squash * 130; ctx.beginPath(); ctx.moveTo(CX + Math.cos(a) * r, EY + Math.sin(a) * r); ctx.lineTo(CX + Math.cos(a) * (r + 13), EY + Math.sin(a) * (r + 13)); ctx.stroke(); } }
    shells = calm ? [] : shells.map(s => ({ ...s, x: s.x + s.vx * dt, y: s.y + s.vy * dt, vy: s.vy + 1100 * dt, a: s.a + s.va * dt })).filter(s => s.y < H + 90); for (const s of shells) sprite(s.top ? 'egg-top' : 'egg-low', s.x, s.y, U, { angle: s.a });
  },
};
const button = $('.crack');
press(button, crack); canvas.addEventListener('pointerdown', e => { if (!e.button) crack(); });
// Holding the button works too, for people who cannot tap fast.
const holdOn = on => { holding = on; auto = 0; };
button.addEventListener('pointerdown', e => { if (!e.button) holdOn(true); }); button.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) holdOn(true); });
['pointerup', 'pointercancel', 'pointerleave', 'keyup', 'blur'].forEach(n => button.addEventListener(n, () => holdOn(false)));
