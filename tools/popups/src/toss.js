// Fill the basket. Purpose: bring back a cart that was left behind. Flick each item into the basket.
const X = W / 2, BY = 112, RIM = 98, START = 286, U = 34, TRIES = 5, FLY = .62;
const ITEMS = ['mango', 'strawberry', 'pistachio'], PLACES = [[-23, -15], [23, -15], [0, -25]];
const STOPS = [-1, 0, 1, 0];                                      // basket positions when motion is reduced
let pile, inside, tries, thrown, fly, clock, reach, dip, done, drag, back;

const basketX = () => X + (calm ? STOPS[Math.floor(clock / 1.1) % 4] : Math.sin(clock * (1.25 + inside.length * .22))) * reach;
const arc = p => START - 754 * p + 564 * p * p;                   // up past the basket, then down into it
function toss(to) {
  if (fly || done !== null || ending || !pile.length) return;
  begin(); thrown += 1; tries -= 1; fly = { f: pile[0], p: 0, from: X, to: clamp(to, -30, W + 30), stage: 'air' }; pile = pile.slice(1); GAME.paint();
}
function arrive() {
  const gap = fly.to - basketX();
  if (Math.abs(gap) < 56) { inside = [...inside, { f: fly.f, at: 0, gap }]; dip = 0; pop(t(Math.abs(gap) < 14 ? 'spot' : 'in'), clamp(fly.to, 60, W - 60), 44, '#ffdf4d', 28); fly = null; settle(); return; }
  fly = { ...fly, stage: 'fall', x: fly.to, y: RIM, vx: Math.abs(gap) < 84 ? Math.sign(gap) * 130 : 0, vy: Math.abs(gap) < 84 ? -190 : 500 };
}
function settle() { if (inside.length === ITEMS.length || !tries) done = 0; GAME.paint(); }

const GAME = {
  id: 'cart_toss',
  text: {
    th: { title: 'ของในตะกร้ายังรออยู่', sub: 'ปัดขึ้นเพื่อโยนลงตะกร้า', left: (n, k) => `เหลือของ ${n} ชิ้น โยนได้อีก ${k} ครั้ง`, go: 'โยนตรงกลาง', wait: 'รอดูนะ', in: 'ลง!', spot: 'เป๊ะ!', free10: 'ส่งฟรี และลด 10%', free: 'ส่งฟรีออเดอร์นี้', good: 'ครบทั้ง 3 ชิ้น', goodSub: r => r.thrown === 3 ? 'ไม่พลาดเลยสักครั้ง' : 'ตะกร้าพร้อมสั่งแล้ว', bad: n => `ลงตะกร้า ${n} ชิ้น`, badSub: 'โยนให้ครบ 3 ชิ้นเพื่อรับส่งฟรี', picture: 'ตะกร้าแกว่งไปมา ด้านล่างมีขนมผลไม้รอให้โยน' },
    en: { title: 'Your basket is waiting', sub: 'Flick up to throw each one in', left: (n, k) => `${n} to go, ${k} ${k === 1 ? 'throw' : 'throws'} left`, go: 'Throw to the middle', wait: 'Wait for it', in: 'In!', spot: 'Perfect!', free10: 'Free delivery and 10% off', free: 'Free delivery on this order', good: 'All three are in', goodSub: r => r.thrown === 3 ? 'Not a single miss' : 'Your basket is ready to order', bad: n => `${n} of 3 landed`, badSub: 'Land all three to win free delivery', picture: 'A swinging basket with fruit sweets below, ready to throw' },
  },
  reset() { pile = [...ITEMS]; inside = []; tries = TRIES; thrown = 0; fly = null; clock = 0; reach = 0; dip = 9; done = null; drag = null; back = { x: 0, y: 0 }; },
  paint() { headline(t('title'), thrown ? t('left', ITEMS.length - inside.length, tries) : t('sub')); const b = $('.go'); b.textContent = t(done === null ? 'go' : 'wait'); b.disabled = done !== null; },
  ending(r) { return r.prize ? [t('good'), t('goodSub', r)] : [t('bad', inside.length), t('badSub')]; },
  draw(dt) {
    clock += dt; dip += dt; const want = inside.length === 3 ? 0 : [40, 66, 84][inside.length]; reach += (want - reach) * Math.min(1, dt * 2);
    if (done !== null && !ending && (done += dt) > (calm ? .2 : .8)) { const all3 = inside.length === 3; if (all3) party(X, 90, ['#ffcf26', '#ff5e4b', '#fffdf3', '#27a562']); finish({ event: 'cart_toss_finished', props: { items_in: inside.length, cart_items: 3, throws: thrown }, profile: all3 ? { cart_reward: thrown === 3 ? 'free_delivery_10' : 'free_delivery' } : null, prize: all3 ? (thrown === 3 ? 'free10' : 'free') : null, thrown }); }
    const bx = basketX(), by = BY + (calm ? 0 : Math.sin(dip * 16) * Math.exp(-dip * 6) * 9), e = edges(), tilt = calm ? 0 : -Math.cos(clock * (1.25 + inside.length * .22)) * reach / 1400;
    ctx.fillStyle = '#f0957c'; ctx.beginPath(); ctx.roundRect(24, e.t + 6, W - 48, 8, 4); ctx.fill();
    ctx.strokeStyle = '#fffdf3'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(bx, e.t + 10); ctx.lineTo(bx, by - 62); ctx.stroke();
    ctx.fillStyle = '#0c6a3b'; ctx.beginPath(); ctx.roundRect(bx - 17, e.t + 3, 34, 14, 7); ctx.fill();
    shadow(X, START + 24, 46, 9, .22);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(tilt); sprite('basket-back', 0, 0, U);
    inside = inside.map(i => ({ ...i, at: Math.min(1, i.at + dt * 6) })); inside.forEach((i, k) => sprite('sweet-' + i.f, i.gap + (PLACES[k][0] - i.gap) * i.at, PLACES[k][1], 21, { angle: k * .5 - .4 }));
    if (!fly || fly.stage !== 'air' || fly.p < .668) sprite('basket-front', 0, 0, U); ctx.restore();
    pile.slice(fly ? 0 : 1).forEach((f, k) => { const x = X + (k ? 104 : -104); shadow(x, START + 24, 26, 6, .2); sprite('sweet-' + f, x, START + 4, 24); });
    if (!fly && pile.length) {
      if (!drag) back = { x: back.x * (1 - Math.min(1, dt * 14)), y: back.y * (1 - Math.min(1, dt * 14)) };
      const lure = calm || thrown || drag ? 0 : Math.max(0, Math.sin(clock * 3)) * 10; sprite('sweet-' + pile[0], X + back.x, START + back.y - lure, 44);
    }
    if (fly && fly.stage === 'air') {
      fly.p += dt / (calm ? .02 : FLY); const p = Math.min(1, fly.p); sprite('sweet-' + fly.f, fly.from + (fly.to - fly.from) * p, arc(p), 44 - 23 * p, { angle: p * 5 });
      if (p >= .668) { ctx.save(); ctx.translate(bx, by); ctx.rotate(tilt); sprite('basket-front', 0, 0, U); ctx.restore(); } if (fly.p >= 1) arrive();
    } else if (fly) { fly.vy += 1300 * dt; fly.x += fly.vx * dt; fly.y += fly.vy * dt; sprite('sweet-' + fly.f, fly.x, fly.y, 21, { angle: fly.y / 40 }); if (fly.y > H + 60 || calm) { pile = [...pile, fly.f]; fly = null; settle(); } }
  },
};
canvas.addEventListener('pointerdown', e => { if (e.button || fly) return; canvas.setPointerCapture(e.pointerId); drag = { id: e.pointerId, from: spot(e) }; });
canvas.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId) return; const p = spot(e); back = { x: clamp((p.x - drag.from.x) * .5, -40, 40), y: clamp((p.y - drag.from.y) * .5, -40, 20) }; });
canvas.addEventListener('pointerup', e => {
  if (!drag || drag.id !== e.pointerId) return; const p = spot(e), dx = p.x - drag.from.x, dy = p.y - drag.from.y; drag = null;
  if (Math.hypot(dx, dy) < 10) { if (p.y < 220) toss(p.x); return; }   // a tap throws to that place
  if (dy < -14) toss(X + dx / -dy * (START - RIM));
});
canvas.addEventListener('pointercancel', () => { drag = null; });
press($('.go'), () => toss(X));
