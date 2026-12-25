// Go fishing. Purpose: a small daily habit that gives points. Drag the hook to the fish.
const SEA = 96, TIME = 12, GRIP = 17;                             // water line, round length, how close counts as a catch
const KINDS = { small: { u: 17, v: 42, points: 1 }, mid: { u: 23, v: 58, points: 2 }, gold: { u: 23, v: 104, points: 5 }, boot: { u: 17, v: 26, points: 0 } };
const ORDER = ['small', 'mid', 'small', 'gold', 'small', 'mid', 'boot', 'mid', 'small', 'gold', 'mid', 'small'];
const LANES = [146, 238, 192, 286];
let left, score, caught, golds, fishes, made, hook, target, boat, landed, stuck, reel, refill, running, over, prey, bob;

const rod = () => ({ x: boat + 66, y: SEA - 54 + Math.sin(bob * 2) * (calm ? 0 : 2) });
function add(at) {
  const kind = ORDER[made % ORDER.length], lane = LANES[made % 4], dir = made % 2 ? -1 : 1, e = edges();
  made += 1; return { kind, dir, y: lane, x: at ?? (dir > 0 ? e.l - 40 : e.r + 40), phase: made * 1.7 };
}
function aim(x, y) { if (over || ending) return; begin(); running = true; prey = null; target = { x: clamp(x, 14, W - 14), y: clamp(y, SEA + 14, H - 14) }; GAME.paint(); }
/** For keys and screen readers: the hook goes after the nearest fish on its own. */
function chase() {
  if (over || ending) return; begin(); running = true;
  prey = fishes.filter(f => f.kind !== 'boot' && f.x > 20 && f.x < W - 20).sort((a, b) => Math.hypot(a.x - hook.x, a.y - hook.y) - Math.hypot(b.x - hook.x, b.y - hook.y))[0] || null; GAME.paint();
}
function take(f) {
  fishes = fishes.filter(o => o !== f); if (prey === f) prey = null;
  if (f.kind === 'boot') { stuck = 1; pop(t('boot'), f.x, f.y - 18); return; }
  const { points } = KINDS[f.kind]; score += points; caught += 1; reel = .32; if (f.kind === 'gold') golds += 1;
  landed = [...landed, { ...f, at: 0 }]; pop('+' + points, clamp(f.x, 40, W - 40), f.y - 16, f.kind === 'gold' ? '#ffdf4d' : '#fffdf3', f.kind === 'gold' ? 32 : 24); GAME.paint();
}

const GAME = {
  id: 'daily_fishing',
  text: {
    th: { title: 'ตกปลาแลกแต้ม', sub: 'ลากเบ็ดไปเกี่ยวปลา', go: 'ลากตรงนี้ก็ได้', tip: 'ปลาทองได้ 5 แต้ม', score: n => `${n} แต้ม`, boot: 'รองเท้า!', points: r => `${r.score} แต้ม`, good: r => `ตกได้ ${r.caught} ตัว`, goodSub: 'พรุ่งนี้มาตกใหม่ได้', bad: 'ปลาไม่กินเบ็ดเลย', badSub: 'ลองอีกรอบ ลากเบ็ดให้โดนตัวปลา', picture: 'เรือตกปลากลางทะเล มีปลาว่ายอยู่ข้างล่าง' },
    en: { title: 'Fish for points', sub: 'Drag the hook to a fish', go: 'You can drag here too', tip: 'A gold fish is worth 5', score: n => n === 1 ? '1 point' : `${n} points`, boot: 'A boot!', points: r => r.score === 1 ? '1 point' : `${r.score} points`, good: r => r.caught === 1 ? 'You caught one fish' : `You caught ${r.caught} fish`, goodSub: 'Come back and fish tomorrow', bad: 'Not a single bite', badSub: 'Try again and touch a fish with the hook', picture: 'A fishing boat at sea with fish swimming below' },
  },
  reset() { left = TIME; score = caught = golds = made = stuck = reel = refill = bob = 0; landed = []; running = false; over = false; prey = null; boat = 88; hook = { x: 160, y: 150 }; target = { ...hook }; fishes = [60, 270, 210, 110, 300, 150].map(add); },
  paint() { headline(t('title'), t(running ? 'tip' : 'sub')); $('.meter span').textContent = running ? t('score', score) : t('go'); },
  ending(r) { return r.prize ? [t('good', r), t('goodSub')] : [t('bad'), t('badSub')]; },
  draw(dt) {
    bob += dt; const e = edges();
    if (running && !over) { left -= dt; if (left <= 0) { over = true; left = -.6; } }
    if (over && !ending && (left += dt) >= 0) { if (score) party(W / 2, 90, ['#ffcf26', '#ff5e4b', '#fffdf3', '#b9e34e']); finish({ event: 'daily_fishing_finished', props: { points: score, fish: caught, gold_fish: golds }, profile: { last_fishing_points: score }, prize: score ? 'points' : null, score, caught }); }
    $('.meter').style.setProperty('--left', over ? 0 : clamp(left / TIME));
    if (!over && fishes.length < 6 && (refill += dt) > .5) { refill = 0; fishes = [...fishes, add()]; }
    stuck = Math.max(0, stuck - dt); reel = Math.max(0, reel - dt);
    if (prey) target = { x: clamp(prey.x, 14, W - 14), y: prey.y };
    if (!stuck) { const dx = target.x - hook.x, dy = target.y - hook.y, d = Math.hypot(dx, dy), step = Math.min(d, Math.max(d * 14, 60) * dt, 620 * dt); if (d > .1) hook = { x: hook.x + dx / d * step, y: hook.y + dy / d * step }; }
    boat += (clamp(hook.x - 66, 58, 226) - boat) * Math.min(1, dt * 2.5);
    fishes = fishes.map(f => ({ ...f, x: f.x + f.dir * KINDS[f.kind].v * dt })).filter(f => f.x > e.l - 60 && f.x < e.r + 60);
    if (prey) prey = fishes.find(f => f.phase === prey.phase) || null;
    if (running && !over && !stuck && !reel) { const hit = fishes.find(f => Math.abs(f.x - hook.x) < GRIP + KINDS[f.kind].u * .75 && Math.abs(f.y - hook.y) < GRIP); if (hit) take(hit); }

    const g = ctx.createLinearGradient(0, SEA, 0, H); g.addColorStop(0, '#4fcbb9'); g.addColorStop(1, '#0b7468');
    const wave = x => SEA + (calm ? 0 : Math.sin(x / 26 + bob * 1.6) * 2.4);
    const sea = (top, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(e.l, e.b); for (let x = e.l; x <= e.r + 8; x += 8) ctx.lineTo(x, wave(x) + top); ctx.lineTo(e.r + 8, e.b); ctx.fill(); };
    const roll = calm ? 0 : Math.sin(bob * 1.4) * .035;
    sprite('sea-boat', boat, SEA - 6 + (calm ? 0 : Math.sin(bob * 2) * 2), 26, { angle: roll });
    sea(4, g); ctx.save(); ctx.globalAlpha = .5; sea(4, '#7fe0d0'); ctx.restore(); sea(9, g);
    [[28, 24], [312, 28], [262, 17]].forEach(([x, u], i) => sprite('sea-weed', x, H + 4, u, { angle: calm ? 0 : Math.sin(bob + i) * .05 }));
    for (const f of fishes) {
      const frame = calm ? 1 : [0, 1, 2, 1][Math.floor(bob * (f.kind === 'gold' ? 14 : 8) + f.phase) % 4], y = f.y + (calm ? 0 : Math.sin(bob * 1.8 + f.phase) * 3);
      sprite(f.kind === 'boot' ? 'sea-boot' : `fish-${f.kind}-${frame}`, f.x, y, KINDS[f.kind].u, { sx: f.kind === 'boot' ? 1 : f.dir, angle: f.kind === 'boot' ? .3 : 0 });
    }
    const tip = rod(); ctx.strokeStyle = '#fffdf3'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.quadraticCurveTo(tip.x, (tip.y + hook.y) / 2, hook.x, hook.y - 17); ctx.stroke();
    if (stuck) sprite('sea-boot', hook.x, hook.y + 20, 18, { angle: calm ? 0 : Math.sin(stuck * 22) * .3 });
    sprite('sea-hook', hook.x, hook.y, 16);
    landed = landed.map(f => ({ ...f, at: f.at + dt / (calm ? .01 : .55) })).filter(f => f.at < 1);
    for (const f of landed) { const k = f.at, x = f.x + (boat - f.x) * k, y = f.y + (SEA - 22 - f.y) * k - Math.sin(k * Math.PI) * 46; sprite(`fish-${f.kind}-1`, x, y, KINDS[f.kind].u * (1 - k * .35), { angle: k * 7, sx: f.dir }); }
  },
};
let grab = null;
const pad = $('.meter');
canvas.addEventListener('pointerdown', e => { if (e.button) return; canvas.setPointerCapture(e.pointerId); const p = spot(e); grab = { id: e.pointerId, lift: e.pointerType === 'touch' ? 34 : 0 }; aim(p.x, p.y); });
canvas.addEventListener('pointermove', e => { if (!grab || grab.id !== e.pointerId || grab.from) return; const p = spot(e); aim(p.x, p.y - grab.lift); });
pad.addEventListener('pointerdown', e => { if (e.button) return; pad.setPointerCapture(e.pointerId); grab = { id: e.pointerId, from: spot(e), hook: { ...hook } }; });
pad.addEventListener('pointermove', e => { if (!grab || !grab.from || grab.id !== e.pointerId) return; const p = spot(e); aim(grab.hook.x + (p.x - grab.from.x) * 1.7, grab.hook.y + (p.y - grab.from.y) * 2.2); });
[canvas, pad].forEach(el => ['pointerup', 'pointercancel'].forEach(n => el.addEventListener(n, () => { grab = null; })));
pad.addEventListener('click', e => { if (e.detail === 0) chase(); });
$('.card').addEventListener('keydown', e => { const step = { ArrowLeft: [-34, 0], ArrowRight: [34, 0], ArrowUp: [0, -34], ArrowDown: [0, 34] }[e.key]; if (step) { e.preventDefault(); aim(target.x + step[0], target.y + step[1]); } });
