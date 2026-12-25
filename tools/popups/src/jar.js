// Fill your jar. Purpose: learn a taste preference. Tap eight sweets, see your mix.
const FLAVOURS = ['strawberry', 'mango', 'pistachio', 'coconut'];
const FULL = 8, U = 46, R = 35;                                   // sweets needed, jar scale, sweet radius
const JAR = { x: 170, y: 208 };
const BOX = { left: JAR.x - 2.32 * U, right: JAR.x + 2.32 * U, floor: JAR.y + 2.4 * U, neck: 1.8 * U };
const LABELS = { th: { strawberry: 'สตรอว์เบอร์รี', mango: 'มะม่วง', pistachio: 'พิสตาชิโอ', coconut: 'มะพร้าว' }, en: { strawberry: 'Strawberry', mango: 'Mango', pistachio: 'Pistachio', coconut: 'Coconut' } };
let sweets, picks, lidAt, sealed;

const ranking = () => FLAVOURS.map(f => [f, picks.filter(p => p === f).length]).filter(([, n]) => n).sort((a, b) => b[1] - a[1] || picks.indexOf(a[0]) - picks.indexOf(b[0]));
function drop(flavour) {
  if (picks.length >= FULL || ending) return;
  begin(); picks = [...picks, flavour];
  const n = picks.length;
  sweets.push({ flavour, x: JAR.x + (n % 2 ? -1 : 1) * (6 + Math.random() * 24), y: -30, vx: (n % 2 ? 1 : -1) * 40, vy: 260, a: 0, va: (Math.random() - .5) * 3 });
  if (calm) for (let i = 0; i < 240; i++) step(1 / 120);
  if (n === FULL) sealed = 0;
  GAME.paint();
}
/** Small circle physics: gravity, glass walls, and sweets that push each other apart. */
function step(dt) {
  for (const s of sweets) { s.vy += 1500 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.va * dt; }
  for (let pass = 0; pass < 5; pass++) {
    for (let i = 0; i < sweets.length; i++) for (let j = i + 1; j < sweets.length; j++) {
      const a = sweets[i], b = sweets[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, gap = 2 * R - d;
      if (gap <= 0) continue;
      const nx = dx / d, ny = dy / d, push = gap * .5;
      a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
      const speed = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (speed < 0) { const k = speed * .58; a.vx += nx * k; a.vy += ny * k; b.vx -= nx * k; b.vy -= ny * k; }
    }
    for (const s of sweets) {
      const high = s.y < JAR.y - 1.7 * U, side = high ? BOX.neck : JAR.x - BOX.left;
      if (s.x < JAR.x - side + R) { s.x = JAR.x - side + R; s.vx = Math.abs(s.vx) * .3; }
      if (s.x > JAR.x + side - R) { s.x = JAR.x + side - R; s.vx = -Math.abs(s.vx) * .3; }
      if (s.y > BOX.floor - R) { s.y = BOX.floor - R; if (s.vy > 0) s.vy *= -.22; s.vx *= .96; }
    }
  }
  for (const s of sweets) { s.va += (s.vx / R - s.va) * Math.min(1, 9 * dt); const drag = 1 - .9 * dt; s.vx *= drag; s.vy *= drag; if (Math.abs(s.vx) < 3) s.va *= 1 - 8 * dt; }
}
function seal() {
  const order = ranking(), [top, count] = order[0];
  const counts = Object.fromEntries(FLAVOURS.map(f => [f, picks.filter(p => p === f).length]));
  party(JAR.x, 70, ['#27a562', '#ff5e4b', '#fffdf3', '#0c6a3b']);
  finish({ event: 'flavour_jar_filled', props: { top_flavour: top, top_count: count, ...counts }, profile: { favourite_flavour: top }, prize: 'prize20', order });
}

const GAME = {
  id: 'flavour_jar',
  text: {
    th: { title: 'เติมโหลของคุณ', sub: 'แตะรสที่ชอบ 8 ชิ้น', left: n => `อีก ${n} ชิ้น`, wait: 'กำลังปิดฝา', picture: 'โหลแก้วสำหรับใส่ขนม', prize20: 'ลด 20% สำหรับโหลนี้', mix: 'สูตรของฉัน', one: a => `คุณคือสาย${a}`, oneSub: 'ครบโหล มีรสเดียวล้วน', twoSub: (a, b) => `รองลงมาคือ${b}` },
    en: { title: 'Fill your jar', sub: 'Tap 8 sweets you like', left: n => `${n} more to go`, wait: 'Closing the lid', picture: 'A glass jar for sweets', prize20: '20% off this jar', mix: 'My mix', one: a => `You are team ${a.toLowerCase()}`, oneSub: 'One flavour, the whole jar', twoSub: (a, b) => `${b} came second` },
  },
  reset() { sweets = []; picks = []; lidAt = -1; sealed = null; },
  paint() {
    const n = picks.length;
    headline(t('title'), n === 0 ? t('sub') : n < FULL ? t('left', FULL - n) : t('wait'));
    document.querySelectorAll('.sweet').forEach(b => { b.querySelector('span').textContent = LABELS[settings.lang][b.dataset.f]; b.disabled = n >= FULL; });
  },
  ending({ order }) { const name = i => LABELS[settings.lang][order[i][0]]; return [t('one', name(0)), order[1] ? t('twoSub', name(0), name(1)) : t('oneSub')]; },
  draw(dt) {
    for (let i = 0; i < 3 && !calm; i++) step(dt / 3);
    if (sealed !== null) {
      sealed += dt;
      if (sealed > .75 || calm) lidAt = Math.min(1, calm ? 1 : lidAt < 0 ? 0 : lidAt + dt / .42);
      if (lidAt >= 1 && !ending) seal();
    }
    shadow(JAR.x, JAR.y + 2.62 * U, 142, 20, .34);
    sprite('jar-back', JAR.x, JAR.y, U);
    for (const s of sweets) sprite('sweet-' + s.flavour, s.x, s.y, R + 1, { angle: clamp(s.a, -9, 9) });
    sprite('jar-front', JAR.x, JAR.y, U);
    if (lidAt < 0) return;
    const p = ease(lidAt);
    sprite('jar-lid', JAR.x, JAR.y - 2.62 * U - (1 - p) * 150, U);
    if (!ending) return;
    const name = LABELS[settings.lang][ending.result.order[0][0]];
    ctx.save(); ctx.translate(JAR.x, JAR.y + 26); ctx.rotate(-.05);
    ctx.fillStyle = 'rgba(4,40,22,.18)'; ctx.beginPath(); ctx.roundRect(-72, -27, 144, 60, 12); ctx.fill();
    ctx.fillStyle = '#fffdf3'; ctx.beginPath(); ctx.roundRect(-72, -30, 144, 60, 12); ctx.fill();
    text(t('mix'), 0, -13, 13, '#3f5a49', 600); text(name, 0, 9, settings.lang === 'th' ? 20 : 21, '#0b2818'); ctx.restore();
  },
};
document.querySelectorAll('.sweet').forEach(button => button.addEventListener('click', () => drop(button.dataset.f)));
