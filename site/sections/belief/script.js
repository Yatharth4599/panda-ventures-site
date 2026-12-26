// The scroll draws the blade across and it lights the sentence as it passes; scrolling back takes the light away.
export default function init(root, { gsap, ScrollTrigger, reduced }) {
  if (reduced || !gsap || !ScrollTrigger) return;
  const h2 = root.querySelector('h2'), blade = root.querySelector('.blade'), say = h2.querySelector('.say'), rows = root.querySelectorAll('.waves li');
  const mask = document.createElement('span'), lit = say.cloneNode(true);
  mask.className = 'mask'; mask.setAttribute('aria-hidden', 'true'); mask.append(lit); h2.append(mask); say.classList.add('unlit');
  // the mask slides in while its contents slide the other way, so the letters stay put and only the edge travels
  gsap.timeline({ defaults: { ease: 'none', duration: 1 }, scrollTrigger: { trigger: blade, start: 'top 92%', end: 'top 42%', scrub: .4 } })
    .fromTo(blade, { scaleX: 0 }, { scaleX: 1 }, 0).fromTo(mask, { xPercent: -100 }, { xPercent: 0 }, .05).fromTo(lit, { xPercent: 100 }, { xPercent: 0 }, .05)
    .to(rows, { opacity: .38, duration: .5 }, .55);
}
