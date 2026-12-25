// Shared parts of the pop-up games: language, dialog, canvas, events. The build puts this file inside each game.
const query = new URLSearchParams(location.search);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const settings = {
  lang: query.get('lang') || (navigator.language.startsWith('th') ? 'th' : 'en'),
  format: query.get('format') || 'modal',      // modal, sheet or full
  cover: query.get('cover') !== '0',            // 0 = start the game without its cover
  rewards: query.get('rewards') !== '0',        // 0 = every reward has been given out
};
const $ = selector => document.querySelector(selector);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - clamp(t), 3);

// ---------- events ----------
// In the demo the events go to the page around the game. Inside a CRM tool with a JavaScript bridge they go there.
let bridge = window.brazeBridge || null;
const waiting = [];
addEventListener('ab.BridgeReady', () => { bridge = window.brazeBridge; waiting.splice(0).forEach(run => run()); }, false);
function toBridge(run) { bridge ? run() : waiting.push(run); }
function tell(message) { if (parent !== window) parent.postMessage({ from: 'popup-game', ...message }, '*'); }
function send(event, props = {}, profile = null) {
  tell({ type: 'event', event, props, profile });
  toBridge(() => {
    bridge.logCustomEvent(event, props);
    Object.entries(profile || {}).forEach(([key, value]) => bridge.getUser().setCustomUserAttribute(key, value));
    bridge.requestImmediateDataFlush();
  });
}

// ---------- pictures ----------
const art = {};
const loadArt = () => Promise.all(Object.entries(SPRITES).map(async ([name, s]) => {
  const image = new Image(); image.src = s.src; await image.decode(); art[name] = { image, ...s };
}));

// ---------- canvas: a fixed drawing space that is scaled to the room it gets ----------
const W = 340, H = 340, UNDER = 18;                             // UNDER: extra room below the floor line for shadows
const canvas = $('.stage canvas'), ctx = canvas.getContext('2d');
let view = { s: 1, x: 0, y: 0, dpr: 1 };
function fit() {
  const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(3, devicePixelRatio || 1);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
  const s = Math.min(w / W, (h - UNDER) / H);
  view = { s, dpr, x: (w - W * s) / 2, y: h - UNDER - H * s };
}
/** Draws a sprite so that its own origin sits at x, y. u is the size of one art unit in pixels. */
function sprite(name, x, y, u, { angle = 0, sx = 1, sy = 1, alpha = 1 } = {}) {
  const s = art[name];
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(x, y); if (angle) ctx.rotate(angle); ctx.scale(sx, sy);
  ctx.drawImage(s.image, -s.w * u / 2, -(s.y + s.h / 2) * u, s.w * u, s.h * u);
  ctx.restore();
}
function shadow(x, y, rx, ry, strength = .22) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, rx * .3, 0, 0, rx);
  g.addColorStop(0, `rgba(4,40,22,${strength})`); g.addColorStop(.6, `rgba(4,40,22,${strength * .55})`); g.addColorStop(1, 'rgba(4,40,22,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 7); ctx.fill(); ctx.restore();
}
function text(value, x, y, size, color, weight = 800) {
  ctx.font = `${weight} ${size}px Onest, "Noto Thai", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(value, x, y);
}

/** What the player can see, in drawing units. Wider or taller than W x H on some screens. */
const edges = () => ({ l: -view.x / view.s, r: (canvas.clientWidth - view.x) / view.s, t: -view.y / view.s, b: H + UNDER });
const spot = event => { const box = canvas.getBoundingClientRect(); return { x: (event.clientX - box.left - view.x) / view.s, y: (event.clientY - box.top - view.y) / view.s }; };
/** One action for finger, key and screen reader. A held key counts once. */
function press(el, run) {
  el.addEventListener('pointerdown', e => { if (!e.button) run(e); });
  el.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); if (!e.repeat) run(e); });
  el.addEventListener('keyup', e => { if (e.key === ' ') e.preventDefault(); });
  el.addEventListener('click', e => { if (e.detail === 0) run(e); });
}
/** Real buttons on top of places in the picture, so keys and screen readers can reach them. */
let spots = [];
function addSpots(places, size, run) {
  spots = places.map(([x, y], i) => { const el = document.createElement('button'); el.type = 'button'; el.className = 'spot'; $('.stage').append(el); press(el, () => run(i)); return { el, x, y, size }; });
}
function placeSpots() {
  for (const { el, x, y, size } of spots) { el.hidden = !!ending; el.style.cssText = `left:${view.x + (x - size / 2) * view.s}px;top:${view.y + (y - size / 2) * view.s}px;width:${size * view.s}px;height:${size * view.s}px`; }
}
/** Short words that float up, such as +10. */
let pops = [];
const pop = (value, x, y, color = '#fffdf3', size = 24) => { pops = [...pops, { value, x: clamp(x, 46, W - 46), y, color, size, at: 0 }]; };
function drawPops(dt) {
  pops = pops.map(p => ({ ...p, at: p.at + dt })).filter(p => p.at < .9);
  for (const p of pops) { ctx.save(); ctx.globalAlpha = clamp((.9 - p.at) * 4); ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = '#0b2818'; const y = p.y - (calm ? 0 : ease(p.at / .6) * 24); text(p.value, p.x, y, p.size, p.color); ctx.strokeText(p.value, p.x, y); ctx.fillText(p.value, p.x, y); ctx.restore(); }
}

// ---------- confetti ----------
let bits = [];
function party(x, y, colors) {
  if (calm) return;
  bits = Array.from({ length: 70 }, (_, i) => {
    const a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 220 + Math.random() * 330;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 6, va: (Math.random() - .5) * 14, w: 6 + Math.random() * 6, color: colors[i % colors.length], life: 1.7 + Math.random() * .8, round: i % 3 === 0 };
  });
}
function drawParty(dt) {
  bits = bits.filter(b => b.life > 0).map(b => ({ ...b, life: b.life - dt, x: b.x + b.vx * dt, y: b.y + b.vy * dt, vx: b.vx * (1 - 1.4 * dt), vy: b.vy + 620 * dt, a: b.a + b.va * dt }));
  for (const b of bits) {
    ctx.save(); ctx.globalAlpha = clamp(b.life * 3); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.scale(1, Math.cos(b.a * 1.7)); ctx.fillStyle = b.color;
    ctx.beginPath(); b.round ? ctx.arc(0, 0, b.w / 2, 0, 7) : ctx.roundRect(-b.w / 2, -b.w / 3, b.w, b.w / 1.5, 2); ctx.fill(); ctx.restore();
  }
}

// ---------- dialog ----------
const COMMON = {
  th: { close: 'ปิด', again: 'เล่นอีกครั้ง', play: 'เล่นเลย', keep: 'เก็บรางวัล', sample: 'รางวัลตัวอย่าง', gone: 'รางวัลรอบนี้หมดแล้ว', goneSub: 'รอบหน้าเราจะบอกคุณก่อน', done: 'กลับไปที่แอป', reopen: 'เปิดเกมอีกครั้ง' },
  en: { close: 'Close', again: 'Play again', play: 'Play now', keep: 'Save it', sample: 'Sample reward', gone: 'All rewards are gone', goneSub: 'We will tell you first next time', done: 'Back to the app', reopen: 'Open the game again' },
};
/** The reward in words. A reward can depend on how the round went. */
const prizeName = (lang, result) => { const v = GAME.text[lang][result.prize]; return typeof v === 'function' ? v(result) : v; };
const t = (key, ...args) => { const v = GAME.text[settings.lang][key] ?? COMMON[settings.lang][key]; return typeof v === 'function' ? v(...args) : v; };
let round = 0, startedAt = 0, ending = null, open = false, readyTimer = 0;
const ready = () => $('.end').classList.contains('ready');
const seconds = () => startedAt ? Math.round((performance.now() - startedAt) / 100) / 10 : 0;
const begin = () => { if (!startedAt) startedAt = performance.now(); };
function headline(title, sub) { $('h1').textContent = title; $('.sub').textContent = sub; }
function paint() {
  document.documentElement.lang = settings.lang;
  document.body.dataset.format = settings.format;
  $('.x').setAttribute('aria-label', t('close'));
  $('.reopen').textContent = t('reopen');
  canvas.setAttribute('aria-label', t('picture'));
  paintCover();
  $('.play').hidden = !!ending; $('.end').hidden = !ending;
  if (!ending) return GAME.paint();
  const { result } = ending, prize = result.prize && settings.rewards;
  headline(...GAME.ending(result));
  $('.prize').hidden = !result.prize;
  $('.prize b').textContent = prize ? prizeName(settings.lang, result) : t('gone');
  $('.prize small').textContent = prize ? t('sample') : t('goneSub');
  const main = $('.end .cta'), other = $('.end .again');
  main.textContent = prize ? t('keep') : result.prize ? t('done') : t('again');
  other.textContent = t('again'); other.hidden = !result.prize;
}
/** Ends the round. result = { event, props, profile, prize } with prize = a text key, or null for no prize. */
function finish(result) {
  ending = { result };
  send(result.event, { ...result.props, reward: result.prize ? (settings.rewards ? result.prize : 'none_left') : 'none', plays: round, seconds: seconds() }, result.profile);
  paint();
  $('.end').classList.add('reveal');
  readyTimer = setTimeout(() => $('.end').classList.add('ready'), 600);   // a player who is still tapping must not press Save by accident
  if (document.activeElement === document.body || $('.card').contains(document.activeElement)) $('.end .cta').focus({ preventScroll: true });
}
function start() { clearTimeout(readyTimer); $('.end').classList.remove('ready'); round += 1; startedAt = 0; ending = null; bits = []; pops = []; GAME.reset(); paint(); }
function show(focus) {
  open = true; $('.card').hidden = $('.scrim').hidden = false; $('.reopen').hidden = true;
  send('popup_game_opened', { game: GAME.id });
  round = 0; covered = settings.cover; coverAt = 0; start(); if (focus) $('.card').focus({ preventScroll: true });
  last = performance.now(); requestAnimationFrame(frame);
}
function close(how) {
  if (!open) return;
  open = false; send('popup_game_closed', { game: GAME.id, finished: !!ending, how });
  $('.card').hidden = $('.scrim').hidden = true;
  tell({ type: 'close' });
  if (bridge) { bridge.logClick(how === 'reward' ? '0' : 'close'); bridge.closeMessage(); } else if (parent === window) { $('.reopen').hidden = false; }
}
let last = 0;
function frame(now) {
  if (!open) return;
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (covered) { drawCover(dt); requestAnimationFrame(frame); return; }
  fit();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.dpr * view.s, 0, 0, view.dpr * view.s, view.dpr * view.x, view.dpr * view.y);
  placeSpots(); GAME.draw(dt); drawPops(dt); drawParty(dt);
  requestAnimationFrame(frame);
}
$('.x').addEventListener('click', () => close('button'));
$('.reopen').addEventListener('click', () => show(true));
$('.end .again').addEventListener('click', () => { if (!ready()) return; start(); $('.card').focus({ preventScroll: true }); });
$('.end .cta').addEventListener('click', () => {
  if (!ready()) return;
  if (!ending.result.prize) { start(); $('.card').focus({ preventScroll: true }); return; }
  if (settings.rewards) { send('reward_saved', { game: GAME.id, reward: ending.result.prize }); tell({ type: 'reward', label: { th: prizeName('th', ending.result), en: prizeName('en', ending.result) } }); }
  close(settings.rewards ? 'reward' : 'button');
});
document.addEventListener('keydown', event => {
  if (!open) return;
  if (event.key === 'Escape') { event.preventDefault(); close('escape'); return; }
  if (event.key !== 'Tab') return;
  const stops = [...document.querySelectorAll('.card button')].filter(b => b.offsetParent && !b.disabled && !b.closest('[inert]'));
  const at = stops.indexOf(document.activeElement);
  if (event.shiftKey ? at <= 0 : at === stops.length - 1) { event.preventDefault(); stops[event.shiftKey ? stops.length - 1 : 0].focus(); }
});
addEventListener('message', event => {
  if (event.source !== parent || !event.data || event.data.to !== 'popup-game') return;
  const { lang, format } = event.data;
  if (lang === 'th' || lang === 'en') settings.lang = lang;
  if (['modal', 'sheet', 'full'].includes(format)) settings.format = format;
  paint();
});
document.addEventListener('contextmenu', event => event.preventDefault());
Promise.all([loadArt(), document.fonts.load('800 20px Onest'), document.fonts.load('800 20px "Noto Thai"', 'ก')]).then(() => show(query.get('focus') !== '0'));
