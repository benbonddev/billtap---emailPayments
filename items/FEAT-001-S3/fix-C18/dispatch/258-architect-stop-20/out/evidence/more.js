// Small checks: X56 (d) with a payment before the statement; the limits as each form has them.
const { FORMS, F, pay, ret, own, next0, notice, S, O, N, built, rule, pre } = require('./rows.js'); const { orders, run } = require('./harness.js');
const tally = (E, cfg, ev) => { const m = {}; for (const o of orders(ev)) { const v = run(E, cfg, o).owes / 100; m[v] = (m[v] ?? 0) + 1; } return Object.entries(m).map(([k, v]) => `$${k}x${v}`).join(' '); };
const all = (name, cfg, truth, ev) => { const out = [`true $${truth}`, `pre ${tally(pre, cfg, ev)}`, `built ${tally(built, cfg, ev)}`]; for (const f of ['W', 'S']) { Object.assign(rule.form, FORMS[f]); out.push(`${f} ${tally(rule, cfg, ev)}`); } console.log(name, '|', out.join(' | ')); };
const f = F(100);
all('X56 (d) undated own $0 beside own $100, $100 paid the day before it', f, 0, [pay('a', 100, O + '01'), own(100, O + '02'), own(0, O + '20', { undated: true })]);
all('limit: $80 paid Oct 1, own $80 of Oct 5 (corrected, crossed)', f, 0, [own(100, S + '28'), pay('a', 80, O + '01'), own(80, O + '05')]);
all('  the same emails, posted, and a $60 charge', f, 80, [own(100, S + '28'), pay('a', 80, O + '01'), own(80, O + '05')]);
all('limit: $110 stated, returned', f, 110, [own(100, S + '28'), pay('a', 100, O + '04'), own(110, O + '05'), ret('a', 100, O + '09')]);
all('limit of both: BillTap 50, only the $50 left was read', F(50), 50, [pay('a', 50, O + '01'), own(50, O + '03'), pay('b', 50, O + '08'), next0(N + '05'), ret('b', 50, N + '08')]);
all('limit of both: notice crossed a payment', f, 0, [own(100, O + '07'), pay('a', 60, O + '27'), pay('b', 100, N + '03'), notice(40, N + '04'), pay('c', 40, N + '11'), ret('c', 40, N + '22')]);
all('gate 251: later statement beside an answered notice', f, 0, [own(100, S + '25'), pay('a', 40, O + '01'), own(60, O + '12'), notice(40, O + '31'), pay('b', 40, N + '04')]);
all('N1 without a statement showing more', F(50), 50, [pay('a', 50, O + '04'), own(50, O + '03'), pay('b', 50, O + '08'), next0(N + '05'), ret('b', 50, N + '08')]);
all('N1, the $50 marked Oct 8 (five days)', F(50), 50, [own(100, S + '28'), pay('a', 50, O + '08'), own(50, O + '03'), pay('b', 50, O + '12'), next0(N + '05'), ret('b', 50, N + '08')]);
