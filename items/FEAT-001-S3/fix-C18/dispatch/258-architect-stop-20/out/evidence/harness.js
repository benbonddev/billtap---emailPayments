// Assessor 258: runs one history through a compiled engine copy, one email at a time.
// Expected figures never come from here: they are worked by hand (rows.js) or from the biller's ledger (sweep.js).
const path = require('path');
const DIST = process.env.A258_DIST || '/tmp/a258/dist';
function load(name) {
  const d = require(path.join(DIST, name, 'engine/decide.js'));
  const s = require(path.join(DIST, name, 'engine/state.js'));
  const c = require(path.join(DIST, name, 'engine/combine.js'));
  let form = null; try { form = require(path.join(DIST, name, 'engine/taken.js')).FORM; } catch (e) { /* built copies have none */ }
  return { name, decide: d.decide, apply: s.applyChanges, combined: c.combinedOf, form };
}
const at = (d, t = '15:00:00.000') => `${d}T${t}Z`;
const tpl = (cents, meaning, loc) => ({ amountCents: cents, currency: 'usd', meaning, source: 'template', templateDigest: 'dg', locatorId: loc });
const lab = (cents, meaning, loc) => ({ amountCents: cents, currency: 'usd', meaning, source: 'locator', locatorId: loc });
function start(cfg) {
  const occ = (due) => ({ key: `b@${due}`, fingerprint: `fp:${due}`, dueDate: due, owedCents: cfg.owed, remainingCents: cfg.owed, reconciled: false,
    uncertain: false, state: 'open', deferred: false, cancelling: false, payments: [], blockedBy: null, userPaymentCeilingCents: cfg.owed });
  return {
    host: [{ billId: 'b', billName: 'Acme', status: 'active', captureComplete: true, amount: { kind: cfg.kind }, lastPaid: { amountCents: 10000, paidOn: '2026-08-20' },
      recurrence: { frequency: 'monthly', cycleDays: 30 }, debt: null, occurrences: cfg.dues.map(occ) }],
    bindings: [{ bindingId: 'bnd', billId: 'b', accountId: 'a', revision: 1, current: true, status: 'active', senderDomain: 'acme.example', signingDomains: ['acme.example'],
      amountLocator: 'Amount', autoBasis: { templateId: 't', digest: 'dg' }, statementSeen: false, probation: false, autoLevel: 'auto', demotedCyclesLeft: 0, assumeAutopay: false, rangeIsWholeBill: false }],
    cycles: [], attempts: [], allocations: [], overlays: [], pending: [],
  };
}
const claimOf = (kind, amounts, date, meaning, conf) => ({ kind, amounts, effectiveDate: date, dateMeaning: meaning, identifiers: [], plainTextAgrees: true, ...(conf ? { confirmationNumber: conf } : {}) });
function toClaim(e) {
  switch (e.t) {
    case 'own': return claimOf('statement', e.none ? [] : [tpl(e.cents, 'due', 'loc-due')], e.date, e.undated ? 'due' : 'statement');
    case 'next0': return claimOf('statement', [tpl(e.cents ?? 10000, 'due', 'loc-due'), tpl(0, 'past_due', 'loc-pd')], e.date, 'statement');
    case 'notice': return claimOf('past_due', [tpl(e.cents, 'past_due', 'loc-pd')], e.date, 'statement');
    case 'ret': return claimOf('returned', [lab(e.cents, 'paid', 'loc-paid')], e.on, e.sent ? 'sent' : 'payment', e.id);
  }
}
/** Reads the emails in the order given. Returns what K owes at the end and what happened at each step. */
function run(E, cfg, events, trace) {
  let st = start(cfg); const K = `b@${cfg.dues[0]}`; const steps = []; let silent = 0;
  let prev = E.combined(K, st);
  events.forEach((e, n) => {
    let rule = '-', eff = '', cards = '';
    if (e.t === 'pay') {
      const occ = e.occ ?? K;
      st = { ...st, attempts: [...st.attempts, { id: e.id, billId: 'b', revision: 1, bindingRevision: 1, amountCents: e.cents, effectiveDate: e.on, source: e.src ?? 'reported', lifecycle: 'accepted', evidenceIds: ['o0'], confirmationNumber: e.id }],
        allocations: [...st.allocations, { id: 'al-' + e.id, billId: 'b', attemptId: e.id, occurrence: occ, amountCents: e.cents }] };
    } else if (e.t === 'undo') {
      st = { ...st, attempts: st.attempts.map((a) => a.id === e.id ? { ...a, lifecycle: 'withdrawn', withdrawnBy: 'undo' } : a), allocations: st.allocations.map((a) => a.attemptId === e.id ? { ...a, reversedAt: at('2026-12-20') } : a) };
    } else if (e.t === 'entry') {
      const K0 = K; st = { ...st, host: st.host.map((b) => ({ ...b, occurrences: b.occurrences.map((o) => o.key !== K0 ? o : { ...o, payments: [...o.payments, { paymentId: e.id, amountCents: e.cents, paidOn: e.on, intent: 'partial' }] }) })) };
    } else {
      const now = at(`2026-12-${String(1 + (n % 27)).padStart(2, '0')}`);
      const ps = E.decide({ ...st, observation: { id: 'o' + n, location: 'inbox', verdict: { class: 'verified', reasonCodes: [], verifiedSigners: [{ domain: 'acme.example', selector: 's1' }], verifiedAt: now, verifierVersion: 'v' } },
        events: [{ eventIndex: 0, interpretations: [{ binding: { bindingId: 'bnd', revision: 1 }, claims: [toClaim(e)] }] }], copyOf: null, freshness: { sequence: 7, fresh: true },
        calendar: { closuresAdded: [], closuresRemoved: [] }, homeZone: 'America/New_York', now: { device: now, anchored: { at: now, source: 'google_date', skewMs: 0 } } });
      ps.forEach((p, i) => { st = E.apply(st, p.changes, n * 10 + i); });
      rule = ps.map((p) => p.ruleId).join('+'); eff = ps.flatMap((p) => p.effects.map((x) => `${x.event}:${x.priority}`)).join(','); cards = ps.flatMap((p) => p.cards.map((c) => c.kind)).join(',');
      const nowC = E.combined(K, st);
      const firstOwn = e.t === 'own' && !events.slice(0, n).some((x) => x.t === 'own');
      if (prev.settled && nowC.remainingCents > 0 && !eff.includes(':high') && !cards && !firstOwn) silent++;
    }
    prev = E.combined(K, st);
    steps.push({ e, rule, eff, cards, owes: prev.remainingCents });
    if (trace) console.log('   ', JSON.stringify(e), '->', rule, eff, cards, 'owes', prev.remainingCents / 100, prev.basis);
  });
  return { owes: prev.remainingCents, settled: prev.settled, steps, silent, st };
}
function orders(events) {
  // every order in which a payment is read before its own return or undo
  const out = []; const used = new Array(events.length).fill(false); const cur = [];
  const go = () => {
    if (cur.length === events.length) { out.push(cur.slice()); return; }
    for (let i = 0; i < events.length; i++) {
      if (used[i]) continue; const e = events[i];
      if ((e.t === 'ret' || e.t === 'undo') && events.some((p, j) => (p.t === 'pay' || p.t === 'entry') && p.id === e.id && !used[j])) continue;
      used[i] = true; cur.push(e); go(); cur.pop(); used[i] = false;
    }
  };
  go(); return out;
}
module.exports = { load, run, orders };
