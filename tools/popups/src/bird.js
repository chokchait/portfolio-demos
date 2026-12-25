// Fly, chick. Purpose: a weekly score to beat, so people open the app again. Tap to flap through the gaps.
const GROUND = 322, X0 = 96, GATES = 8, SPACE = 168, PULL = 1050, LIFT = -318, BODY = 14, POLE = 27;
const SPEED = 118 * (calm ? .75 : 1), HOLE = i => 150 - i * 4;    // the gaps get a little tighter
let y, v, run, gates, passed, state, clock, flapAt;

const heights = () => { let last = 168; return Array.from({ length: GATES }, () => { last = clamp(last + (Math.random() - .5) * 150, 108, 232); return last; }); };
const gateX = i => 330 + i * SPACE - run;
function flap() { if (ending || state === 'hit' || state === 'home') return; begin(); if (state === 'ready') { state = 'fly'; GAME.paint(); } v = LIFT; flapAt = 0; }
function stop(how) { state = how; clock = 0; if (how === 'hit') v = -210; else party(X0 + 40, 90, ['#ffcf26', '#ff5e4b', '#fffdf3', '#27a562']); GAME.paint(); }

const GAME = {
  id: 'weekly_flight',
  text: {
    th: { title: 'เจี๊ยบแดงหัดบิน', sub: 'แตะเพื่อบินลอดช่องให้ครบ 8', go: 'แตะเพื่อบิน', wait: 'รอดูนะ', double: 'แต้ม x2 สัปดาห์นี้', plus20: 'รับเพิ่ม 20 แต้ม', home: 'บินครบ 8 ช่อง', homeSub: 'สัปดาห์หน้ามีด่านใหม่', some: n => `ผ่านไป ${n} ช่อง`, someSub: 'อีกนิดเดียวก็ครบแล้ว', bad: n => n ? `ผ่านไป ${n} ช่อง` : 'โอ๊ะ ชนซะแล้ว', badSub: 'ผ่าน 3 ช่องเพื่อรับรางวัล', picture: 'ลูกเจี๊ยบสีแดงบินผ่านช่องระหว่างเสา' },
    en: { title: 'Red Chick learns to fly', sub: 'Tap to fly through all 8 gaps', go: 'Tap to fly', wait: 'Wait for it', double: 'Double points this week', plus20: '20 extra points', home: 'All 8 gaps', homeSub: 'A new course opens next week', some: n => `${n} gaps cleared`, someSub: 'So close to a full run', bad: n => n ? `${n} ${n === 1 ? 'gap' : 'gaps'} cleared` : 'Oh no, a bump', badSub: 'Clear 3 gaps to win a reward', picture: 'A red chick flying through gaps between poles' },
  },
  reset() { y = 165; v = 0; run = 0; gates = heights(); passed = 0; state = 'ready'; clock = 0; flapAt = 9; },
  paint() { headline(t('title'), t('sub')); const b = $('.go'), done = state === 'hit' || state === 'home'; b.textContent = t(done ? 'wait' : 'go'); b.disabled = done; },
  ending(r) { return r.passed === GATES ? [t('home'), t('homeSub')] : r.passed >= 3 ? [t('some', r.passed), t('someSub')] : [t('bad', r.passed), t('badSub')]; },
  draw(dt) {
    clock += dt; flapAt += dt; const e = edges();
    if (state === 'ready') y = 165 + (calm ? 0 : Math.sin(clock * 3) * 7);
    if (state === 'fly') {
      run += SPEED * dt; v += PULL * dt; y = Math.max(e.t + 20, y + v * dt);
      gates.forEach((g, i) => { const x = gateX(i); if (Math.abs(x - X0) < POLE + BODY - 5 && Math.abs(y - g) > HOLE(i) / 2 - BODY && state === 'fly') stop('hit'); if (i === passed && x < X0 - POLE) { passed += 1; pop(String(passed), X0 + 4, y - 34, '#ffdf4d', 34); if (passed === GATES) stop('home'); } });
      if (y > GROUND - BODY && state === 'fly') stop('hit');
    } else if (state === 'hit') { v += PULL * dt; y = Math.min(GROUND - BODY, y + v * dt); } else if (state === 'home') { run += SPEED * dt; y += (130 + Math.sin(clock * 9) * 12 - y) * Math.min(1, dt * 5); }
    if ((state === 'hit' || state === 'home') && !ending && clock > (state === 'home' ? 1 : .8)) finish({ event: 'weekly_flight_finished', props: { gaps_cleared: passed, finished: passed === GATES }, profile: { flight_last_score: passed }, prize: passed === GATES ? 'double' : passed >= 3 ? 'plus20' : null, passed });

    const slide = calm ? 0 : run, far = (w, k) => -((slide * k) % w);
    ctx.fillStyle = '#fffdf3'; for (let x = far(230, .15) - 60; x < e.r + 80; x += 230) [[0, 76, 17], [20, 68, 23], [44, 76, 16], [120, 128, 12], [136, 122, 16], [153, 129, 11]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(x + a, b, r, 0, 7); ctx.fill(); });
    ctx.fillStyle = '#93dba4'; for (let x = far(190, .35) - 100; x < e.r + 120; x += 190) { ctx.beginPath(); ctx.ellipse(x, GROUND + 20, 120, 78, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#6fcb86'; for (let x = far(150, .6) - 100; x < e.r + 120; x += 150) { ctx.beginPath(); ctx.ellipse(x, GROUND + 20, 84, 48, 0, 0, 7); ctx.fill(); }
    gates.forEach((g, i) => {
      const x = gateX(i); if (x < e.l - 60 || x > e.r + 60) return; const half = HOLE(i) / 2;
      [[e.t - 30, g - half, 1], [g + half, GROUND + 6, -1]].forEach(([a, b, up]) => {
        const body = ctx.createLinearGradient(x - POLE, 0, x + POLE, 0); body.addColorStop(0, '#ffd95a'); body.addColorStop(.3, '#ffe58a'); body.addColorStop(1, '#f2b418'); ctx.fillStyle = body; ctx.fillRect(x - POLE + 4, a, POLE * 2 - 8, b - a);
        ctx.fillStyle = 'rgba(255,253,243,.85)'; for (let s = up > 0 ? b - 48 : a + 34; s > a - 20 && s < b + 20; s -= up * 38) if (s > a && s + 14 < b) ctx.fillRect(x - POLE + 4, s, POLE * 2 - 8, 14);
        const cap = up > 0 ? b - 20 : a; ctx.fillStyle = body; ctx.beginPath(); ctx.roundRect(x - POLE - 3, cap, POLE * 2 + 6, 20, 10); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.roundRect(x - POLE + 5, cap + 5, 20, 5, 2.5); ctx.fill();
      });
    });
    ctx.fillStyle = '#3fae68'; ctx.fillRect(e.l, GROUND, e.r - e.l, e.b - GROUND); ctx.fillStyle = '#5cc582'; ctx.fillRect(e.l, GROUND, e.r - e.l, 6);
    const lean = state === 'hit' ? Math.min(1.5, clock * 4) : calm ? 0 : clamp(v / 620, -.38, .7);
    if (state === 'hit' && y > GROUND - BODY - 2) shadow(X0, GROUND + 3, 24, 5, .3);
    sprite(flapAt < .16 || (state === 'ready' && !calm && Math.sin(clock * 9) > 0) ? 'bird-1' : 'bird-0', X0, y + 4, 19, { angle: lean });
  },
};
press($('.go'), flap); canvas.addEventListener('pointerdown', e => { if (!e.button) flap(); });
$('.card').addEventListener('keydown', e => { if (e.target === $('.card') && (e.key === ' ' || e.key === 'ArrowUp') && !e.repeat) { e.preventDefault(); flap(); } });
