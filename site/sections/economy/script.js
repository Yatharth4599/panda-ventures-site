import { REQUESTS, DEFAULT_RULE, LIMIT, STAGES, KINDS, evaluate, phrase, clampLimit, money, reach, amountAt, round, short, summary } from './logic.js';
import { frame, at, angle, seam, sector, blade, LANES, NAMES } from './fan.js';

const NS = 'http://www.w3.org/2000/svg';
const make = (tag, attrs = {}, into) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); into?.append(e); return e; };
const LIGHT = [[0, '#1b1a18'], [.5, '#1b1a18'], [.82, '#4d483f'], [.96, '#b9b2a7'], [1, '#fff8ec']]; // dark at the hand, bright at the limit
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export default function init(root, { gsap, ScrollTrigger, reduced }) {
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const still = reduced || !gsap || !ScrollTrigger;
  const stage = $('.reach'), fan = $('.fan'), ask = $('.ask'), who = $('.ask b'), verdict = $('.ask span'), checks = $$('.checks li');
  const strip = $('.strip'), range = $('.amt input'), amount = $('.amt'), out = $('.amt output'), play = $('.play'), live = $('[aria-live]');
  const grip = $('.grip'), cost = $('.cost'), names = $$('.name'), buttons = $$('h2 button'), words = $$('h2 [data-gap]');
  const rule = { ...DEFAULT_RULE }, narrow = matchMedia('(max-width:899px)');
  const view = { spread: 1, lim: reach(rule.limit), open: KINDS.map(k => +rule[k]) }; // what is drawn; the rule is what is true
  let f;

  /* ---- drawing ---- */
  const svg = make('svg'), defs = make('defs', {}, svg);
  const lights = KINDS.map((k, i) => { const g = make('radialGradient', { id: 'eco-' + k, gradientUnits: 'userSpaceOnUse' }, defs); LIGHT.forEach(([o, c]) => make('stop', { offset: o, 'stop-color': c }, g)); return g; });
  const edges = KINDS.map(k => make('path', { class: 'edge', 'data-kind': k }, svg));
  const lit = KINDS.map(k => make('path', { class: 'lit', fill: `url(#eco-${k})`, 'data-kind': k }, svg));
  const layer = make('g', { class: 'bl' }, svg), blades = new Map();
  $$('.still').forEach(e => e.remove()); fan.prepend(svg); root.classList.add('on'); play.hidden = still;

  function bladeOf(req) {
    let b = blades.get(req.id);
    if (!b) {
      const g = make('g', {}, layer);
      b = { req, i: KINDS.indexOf(req.kind), far: reach(req.amount), tip: 0, lit: 1, hollow: 0, alpha: 0, g, body: make('path', { class: 'fill' }, g), shell: make('path', { class: 'line' }, g), over: make('path', { class: 'line' }, g) };
      blades.set(req.id, b);
    }
    return b;
  }
  const move = (e, x, y) => { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };
  let size = {};
  function measure() {
    f = frame(fan.clientWidth, fan.clientHeight, narrow.matches);
    svg.setAttribute('viewBox', `0 0 ${fan.clientWidth} ${fan.clientHeight}`);
    lights.forEach(g => { g.setAttribute('cx', f.ox); g.setAttribute('cy', f.oy); });
    size = { names: names.map(e => [e.offsetWidth, e.offsetHeight]), ask: ask.offsetHeight, cost: cost.offsetHeight, floor: getComputedStyle(strip).position === 'absolute' ? -54 : 8 };
    draw();
  }
  function draw() {
    const s = view.spread, R = f.R * view.lim * (.4 + .6 * s), shown = clamp((s - .8) / .2, 0, 1);
    KINDS.forEach((k, i) => {
      const r = R * view.open[i];
      lit[i].setAttribute('d', sector(f, i, r, s)); lights[i].setAttribute('r', Math.max(1, r));
      edges[i].setAttribute('d', view.open[i] < .999 ? sector(f, i, R, s) : ''); edges[i].style.opacity = 1 - view.open[i] * .999;
      const run = tl && cur && cur.i === i && cur.tip * f.R > R && Math.abs(LANES[cur.req.id] - NAMES[i]) < .25 ? cur.tip * f.R : R; // keep the name clear of a passing blade
      const [w, h] = size.names[i];
      if (f.tall && i === 0) move(names[i], Math.max(0, R - w - 4), f.oy + 10);
      else { const [x, y] = at(f, run + (f.tall ? 11 : 16), angle(f, i, NAMES[i], s)); move(names[i], f.tall ? Math.min(x, fan.clientWidth - w) : x, y - h / 2); }
      names[i].style.opacity = shown;
    });
    const [x, y] = at(f, R, seam(f, s)), wide = cost.offsetWidth, room = fan.clientWidth - x - 26 - wide;
    move(grip, x - 28, y - 28); grip.style.opacity = shown; grip.style.visibility = shown ? '' : 'hidden';
    move(cost, x + 26 + Math.min(0, room), y - size.cost / 2); cost.style.opacity = shown * clamp(1 + room / 10, 0, 1); // no room on a phone at a long reach: the sentence has it
    blades.forEach(b => {
      const deg = angle(f, b.i, LANES[b.req.id], s), tip = b.tip * f.R * (.4 + .6 * s), stop = Math.min(tip, R);
      b.g.style.opacity = b.alpha * shown;
      const body = blade(f, deg, 0, stop); b.body.setAttribute('d', body); b.shell.setAttribute('d', b.hollow ? body : '');
      b.body.style.fillOpacity = b.lit * (1 - b.hollow); b.body.style.strokeOpacity = 1 - b.hollow; b.shell.style.opacity = b.hollow;
      b.over.setAttribute('d', tip > R ? blade(f, deg, R, tip) : '');
    });
    if (cap) { // the words sit level with the tip they describe
      const top = clamp(at(f, f.R * view.lim, angle(f, cap.i, LANES[cap.req.id]))[1] - size.ask / 2, 0, f.oy - size.ask + size.floor);
      if (f.tall) ask.style.transform = ''; else { // at the longest reach, step aside for the supplier's name
        const past = f.R * view.lim * .995 + 16 + size.names[0][0] + 24 - f.w * .66;
        move(ask, cap.i === 0 ? Math.max(0, past) : 0, cap.i === 1 ? Math.min(top, at(f, f.R * view.lim, seam(f))[1] - size.ask - 28) : top);
      }
    }
  }
  let queued = 0; const redraw = () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; draw(); }); };

  let cap = null;
  const light = n => checks.forEach((li, i) => li.classList.toggle('on', i <= n));
  function say(b, text = '', hollow = false) {
    cap = b; who.textContent = `${b.req.title} ${money(b.req.amount)}`; verdict.textContent = text; ask.classList.toggle('no', hollow);
  }

  /* ---- the sentence ---- */
  function write() {
    phrase(rule).forEach((t, i) => { words[i].textContent = t.replace('but not', 'but\u00a0not'); });
    buttons.forEach((b, i) => { b.setAttribute('aria-pressed', rule[KINDS[i]]); names[i].classList.toggle('shut', !rule[KINDS[i]]); });
    range.value = rule.limit; range.setAttribute('aria-valuetext', money(rule.limit)); out.textContent = cost.textContent = money(rule.limit);
  }
  // bend the fan to the rule
  function shape(quick) {
    const to = reach(rule.limit);
    if (still) { view.lim = to; view.open = KINDS.map(k => +rule[k]); return; }
    gsap.killTweensOf(view, 'lim'); gsap.to(view, { lim: to, duration: quick ? .25 : .6, ease: 'power3.out', onUpdate: redraw });
    gsap.killTweensOf(view.open); gsap.to(view.open, { ...KINDS.map(k => +rule[k]), duration: .8, ease: 'power3.inOut', onUpdate: redraw });
  }
  const aim = (b, to, d = .3) => {
    if (still || !d) { Object.assign(b, to); return; }
    gsap.killTweensOf(b); gsap.to(b, { ...to, duration: d, ease: 'power2.out', onUpdate: redraw });
  };

  /* ---- a finished picture that always agrees with the sentence: used at rest, while editing and under reduced motion ---- */
  function picture() {
    const hero = REQUESTS.find(r => r.id === 'stock'), list = round(rule);
    REQUESTS.forEach(req => {
      const r = evaluate(req, rule), ok = r.verdict === 'settled', on = req === hero || (ok && list.includes(req));
      if (!on && !blades.has(req.id)) return;
      const b = bladeOf(req); if (on) b.tip = b.far;
      aim(b, { alpha: on ? 1 : 0, lit: ok ? (req === hero ? 1 : .8) : .5, hollow: on && !rule[req.kind] ? 1 : 0 });
    });
    const r = evaluate(hero, rule); say(bladeOf(hero), short(r, hero, rule), r.verdict !== 'settled'); ask.style.opacity = 1;
    light(r.verdict === 'settled' ? 4 : 0); draw();
  }

  /* ---- live run: one request at a time, once round ---- */
  let cur = null, tl = null, queue = null, seen = false, ready = false, paused = false, editing = false, done = false, first = '', idle = 0, tell = 0;
  const going = () => seen && ready && !paused && !editing && !done;
  const label = () => { play.dataset.now = done ? 'again' : paused ? 'play' : 'pause'; play.setAttribute('aria-label', done ? 'Replay' : paused ? 'Play' : 'Pause'); };
  function sync() { label(); if (tl) tl.paused(!going()); else if (going()) next(); }
  function clear() { if (tl) { tl.kill(); tl = null; } cur = null; blades.forEach(b => aim(b, { alpha: 0 }, .3)); }

  function next() {
    if (!queue) queue = round(rule, first);
    const req = queue.shift();
    if (!req) { done = true; queue = null; first = ''; return label(); }
    const b = bladeOf(req), r = evaluate(req, rule), end = STAGES.indexOf(r.stage), over = rule[req.kind] && r.stage === 'permission', last = !queue.length;
    gsap.killTweensOf(b); Object.assign(b, { tip: 0, lit: 1, hollow: 0, alpha: 1 }); layer.append(b.g); cur = b;
    const verdictNow = no => { verdict.textContent = short(r, req, rule); ask.classList.toggle('no', no); };
    tl = gsap.timeline({ paused: true, onUpdate: redraw });
    tl.to(ask, { opacity: 0, duration: .2 }).call(() => { light(-1); say(b); }).to(ask, { opacity: 1, duration: .3 });
    const go = tl.duration() - .2, fly = over ? 1.5 : 1.15, hit = view.lim / b.far; // when the tip meets the limit, by ease
    tl.to(b, { tip: b.far, duration: fly, ease: over ? 'power1.inOut' : 'power2.out' }, go);
    const t0 = go + .4;
    if (end === 0) tl.call(verdictNow, [true], t0 + .4).to(b, { hollow: 1, duration: .35 }, '<');
    else {
      tl.call(light, [0], t0);
      if (over) { const h = hit < .5 ? Math.sqrt(hit / 2) : 1 - Math.sqrt((1 - hit) / 2); tl.call(verdictNow, [true], go + fly * h).to(b, { lit: .5, duration: .4 }, '<'); }
      else if (end === 1) tl.call(verdictNow, [true], t0 + .5).to(b, { hollow: 1, duration: .4 }, '<');
      else {
        tl.call(light, [1], t0 + .4).call(light, [2], t0 + .85);
        if (end === 3) tl.call(verdictNow, [true], t0 + 1.5).to(b, { hollow: 1, duration: .35 }, '<').to(b, { tip: 0, duration: .8, ease: 'power2.inOut' }, '>.25'); // the money comes back
        else tl.call(light, [3], t0 + 1.3).call(() => { light(4); verdictNow(false); }, null, t0 + 1.75).to(b, { lit: .8, duration: .5 }, '<');
      }
    }
    tl.to({}, { duration: r.verdict === 'settled' ? .7 : 1.3 });
    if (!last && r.verdict !== 'settled') tl.to(b, { alpha: 0, duration: .35 });
    tl.call(() => { tl = null; cur = null; sync(); });
    if (going()) tl.play();
  }

  function edited(what, hold) {
    write(); clearTimeout(idle); clearTimeout(tell);
    if (tl || cur) { tl?.kill(); tl = null; cur = null; }
    if (hold) { gsap?.killTweensOf(view, 'lim'); } else shape(hold === false);
    picture();
    if (hold) return;
    tell = setTimeout(() => { live.textContent = summary(rule); }, 500); // speaks only here, after a visitor's change
    if (still) return;
    editing = true; done = false; first = what; queue = null; label();
    idle = setTimeout(() => { editing = false; if (!paused) clear(); sync(); }, 1300);
  }
  const FIRST = { named: 'compute', agents: 'slot', new: 'pallets' };
  const flip = k => { rule[k] = !rule[k]; edited(FIRST[k]); };
  buttons.forEach((b, i) => b.addEventListener('click', () => flip(KINDS[i])));
  svg.addEventListener('click', e => { const k = e.target.dataset?.kind; if (k) flip(k); }); // a shortcut for the mouse; the buttons are the control
  range.addEventListener('input', () => { rule.limit = clampLimit(+range.value); edited('stock'); });
  play.addEventListener('click', () => {
    if (done) { done = paused = false; first = ''; queue = null; clear(); } else { paused = !paused; if (!paused && !tl) clear(); }
    sync();
  });

  // drag the handle along its own ray, or the amount sideways. The fan follows the hand; the sentence moves in steps
  function drag(el, begin, value) {
    let from = null;
    el.addEventListener('pointerdown', e => {
      if (e.button) return; root.classList.add('byhand'); from = begin(e); el.setPointerCapture(e.pointerId); el.classList.add('held'); if (e.pointerType === 'mouse') e.preventDefault();
      range.focus({ preventScroll: true }); editing = true; clearTimeout(idle); if (tl) tl.pause();
    });
    el.addEventListener('pointermove', e => {
      if (!from) return; const v = clamp(value(from, e), LIMIT.min, LIMIT.max); from.moved = true; rule.limit = clampLimit(v); edited('stock', true);
      view.lim = still ? reach(rule.limit) : reach(v); redraw();
    });
    const stop = () => { if (!from) return; const moved = from.moved; from = null; el.classList.remove('held'); if (moved) edited('stock', false); else { editing = false; if (!still) sync(); } };
    el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop);
  }
  const pull = e => { const b = fan.getBoundingClientRect(), a = seam(f) * Math.PI / 180; return ((e.clientX - b.left - f.ox) * Math.cos(a) + (b.top + f.oy - e.clientY) * Math.sin(a)) / f.R; };
  drag(grip, e => ({ slip: reach(rule.limit) - pull(e) }), (from, e) => amountAt(pull(e) + from.slip));
  drag(amount, e => ({ x: e.clientX, limit: rule.limit }), (from, e) => from.limit + (e.clientX - from.x) * 3);

  addEventListener('keydown', () => root.classList.remove('byhand')); // the focus ring is for the keyboard

  /* ---- start ---- */
  write();
  if (!still) { view.spread = 0; ask.style.opacity = 0; light(-1); }
  measure(); if (still) picture();
  new ResizeObserver(() => { if (fan.clientWidth !== f.w || fan.clientHeight !== f.h) measure(); }).observe(fan);
  document.fonts?.ready.then(measure);
  if (still) return;
  gsap.to(view, { spread: 1, ease: 'none', scrollTrigger: { trigger: stage, start: 'top 96%', end: 'center 73%', scrub: .5 }, onUpdate() { ready = view.spread > .97; redraw(); sync(); } });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); }, { rootMargin: '-30% 0px -30% 0px' }).observe(stage);
}
