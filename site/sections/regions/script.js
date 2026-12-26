// Scroll walks through seven places. The mark takes each flag, and the layer that place feeds stays brightest.
const LIT = { intelligence: { gi: 1.15, ge: .75, gc: .5 }, execution: { gi: .8, ge: 1.2, gc: .6 }, coordination: { gi: .5, ge: .75, gc: 1.25 } };
export default function init(root, { stage, reduced }) {
  if (!stage || reduced) return;
  const html = document.documentElement, pin = root.querySelector('.pin'), places = [...root.querySelectorAll('.place')], btns = [...root.querySelectorAll('.rail button')], n = places.length;
  const codes = places.map(p => p.dataset.flags.split(' ')); let cur = -1, pair = -1;
  const read = () => {
    if (!html.classList.contains('pinned')) { if (cur !== -1) { cur = -1; places.forEach(p => { p.inert = false; }); } return; }
    const b = root.getBoundingClientRect(); if (b.top > innerHeight * 2 || b.bottom < 0) return;
    if (pair === -1) { stage.preload([...new Set(codes.flat())]); pair = 0; }
    const x = Math.min(.9999, Math.max(0, -b.top / (b.height - innerHeight))) * n, i = Math.floor(x);
    if (i !== cur) { cur = i; places.forEach((p, k) => { p.classList.toggle('on', k === i); p.inert = k !== i; }); btns.forEach((q, k) => { q.classList.toggle('on', k === i); if (k === i) q.setAttribute('aria-current', 'step'); else q.removeAttribute('aria-current'); }); }
    if (stage.canvas.parentElement !== pin) return;
    // a place with several flags shows them two at a time as the scroll moves through it
    const c = codes[i], steps = Math.ceil(c.length / 2), j = Math.min(steps - 1, Math.floor((x - i) * steps)) * 2; const l = places[i].dataset.layer;
    // one country dyes one surface: the lower sheet if it feeds coordination, the canopy otherwise
    if (c.length > 1) stage.flag(c[j], c[j + 1] || c[0]); else stage.flag(l === 'coordination' ? '' : c[0], l === 'coordination' ? c[0] : ''); stage.go('map', { ...LIT[l], ry: -.3 + x / n * .5 });
  };
  btns.forEach((q, k) => q.addEventListener('click', () => { const y = root.getBoundingClientRect().top + scrollY; scrollTo({ top: y + (root.offsetHeight - innerHeight) * (k + .5) / n, behavior: 'smooth' }); }));
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read();
}
