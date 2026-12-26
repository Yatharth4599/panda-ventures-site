// node --test site/sections/economy/logic.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, phrase, sentence, clampLimit, reach, amountAt, round, short, summary, LIMIT, money, REQUESTS, DEFAULT_RULE, STAGES, KINDS } from './logic.js';

const req = id => REQUESTS.find(r => r.id === id);
const rule = o => ({ ...DEFAULT_RULE, ...o });

test('a payment inside the rule settles', () => {
  const r = evaluate(req('compute'), DEFAULT_RULE);
  assert.equal(r.verdict, 'settled'); assert.equal(r.stage, 'settlement');
});
test('over the limit is refused at permission, with the exact difference', () => {
  const r = evaluate(req('stock'), DEFAULT_RULE);
  assert.equal(r.stage, 'permission'); assert.equal(r.verdict, 'refused');
  assert.equal(r.text, 'Known. Not allowed. $500 over your limit. Nothing was paid.');
});
test('the limit itself is allowed, one step less is not', () => {
  assert.equal(evaluate(req('stock'), rule({ limit: 900 })).verdict, 'settled');
  assert.equal(evaluate(req('stock'), rule({ limit: 850 })).verdict, 'refused');
});
test('a kind the rule leaves out is refused whatever the amount', () => {
  assert.equal(evaluate(req('pallets'), rule({ limit: 1000 })).stage, 'permission');
  assert.equal(evaluate(req('pallets'), rule({ new: true })).verdict, 'settled');
  assert.match(evaluate(req('slot'), rule({ agents: false })).reason, /other agents/);
});
test('permission cannot stand in for identity', () => {
  assert.equal(evaluate(req('stranger'), rule({ new: true, limit: 1000 })).stage, 'identity');
});
test('no proof, no settlement', () => {
  const r = evaluate(req('report'), DEFAULT_RULE);
  assert.equal(r.stage, 'verification'); assert.equal(r.verdict, 'returned');
});
test('a payment refused before the payment stage always says nothing was paid', () => {
  for (const q of REQUESTS) for (const limit of [50, 400, 1000]) for (let m = 0; m < 8; m++) {
    const r = evaluate(q, { limit, named: !!(m & 1), agents: !!(m & 2), new: !!(m & 4) });
    assert.ok(STAGES.includes(r.stage));
    assert.equal(/Nothing was paid/.test(r.text), STAGES.indexOf(r.stage) < 2);
  }
});
test('same input, same output, and inputs are not changed', () => {
  const q = Object.freeze({ ...req('stock') }), u = Object.freeze({ ...DEFAULT_RULE });
  assert.deepEqual(evaluate(q, u), evaluate(q, u));
});
test('the sentence reads correctly', () => {
  assert.equal(sentence(DEFAULT_RULE), 'Your agent may pay named suppliers and other agents, but not new sellers, up to $400 at a time.');
  assert.equal(sentence({ limit: 1000, named: false, agents: false, new: false }), 'Your agent may not pay named suppliers, other agents or new sellers, not even $1,000 at a time.');
  for (let m = 0; m < 8; m++) assert.equal(phrase(Object.fromEntries(KINDS.map((k, i) => [k, !!(m & (1 << i))]))).length, 4);
});
test('reach grows with the amount and can be read back', () => {
  assert.equal(reach(LIMIT.max), 1); assert.equal(reach(0), 0);
  for (let n = 50; n <= 1000; n += 50) { assert.ok(reach(n) > reach(n - 50)); assert.equal(clampLimit(amountAt(reach(n))), n); }
});
test('a round shows every kind of outcome, and starts with what changed', () => {
  const ids = (r, f) => round(r, f).map(q => q.id);
  assert.deepEqual(ids(DEFAULT_RULE), ['compute', 'report', 'pallets', 'slot', 'stock']);
  assert.deepEqual(ids(DEFAULT_RULE, 'stock'), ['stock', 'compute', 'report', 'pallets', 'slot']);
  assert.ok(ids(rule({ new: true })).includes('stranger'));
  assert.deepEqual([...new Set(round(DEFAULT_RULE).map(q => evaluate(q, DEFAULT_RULE).verdict))].sort(), ['refused', 'returned', 'settled']);
});
test('the short verdict is one to four words and names the real reason', () => {
  const say = (id, r) => short(evaluate(req(id), r), req(id), r);
  assert.equal(say('stock', DEFAULT_RULE), 'Over your limit'); assert.equal(say('pallets', DEFAULT_RULE), 'Not allowed');
  assert.equal(say('stock', rule({ named: false })), 'Not allowed'); assert.equal(say('stranger', rule({ new: true })), 'Not known');
  for (const q of REQUESTS) for (const limit of [50, 400, 1000]) for (let m = 0; m < 8; m++) {
    const r = { limit, named: !!(m & 1), agents: !!(m & 2), new: !!(m & 4) }, n = short(evaluate(q, r), q, r).split(' ').length;
    assert.ok(n >= 1 && n <= 4);
  }
  assert.match(summary(DEFAULT_RULE), /at a time\. Compute \$180: settled\. .*Stock \$900: over your limit\.$/);
});
test('limits are clamped and stepped', () => {
  assert.equal(clampLimit(-5), 50); assert.equal(clampLimit(5000), 1000); assert.equal(clampLimit(412), 400);
  assert.equal(money(1000), '$1,000');
});
