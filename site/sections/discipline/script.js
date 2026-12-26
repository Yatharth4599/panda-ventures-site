// The slices come away from the sheet once, together, so no slice is ever left lying across its neighbour.
export default function init(root, { reduced }) {
  if (reduced || !('IntersectionObserver' in window)) return;
  const cuts = [...root.querySelectorAll('.cuts li')];
  cuts.forEach(li => li.classList.add('held'));
  new IntersectionObserver((entries, io) => {
    if (!entries.some(e => e.isIntersecting || e.boundingClientRect.top < 0)) return;
    io.disconnect();
    cuts.forEach((li, n) => {
      li.style.transitionDelay = `${n * 70}ms`;
      li.classList.add('fall'); li.classList.remove('held');
      li.addEventListener('transitionend', () => { li.classList.remove('fall'); li.style.transitionDelay = ''; }, { once: true });
    });
  }, { rootMargin: '0px 0px -14% 0px' }).observe(cuts[0]);
}
