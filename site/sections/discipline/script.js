// The page is cut from the foot up, so each strip falls into empty black and never crosses a neighbour.
// Everything is a function of the scroll position: scroll back and the page closes again.
const clamp = v => Math.min(1, Math.max(0, v)), span = (p, a, b) => clamp((p - a) / (b - a));
const settle = v => 1 - (1 - v) ** 2.2, soft = v => v * v * (3 - 2 * v);

export default function init(root, { reduced }) {
  if (reduced) return;
  const track = root.querySelector('.track'), strips = [...root.querySelectorAll('.fan li')], asks = [...root.querySelectorAll('.asks li')];
  const staged = matchMedia('(min-height:560px)');
  let now = -1, frame = 0;

  const cut = p => strips.forEach((li, i) => {
    const from = .03 + (strips.length - 1 - i) * .165, q = span(p, from, from + .27), t = soft(span(q, .36, 1));
    li.style.setProperty('--s', settle(span(q, 0, .46)).toFixed(4));
    li.style.setProperty('--t', t.toFixed(4));
    li.style.setProperty('--k', settle(t).toFixed(4));
    li.style.setProperty('--o', soft(span(q, .34, .54)).toFixed(3));
  });
  const light = () => { // the question on the reading line is lit
    const line = innerHeight * .5;
    const at = asks.map(li => { const b = li.getBoundingClientRect(); return b.top + b.height / 2; });
    const reach = at[1] - at[0], y = Math.min(at[at.length - 1], Math.max(at[0], line));
    asks.forEach((li, i) => li.style.setProperty('--lit', soft(clamp(1.12 - Math.abs(at[i] - y) / reach)).toFixed(3)));
  };
  const draw = () => {
    frame = 0;
    const b = root.getBoundingClientRect(), near = b.top < innerHeight && b.bottom > 0;
    if (near) light();
    if (!staged.matches) { if (now !== -1) { now = -1; strips.forEach(li => li.removeAttribute('style')); } return; }
    const t = track.getBoundingClientRect(), goal = clamp(-t.top / (t.height - innerHeight));
    const next = now < 0 || !near ? goal : now + (goal - now) * .16; // a little weight, no more
    if (next === now) return;
    now = Math.abs(goal - next) < .0006 ? goal : next;
    cut(now);
    if (now !== goal) ask();
  };
  const ask = () => { frame ||= requestAnimationFrame(draw); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  draw();
}
