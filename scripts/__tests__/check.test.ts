// Fixtures and expected outcomes: items/FEAT-001-S1/scenarios S-17 to S-21, settled at the
// scenarios gate. Each fixture is written to its own temporary directory, so Jest never sees its
// test-shaped files, and `scripts/check.mjs --root <fixture>` is run on it. Exit status is the
// pinned outcome; the rule named in the output is this implementation's own addition.

import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const SCRIPT = path.resolve(__dirname, '..', 'check.mjs');
const BASE_MANIFEST = {
  name: 'fixture',
  version: '0.0.0',
  devDependencies: { typescript: '5.8.3', jest: '29.7.0', 'better-sqlite3': '11.10.0' },
};
const BASE_FILES: Record<string, string> = { 'src/core/b.ts': 'export const b = 1;\n' };

type Files = Record<string, string | null>; // null removes a base file

const roots: string[] = [];
afterAll(() => {
  for (const r of roots) rmSync(r, { recursive: true, force: true });
});

function fixture(files: Files, manifest: object | null = BASE_MANIFEST, dirs: string[] = []): string {
  const root = mkdtempSync(path.join(tmpdir(), 'check-fixture-'));
  roots.push(root);
  const all: Files = { ...BASE_FILES, ...files };
  if (manifest !== null) all['package.json'] = JSON.stringify(manifest, null, 2);
  for (const [rel, text] of Object.entries(all)) {
    if (text === null) continue;
    const file = path.join(root, rel);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
  for (const dir of dirs) mkdirSync(path.join(root, dir), { recursive: true });
  return root;
}

function run(root: string): { status: number | null; output: string } {
  const r = spawnSync(process.execPath, [SCRIPT, '--root', root], { encoding: 'utf8' });
  return { status: r.status, output: `${r.stdout}${r.stderr}` };
}

const passes = (files: Files, manifest?: object) => {
  const r = run(fixture(files, manifest));
  expect([r.status, r.output]).toEqual([0, expect.stringContaining('check: ok')]);
};
const fails = (files: Files, rule: string, manifest?: object) => {
  const r = run(fixture(files, manifest));
  expect(r.status).toBe(1);
  expect(r.output).toContain(rule);
};

const lines = (...l: string[]) => `${l.join('\n')}\n`;

describe('[logic] check.mjs R1: imports', () => {
  it('[S-17 I0] a relative import in src/core passes', () => passes({ 'src/core/a.ts': lines("import { b } from './b';", 'export const a = b;') }));
  it('[S-17 I1] a package import in src/core fails', () => fails({ 'src/core/a.ts': lines("import _ from 'lodash';", 'export const a = _;') }, 'R1 import'));
  it('[S-17 I2] node:fs in src/core fails', () => fails({ 'src/core/a.ts': lines("import { readFileSync } from 'node:fs';", 'export const a = readFileSync;') }, 'R1 import'));
  it('[S-17 I3] fs in src/engine fails', () => fails({ 'src/engine/a.ts': lines("import fs from 'fs';", 'export const a = fs;') }, 'R1 import'));
  it('[S-17 I4] a relative import across components passes', () => passes({ 'src/engine/a.ts': lines("import { b } from '../core/b';", 'export const a = b;') }));
  it('[S-17 I5] a Node built-in in src/testing passes', () => passes({ 'src/testing/k.ts': lines("import { readFileSync } from 'node:fs';", 'export const k = readFileSync;') }));
  it('[S-17 I6] a dev dependency in src/testing passes', () => passes({ 'src/testing/k.ts': lines("import Database from 'better-sqlite3';", 'export const k = Database;') }));
  it('[S-17 I7] a violation on line 2 is found', () =>
    fails({ 'src/store/a.ts': lines("import { b } from '../core/b';", "import path from 'node:path';", 'export const a = [b, path];') }, 'R1 import'));

  it('[logic] require, dynamic import and re-exports count; comments and strings do not', () => {
    fails({ 'src/core/a.ts': "export const a = require('lodash');\n" }, 'R1 import');
    fails({ 'src/core/a.ts': "export const a = () => import('lodash');\n" }, 'R1 import');
    fails({ 'src/core/a.ts': "export { x } from 'lodash';\n" }, 'R1 import');
    fails({ 'src/core/a.ts': "import type { X } from 'lodash';\nexport type A = X;\n" }, 'R1 import');
    passes({ 'src/core/a.ts': "// import _ from 'lodash';\nexport const a = \"import _ from 'lodash'\";\n" });
  });

  it('[logic] in src/testing, a package that is neither built-in nor a dev dependency fails', () =>
    fails({ 'src/testing/k.ts': lines("import _ from 'lodash';", 'export const k = _;') }, 'R1 import'));
});

describe('[logic] check.mjs R2 and R3: dependencies and ML packages', () => {
  const withSection = (section: string, entries: Record<string, string>) => ({
    ...BASE_MANIFEST,
    [section]: section === 'devDependencies' ? { ...BASE_MANIFEST.devDependencies, ...entries } : entries,
  });

  it('[S-18 D0] the base passes', () => passes({}));
  it('[S-18 D1] a runtime dependency without a ruling fails', () => fails({}, 'R2 dependency', withSection('dependencies', { 'left-pad': '1.3.0' })));
  it('[S-18 D2] an empty dependencies object passes', () => passes({}, withSection('dependencies', {})));
  it.each([
    ['M1', 'openai'],
    ['M2', '@tensorflow/tfjs'],
    ['M3', '@anthropic-ai/sdk'],
    ['M4', 'onnxruntime-node'],
  ])('[S-18 %s] %s as a dev dependency fails', (_id, name) => fails({}, 'R3 no-ai', withSection('devDependencies', { [name]: '1.0.0' })));
  it('[S-18 M5] an ML import in src/testing fails', () => fails({ 'src/testing/k.ts': lines("import OpenAI from 'openai';", 'export const k = OpenAI;') }, 'R3 no-ai'));
  it('[S-18 M6] an ML runtime dependency fails', () => {
    const r = run(fixture({}, withSection('dependencies', { openai: '4.0.0' })));
    expect(r.status).toBe(1);
    expect(r.output).toContain('R2 dependency');
    expect(r.output).toContain('R3 no-ai');
  });

  it('[logic] optional, peer and bundled dependencies need a ruling too', () => {
    fails({}, 'R2 dependency', withSection('optionalDependencies', { 'left-pad': '1.3.0' }));
    fails({}, 'R2 dependency', withSection('peerDependencies', { lodash: '4.17.21' }));
    fails({}, 'R2 dependency', { ...BASE_MANIFEST, bundleDependencies: ['left-pad'] });
    passes({}, { ...BASE_MANIFEST, bundleDependencies: true });
  });

  it('[logic] an ML import outside src (scripts) fails, an ML name in a string does not', () => {
    fails({ 'scripts/tool.mjs': "import OpenAI from 'openai';\nexport const t = OpenAI;\n" }, 'R3 no-ai');
    passes({ 'scripts/tool.mjs': "export const name = 'openai';\n" });
  });

  it('[logic] an ML package in the lock file fails', () => {
    const lock = JSON.stringify({ lockfileVersion: 3, packages: { '': {}, 'node_modules/x/node_modules/@xenova/transformers': {} } });
    fails({ 'package-lock.json': lock }, 'R3 no-ai');
  });
});

describe('[logic] check.mjs R4: ambient time and randomness', () => {
  it.each<[string, string, string, boolean]>([
    ['T0', 'src/engine/x.ts', 'export const f = (ms: number): number => ms + 1;', true],
    ['T1', 'src/engine/x.ts', 'export const t = Date.now();', false],
    ['T2', 'src/engine/x.ts', 'export const d = new Date();', false],
    ['T3', 'src/core/x.ts', 'export const r = Math.random();', false],
    ['T4', 'src/core/x.ts', 'export const r = crypto.getRandomValues(new Uint8Array(8));', false],
    ['T5', 'src/engine/x.ts', "export const d = new Date('2026-01-01T00:00:00Z');", true],
    ['T6', 'src/engine/x.ts', 'export const mk = (ms: number): Date => new Date(ms);', true],
    ['T7', 'src/engine/x.ts', "export const t = Date.parse('2026-01-01T00:00:00Z');", true],
    ['T8', 'src/app/x.ts', 'export const t = (): number => Date.now();', false],
  ])('[S-19 %s] %s: %s', (_id, file, text, ok) => {
    if (ok) passes({ [file]: `${text}\n` });
    else fails({ [file]: `${text}\n` }, 'R4 ambient');
  });

  it('[logic] references, bracket access, `new Date` without parentheses and globalThis.crypto count', () => {
    fails({ 'src/engine/x.ts': 'export const now = Date.now;\n' }, 'R4 ambient');
    fails({ 'src/engine/x.ts': "export const t = Date['now']();\n" }, 'R4 ambient');
    fails({ 'src/engine/x.ts': 'export const d = new Date;\n' }, 'R4 ambient');
    fails({ 'src/engine/x.ts': 'export const r = globalThis.crypto.getRandomValues(new Uint8Array(1));\n' }, 'R4 ambient');
    passes({ 'src/engine/x.ts': '// Date.now() is banned here\nexport const s = "Math.random()";\n' });
  });

  it('[logic] Date(), crypto.randomUUID, performance.now and format() without a date are ambient too', () => {
    fails({ 'src/engine/x.ts': 'export const s = Date();\n' }, 'R4 ambient');
    fails({ 'src/engine/x.ts': 'export const id = crypto.randomUUID();\n' }, 'R4 ambient');
    fails({ 'src/engine/x.ts': 'export const t = performance.now();\n' }, 'R4 ambient');
    fails({ 'src/engine/x.ts': "export const s = new Intl.DateTimeFormat('en-US').format();\n" }, 'R4 ambient');
    fails({ 'src/engine/x.ts': "export const s = new Intl.DateTimeFormat('en-US').formatToParts();\n" }, 'R4 ambient');
    passes({ 'src/engine/x.ts': "export const s = (d: Date): string => new Intl.DateTimeFormat('en-US').format(d);\n" });
  });

  it('[logic] aliases of the globals and platform randomness imported by name are ambient too', () => {
    fails({ 'src/engine/x.ts': 'const { now } = Date;\nexport const t = now();\n' }, 'R4 ambient');
    fails({ 'src/engine/x.ts': 'const D = Date;\nexport const t = D.now();\n' }, 'R4 ambient');
    fails({ 'src/engine/x.ts': 'export const s = globalThis.Date();\n' }, 'R4 ambient');
    fails({ 'src/engine/x.ts': "export const s = new Intl.DateTimeFormat('en-US').format(undefined);\n" }, 'R4 ambient');
    fails({ 'src/testing/k.ts': "import { randomUUID } from 'node:crypto';\nexport const id = randomUUID();\n" }, 'R4 ambient');
    fails({ 'src/testing/k.ts': "import { randomBytes as rb } from 'crypto';\nexport const b = rb(4);\n" }, 'R4 ambient');
    fails({ 'src/testing/k.ts': "import * as c from 'node:crypto';\nexport const h = c.createHash;\n" }, 'R4 ambient');
    fails({ 'src/testing/k.ts': "import { performance } from 'node:perf_hooks';\nexport const t = performance;\n" }, 'R4 ambient');
    fails({ 'src/testing/k.ts': "import { generateKeyPairSync } from 'node:crypto';\nexport const g = generateKeyPairSync;\n" }, 'R4 ambient');
    fails({ 'src/testing/k.ts': "const c = require('node:crypto');\nexport const b = c.randomBytes(8);\n" }, 'R4 ambient');
    fails({ 'src/testing/k.ts': "import c = require('node:crypto');\nexport const b = c.randomBytes(8);\n" }, 'R4 ambient');
    fails({ 'src/testing/k.ts': "export { randomBytes } from 'node:crypto';\n" }, 'R4 ambient');
    fails({ 'src/testing/k.ts': "export * from 'node:perf_hooks';\n" }, 'R4 ambient');
    fails({ 'src/testing/k.ts': "export const f = async () => (await import('node:crypto')).randomInt(10);\n" }, 'R4 ambient');
    fails({ 'src/core/x.ts': 'export const d = new (Date)();\n' }, 'R4 ambient');
    fails({ 'src/core/x.ts': 'export const d = new (globalThis.Date as DateConstructor)();\n' }, 'R4 ambient');
    passes({ 'src/testing/k.ts': "export { createHash } from 'node:crypto';\n" });
    passes({ 'src/testing/k.ts': "import { createHash } from 'node:crypto';\nexport const h = createHash;\n" });
    passes({ 'src/engine/x.ts': 'export const isDate = (x: unknown): boolean => x instanceof Date;\n' });
  });

  it('[logic] only the public entry point (and tests) may import the Clock implementation', () => {
    const clock = { 'src/core/systemClock.ts': 'export const systemClock = (): number => Date.now();\n' };
    fails({ ...clock, 'src/engine/due.ts': "import { systemClock } from '../core/systemClock';\nexport const now = systemClock;\n" }, 'R4 ambient');
    fails({ ...clock, 'src/core/index.ts': "export { systemClock } from './systemClock';\n" }, 'R4 ambient');
    fails({ ...clock, 'src/records/x.ts': "export const load = () => import('../core/systemClock.js');\n" }, 'R4 ambient');
    passes({ ...clock, 'src/index.ts': "export { systemClock } from './core/systemClock';\n" });
    passes({ ...clock, 'src/core/__tests__/c.test.ts': "import { systemClock } from '../systemClock';\nexport const c = systemClock;\n" });
    passes({ ...clock, 'src/engine/t.ts': "import type { systemClock } from '../core/systemClock';\nexport type C = typeof systemClock;\n" });
  });

  it('[logic] the Clock implementation is the one exempt file; scripts are out of scope', () => {
    passes({ 'src/core/systemClock.ts': 'export const now = (): number => Date.now();\n' });
    passes({ 'scripts/x.mjs': 'export const t = Date.now();\n' });
  });
});

describe('[logic] check.mjs R5 to R7: test kit fence, public API, store construction', () => {
  const kit: Files = { 'src/testing/fake.ts': 'export const fake = 1;\n', 'src/testing/a.ts': 'export const a = 1;\n' };
  const importFake = (from: string) => lines(`import { fake } from '${from}';`, 'export const x = fake;');

  it('[S-20 F1] a production engine file importing the test kit fails', () => fails({ ...kit, 'src/engine/x.ts': importFake('../testing/fake') }, 'R5 test-kit'));
  it('[S-20 F2] a production app file importing the test kit fails', () => fails({ ...kit, 'src/app/x.ts': importFake('../testing/fake') }, 'R5 test-kit'));
  it('[S-20 F3] a file under __tests__ may import it', () => passes({ ...kit, 'src/engine/__tests__/x.ts': importFake('../../testing/fake') }));
  it('[S-20 F4] a *.test.ts file may import it', () => passes({ ...kit, 'src/engine/x.test.ts': importFake('../testing/fake') }));
  it('[S-20 F5] the test kit may import itself', () => passes({ ...kit, 'src/testing/b.ts': lines("import { a } from './a';", 'export const b = a;') }));
  it('[S-20 F6] src/index.ts exporting ingestEvidence fails', () =>
    fails({ 'src/app/ingest.ts': 'export const ingestEvidence = (): number => 1;\n', 'src/index.ts': "export { ingestEvidence } from './app/ingest';\n" }, 'R6 public-api'));
  it('[S-20 F7] src/index.ts exporting a test kit symbol fails', () => fails({ ...kit, 'src/index.ts': "export { fake } from './testing/fake';\n" }, 'R6 public-api'));
  it('[S-20 F8] src/index.ts exporting createEmailPayments passes', () =>
    passes({ 'src/app/create.ts': 'export const createEmailPayments = (): number => 1;\n', 'src/index.ts': "export { createEmailPayments } from './app/create';\n" }));
  it('[S-20 F9] new MemoryEmailStore outside the composition root fails', () =>
    fails({ 'src/app/other.ts': lines('declare class MemoryEmailStore { }', 'export const s = new MemoryEmailStore();') }, 'R7 store-root'));
  it('[S-20 F10] new SqliteEmailStore outside the composition root fails', () =>
    fails({ 'src/engine/other.ts': lines('declare class SqliteEmailStore { }', 'export const s = new SqliteEmailStore();') }, 'R7 store-root'));
  it('[S-20 F11] new MemoryEmailStore in src/app/openStore.ts passes', () =>
    passes({ 'src/app/openStore.ts': lines('declare class MemoryEmailStore { }', 'export const s = new MemoryEmailStore();') }));

  it('[logic] a type-only import of the test kit is not a runtime import', () =>
    passes({ ...kit, 'src/engine/x.ts': "import type { fake } from '../testing/fake';\nexport type X = typeof fake;\n" }));
  it('[logic] aliasing and export * still reach the public-API rule', () => {
    fails({ 'src/app/ingest.ts': 'export const run = (): number => 1;\n', 'src/index.ts': "export { run as ingestEvidence } from './app/ingest';\n" }, 'R6 public-api');
    fails({ 'src/app/ingest.ts': 'export const ingestEvidence = (): number => 1;\n', 'src/index.ts': "export * from './app/ingest';\n" }, 'R6 public-api');
    fails({ ...kit, 'src/index.ts': "export * from './testing/fake';\n" }, 'R6 public-api');
  });
  it('[logic] R6 catches ingestEvidence under another name, through namespaces and through re-export chains', () => {
    const ingest = { 'src/app/ingest.ts': 'export const ingestEvidence = (): number => 1;\n' };
    fails({ ...ingest, 'src/index.ts': "export { ingestEvidence as ingest } from './app/ingest';\n" }, 'R6 public-api');
    fails({ ...ingest, 'src/index.ts': "export * as app from './app/ingest';\n" }, 'R6 public-api');
    fails({ ...ingest, 'src/index.ts': "import { ingestEvidence } from './app/ingest';\nexport const run = ingestEvidence;\n" }, 'R6 public-api');
    fails({ ...ingest, 'src/app/index.ts': "export * from './ingest';\n", 'src/index.ts': "export * from './app';\n" }, 'R6 public-api');
    fails({ ...ingest, 'src/app/index.ts': "export { ingestEvidence } from './ingest';\n", 'src/index.ts': "import { ingestEvidence as e } from './app';\nexport const run = e;\n" }, 'R6 public-api');
    fails({ ...ingest, 'src/app/index.ts': "export * from './ingest';\n", 'src/index.ts': "import * as app from './app';\nexport { app };\n" }, 'R6 public-api');
  });
  it('[logic] R6 resolves renaming barrels, local re-exports and .js specifiers', () => {
    const ingest = { 'src/app/ingest.ts': 'export const ingestEvidence = (): number => 1;\n' };
    fails({ ...ingest, 'src/app/index.ts': "export { ingestEvidence as ingest } from './ingest';\n", 'src/index.ts': "export { ingest } from './app';\n" }, 'R6 public-api');
    fails({ ...ingest, 'src/app/index.ts': "import { ingestEvidence } from './ingest';\nexport { ingestEvidence };\n", 'src/index.ts': "export * from './app';\n" }, 'R6 public-api');
    fails({ ...ingest, 'src/app/index.ts': "export { ingestEvidence as ingest } from './ingest';\n", 'src/index.ts': "import { ingest } from './app';\nexport const run = ingest;\n" }, 'R6 public-api');
    fails({ ...ingest, 'src/app/index.ts': "export * from './ingest';\n", 'src/index.ts': "export * from './app/index.js';\n" }, 'R6 public-api');
    fails({ ...ingest, 'src/index.ts': "import { ingestEvidence as i } from './app/ingest.js';\nexport const api = { i };\n" }, 'R6 public-api');
    fails({ 'src/testing/fake.ts': 'export const fake = 1;\n', 'src/app/index.ts': "export { fake as f } from '../testing/fake';\n", 'src/index.ts': "export { f } from './app';\n" }, 'R6 public-api');
  });
  it('[logic] R6 allows src/index.ts to export from modules that only use the seam internally', () =>
    passes({
      'src/app/ingest.ts': 'export const ingestEvidence = (): number => 1;\n',
      'src/app/create.ts': "import { ingestEvidence } from './ingest';\nexport const createEmailPayments = (): number => ingestEvidence();\n",
      'src/app/index.ts': "export * from './create';\n",
      'src/index.ts': "export * from './app';\nimport type { ingestEvidence } from './app/ingest';\nexport type Seam = typeof ingestEvidence;\n",
    }));
  it('[logic] R7 resolves a store class renamed through a barrel', () =>
    fails({
      'src/store/memory.ts': 'export class MemoryEmailStore { }\n',
      'src/store/index.ts': "export { MemoryEmailStore as Mem } from './memory';\n",
      'src/app/x.ts': "import { Mem } from '../store';\nexport const s = new Mem();\n",
    }, 'R7 store-root'));
  it('[logic] R7 judges what a new expression constructs: variables, conditionals, lookups, subclasses', () => {
    const store = { 'src/store/memory.ts': 'export class MemoryEmailStore { readonly kind = 1; }\nexport class SqliteEmailStore { readonly kind = 2; }\n' };
    const head = "import { MemoryEmailStore, SqliteEmailStore } from '../store/memory';\n";
    fails({ ...store, 'src/app/x.ts': `${head}const S = MemoryEmailStore;\nexport const s = new S();\nexport const t = SqliteEmailStore;\n` }, 'R7 store-root');
    fails({ ...store, 'src/app/x.ts': `${head}class Mine extends MemoryEmailStore {}\nexport const s = new Mine();\nexport const t = SqliteEmailStore;\n` }, 'R7 store-root');
    fails({ ...store, 'src/testing/testbed.ts': `${head}export const open = (kind: string) => { const Store = kind === 'memory' ? MemoryEmailStore : SqliteEmailStore; return new Store(); };\n` }, 'R7 store-root');
    fails({ ...store, 'src/testing/testbed.ts': `${head}export const open = (k: 'memory' | 'sqlite') => new ({ memory: MemoryEmailStore, sqlite: SqliteEmailStore }[k])();\n` }, 'R7 store-root');
    passes({ ...store, 'src/app/openStore.ts': `${head}export const open = (k: 'memory' | 'sqlite') => new ({ memory: MemoryEmailStore, sqlite: SqliteEmailStore }[k])();\n` });
  });
  it('[logic] R7 refuses constructing the store kernel directly', () =>
    fails({ 'src/store/kernel.ts': 'export abstract class StoreKernel { }\nexport class K extends StoreKernel { }\n', 'src/app/x.ts': "import { K } from '../store/kernel';\nexport const s = new K();\n" }, 'R7 store-root'));
  it('[logic] R7 catches an aliased store class', () =>
    fails({
      'src/store/memory.ts': 'export class MemoryEmailStore { }\n',
      'src/app/other.ts': "import { MemoryEmailStore as M } from '../store/memory';\nexport const s = new M();\n",
    }, 'R7 store-root'));
  it('[logic] R5: a production file may not import a test file, which may import the kit', () => {
    fails({ ...kit, 'src/app/__tests__/fixtures.ts': "export { fake } from '../../testing/fake';\n", 'src/app/x.ts': "import { fake } from './__tests__/fixtures';\nexport const x = fake;\n" }, 'R5 test-kit');
    fails({ 'src/app/a.test.ts': 'export const t = 1;\n', 'src/app/x.ts': "import { t } from './a.test';\nexport const x = t;\n" }, 'R5 test-kit');
  });
  it('[logic] R5: importing a __tests__ directory index from production fails', () =>
    fails({ ...kit, 'src/core/__tests__/index.ts': "export { fake } from '../../testing/fake';\n", 'src/core/x.ts': "import { fake } from './__tests__';\nexport const x = fake;\n" }, 'R5 test-kit'));
  it('[logic] a non-test file outside src importing the test kit fails', () =>
    fails({ ...kit, 'scripts/tool.ts': "import { fake } from '../src/testing/fake';\nexport const t = fake;\n" }, 'R5 test-kit'));
});

describe('[logic] check.mjs: whole trees', () => {
  const c0: Files = {
    'src/core/a.ts': lines("import { b } from './b';", 'export const a = b;'),
    'src/core/__tests__/a.test.ts': lines("import { a } from '../a';", 'export const t = a;'),
  };

  it('[S-21 C0] a clean tree passes', () => passes(c0));
  it('[S-21 C1] an empty directory is not a violation', () => {
    const r = run(fixture({}, BASE_MANIFEST, ['src/engine']));
    expect(r.status).toBe(0);
  });
  it('[S-21 C2] two violations fail', () =>
    fails({ ...c0, 'src/engine/x.ts': 'export const t = Date.now();\n', 'src/core/y.ts': lines("import _ from 'lodash';", 'export const y = _;') }, 'R4 ambient'));
  it('[S-21 C3] a manifest and a source violation fail', () =>
    fails({ ...c0, 'src/engine/x.ts': 'export const t = Date.now();\n' }, 'R2 dependency', { ...BASE_MANIFEST, dependencies: { 'left-pad': '1.3.0' } }));
  it('[S-21 C4] banned forms only in scripts/ pass', () =>
    passes({ ...c0, 'scripts/tool.mjs': lines("import fs from 'node:fs';", 'export const t = Date.now();', 'export const r = [fs, Math.random()];') }));

  it('[S-21] adding a violation fails the tree and removing it passes again', () => {
    const root = fixture({ ...c0, 'src/engine/x.ts': 'export const t = Date.now();\n' });
    expect(run(root).status).toBe(1);
    rmSync(path.join(root, 'src/engine/x.ts'));
    expect(run(root).status).toBe(0);
  });

  it('[logic] runs when invoked through a symlinked path, and refuses a missing root', () => {
    const root = fixture({ 'src/core/x.ts': 'export const t = Date.now();\n' });
    const linkDir = mkdtempSync(path.join(tmpdir(), 'check-link-'));
    roots.push(linkDir);
    const link = path.join(linkDir, 'repo');
    symlinkSync(path.resolve(__dirname, '..', '..'), link);
    const viaLink = spawnSync(process.execPath, [path.join(link, 'scripts', 'check.mjs'), '--root', root], { encoding: 'utf8' });
    expect(viaLink.status).toBe(1);
    expect(viaLink.stderr).toContain('R4 ambient');
    const missing = spawnSync(process.execPath, [SCRIPT, '--root', path.join(root, 'no-such-dir')], { encoding: 'utf8' });
    expect(missing.status).toBe(2);
  });

  it('[logic] this repository passes its own check', () => {
    const r = spawnSync(process.execPath, [SCRIPT], { encoding: 'utf8' });
    expect([r.status, r.stderr]).toEqual([0, '']);
  });

  it('[logic] build-like and dot-named paths inside src are checked like any other', () => {
    fails({ 'src/build/x.ts': 'export const t = Date.now();\n' }, 'R4 ambient');
    fails({ 'src/engine/dist/x.ts': "import _ from 'lodash';\nexport const y = _;\n" }, 'R1 import');
    fails({ 'src/engine/.hidden.ts': 'export const t = Date.now();\n' }, 'R4 ambient');
    passes({ 'build/x.ts': 'export const t = Date.now();\n', '.cache/x.ts': 'export const t = Date.now();\n' });
  });
});
