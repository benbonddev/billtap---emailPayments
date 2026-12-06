import { displace } from '../displace';
import { allocation, attempt, cycleState, hostBill, occurrence } from './fixturesB';
import { write } from './probeLib';
const OA = 'bill-A@2026-10-15'; const CS2 = 'bill-A@2026-11-10'; const OB = 'bill-A@2026-11-12';
it('order sensitivity of displace pickers', () => {
  const out: unknown[] = [];
  for (const allocOrder of ['al1_first', 'al2_first']) for (const readOrder of ['A_B', 'B_A']) {
    const a1 = allocation('al-1', 'att-1', CS2, 6000); const a2 = allocation('al-2', 'att-2', CS2, 2000);
    const occs = readOrder === 'A_B' ? [occurrence(OA, { owedCents: 10000, remainingCents: 10000 }), occurrence(OB, { owedCents: 10000, remainingCents: 10000 })] : [occurrence(OB, { owedCents: 10000, remainingCents: 10000 }), occurrence(OA, { owedCents: 10000, remainingCents: 10000 })];
    const plan = displace({
      cycles: [cycleState(CS2, { expected: { amountCents: 10000, basis: 'statement', decisionId: 'd' } })],
      allocations: allocOrder === 'al1_first' ? [a1, a2] : [a2, a1], attempts: [attempt('att-1', 6000, '2026-10-18'), attempt('att-2', 2000, '2026-10-19')],
      watchRead: [hostBill(occs)], window: { from: '2026-09-15', through: '2026-11-19' }, today: '2026-10-22', now: '2026-10-22T16:00:00.000Z',
    });
    out.push({ allocOrder, readOrder, proposals: plan.proposals.map((p) => ({ att: (p.subject as { attemptId: string }).attemptId, kinds: p.changes.map((c) => c.kind), cardOcc: p.cards[0]?.occurrences, opts: p.cards[0]?.options?.map((o) => o.occurrence) })) });
  }
  write('m03_order', out);
});
