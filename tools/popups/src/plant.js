// Water the bulb. Purpose: bring a quiet customer back. Hold to pour, let go at the yellow line.
const U = 36.5, X = 156, Y = 206;                                 // art scale, vase centre, vase neck
const FLOOR = -3.28, BRIM = -.62, SPAN = BRIM - FLOOR;            // water range in art units
const BAND = { from: .66, to: .8 };                               // the yellow line, as a share of the full tank
const FRAMES = 30, UPRIGHT = 21;
const levelY = level => Y - (FLOOR + SPAN * level) * U * .97;
let level, flow, holding, pours, state, clock, growth, shown, drops, tilt, misses, middle;

const wide = () => Math.min(.08, misses * .04);                   // each miss makes the line a little wider
const lower = () => BAND.from - wide() / 2, upper = () => BAND.to + wide() / 2;
function pour(on) {
  if (state !== 'play' || on === holding) return;
  if (on) { begin(); pours += 1; }
  holding = on; const b = $('.hold'); b.setAttribute('aria-pressed', on);
  if (!on) judge();
  GAME.paint();
}
function judge() {
  if (level < lower()) return;
  state = level <= upper() ? 'bloom' : 'spill'; clock = 0; holding = false; $('.hold').setAttribute('aria-pressed', false);
}
function settle() {
  const good = state === 'bloom', once = pours === 1;
  if (good) party(W / 2, 90, ['#ff5e4b', '#ffcf26', '#fffdf3', '#27a562']);
  if (!good) misses += 1;
  finish({ event: 'winback_plant_watered', props: { result: good ? 'bloomed' : 'overflowed', pours, water_level: Math.round(level * 100) }, profile: good ? { winback_game_result: 'bloomed' } : null, prize: good ? (once ? 'prize25' : 'prize15') : null, good, once });
}

const GAME = {
  id: 'winback_plant',
  text: {
    th: { title: 'ต้นอ่อนคิดถึงคุณ', sub: 'กดค้างให้น้ำถึงเส้นเหลือง', more: 'เติมอีกนิด ให้ถึงเส้นเหลือง', hold: 'กดค้างเพื่อรดน้ำ', pouring: 'ปล่อยที่เส้นเหลือง', wait: 'รอดูนะ', picture: 'ต้นอ่อนในแจกันแก้ว มีเส้นเหลืองบอกระดับน้ำ', prize25: 'ลด 25% ออเดอร์ถัดไป', prize15: 'ลด 15% ออเดอร์ถัดไป', good: 'บานแล้ว ดีใจที่คุณกลับมา', goodSub: 'รดครั้งเดียวพอดีเป๊ะ', goodSub2: 'น้ำกำลังพอดี', bad: 'น้ำล้นไปหน่อย', badSub: 'ลองใหม่ได้เลย รอบนี้เส้นกว้างขึ้น' },
    en: { title: 'Your plant missed you', sub: 'Hold until the water meets the yellow line', more: 'A little more, up to the yellow line', hold: 'Hold to water', pouring: 'Let go at the yellow line', wait: 'Wait for it', picture: 'A young plant in a glass vase with a yellow line for the water level', prize25: '25% off your next order', prize15: '15% off your next order', good: 'In bloom. Good to see you', goodSub: 'One pour, right on the line', goodSub2: 'Just the right amount of water', bad: 'A bit too much water', badSub: 'Try again. The line is wider now' },
  },
  reset() { level = .1; flow = 0; holding = false; pours = 0; state = 'play'; clock = 0; growth = 0; shown = 0; drops = []; tilt = 0; middle = 0; misses = round === 1 ? 0 : misses; },
  paint() {
    headline(t('title'), state !== 'play' ? t('wait') : pours && !holding ? t('more') : t('sub'));
    const b = $('.hold'); b.textContent = state !== 'play' ? t('wait') : holding ? t('pouring') : t('hold'); b.disabled = state !== 'play';
  },
  ending({ good, once }) { return good ? [t('good'), t(once ? 'goodSub' : 'goodSub2')] : [t('bad'), t('badSub')]; },
  draw(dt) {
    clock += dt;
    if (holding) {
      flow = Math.min(1, flow + dt * 2.2); level += (.2 + flow * .2) * dt;
      if (level >= 1) { level = 1; state = 'spill'; clock = 0; holding = false; $('.hold').setAttribute('aria-pressed', false); GAME.paint(); }
    } else flow = 0;
    if (state !== 'play' && !ending && clock > (calm ? .1 : 1.05)) settle();
    const want = state === 'bloom' ? FRAMES - 1 : state === 'spill' ? (clock > .5 ? 9 : UPRIGHT - 3) : clamp(level / lower()) ** 1.4 * (UPRIGHT - 4);
    growth += clamp(want - growth, -22 * dt, 30 * dt); if (calm) growth = want;
    tilt += ((holding ? 1 : 0) - tilt) * Math.min(1, dt * 12); if (calm) tilt = holding ? 1 : 0;

    middle += ((state === 'play' ? 0 : W / 2 - X) - middle) * Math.min(1, dt * 5); if (calm) middle = state === 'play' ? 0 : W / 2 - X;
    ctx.translate(middle, 0);                                     // the plant takes the centre once the can has gone
    const spill = state === 'spill', sway = calm ? 0 : Math.sin(performance.now() / 700) * .018 * (growth / FRAMES);
    const hop = state === 'bloom' && !calm ? Math.abs(Math.sin(Math.min(1, clock / .9) * Math.PI * 2)) * 7 * (1 - Math.min(1, clock / .9)) : 0;
    shadow(X, Y + 3.42 * U * .97, 92, 15, .3);
    sprite('vase-back', X, Y, U);
    sprite('roots', X, Y + 4, U);
    const top = levelY(level);
    ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, H); ctx.clip(); sprite('water', X, Y, U); ctx.restore();
    sprite('water-top', X, top, U);
    // the yellow line
    const a = levelY(upper()), b = levelY(lower()), rx = 1.57 * U, ry = rx * .24;
    ctx.save(); ctx.fillStyle = state === 'bloom' ? 'rgba(255,207,38,.9)' : 'rgba(255,207,38,.72)';
    ctx.beginPath(); ctx.ellipse(X, a, rx, ry, 0, Math.PI, 0, true); ctx.lineTo(X + rx, b); ctx.ellipse(X, b, rx, ry, 0, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.restore();
    sprite('vase-front', X, Y, U);
    const mood = state === 'bloom' ? 'happy' : spill ? 'full' : holding || level > .35 ? 'awake' : 'sleepy';
    const puff = spill ? 1 + .05 * Math.sin(clock * 16) * Math.exp(-clock * 3) : 1;
    sprite('sprout-' + String(clamp(Math.round(growth), 0, FRAMES - 1)).padStart(2, '0'), X, Y - 2.02 * U - hop, U, { angle: sway });
    sprite('bulb-' + mood, X, Y - 1.03 * U - hop, U, { sx: puff, sy: 2 - puff });

    if (holding) {                                                // three thin streams from the can into the neck
      ctx.save(); ctx.lineCap = 'round';
      [[199, 78, 188], [205, 75, 194], [211, 70, 200]].forEach(([x, y, end], i) => {
        const line = new Path2D(); line.moveTo(x, y); line.quadraticCurveTo(end, y + 34, end, Y - 12);
        ctx.setLineDash([]); ctx.lineWidth = 4; ctx.strokeStyle = '#45bfb0'; ctx.stroke(line);
        ctx.setLineDash([12, 26]); ctx.lineDashOffset = (calm ? 0 : -clock * 330) + i * 13; ctx.lineWidth = 2; ctx.strokeStyle = '#dcfaf4'; ctx.stroke(line);
      });
      ctx.restore();
    }
    if (!calm && spill && clock < .8) for (let i = 0; i < 2; i++) { const s = Math.random() < .5 ? -1 : 1; drops.push({ x: X + s * 1.33 * U, y: Y - 8, vx: s * (20 + Math.random() * 50), vy: -30, stop: Y + 3.4 * U }); }
    ctx.fillStyle = '#35b7a7';
    drops = drops.filter(d => d.y < d.stop); for (const d of drops) { d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; ctx.beginPath(); ctx.ellipse(d.x, d.y, 3, 4.6, 0, 0, 7); ctx.fill(); }
    if (state === 'play') sprite('can', 277, 72 + (1 - tilt) * 4, 27, { angle: -.42 * tilt });
    ctx.translate(-middle, 0);
  },
};
const hold = $('.hold');
let touched = 0;
const down = event => { if (event.button) return; touched = performance.now(); if (event.target.setPointerCapture) event.target.setPointerCapture(event.pointerId); pour(true); };
const up = () => { touched = performance.now(); pour(false); };
[hold, canvas].forEach(el => { el.addEventListener('pointerdown', down); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => el.addEventListener(n, up)); });
hold.addEventListener('keydown', e => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); if (!e.repeat) { touched = performance.now(); pour(true); } });
hold.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); up(); } });
hold.addEventListener('blur', () => pour(false));
// A click without a finger or a key comes from a screen reader or switch control: first click starts, second stops.
hold.addEventListener('click', () => { if (performance.now() - touched > 400) { pour(!holding); touched = 0; } });
