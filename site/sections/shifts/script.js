// The four lights set off at different times and reach the point together. Runs once, then rests in the finished state.
const LEAD = [0, .45, .2, .65], ARRIVE = 2;
export default function init(root, { gsap, reduced }) {
  if (reduced || !gsap || !('IntersectionObserver' in window)) return;
  const word = root.querySelector('.now strong'), svgs = [...root.querySelectorAll('.wide, .tall')]; // CSS shows one of the two
  const lights = svgs.map(svg => {
    const [grow, svgOrigin] = svg.classList.contains('tall') ? ['scaleY', '88 86'] : ['scaleX', '1010 277.5'], tl = gsap.timeline({ paused: true, onComplete: () => rest() });
    const sheets = svg.querySelectorAll('.sheets path');
    svg.querySelectorAll('.edges path').forEach((edge, i) => {
      const t = { duration: ARRIVE - LEAD[i], ease: 'power2.in' };
      tl.fromTo(edge, { strokeDasharray: '1 1', strokeDashoffset: 1 }, { strokeDashoffset: 0, autoRound: false, ...t }, LEAD[i])
        .fromTo(sheets[i], { opacity: .4 }, { opacity: 1, ...t }, LEAD[i]);
    });
    return tl.fromTo(svg.querySelector('.beam'), { [grow]: 0, svgOrigin }, { [grow]: 1, svgOrigin, duration: .6, ease: 'expo.out' }, ARRIVE);
  });
  gsap.set(word, { opacity: .16 });
  const moved = [word, ...root.querySelectorAll('.edges path, .sheets path, .beam')];
  const rest = () => { lights.forEach(t => t.kill()); gsap.killTweensOf(word); gsap.set(moved, { clearProps: 'all' }); };
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      const box = e.boundingClientRect, passed = box.height > 0 && box.bottom < 0;
      if (!e.isIntersecting && !passed) continue;
      io.disconnect();
      if (passed) return rest();
      lights[svgs.indexOf(e.target)].play();
      gsap.to(word, { opacity: 1, duration: .6, ease: 'power2.out', delay: ARRIVE });
      return;
    }
  }, { threshold: .45 });
  svgs.forEach(s => io.observe(s));
}
