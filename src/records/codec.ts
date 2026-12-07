// Record codecs (C2): `decode` checks a JSON value against its kind's schema and returns a typed
// result; `encode` checks a record the same way and returns plain JSON, throwing on a record that
// does not fit (a programming error: the type system already describes what fits).

import { decodeWith, SchemaError } from './schema';
import type { Decoded } from './schema';
import { schemaOf, StoreMetaSchema } from './records';
import type { RecordKind, RecordOf, StoreMeta } from './records';

export function decode<K extends RecordKind>(kind: K, value: unknown): Decoded<RecordOf<K>> {
  return decodeWith(schemaOf(kind), value);
}

/** The JSON text a record is stored as. Throws `SchemaError` when the record does not fit its kind. */
export function encode<K extends RecordKind>(kind: K, record: RecordOf<K>): string {
  return JSON.stringify(schemaOf(kind).check(record, '$'));
}

/** Decodes stored JSON text; stored text that no longer decodes is a broken store, so it throws. */
export function decodeStored<K extends RecordKind>(kind: K, text: string): RecordOf<K> {
  const result = decode(kind, JSON.parse(text) as unknown);
  if (!result.ok) throw new SchemaError(result.error);
  return result.value;
}

export function encodeMeta(meta: StoreMeta): string {
  return JSON.stringify(StoreMetaSchema.check(meta, '$'));
}

/** Decodes a StoreMeta value, returning a typed error as `decode` does for a record. */
export function decodeMetaValue(value: unknown): Decoded<StoreMeta> {
  return decodeWith(StoreMetaSchema, value) as Decoded<StoreMeta>;
}

/** Decodes stored StoreMeta text; stored text that no longer decodes is a broken store, so it throws. */
export function decodeMeta(text: string): StoreMeta {
  return StoreMetaSchema.check(JSON.parse(text) as unknown, '$') as StoreMeta;
}
