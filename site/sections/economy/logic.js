// The rules behind the fan. Pure functions, no DOM, no clock, no randomness.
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
  { id: 'report', title: 'Forecast', amount: 100, kind: 'agents', missing: 'The forecast never arrived, so the payment was returned.' },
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

export const clampLimit = n => Math.min(LIMIT.max, Math.max(LIMIT.min, Math.round(n / LIMIT.step) * LIMIT.step));

// How far an amount reaches, as a share of the longest reach, and back again.
// Compressed, so $50 is still visible and $1,000 still fits.
const BEND = .45;
export const reach = n => (Math.max(0, n) / LIMIT.max) ** BEND;
export const amountAt = share => LIMIT.max * Math.max(0, share) ** (1 / BEND);

// One round of requests. Whatever the visitor just changed is tested first.
export function round(rule, first = '') {
  const ids = ['compute', 'report', 'pallets', ...(rule.new ? ['stranger'] : []), 'slot', 'stock'];
  return (ids.includes(first) ? [first, ...ids.filter(id => id !== first)] : ids).map(id => REQUESTS.find(r => r.id === id));
}

// The verdict in one to four words
export const short = (result, request, rule) => result.verdict === 'settled' ? 'Settled' : result.stage === 'identity' ? 'Not known'
  : result.verdict === 'returned' ? 'Never arrived. Returned.' : rule[request.kind] ? 'Over your limit' : 'Not allowed';

// Read out after a visitor changes the rule
export const summary = rule => sentence(rule) + ' ' + ['compute', 'slot', 'pallets', 'stock'].map(id => REQUESTS.find(r => r.id === id))
  .map(q => `${q.title} ${money(q.amount)}: ${short(evaluate(q, rule), q, rule).toLowerCase()}.`).join(' ');
