// Scroll = distance. The headline lets go first, the mark grows past the edges of the screen, then one line appears in its opening.
const clamp = x => Math.min(1, Math.max(0, x)), ease = x => x * x * (3 - 2 * x);
export default function init(root, { stage, reduced }) {
  if (!stage || reduced) return;
  const html = document.documentElement, copy = root.querySelector('.copy'), line = root.querySelector('.inside'), pin = root.querySelector('.pin');
  const show = (el, o, y) => { el.style.opacity = o; el.style.transform = `translateY(${y}px)`; el.style.visibility = o < .02 ? 'hidden' : 'visible'; };
  let was = null;
  const read = () => {
    if (!html.classList.contains('pinned')) { if (was) { copy.style = ''; line.style = ''; was = null; } return; }
    const b = root.getBoundingClientRect(); if (b.bottom < 0) return;
    const p = clamp(-b.top / (b.height - innerHeight)); was = true;
    show(copy, 1 - ease(clamp(p / .3)), -60 * p); const q = ease(clamp((p - .56) / .24)); show(line, q, (1 - q) * 28);
    if (stage.canvas.parentElement !== pin) return;
    const tall = innerWidth <= 760 || innerWidth < innerHeight;
    const inside = stage.frame(tall ? { at: [-.55, 1.6], on: [0, .3], size: 1.04, rx: .05, ry: -.1 } : { at: [0, 0], on: [.36, -.02], size: 1.86, rx: .06, ry: -.12 });
    stage.go(stage.mix(stage.frame({ at: [0, 0], on: stage.slot(), size: stage.size() }), inside, ease(clamp(p / .82))));
  };
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read();
}
