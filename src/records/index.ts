// The record component (C2): the 04 record model, its codecs and the schema version.

export * from './records';
export { decode, decodeMeta, decodeMetaValue, decodeStored, encode, encodeMeta } from './codec';
export type { CodecError, CodecErrorCode, Decoded } from './schema';
export { SchemaError } from './schema';
