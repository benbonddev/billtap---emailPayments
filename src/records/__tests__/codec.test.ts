// Record codecs (C2, S2 choice 16): FEAT-001-S2 scenarios S-01 (round trip) and S-02 (unknown fields),
// plus a minimal literal of every record kind. Expected outcomes are the scenarios', never the code's.

import { stableStringify } from '../../core/digest';
import { decode, decodeMeta, decodeMetaValue, encode, encodeMeta } from '../codec';
import { RECORD_KINDS } from '../records';
import type {
  BillEmailBinding, Claim, CycleState, EmailAccount, Observation, PendingManualPayment, RecordKind, RecordOf, StoreMeta,
} from '../records';

type Json = Record<string, unknown>;

/**
 * A record literal as C2 gives it, optional fields absent. `RecordOf<K>` as built marks every `opt(...)` field
 * required (schema.ts `Out<F>` tests `extends { optional: true }`, but `opt` is typed `Schema<T>`), so a literal
 * with an absent optional field does not type-check; literals are typed loosely and cast here.
 */

function rec<K extends RecordKind>(_kind: K, value: RecordOf<K>): RecordOf<K> {
  return value as unknown as RecordOf<K>;
}

const parsed = (text: string): Json => JSON.parse(text) as Json;
const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const has = (o: unknown, key: string): boolean => typeof o === 'object' && o !== null && Object.prototype.hasOwnProperty.call(o, key);

/** Runs a decode and records whether it threw, so "returns, never throws" is itself asserted. */
function attempt(run: () => unknown): { threw: boolean; result: unknown } {
  try {
    return { threw: false, result: run() };
  } catch (e) {
    return { threw: true, result: e };
  }
}

// ---------------------------------------------------------------------------------------------------
// S-01 inputs (FIXTURES records with the scenario's additions)
// ---------------------------------------------------------------------------------------------------

const R1 = rec('EmailAccount', {
  id: 'acc-1', provider: 'gmail', emailAddress: 'pat@example.com', recipientSet: ['pat@example.com'], tokenRef: 'tok-1',
  status: 'active', connectedAt: '2026-12-01T09:00:00.000Z', generation: 3, homeTimeZone: 'America/New_York',
});
const R2: EmailAccount = {
  ...R1, sendAsRefreshedAt: '2026-12-02T10:00:00.000Z', historyCursor: '4821', searchOwedFrom: '2026-12-03T00:00:00.000Z',
};
const bind1 = rec('BillEmailBinding', {
  id: 'bind-1', billId: 'B1', accountId: 'acc-1', revision: 1, kind: 'biller', senderDomain: 'power.example',
  signingDomains: ['power.example'], subjectPatterns: [], ignoreSubjects: [], positionCandidates: [], statementSeen: false,
  probation: false, boundBy: 'user', autoLevel: 'ask', assumeAutopay: false, rangeIsWholeBill: false, demotedCyclesLeft: 0,
  consecutiveMisses: 0, status: 'active', offers: { assumeAutopay: 'unoffered', usualRange: 'unoffered' },
});
const R3: BillEmailBinding = {
  ...bind1, payeeName: 'Pat Power', accountSuffix: '4821', subjectPatterns: [{ role: 'receipt', text: 'payment received' }],
  ignoreSubjects: ['sale'], amountLocator: 'Payment amount:',
  statementLabel: { label: 'Statement balance', meaning: 'statement_balance', confirmed: false }, directoryEntryId: 'dir-1',
  autoBasis: { templateId: 'tpl-1', digest: 'dg-t1' }, confirmedAt: '2026-12-02T00:00:00.000Z',
  lastMatchedAt: '2026-12-04T00:00:00.000Z', offers: { assumeAutopay: 'offered', usualRange: 'unoffered' }, demotedCyclesLeft: 2,
};
const R4 = rec('Observation', {
  id: 'obs-1', accountId: 'acc-1', providerMessageId: 'pm-100', discoveredVia: { bindingId: 'bind-1', revision: 1 },
  location: 'inbox', copyKeys: { bodyHash: 'bh-1', signatureValues: ['sv-1', 'sv-2'] },
  verdict: {
    class: 'verified', reasonCodes: [],
    decidingSignature: { domain: 'power.example', selector: 's1', algorithm: 'rsa', keySizeBits: 2048, dnssecAd: true },
    verifiedSigners: [{ domain: 'power.example', selector: 's1' }], verifiedAt: '2026-12-05T08:00:00.000Z',
    verifierVersion: 'v-1', keySource: 'dns',
  },
  parserVersion: 'p-1', sentAt: '2026-12-04T17:00:00.000Z', observedAt: '2026-12-05T08:00:00.000Z',
});
const R5 = rec('Claim', {
  id: 'cl-1', observationId: 'obs-1', eventIndex: 0, eventKey: '0:statement', interpretation: { bindingId: 'bind-1', revision: 1 },
  kind: 'statement',
  amounts: [
    { amountCents: 12000, currency: 'usd', meaning: 'statement_balance', source: 'template', templateDigest: 'dg-t1' },
    { amountCents: 3500, currency: 'usd', meaning: 'minimum_due', source: 'template', templateDigest: 'dg-t1' },
  ],
  effectiveDate: '2026-12-01', dateMeaning: 'statement', identifiers: [{ value: '4821', meaning: 'biller_account' }],
  plainTextAgrees: true,
});
const csO11 = rec('CycleState', {
  occurrence: 'occ-B1-1', billId: 'B1', dueDate: '2026-12-10', closedRedacted: false, cycleRevision: 0, planRevision: 0,
  planDigest: '',
});
const R6: CycleState = {
  ...csO11, expected: { amountCents: 7500, basis: 'statement', decisionId: null },
  settledAmount: { amountCents: 7500, basis: 'user', decisionId: null, replacedCents: 0 },
  openRedacted: { paymentsToCheck: ['pay-host-1'] }, holdEndsAt: '2026-12-12T00:00:00.000Z',
};
const R7 = rec('PendingManualPayment', {
  operationId: 'op:dec-1', billId: 'B1', occurrence: 'occ-B1-1', amountCents: 7500, amountSource: 'user',
  countedEmailPayments: [], paidOn: '2026-12-05', paidAt: '2026-12-05T15:00:00.000Z', timeZone: 'America/New_York',
  settlementIntent: 'settled', expectedFingerprint: 'fp-1', state: 'saving', decisionId: null,
});
/** Two `RecordKind` keys the code defines (S-01 R8: an input), one of them 0. */
const R8: StoreMeta = {
  identitySalt: 'salt-1', storeNonce: 'nonce-1', eventSeq: 0, storeEpoch: 0, schemaVersion: 1, installationId: 'inst-1',
  idCounters: { PaymentAttempt: 2, Allocation: 0 },
};

/** S-01 steps (1) to (4) for a record kind: encode, decode, encode again, compare. */
function roundTrip<K extends RecordKind>(kind: K, record: RecordOf<K>): RecordOf<K> {
  const e = encode(kind, record);
  const d = decode(kind, parsed(e));
  expect(d).toStrictEqual({ ok: true, value: record });
  if (!d.ok) throw new Error(`decode refused: ${JSON.stringify(d.error)}`);
  const e2 = encode(kind, d.value);
  expect(stableStringify(parsed(e2))).toBe(stableStringify(parsed(e)));
  return d.value;
}

// ---------------------------------------------------------------------------------------------------
// A minimal valid literal of every kind (required fields only; FIXTURES values where they exist)
// ---------------------------------------------------------------------------------------------------

const MINIMAL: { [K in RecordKind]: RecordOf<K> } = {
  EmailAccount: R1,
  BillEmailBinding: bind1,
  Observation: rec('Observation', {
    id: 'obs-1', accountId: 'acc-1', providerMessageId: 'pm-100', discoveredVia: { bindingId: 'bind-1', revision: 1 },
    location: 'inbox', copyKeys: { signatureValues: [] },
    verdict: { class: 'unsigned', reasonCodes: [], verifiedSigners: [], verifiedAt: '2026-12-05T08:00:00.000Z', verifierVersion: 'v-1' },
    parserVersion: 'p-1', sentAt: '2026-12-04T17:00:00.000Z', observedAt: '2026-12-05T08:00:00.000Z',
  }),
  Claim: rec('Claim', {
    id: 'cl-1', observationId: 'obs-1', eventIndex: 0, eventKey: '0:received', interpretation: { bindingId: 'bind-1', revision: 1 },
    kind: 'received', amounts: [{ currency: 'usd', meaning: 'paid', source: 'generic' }], effectiveDate: '2026-12-03',
    dateMeaning: 'payment', identifiers: [], plainTextAgrees: true,
  }),
  PaymentAttempt: rec('PaymentAttempt', {
    id: 'pa-2', billId: 'B1', revision: 0, bindingRevision: 1, amountCents: 2500, effectiveDate: '2026-12-04',
    source: 'reported', lifecycle: 'accepted', evidenceIds: [],
  }),
  Overlay: rec('Overlay', { id: 'ov-1', billId: 'B1', paymentId: 'pay-host-1', evidenceIds: [], decisionId: null }),
  Allocation: rec('Allocation', { id: 'al-1', billId: 'B1', attemptId: 'pa-1', occurrence: 'occ-B1-1', amountCents: 7500 }),
  PendingManualPayment: R7,
  Decision: rec('Decision', {
    id: 'dec-1', billId: 'B1', occurrence: 'occ-B1-1', subject: { kind: 'claim', eventKey: '0:received', observationId: 'obs-1' },
    revision: 1, ruleId: 'rule-test', rulesVersion: 'rules-test-1', current: true, candidates: [], outcome: 'ask',
    result: 'asked', reasons: [], inputs: {}, contentDigest: 'g1', decidedAt: '2026-12-05T12:00:00.000Z',
  }),
  Card: rec('Card', {
    id: 'card-1', kind: 'ask', decisionId: 'dec-1', decisionRevision: 1, billIds: ['B1'], occurrences: ['occ-B1-1'],
    cycleRevisions: { 'occ-B1-1': 1 }, hostFingerprints: {}, actions: ['record'], state: 'open',
    wording: { reasonCode: 'rc-test', params: {} },
  }),
  CompletedCheck: rec('CompletedCheck', {
    id: 'cc-1', accountId: 'acc-1', generation: 3,
    senders: [{ bindingId: 'bind-1', revision: 1, from: '2026-11-05T00:00:00.000Z', through: '2026-12-05T00:00:00.000Z' }],
    historyFrom: '2026-11-05T00:00:00.000Z', historyTo: '2026-12-05T00:00:00.000Z', cutoffAt: '2026-12-04T23:59:00.000Z',
    clockSkewMs: 0, spamIncluded: false, allPagesFetched: true, gaps: [], bindingVersion: 'bv-1', rulesVersion: 'rules-test-1',
    completedAt: '2026-12-05T08:02:00.000Z',
  }),
  DkimKeyCache: rec('DkimKeyCache', {
    domain: 'power.example', selector: 's1', algorithm: 'rsa', publicKey: 'pk-1', keySizeBits: 2048, dnssecAd: true,
    fetchedAt: '2026-12-05T08:00:00.000Z', expiresAt: '2026-12-06T08:00:00.000Z',
  }),
  ProcessedMessage: rec('ProcessedMessage', { accountId: 'acc-1', providerMessageId: 'pm-100', location: 'inbox', processedAt: '2026-12-05T08:00:00.000Z' }),
  DirectoryVersion: rec('DirectoryVersion', {
    id: 'dv-1', version: 5, digest: 'dd-1', signature: 'dsig-1', installedAt: '2026-12-02T00:00:00.000Z', source: 'bundled',
    complete: true, templateDigests: [], closuresAdded: [], closuresRemoved: [],
  }),
  FreshnessStamp: rec('FreshnessStamp', {
    id: 'fs-1', sequence: 7, activeVersion: 12, fileDigest: 'fd-1', issuedAt: '2026-12-04T00:00:00.000Z', autoOn: true,
    minimumAppVersion: '1.0.0', signature: 'sig-1', fetchedAt: '2026-12-04T00:01:00.000Z',
  }),
  EmailFingerprint: rec('EmailFingerprint', { keyedDigest: 'kd-1', rejected: false }),
  DisconnectOperation: rec('DisconnectOperation', { id: 'do-1', accountId: 'acc-1', generation: 3, grantRef: 'grant-1', reason: 'user' }),
  CycleState: csO11,
  MonitoringEvent: rec('MonitoringEvent', {
    effectId: 'eff-1', seq: 1, kind: 'payment_confirmed', priority: 'low', billId: 'B1', decisionId: 'dec-1',
    createdAt: '2026-11-25T12:00:00.000Z',
  }),
  ReadLogEntry: rec('ReadLogEntry', { id: 'rl-1', billId: 'B1', reasonCode: 'rc-test', params: {}, at: '2026-12-05T08:01:00.000Z' }),
  BillEmailState: rec('BillEmailState', { billId: 'B1', emailRevision: 1 }),
  PageCheckpoint: rec('PageCheckpoint', {
    id: 'pc-1', accountId: 'acc-1', generation: 3, searchKey: 'sk-1', messageIds: [], savedAt: '2026-12-05T08:00:00.000Z',
  }),
};

/**
 * For each kind with a typed nested object: its encoded minimal literal with one unknown field added
 * inside that object (an optional nested object is added, with the stray field).
 */
const NESTED: Partial<Record<RecordKind, (e: Json) => Json>> = {
  BillEmailBinding: (e) => ({ ...e, offers: { ...(e['offers'] as Json), extra: 1 } }),
  Observation: (e) => ({ ...e, discoveredVia: { ...(e['discoveredVia'] as Json), extra: 1 } }),
  Claim: (e) => ({ ...e, amounts: [{ ...((e['amounts'] as Json[])[0] as Json), extra: 1 }] }),
  PendingManualPayment: (e) => ({ ...e, result: { paymentId: 'pay-host-1', extra: 1 } }),
  Decision: (e) => ({ ...e, subject: { ...(e['subject'] as Json), extra: 1 } }),
  Card: (e) => ({ ...e, wording: { ...(e['wording'] as Json), extra: 1 } }),
  CompletedCheck: (e) => ({ ...e, senders: [{ ...((e['senders'] as Json[])[0] as Json), extra: 1 }] }),
  CycleState: (e) => ({ ...e, expected: { amountCents: 7500, basis: 'statement', decisionId: null, extra: 1 } }),
};

describe('[logic] record codecs', () => {
  // ----- S-01 ---------------------------------------------------------------------------------------

  it('[S-01] R1 EmailAccount round-trips; absent optionals stay absent and generation stays the number 3', () => {
    const v = roundTrip('EmailAccount', R1);
    for (const k of ['sendAsRefreshedAt', 'historyCursor', 'searchOwedFrom']) expect(has(v, k)).toBe(false);
    expect(v.generation).toBe(3);
  });

  it('[S-01] R2 EmailAccount with its three optionals round-trips with identical strings', () => {
    const v = roundTrip('EmailAccount', R2);
    expect([v.sendAsRefreshedAt, v.historyCursor, v.searchOwedFrom])
      .toEqual(['2026-12-02T10:00:00.000Z', '4821', '2026-12-03T00:00:00.000Z']);
  });

  it('[S-01] R3 BillEmailBinding round-trips; nested objects, false and absent optionals survive', () => {
    const v = roundTrip('BillEmailBinding', R3);
    expect(v.subjectPatterns[0]).toStrictEqual({ role: 'receipt', text: 'payment received' });
    expect(v.statementLabel?.confirmed).toBe(false);
    expect(v.demotedCyclesLeft).toBe(2);
    expect(v.offers.usualRange).toBe('unoffered');
    expect(has(v, 'learnedPosition')).toBe(false);
  });

  it('[S-01] R4 Observation round-trips with its embedded Verdict', () => {
    const v = roundTrip('Observation', R4);
    expect(v.verdict).toStrictEqual(R4.verdict);
    expect(v.verdict.decidingSignature?.dnssecAd).toBe(true);
    expect(has(v.copyKeys, 'messageId')).toBe(false);
    expect(v.verdict.verifiedSigners).toHaveLength(1);
    expect(has(v, 'deferredReason')).toBe(false);
    expect(has(v, 'setAsideReason')).toBe(false);
  });

  it('[S-01] R5 Claim round-trips its amounts array in order, with integer cents', () => {
    const v = roundTrip('Claim', R5);
    expect(v.amounts).toHaveLength(2);
    expect(v.amounts.map((a) => a.amountCents)).toEqual([12000, 3500]);
    expect(v.amounts.every((a) => Number.isInteger(a.amountCents))).toBe(true);
    expect(v.amounts[0]?.currency).toBe('usd');
    expect(has(v, 'attemptId')).toBe(false);
  });

  it("[S-01] R6 CycleState round-trips; null stays null, 0 and '' survive", () => {
    const v = roundTrip('CycleState', R6);
    expect(has(v.expected, 'decisionId')).toBe(true);
    expect(v.expected?.decisionId).toBeNull();
    expect(v.settledAmount?.decisionId).toBeNull();
    expect(v.openRedacted?.paymentsToCheck).toEqual(['pay-host-1']);
    expect(v.cycleRevision).toBe(0);
    expect(v.planDigest).toBe('');
  });

  it('[S-01] R7 PendingManualPayment round-trips; null decisionId and an empty array are kept', () => {
    const v = roundTrip('PendingManualPayment', R7);
    expect(has(v, 'decisionId')).toBe(true);
    expect(v.decisionId).toBeNull();
    expect(has(v, 'result')).toBe(false);
    expect(v.countedEmailPayments).toEqual([]);
  });

  it('[S-01] R8 StoreMeta round-trips; idCounters keeps the key whose value is 0', () => {
    const e = encodeMeta(R8);
    const v = decodeMeta(e);
    expect(v).toStrictEqual(R8);
    expect(has(v.idCounters, 'Allocation')).toBe(true);
    expect(v.idCounters.Allocation).toBe(0);
    expect(v.schemaVersion).toBe(1);
    expect(stableStringify(parsed(encodeMeta(v)))).toBe(stableStringify(parsed(e)));
  });

  // ----- S-02 ---------------------------------------------------------------------------------------

  const refusals: readonly (readonly [string, RecordKind, () => Json])[] = [
    ['U1 EmailAccount top-level extraField', 'EmailAccount', () => ({ ...parsed(encode('EmailAccount', R1)), extraField: 'x' })],
    ['U2 BillEmailBinding top-level notes', 'BillEmailBinding', () => ({ ...parsed(encode('BillEmailBinding', R3)), notes: 'hello' })],
    ['U3 Observation verdict.confidence', 'Observation', () => {
      const e = parsed(encode('Observation', R4));
      return { ...e, verdict: { ...(e['verdict'] as Json), confidence: 0.9 } };
    }],
    ['U4 Claim amounts[0].rounded', 'Claim', () => {
      const e = parsed(encode('Claim', R5));
      const amounts = e['amounts'] as Json[];
      return { ...e, amounts: [{ ...(amounts[0] as Json), rounded: true }, ...amounts.slice(1)] };
    }],
    ['U5 CycleState expected.foo', 'CycleState', () => {
      const e = parsed(encode('CycleState', R6));
      return { ...e, expected: { ...(e['expected'] as Json), foo: 1 } };
    }],
    ['U6 PendingManualPayment top-level state2', 'PendingManualPayment', () => ({
      ...parsed(encode('PendingManualPayment', R7)), state2: 'saving',
    })],
  ];

  for (const [label, kind, input] of refusals) {
    it(`[S-02] ${label} is refused with a returned unknown_field error, not a throw, and the input is not mutated`, () => {
      const value = input();
      const before = clone(value);
      const outcome = attempt(() => decode(kind, value));
      expect(outcome.threw).toBe(false);
      expect(outcome.result).toMatchObject({ ok: false, error: { code: 'unknown_field' } });
      expect(has(outcome.result, 'value')).toBe(false);
      expect(value).toStrictEqual(before);
    });
  }

  it('[S-02] U7 StoreMeta top-level schemaVersions is refused with a returned unknown_field error, not a throw', () => {
    // StoreMeta has no RecordKind for `decode`: its value decoder is decodeMetaValue (decodeMeta reads stored text).
    const value = { ...parsed(encodeMeta(R8)), schemaVersions: 1 };
    const before = clone(value);
    const outcome = attempt(() => decodeMetaValue(value));
    expect(outcome.threw).toBe(false);
    expect(outcome.result).toMatchObject({ ok: false, error: { code: 'unknown_field' } });
    expect(value).toStrictEqual(before);
  });

  it('[S-02] U8 EmailAccount with generation renamed to generations is refused (unknown_field or missing_field)', () => {
    const e = parsed(encode('EmailAccount', R1));
    const { generation, ...rest } = e;
    const value = { ...rest, generations: generation };
    const outcome = attempt(() => decode('EmailAccount', value));
    expect(outcome.threw).toBe(false);
    expect(outcome.result).toMatchObject({ ok: false });
    const code = (outcome.result as { error?: { code?: string } }).error?.code;
    expect(['unknown_field', 'missing_field']).toContain(code);
  });

  it('[S-02] U9 R1 unchanged, and U1 without its extra field, decode to acc-1', () => {
    expect(decode('EmailAccount', parsed(encode('EmailAccount', R1)))).toStrictEqual({ ok: true, value: R1 });
    const { extraField: _dropped, ...u1Minus } = { ...parsed(encode('EmailAccount', R1)), extraField: 'x' };
    expect(decode('EmailAccount', u1Minus)).toStrictEqual({ ok: true, value: R1 });
  });

  // ----- Every record kind --------------------------------------------------------------------------

  it('[codec] the minimal literals cover exactly RECORD_KINDS', () => {
    expect(Object.keys(MINIMAL).sort()).toEqual([...RECORD_KINDS].sort());
  });

  for (const kind of RECORD_KINDS) {
    it(`[codec] ${kind}: a minimal literal round-trips through encode and decode unchanged`, () => {
      roundTrip(kind, MINIMAL[kind]);
    });

    it(`[codec] ${kind}: an unknown top-level field is refused with unknown_field`, () => {
      const value = { ...parsed(encode(kind, MINIMAL[kind])), unexpectedField: 'x' };
      const outcome = attempt(() => decode(kind, value));
      expect(outcome.threw).toBe(false);
      expect(outcome.result).toMatchObject({ ok: false, error: { code: 'unknown_field' } });
    });

    const nested = NESTED[kind];
    if (nested !== undefined) {
      it(`[codec] ${kind}: an unknown field inside a nested object is refused with unknown_field`, () => {
        const value = nested(parsed(encode(kind, MINIMAL[kind])));
        const outcome = attempt(() => decode(kind, value));
        expect(outcome.threw).toBe(false);
        expect(outcome.result).toMatchObject({ ok: false, error: { code: 'unknown_field' } });
      });
    }
  }

  it('[codec] StoreMeta: encodeMeta and decodeMeta round-trip unchanged', () => {
    const meta: StoreMeta = {
      identitySalt: 'salt-2', storeNonce: 'nonce-2', eventSeq: 4, storeEpoch: 1, schemaVersion: 1, installationId: 'inst-2',
      idCounters: {},
    };
    expect(decodeMeta(encodeMeta(meta))).toStrictEqual(meta);
    expect(decodeMeta(encodeMeta(R8))).toStrictEqual(R8);
  });
});

describe('[logic] C18-12: what a cycle keeps of the figures it was given round-trips, each field by itself', () => {
  const O = 'bill-A@2026-10-07';
  const bare = csO11 as CycleState;
  const fields: [name: string, more: Partial<CycleState>][] = [
    ['expected.asOf', { expected: { amountCents: 7500, basis: 'statement', decisionId: null, asOf: '2026-10-01' } }],
    ['minimumDue.asOf', { minimumDue: { amountCents: 2500, decisionId: null, asOf: '2026-10-01' } }],
    ['shownOwed', { shownOwed: [{ amountCents: 2000, asOf: '2026-11-01' }, { amountCents: 2000, asOf: '2026-11-02', sent: true, undated: true }] }],
    ['ownStated', { ownStated: [{ amountCents: 0, asOf: '2026-10-08' }, { amountCents: 10000, asOf: '2026-10-12', sent: true }, { amountCents: 3000 }] }],
    ['ownStated, empty', { ownStated: [] }],
    ['credits', { credits: [{ id: 'c-1', on: '2026-10-05' }, { id: 'c-2', on: '2026-10-06', amountCents: 4000, number: 'R-7', shared: true, answered: 'still_paid' }] }],
    ['answered', { answered: { amountCents: 0, on: '2026-10-09', counted: ['att-1', 'pay-1'], read: [0, 3000] } }],
    ['answered, with the least and the most', { answered: { amountCents: 1000, on: '2026-10-09', counted: [], read: [], least: 4000, most: 6000 } }],
  ];
  it.each(fields)('[codec] %s', (_name, more) => {
    const v = { ...bare, occurrence: O, ...more };
    const back = roundTrip('CycleState', v);
    expect(back).toEqual(v);
    // An absent optional stays absent.
    const absent = ['shownOwed', 'ownStated', 'credits', 'answered'].filter((k) => !(k in v));
    expect(absent.filter((k) => k in (back as object))).toEqual([]);
  });

  it.each([
    ['a past-due amount with no day', { shownOwed: [{ amountCents: 2000 }] }],
    ['a figure marked `sent: false`', { ownStated: [{ amountCents: 0, asOf: '2026-10-08', sent: false }] }],
    ['a refund answered otherwise', { credits: [{ id: 'c-1', on: '2026-10-05', answered: 'maybe' }] }],
    ['an answer that names no payments counted', { answered: { amountCents: 0, on: '2026-10-09', read: [] } }],
    ['an unknown field in an answer', { answered: { amountCents: 0, on: '2026-10-09', counted: [], read: [], note: 'x' } }],
  ])('[codec] refuses %s', (_name, more) => {
    const wire = { ...parsed(encode('CycleState', bare)), ...more };
    expect(decode('CycleState', parsed(encode('CycleState', bare)))).toMatchObject({ ok: true });
    expect(decode('CycleState', wire)).toMatchObject({ ok: false });
  });

  it('[codec] a balance question and its three answers', () => {
    const card = { ...MINIMAL.Card, kind: 'balance_check', actions: ['still_paid', 'balance_is', 'not_yet'], wording: { reasonCode: 'balance_unconfirmed', params: { at_least: 0, at_most: 10000 } } };
    expect(decode('Card', parsed(encode('Card', card as RecordOf<'Card'>)))).toStrictEqual({ ok: true, value: card });
  });
});
