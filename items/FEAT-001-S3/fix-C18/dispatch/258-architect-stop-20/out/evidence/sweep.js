// Random histories true to a biller's ledger. The true figure is the ledger's, never an engine's.
// node sweep.js <seed> <histories> <draw> <forms>
const { load, run } = require('./harness.js'); const { FORMS } = require('./rows.js');
const built = load('built'), rule = load('rule');
const [seedArg, nArg, draw = 'plain', formArg = 'W,KE,KX,K0'] = process.argv.slice(2);
let s = Number(seedArg) >>> 0;
const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (xs) => xs[Math.floor(rnd() * xs.length)]; const int = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const chance = (p) => rnd() < p;
const day0 = Date.UTC(2026, 8, 1); const iso = (n) => new Date(day0 + n * 864e5).toISOString().slice(0, 10);
const DUE = 57; // Oct 28
const D = { // draws
  plain: { owed: ['right'], late: 0, fee: 0.35, unread: 0.3, undated: 0, unseen: 0 },
  vary: { owed: ['vary'], late: 0, fee: 0.35, unread: 0.3, undated: 0, unseen: 0 },
  wrong: { owed: ['zero', 'low', 'half', 'high'], late: 0, fee: 0.2, unread: 0.3, undated: 0, unseen: 0 },
  late: { owed: ['right', 'vary'], late: 0.5, fee: 0.2, unread: 0.3, undated: 0, unseen: 0 },
  undated: { owed: ['right', 'vary'], late: 0, fee: 0.2, unread: 0.2, undated: 0.5, unseen: 0 },
  adv: { owed: ['right'], late: 0.6, fee: 0.7, unread: 0.2, undated: 0, unseen: 0, coin: 1 },
  advv: { owed: ['vary'], late: 0.6, fee: 0.7, unread: 0.2, undated: 0, unseen: 0, coin: 1 },
  advn: { owed: ['right'], late: 0, fee: 0.7, unread: 0.2, undated: 0, unseen: 0, coin: 1 },
  catchup: { owed: ['half'], late: 0.2, fee: 0.2, unread: 0.2, undated: 0.2, unseen: 0, coin: 1 },
  unseen: { owed: ['right', 'vary'], late: 0, fee: 0, unread: 0.2, undated: 0, unseen: 1 },
}[draw];
function history() {
  const B = 100; let unseen = 0; const o = pick(D.owed);
  const cfg = { owed: { right: 100, vary: pick([100, 100, 80, 60]), zero: 0, low: 80, half: 50, high: 120 }[o] * 100, kind: o === 'vary' ? 'varies' : pick(['fixed', 'unset']), dues: ['2026-10-28', '2026-11-28', '2026-12-28'] };
  const d0 = int(20, 36); const led = [{ on: d0, amt: B }]; const ev = []; const pays = []; const fees = [];
  const nf = chance(D.fee) ? 1 : 0;
  for (let i = 0; i < nf; i++) { const f = { on: int(d0 + 1, 68), amt: pick(D.coin ? [20, 40, 50, 60, 100] : [5, 10, 15, 20, 30, 35, 40]) }; fees.push(f); led.push(f); }
  const np = int(1, 3);
  for (let i = 0; i < np; i++) {
    const m = D.coin ? int(d0 - 4, 62) : int(d0 - 4, 72); const posted = m + pick([0, 0, 1, 2, 3, 4]); const rec = m + (chance(D.late) ? int(1, 5) : 0);
    const amt = pick([100, 100, 50, 50, 60, 40, 30, ...fees.map((f) => f.amt), ...fees.map((f) => 100 + f.amt)]);
    const p = { id: 'p' + i, m, posted, rec, amt, q: null }; pays.push(p); led.push({ on: posted, amt: -amt });
  }
  if (D.unseen) { const m = int(d0 + 1, 60); unseen = pick([20, 40, 50]); led.push({ on: m, amt: -unseen }); }
  for (const p of pays) if (chance(0.45)) { p.q = p.posted + int(1, 14); led.push({ on: p.q, amt: p.amt }); }
  const bal = (d) => led.filter((x) => x.on <= d).reduce((a, x) => a + x.amt, 0);
  const nOwn = D.coin ? int(2, 3) : int(1, 3); const days = [d0]; for (let i = 1; i < nOwn; i++) days.push(int(d0 + 2, DUE)); days.sort((a, b) => a - b);
  [...new Set(days)].forEach((d, i) => { if (i === 0 && chance(D.unread)) return; ev.push({ t: 'own', cents: Math.max(0, bal(d)) * 100, date: iso(d), n: d, ...(chance(D.undated) && i === 0 ? { undated: true } : {}) }); });
  if (chance(0.75)) { const d = int(DUE + 4, 76); const b = Math.max(0, bal(d)); ev.push(b === 0 ? { t: 'next0', date: iso(d), n: d } : { t: 'notice', cents: b * 100, date: iso(d), n: d }); }
  if (chance(0.2)) { const d = int(77, 85); const b = Math.max(0, bal(d)); ev.push(b === 0 ? { t: 'next0', date: iso(d), n: d } : { t: 'notice', cents: b * 100, date: iso(d), n: d }); }
  for (const p of pays) { ev.push({ t: 'pay', id: p.id, cents: p.amt * 100, on: iso(p.rec), n: p.rec }); if (p.q !== null) ev.push({ t: 'ret', id: p.id, cents: p.amt * 100, on: iso(Math.max(p.q, p.rec)), n: Math.max(p.q, p.rec) + 0.5 }); }
  const shown = fees.every((f) => ev.some((e) => ((e.t === 'own' && !e.undated) || e.t === 'notice') && e.cents > 0 && e.n >= f.on));
  const truth = Math.max(0, B + fees.reduce((a, f) => a + f.amt, 0) - pays.filter((p) => p.q === null).reduce((a, p) => a + p.amt, 0) - unseen) * 100;
  ev.sort((a, b) => a.n - b.n);
  return { cfg, ev, truth, shown, zero: ev.some((e) => e.t === 'next0' || (e.t === 'own' && e.cents === 0)) };
}
function shuffled(ev) { for (;;) { const a = ev.map((e) => [rnd(), e]).sort((x, y) => x[0] - y[0]).map((x) => x[1]); if (a.every((e, i) => e.t !== 'ret' || a.slice(0, i).some((p) => p.t === 'pay' && p.id === e.id))) return a; } }
const names = formArg.split(','); const T = {}; const ex = {};
const add = (f, k, n = 1) => { T[f] = T[f] ?? {}; T[f][k] = (T[f][k] ?? 0) + n; };
const show = (h, o, b, w) => JSON.stringify({ kind: h.cfg.kind, owed: h.cfg.owed / 100, truth: h.truth / 100, built: b / 100, rule: w / 100, ev: o.map((e) => e.t === 'pay' ? `${e.id} paid $${e.cents / 100} ${e.on.slice(5)}` : e.t === 'ret' ? `${e.id} back ${e.on.slice(5)}` : `${e.t}${e.undated ? '(undated)' : ''} $${(e.cents ?? 0) / 100} ${e.date.slice(5)}`) });
for (let i = 0; i < Number(nArg); i++) {
  const h = history(); const os = [h.ev, ...[1, 2, 3].map(() => shuffled(h.ev))];
  const b = os.map((o) => run(built, h.cfg, o).owes);
  b.forEach((v, j) => { add('built', 'runs'); if (h.shown || true) { if (v < h.truth) add('built', h.shown ? 'low' : 'low-hidden'); if (v > h.truth) add('built', 'high'); if (v === h.truth) add('built', 'right'); if (v === 0 && h.truth > 0) add('built', h.shown ? 'falsePaid' : 'falsePaid-hidden'); if (v > 0 && h.truth === 0) add('built', 'falseOwed'); } });
  for (const f of names) {
    Object.assign(rule.form, FORMS[f]); const r = os.map((o) => run(rule, h.cfg, o)); const w = r.map((x) => x.owes);
    if (new Set(w).size > 1 && new Set(b).size === 1) { add(f, 'newOrder'); (ex[f + ' newOrder'] = ex[f + ' newOrder'] ?? []).push(h.truth / 100 + ' ' + w.map((x) => x / 100) + ' ' + show(h, os[0], b[0], w[0])); }
    w.forEach((v, j) => {
      add(f, 'runs'); if (r[j].silent) add(f, 'silent', r[j].silent);
      if (v === h.truth) add(f, 'right'); if (v < h.truth) add(f, h.shown ? 'low' : 'low-hidden'); if (v > h.truth) add(f, 'high');
      if (v === 0 && h.truth > 0) add(f, h.shown ? 'falsePaid' : 'falsePaid-hidden'); if (v > 0 && h.truth === 0) add(f, 'falseOwed');
      const tag = v < h.truth && b[j] >= h.truth ? (h.shown ? 'NEWLOW' : 'newlow-hidden') : v > h.truth && b[j] <= h.truth ? (h.truth === 0 ? 'NEWHIGH-paid' : 'NEWHIGH') : null;
      if (tag) { add(f, tag); const k = f + ' ' + tag; ex[k] = ex[k] ?? []; if (ex[k].length < 400 && !ex[k].some((x) => x === show(h, os[0], b[j], v))) ex[k].push(show(h, os[j], b[j], v)); }
    });
  }
}
console.log(draw, 'seed', seedArg); const keys = ['runs', 'right', 'low', 'low-hidden', 'high', 'falsePaid', 'falsePaid-hidden', 'falseOwed', 'NEWLOW', 'newlow-hidden', 'NEWHIGH', 'NEWHIGH-paid', 'newOrder', 'silent'];
console.log(['form', ...keys].join('\t')); for (const f of ['built', ...names]) console.log([f, ...keys.map((k) => T[f]?.[k] ?? 0)].join('\t'));
require('fs').writeFileSync(`/tmp/a258/ex-${draw}-${seedArg}.json`, JSON.stringify(ex, null, 1));
