// Walk the path. Purpose: something to do while an order is on its way. Drag, and stay off the edges.
const PATH = [[40, 306], [150, 306], [150, 224], [44, 224], [44, 134], [134, 134], [134, 50], [228, 50], [228, 160], [300, 160], [300, 262]];
const WIDE = 46, SAFE = 17, BUMPS = 3, PACE = 460, NEAR = 15;     // path width, how far from the middle is allowed, chances, top speed
let who, goals, passed, bumps, shake, walk, face, over, hold;

const parts = PATH.slice(1).map((p, i) => [PATH[i], p]);
const off = (x, y) => Math.min(...parts.map(([[ax, ay], [bx, by]]) => { const dx = bx - ax, dy = by - ay, k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); return Math.hypot(x - ax - dx * k, y - ay - dy * k); }));
/** more = the finger is still down, so follow every place it passed instead of cutting the corner. */
function go(x, y, more = false) { if (over !== null || ending || shake > .25) return; begin(); const to = { x: clamp(x, 0, W), y: clamp(y, 0, H) }; goals = more ? [...goals, to] : [to]; }
function bump() {
  bumps += 1; shake = .6; const [x, y] = PATH[passed]; pop(t('ouch'), clamp(who.x, 50, W - 50), who.y - 26, '#ffdf4d', 26); who = { x, y }; goals = []; hold = null; if (bumps >= BUMPS) over = 0; GAME.paint();
}

const GAME = {
  id: 'delivery_trail',
  text: {
    th: { title: 'พาน้องกบไปส่งของ', sub: 'ลากไปหาน้องหมี อย่าโดนขอบ', left: n => `โดนขอบได้อีก ${n} ครั้ง`, ouch: 'โดนขอบ!', go: 'ลากตรงนี้ก็ได้', prize15: 'ลด 15% ออเดอร์ถัดไป', prize10: 'ลด 10% ออเดอร์ถัดไป', good: 'ส่งถึงมือแล้ว', goodSub: r => r.bumps ? 'ของจริงก็ใกล้ถึงคุณแล้ว' : 'ไม่โดนขอบเลยสักครั้ง', bad: 'น้องกบหลงทาง', badSub: 'ลองใหม่ ค่อย ๆ ลากตรงกลางทาง', picture: 'ทางเดินคดเคี้ยว น้องกบอยู่มุมล่างซ้าย น้องหมีรออยู่ปลายทาง' },
    en: { title: 'Help Frog deliver', sub: 'Drag to Bear and keep off the edges', left: n => `${n} more ${n === 1 ? 'bump' : 'bumps'} allowed`, ouch: 'Oops!', go: 'You can drag here too', prize15: '15% off your next order', prize10: '10% off your next order', good: 'Delivered', goodSub: r => r.bumps ? 'Your real order is close too' : 'You never touched the edge', bad: 'Frog got lost', badSub: 'Try again, slow and in the middle', picture: 'A winding path from Frog at the bottom left to Bear at the end' },
  },
  reset() { who = { x: PATH[0][0], y: PATH[0][1] }; goals = []; passed = 0; bumps = 0; shake = 0; walk = 0; face = 1; over = null; hold = null; },
  paint() { headline(t('title'), bumps ? t('left', BUMPS - bumps) : t('sub')); $('.drag').textContent = t('go'); },
  ending(r) { return r.prize ? [t('good'), t('goodSub', r)] : [t('bad'), t('badSub')]; },
  draw(dt) {
    shake = Math.max(0, shake - dt); const end = PATH[PATH.length - 1];
    if (goals.length && over === null) {
      let room = PACE * dt;
      while (room > 0 && goals.length) {
        const [to] = goals, dx = to.x - who.x, dy = to.y - who.y, d = Math.hypot(dx, dy); if (d < .5) { goals = goals.slice(1); continue; }
        const s = Math.min(d, room, 3); who = { x: who.x + dx / d * s, y: who.y + dy / d * s }; room -= s; walk += s; if (Math.abs(dx) > 2) face = Math.sign(dx);
        if (off(who.x, who.y) > SAFE) { bump(); break; }
      }
      if (passed + 1 < PATH.length && Math.hypot(who.x - PATH[passed + 1][0], who.y - PATH[passed + 1][1]) < NEAR) passed += 1;
      if (passed === PATH.length - 1) { over = 0; goals = []; party(end[0] - 40, 150, ['#ffcf26', '#ff5e4b', '#fffdf3', '#b9e34e']); }
    }
    if (over !== null && !ending && (over += dt) > (calm ? .2 : .8)) { const won = passed === PATH.length - 1; finish({ event: 'delivery_trail_finished', props: { arrived: won, bumps }, profile: won ? { waiting_game: 'arrived' } : null, prize: won ? (bumps ? 'prize10' : 'prize15') : null, bumps }); }
    const road = (width, color, dash) => { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); ctx.beginPath(); PATH.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.setLineDash([]); };
    ctx.save(); if (shake && !calm) ctx.translate(Math.sin(shake * 60) * 5 * shake, 0);
    ctx.save(); ctx.translate(0, 6); road(WIDE + 8, '#178048'); ctx.restore(); road(WIDE + 8, shake > .2 ? '#ff5e4b' : '#fffdf3'); road(WIDE, '#ffe39a'); road(4, '#f0c75c', [1, 15]);
    [[92, 262, 15], [248, 226, 19], [80, 86, 17], [186, 104, 12], [286, 76, 20], [214, 292, 15], [100, 178, 10]].forEach(([x, y, r]) => { ctx.fillStyle = '#178048'; ctx.beginPath(); ctx.ellipse(x, y + r * .8, r, r * .35, 0, 0, 7); ctx.fill(); [[0, 0, 1, '#57c46f'], [-.25, -.25, .55, '#86dc83']].forEach(([a, b, k, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + a * r, y + b * r, r * k, 0, 7); ctx.fill(); }); });
    const joy = passed === PATH.length - 1 && !calm ? Math.abs(Math.sin((over || 0) * 9)) * 8 : 0;
    shadow(end[0], end[1] + 12, 17, 5, .3); sprite('toy-bear', end[0], end[1] - 8 - joy, 17);
    const hop = calm || !goals.length ? 0 : Math.abs(Math.sin(walk / 9)) * 5; shadow(who.x, who.y + 11, 15, 4.5, .3);
    if (!calm && !walk) { const k = performance.now() / 900 % 1; ctx.save(); ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#0c6a3b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(who.x, who.y - 4, 18 + k * 16, 0, 7); ctx.stroke(); ctx.restore(); }
    if (passed < PATH.length - 1) sprite('toy-frog', who.x, who.y - 7 - hop, 15.5, { sx: face, angle: calm ? 0 : Math.sin(walk / 9) * .1 }); else sprite('toy-frog', end[0] - 32, end[1] - 8 - joy, 15.5);
    ctx.restore();
  },
};
const handle = $('.drag');
[canvas, handle].forEach(el => {
  el.addEventListener('pointerdown', e => { if (e.button) return; el.setPointerCapture(e.pointerId); hold = { id: e.pointerId, from: spot(e), who: { ...who }, moved: false }; });
  el.addEventListener('pointermove', e => { if (!hold || hold.id !== e.pointerId) return; const p = spot(e), dx = p.x - hold.from.x, dy = p.y - hold.from.y; if (!hold.moved && Math.hypot(dx, dy) < 5) return; hold.moved = true; go(hold.who.x + dx, hold.who.y + dy, true); });
  el.addEventListener('pointerup', e => { if (hold && !hold.moved && el === canvas) { const p = spot(e); go(p.x, p.y); } hold = null; });   // a tap walks straight to that place
  el.addEventListener('pointercancel', () => { hold = null; });
});
// A screen reader or switch press walks to the next corner.
handle.addEventListener('click', e => { if (e.detail === 0 && passed + 1 < PATH.length) go(...PATH[passed + 1]); });
$('.card').addEventListener('keydown', e => { const step = { ArrowLeft: [-22, 0], ArrowRight: [22, 0], ArrowUp: [0, -22], ArrowDown: [0, 22] }[e.key]; if (step) { e.preventDefault(); go(who.x + step[0], who.y + step[1]); } });
