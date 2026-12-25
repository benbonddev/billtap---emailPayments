// X55, X56 (what is left), X61, X62 on the built engine and on the forms. True figures by hand.
const { FORMS, F, pay, ret, own, next0, notice, S, O, N, built, rule, pre } = require('./rows.js'); const H = require('./harness.js');
const { orders, run } = H;
const tally = (E, cfg, ev) => { const m = {}; for (const o of orders(ev)) { const v = run(E, cfg, o).owes / 100; m[v] = (m[v] ?? 0) + 1; } return Object.entries(m).map(([k, v]) => `$${k}x${v}`).join(' '); };
const all = (name, cfg, truth, ev) => { const out = [`true $${truth}`, `pre ${tally(pre, cfg, ev)}`, `built ${tally(built, cfg, ev)}`]; for (const f of ['W', 'S']) { Object.assign(rule.form, FORMS[f]); out.push(`${f} ${tally(rule, cfg, ev)}`); } console.log(name, '|', out.join(' | ')); };
const f = F(100);
all('X55 (1) $60 paid, $0.00 twice, returned between', f, 0, [pay('a', 60, O + '10'), next0(N + '05'), { t: 'next0', date: '2026-12-05' }, ret('a', 60, N + '15')]);
all('X55 (2) both paid returned, one after the later $0.00', f, 100, [pay('a', 100, O + '10'), pay('b', 100, O + '14'), own(0, O + '16'), next0(N + '05'), ret('a', 100, O + '20'), ret('b', 100, N + '10')]);
all('X55 row that breaks the prototype', f, 0, [next0(N + '05'), pay('a', 40, N + '15'), { t: 'next0', date: '2026-12-05' }, ret('a', 40, '2026-12-10')]);
all('X56 (a) rest: BillTap 150, notice $20, $60 paid and returned', F(150), 20, [notice(20, N + '03'), pay('a', 60, N + '08'), ret('a', 60, N + '09')]);
all('X56 (c) own $0 and own $100 of one date, $100 paid before, returned', f, 100, [pay('a', 100, O + '10'), own(0, O + '12'), own(100, O + '12'), ret('a', 100, O + '20')]);
all('X56 (d) undated own $0 beside own $100', f, 100, [own(100, O + '02'), own(0, O + '20', { undated: true })]);
// X61: one transfer held by both sides (linked); the return is read; the user then deletes the entry in BillTap
for (const [nm, E, form] of [['pre', pre], ['built', built], ['W', rule, 'W'], ['S', rule, 'S']]) {
  if (form) Object.assign(rule.form, FORMS[form]);
  for (const zero of [true, false]) {
    const ev = [{ t: 'entry', id: 'h', cents: 10000, on: O + '10' }, pay('a', 100, O + '10'), ...(zero ? [next0(N + '05')] : []), ret('a', 100, N + '10')];
    const r = run(E, f, ev); const K = 'b@' + f.dues[0];
    const gone = { ...r.st, host: r.st.host.map((b) => ({ ...b, occurrences: b.occurrences.map((o) => ({ ...o, payments: [] })) })) };
    console.log('X61', nm, zero ? 'with a $0.00' : 'no $0.00', '| after the return', r.owes / 100, '| entry deleted', E.combined(K, gone).remainingCents / 100, '| true 100');
  }
}
// X62: K is replaced; the replacing cycle has already read a newer statement; then K's older state moves onto it
const path = require('path');
for (const [nm, E, form] of [['pre', pre], ['built', built], ['W', rule, 'W'], ['S', rule, 'S']]) {
  if (form) Object.assign(rule.form, FORMS[form]);
  const older = run(E, f, [own(0, O + '05')]).st; const newer = run(E, F(100, 'fixed', '2026-10-30'), [own(45, O + '11')]).st;
  const to = 'b@2026-10-30'; const from = 'b@2026-10-28';
  const st = { ...newer, cycles: [...newer.cycles, ...older.cycles.filter((c) => c.occurrence === from)] };
  const before = E.combined(to, st).remainingCents / 100;
  const after = E.apply(st, [{ kind: 'move_cycle_state', from, to, at: '2026-10-12T00:00:00.000Z' }], 99);
  console.log('X62', nm, '| new cycle owes', before, '| after the older $0.00 cycle moves onto it', E.combined(to, after).remainingCents / 100, E.combined(to, after).basis, '| true 45');
}
console.log('--- X61, by reading order and kind of $0.00');
for (const [zn, z] of [['next $0.00', next0(N + '05')], ['own $0.00', own(0, O + '20')]]) for (const [nm, E, form] of [['pre', pre], ['built', built], ['S', rule, 'S']]) {
  if (form) Object.assign(rule.form, FORMS[form]); const m = {};
  for (const o of orders([{ t: 'entry', id: 'h', cents: 10000, on: O + '10' }, pay('a', 100, O + '10'), z, ret('a', 100, N + '10')])) {
    const r = run(E, f, o); const gone = { ...r.st, host: r.st.host.map((b) => ({ ...b, occurrences: b.occurrences.map((x) => ({ ...x, payments: [] })) })) };
    const k = `$${r.owes / 100} then $${E.combined('b@' + f.dues[0], gone).remainingCents / 100}`; m[k] = (m[k] ?? 0) + 1;
  }
  console.log('X61', zn, nm, JSON.stringify(m), '| true $100 then $100');
}
