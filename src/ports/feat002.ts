// Contracts defined in this stage and built in FEAT-002 (C8). Shapes are frozen; FEAT-002 may extend
// them only by ruling.

import type { AnchoredInstant, Instant } from '../core/types';
import type { Verdict } from '../records/records';

/** 06 "Four mailbox error kinds". */
export type MailErrorKind = 'sign_in_needed' | 'message_gone' | 'page_token_invalid' | 'retry_later';

export type MailResult<T> =
  | { readonly ok: true; readonly value: T; readonly generation: number; readonly responseDate: Instant }
  | { readonly ok: false; readonly error: MailErrorKind; readonly generation: number };

export interface MessageMetadata {
  readonly id: string;
  readonly headers: Readonly<Record<string, string>>;
  readonly labelIds: readonly string[];
  readonly sizeEstimate: number;
}

export interface MailConnector {
  authorize(accountId: string, interactive: boolean): Promise<MailResult<{ readonly grantRef: string }>>;
  history(accountId: string, generation: number, cursor: string): Promise<MailResult<{ readonly messageIds: readonly string[]; readonly cursor: string }>>;
  /** At most 50 IDs a page; more than 500 in total is rejected as malformed. */
  search(accountId: string, generation: number, query: string, pageToken: string | null): Promise<MailResult<{ readonly messageIds: readonly string[]; readonly nextPageToken: string | null }>>;
  getMetadata(accountId: string, generation: number, ids: readonly string[]): Promise<MailResult<readonly MessageMetadata[]>>;
  /** The raw message, streamed. */
  getRaw(accountId: string, generation: number, id: string): Promise<MailResult<AsyncIterable<Uint8Array>>>;
  sendAsAliases(accountId: string, generation: number): Promise<MailResult<readonly string[]>>;
  revoke(grantRef: string): Promise<MailResult<null>>;
}

export type KeyResolution =
  | { readonly kind: 'key'; readonly algorithm: 'rsa' | 'ed25519'; readonly publicKey: Uint8Array; readonly keySizeBits: number; readonly dnssecAd: boolean }
  | { readonly kind: 'unavailable' }
  | { readonly kind: 'retired' };

export interface KeyResolver {
  resolve(domain: string, selector: string): Promise<KeyResolution>;
}

export interface SignatureVerifier {
  verify(raw: AsyncIterable<Uint8Array>, recipientSet: readonly string[], keys: KeyResolver, at: AnchoredInstant): Promise<Verdict>;
}

export interface SignatureCrypto {
  rsaSha256Verify(key: Uint8Array, data: Uint8Array, sig: Uint8Array): Promise<boolean>;
  ed25519Verify(key: Uint8Array, data: Uint8Array, sig: Uint8Array): Promise<boolean>;
}

/** 06 "activateDirectory": the directory file, its freshness stamp and their rejection rules. */
export interface DirectoryFile {
  readonly version: number;
  readonly digest: string;
  readonly signature: string;
  readonly closuresAdded: readonly string[];
  readonly closuresRemoved: readonly string[];
  readonly templateDigests: readonly string[];
}

export interface DirectoryStamp {
  readonly sequence: number;
  readonly activeVersion: number;
  readonly fileDigest: string;
  readonly issuedAt: Instant;
  readonly autoOn: boolean;
  readonly minimumAppVersion: string;
  readonly signature: string;
}

export interface DirectorySource {
  activeFile(): Promise<DirectoryFile | null>;
  stamp(): Promise<DirectoryStamp | null>;
  activate(file: DirectoryFile, stamp: DirectoryStamp): Promise<{ readonly kind: 'activated' } | { readonly kind: 'rejected'; readonly reason: string }>;
}
