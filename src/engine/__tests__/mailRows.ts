// Plays a row of emails and of the user's steps through `decide` (S-88, S-89), and says what each email did.

import { combinedOf } from '../combine';
import type { EngineState } from '../types';
import { figures, lettersIn, lettersOf, monthsNamed, opening, parseSteps, playAsking } from './balanceRows';
import type { Months, Played } from './balanceRows';
import type { MoreRow } from './rowsS88';

export type Kind = MoreRow['kinds'][number];
export const monthsOf = (row: MoreRow): Months => row.weekly ?? monthsNamed(row.events, 'M');

/** Plays a row, each email decided from the records the ones before it left. */
export function read(row: MoreRow, kind: Kind): Played[] {
  const months = monthsOf(row);
  let state = opening({ months, kind, ...(row.card === undefined ? {} : { card: row.card }), ...(row.weekly === undefined ? {} : { weekly: true }) });
  return parseSteps(row.events).map((step) => {
    const played = playAsking(state, step, months);
    state = played.state;
    return played;
  });
}
export const last = <T>(list: readonly T[]): T => list[list.length - 1] as T;
export const owes = (row: MoreRow, s: EngineState, want: string): string => figures(s, monthsOf(row), lettersIn(want));
export const counts = (row: MoreRow, s: EngineState): number => combinedOf(lettersOf(s, monthsOf(row)).get('K') as string, s)?.countedPayments.length ?? -1;
/** The questions an email asks about a payment. */
export const questions = (p: Played): string[] => p.proposals.flatMap((x) => x.cards).map((c) => c.kind).filter((k) => k !== 'payment_row' && k !== 'balance_check');

/** What an email did: it asks about a payment and records none; it reopened a month; it tells something; or it is silent. */
export function did(p: Played): string {
  const events = p.proposals.flatMap((x) => x.effects);
  const records = p.proposals.flatMap((x) => x.changes).some((c) => c.kind === 'create_attempt' || c.kind === 'put_overlay');
  if (questions(p).length > 0) return records ? 'asks and records' : 'asks';
  if (p.proposals.some((x) => x.outcome === 'reopen') && events.some((e) => e.priority === 'high')) return 'reopened';
  return events.some((e) => e.priority !== 'silent') ? 'tells' : 'silent';
}
