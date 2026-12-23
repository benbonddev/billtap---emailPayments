import * as fs from 'fs';
import { decide } from '../decide';
import { replay } from '../replay';
import {
  Corr, Kind, PKind, Pay, Setup, apply, claimOf, describeProposal, inputOf, interpOf, sequence, status, traceStart, traceTake, world,
} from './zz_harness';

const out: string[] = [];
const all: string[] = [];
const log = (s: string) => out.push(s);
const pay = (kind: PKind, extra: Partial<Pay> = {}, extra2: Partial<Pay> = {}): [Pay, Pay] => [
  { id: 'p100', cents: 10000, on: '2026-10-10', kind, ...extra },
  { id: 'p50', cents: 5000, on: '2026-11-01', kind, ...extra2 },
];
const XY = (p: [Pay, Pay], kind: Kind = 'returned', o: Partial<Corr> = {}): [Corr, Corr] => [
  { name: 'X', pay: p[0], eff: '2026-11-02', kind, ...o },
  { name: 'Y', pay: p[1], eff: '2026-11-03', kind, ...o },
];
function both(title: string, s: Setup, x: Corr, y: Corr, full = false) {
  const a = sequence(s, [x, y], true);
  const b = sequence(s, [y, x], true);
  all.push(`### ${title}`, ' order XY', ...a.lines, ' order YX', ...b.lines);
  log(`### ${title}`);
  if (full) { log(' order XY'); a.lines.forEach(log); log(' order YX'); b.lines.forEach(log); }
  else {
    log(`  XY: ${a.rules.join(' , ')} => ${status(a.state, s)}`);
    log(`  YX: ${b.rules.join(' , ')} => ${status(b.state, s)}`);
  }
}

test('m06', () => {
  // ---- base
  for (const k of ['host', 'email'] as PKind[]) {
    const p = pay(k);
    const [x, y] = XY(p);
    both(`BASE ${k}`, { pays: p }, x, y, true);
  }
  // ---- kind x payment kind x number x dateMeaning
  log('\n## MATRIX kind x paymentKind x confirmation number x dateMeaning');
  for (const kind of ['failed', 'returned', 'cancelled'] as Kind[]) {
    for (const pk of ['host', 'email', 'manual', 'host+pending', 'email-scheduled'] as PKind[]) {
      for (const num of [false, true]) {
        for (const dm of ['payment', 'sent'] as const) {
          const p = pay(pk, num ? { conf: 'N100' } : {}, num ? { conf: 'N50' } : {});
          const [x, y] = XY(p, kind, { dateMeaning: dm });
          if (num) { x.conf = 'N100'; y.conf = 'N50'; }
          both(`${kind} ${pk} num=${num} dm=${dm}`, { pays: p }, x, y, false);
        }
      }
    }
  }
  // effective date = the payment's own date
  log('\n## effective date equal to the payment date');
  for (const pk of ['host', 'email'] as PKind[]) {
    const p = pay(pk);
    const [x, y] = XY(p);
    x.eff = '2026-10-10'; y.eff = '2026-11-01';
    both(`eff=paid ${pk}`, { pays: p }, x, y, false);
  }
  // mixed
  log('\n## mixed payment kinds and mixed correction kinds');
  for (const [a, b] of [['host', 'email'], ['email', 'host']] as [PKind, PKind][]) {
    const p: [Pay, Pay] = [pay(a)[0], pay(b)[1]];
    const [x, y] = XY(p);
    both(`p100=${a} p50=${b}`, { pays: p }, x, y, false);
  }
  { const p = pay('email'); const [x, y] = XY(p); x.kind = 'failed'; y.kind = 'cancelled'; both('X failed, Y cancelled (email)', { pays: p }, x, y, false); }
  // number only on one side
  log('\n## number on one side only');
  { const p = pay('email', { conf: 'N100' }, { conf: 'N50' }); const [x, y] = XY(p); both('stored number, claim none', { pays: p }, x, y, false); }
  { const p = pay('email'); const [x, y] = XY(p); x.conf = 'N100'; y.conf = 'N50'; both('claim number, stored none', { pays: p }, x, y, false); }
  { const p = pay('email', { conf: 'N100' }, { conf: 'N50' }); const [x, y] = XY(p); x.conf = 'OTHER'; y.conf = 'OTHER2'; both('claim number conflicts', { pays: p }, x, y, false); }
  // settled intent
  { const p = pay('host'); const [x, y] = XY(p); both('host intent=settled', { pays: p, intent: 'settled' }, x, y, true); }

  // ---- recorded vs provisional opening
  log('\n## recorded opening of K2 (statementDate) vs provisional');
  for (const st of ['2026-10-09', '2026-10-28', '2026-11-03', '2026-11-20', '2026-12-04']) {
    for (const pk of ['host', 'email'] as PKind[]) {
      for (const [kind, dm] of [['returned', 'payment'], ['returned', 'sent'], ['cancelled', 'payment']] as [Kind, 'payment' | 'sent'][]) {
        const p = pay(pk); const [x, y] = XY(p, kind, { dateMeaning: dm });
        both(`K2.statementDate=${st} ${pk} ${kind} dm=${dm}`, { pays: p, k2Statement: st }, x, y, false);
      }
    }
  }
  { const p = pay('email'); const [x, y] = XY(p, 'returned', { dateMeaning: 'sent' }); both('TRACE K2.statementDate=10-28 sent', { pays: p, k2Statement: '2026-10-28' }, x, y, true); }

  // ---- revisions
  log('\n## older binding revision (claim read under revision 1, live view revision 2)');
  for (const pk of ['host', 'email', 'manual'] as PKind[]) {
    for (const [kind, num] of [['returned', false], ['cancelled', false], ['returned', true]] as [Kind, boolean][]) {
      const p = pay(pk, num ? { conf: 'N100' } : {}, num ? { conf: 'N50' } : {}); const [x, y] = XY(p, kind);
      if (num) { x.conf = 'N100'; y.conf = 'N50'; }
      both(`older ${pk} ${kind} num=${num}`, { pays: p, older: true }, x, y, false);
    }
  }
  { const p = pay('email'); const [x, y] = XY(p); both('TRACE older email', { pays: p, older: true }, x, y, true); }
  { const p = pay('email'); const [x, y] = XY(p); both('attempts made under another revision than the claim', { pays: p, older: true, attemptRevision: 2 }, x, y, false); }
  log('\n## host schedule change: K2 due date moved (new host read)');
  for (const due of ['2026-11-25', '2026-12-20']) {
    const p = pay('email'); const [x, y] = XY(p);
    both(`K2 due ${due}`, { pays: p, k2Due: due }, x, y, false);
  }

  // ---- statement figure on K1
  log('\n## statement figure / closure on K1');
  const figs: [string, Record<string, unknown>][] = [];
  for (const cents of [0, 5000, 20000]) for (const d of ['2026-10-09', '2026-10-10', '2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04']) {
    figs.push([`balanceAssertion ${cents / 100} @${d.slice(5)}`, { balanceAssertion: { amountCents: cents, statementDate: d, decisionId: null } }]);
  }
  figs.push(['expected 150', { expected: { amountCents: 15000, basis: 'statement', decisionId: null } }]);
  figs.push(['expected 200', { expected: { amountCents: 20000, basis: 'statement', decisionId: null } }]);
  figs.push(['settledAmount 150', { settledAmount: { amountCents: 15000, basis: 'user', decisionId: null, replacedCents: 20000 } }]);
  figs.push(['statementDate 10-20 only', { statementDate: '2026-10-20' }]);
  figs.push(['closedBy nothing_due asOf 11-04', { closedBy: 'nothing_due', closedAsOf: '2026-11-04' }]);
  figs.push(['closedBy settled_per_statement no asOf', { closedBy: 'settled_per_statement' }]);
  figs.push(['closedBy skipped', { closedBy: 'skipped' }]);
  figs.push(['closedRedacted', { closedRedacted: true }]);
  figs.push(['openRedacted toCheck p100', { openRedacted: { paymentsToCheck: ['p100'] } }]);
  for (const [name, cyc] of figs) {
    for (const [pk, dm] of [['host', 'payment'], ['email', 'payment'], ['email', 'sent']] as [PKind, 'payment' | 'sent'][]) {
      const p = pay(pk); const [x, y] = XY(p, 'returned', { dateMeaning: dm });
      both(`${name} | ${pk} dm=${dm}`, { pays: p, k1Cycle: cyc }, x, y, false);
    }
  }
  { const p = pay('email'); const [x, y] = XY(p); both('TRACE expected150 email', { pays: p, k1Cycle: figs.find((f) => f[0] === 'expected 150')![1] }, x, y, true); }
  { const p = pay('host'); const [x, y] = XY(p); both('TRACE balanceAssertion 50@11-02 host', { pays: p, k1Cycle: { balanceAssertion: { amountCents: 5000, statementDate: '2026-11-02', decisionId: null } } }, x, y, true); }

  // ---- effective dates around each bound (single correction on the initial state, and both orders)
  log('\n## effective dates around bounds (single correction, initial state)');
  const sweeps: [string, Setup, PKind][] = [];
  for (const pk of ['host', 'email', 'manual', 'email-scheduled'] as PKind[]) sweeps.push(['provisional', { pays: [] }, pk]);
  sweeps.push(['recorded K2 10-28', { pays: [], k2Statement: '2026-10-28' }, 'email']);
  sweeps.push(['recorded K2 11-20', { pays: [], k2Statement: '2026-11-20' }, 'email']);
  sweeps.push(['older revision', { pays: [], older: true }, 'email']);
  for (const [title, base, pk] of sweeps) {
    for (const [kind, dm] of [['returned', 'payment'], ['returned', 'sent'], ['cancelled', 'payment']] as [Kind, 'payment' | 'sent'][]) {
      const p = pay(pk);
      const s: Setup = { ...base, pays: p };
      const row: string[] = [];
      for (const [i, dates] of [[0, ['09-05', '09-06', '10-09', '10-10', '10-11', '10-27', '10-28', '10-29', '11-04', '11-05', '11-13', '11-14', '11-15', '11-16', '12-06', '12-07']], [1, ['09-27', '09-28', '10-27', '10-31', '11-01', '11-02', '11-14', '11-15', '11-16', '11-19', '11-20', '11-21', '12-06', '12-07']]] as [number, string[]][]) {
        for (const d of dates) {
          const c: Corr = { name: 'c', pay: p[i]!, eff: `2026-${d}`, kind, dateMeaning: dm };
          const ps = decide(inputOf(world(s), 'obs-c', [{ eventIndex: 0, interpretations: [interpOf(false, [claimOf(c)])] }]));
          const f = ps[0]!.inputs.facts as any;
          row.push(`${p[i]!.id}@${d}:${ps[0]!.ruleId.replace(/^R\d\./, '')}/${f.link ?? '-'}`);
        }
      }
      log(`  [${title}] ${pk} ${kind} dm=${dm}: ${row.join(' ')}`);
    }
  }

  // ---- one event / one email
  log('\n## both corrections in one call');
  for (const pk of ['host', 'email'] as PKind[]) {
    for (const [kx, ky] of [['returned', 'returned'], ['returned', 'failed'], ['failed', 'returned'], ['cancelled', 'returned']] as [Kind, Kind][]) {
      const p = pay(pk); const [x, y] = XY(p); x.kind = kx; y.kind = ky;
      const forms: [string, any[]][] = [
        ['one interpretation, claims [X,Y]', [{ eventIndex: 0, interpretations: [interpOf(false, [claimOf(x), claimOf(y)])] }]],
        ['one interpretation, claims [Y,X]', [{ eventIndex: 0, interpretations: [interpOf(false, [claimOf(y), claimOf(x)])] }]],
        ['one event, two interpretations', [{ eventIndex: 0, interpretations: [interpOf(false, [claimOf(x)]), interpOf(false, [claimOf(y)])] }]],
        ['two events X=0 Y=1', [{ eventIndex: 0, interpretations: [interpOf(false, [claimOf(x)])] }, { eventIndex: 1, interpretations: [interpOf(false, [claimOf(y)])] }]],
        ['two events Y=0 X=1', [{ eventIndex: 0, interpretations: [interpOf(false, [claimOf(y)])] }, { eventIndex: 1, interpretations: [interpOf(false, [claimOf(x)])] }]],
      ];
      for (const [name, events] of forms) {
        const s: Setup = { pays: p };
        try {
          traceStart();
          const ps = decide(inputOf(world(s), 'obs-XY', events));
          traceTake();
          log(`  ${pk} X=${kx} Y=${ky} ${name}: ${ps.map(describeProposal).join(' || ')}\n      after: ${status(apply(world(s), ps), s)}`);
        } catch (e) { log(`  ${pk} X=${kx} Y=${ky} ${name}: THROWS ${(e as Error).message}`); }
      }
    }
  }

  // ---- three payments
  const orders = <T>(xs: T[]): T[][] => xs.length <= 1 ? [xs] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r]));
  log('\n## three payments, every order');
  const k180 = { k1Cycle: { expected: { amountCents: 18000, basis: 'statement', decisionId: null } }, now: '2026-11-25T15:00:00.000Z' };
  const three: [string, string, number, string, Partial<Setup>, ('payment' | 'sent')?][] = [
    ['D third=$30 11-20, expected 180, effs X11-02 Y11-18 Z11-21, dm=payment', '2026-11-20', 3000, '2026-11-21', k180],
    ['E third=$30 11-20, expected 180, effs X11-02 Y11-18 Z11-21, dm=sent', '2026-11-20', 3000, '2026-11-21', k180, 'sent'],
    ['A third=$30 11-05 effs X11-02 Y11-03 Z11-06', '2026-11-05', 3000, '2026-11-06', {}],
    ['B third=$30 11-20 effs X11-02 Y11-18 Z11-21', '2026-11-20', 3000, '2026-11-21', { now: '2026-11-25T15:00:00.000Z' }],
    ['C third=$30 11-05, expected 180 on K1', '2026-11-05', 3000, '2026-11-06', { k1Cycle: { expected: { amountCents: 18000, basis: 'statement', decisionId: null } } }],
  ];
  for (const [title, on, cents, zeff, extra, dm] of three) {
    for (const pk of ['host', 'email', 'manual'] as PKind[]) {
      const p2 = pay(pk);
      const z: Pay = { id: 'p30', cents, on, kind: pk };
      const s: Setup = { pays: [...p2, z], ...extra };
      const [x, y] = XY(p2);
      if (on === '2026-11-20') y.eff = '2026-11-18';
      const Z: Corr = { name: 'Z', pay: z, eff: zeff, kind: 'returned', ...(dm ? { dateMeaning: dm } : {}) };
      if (dm) { x.dateMeaning = dm; y.dateMeaning = dm; }
      log(`### ${title} ${pk}`);
      for (const ord of orders([x, y, Z])) {
        const full = title.startsWith('B') && pk === 'email' && (ord[0]!.name === 'Y' && ord[1]!.name === 'X' || ord[0]!.name === 'Z' && ord[1]!.name === 'Y');
        const r = sequence(s, ord, true);
        all.push(`### ${title} ${pk} order ${ord.map((c) => c.name).join('')}`, ...r.lines);
        log(`  ${ord.map((c) => c.name).join('')}: ${r.rules.join(' , ')} => ${status(r.state, s)}`);
        if (full) r.lines.forEach(log);
      }
      // one email, three events, every index assignment
      const seen = new Map<string, string[]>();
      for (const ord of orders([x, y, Z])) {
        const ps = decide(inputOf(world(s), 'obs-XYZ', ord.map((c, i) => ({ eventIndex: i, interpretations: [interpOf(false, [claimOf(c)])] })), s.now));
        const key = `${ps.map((p) => `${p.subject.kind === 'claim' ? p.subject.eventKey : ''}:${p.ruleId}`).join(',')} => ${status(apply(world(s), ps), s).split(' attempts=')[0]}`;
        seen.set(key, [...(seen.get(key) ?? []), ord.map((c) => c.name).join('')]);
      }
      for (const [k, v] of seen) log(`  one email [index order ${v.join('/')}]: ${k}`);
    }
  }

  // ---- same correction repeated, and replay check of the base
  log('\n## repeat of one correction');
  for (const pk of ['host', 'email'] as PKind[]) {
    const p = pay(pk); const [x] = XY(p);
    const r = sequence({ pays: p }, [x, { ...x, name: 'X2' }], true);
    log(`### ${pk} X twice`); r.lines.forEach(log);
  }
  fs.writeFileSync('/tmp/g2v12/m06.txt', out.join('\n'));
  fs.writeFileSync('/tmp/g2v12/m06-full.txt', all.join('\n'));
});
