// Stack the cake. Purpose: celebrate a milestone. Tap to drop each layer on the one below.
const MILESTONE = clamp(parseInt(query.get('milestone'), 10) || 10, 1, 999);
const U = 39, X = 170, BASE = 286, LAYER = .893 * U, LAYERS = 5;
const RADIUS = [1.78, 1.6, 1.42, 1.24, 1.06], STAND = 2.1;
const REACH = 92, PERFECT = 7;                                   // how far the holder swings, and what counts as spot on
const STOPS = [-1, -.5, 0, .5, 1, .5, 0, -.5];                    // positions used when motion is reduced
let placed, falling, index, clock, perfect, note, bump, topped;

const towerTop = () => BASE - placed.length * LAYER;
const hang = () => Math.max(78, towerTop() - 100);                 // where the next layer waits, always below the rail
const under = () => placed.length ? placed[placed.length - 1] : { x: X, r: STAND };
function swing() {
  if (calm) return X + STOPS[Math.floor(clock / .7) % STOPS.length] * REACH;
  return X + Math.sin(clock * (2.5 + index * .32) - 1.4) * REACH;
}
function drop() {
  if (falling || index >= LAYERS || ending) return;
  begin(); falling = { i: index, x: swing(), y: hang(), vy: 60, a: 0, va: 0, missed: false }; GAME.paint();
}
function land() {
  const base = under(), gap = falling.x - base.x;
  if (Math.abs(gap) > base.r * U * .66) { falling.missed = true; falling.va = Math.sign(gap) * 3.4; falling.vx = Math.sign(gap) * 90; note = { key: 'miss', at: 0, x: falling.x }; return; }
  const spot = Math.abs(gap) <= PERFECT; if (spot) perfect += 1;
  placed = [...placed, { i: falling.i, x: spot ? base.x : falling.x, r: RADIUS[falling.i] }];
  note = spot ? { key: 'spot', at: 0, x: base.x } : null; bump = 0; next();
}
function next() { falling = null; index += 1; clock = 0; topped = index >= LAYERS ? 0 : null; GAME.paint(); }
function serve() {
  const n = placed.length, prize = n === LAYERS ? 'slice' : n >= 3 ? 'prize10' : null;
  if (prize) party(X, 90, ['#ffcf26', '#ff5e4b', '#fffdf3', '#8ccf62']);
  finish({ event: 'milestone_cake_finished', props: { milestone: MILESTONE, layers: n, perfect_drops: perfect }, profile: { last_milestone_celebrated: MILESTONE }, prize, n });
}

const GAME = {
  id: 'milestone_cake',
  text: {
    th: { title: `ครบ ${MILESTONE} ครั้งแล้ว!`, sub: 'แตะเพื่อวางเค้กให้ตรงชั้น', left: n => `อีก ${n} ชั้น`, wait: 'กำลังแต่งหน้าเค้ก', drop: 'วางเลย', spot: 'เป๊ะ!', miss: 'หลุด!', picture: 'เค้กห้าชั้นบนแท่นวาง', slice: 'เค้กฟรี 1 ชิ้น', prize10: 'ลด 10% ครั้งหน้า', full: 'เค้กครบ 5 ชั้น', fullSub: `ขอบคุณที่มาหาเรา ${MILESTONE} ครั้ง`, some: n => `เค้ก ${n} ชั้นก็อร่อย`, few: 'เค้กยังไม่เป็นทรง', fewSub: 'วางให้ได้ 3 ชั้นเพื่อรับรางวัล' },
    en: { title: `Visit number ${MILESTONE}!`, sub: 'Tap to drop each layer in line', left: n => n === 1 ? 'One layer left' : `${n} layers left`, wait: 'Adding the topping', drop: 'Drop it', spot: 'Perfect!', miss: 'Missed!', picture: 'A five-layer cake on a stand', slice: 'One free slice of cake', prize10: '10% off your next visit', full: 'All five layers', fullSub: `Thank you for ${MILESTONE} visits`, some: n => `A fine ${n}-layer cake`, few: 'That cake fell apart', fewSub: 'Land 3 layers to win a reward' },
  },
  reset() { placed = []; falling = null; index = 0; clock = 0; perfect = 0; note = null; bump = 9; topped = null; },
  paint() {
    headline(t('title'), index === 0 && !falling ? t('sub') : index < LAYERS ? t('left', LAYERS - index) : t('wait'));
    const b = $('.drop'); b.textContent = t('drop'); b.disabled = index >= LAYERS;
  },
  ending({ n }) { return n === LAYERS ? [t('full'), t('fullSub')] : n >= 3 ? [t('some', n), t('fullSub')] : [t('few'), t('fewSub')]; },
  draw(dt) {
    clock += dt; bump += dt;
    if (falling) {
      falling.vy += 2100 * dt; falling.y += calm && !falling.missed ? 999 : falling.vy * dt;
      if (falling.missed) { falling.a += falling.va * dt; falling.x += falling.vx * dt; if (calm || falling.y > H + 90) next(); }
      else if (falling.y >= towerTop()) { falling.y = towerTop(); land(); }
    }
    if (topped !== null) { topped += dt; if (!ending && topped > (calm || !placed.length ? .3 : 1)) serve(); }
    shadow(X, BASE + 1.4 * U, 92, 12, .4);
    sprite('cake-stand', X, BASE, U);
    const squash = calm ? 0 : Math.sin(bump * 20) * Math.exp(-bump * 8) * .16;
    let y = BASE;
    placed.forEach((p, k) => {
      const last = k === placed.length - 1, sy = last ? 1 - squash : 1;
      if (k) { const b = placed[k - 1]; ctx.save(); ctx.beginPath(); ctx.ellipse(b.x, y, b.r * U, b.r * U * .25, 0, 0, 7); ctx.clip(); shadow(p.x + 2, y + 3, p.r * U * 1.2, p.r * U * .36, .42); ctx.restore(); }
      sprite('cake-' + (p.i + 1), p.x, y, U, { sy, sx: last ? 1 + squash * .5 : 1 }); y -= LAYER;
    });
    if (topped !== null && placed.length >= 3) {
      const p = placed[placed.length - 1], drop = calm ? 0 : (1 - ease((topped - .15) / .45)) * -170, on = topped > .7 || calm;
      sprite('cake-topper', p.x, y + drop, U * .86); text(String(MILESTONE), p.x, y + drop - 1.31 * U * .86, MILESTONE > 99 ? 20 : 27, '#0b2818');
      [-1, 1].forEach(s => { sprite('cake-candle', p.x + s * .76 * U, y + 3 + drop, U * .8); if (on && !calm) { ctx.save(); ctx.globalAlpha = .16 + .08 * Math.sin(performance.now() / 90 + s); ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(p.x + s * .76 * U, y + drop - .92 * U, 15, 0, 7); ctx.fill(); ctx.restore(); } });
    }
    if (falling) sprite('cake-' + (falling.i + 1), falling.x, falling.y, U, { angle: falling.a });
    if (index < LAYERS) {
      const at = falling ? falling.from ?? (falling.from = falling.x) : swing(), holderY = hang(), rail = -view.y / view.s + 8;
      ctx.fillStyle = '#0a5230'; ctx.beginPath(); ctx.roundRect(24, rail - 4, W - 48, 8, 4); ctx.fill();
      ctx.fillStyle = '#efe7cf'; ctx.fillRect(at - 3.5, rail, 7, holderY - LAYER - 1.6 * U - rail);
      ctx.fillStyle = '#ffcf26'; ctx.beginPath(); ctx.roundRect(at - 17, rail - 7, 34, 14, 7); ctx.fill();
      if (!falling) sprite('cake-' + (index + 1), at, holderY, U);
      sprite('cake-holder', at, holderY - LAYER, U);
    }
    if (note && note.at < .8) { note.at += dt; ctx.save(); ctx.globalAlpha = clamp((.8 - note.at) * 4); text(t(note.key), clamp(note.x, 70, W - 70), towerTop() - 30 - (calm ? 0 : ease(note.at / .5) * 18), 25, note.key === 'spot' ? '#ffdf4d' : '#fff8e4'); ctx.restore(); }
  },
};
$('.drop').addEventListener('pointerdown', event => { if (!event.button) drop(); });
$('.drop').addEventListener('click', event => { if (event.detail === 0) drop(); });
canvas.addEventListener('pointerdown', event => { if (!event.button) drop(); });
