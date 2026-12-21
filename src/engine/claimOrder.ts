import type { Claim } from '../records/records';

/** The rank of a claim kind in 03's order (statement, past-due, failed or returned, cancellation, received, scheduled, credit). */
export const KIND_RANK: Readonly<Record<Claim['kind'], number>> = {
  statement: 0, past_due: 1, failed: 2, returned: 2, cancelled: 3, received: 4, scheduled: 5, credit: 6,
};
