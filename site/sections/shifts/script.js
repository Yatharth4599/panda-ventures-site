// The four lights set off at different times and reach the point together. The scroll carries them, both ways.
const LEAD = [0, .22, .1, .32];
export default function init(root, { gsap, ScrollTrigger, reduced }) {
  if (reduced || !gsap || !ScrollTrigger) return;
  const flow = root.querySelector('.flow'), word = root.querySelector('.now strong'), heads = root.querySelectorAll('.rows h3');
  for (const svg of root.querySelectorAll('.wide, .tall')) { // CSS shows one of the two
    const tall = svg.classList.contains('tall'), [grow, svgOrigin] = tall ? ['scaleY', '88 86'] : ['scaleX', '1010 277.5'], sheets = svg.querySelectorAll('.sheets path');
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: tall ? svg : flow, start: tall ? 'top 95%' : 'top 82%', end: tall ? 'top 35%' : 'center 48%', scrub: .5 } });
    svg.querySelectorAll('.edges path').forEach((edge, i) => tl.fromTo(edge, { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, duration: 1 - LEAD[i] }, LEAD[i]).fromTo(sheets[i], { opacity: .25 }, { opacity: 1, duration: 1 - LEAD[i] }, LEAD[i]));
    tl.fromTo(svg.querySelector('.beam'), { [grow]: 0, svgOrigin }, { [grow]: 1, svgOrigin, duration: .25, ease: 'power2.out' }, 1);
  }
  const wide = matchMedia('(min-width:1180px)').matches;
  gsap.fromTo(word, { opacity: .14 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: wide ? flow : word, start: wide ? 'center 60%' : 'top 85%', end: wide ? 'center 48%' : 'top 60%', scrub: .4 } });
  if (wide) heads.forEach((h, i) => gsap.fromTo(h, { opacity: .3, x: -24 }, { opacity: 1, x: 0, ease: 'none', scrollTrigger: { trigger: flow, start: `top ${80 - LEAD[i] * 60}%`, end: `top ${52 - LEAD[i] * 60}%`, scrub: .4 } }));
}
