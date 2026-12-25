// Bop the mole. Purpose: fill a slow afternoon. Tap the moles, leave the bunny alone.
const COLS = [92, 248], ROWS = [112, 206, 300], TIME = 12, U = 29, GOOD = 12, SOME = 5;
const HOLES = ROWS.flatMap(y => COLS.map(x => [x, y])), PLAN = ['plain', 'plain', 'gold', 'plain', 'bunny', 'plain', 'plain', 'gold', 'bunny', 'plain'];
let left, up, made, wait, score, hits, slips, running, over, bonk, byKey, lastHole;

function hit(i) {
  if (over !== null || ending) return; begin(); if (!running) { running = true; GAME.paint(); }
  const m = up.find(o => o.i === i && !o.hit && o.at > .04), [x, y] = HOLES[i]; bonk = { x, y, at: 0 };
  if (!m) return; m.hit = true; m.at = Math.max(m.at, .12); m.end = m.at + .42;
  const worth = { plain: 1, gold: 3, bunny: -2 }[m.kind]; score = Math.max(0, score + worth); if (m.kind === 'bunny') slips += 1; else hits += 1;
  pop(m.kind === 'bunny' ? t('sorry') : '+' + worth, clamp(x, 70, W - 70), y - 62, m.kind === 'bunny' ? '#ff9b80' : m.kind === 'gold' ? '#ffdf4d' : '#fffdf3', m.kind === 'gold' ? 32 : 26); GAME.paint();
}

const GAME = {
  id: 'slow_hour_moles',
  text: {
    th: { title: 'ตัวตุ่นบุกสวน', sub: 'แตะตัวตุ่น อย่าโดนกระต่าย', tip: 'หมวกเหลืองได้ 3 แต้ม', count: n => `${n} แต้ม`, sorry: 'โอ๊ย!', spot: n => `หลุมที่ ${n}`, upsize: 'อัปไซซ์ฟรีถึง 4 โมงเย็น', topping: 'ท็อปปิ้งฟรี 1 อย่าง', good: r => `ตีได้ ${r.score} แต้ม`, goodSub: 'สวนปลอดภัยแล้ว', someSub: 'ทำ 12 แต้มเพื่ออัปไซซ์ฟรี', bad: 'ตัวตุ่นไวกว่า', badSub: 'ทำ 5 แต้มเพื่อรับรางวัล', picture: 'สวนมีหกหลุม ตัวตุ่นโผล่ขึ้นมาทีละตัว' },
    en: { title: 'Moles in the garden', sub: 'Tap the moles, spare the bunny', tip: 'A yellow hat is worth 3', count: n => n === 1 ? '1 point' : `${n} points`, sorry: 'Ouch!', spot: n => `Hole ${n}`, upsize: 'Free upsize until 4 pm', topping: 'One free topping', good: r => `You scored ${r.score}`, goodSub: 'The garden is safe', someSub: 'Score 12 for a free upsize', bad: 'The moles were faster', badSub: 'Score 5 to win a reward', picture: 'A garden with six holes and moles popping up' },
  },
  reset() { left = TIME; up = []; made = score = hits = slips = 0; wait = .5; running = false; over = null; bonk = null; byKey = false; lastHole = -1; },
  paint() { headline(t('title'), t(running ? 'tip' : 'sub')); $('.meter span').textContent = t('count', score); spots.forEach((s, i) => s.el.setAttribute('aria-label', t('spot', i + 1))); },
  ending(r) { return r.score >= GOOD ? [t('good', r), t('goodSub')] : r.score >= SOME ? [t('good', r), t('someSub')] : [t('bad'), t('badSub')]; },
  draw(dt) {
    const pace = running ? 1 - left / TIME : 0;
    if (running && over === null && (left -= dt) <= 0) over = 0;
    if (over !== null && !ending && (over += dt) > .6) { if (score >= SOME) party(W / 2, 90, ['#ffcf26', '#ff5e4b', '#fffdf3', '#27a562']); finish({ event: 'mole_hits_finished', props: { score, moles_hit: hits, bunnies_hit: slips }, profile: { slow_hour_score: score }, prize: score >= GOOD ? 'upsize' : score >= SOME ? 'topping' : null, score }); }
    $('.meter').style.setProperty('--left', over !== null ? 0 : clamp(left / TIME));
    if (over === null && (wait -= dt) <= 0 && up.length < (running ? 3 : 1)) {
      const free = HOLES.map((_, i) => i).filter(i => i !== lastHole && !up.some(o => o.i === i)), i = free[Math.floor(Math.random() * free.length)]; lastHole = i;
      const kind = running ? PLAN[made % PLAN.length] : 'plain'; if (running) made += 1; up = [...up, { i, kind, at: 0, end: (running ? 1.25 - pace * .35 : 2.2) * (byKey || calm ? 1.7 : 1) }]; wait = running ? .5 - pace * .14 : .6;
    }
    up = up.map(o => ({ ...o, at: o.at + dt })).filter(o => o.at < o.end);
    const e = edges(); ctx.fillStyle = '#9ad65f'; for (let k = 0; k < 4; k++) { const y = 60 + k * 94; ctx.beginPath(); ctx.roundRect(e.l - 10, y, e.r - e.l + 20, 47, 0); ctx.fill(); }
    [[24, 70], [170, 158], [318, 172], [22, 254], [172, 262], [316, 78]].forEach(([x, y], i) => { ctx.fillStyle = '#fffdf3'; for (let p = 0; p < 5; p++) { const a = p * 1.257; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 3.8, 0, 7); ctx.fill(); } ctx.fillStyle = i % 2 ? '#ff7a5c' : '#ffcf26'; ctx.beginPath(); ctx.arc(x, y, 3.6, 0, 7); ctx.fill(); });
    HOLES.forEach(([x, y], i) => {
      ctx.fillStyle = '#6d4630'; ctx.beginPath(); ctx.ellipse(x, y + 6, 56, 21, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#93624a'; ctx.beginPath(); ctx.ellipse(x, y + 2, 56, 21, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#3a2418'; ctx.beginPath(); ctx.ellipse(x, y, 43, 14.5, 0, 0, 7); ctx.fill();
      const m = up.find(o => o.i === i); if (!m) return;
      const rise = calm ? 1 : m.hit ? clamp((m.end - m.at) / .26) : Math.min(ease(m.at / .14), clamp((m.end - m.at) / .14)), dizzy = m.hit && !calm ? Math.sin(m.at * 40) * .08 : 0;
      ctx.save(); ctx.beginPath(); ctx.rect(x - 60, y - 130, 120, 130); ctx.ellipse(x, y, 43, 14.5, 0, 0, Math.PI); ctx.clip();
      const squash = m.hit && !calm ? .84 : 1; sprite(m.kind === 'bunny' ? 'toy-bunny' : 'mole-' + m.kind, x, y - 24 + (1 - rise) * 92, m.kind === 'bunny' ? 26 : U, { angle: dizzy, sy: squash, sx: 2 - squash }); ctx.restore();
      if (m.hit) for (let s = 0; s < 3; s++) { const a = (calm ? 0 : m.at * 9) + s * 2.1; star(x + Math.cos(a) * 30, y - 66 + Math.sin(a) * 9, 7); }
    });
    if (bonk && (bonk.at += dt) < .24) { const k = Math.min(1, bonk.at / .07); sprite('mole-mallet', bonk.x + 44, bonk.y - 34, 27, { angle: calm ? -.9 : .5 - k * 1.5 }); }
  },
};
function star(x, y, r) { ctx.fillStyle = '#ffdf4d'; ctx.strokeStyle = '#7a4a24'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * .48 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
addSpots(HOLES.map(([x, y]) => [x, y - 30]), 104, hit);
// Keys 1 to 6 hit a hole directly. With keys the moles stay up longer.
$('.card').addEventListener('keydown', e => { byKey = true; const i = +e.key - 1; if (i >= 0 && i < HOLES.length && !e.repeat) hit(i); });
$('.card').addEventListener('pointerdown', () => { byKey = false; });
