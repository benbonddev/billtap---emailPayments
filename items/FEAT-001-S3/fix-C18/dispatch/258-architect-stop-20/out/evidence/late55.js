const { FORMS, F, pay, ret, own, next0, S, O, N, built, rule, pre } = require('./rows.js'); const { orders, run } = require('./harness.js');
const tally = (E, cfg, ev) => { const m = {}; for (const o of orders(ev)) { const v = run(E, cfg, o).owes / 100; m[v] = (m[v] ?? 0) + 1; } return Object.entries(m).map(([k, v]) => `$${k}x${v}`).join(' '); };
const all = (name, cfg, truth, ev) => { const out = [`true $${truth}`, `pre ${tally(pre, cfg, ev)}`, `built ${tally(built, cfg, ev)}`]; for (const f of ['W', 'S']) { Object.assign(rule.form, FORMS[f]); out.push(`${f} ${tally(rule, cfg, ev)}`); } console.log(name, '|', out.join(' | ')); };
const f = F(100, 'varies'); const z2 = { t: 'next0', date: '2026-11-20' };
// $100 bill. $50 returned Oct 12. $50 stands. $60 made by Nov 12, marked Nov 17, returned Nov 27. $0.00 on Nov 13 and Nov 20.
const ev = [own(100, S + '25'), pay('c', 50, O + '07'), own(50, O + '10'), ret('c', 50, O + '12'), pay('a', 50, N + '06'), next0(N + '13'), pay('b', 60, N + '17'), z2, ret('b', 60, N + '27')];
Object.assign(rule.form, FORMS.S); let shown = 0;
for (const o of orders(ev).filter((_, i) => i % 997 === 0)) { const b = run(built, f, o).owes, s = run(rule, f, o).owes; if (s < 5000 && b >= 5000 && shown++ < 1) { console.log('built'); run(built, f, o, true); console.log('S'); run(rule, f, o, true); } }
all('short form: $100 paid, marked after the first $0.00, returned after the second', F(100), 100, [next0(N + '13'), pay('b', 100, N + '17'), z2, ret('b', 100, N + '27')]);
all('  with own $100 first', F(100), 100, [own(100, S + '25'), next0(N + '13'), pay('b', 100, N + '17'), z2, ret('b', 100, N + '27')]);
all('  with $50 standing and $50 marked late', F(100), 50, [own(100, S + '25'), pay('a', 50, N + '06'), next0(N + '13'), pay('b', 50, N + '17'), z2, ret('b', 50, N + '27')]);
