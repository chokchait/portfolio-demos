// Who is hiding? Purpose: welcome a new member. Five taps to find three friends. The right bushes give a small sign.
const COLS = [62, 170, 278], ROWS = [118, 214, 310], TAPS = 5, FRIENDS = 3;
const SPOTS = ROWS.flatMap(y => COLS.map(x => [x, y - 16]));
const CREW = ['cat', 'bear', 'frog', 'bunny', 'chick'];
let who, opened, taps, found, clock, sign, turn, over;

const mix = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
function look(i) {
  if (over !== null || ending || opened[i] !== undefined) return;
  begin(); taps -= 1; opened = { ...opened, [i]: 0 }; const [x, y] = SPOTS[i]; sign = null; clock = 0;
  if (who[i]) { found += 1; } else pop(t('empty'), x, y - 6, '#fffdf3', 21);
  if (found === FRIENDS || !taps) over = 0; GAME.paint();
}
function nextSign() {
  const shut = SPOTS.map((_, i) => i).filter(i => opened[i] === undefined), real = shut.filter(i => who[i]), empty = shut.filter(i => !who[i]);
  const pool = turn % 3 === 2 && empty.length ? empty : real; turn += 1; if (pool.length) sign = { i: pool[turn % pool.length], at: 0 };
}

const GAME = {
  id: 'welcome_hunt',
  text: {
    th: { title: 'ใครซ่อนในพุ่มไม้', sub: 'หาเพื่อน 3 ตัว แตะได้ 5 ครั้ง', left: (n, k) => `เหลืออีก ${n} ตัว แตะได้ ${k} ครั้ง`, hint: 'ดูพุ่มที่มีหูโผล่', empty: 'ว่าง', spot: n => `พุ่มไม้ที่ ${n}`, sweet: 'ขนมฟรี 1 ชิ้น', first10: 'ลด 10% ออเดอร์แรก', good: 'เจอครบทุกตัว', goodSub: 'ยินดีต้อนรับสู่ Podlet', some: n => `เจอเพื่อน ${n} ตัว`, bad: 'ซ่อนเก่งกันจริง ๆ', badSub: 'ลองใหม่ ดูพุ่มที่มีหูโผล่ขึ้นมา', picture: 'พุ่มไม้เก้าพุ่ม มีเพื่อนสามตัวซ่อนอยู่' },
    en: { title: 'Who is hiding?', sub: 'Find 3 friends in 5 taps', left: (n, k) => `${n} to find, ${k} ${k === 1 ? 'tap' : 'taps'} left`, hint: 'Watch for ears', empty: 'Empty', spot: n => `Bush ${n}`, sweet: 'One free sweet', first10: '10% off your first order', good: 'You found them all', goodSub: 'Welcome to Podlet', some: n => n === 1 ? 'You found one friend' : `You found ${n} friends`, bad: 'They hid too well', badSub: 'Try again and watch for ears', picture: 'Nine bushes with three friends hiding behind them' },
  },
  reset() { const places = mix(SPOTS.map((_, i) => i)).slice(0, FRIENDS), crew = mix(CREW); who = Object.fromEntries(places.map((p, k) => [p, crew[k]])); opened = {}; taps = TAPS; found = 0; clock = .6; sign = null; turn = 0; over = null; },
  paint() { headline(t('title'), taps === TAPS ? t('sub') : t('left', FRIENDS - found, taps)); $('.hint').textContent = t('hint'); [...$('.pips').children].forEach((p, i) => p.classList.toggle('off', i >= taps)); spots.forEach((s, i) => s.el.setAttribute('aria-label', t('spot', i + 1))); },
  ending(r) { return r.found === FRIENDS ? [t('good'), t('goodSub')] : r.found ? [t('some', r.found), t('goodSub')] : [t('bad'), t('badSub')]; },
  draw(dt) {
    clock += dt; if (over === null && !sign && clock > 1) nextSign(); if (sign && (sign.at += dt) > .85) { sign = null; clock = .35; }
    if (over !== null && !ending && (over += dt) > (calm ? .3 : 1)) { if (found) party(W / 2, 90, ['#ffcf26', '#ff5e4b', '#fffdf3', '#27a562']); finish({ event: 'welcome_hunt_finished', props: { found, taps_used: TAPS - taps }, profile: { welcome_game_found: found }, prize: found === FRIENDS ? 'sweet' : found ? 'first10' : null, found }); }
    const e = edges(); ctx.fillStyle = '#c8e67f'; ctx.beginPath(); ctx.moveTo(e.l, 92); ctx.quadraticCurveTo(W / 2, 44, e.r, 92); ctx.lineTo(e.r, e.b); ctx.lineTo(e.l, e.b); ctx.fill();
    ctx.fillStyle = '#b4da64'; ctx.beginPath(); ctx.moveTo(e.l, 206); ctx.quadraticCurveTo(W * .7, 158, e.r, 192); ctx.lineTo(e.r, e.b); ctx.lineTo(e.l, e.b); ctx.fill();
    SPOTS.forEach(([x, y0], i) => {
      const y = y0 + 16, at = opened[i], isOpen = at !== undefined; if (isOpen) opened[i] = at + dt;
      const k = isOpen ? (calm ? 1 : Math.min(1, at / .4)) : 0, bounce = k < 1 ? ease(k) + Math.sin(k * Math.PI) * .25 : 1;
      const on = sign && sign.i === i, s = on ? Math.sin(sign.at / .85 * Math.PI) : 0, shakeIt = on && !calm ? Math.sin(sign.at * 42) * .05 * s : 0;
      shadow(x, y + 17, 48, 8, .25);
      const missed = over !== null && who[i] && !isOpen, rise = who[i] ? (isOpen ? 38 * bounce : missed ? 20 : 17 * s) : 0;
      if (who[i] && rise > .5) sprite('toy-' + who[i], x, y - rise + (who[i] === 'bunny' && !isOpen ? 12 : 0), 19);
      sprite(i % 2 ? 'bush-b' : 'bush-a', x, y, 25, { angle: shakeIt, sx: 1 + (isOpen && !who[i] ? .06 : 0), sy: isOpen && !who[i] ? .86 : 1, alpha: isOpen && !who[i] ? .55 : 1 });
    });
  },
};
addSpots(SPOTS, 92, look);
