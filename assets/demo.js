/* Shared demo bar: a short guided path plus "Sample data" and "Start over".
   Demo.init({ steps: [{ id, text, target, show }], onReset })
     text   = what to do, one short sentence
     target = CSS selector (or function returning an element) to point at
     show   = optional function that opens the right screen first
   Demo.done('id') marks a step as finished. Steps may finish in any order.
   Add ?bar=0 to the address to hide the bar (used for screenshots). */
(function () {
  'use strict';
  var state = { steps: [], finished: {}, onReset: null };
  var els = {};
  var RING_MS = 3600;

  function make(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  }
  function current() {
    return state.steps.filter(function (s) { return !state.finished[s.id]; })[0] || null;
  }
  function render() {
    var step = current();
    var total = state.steps.length;
    var doneCount = state.steps.filter(function (s) { return state.finished[s.id]; }).length;
    els.count.textContent = step ? (doneCount + 1) + ' of ' + total : 'Done';
    els.text.textContent = step ? step.text : 'That is the whole flow. Keep clicking, or start over.';
    els.text.title = els.text.textContent;
    els.show.hidden = !step;
  }
  function clearRing() {
    if (els.ring) { els.ring.remove(); els.ring = null; }
    clearTimeout(els.timer);
    cancelAnimationFrame(els.frame);
  }
  function resolve(target) {
    if (typeof target === 'function') return target();
    var found = Array.prototype.slice.call(document.querySelectorAll(target || 'x-none'));
    return found.filter(function (el) { return el.getClientRects().length; })[0] || null;
  }
  function point(target) {
    clearRing();
    var el = resolve(target);
    if (!el) return;
    el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'auto' });
    if (el.focus) el.focus({ preventScroll: true });
    var ring = els.ring = make('div', 'dm-ring');
    document.body.appendChild(ring);
    (function follow() {
      var r = el.getBoundingClientRect();
      ring.style.left = (r.left - 6) + 'px'; ring.style.top = (r.top - 6) + 'px';
      ring.style.width = (r.width + 12) + 'px'; ring.style.height = (r.height + 12) + 'px';
      els.frame = requestAnimationFrame(follow);
    })();
    els.timer = setTimeout(clearRing, RING_MS);
  }
  function showStep() {
    var step = current();
    if (!step) return;
    if (step.show) step.show();
    setTimeout(function () { point(step.target); }, 120);
  }
  function reset() {
    state.finished = {};
    clearRing();
    if (state.onReset) state.onReset(); else location.reload();
    render();
  }
  function build() {
    var bar = make('div', 'dm-bar');
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Demo guide');
    var home = make('a', 'dm-home', 'All demos');
    home.href = './index.html';
    var guide = make('div', 'dm-guide');
    els.count = make('span', 'dm-count');
    els.text = make('span', 'dm-text');
    els.text.setAttribute('aria-live', 'polite');
    els.show = make('button', 'dm-btn', 'Show me');
    els.show.type = 'button';
    els.show.addEventListener('click', showStep);
    guide.append(els.count, els.text, els.show);
    var side = make('div', 'dm-side');
    var again = make('button', 'dm-btn dm-quiet', 'Start over');
    again.type = 'button';
    again.addEventListener('click', reset);
    side.append(make('span', 'dm-note', 'Sample data'), again);
    bar.append(home, guide, side);
    document.body.prepend(bar);
  }
  window.Demo = {
    init: function (opts) {
      state.steps = opts.steps || [];
      state.onReset = opts.onReset || null;
      if (new URLSearchParams(location.search).get('bar') === '0') document.documentElement.classList.add('dm-hide-bar');
      build();
      render();
    },
    done: function (id) {
      if (state.finished[id]) return;
      state.finished[id] = true;
      if (els.text) { clearRing(); render(); }
    },
    isDone: function (id) { return !!state.finished[id]; }
  };
})();
