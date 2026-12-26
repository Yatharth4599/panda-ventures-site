// One moment: the blade crosses once and lights the sentence as it passes. Then nothing moves.
export default function init(root, { gsap, reduced }) {
  if (reduced || !gsap || !('IntersectionObserver' in window)) return;
  const h2 = root.querySelector('h2'), blade = root.querySelector('.blade'), say = h2.querySelector('.say');
  const mask = document.createElement('span'), lit = say.cloneNode(true);
  mask.className = 'mask'; mask.setAttribute('aria-hidden', 'true'); mask.append(lit); h2.append(mask);
  say.classList.add('unlit');
  // the mask slides in while its contents slide the other way, so the letters stay put and only the edge travels
  gsap.set(blade, { scaleX: 0 }); gsap.set(mask, { xPercent: -100 }); gsap.set(lit, { xPercent: 100 });
  const done = () => { say.classList.remove('unlit'); mask.remove(); gsap.set(blade, { clearProps: 'transform' }); };
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
    io.disconnect();
    if (!e.isIntersecting) return done(); // already scrolled past
    gsap.timeline({ defaults: { duration: 1.5, ease: 'power2.inOut' }, onComplete: done })
      .to(blade, { scaleX: 1 }, 0).to(mask, { xPercent: 0 }, .06).to(lit, { xPercent: 0 }, .06);
  }, { threshold: .6 });
  io.observe(h2);
}
