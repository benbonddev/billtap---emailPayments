// The new false "paid" in the written rule: gate 256's M1 and gate 257's ME-2 together. Figures by hand.
const { rows, FORMS, F, pay, ret, own, next0, S, O, N, built, rule, pre } = require('./rows.js'); const { run, orders } = require('./harness.js');
const tally = (E, cfg, ev) => { const m = {}; for (const o of orders(ev)) { const v = run(E, cfg, o).owes / 100; m[v] = (m[v] ?? 0) + 1; } return Object.entries(m).map(([k, v]) => `$${k}x${v}`).join(' '); };
const H = [
  ['N1 BillTap 50, $100 stated, $50 paid Oct 2 marked Oct 4, $50 stated Oct 3, $50 paid Oct 8, own 0, returned', F(50), 50, [own(100, S + '28'), pay('a', 50, O + '04'), own(50, O + '03'), pay('b', 50, O + '08'), own(0, O + '20'), ret('b', 50, O + '22')]],
  ['N1 with next 0', F(50), 50, [own(100, S + '28'), pay('a', 50, O + '04'), own(50, O + '03'), pay('b', 50, O + '08'), next0(N + '05'), ret('b', 50, N + '08')]],
  ['N1 unset', F(50, 'unset'), 50, [own(100, S + '28'), pay('a', 50, O + '04'), own(50, O + '03'), pay('b', 50, O + '08'), next0(N + '05'), ret('b', 50, N + '08')]],
  ['N1 varies', F(50, 'varies'), 50, [own(100, S + '28'), pay('a', 50, O + '04'), own(50, O + '03'), pay('b', 50, O + '08'), next0(N + '05'), ret('b', 50, N + '08')]],
  ['N1 mark dated Oct 2', F(50), 50, [own(100, S + '28'), pay('a', 50, O + '02'), own(50, O + '03'), pay('b', 50, O + '08'), next0(N + '05'), ret('b', 50, N + '08')]],
  ['N2 BillTap 100, $130 stated (30 carried), $30 paid Oct 2 marked Oct 4, $100 stated Oct 3, $100 paid Oct 8, returned', F(100), 100, [own(130, S + '28'), pay('a', 30, O + '04'), own(100, O + '03'), pay('b', 100, O + '08'), next0(N + '05'), ret('b', 100, N + '08')]],
  ['N2 first unread', F(100), 100, [pay('a', 30, O + '04'), own(100, O + '03'), pay('b', 100, O + '08'), next0(N + '05'), ret('b', 100, N + '08')]],
  ['N2 mark dated Oct 2', F(100), 100, [own(130, S + '28'), pay('a', 30, O + '02'), own(100, O + '03'), pay('b', 100, O + '08'), next0(N + '05'), ret('b', 100, N + '08')]],
  ['N3 X60, mark a day late, no 0', F(100), 40, [own(100, S + '28'), pay('a', 60, O + '06'), own(40, O + '05')]],
  ['N4 second charge the size of the payment', F(100), 100, [own(100, S + '26'), pay('a', 100, O + '07'), own(100, O + '09'), pay('b', 100, N + '02'), next0(N + '13'), ret('b', 100, N + '14')]],
  ['N5 $100 paid Oct 9, own 0 Oct 11, new $100 stated Oct 14', F(100), 100, [pay('a', 100, O + '09'), own(0, O + '11'), own(100, O + '14')]],
  ['N5 then $100 paid Oct 20, next 0, returned', F(100), 100, [pay('a', 100, O + '09'), own(0, O + '11'), own(100, O + '14'), pay('b', 100, O + '20'), next0(N + '05'), ret('b', 100, N + '08')]],
  ['N6 as N5 with $100 stated Sep 28 first', F(100), 100, [own(100, S + '28'), pay('a', 100, O + '09'), own(0, O + '11'), own(100, O + '14'), pay('b', 100, O + '20'), next0(N + '05'), ret('b', 100, N + '08')]],
  ['N6 without the last three', F(100), 100, [own(100, S + '28'), pay('a', 100, O + '09'), own(0, O + '11'), own(100, O + '14')]],
  ['N7 as gate 256 A2, the $100 statement undated', F(50), 50, [own(100, S + '28', { undated: true }), pay('a', 50, O + '01'), own(50, O + '03'), pay('b', 50, O + '08'), next0(N + '05'), ret('b', 50, N + '08')]],
];
module.exports = H;
if (require.main === module) for (const [name, cfg, truth, ev] of H) {
  const out = [`true $${truth}`, `pre ${tally(pre, cfg, ev)}`, `built ${tally(built, cfg, ev)}`];
  for (const f of (process.argv[2] ?? 'W,KN,KE').split(',')) { Object.assign(rule.form, FORMS[f]); out.push(`${f} ${tally(rule, cfg, ev)}`); }
  console.log(name, '|', out.join(' | '));
}
if (process.argv[3]) { const [, cfg, , ev] = H[0]; Object.assign(rule.form, FORMS.W); const o = ev.slice().sort((a, b) => (a.on ?? a.date) < (b.on ?? b.date) ? -1 : 1); console.log('built'); run(built, cfg, o, true); console.log('W'); run(rule, cfg, o, true); }
