export default function init(root, { reduced }) {
  const all = [...root.querySelectorAll('[data-r],[data-l]')];
  const ecos = [...root.querySelectorAll('.eco')], buttons = [...root.querySelectorAll('button')];
  const pickOf = b => { const e = b.closest('.eco'); return e ? { r: e.dataset.r } : { l: b.closest('.layer').dataset.l }; };
  const linked = Object.fromEntries(ecos.map(e => [e.dataset.r, e.dataset.links.split(' ')]));

  // what is lit for a chosen ecosystem or layer
  const isHot = (el, p) => {
    if (el.matches('.eco')) return p.r ? el.dataset.r === p.r : linked[el.dataset.r].includes(p.l);
    if (el.matches('.layer')) return p.l ? el.dataset.l === p.l : linked[p.r].includes(el.dataset.l);
    if (el.matches('span')) { const r = el.closest('.eco').dataset.r; return p.r ? r === p.r : el.dataset.l === p.l; }
    return p.r ? el.dataset.r === p.r : el.dataset.l === p.l;
  };
  let hover = null, focus = null, kept = null;
  const paint = () => {
    const b = hover || focus || kept, p = b && pickOf(b);
    root.classList.toggle('active', !!p);
    all.forEach(el => el.classList.toggle('hot', !!p && isHot(el, p)));
  };
  const keep = b => { kept = b; buttons.forEach(x => x.setAttribute('aria-pressed', x === b)); };
  buttons.forEach(b => {
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = b; paint(); } });
    b.addEventListener('pointerleave', () => { hover = null; paint(); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) { focus = b; paint(); } });
    b.addEventListener('blur', () => { focus = null; paint(); });
    b.addEventListener('click', () => { keep(kept === b ? null : b); paint(); });
  });
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && (kept || focus)) { keep(null); focus = null; paint(); } });

  // threads draw in once, then stay still
  if (reduced || !('IntersectionObserver' in window)) return;
  const hosts = [];
  const reveal = h => {
    off.unobserve(h);
    const s = h.querySelector(':scope > .shade');
    if (s) { s.addEventListener('transitionend', () => s.remove()); s.classList.add('off'); }
  };
  const off = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting && e.boundingClientRect.top >= 0) return;
    // a fast scroll can jump past rows, so everything above comes with it
    const i = hosts.indexOf(e.target); (i < 0 ? [e.target] : hosts.splice(0, i + 1)).forEach(reveal);
  }), { rootMargin: '0px 0px -22% 0px' });
  const shade = (host, after) => { const s = document.createElement('i'); s.className = 'shade'; s.setAttribute('aria-hidden', 'true'); after.after(s); off.observe(host); };
  root.querySelectorAll('.list .slice').forEach(s => { hosts.push(s.parentElement); shade(s.parentElement, s); });
  shade(root.querySelector('.out'), root.querySelector('.threads'));
}
