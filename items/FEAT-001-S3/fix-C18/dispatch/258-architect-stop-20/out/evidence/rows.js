// Named histories, true figures worked by hand from the biller's side, every reading order.
const { load, run, orders } = require('./harness.js');
const built = load('built'), rule = load('rule'), pre = load('f91');
const pay = (id, d, on, x = {}) => ({ t: 'pay', id, cents: d * 100, on, ...x });
const ret = (id, d, on, x = {}) => ({ t: 'ret', id, cents: d * 100, on, ...x });
const own = (d, date, x = {}) => ({ t: 'own', cents: d * 100, date, ...x });
const next0 = (date) => ({ t: 'next0', date });
const notice = (d, date) => ({ t: 'notice', cents: d * 100, date });
const F = (owed, kind = 'fixed', due = '2026-10-28') => ({ owed: owed * 100, kind, dues: [due, due.replace('-10-', '-11-'), due.replace('-10-', '-12-')] });
const S = '2026-09-', O = '2026-10-', N = '2026-11-';
const FORMS = { W: { zero: 'written', own: 'nearest', notes: true, zeros: false, late: false }, KE: { zero: 'known', own: 'exact', notes: true, zeros: false, late: false }, KX: { zero: 'known', own: 'exactcross', notes: true, zeros: false, late: false }, KN: { zero: 'known', own: 'nearest', notes: true, zeros: false, late: false }, KA: { zero: 'known', own: 'all', notes: true, zeros: false, late: false }, W0: { zero: 'written', own: 'nearest0', notes: true, zeros: false, late: false }, WE: { zero: 'written', own: 'exact', notes: true, zeros: false, late: false }, ZN: { zero: 'built', own: 'nearest', notes: true, zeros: false, late: false }, ON: { zero: 'one', own: 'nearest', notes: true, zeros: false, late: false }, OE: { zero: 'one', own: 'exact', notes: true, zeros: false, late: false }, O0: { zero: 'one', own: 'nearest0', notes: true, zeros: false, late: false }, OZ: { zero: 'one', own: 'none', notes: true, zeros: false, late: false }, R: { zero: 'one', own: 'nearest', notes: true, zeros: true, late: false }, RE: { zero: 'one', own: 'exact', notes: true, zeros: true, late: false }, RZ: { zero: 'one', own: 'none', notes: true, zeros: true, late: false }, R0: { zero: 'one', own: 'nearest0', notes: true, zeros: true, late: false }, WZ: { zero: 'written', own: 'nearest', notes: true, zeros: true, late: false }, RL: { zero: 'one', own: 'nearest', notes: true, zeros: true, late: true }, S: { zero: 'one', own: 'exact', notes: true, zeros: true, late: false }, SL: { zero: 'one', own: 'exact', notes: true, zeros: true, late: true }, A: { zero: 'one', own: 'all', notes: true, zeros: true, late: false }, K0: { zero: 'known', own: 'none', notes: true, zeros: false, late: false } };
const rows = [
  ['MN-04: paid twice, one returned, no statement', F(100), 0, [pay('a', 100, O + '10'), pay('b', 100, O + '20'), next0(N + '05'), ret('a', 100, N + '10')]],
  ['single payment returned', F(100), 100, [pay('a', 100, O + '10'), next0(N + '05'), ret('a', 100, N + '10')]],
  ['MN-04 with own $100 of Oct 1', F(100), 0, [own(100, O + '01'), pay('a', 100, O + '10'), pay('b', 100, O + '20'), next0(N + '05'), ret('a', 100, N + '10')]],
  ['  same, varies', F(100, 'varies'), 0, [own(100, O + '01'), pay('a', 100, O + '10'), pay('b', 100, O + '20'), next0(N + '05'), ret('a', 100, N + '10')]],
  ['  same, varies, BillTap 80', F(80, 'varies'), 0, [own(100, O + '01'), pay('a', 100, O + '10'), pay('b', 100, O + '20'), next0(N + '05'), ret('a', 100, N + '10')]],
  ['  varies, first paid 3 days after stmt', F(100, 'varies'), 0, [own(100, O + '01'), pay('a', 100, O + '04'), pay('b', 100, O + '20'), next0(N + '05'), ret('a', 100, N + '10')]],
  ['C31', F(100), 40, [pay('a', 60, O + '01'), own(40, O + '05'), pay('b', 40, O + '08'), next0(N + '05'), ret('b', 40, N + '08')]],
  ['C30', F(100), 45, [pay('a', 60, O + '01'), pay('b', 40, O + '03'), own(0, O + '05'), ret('b', 40, O + '08'), own(45, O + '11'), pay('c', 45, O + '13'), next0(N + '02'), ret('c', 45, N + '05')]],
  ['X60', F(100), 40, [own(100, S + '28'), pay('a', 60, O + '01'), own(40, O + '05')]],
  ['X60 with $5 fee', F(100), 45, [own(100, S + '28'), pay('a', 60, O + '01'), own(45, O + '05')]],
  ['254 remainder stated twice', F(100), 50, [pay('a', 50, O + '01'), own(50, O + '03'), own(50, O + '05'), pay('b', 50, O + '08'), next0(N + '05'), ret('b', 50, N + '10')]],
  ['255 crossed payment', F(100), 0, [own(100, S + '28'), pay('a', 40, O + '01'), pay('b', 60, O + '08'), own(60, O + '09')]],
  ['255 crossed, fee', F(100), 10, [own(100, S + '28'), pay('a', 100, O + '04'), own(110, O + '05')]],
  ['256 A1', F(50), 50, [own(100, S + '28'), pay('a', 50, O + '01'), own(50, O + '03'), pay('b', 50, O + '08'), own(0, O + '20'), ret('b', 50, O + '22')]],
  ['256 B1 undated', F(100), 30, [own(130, O + '02', { undated: true }), pay('a', 100, O + '03'), pay('b', 30, O + '08'), next0(N + '05'), ret('b', 30, N + '08')]],
  ['256 C1 out of order', F(100), 0, [own(100, S + '28'), pay('a', 60, O + '02'), pay('b', 40, O + '04'), own(60, O + '05')]],
  ['257 ME-1 new charge crossed', F(100), 0, [own(100, O + '02'), pay('a', 100, O + '10'), pay('b', 30, O + '23'), own(30, O + '24')]],
  ['257 ME-1, the $30 returned', F(100), 30, [own(100, O + '02'), pay('a', 100, O + '10'), pay('b', 30, O + '23'), own(30, O + '24'), ret('b', 30, O + '27')]],
  ['  paid twice then $30 stated', F(100), 30, [own(100, S + '28'), pay('a', 100, O + '01'), pay('b', 100, O + '03'), own(30, O + '20')]].map((x, i) => i === 2 ? 30 : x),
  ['257 ME-2 recorded a day late', F(100), 40, [own(100, O + '10'), pay('a', 60, O + '16'), own(40, O + '15'), pay('b', 40, O + '20'), next0(N + '12'), ret('b', 40, N + '14')]],
  ['  ME-2, first stmt unread', F(100), 40, [pay('a', 60, O + '16'), own(40, O + '15'), pay('b', 40, O + '20'), next0(N + '12'), ret('b', 40, N + '14')]],
  ['257 N1 undated beside own 0', F(100), 130, [own(130, O + '02', { undated: true }), pay('a', 130, O + '12'), own(0, O + '20'), ret('a', 130, O + '25')]],
  ['07 late charge', F(100), 20, [pay('a', 50, O + '10'), pay('b', 50, O + '14'), notice(20, N + '01'), pay('c', 20, N + '03'), next0(N + '05'), ret('c', 20, N + '08')]],
  ['X56a no zero', F(100), 20, [pay('a', 100, O + '10'), notice(20, N + '03'), pay('b', 20, N + '08'), ret('b', 20, N + '12')]],
  ['CYC-41 return after', F(100), 60, [pay('a', 50, O + '10'), pay('b', 50, O + '14'), notice(20, N + '01'), pay('c', 10, N + '03'), ret('a', 50, N + '04')]],
];
module.exports = { rows, FORMS, F, pay, ret, own, next0, notice, S, O, N, built, rule, pre };
if (require.main === module) {
  const tally = (E, cfg, ev) => { const m = {}; for (const o of orders(ev)) { const v = run(E, cfg, o).owes / 100; m[v] = (m[v] ?? 0) + 1; } return Object.entries(m).map(([k, v]) => `$${k}x${v}`).join(' '); };
  const names = (process.argv[2] ?? 'W,KE,KX,K0').split(',');
  for (const r of rows) {
    const [name, cfg, truth, ev] = r;
    const out = [`true $${truth}`, `pre ${tally(pre, cfg, ev)}`, `built ${tally(built, cfg, ev)}`];
    for (const f of names) { Object.assign(rule.form, FORMS[f]); out.push(`${f} ${tally(rule, cfg, ev)}`); }
    console.log(name, '|', out.join(' | '));
  }
}
