// Break the sentence at any clause: it goes hollow and the light stops there.
const FIRST = 3; // the clause that breaks by itself once the sentence has lit up: hardware earns its cost
export default function init(root, { reduced }) {
  const items = [...root.querySelectorAll('.sentence li')], buttons = items.map(li => li.querySelector('.clause'));
  let touched = false, held = -1, over = -1, focused = -1;
  root.classList.add('on');

  const paint = () => {
    const at = over >= 0 ? over : focused >= 0 ? focused : held;
    items.forEach((li, i) => {
      li.classList.toggle('cut', i === at); li.classList.toggle('dark', at >= 0 && i > at);
      li.style.setProperty('--d', Math.max(0, i - (at < 0 ? 0 : at)));
      buttons[i].setAttribute('aria-pressed', i === held);
    });
  };
  buttons.forEach((b, i) => {
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { over = i; paint(); } });
    b.addEventListener('pointerleave', () => { over = -1; paint(); });
    b.addEventListener('focus', () => { focused = b.matches(':focus-visible') ? i : -1; paint(); });
    b.addEventListener('blur', () => { focused = -1; paint(); });
    b.addEventListener('click', () => { touched = true; held = held === i ? -1 : i; if (held < 0) over = focused = -1; paint(); });
  });
  root.addEventListener('keydown', e => { if (e.key === 'Escape') { held = over = focused = -1; paint(); } });

  // once: the light runs through the whole sentence, clause by clause
  if (reduced || !('IntersectionObserver' in window)) { held = FIRST; paint(); return; }
  root.classList.add('wait');
  new IntersectionObserver((es, io) => { if (!es[0].isIntersecting) return; io.disconnect();
    root.classList.add('enter'); root.classList.remove('wait'); setTimeout(() => { root.classList.remove('enter'); if (!touched && held < 0) { held = FIRST; paint(); } }, 1900);
  }, { threshold: .25 }).observe(root.querySelector('.sentence'));
}
