// The shape of the fan. Pure geometry in pixels, angles in degrees measured up from the ground line.
export function frame(w, h, tall) {
  return tall ? { w, h, tall, R: Math.min(w, h - 32), ox: 0, oy: h - 32, from: 1, span: 26.6, gap: 1.6, bow: 6 }
    : { w, h, tall, R: w * .64, ox: 0, oy: h - 6, from: .8, span: 16, gap: 1.1, bow: 5 };
}
const n = v => Math.round(v * 10) / 10;
export const at = (f, r, deg) => { const a = deg * Math.PI / 180; return [n(f.ox + r * Math.cos(a)), n(f.oy - r * Math.sin(a))]; };

// angle of a place inside sector i (0 its lower edge, 1 its upper edge); spread 0 is a folded fan
export const angle = (f, i, along, spread = 1) => (f.from + i * (f.span + f.gap) + f.span * along) * spread;
export const seam = (f, spread = 1) => (f.from + f.span + f.gap / 2) * spread;

export function sector(f, i, r, spread = 1) {
  if (r < 1) return '';
  const a = angle(f, i, 0, spread), b = angle(f, i, 1, spread), bow = f.bow * spread;
  return `M${at(f, 0, 0)}Q${at(f, r * .55, a + bow)} ${at(f, r, a)}A${n(r)} ${n(r)} 0 0 0 ${at(f, r, b)}Q${at(f, r * .55, b + bow)} ${at(f, 0, 0)}Z`;
}
// a lens of light from r0 to r1 along one angle, sharp at both ends
export function blade(f, deg, r0, r1) {
  const len = r1 - r0; if (len < 2) return '';
  const m = r0 + len * .64, half = (3 + len * .036) / m * 180 / Math.PI, bow = f.bow * .55 * len / r1;
  return `M${at(f, r0, deg)}Q${at(f, m, deg + bow + half)} ${at(f, r1, deg)}Q${at(f, m, deg + bow - half)} ${at(f, r0, deg)}Z`;
}
// where each request and each name sits inside its sector
export const LANES = { compute: .72, stock: .24, data: .5, slot: .34, report: .66, pallets: .34, stranger: .66 };
export const NAMES = [.5, .6, .5];
