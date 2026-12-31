// The biller's own account of one bill, for the short histories (C12, "Every short history"): charges by month, money that
// pays the oldest month first, and what is left over kept as credit for the next bill. It is written from the handoff
// alone and knows nothing of the engine or of what BillTap was told.

export type Month = 'M' | 'K' | 'N' | 'Z';
/** The months of a bill, the oldest first. */
export const ORDER: readonly Month[] = ['M', 'K', 'N', 'Z'];

interface Part { readonly month: Month; readonly cents: number }
export interface Posted {
  readonly name: string;
  readonly cents: number;
  /** What it paid, month by month; the rest is credit, or went back as a refund. */
  readonly paid: readonly Part[];
  readonly refunded: number;
  readonly back: boolean;
}
export interface Account {
  readonly charged: Readonly<Partial<Record<Month, number>>>;
  /** What is open of each month that has been billed. */
  readonly open: Readonly<Partial<Record<Month, number>>>;
  readonly posted: readonly Posted[];
}

export const NEW_ACCOUNT: Account = { charged: {}, open: {}, posted: [] };

const left = (p: Posted): number => (p.back ? 0 : p.cents - p.refunded - p.paid.reduce((t, x) => t + x.cents, 0));
export const credit = (a: Account): number => a.posted.reduce((t, p) => t + left(p), 0);
export const owed = (a: Account, months: readonly Month[] = ORDER): number => months.reduce((t, m) => t + (a.open[m] ?? 0), 0);

/** Sets what is left over against what is open, the oldest month and the oldest money first. */
function settle(a: Account): Account {
  const open = { ...a.open };
  const posted = a.posted.map((p) => {
    let rest = left(p);
    const paid = p.paid.slice();
    for (const month of ORDER) {
      const cents = Math.min(rest, open[month] ?? 0);
      if (cents <= 0) continue;
      open[month] = (open[month] ?? 0) - cents;
      rest -= cents;
      paid.push({ month, cents });
    }
    return { ...p, paid };
  });
  return { ...a, open, posted };
}

export function charge(a: Account, month: Month, cents: number): Account {
  return settle({
    ...a, charged: { ...a.charged, [month]: (a.charged[month] ?? 0) + cents }, open: { ...a.open, [month]: (a.open[month] ?? 0) + cents },
  });
}

export function pay(a: Account, name: string, cents: number): Account {
  return settle({ ...a, posted: [...a.posted, { name, cents, paid: [], refunded: 0, back: false }] });
}

/** What a payment paid of some months. */
export const paidOn = (a: Account, name: string, months: readonly Month[]): number =>
  a.posted.filter((p) => p.name === name).flatMap((p) => p.paid).reduce((t, x) => t + (months.includes(x.month) ? x.cents : 0), 0);

/** What is owed, with the money there is set against the oldest month first: the newest months owe. */
export function oldestFirst(a: Account): Account['open'] {
  let rest = owed(a);
  return Object.fromEntries(ORDER.slice().reverse().filter((m) => a.charged[m] !== undefined).map((m) => {
    const cents = Math.min(rest, a.charged[m] ?? 0);
    rest -= cents;
    return [m, cents];
  }));
}

/** Money that comes back opens what it had paid; what of it had been refunded is owed as well. */
export function comeBack(a: Account, name: string): Account {
  const p = a.posted.find((x) => x.name === name) as Posted;
  const open = { ...a.open };
  for (const part of p.paid) open[part.month] = (open[part.month] ?? 0) + part.cents;
  const oldest = ORDER.find((m) => open[m] !== undefined) as Month;
  open[oldest] = (open[oldest] ?? 0) + p.refunded;
  return settle({ ...a, open, posted: a.posted.map((x) => (x.name === name ? { ...x, back: true, paid: [], refunded: 0 } : x)) });
}

/** Sends back money that was paid beyond the bill. */
export function sendBack(a: Account, cents: number): Account {
  let rest = cents;
  return { ...a, posted: a.posted.map((p) => {
    const some = Math.min(rest, left(p));
    rest -= some;
    return some === 0 ? p : { ...p, refunded: p.refunded + some };
  }) };
}

/**
 * The account as the user's answer divides it: how much of the whole is of one month, and of each other month what the card
 * said it owes; what more there is, the oldest first, and none more than was charged for it. The payments that stand paid
 * what is then left of each.
 */
export function said(a: Account, month: Month, cents: number, named: Account['open']): Account {
  const others = ORDER.filter((m) => m !== month && a.charged[m] !== undefined);
  let rest = owed(a) - cents;
  const open: Partial<Record<Month, number>> = { [month]: cents };
  for (const most of [named, a.charged]) {
    for (const m of others) {
      const more = Math.min(rest, Math.max(0, (most[m] ?? 0) - (open[m] ?? 0)));
      open[m] = (open[m] ?? 0) + more;
      rest -= more;
    }
  }
  if (ORDER.every((m) => (open[m] ?? 0) === (a.open[m] ?? 0))) return a;
  // Paid anew from nothing, with what is still open set aside: the money goes where the answer says.
  const paid = Object.fromEntries(ORDER.filter((m) => open[m] !== undefined).map((m) => [m, Math.max(0, (a.charged[m] ?? 0) - (open[m] ?? 0))]));
  return { ...settle({ ...a, open: paid, posted: a.posted.map((p) => ({ ...p, paid: [] })) }), open };
}
