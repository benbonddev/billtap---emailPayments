// The store kernel's behaviour beyond the settled scenarios (review cycle 1 of S2): removals,
// store-managed fields, the finalizer's input and failure, the monitoring sequence and store epoch,
// closing, writer misuse and canonical map encoding.

import { memoryStoreFactory, noopFinalizer, recordingFinalizer, seededRandom } from '../../testing/storeSuite';
import { decode, encode } from '../../records/codec';
import type { Allocation, CardRecord, CycleState, PaymentAttempt } from '../../records/records';
import type { EmailStore, Finalizer, StoreWriter } from '../port';

const T = '2026-11-25T12:00:00.000Z';
const open = (finalize: Finalizer = noopFinalizer): Promise<EmailStore> =>
  memoryStoreFactory({ installationId: 'inst-1', random: seededRandom(7), finalize });

const cycle = (occurrence: string, billId = 'B1'): CycleState => ({
  occurrence, billId, dueDate: '2026-12-01', closedRedacted: false, cycleRevision: 0, planRevision: 0, planDigest: '',
});
const attempt = (id: string): PaymentAttempt => ({
  id, billId: 'B1', revision: 0, bindingRevision: 1, amountCents: 5000, effectiveDate: '2026-11-25', source: 'reported',
  lifecycle: 'accepted', evidenceIds: [],
});
const allocation = (id: string, attemptId: string, occurrence: string): Allocation => ({
  id, billId: 'B1', attemptId, occurrence, amountCents: 5000,
});
const card = (id: string, cycleRevisions: Record<string, number>): CardRecord => ({
  id, kind: 'ask', decisionId: 'd-1', decisionRevision: 1, billIds: ['B1'], occurrences: Object.keys(cycleRevisions).sort(),
  cycleRevisions, hostFingerprints: {}, actions: ['record', 'reject'], state: 'open', wording: { reasonCode: 'r', params: {} },
});

async function commit(store: EmailStore, fn: (w: StoreWriter) => Promise<void>): Promise<void> {
  const result = await store.transact({ bills: [] }, [], fn);
  expect(result.kind).toBe('committed');
}

const read = <T>(store: EmailStore, fn: (r: StoreWriter) => Promise<T>): Promise<T> => store.read(fn as never);

async function seed(store: EmailStore): Promise<void> {
  await commit(store, async (w) => {
    await w.put('CycleState', cycle('occ-1'));
    await w.put('PaymentAttempt', attempt('pa-1'));
    await w.put('Allocation', allocation('al-1', 'pa-1', 'occ-1'));
  });
  // Raise both revisions a few times, so a reset to the starting values would show.
  for (let i = 0; i < 3; i++) {
    await commit(store, async (w) => {
      const c = (await w.get('CycleState', 'occ-1')) as CycleState;
      await w.put('CycleState', { ...c, holdEndsAt: `2026-12-0${i + 2}T12:00:00.000Z` });
      const a = (await w.get('PaymentAttempt', 'pa-1')) as PaymentAttempt;
      await w.put('PaymentAttempt', { ...a, amountCents: 5001 + i });
    });
  }
}

describe('[memory-store] store kernel', () => {
  it('[logic] each change raises the attempt revision once from 1', async () => {
    const store = await open();
    await seed(store);
    expect((await read(store, async (r) => r.get('PaymentAttempt', 'pa-1')))?.revision).toBe(4);
  });

  it('[logic] remove then put back unchanged raises nothing and keeps the managed revisions', async () => {
    const store = await open();
    await seed(store);
    const before = await read(store, async (r) => [await r.get('CycleState', 'occ-1'), await r.get('PaymentAttempt', 'pa-1'), await r.get('BillEmailState', 'B1')]);
    await commit(store, async (w) => {
      const c = (await w.get('CycleState', 'occ-1')) as CycleState;
      const a = (await w.get('PaymentAttempt', 'pa-1')) as PaymentAttempt;
      await w.remove('CycleState', 'occ-1');
      await w.remove('PaymentAttempt', 'pa-1');
      await w.put('CycleState', { ...c, cycleRevision: 0, planRevision: 0 });
      await w.put('PaymentAttempt', { ...a, revision: 0 });
    });
    const after = await read(store, async (r) => [await r.get('CycleState', 'occ-1'), await r.get('PaymentAttempt', 'pa-1'), await r.get('BillEmailState', 'B1')]);
    expect(after).toEqual(before);
    expect((after[0] as CycleState).cycleRevision).toBe(4);
  });

  it('[logic] remove then put back changed raises each revision by one from the committed value', async () => {
    const store = await open();
    await seed(store);
    await commit(store, async (w) => {
      const c = (await w.get('CycleState', 'occ-1')) as CycleState;
      await w.remove('CycleState', 'occ-1');
      await w.put('CycleState', { ...c, closedBy: 'skipped' });
    });
    const c = await read(store, async (r) => r.get('CycleState', 'occ-1'));
    expect(c?.cycleRevision).toBe(5);
  });

  it('[logic] removing an allocation raises its bill and occurrence', async () => {
    const store = await open();
    await seed(store);
    await commit(store, async (w) => {
      await w.get('Allocation', 'al-1');
      await w.remove('Allocation', 'al-1');
    });
    const [c, b] = await read(store, async (r) => [await r.get('CycleState', 'occ-1'), await r.get('BillEmailState', 'B1')] as const);
    expect(c?.cycleRevision).toBe(5);
    expect(b?.emailRevision).toBe(5);
  });

  it('[logic] a cycle can be removed with its allocations and attempt in one commit', async () => {
    const store = await open();
    await seed(store);
    await commit(store, async (w) => {
      for (const [kind, key] of [['Allocation', 'al-1'], ['PaymentAttempt', 'pa-1'], ['CycleState', 'occ-1']] as const) {
        await w.get(kind, key);
        await w.remove(kind, key);
      }
    });
    expect(await read(store, async (r) => r.list('CycleState'))).toEqual([]);
  });

  it('[logic] a write that raises an occurrence with no CycleState is refused, and commits nothing', async () => {
    const store = await open();
    await expect(store.transact({ bills: [] }, [], async (w) => {
      await w.put('PaymentAttempt', attempt('pa-9'));
      await w.put('Allocation', allocation('al-9', 'pa-9', 'occ-none'));
    })).rejects.toThrow(/no CycleState/);
    expect(await read(store, async (r) => r.list('Allocation'))).toEqual([]);
  });

  it('[logic] the finalizer receives the raised revisions and every changed record', async () => {
    const recorder = recordingFinalizer();
    const store = await open(recorder.finalize);
    await seed(store);
    recorder.calls.length = 0;
    await commit(store, async (w) => {
      await w.put('Card', card('card-1', { 'occ-1': 4 }));
      const a = (await w.get('PaymentAttempt', 'pa-1')) as PaymentAttempt;
      await w.put('PaymentAttempt', { ...a, lifecycle: 'failed', endedOn: '2026-11-26' });
    });
    expect(recorder.calls).toHaveLength(1);
    const raised = recorder.calls[0];
    expect(raised?.bills).toEqual({ B1: 5 });
    expect(raised?.occurrences).toEqual({ 'occ-1': 5 });
    expect(raised?.attempts).toEqual({ 'pa-1': 5 });
    expect(raised?.changed).toEqual(expect.arrayContaining([{ kind: 'Card', key: 'card-1' }, { kind: 'PaymentAttempt', key: 'pa-1' }]));
  });

  it('[logic] a finalizer throw rejects the transaction and commits nothing', async () => {
    let fail = false;
    const store = await open(async () => {
      if (fail) throw new Error('finalizer failed');
    });
    await seed(store);
    const before = await read(store, async (r) => [await r.list('CycleState'), await r.meta()]);
    fail = true;
    await expect(store.transact({ bills: [] }, [], async (w) => {
      await w.newId('Card');
      await w.nextEventSeq();
      await w.put('Card', card('card-2', { 'occ-1': 4 }));
    })).rejects.toThrow('finalizer failed');
    expect(await read(store, async (r) => [await r.list('CycleState'), await r.meta()])).toEqual(before);
  });

  it('[logic] the monitoring sequence persists, never repeats, and rolls back with a failed transaction', async () => {
    const store = await open();
    const seqs: number[] = [];
    await commit(store, async (w) => {
      seqs.push(await w.nextEventSeq(), await w.nextEventSeq());
    });
    await expect(store.transact({ bills: [] }, [], async (w) => {
      seqs.push(await w.nextEventSeq());
      throw new Error('boom');
    })).rejects.toThrow('boom');
    await commit(store, async (w) => {
      seqs.push(await w.nextEventSeq());
    });
    expect(seqs).toEqual([1, 2, 3, 3]);
    expect((await read(store, async (r) => r.meta())).eventSeq).toBe(3);
  });

  it('[logic] raising the store epoch changes the identity salt and persists', async () => {
    const store = await open();
    const m0 = await read(store, async (r) => r.meta());
    await commit(store, async (w) => w.raiseStoreEpoch());
    const m1 = await read(store, async (r) => r.meta());
    expect(m1.storeEpoch).toBe(1);
    expect(m1.identitySalt).not.toBe(m0.identitySalt);
    expect(m1.storeNonce).toBe(m0.storeNonce);
  });

  it('[logic] a read of a fresh store writes nothing, and its nonce is kept by the first commit', async () => {
    const store = await open();
    const m0 = await read(store, async (r) => r.meta());
    await commit(store, async (w) => {
      await w.put('CycleState', cycle('occ-2'));
    });
    expect((await read(store, async (r) => r.meta())).storeNonce).toBe(m0.storeNonce);
    expect(m0.storeNonce).toMatch(/^[0-9a-f]{32}$/);
  });

  it('[logic] close lets queued operations finish and refuses later ones', async () => {
    const store = await open();
    const queued = store.transact({ bills: [] }, [], async (w) => {
      await w.put('CycleState', cycle('occ-3'));
    });
    const closing = store.close();
    await expect(queued).resolves.toMatchObject({ kind: 'committed' });
    await closing;
    await expect(store.read(async () => 1)).rejects.toThrow(/closed/);
  });

  it('[logic] a writer used after its transaction function returned is refused', async () => {
    const store = await open();
    let kept: StoreWriter | undefined;
    await commit(store, async (w) => {
      kept = w;
    });
    await expect((kept as StoreWriter).put('CycleState', cycle('occ-4'))).rejects.toThrow(/outside its transaction/);
  });

  it('[logic] a map written in another key order is an identical write', async () => {
    const store = await open();
    await seed(store);
    await commit(store, async (w) => {
      await w.put('Card', card('card-3', { 'occ-1': 4, 'occ-0': 1 }));
    });
    const b0 = (await read(store, async (r) => r.get('BillEmailState', 'B1')))?.emailRevision;
    await commit(store, async (w) => {
      await w.get('Card', 'card-3');
      await w.put('Card', card('card-3', { 'occ-0': 1, 'occ-1': 4 }));
    });
    expect((await read(store, async (r) => r.get('BillEmailState', 'B1')))?.emailRevision).toBe(b0);
  });

  it('[logic] a __proto__ key in a map is refused, not dropped', () => {
    const value = JSON.parse('{"id":"c","kind":"ask","decisionId":"d","decisionRevision":1,"billIds":[],"occurrences":[],"cycleRevisions":{"__proto__":1},"hostFingerprints":{},"actions":[],"state":"open","wording":{"reasonCode":"r","params":{}}}') as unknown;
    expect(decode('Card', value)).toMatchObject({ ok: false, error: { code: 'bad_value' } });
    void T;
  });
});

describe('[memory-store] store kernel: misuse and integrity (review cycle 2)', () => {
  it('[logic] a writer call not awaited inside fn fails the transaction and commits nothing', async () => {
    const store = await open();
    await seed(store);
    const before = await read(store, async (r) => r.get('PaymentAttempt', 'pa-1'));
    await expect(store.transact({ bills: [] }, [], async (w) => {
      const a = (await w.get('PaymentAttempt', 'pa-1')) as PaymentAttempt;
      void w.put('PaymentAttempt', { ...a, amountCents: 1 });
    })).rejects.toThrow(/unawaited/);
    expect(await read(store, async (r) => r.get('PaymentAttempt', 'pa-1'))).toEqual(before);
  });

  it('[logic] a CycleState cannot be removed while an allocation still names it', async () => {
    const store = await open();
    await seed(store);
    await expect(store.transact({ bills: [] }, [], async (w) => {
      await w.get('CycleState', 'occ-1');
      await w.remove('CycleState', 'occ-1');
    })).rejects.toThrow(/still name it/);
    const a = (await read(store, async (r) => r.get('PaymentAttempt', 'pa-1'))) as PaymentAttempt;
    await commit(store, async (w) => {
      await w.get('PaymentAttempt', 'pa-1');
      await w.put('PaymentAttempt', { ...a, lifecycle: 'failed', endedOn: '2026-11-27' });
    });
  });

  it('[logic] the finalizer sets plan fields but cannot lower a raised revision or write BillEmailState', async () => {
    let attemptLower = false;
    const store = await open(async (w, raised) => {
      for (const occurrence of Object.keys(raised.occurrences)) {
        const c = (await w.get('CycleState', occurrence)) as CycleState;
        await w.put('CycleState', { ...c, cycleRevision: 0, planRevision: c.planRevision + 1, planDigest: 'pd' });
      }
      if (attemptLower) await w.put('BillEmailState', { billId: 'B1', emailRevision: 0 });
    });
    await seed(store);
    const c = (await read(store, async (r) => r.get('CycleState', 'occ-1'))) as CycleState;
    expect(c.cycleRevision).toBe(4);
    expect(c.planRevision).toBe(4);
    expect(c.planDigest).toBe('pd');
    attemptLower = true;
    await expect(store.transact({ bills: [] }, [], async (w) => {
      const cs = (await w.get('CycleState', 'occ-1')) as CycleState;
      await w.put('CycleState', { ...cs, closedBy: 'skipped' });
    })).rejects.toThrow(/BillEmailState/);
  });

  it('[logic] a reader kept after its read is refused', async () => {
    const store = await open();
    let kept: unknown;
    await store.read(async (r) => {
      kept = r;
    });
    await expect((kept as StoreWriter).get('CycleState', 'occ-1')).rejects.toThrow(/outside its read/);
  });

  it('[logic] a composite key part containing U+0000 is refused', async () => {
    const store = await open();
    await expect(store.transact({ bills: [] }, [], async (w) => {
      await w.put('ProcessedMessage', { accountId: 'a\u0000b', providerMessageId: 'c', location: 'inbox', processedAt: T });
    })).rejects.toThrow(RangeError);
  });
});

describe('[memory-store] store kernel: monotonic and canonical (review cycle 3)', () => {
  it('[logic] a cycle removed and created again starts above its last revisions', async () => {
    const store = await open(async (w, raised) => {
      for (const occurrence of Object.keys(raised.occurrences)) {
        const c = (await w.get('CycleState', occurrence)) as CycleState;
        await w.put('CycleState', { ...c, planRevision: c.planRevision + 1 });
      }
    });
    await commit(store, async (w) => w.put('CycleState', cycle('occ-9')));
    for (let i = 0; i < 2; i++) {
      await commit(store, async (w) => {
        const c = (await w.get('CycleState', 'occ-9')) as CycleState;
        await w.put('CycleState', { ...c, holdEndsAt: `2026-12-0${i + 2}T12:00:00.000Z` });
      });
    }
    const gone = (await read(store, async (r) => r.get('CycleState', 'occ-9'))) as CycleState;
    expect([gone.cycleRevision, gone.planRevision]).toEqual([3, 3]);
    await commit(store, async (w) => {
      await w.get('CycleState', 'occ-9');
      await w.remove('CycleState', 'occ-9');
    });
    await commit(store, async (w) => w.put('CycleState', cycle('occ-9')));
    const again = (await read(store, async (r) => r.get('CycleState', 'occ-9'))) as CycleState;
    expect(again.cycleRevision).toBe(4);
    expect(again.planRevision).toBe(4);
  });

  it('[logic] an instant in another spelling of the same moment is an identical write, stored canonically', async () => {
    const store = await open();
    await commit(store, async (w) => w.put('CycleState', { ...cycle('occ-8'), holdEndsAt: '2026-12-05T10:00:00Z' }));
    const stored = (await read(store, async (r) => r.get('CycleState', 'occ-8'))) as CycleState;
    expect(stored.holdEndsAt).toBe('2026-12-05T10:00:00.000Z');
    const b0 = (await read(store, async (r) => r.get('BillEmailState', 'B1')))?.emailRevision;
    await commit(store, async (w) => {
      const c = (await w.get('CycleState', 'occ-8')) as CycleState;
      await w.put('CycleState', { ...c, holdEndsAt: '2026-12-05T10:00:00.0Z' });
    });
    expect((await read(store, async (r) => r.get('BillEmailState', 'B1')))?.emailRevision).toBe(b0);
  });

  it('[logic] the finalizer may not change anything but cards and plan fields', async () => {
    let bad: 'content' | 'attempt' | null = null;
    const store = await open(async (w, raised) => {
      for (const occurrence of Object.keys(raised.occurrences)) {
        const c = (await w.get('CycleState', occurrence)) as CycleState;
        if (bad === 'content') await w.put('CycleState', { ...c, closedBy: 'skipped' });
      }
      if (bad === 'attempt') {
        const a = (await w.get('PaymentAttempt', 'pa-1')) as PaymentAttempt;
        await w.put('PaymentAttempt', { ...a, amountCents: 1 });
      }
    });
    await seed(store);
    for (const kind of ['content', 'attempt'] as const) {
      bad = kind;
      await expect(store.transact({ bills: [] }, [], async (w) => {
        const c = (await w.get('CycleState', 'occ-1')) as CycleState;
        await w.put('CycleState', { ...c, holdEndsAt: '2026-12-09T12:00:00.000Z' });
      })).rejects.toThrow(/finalizer may/);
    }
  });

  it('[logic] a sender field change alone raises the open cycles', async () => {
    const store = await open();
    const binding = {
      id: 'bind-1', billId: 'B1', accountId: 'acc-1', revision: 1, kind: 'biller' as const, senderDomain: 'a.example',
      signingDomains: ['a.example'], subjectPatterns: [], ignoreSubjects: [], positionCandidates: [], statementSeen: false,
      probation: false, boundBy: 'user' as const, autoLevel: 'ask' as const, assumeAutopay: false, rangeIsWholeBill: false,
      demotedCyclesLeft: 0 as const, consecutiveMisses: 0, status: 'active' as const,
      offers: { assumeAutopay: 'unoffered' as const, usualRange: 'unoffered' as const },
    };
    await commit(store, async (w) => {
      await w.put('BillEmailBinding', binding);
      await w.put('CycleState', cycle('occ-7'));
    });
    await commit(store, async (w) => {
      await w.get('BillEmailBinding', 'bind-1');
      await w.put('BillEmailBinding', { ...binding, senderDomain: 'b.example' });
    });
    expect((await read(store, async (r) => r.get('CycleState', 'occ-7')))?.cycleRevision).toBe(2);
  });

  it('[logic] a reader cannot change the store meta it is given', async () => {
    const store = await open();
    await commit(store, async (w) => {
      await w.newId('Card');
    });
    await store.read(async (r) => {
      const m = await r.meta();
      (m.idCounters as Record<string, number>).Card = 0;
    });
    let id = '';
    await commit(store, async (w) => {
      id = await w.newId('Card');
    });
    expect(id).toBe('inst-1:Card:2');
  });
});

describe('[memory-store] store kernel: review cycle 4', () => {
  it('[logic] an array with a hole is refused by the codec, never written as null', () => {
    // eslint-disable-next-line no-sparse-arrays
    const holed = [, 'ev'] as unknown as string[];
    expect(() => encode('PaymentAttempt', { ...attempt('pa-h'), evidenceIds: holed })).toThrow(/bad_value/);
    expect(decode('Decision', { inputs: [1, , 2] })).toMatchObject({ ok: false });
  });

  it('[logic] the finalizer may not create a card, change what it says, or reopen it', async () => {
    let attemptKind: 'create' | 'wording' | 'reopen' | 'stamp' = 'stamp';
    const store = await open(async (w) => {
      const c = await w.get('Card', 'card-f');
      if (attemptKind === 'create') await w.put('Card', card('card-new', { 'occ-1': 1 }));
      if (c === undefined) return;
      if (attemptKind === 'wording') await w.put('Card', { ...c, wording: { reasonCode: 'other', params: {} } });
      if (attemptKind === 'reopen') await w.put('Card', { ...c, state: 'open' });
      if (attemptKind === 'stamp') await w.put('Card', { ...c, cycleRevisions: { 'occ-1': (c.cycleRevisions['occ-1'] ?? 0) + 1 } });
    });
    await seed(store);
    await commit(store, async (w) => w.put('Card', { ...card('card-f', { 'occ-1': 1 }), state: 'answered' }));
    for (const kind of ['create', 'wording', 'reopen', 'stamp'] as const) {
      attemptKind = kind;
      await expect(store.transact({ bills: [] }, [], async (w) => {
        const c = (await w.get('CycleState', 'occ-1')) as CycleState;
        await w.put('CycleState', { ...c, holdEndsAt: '2026-12-09T12:00:00.000Z' });
      })).rejects.toThrow(/finalizer may/);
    }
  });

  it('[logic] occurrence keys named like Object.prototype members work with cycle floors', async () => {
    const store = await open();
    await commit(store, async (w) => w.put('CycleState', cycle('occ-x')));
    await commit(store, async (w) => {
      await w.get('CycleState', 'occ-x');
      await w.remove('CycleState', 'occ-x');
    });
    for (const key of ['constructor', 'toString', 'hasOwnProperty']) {
      await commit(store, async (w) => w.put('CycleState', cycle(key)));
      expect((await read(store, async (r) => r.get('CycleState', key)))?.cycleRevision).toBe(1);
    }
    await expect(store.transact({ bills: [] }, [], async (w) => w.put('CycleState', cycle('__proto__')))).rejects.toThrow(RangeError);
  });

  it('[logic] moving a binding to another bill raises both bills\' open cycles', async () => {
    const store = await open();
    const binding = {
      id: 'bind-m', billId: 'B1', accountId: 'acc-1', revision: 1, kind: 'biller' as const, senderDomain: 'a.example',
      signingDomains: ['a.example'], subjectPatterns: [], ignoreSubjects: [], positionCandidates: [], statementSeen: false,
      probation: false, boundBy: 'user' as const, autoLevel: 'ask' as const, assumeAutopay: false, rangeIsWholeBill: false,
      demotedCyclesLeft: 0 as const, consecutiveMisses: 0, status: 'active' as const,
      offers: { assumeAutopay: 'unoffered' as const, usualRange: 'unoffered' as const },
    };
    await commit(store, async (w) => {
      await w.put('BillEmailBinding', binding);
      await w.put('CycleState', cycle('o-b1', 'B1'));
      await w.put('CycleState', cycle('o-b2', 'B2'));
    });
    await commit(store, async (w) => {
      await w.get('BillEmailBinding', 'bind-m');
      await w.put('BillEmailBinding', { ...binding, billId: 'B2' });
    });
    const [c1, c2] = await read(store, async (r) => [await r.get('CycleState', 'o-b1'), await r.get('CycleState', 'o-b2')]);
    expect([c1?.cycleRevision, c2?.cycleRevision]).toEqual([2, 2]);
  });
});

describe('[memory-store] store kernel: review cycle 5', () => {
  it('[logic] adding evidence to an attempt raises it; stripping evidence does not', async () => {
    const store = await open();
    await seed(store);
    await commit(store, async (w) => {
      const a = (await w.get('PaymentAttempt', 'pa-1')) as PaymentAttempt;
      await w.put('PaymentAttempt', { ...a, evidenceIds: ['ev-1'] });
    });
    expect((await read(store, async (r) => r.get('PaymentAttempt', 'pa-1')))?.revision).toBe(5);
    await commit(store, async (w) => {
      const a = (await w.get('PaymentAttempt', 'pa-1')) as PaymentAttempt;
      await w.put('PaymentAttempt', { ...a, evidenceIds: [] });
    });
    expect((await read(store, async (r) => r.get('PaymentAttempt', 'pa-1')))?.revision).toBe(5);
  });

  it('[logic] the finalizer may not lower a plan revision', async () => {
    let lower = false;
    const store = await open(async (w, raised) => {
      for (const occurrence of Object.keys(raised.occurrences)) {
        const c = (await w.get('CycleState', occurrence)) as CycleState;
        await w.put('CycleState', { ...c, planRevision: lower ? 0 : c.planRevision + 1 });
      }
    });
    await seed(store);
    lower = true;
    await expect(store.transact({ bills: [] }, [], async (w) => {
      const c = (await w.get('CycleState', 'occ-1')) as CycleState;
      await w.put('CycleState', { ...c, holdEndsAt: '2026-12-09T12:00:00.000Z' });
    })).rejects.toThrow(/plan revision/);
  });
});
