// The residency brand (DD-20; 07 "Residency"): every exported read that returns email-derived
// values returns a frozen box, so BillTap's writers can refuse it at compile time (a box is not
// a `T`) and at run time (`isEmailDerived`).

export interface EmailDerived<T> {
  readonly emailDerived: true;
  readonly value: T;
}

/**
 * Boxes an email-derived value. Module-internal: `src/index.ts` never exports it, so only the
 * module creates boxes. The box is frozen; the value inside is not copied.
 */
export function emailDerived<T>(value: T): EmailDerived<T> {
  return Object.freeze({ emailDerived: true as const, value });
}

/** For BillTap's writers to refuse at run time: true for anything carrying the box's tag. */
export function isEmailDerived(x: unknown): x is EmailDerived<unknown> {
  return typeof x === 'object' && x !== null && (x as { emailDerived?: unknown }).emailDerived === true;
}

/** Unwraps a box, for display and for the derived store only (H-11). */
export function readEmailDerived<T>(box: EmailDerived<T>): T {
  if (!isEmailDerived(box)) throw new TypeError('readEmailDerived: not an EmailDerived box');
  return box.value;
}
