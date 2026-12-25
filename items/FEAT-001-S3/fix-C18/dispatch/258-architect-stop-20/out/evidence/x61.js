const { FORMS, F, pay, ret, own, next0, O, N, built, rule } = require('./rows.js'); const { load, orders, run } = require('./harness.js'); const x = load('x61'); const f = F(100);
for (const [zn, z] of [['next $0.00', next0(N + '05')], ['own $0.00', own(0, O + '20')], ['none', null]]) for (const [nm, E, form] of [['pre', load('f91')], ['built', built], ['built + link ends', x], ['W', rule, 'W'], ['S', rule, 'S']]) {
  if (form) Object.assign(rule.form, FORMS[form]); const m = {};
  // the entry is there from the start: the host read of every decision shows it
  for (const o of orders([pay('a', 100, O + '10'), ...(z ? [z] : []), ret('a', 100, N + '10')])) {
    const r = run(E, f, [{ t: 'entry', id: 'h', cents: 10000, on: O + '10' }, ...o]); const gone = { ...r.st, host: r.st.host.map((b) => ({ ...b, occurrences: b.occurrences.map((y) => ({ ...y, payments: [] })) })) };
    const k = `$${r.owes / 100} then $${E.combined('b@' + f.dues[0], gone).remainingCents / 100}`; m[k] = (m[k] ?? 0) + 1;
  }
  console.log('X61', zn, '|', nm, JSON.stringify(m), '| true $100 then $100');
}
