// The memory email store (DD-08): the store kernel over in-memory maps. Constructed only by
// `openEmailStore` (C14-2) and the store suite; `npm run check` enforces it (R7).

import type { RecordKind } from '../records/records';
import type { IndexValue } from './port';
import { readPath, StoreKernel } from './kernel';
import type { BackendWrite, KernelOptions, StoreBackend } from './kernel';

/** In-memory storage. A test may keep one and open a new store over it to check what persists. */
export class MemoryStorage implements StoreBackend {
  private readonly tables = new Map<RecordKind, Map<string, string>>();
  private metaText: string | undefined;

  async get(kind: RecordKind, key: string): Promise<string | undefined> {
    return this.tables.get(kind)?.get(key);
  }

  async all(kind: RecordKind): Promise<readonly (readonly [string, string])[]> {
    const table = this.tables.get(kind);
    if (table === undefined) return [];
    return [...table.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  }

  async find(kind: RecordKind, field: string, value: IndexValue): Promise<readonly (readonly [string, string])[]> {
    return (await this.all(kind)).filter(([, text]) => readPath(JSON.parse(text) as unknown, field) === value);
  }

  async meta(): Promise<string | undefined> {
    return this.metaText;
  }

  async commit(writes: readonly BackendWrite[], meta: string): Promise<void> {
    // Built fully before anything is applied, so a commit is all or nothing.
    const next = new Map<RecordKind, Map<string, string>>();
    for (const [kind, table] of this.tables) next.set(kind, new Map(table));
    for (const w of writes) {
      let table = next.get(w.kind);
      if (table === undefined) {
        table = new Map();
        next.set(w.kind, table);
      }
      if (w.text === null) table.delete(w.key);
      else table.set(w.key, w.text);
    }
    this.tables.clear();
    for (const [kind, table] of next) this.tables.set(kind, table);
    this.metaText = meta;
  }

  async close(): Promise<void> {
    // Nothing to release.
  }
}

export class MemoryEmailStore extends StoreKernel {
  constructor(options: KernelOptions, storage: MemoryStorage = new MemoryStorage()) {
    super(storage, options);
  }
}
