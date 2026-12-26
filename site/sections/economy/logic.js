// The rules behind the gate. Pure functions, no DOM, no clock, no randomness.
// All requests and amounts are invented for the illustration.
export const STAGES = ['identity', 'permission', 'payment', 'verification', 'settlement'];
export const KINDS = ['named', 'agents', 'new'];
export const LIMIT = { min: 50, max: 1000, step: 50 };
export const DEFAULT_RULE = { limit: 400, named: true, agents: true, new: false };

export const REQUESTS = [
  { id: 'compute', title: 'Compute', amount: 180, kind: 'named' },
  { id: 'stock', title: 'Stock', amount: 900, kind: 'named' },
  { id: 'slot', title: 'Delivery slot', amount: 240, kind: 'agents', checking: 'Checking the slot was booked.', wait: 'Checking the booking' },
  { id: 'stranger', title: 'Cheap cartons', amount: 120, kind: 'new', unproven: 'The seller could not prove who it was.' },
  { id: 'report', title: 'Weather report', amount: 100, kind: 'agents', missing: 'The report never arrived, so the payment was returned.' },
  { id: 'data', title: 'Sales data', amount: 60, kind: 'named' },
  { id: 'pallets', title: 'Pallets', amount: 320, kind: 'new' },
];

export const money = n => '$' + String(n).replace(/\B(?=(\d{3})+$)/g, ',');
const WHO = { named: 'named suppliers', agents: 'other agents', new: 'new sellers' };

// (request, rule) -> how far the payment gets, the verdict and the reason in plain words
export function evaluate(request, rule) {
  const out = (stage, verdict, words, reason = '') => ({ stage, verdict, reason, text: [words, reason].filter(Boolean).join(' ') });
  if (request.unproven) return out('identity', 'refused', 'Not known.', `${request.unproven} Nothing was paid.`);
  if (!rule[request.kind]) return out('permission', 'refused', 'Known. Not allowed.', `Your rule leaves out ${WHO[request.kind]}. Nothing was paid.`);
  if (request.amount > rule.limit) return out('permission', 'refused', 'Known. Not allowed.', `${money(request.amount - rule.limit)} over your limit. Nothing was paid.`);
  if (request.missing) return out('verification', 'returned', 'Known. Allowed. Paid. Not proved.', request.missing);
  return out('settlement', 'settled', 'Known. Allowed. Paid. Proved. Settled.');
}

// The words between the controls, so the sentence stays grammatical for all eight combinations
const MAY = 'Your agent may pay ', NOT = 'Your agent may not pay ', UP = ', up to ';
const PHRASES = {
  111: [MAY, ', ', ' and ', UP],
  110: [MAY, ' and ', ', but not ', UP],
  101: [MAY, ', but not ', ', and may pay ', UP],
  100: [MAY, ', but not ', ' or ', UP],
  '011': [NOT, ', but may pay ', ' and ', UP],
  '010': [NOT, ', but may pay ', ' and not ', UP],
  '001': [NOT, ' or ', ', but may pay ', UP],
  '000': [NOT, ', ', ' or ', ', not even '],
};
export const phrase = rule => PHRASES[KINDS.map(k => (rule[k] ? 1 : 0)).join('')];
export const sentence = rule => { const p = phrase(rule); return KINDS.map((k, i) => p[i] + WHO[k]).join('') + p[3] + money(rule.limit) + ' at a time.'; };

// Where along a payment's length (0 to 1) it touches a gap narrower than itself.
// The payment is a parabolic lens: half-thickness at t is 4h * t * (1 - t).
export const contact = (thickness, gap) => (gap >= thickness ? 1 : (1 + Math.sqrt(1 - Math.max(0, gap) / thickness)) / 2);

export const clampLimit = n => Math.min(LIMIT.max, Math.max(LIMIT.min, Math.round(n / LIMIT.step) * LIMIT.step));
