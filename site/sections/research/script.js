// One beam, drawn on a 2D canvas. Scroll sets how far the light has travelled (it reverses);
// time only moves a slow shimmer along the rays. Positions come from the custom properties in section.html.
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v || 0)), mix = (a, b, t) => a + (b - a) * t;
const ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const IVORY = '230,223,213', LIT = '255,248,236', RAYS = 34, STOPS = 24;
const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

export default function init(root, { reduced }) {
  const $ = (s, el = root) => [...el.querySelectorAll(s)], [track] = $('.track'), [bench] = $('.bench'), [draw] = $('.draw'), [canvas] = $('canvas'), [say] = $('.say');
  const ctx = canvas.getContext('2d'); if (!ctx) return;
  const lensEls = $('.lenses li'), missEls = $('.misses li'), buttons = [...lensEls, ...missEls].map(li => li.querySelector('button'));
  const lines = buttons.map(b => root.querySelector('#' + b.getAttribute('aria-describedby'))), num = (el, n) => +el.style.getPropertyValue(n);
  const wideMq = matchMedia('(min-width:900px)');
  let W, H, wide, dpr, U, K, P, thin, end, misses, sticky;

  // ---- geometry: u runs along the light, v across it, positive v is the side where the misses leave
  const measure = () => {
    wide = wideMq.matches; W = draw.clientWidth; H = draw.clientHeight; sticky = getComputedStyle(bench).position === 'sticky';
    dpr = Math.min(devicePixelRatio || 1, wide ? 1.5 : 2); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const x0 = W * .68, y0 = H * .52; P = wide ? (u, v) => [u * W, y0 + v * H] : (u, v) => [x0 - v * W, u * H];
    U = lensEls.map(e => num(e, wide ? '--x' : '--ty')); K = lensEls.map(e => num(e, wide ? '--k' : '--tk'));
    thin = wide ? .0095 : .0145; end = U[5] + (wide ? .055 : .045);
    const n = wide ? 5 : 3, gap = wide ? 4.2 / H : 2.6 / W;
    misses = missEls.map((li, j) => {
      const from = +li.dataset.from, twins = missEls.filter(m => +m.dataset.from === from), order = twins.length - 1 - twins.indexOf(li); // the nearer name takes the outer rays, so nothing crosses
      const b = buttons[6 + j].firstChild, box = b.getBoundingClientRect(), d = draw.getBoundingClientRect();
      const E = wide ? [num(li, '--x') * W, H * .815 - box.height / 2 - 12] : [b.parentNode.parentNode.offsetLeft + b.offsetLeft + b.offsetWidth + 12, num(li, '--ty') * H];
      const strands = Array.from({ length: n }, (_, s) => {
        const off = (order * (n + (wide ? 0 : 1.5)) + s + .5) * gap, k = K[from] * 1.05 + off, S = P(U[from], k), dx = E[0] - S[0], dy = E[1] - S[1], pts = [];
        // a straight run beside the beam, then the same line bends away
        const R = from ? P(U[from - 1], wide ? K[from - 1] * .88 + off : k) : P(-.02, k), lean = (S[1] - R[1]) / (S[0] - R[0] || 1); pts.push(R);
        const A = wide ? [S[0] + dx * .5, S[1] + dx * .5 * lean * .55] : [S[0], S[1] + dy * .66], B = wide ? [E[0], S[1] + dy * .3] : [E[0] - dx * .7, E[1]];
        for (let i = 0; i <= 44; i++) { const t = i / 44, q = 1 - t; pts.push([0, 1].map(c => q * q * q * S[c] + 3 * q * q * t * A[c] + 3 * q * t * t * B[c] + t * t * t * E[c])); }
        return pts;
      });
      return { from, strands };
    });
    // when each ray leaves its lens and when it lands, in progress
    misses.forEach((m, j) => { m.leave = lensAt(m.from); m.land = wide ? .2 + j * .094 : num(missEls[j], '--ty'); });
  };
  const front = p => wide ? (p < .66 ? p / .66 * .66 : mix(.66, 1.16, (p - .66) / .26)) : p * 1.02;
  const lensAt = i => wide ? U[i] : U[i] / 1.02;

  // ---- picking: one at a time
  let held = -1, over = -1, focused = -1, at = -1, keyed = false; const glow = buttons.map(() => 0); let dim = 0;
  const pick = () => {
    const next = over >= 0 ? over : focused >= 0 ? focused : held;
    if (next !== at) { at = next; draw.classList.toggle('picking', at >= 0); say.classList.toggle('picked', at >= 0); buttons.forEach((b, i) => b.classList.toggle('lit', i === at)); lines.forEach((l, i) => l.classList.toggle('show', i === at)); }
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === held)); if (reduced) still();
  };
  buttons.forEach((b, i) => {
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { over = i; pick(); } });
    b.addEventListener('pointerleave', () => { over = -1; pick(); });
    b.addEventListener('focus', () => { if (!b.matches(':focus-visible')) return; keyed = true; root.classList.add('now'); p = 1; label(); focused = i; pick(); });
    b.addEventListener('blur', () => { focused = -1; keyed = false; pick(); requestAnimationFrame(() => keyed || root.classList.remove('now')); });
    b.addEventListener('click', () => { held = held === i ? -1 : i; if (held < 0) over = focused = -1; pick(); });
  });
  root.addEventListener('keydown', e => { if (e.key === 'Escape') { held = over = focused = -1; pick(); } });

  // ---- progress
  let p = 0;
  const target = () => {
    if (reduced || keyed) return 1; const vh = innerHeight, t = track.getBoundingClientRect();
    if (sticky) return clamp((vh * .2 - t.top) / (vh * .2 + (t.height - vh) * .88));
    const d = draw.getBoundingClientRect(); return wide ? clamp((vh * .7 - d.top) / d.height) : clamp((vh * .66 - d.top) / d.height);
  };
  const label = () => { const f = front(p); lensEls.forEach((_, i) => buttons[i].classList.toggle('on', p >= 1 || f > U[i] + .004)); misses.forEach((m, j) => buttons[6 + j].classList.toggle('on', p >= 1 || p > m.land - .012)); };

  // ---- drawing
  const at01 = u => wide ? [u * W, 0] : [0, u * H];
  const along = fn => { const a = at01(0), b = at01(1), g = ctx.createLinearGradient(a[0], a[1], b[0], b[1]); for (let i = 0; i <= STOPS; i++) { const u = i / STOPS, [c, al] = fn(u); g.addColorStop(u, `rgba(${c},${clamp(al).toFixed(3)})`); } return g; };
  const line = pts => { ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); };
  const rays = Array.from({ length: RAYS }, (_, i) => ({ v: clamp(-1 + 2 * (i + (rnd(i) - .5) * .8) / (RAYS - 1), -1, 1), w: .45 + rnd(i + 50) * .75, ph: rnd(i + 90), sp: .7 + rnd(i + 130) * .6 }));

  const render = t => {
    const f = front(p), full = ease(.8, 1, p);
    // each lens pulls the light in only once the light has reached it; until then it carries straight on
    const us = [-.02, ...U, end], ks = [K[0], K[0]]; const goal = [...K, thin];
    for (let i = 1; i < goal.length; i++) ks.push(ks[i] + (goal[i] - goal[i - 1]) * ease(U[i - 1] - .01, U[i - 1] + (i < 6 ? U[i] - U[i - 1] : end - U[5]) * .9, f));
    us.push(1.02); ks.push(ks[ks.length - 1]);
    const half = u => { for (let i = 1; i < us.length; i++) if (u <= us[i]) return mix(ks[i - 1], ks[i], (u - us[i - 1]) / (us[i] - us[i - 1])); return ks[ks.length - 1]; };
    const soft = wide ? .13 : .1, reach = u => 1 - ease(f - soft * .35, f + soft * .65, u), tail = u => (1 - ease(end, end + .05, u)) * (wide ? 1 : ease(0, .05, u));
    const quiet = 1 - dim * .62;
    if (!(W > 0 && H > 0)) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'butt'; ctx.lineJoin = 'round';

    // body of the light: the narrower, the brighter
    ctx.fillStyle = along(u => { const n = K[0] / half(u); return [IVORY, Math.min(.5, .034 * Math.pow(n, 1.35)) * reach(u) * quiet * tail(u)]; });
    ctx.beginPath(); us.forEach((u, i) => ctx[i ? 'lineTo' : 'moveTo'](...P(u, -ks[i]))); for (let i = us.length - 1; i >= 0; i--) ctx.lineTo(...P(us[i], ks[i])); ctx.fill();
    // rays, with a slow swell of brightness travelling down each one
    ctx.lineWidth = 1;
    for (const r of rays) {
      ctx.strokeStyle = along(u => { const s = .5 + .5 * Math.sin(TAU * (u * 1.5 - t * .075 * r.sp + r.ph)); return [IVORY, (.1 + .42 * s * s * s * s) * r.w * reach(u) * quiet * tail(u) * mix(1, .45, ease(U[2], end, u))]; });
      line(us.map((u, i) => P(u, ks[i] * r.v))); ctx.stroke();
    }
    // the misses
    misses.forEach((m, j) => {
      const go = clamp((p - m.leave) / (m.land - m.leave)), g = glow[6 + j], a = mix(1, .26, dim) + g * .95; if (f < (m.from ? U[m.from - 1] : 0)) return;
      m.strands.forEach((pts, s) => {
        const n = pts.length - 1, S = pts[1], E = pts[n], c0 = (m.strands.length - 1) / 2, mid = 1 - Math.abs(s - c0) / (c0 + .6), base = .46 * a * mix(.34, 1, mid), breathe = .5 + .5 * Math.sin(TAU * (t * .06 + j * .17 + s * .07));
        // run-in beside the beam
        const [ax, ay] = pts[0], q = clamp((f - (m.from ? U[m.from - 1] : -.02)) / (U[m.from] - (m.from ? U[m.from - 1] : -.02))), gi = ctx.createLinearGradient(ax, ay, mix(ax, S[0], q || .01), mix(ay, S[1], q || .01));
        gi.addColorStop(0, `rgba(${LIT},${m.from || !wide ? 0 : (base * .5).toFixed(3)})`); gi.addColorStop(1, `rgba(${LIT},${(base * ease(.88, 1, q)).toFixed(3)})`); gi.addColorStop(.7, `rgba(${LIT},${(base * mix(.35, 1, q)).toFixed(3)})`); ctx.strokeStyle = gi; ctx.lineWidth = s === c0 ? 1.4 : 1; line([pts[0], [mix(ax, S[0], q), mix(ay, S[1], q)]]); ctx.stroke();
        if (go <= 0) return;
        const k = 1 + Math.max(0, go - Math.abs(s - c0) * (wide ? .05 : .014) * (1 - go)) * (n - 1), i0 = Math.floor(k), cut = pts.slice(1, i0 + 1); if (i0 < n) cut.push([0, 1].map(c => mix(pts[i0][c], pts[i0 + 1][c], k - i0)));
        const gr = ctx.createLinearGradient(S[0], S[1], E[0], E[1]), dx = E[0] - S[0], dy = E[1] - S[1], hd = cut[cut.length - 1], ht = clamp(((hd[0] - S[0]) * dx + (hd[1] - S[1]) * dy) / (dx * dx + dy * dy));
        for (let i = 0; i <= 14; i++) {
          const x = i / 14, wave = Math.pow(.5 + .5 * Math.sin(TAU * (x * .9 - t * .085 + j * .31 + s * .05)), 6);
          const head = go < 1 ? Math.exp(-Math.pow((x - ht) / .12, 2)) : 0;
          gr.addColorStop(x, `rgba(${LIT},${clamp(base * mix(1, .8, x) + ease(0, .2, x) * (wave * .4 + head * .5 + breathe * .05) * a * mix(.34, 1, mid)).toFixed(3)})`);
        }
        ctx.strokeStyle = gr; ctx.lineWidth = (s === c0 ? 1.4 : 1) + ease(0, .5, g) * (s === c0 ? 1 : .3); line(cut); ctx.stroke();
      });
    });
    // six lenses
    U.forEach((u, i) => {
      const on = ease(u - .03, u + .035, f), g = glow[i], a = mix(1, .34, dim) + g * .9, k = K[i] * 1.07, px = k * (wide ? H : W), th = clamp(px * .4, 9, 66) / (wide ? W : H);
      const A = P(u, -k), B = P(u, k), C = P(u + th, 0), D = P(u - th, 0), l = P(u - th / 2, 0), r = P(u + th / 2, 0), gr = ctx.createLinearGradient(l[0], l[1], r[0], r[1]);
      const edge = (.05 + on * .34 + g * .25) * a; gr.addColorStop(0, `rgba(${LIT},${clamp(edge).toFixed(3)})`); gr.addColorStop(.42, `rgba(${IVORY},${((.012 + on * .05 + g * .16) * a).toFixed(3)})`); gr.addColorStop(1, `rgba(${LIT},${clamp(edge * .62).toFixed(3)})`);
      ctx.beginPath(); ctx.moveTo(...A); ctx.quadraticCurveTo(...C, ...B); ctx.quadraticCurveTo(...D, ...A); ctx.closePath(); ctx.fillStyle = gr; ctx.fill();
      ctx.strokeStyle = `rgba(${LIT},${clamp((.2 + on * .66) * a).toFixed(3)})`; ctx.lineWidth = 1.1 + g * .7; ctx.stroke();
    });
    // the blade: three thin sheets, the brightest inside
    const from = U[5] - .004, tip = mix(from, 1, ease(from, 1.12, f)); if (tip > from + .002) {
      const lum = mix(.7, 1, full) * mix(1, .4, dim), span = tip - from;
      const sheet = (e, al) => { ctx.fillStyle = `rgba(${LIT},${(al * lum).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(...P(from, 0)); ctx.bezierCurveTo(...P(from + span * .12, -e), ...P(from + span * .3, -e * 1.2), ...P(tip, 0)); ctx.bezierCurveTo(...P(from + span * .3, e * 1.2), ...P(from + span * .12, e), ...P(from, 0)); ctx.fill(); };
      for (let i = 0; i < 6; i++) sheet(thin * mix(3.2, 1.6, i / 5), .055); ctx.globalCompositeOperation = 'source-over'; sheet(thin * 1.35, 1);
    }
  };

  const still = () => { glow.forEach((_, i) => glow[i] = +(i === at)); dim = +(at >= 0); render(2.4); };
  measure(); root.classList.add('live'); measure();
  const refit = () => { measure(); label(); reduced ? still() : render(clock); };
  let clock = 2.4, last = 0, raf = 0, seen = false;
  new ResizeObserver(refit).observe(draw); document.fonts?.ready.then(refit);
  if (reduced) { p = 1; root.classList.add('now'); label(); still(); return; }

  const tick = now => {
    raf = seen ? requestAnimationFrame(tick) : 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; clock += dt;
    const to = target(); p = keyed ? 1 : Math.abs(to - p) < .0004 ? to : mix(p, to, 1 - Math.exp(-dt * 9));
    const k = 1 - Math.exp(-dt * 11); glow.forEach((g, i) => glow[i] = mix(g, +(i === at), k)); dim = mix(dim, +(at >= 0), k);
    label(); render(clock);
  };
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { p = target(); last = 0; if (!raf) raf = requestAnimationFrame(tick); } }).observe(draw);
}
