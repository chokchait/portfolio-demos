// Claw machine. Purpose: launch new characters and learn which one people want. Move the claw, then grab.
const U = 38, CX = W / 2, CY = 176, FLOOR = 262, TOY = 27, GAP = 84, TRIES = 3, HOME = 104, LOW = 184, SPEED = 34;
const TOYS = ['cat', 'bear', 'frog', 'bunny', 'chick'], LOOP = GAP * TOYS.length, LIMIT = 92;
let belt, claw, mode, clock, tries, held, dirs, goal, grip, winner, clockAll;

const toyX = i => { const x = ((i * GAP + belt) % LOOP + LOOP) % LOOP; return CX - LOOP / 2 + x; };
function steer(dir, on) { if (mode !== 'move') { dirs = new Set(); return; } begin(); goal = null; dirs = new Set([...dirs].filter(d => d !== dir)); if (on) dirs.add(dir); }
function nudge(dir) { if (mode === 'move') { begin(); goal = clamp((goal ?? claw.x) + dir * 24, CX - LIMIT, CX + LIMIT); } }
function drop() {
  if (mode !== 'move' || ending) return; begin(); dirs = new Set(); goal = null; mode = 'down'; clock = 0; tries -= 1;
  const near = TOYS.map((toy, i) => ({ toy, i, gap: toyX(i) - claw.x })).sort((a, b) => Math.abs(a.gap) - Math.abs(b.gap))[0];
  grip = Math.abs(near.gap) < 15 ? { ...near, firm: true } : Math.abs(near.gap) < 30 ? { ...near, firm: false } : null; GAME.paint();
}

const GAME = {
  id: 'new_toy_claw',
  text: {
    th: { title: 'เพื่อนใหม่มาแล้ว', sub: 'เลื่อนให้ตรงตัวที่ชอบ แล้วกดคีบ', left: n => n ? `คีบได้อีก ${n} ครั้ง` : 'ครั้งสุดท้ายแล้ว', grab: 'คีบ', west: 'เลื่อนซ้าย', east: 'เลื่อนขวา', slip: 'หลุดมือ!', miss: 'พลาด!', early: r => `ซื้อ${GAME.text.th.names[r.toy]}ก่อนใคร 1 วัน`, names: { cat: 'น้องแมว', bear: 'น้องหมี', frog: 'น้องกบ', bunny: 'น้องกระต่าย', chick: 'เจี๊ยบแดง' }, good: r => `ได้${GAME.text.th.names[r.toy]}แล้ว`, goodSub: 'เราจะบอกคุณก่อนวันวางขาย', bad: 'ยังคีบไม่ได้เลย', badSub: 'ลองใหม่ ให้ที่คีบอยู่ตรงหัวพอดี', picture: 'ตู้คีบมีตุ๊กตาห้าตัวเลื่อนไปมา' },
    en: { title: 'Meet the new crew', sub: 'Line up your favourite, then grab', left: n => n ? `${n} more ${n === 1 ? 'try' : 'tries'}` : 'Last try', grab: 'Grab', west: 'Move left', east: 'Move right', slip: 'It slipped!', miss: 'Missed!', early: r => `Buy ${GAME.text.en.names[r.toy]} a day early`, names: { cat: 'Cat', bear: 'Bear', frog: 'Frog', bunny: 'Bunny', chick: 'Red Chick' }, good: r => `${GAME.text.en.names[r.toy]} is yours`, goodSub: 'We will tell you before launch day', bad: 'Nothing in the claw', badSub: 'Try again, right above the head', picture: 'A claw machine with five toys moving past' },
  },
  reset() { belt = 20; claw = { x: CX, y: HOME, v: 0 }; mode = 'move'; clock = 0; clockAll = 0; tries = TRIES; dirs = new Set(); goal = null; grip = null; winner = null; },
  paint() { headline(t('title'), tries === TRIES ? t('sub') : mode === 'show' ? t('sub') : t('left', tries)); $('.grab').textContent = t('grab'); $('.grab').disabled = mode !== 'move'; $('.west').setAttribute('aria-label', t('west')); $('.east').setAttribute('aria-label', t('east')); },
  ending(r) { return r.toy ? [t('good', r), t('goodSub')] : [t('bad'), t('badSub')]; },
  draw(dt) {
    clock += dt; clockAll += dt; const quick = calm ? 6 : 1;
    if (mode === 'move') {
      belt -= SPEED * (calm ? .4 : 1) * dt;
      const push = (dirs.has('east') ? 1 : 0) - (dirs.has('west') ? 1 : 0), want = goal !== null ? clamp((goal - claw.x) * 12, -330, 330) : push * 165;
      claw.v += (want - claw.v) * Math.min(1, dt * 14); claw.x = clamp(claw.x + claw.v * dt, CX - LIMIT, CX + LIMIT);
    } else if (mode === 'down') { claw.y = HOME + (LOW - HOME) * ease(clock * quick / .55); if (clock * quick > .85) { mode = 'up'; clock = 0; held = grip; } }
    else if (mode === 'up') {
      claw.y = LOW + (HOME - LOW) * clamp(clock * quick / .8);
      if (held && !held.firm && claw.y < (HOME + LOW) / 2 + 6) { held = { ...held, falling: 0, from: claw.y - LOW }; grip = held; held = null; pop(t('slip'), CX, 80, '#ffdf4d', 28); }
      if (!grip && clock < dt * 1.5) pop(t('miss'), CX, 80, '#ffdf4d', 28);
      if (clock * quick > 1.1) { if (held) { winner = held; mode = 'show'; clock = 0; party(CX, 110, ['#ffcf26', '#ff5e4b', '#fffdf3', '#27a562']); } else if (tries) { mode = 'move'; grip = null; } else { mode = 'show'; clock = 0; } GAME.paint(); }
    } else if (!ending && clock * quick > .75) finish({ event: 'new_toy_claw_finished', props: { toy: winner ? winner.toy : 'none', tries_used: TRIES - tries }, profile: winner ? { wanted_character: winner.toy } : null, prize: winner ? 'early' : null, toy: winner && winner.toy });

    shadow(CX, CY + 4.0 * U, 150, 13, .3);
    ctx.save(); ctx.beginPath(); ctx.roundRect(CX - 3.4 * U, CY - 3.32 * U, 6.8 * U, 6.55 * U, 24); ctx.clip();
    ctx.fillStyle = '#fff3cf'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#ffe08a'; ctx.fillRect(0, FLOOR - 22, W, 80);
    TOYS.forEach((toy, i) => {
      if ((held && held.i === i) || (winner && winner.i === i)) return; let y = FLOOR - 1.2 * TOY; const x = toyX(i);
      if (grip && grip.i === i && grip.falling !== undefined) { grip.falling += dt; y = Math.min(y, y + grip.from + 900 * grip.falling ** 2); }
      shadow(x, FLOOR, 24, 6, .3); sprite('toy-' + toy, x, y, TOY);
    });
    ctx.fillStyle = '#0c6a3b'; ctx.fillRect(0, CY - 3.32 * U, W, 13); ctx.strokeStyle = '#0c6a3b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(claw.x, 40); ctx.lineTo(claw.x, claw.y - 12); ctx.stroke();
    const swing = calm || mode !== 'move' ? 0 : -claw.v / 900;
    if (held) sprite('toy-' + held.toy, claw.x + held.gap * .5, FLOOR - 1.2 * TOY + claw.y - LOW, TOY, { angle: calm ? 0 : Math.sin(clock * 9) * .05 });
    sprite(mode === 'move' || (mode === 'down' && clock * quick < .55) ? 'claw-open' : grip && (held || mode === 'down') ? 'claw-half' : 'claw-shut', claw.x, claw.y, 27, { angle: swing });
    sprite('claw-balls', CX, H - 40, U); ctx.restore();
    sprite('claw-booth', CX, CY, U);
    if (winner) { const k = calm ? 1 : ease(clock / .6), u = TOY + 38 * k; ctx.save(); ctx.globalAlpha = .72 * k; ctx.fillStyle = '#d3ec6a'; const e = edges(); ctx.fillRect(e.l, e.t, e.r - e.l, e.b - e.t); ctx.restore(); shadow(CX, CY + 82, 74 * k, 14 * k, .3); sprite('toy-' + winner.toy, claw.x + (CX - claw.x) * k, 150 + (CY + 12 - 150) * k - (calm ? 0 : Math.abs(Math.sin(clockAll * 4)) * 7), u); }
  },
};
let took = false, tapped = 0;
[['.west', 'west', -1], ['.east', 'east', 1]].forEach(([el, dir, sign]) => {
  const b = $(el); b.addEventListener('pointerdown', e => { if (e.button) return; tapped = performance.now(); b.setPointerCapture(e.pointerId); steer(dir, true); });
  ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(n => b.addEventListener(n, () => steer(dir, false)));
  b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) steer(dir, true); } }); b.addEventListener('keyup', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); steer(dir, false); } });
  b.addEventListener('click', e => { if (e.detail === 0 && performance.now() - tapped > 400) nudge(sign); });
});
press($('.grab'), drop);
canvas.addEventListener('pointerdown', e => { if (e.button) return; canvas.setPointerCapture(e.pointerId); took = true; const x = spot(e).x; if (mode === 'move') { begin(); goal = clamp(x, CX - LIMIT, CX + LIMIT); } });
canvas.addEventListener('pointermove', e => { if (took && mode === 'move') goal = clamp(spot(e).x, CX - LIMIT, CX + LIMIT); });
['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => { took = false; }));
$('.card').addEventListener('keydown', e => { const dir = { ArrowLeft: 'west', ArrowRight: 'east' }[e.key]; if (dir) { e.preventDefault(); if (!e.repeat) steer(dir, true); } });
$('.card').addEventListener('keyup', e => { const dir = { ArrowLeft: 'west', ArrowRight: 'east' }[e.key]; if (dir) steer(dir, false); });
