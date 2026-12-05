// A small schema language for the record codecs (C2: "every record type has a codec that rejects
// unknown fields and returns a typed error"). A schema validates a decoded JSON value and copies it,
// so a decoded or encoded record never shares structure with its input.

import { isCivilDate } from '../core/civilDate';
import { canonicalInstant, isInstant } from '../core/time';

export type CodecErrorCode = 'unknown_field' | 'missing_field' | 'wrong_type' | 'bad_value';

export interface CodecError {
  readonly code: CodecErrorCode;
  /** Where the problem is, e.g. `$.amounts[0].meaning`. */
  readonly path: string;
}

export type Decoded<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: CodecError };

export class SchemaError extends Error {
  constructor(readonly error: CodecError) {
    super(`${error.code} at ${error.path}`);
    this.name = 'SchemaError';
  }
}

/** A schema checks a value at a path and returns a copy, or throws `SchemaError`. */
export interface Schema<T> {
  readonly check: (value: unknown, path: string) => T;
  /** True for `opt(...)`: the field may be absent from its object. */
  readonly optional?: boolean;
}

const fail = (code: CodecErrorCode, path: string): never => {
  throw new SchemaError({ code, path });
};

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v) &&
  (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);

export const str: Schema<string> = {
  check: (v, p) => (typeof v === 'string' ? v : fail('wrong_type', p)),
};

/** A finite number. */
export const num: Schema<number> = {
  check: (v, p) => (typeof v === 'number' && Number.isFinite(v) ? v : fail('wrong_type', p)),
};

/** A safe integer (counters, revisions, sequence numbers). */
export const int: Schema<number> = {
  check: (v, p) => (typeof v !== 'number' ? fail('wrong_type', p) : Number.isSafeInteger(v) ? v : fail('bad_value', p)),
};

/** Whole cents: a safe integer (Conventions: money is never fractional). */
export const cents: Schema<number> = int;

export const bool: Schema<boolean> = {
  check: (v, p) => (typeof v === 'boolean' ? v : fail('wrong_type', p)),
};

export const civilDate: Schema<string> = {
  check: (v, p) => (typeof v !== 'string' ? fail('wrong_type', p) : isCivilDate(v) ? v : fail('bad_value', p)),
};

/** An instant, accepted in any ISO 8601 UTC form and always written canonically (C1), so stored
 * instants compare as text and one moment has one stored spelling. */
export const instant: Schema<string> = {
  check: (v, p) => (typeof v !== 'string' ? fail('wrong_type', p) : isInstant(v) ? canonicalInstant(v) : fail('bad_value', p)),
};

export function lit<const L extends string | number | boolean>(...values: readonly L[]): Schema<L> {
  return {
    check: (v, p) => {
      if (typeof v !== 'string' && typeof v !== 'number' && typeof v !== 'boolean') return fail('wrong_type', p);
      return (values as readonly unknown[]).includes(v) ? (v as L) : fail('bad_value', p);
    },
  };
}

export const nul: Schema<null> = { check: (v, p) => (v === null ? null : fail('wrong_type', p)) };

/** A field that may be absent (never `undefined` when present: JSON has no undefined). */
export function opt<T>(s: Schema<T>): Schema<T> & { readonly optional: true } {
  return { check: s.check, optional: true };
}

export function nullable<T>(s: Schema<T>): Schema<T | null> {
  return { check: (v, p) => (v === null ? null : s.check(v, p)) };
}

export function arr<T>(s: Schema<T>): Schema<T[]> {
  return {
    check: (v, p) => {
      if (!Array.isArray(v)) return fail('wrong_type', p);
      const out: T[] = [];
      for (let i = 0; i < v.length; i++) {
        if (!(i in v)) fail('bad_value', `${p}[${i}]`); // a hole is not data
        out.push(s.check(v[i], `${p}[${i}]`));
      }
      return out;
    },
  };
}

/** A map from string keys to values of one schema. */
export function dict<T>(s: Schema<T>): Schema<Record<string, T>> {
  return {
    check: (v, p) => {
      if (!isPlainObject(v)) return fail('wrong_type', p);
      // Keys are written in sorted order, so equal maps encode identically; `__proto__` is refused,
      // since it cannot be held as plain data.
      const out: Record<string, T> = {};
      for (const k of Object.keys(v).sort()) {
        if (k === '__proto__') fail('bad_value', `${p}[${JSON.stringify(k)}]`);
        out[k] = s.check(v[k], `${p}[${JSON.stringify(k)}]`);
      }
      return out;
    },
  };
}

type Fields = Record<string, Schema<unknown>>;
type Out<F extends Fields> = {
  [K in keyof F as F[K] extends { optional: true } ? never : K]: F[K] extends Schema<infer T> ? T : never;
} & {
  [K in keyof F as F[K] extends { optional: true } ? K : never]?: F[K] extends Schema<infer T> ? T : never;
};

/** An object with exactly these fields: an unknown field is refused at any depth. */
export function obj<F extends Fields>(fields: F): Schema<Out<F>> {
  return {
    check: (v, p) => {
      if (!isPlainObject(v)) return fail('wrong_type', p);
      for (const k of Object.keys(v)) {
        if (!Object.prototype.hasOwnProperty.call(fields, k)) fail('unknown_field', `${p}.${k}`);
      }
      const out: Record<string, unknown> = {};
      for (const [k, s] of Object.entries(fields)) {
        if (!Object.prototype.hasOwnProperty.call(v, k) || v[k] === undefined) {
          if (s.optional === true) continue;
          fail('missing_field', `${p}.${k}`);
        }
        out[k] = s.check(v[k], `${p}.${k}`);
      }
      return out as Out<F>;
    },
  };
}

/** One of several object shapes, told apart by a discriminating field's value. */
export function union<T>(field: string, variants: readonly (readonly [string | number | boolean, Schema<T>])[]): Schema<T> {
  return {
    check: (v, p) => {
      if (!isPlainObject(v)) return fail('wrong_type', p);
      if (!Object.prototype.hasOwnProperty.call(v, field)) return fail('missing_field', `${p}.${field}`);
      const tag = v[field];
      const hit = variants.filter(([value]) => value === tag);
      if (hit.length === 0) return fail('bad_value', `${p}.${field}`);
      // Several variants may share a tag (told apart by their fields): the first that accepts wins.
      let last: SchemaError | undefined;
      for (const [, s] of hit) {
        try {
          return s.check(v, p);
        } catch (e) {
          if (!(e instanceof SchemaError)) throw e;
          last = e;
        }
      }
      throw last as SchemaError;
    },
  };
}

/** Plain JSON data whose shape a later slice defines (stored as given, checked to be JSON). */
export const json: Schema<unknown> = {
  check: (v, p) => {
    if (v === null || typeof v === 'string' || typeof v === 'boolean') return v;
    if (typeof v === 'number') return Number.isFinite(v) ? v : fail('bad_value', p);
    if (Array.isArray(v)) {
      const out: unknown[] = [];
      for (let i = 0; i < v.length; i++) {
        if (!(i in v)) fail('bad_value', `${p}[${i}]`); // a hole is not data
        out.push(json.check(v[i], `${p}[${i}]`));
      }
      return out;
    }
    if (isPlainObject(v)) {
      const out: Record<string, unknown> = {};
      for (const k of Object.keys(v).sort()) {
        const item = v[k];
        if (item === undefined) continue;
        if (k === '__proto__') fail('bad_value', `${p}[${JSON.stringify(k)}]`);
        out[k] = json.check(item, `${p}[${JSON.stringify(k)}]`);
      }
      return out;
    }
    return fail('wrong_type', p);
  },
};

export function decodeWith<T>(schema: Schema<T>, value: unknown): Decoded<T> {
  try {
    return { ok: true, value: schema.check(value, '$') };
  } catch (e) {
    if (e instanceof SchemaError) return { ok: false, error: e.error };
    throw e;
  }
}
