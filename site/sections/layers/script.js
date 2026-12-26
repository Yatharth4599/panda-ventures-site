// Scroll position -> pose. Four stops (apart, then each layer), with dwell so each one settles while it is read.
const STOPS = ['apart', 'intelligence', 'execution', 'coordination'];
const dwell = x => { const c = Math.min(1, Math.max(0, (x - .22) / .56)); return c * c * (3 - 2 * c); };
export default function init(root, { stage, reduced }) {
  if (!stage || reduced) return;
  const html = document.documentElement, pinned = () => html.classList.contains('pinned');
  const steps = [...root.querySelectorAll('.step')], tags = root.querySelector('.tags'), btns = [...root.querySelectorAll('.rail button')];
  const A = { intelligence: ['canopy', .3, 0], execution: ['blade', .3, 0], coordination: ['sheet', .4, .3] };
  for (const el of root.querySelectorAll('[data-tag]')) { const [surface, t, u] = A[el.dataset.tag]; stage.label(el, { part: el.dataset.tag, surface, t, u }); }
  let cur = -1;
  const read = () => {
    if (!pinned()) { if (cur !== -1) { cur = -1; steps.forEach(s => { s.inert = false; s.classList.remove('on'); }); } return; }
    const b = root.getBoundingClientRect(), span = b.height - innerHeight; if (b.top > innerHeight || b.bottom < 0) return;
    const p = Math.min(1, Math.max(0, -b.top / span)) * 3, i = Math.min(2, Math.floor(p)), k = dwell(p - i), on = Math.min(3, i + (k > .5 ? 1 : 0));
    stage.blend(STOPS[i], STOPS[i + 1], k);
    if (on !== cur) { cur = on; steps.forEach((s, n) => { s.classList.toggle('on', n === on); s.inert = n !== on; }); tags.classList.toggle('on', on === 0); btns.forEach((x, n) => { x.classList.toggle('on', n + 1 === on); if (n + 1 === on) x.setAttribute('aria-current', 'step'); else x.removeAttribute('aria-current'); }); }
  };
  btns.forEach(x => x.addEventListener('click', () => { const y = root.getBoundingClientRect().top + scrollY, span = root.offsetHeight - innerHeight; scrollTo({ top: y + span * x.dataset.go / 3, behavior: 'smooth' }); }));
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read();
}
