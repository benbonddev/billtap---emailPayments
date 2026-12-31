// The seam of B3 (C12, "The seam"): a view of a month and the engine's own reading of it say the same. The hand-over is a
// parameter, so S6 checks its `cycleViews` with the same histories.

import { stableStringify } from '../../core/digest';
import type { EmailCycleView } from '../../app/types';
import { emailDerived, readEmailDerived } from '../../core/emailDerived';
import type { EngineState } from '../types';
import { combineCycle, combinedOf, cycleFacts, findOccurrence } from '../combine';
import { toView } from './fixturesB';

/** How the records become the view that BillTap's reader is given. */
export type HandOver = (state: EngineState, key: string) => EmailCycleView;

/** The hand-over B3 describes: every field `cycleFacts` works out, each entry whole. */
export const asB3Says: HandOver = (state, key) => toView(cycleFacts(key, state));

/** The months of a state whose view gives another `CombinedCycle` than the engine has, or a pair that is no question. */
export function disagreements(state: EngineState, handOver: HandOver): string[] {
  return state.host.flatMap((b) => b.occurrences).flatMap(({ key }) => {
    const engine = combinedOf(key, state);
    const view = readEmailDerived(combineCycle(findOccurrence(state, key)!.occurrence, emailDerived(handOver(state, key))));
    if (engine === undefined || stableStringify(view) !== stableStringify(engine)) return [`${key}: ${view.atLeastCents ?? ''}|${view.remainingCents}, not ${engine?.atLeastCents ?? ''}|${engine?.remainingCents}`];
    return engine.atLeastCents !== undefined && (engine.settled || engine.atLeastCents >= engine.remainingCents) ? [`${key}: two figures that ask nothing`] : [];
  });
}
