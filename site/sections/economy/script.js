import { REQUESTS, DEFAULT_RULE, STAGES, KINDS, evaluate, phrase, contact, clampLimit, money } from './logic.js';

const BY_ID = Object.fromEntries(REQUESTS.map(r => [r.id, r]));
const STILL = ['compute', 'slot', 'stock', 'pallets'].map(id => BY_ID[id]); // the still picture used under reduced motion

export default function init(root, { gsap, reduced }) {
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const still = reduced || !gsap;
  const bench = $('.bench'), lane = $('.lane'), pays = $('.pays'), items = $$('.checks li'), log = $('.log ul'), cap = $('.cap');
  const jaws = $$('.jaw'), range = $('.amt input'), amount = $('.amt'), out = $('.amt output'), play = $('.play'), hint = $('.hint'), how = hint.textContent;
  const buttons = $$('.say button'), words = $$('.say [data-gap]'), mold = $('.pay').cloneNode(true);
  const rule = { ...DEFAULT_RULE };
  let M, gap = rule.limit;

  root.classList.add('on'); $('.bar').hidden = false; play.hidden = still;

  /* ---- geometry: one axis, horizontal when wide, vertical when narrow ---- */
  function measure() {
    const vert = getComputedStyle($('.cap')).display !== 'none', ol = $('.checks');
    const at = items.map(li => (vert ? li.offsetTop - ol.offsetTop : li.offsetLeft));
    M = { vert, at, axis: vert ? 'y' : 'x', size: vert ? lane.offsetHeight : lane.offsetWidth, s: vert ? lane.offsetWidth * .00075 : .25 };
    if (vert) jaws.forEach(j => { j.style.top = at[1] + 'px'; }); else jaws.forEach(j => { j.style.top = ''; });
    drawGap(gap);
  }
  function drawGap(g) {
    gap = g; const d = g * M.s / 2, f = M.vert ? 'translateX' : 'translateY';
    jaws[0].style.transform = `${f}(${-d}px)`; jaws[1].style.transform = `${f}(${d}px)`;
  }
  const nose = i => M.at[i] + (M.vert ? 10 : i === 1 ? 4 : 15);
  // where a payment's leading edge rests when the gate stops it
  const jam = (p, g) => p.len - contact(p.req.amount, g) * p.len;
  const put = (p, v) => gsap ? gsap.set(p.el, { [M.axis]: v, [M.vert ? 'x' : 'y']: 0 }) : (p.el.style.transform = M.vert ? `translateY(${v}px)` : `translateX(${v}px)`);
  const stopAt = (p, i, g = 0) => nose(i) - p.len + (i === 1 ? jam(p, g) : 0);
  const restAt = p => M.size - p.len;

  function make(req) {
    const el = mold.cloneNode(true);
    el.className = 'pay' + (req.amount >= 600 ? ' big' : ''); el.style.cssText = `--a:${req.amount}`;
    el.querySelector('b').textContent = `${req.title}, ${money(req.amount)}`;
    pays.append(el);
    const p = { req, el, tag: el.querySelector('.tag'), say: el.querySelector('.tag span'), stage: -1 };
    p.len = M.vert ? el.offsetHeight : el.offsetWidth;
    return p;
  }
  // `clear` moves the label just past a check so the line never runs through the words
  function tell(p, text, own = true, clear = -1) {
    p.say.textContent = text;
    const nudge = clear < 0 || M.vert || p.req.amount >= 600 ? 0 : Math.max(0, M.at[clear] + 28 - (clear === 4 ? restAt(p) : stopAt(p, clear + 1)));
    p.tag.style.transform = nudge ? `translateX(${nudge}px)` : '';
    if (own) { cap.firstElementChild.textContent = p.el.querySelector('b').textContent; cap.lastElementChild.textContent = text; }
  }
  // keep a stopped payment's label clear of whatever stopped it
  function tuck(p, i, left) {
    if (M.vert || p.req.amount >= 600) return;
    const over = left + p.tag.offsetWidth - (M.at[i] - 8); if (over > 0 || i === 1) p.tag.style.transform = `translateX(${-over}px)`;
  }
  const light = n => items.forEach((li, i) => li.classList.toggle('on', i <= n));
  const short = r => r.verdict === 'settled' ? 'Settled' : r.stage === 'identity' ? 'Refused. Could not prove who it was.' : r.verdict === 'returned' ? 'Returned. Nothing arrived.'
    : 'Refused. ' + r.reason.replace(' Nothing was paid.', '');

  /* ---- verdict list ---- */
  function note(req, text, keep = 3) {
    const li = document.createElement('li'), b = document.createElement('b'), s = document.createElement('span');
    b.textContent = `${req.title}, ${money(req.amount)}`; s.textContent = text; li.append(b, ' ', s);
    log.prepend(li); while (log.children.length > keep) log.lastElementChild.remove();
  }

  const hush = () => setTimeout(() => log.setAttribute('aria-live', 'off'), 1000);

  /* ---- the sentence ---- */
  function write() {
    phrase(rule).forEach((t, i) => { words[i].textContent = t; });
    buttons.forEach(b => b.setAttribute('aria-pressed', rule[b.dataset.kind]));
    range.value = rule.limit; range.setAttribute('aria-valuetext', money(rule.limit)); out.textContent = money(rule.limit);
  }

  /* ---- reduced motion: a still picture that always agrees with the rule ---- */
  function picture() {
    pays.replaceChildren(); log.replaceChildren(); drawGap(rule.limit);
    const seen = STILL.map(req => ({ req, r: evaluate(req, rule) }));
    const show = (req, r, going) => {
      const p = make(req);
      if (going) { put(p, stopAt(p, 3)); tell(p, req.wait, false, 2); }
      else if (r.verdict === 'settled') { put(p, restAt(p)); tell(p, 'Settled', false, 4); }
      else { const i = STAGES.indexOf(r.stage), left = stopAt(p, i, i === 1 && rule[req.kind] ? rule.limit : 0); p.el.classList.add('hollow'); put(p, left); tell(p, short(r)); tuck(p, i, left); }
    };
    const [compute, slot] = seen, refused = seen.filter(x => x.r.verdict === 'refused').sort((a, b) => b.req.amount - a.req.amount);
    const jammed = refused.find(x => rule[x.req.kind]) || refused[0];
    if (compute.r.verdict === 'settled') show(compute.req, compute.r);
    if (slot.r.verdict === 'settled') show(slot.req, slot.r, true);
    if (jammed) { if (!rule[jammed.req.kind]) drawGap(0); show(jammed.req, jammed.r); }
    else { cap.firstElementChild.textContent = 'Nothing refused'; cap.lastElementChild.textContent = 'Every payment fits this rule.'; }
    light(slot.r.verdict === 'settled' ? 2 : 1);
    seen.forEach(({ req, r }) => note(req, req === slot.req && r.verdict === 'settled' ? 'Known. Allowed. Paid. ' + req.checking : r.text, STILL.length));
  }

  /* ---- live run ---- */
  let cur = null, rest = null, tl = null, next = 0, left = REQUESTS.length, retry = null, idle = 0;
  let paused = false, seen = false, editing = false, done = false, started = false;
  const going = () => started && seen && !paused && !editing && !done;
  const sync = () => { if (tl) tl.paused(!going()); else if (going()) step(); label(); };
  const label = () => { play.textContent = done ? 'Run again' : paused ? 'Play' : 'Pause'; hint.textContent = done ? 'Your turn. ' + how : how; };
  const drop = p => p && gsap.to(p.el, { opacity: 0, duration: .35, overwrite: true, onComplete: () => p.el.remove() });

  function step() {
    if (!cur) {
      if (left <= 0) { done = true; return label(); }
      let req;
      if (retry && evaluate(retry, rule).verdict === 'settled') req = retry; else req = REQUESTS[next++ % REQUESTS.length];
      retry = null; left--;
      cur = make(req); put(cur, -cur.len - (M.vert ? 0 : 40)); gsap.set(cur.el, { opacity: 0 });
    }
    run(cur);
  }
  function run(p) {
    const r = evaluate(p.req, rule), end = STAGES.indexOf(r.stage), wrongKind = r.stage === 'permission' && !rule[p.req.kind];
    const move = (v, d, ease) => ({ [M.axis]: v, duration: d, ease });
    p.el.classList.remove('hollow'); light(-1); tell(p, 'On its way'); p.stage = -1;
    tl = gsap.timeline({ paused: true });
    tl.to(p.el, { opacity: 1, duration: .3 }, 0).to(p.el, move(stopAt(p, 0), .6, 'sine.out'), 0);
    const pass = i => tl.call(() => { p.stage = i; light(i); });
    const refuse = (i, g) => {
      const x = stopAt(p, i, g);
      tl.to(p.el, move(x, .55, 'power2.out'), i ? '>' : '>-.1');
      tl.call(() => { p.stage = i; light(i); p.el.classList.add('hollow'); tell(p, short(r)); tuck(p, i, x); retry = i === 1 ? p.req : null; note(p.req, r.text); hush(); });
      tl.to({}, { duration: 1.7 });
      if (left <= 0) return tl.call(() => { done = true; tl = null; label(); }); // the last one stays at the gate: your turn
      tl.to(p.el, { ...move(-p.len * (M.vert ? .6 : 1), .7, 'power2.inOut'), opacity: 0 });
      if (wrongKind) tl.to({ g: 0 }, { g: 1, duration: .4, ease: 'power2.out', onUpdate() { drawGap(rule.limit * this.ratio); } }, '<.2');
    };
    if (end === 0) refuse(0);
    else {
      pass(0);
      if (wrongKind) tl.to({ g: 0 }, { g: 1, duration: .45, ease: 'power2.inOut', onUpdate() { drawGap(rule.limit * (1 - this.ratio)); } }, '<');
      if (end === 1) refuse(1, wrongKind ? 0 : rule.limit);
      else {
        if (!M.vert) tl.to(p.tag, { opacity: 0, duration: .18 }); // no label while the jaws would cover it
        tl.to(p.el, move(stopAt(p, 2), .95, 'sine.inOut')); pass(1); tl.call(() => { drop(rest); rest = null; tell(p, 'Paying'); }); pass(2);
        tl.to(p.el, move(stopAt(p, 3), .55, 'sine.inOut')); tl.call(() => tell(p, p.req.wait || 'Checking it arrived', true, 2)); if (!M.vert) tl.to(p.tag, { opacity: 1, duration: .2 });
        tl.to({}, { duration: .45 });
        if (end === 3) refuse(3);
        else {
          pass(3); tl.to(p.el, move(restAt(p), .6, 'sine.inOut')); pass(4);
          tl.call(() => { tell(p, 'Settled', true, 4); note(p.req, r.text); hush(); }); tl.to({}, { duration: .5 });
        }
      }
    }
    tl.call(() => { if (!tl) return; tl = null; if (r.verdict === 'settled') rest = p; else p.el.remove(); cur = null; sync(); });
    if (going()) tl.play();
  }
  // Put the waiting payment back in front of the gate so the new rule can judge it
  function recall() {
    if (!cur || cur.stage > 1) return;
    if (tl) { tl.kill(); tl = null; }
    retry = null; gsap.killTweensOf(cur.el); gsap.set(cur.tag, { opacity: 1 }); cur.el.classList.remove('hollow'); cur.stage = -1; light(-1);
    gsap.set(cur.el, { opacity: 1 }); put(cur, stopAt(cur, 0)); tell(cur, 'Waiting');
  }
  // While the visitor has it paused, show the new verdict without any travel
  function judge() {
    if (!cur || cur.stage > 1) return;
    recall(); const r = evaluate(cur.req, rule), i = STAGES.indexOf(r.stage), ok = r.verdict !== 'refused';
    const wrong = i === 1 && !rule[cur.req.kind], x = ok ? stopAt(cur, 2) : stopAt(cur, i, wrong ? 0 : rule.limit);
    drawGap(wrong ? 0 : rule.limit); put(cur, x); light(ok ? 1 : i); cur.el.classList.toggle('hollow', !ok);
    tell(cur, ok ? 'Allowed. Press play to send it.' : short(r)); if (!ok) tuck(cur, i, x);
  }

  function begin() {
    if (started) return; started = true;
    [...pays.children].forEach(el => drop({ el })); light(-1);
  }
  function edited(hold) {
    write();
    if (still) { log.setAttribute('aria-live', 'polite'); return picture(); }
    begin(); clearTimeout(idle); editing = true;
    if (done) { done = false; left = REQUESTS.length; }
    recall(); drawGap(rule.limit);
    if (tl) tl.pause();
    if (paused) judge();
    log.setAttribute('aria-live', 'polite'); // announce only the first verdict that follows a change
    label();
    if (!hold) idle = setTimeout(() => { editing = false; sync(); }, 700);
  }

  buttons.forEach(b => b.addEventListener('click', () => { rule[b.dataset.kind] = !rule[b.dataset.kind]; edited(); }));
  range.addEventListener('input', () => { rule.limit = clampLimit(+range.value); edited(); });
  play.addEventListener('click', () => {
    if (done) { done = false; paused = false; left = REQUESTS.length; next = 0; retry = null; if (cur) { drop(cur); cur = null; } drawGap(rule.limit); }
    else paused = !paused;
    if (!paused && cur && !tl) recall();
    sync();
  });

  // Drag: the amount sideways, or either jaw away from the middle
  function drag(el, value) {
    let from = null;
    el.addEventListener('pointerdown', e => { if (e.button) return; from = { x: e.clientX, y: e.clientY, limit: rule.limit }; el.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') e.preventDefault(); range.focus({ preventScroll: true }); });
    el.addEventListener('pointermove', e => { if (!from) return; const v = clampLimit(from.limit + value(e.clientX - from.x, e.clientY - from.y)); if (v !== rule.limit) { rule.limit = v; edited(true); } });
    const stop = () => { if (!from) return; from = null; if (editing) edited(); };
    el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop);
  }
  range.style.pointerEvents = 'none'; // the wrapper takes the pointer; keys and assistive tech still use the input
  drag(amount, dx => dx * 4);
  jaws.forEach((j, i) => drag(j, (dx, dy) => (M.vert ? dx : dy) * (i ? 2 : -2) / M.s));

  /* ---- start, stop, resize ---- */
  let width = 0;
  const relay = () => {
    if (innerWidth === width) return; width = innerWidth; measure();
    if (still || !started) return picture();
    if (rest) { rest.el.remove(); rest = null; }
    if (tl) { tl.kill(); tl = null; }
    if (cur) { const q = cur.req; gsap.killTweensOf(cur.el); cur.el.remove(); cur = make(q); recall(); if (done || paused) judge(); }
    sync();
  };
  write(); relay();
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(relay, 150); });
  document.fonts?.ready.then(() => { if (!started) { measure(); picture(); } });
  if (still) return;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) begin(); sync(); }, { rootMargin: '-35% 0px -35% 0px' }).observe(bench);
}
