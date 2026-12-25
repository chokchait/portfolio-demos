// ---------- cover: a full poster in front of the game, with its own canvas ----------
let covered = false, coverAt = 0, titleArt = { key: '' };
const poster = $('.cover canvas'), pen = poster.getContext('2d');
const coverLines = lang => COVER[lang].title.map(line => line.replace('{n}', typeof MILESTONE === 'undefined' ? '' : MILESTONE));

function paintCover() {
  $('.cover').hidden = !covered;
  ['.head', '.stage', '.foot'].forEach(part => { $(part).inert = covered; });
  if (!covered) return;
  const button = $('.go-play'); button.textContent = t('play');
  button.setAttribute('aria-label', `${t('play')}: ${coverLines(settings.lang).join(' ')}. ${COVER[settings.lang].tag}`);
  Object.entries({ '--go': COVER.go, '--go-ink': COVER.goInk, '--go-edge': COVER.goEdge }).forEach(([name, value]) => button.style.setProperty(name, value));
}
function leaveCover() {
  if (!covered) return;
  covered = false; round = 0; send('popup_game_started', { game: GAME.id }); start(); $('.card').focus({ preventScroll: true });
}
$('.go-play').addEventListener('click', leaveCover);

const PATTERNS = {
  rays(w, h) { const x = w / 2, y = h * .56, far = Math.hypot(w, h); for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 - .1; pen.beginPath(); pen.moveTo(x, y); pen.lineTo(x + Math.cos(a) * far, y + Math.sin(a) * far); pen.lineTo(x + Math.cos(a + .224) * far, y + Math.sin(a + .224) * far); pen.fill(); } },
  dots(w, h) { for (let row = 0; row * 26 < h; row++) for (let x = row % 2 ? 0 : 15; x < w + 6; x += 30) { pen.beginPath(); pen.arc(x, row * 26 + 8, 4.5, 0, 7); pen.fill(); } },
  spots(w, h) { pen.beginPath(); pen.arc(w / 2, h * .6, w * .5, 0, 7); pen.fill(); [[.06, .3, .09], [.95, .36, .07], [.9, .05, .12], [.05, .04, .07]].forEach(([x, y, r]) => { pen.beginPath(); pen.arc(x * w, y * h, r * w, 0, 7); pen.fill(); }); },
  hills(w, h) { [[.12, .62, .42], [.72, .6, .5], [1.05, .7, .3]].forEach(([x, y, r]) => { pen.beginPath(); pen.arc(x * w, y * h + r * w * .5, r * w, 0, 7); pen.fill(); }); pen.fillRect(0, h * .66, w, h); },
};
function wave(w, y, size, shift, h) { pen.beginPath(); pen.moveTo(0, h); for (let x = 0; x < w + 6; x += 6) pen.lineTo(x, y + Math.sin(x / 26 + shift) * size); pen.lineTo(w, h); pen.fill(); }
/** A road that runs under the two characters of the delivery cover and out of both sides. */
function road(w, x, y, pw, ph) {
  const from = [x + pw * .256, y + ph * .895], to = [x + pw * .8, y + ph * .785], bend = (to[0] - from[0]) * .55;
  [[ph * .175, '#fffdf3', 4], [ph * .145, COVER.ground, 0]].forEach(([size, color, down]) => { pen.strokeStyle = color; pen.lineWidth = size; pen.beginPath(); pen.moveTo(-40, from[1] + ph * .05 + down); pen.quadraticCurveTo(from[0] - bend, from[1] + ph * .02 + down, from[0], from[1] + down); pen.bezierCurveTo(from[0] + bend, from[1] - ph * .02 + down, to[0] - bend, to[1] + ph * .01 + down, to[0], to[1] + down); pen.lineTo(w + 40, to[1] - ph * .02 + down); pen.stroke(); });
}
const FRONT = {
  sea(w, h, y, time) { pen.fillStyle = 'rgba(79,203,185,.86)'; wave(w, y - 30, 4, time * 1.4, h); pen.fillStyle = '#17937f'; wave(w, y - 2, 5, -time * 1.1 + 2, h); },
  hills(w, h, y) { pen.fillStyle = '#5cc98b'; pen.beginPath(); pen.ellipse(w * .2, h, w * .55, h - y + 22, 0, 0, 7); pen.fill(); pen.fillStyle = COVER.ground; pen.beginPath(); pen.ellipse(w * .72, h, w * .75, h - y + 8, 0, 0, 7); pen.fill(); },
};
const CLOSE = 60; // room for the close button beside the first title line
/** Fat rounded letters with an outline and a solid depth below them. Kept as a picture, because drawing them is slow. */
function lettering(w, room, dpr) {
  const key = [settings.lang, w, room, dpr, GAME.id].join(); if (titleArt.key === key) return titleArt;
  const thai = settings.lang === 'th', lines = coverLines(settings.lang), sheet = document.createElement('canvas'), p = sheet.getContext('2d');
  const font = size => `900 ${size}px Onest, "Noto Thai", sans-serif`, step = thai ? 1.2 : .98, wide = [Math.min(w * .72, w - CLOSE - 22), w * .82];
  const best = (room - 26) / (step * lines.length + (thai ? .16 : .02));
  const sizes = lines.map((line, i) => { p.font = font(100); return Math.min(best, wide[i] / p.measureText(line).width * 100, w * .24); });
  // Lines of about the same size look like one sign.
  const cap = Math.min(...sizes) * 1.22, fit = sizes.map(size => Math.min(size, cap)), high = room + 40;
  sheet.width = w * dpr; sheet.height = high * dpr; p.scale(dpr, dpr); p.translate(w / 2, high / 2); p.rotate(-.05); p.lineJoin = p.lineCap = 'round'; p.textAlign = 'center'; p.textBaseline = 'alphabetic';
  const total = fit.reduce((sum, size) => sum + size * step, 0); let y = -total / 2;
  const rows = lines.map((line, i) => { const size = fit[i]; y += size * step; p.font = font(size); const half = p.measureText(line).width / 2 + size * .14; return { line, size, x: i ? w * .012 : Math.min(-w * .024, w / 2 - CLOSE - half), y: y - size * (thai ? .2 : .2) }; });
  const each = run => rows.forEach((row, i) => { p.font = font(row.size); run(row, i, row.size); });
  each(({ line, x, y }, i, size) => { p.strokeStyle = p.fillStyle = COVER.edge; p.lineWidth = size * .27; for (let d = size * .13; d >= 0; d -= 1) p.strokeText(line, x, y + d); });
  each(({ line, x, y }, i, size) => { p.strokeStyle = p.fillStyle = COVER.fill[i]; p.lineWidth = size * .05; p.strokeText(line, x, y); p.fillText(line, x, y); });
  titleArt = { key, sheet, high, bottom: high / 2 + total / 2 }; return titleArt;
}
function label(w, y, value) {
  const thai = settings.lang === 'th'; let size = Math.min(19, w * .054); pen.save(); pen.textAlign = 'center'; pen.textBaseline = 'middle';
  do { pen.font = `800 ${size}px Onest, "Noto Thai", sans-serif`; size -= .5; } while (pen.measureText(value).width > w * .74 && size > 11);
  const half = pen.measureText(value).width / 2 + 16, tall = 18; pen.translate(w / 2, y); pen.rotate(-.05);
  const box = (dy, color) => { pen.fillStyle = color; pen.beginPath(); pen.roundRect(-half, -tall + dy, half * 2, tall * 2, 11); pen.fill(); };
  box(4, COVER.edge); box(0, COVER.tag); pen.fillStyle = COVER.tagInk; pen.fillText(value, 0, thai ? 2 : 1); pen.restore();
}
function drawCover(dt) {
  coverAt += dt;
  const w = poster.clientWidth, h = poster.clientHeight, dpr = Math.min(3, devicePixelRatio || 1);
  if (!w) return;
  if (poster.width !== Math.round(w * dpr) || poster.height !== Math.round(h * dpr)) { poster.width = Math.round(w * dpr); poster.height = Math.round(h * dpr); }
  pen.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sky = pen.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, COVER.back[0]); sky.addColorStop(1, COVER.back[1]); pen.fillStyle = sky; pen.fillRect(0, 0, w, h);
  pen.fillStyle = COVER.tone; PATTERNS[COVER.pattern](w, h);
  const head = settings.format === 'full' ? 58 : 26, room = clamp(h * .29, 116, 190), button = 26 + 60, tagY = head + room + 16;
  const { image, w: aw, h: ah } = art[`cover-${COVER.name}`], from = tagY + (COVER.gap ?? 14), to = h - button - 14 + (COVER.lift || 0);
  const s = Math.min(w / aw, (to - from) / ah), pw = aw * s, ph = ah * s, seat = Math.min(to, (from + to + ph) / 2 + (to - from - ph) * .2);
  const land = calm ? 1 : ease(coverAt / .55), bob = calm ? 0 : Math.sin(coverAt * 1.8) * 3;
  if (COVER.front === 'ground') { pen.fillStyle = COVER.ground; pen.beginPath(); pen.ellipse(w / 2, h + 10, w * .95, h - seat + ph * .2 + 10, 0, 0, 7); pen.fill(); }
  if (COVER.front === 'road') road(w, (w - pw) / 2, seat - ph, pw, ph);
  const still = ['ground', 'road'].includes(COVER.front);
  pen.drawImage(image, (w - pw) / 2, seat - ph + (1 - land) * 60 + (still ? 0 : bob), pw, ph);
  if (FRONT[COVER.front]) FRONT[COVER.front](w, h, seat - ph * (COVER.front === 'sea' ? .12 : .1), calm ? 0 : coverAt);
  const name = lettering(w, room, dpr), grow = calm ? 1 : .82 + .18 * ease(coverAt / .4);
  pen.save(); pen.translate(w / 2, head + room / 2); pen.scale(grow, grow); pen.drawImage(name.sheet, -w / 2, -name.high / 2, w, name.high); pen.restore();
  label(w, tagY, COVER[settings.lang].tag);
}
