#!/usr/bin/env node
// The module's guard script, `npm run check` (DD-03, DD-16, DD-19; handoff "Conventions").
//
// Usage: node scripts/check.mjs [--root <directory>]   (default: this repository)
// Exit 0 when the tree keeps every rule below; exit 1 with one line per violation otherwise.
//
// Rules:
//  R1 import      A non-relative import in `src/` outside `src/testing/` (Node built-ins
//                 included). Inside `src/testing/`, only Node built-ins and the package's
//                 devDependencies may be imported non-relatively.
//  R2 dependency  A `dependencies`, `optionalDependencies`, `peerDependencies` or bundled entry
//                 in package.json without a ruling (RULED_DEPENDENCIES).
//  R3 no-ai       An ML or language-model package name in any dependency section of
//                 package.json or package-lock.json, or as an import specifier in any source
//                 file of the repository (04 "The no-AI commitment"; 00 principle 2).
//  R4 ambient     `Date.now`, `new Date()` without an argument, `Date()`, `Math.random`,
//                 `crypto.getRandomValues`, `crypto.randomUUID`, `performance.now`, or a
//                 `format()` / `formatToParts()` call without a date, in `src/` outside the
//                 Clock implementation.
//  R5 test-kit    A runtime import of `src/testing/` from a non-test file outside it (test
//                 files are `**/__tests__/**` and `*.test.ts`). `import type` is not runtime.
//  R6 public-api  An export of `ingestEvidence` (under any name, or through re-exports) or of
//                 any `src/testing/` symbol from `src/index.ts`.
//  R7 store-root  `new MemoryEmailStore` or `new SqliteEmailStore` (or an import alias of either)
//                 outside `src/app/openStore.ts` and the store suite.
//
// Source is parsed with the TypeScript compiler (a dev dependency; this script is outside
// `src/`), so comments and string contents never count as imports or calls.

import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { builtinModules, createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');

/** Runtime dependencies allowed by a ruling: package name -> ruling ID in decisions/DECISIONS.md. */
const RULED_DEPENDENCIES = Object.freeze({});

/** The Clock implementation: the one file allowed to read device time (R4). */
const CLOCK_FILES = new Set(['src/core/systemClock.ts']);

/** Where the email store may be constructed (R7): the composition root and the store suite. */
const STORE_ROOT_FILES = new Set(['src/app/openStore.ts', 'src/testing/storeSuite.ts']);
const STORE_CLASSES = new Set(['MemoryEmailStore', 'SqliteEmailStore']);

/** ML and language-model packages (R3): exact names, and scopes or prefixes. */
const ML_EXACT = new Set([
  'openai', 'langchain', 'llamaindex', 'ollama', 'cohere-ai', 'groq-sdk', 'replicate', 'ai',
  'ml5', 'brain.js', 'synaptic', 'natural', 'node-llama-cpp', 'llama-node',
  'gpt-3-encoder', 'gpt-tokenizer', 'tiktoken', 'js-tiktoken', 'onnxruntime-node',
  'onnxruntime-web', 'onnxruntime-react-native', 'onnxruntime-common', 'react-native-fast-tflite',
  'react-native-tflite', 'tflite-react-native', 'react-native-pytorch-core', 'react-native-executorch',
  'react-native-mlkit', 'react-native-ml-kit', 'transformers', 'sentencepiece', 'face-api.js',
  'tensorflow', 'keras-js', 'mlc-llm', 'web-llm', 'llama.rn', 'whisper.rn', 'cactus-react-native',
]);
const ML_SCOPES = [
  '@anthropic-ai/', '@tensorflow/', '@tensorflow-models/', '@huggingface/', '@xenova/',
  '@langchain/', '@mlc-ai/', '@google/generative-ai', '@google/genai', '@google-cloud/aiplatform',
  '@google-cloud/vertexai', '@mistralai/', '@azure/openai', '@aws-sdk/client-bedrock',
  '@ai-sdk/', '@react-native-ml-kit/', '@infinitered/react-native-mlkit', '@mediapipe/',
  '@pinecone-database/', '@llama-node/', '@microsoft/onnxruntime',
];
const ML_PREFIXES = ['onnxruntime-', '@tensorflow', 'tensorflow-', 'tfjs', 'openai-', 'langchain-'];

const SOURCE_EXT = /\.(?:[cm]?[jt]sx?)$/;
const TEST_FILE = /(^|\/)__tests__\/|\.test\.[cm]?[jt]sx?$/;
const SKIP_DIRS = new Set(['node_modules', 'coverage', 'dist', 'build']);
const BUILTINS = new Set(builtinModules.flatMap((m) => [m, `node:${m}`]));

/** Bundled dependency names: the array form only (`true` bundles the other sections, checked already). */
function bundled(manifest) {
  const list = manifest.bundleDependencies ?? manifest.bundledDependencies;
  return Array.isArray(list) ? list : [];
}

function isMlPackage(name) {
  const lower = name.toLowerCase();
  if (ML_EXACT.has(lower)) return true;
  if (ML_SCOPES.some((s) => (s.endsWith('/') ? lower.startsWith(s) : lower === s || lower.startsWith(`${s}/`)))) return true;
  return ML_PREFIXES.some((p) => lower.startsWith(p));
}

/** The package an import specifier names ('a/b' -> 'a'; '@s/a/b' -> '@s/a'). */
function packageOf(specifier) {
  const parts = specifier.split('/');
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

function isRelative(specifier) {
  return specifier === '.' || specifier === '..' || specifier.startsWith('./') || specifier.startsWith('../');
}

function walk(root, dir, out) {
  for (const entry of readdirSync(path.join(root, dir), { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const rel = dir === '' ? entry.name : `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(root, rel, out);
    } else if (entry.isFile() && SOURCE_EXT.test(entry.name)) {
      out.push(rel);
    }
  }
  return out;
}

function scriptKind(file) {
  if (/\.tsx$/.test(file)) return ts.ScriptKind.TSX;
  if (/\.[cm]?ts$/.test(file)) return ts.ScriptKind.TS;
  if (/\.jsx$/.test(file)) return ts.ScriptKind.JSX;
  return ts.ScriptKind.JS;
}

/** Every module reference in a file: { specifier, line, typeOnly, node }. */
function moduleReferences(sf) {
  const refs = [];
  const line = (node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
  function visit(node) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const typeOnly = node.importClause !== undefined && node.importClause.isTypeOnly;
      refs.push({ specifier: node.moduleSpecifier.text, line: line(node), typeOnly });
    } else if (ts.isExportDeclaration(node) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      refs.push({ specifier: node.moduleSpecifier.text, line: line(node), typeOnly: node.isTypeOnly });
    } else if (ts.isImportEqualsDeclaration(node) && ts.isExternalModuleReference(node.moduleReference)) {
      const expr = node.moduleReference.expression;
      if (ts.isStringLiteral(expr)) refs.push({ specifier: expr.text, line: line(node), typeOnly: node.isTypeOnly });
    } else if (ts.isCallExpression(node)) {
      const callee = node.expression;
      const isDynamicImport = callee.kind === ts.SyntaxKind.ImportKeyword;
      const isRequire = ts.isIdentifier(callee) && callee.text === 'require';
      const arg = node.arguments[0];
      if ((isDynamicImport || isRequire) && arg !== undefined && ts.isStringLiteralLike(arg)) {
        refs.push({ specifier: arg.text, line: line(node), typeOnly: false });
      }
    } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && ts.isStringLiteral(node.argument.literal)) {
      refs.push({ specifier: node.argument.literal.text, line: line(node), typeOnly: true });
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  return refs;
}

/** The name a property access or string element access reads: `a.b` or `a['b']` -> 'b'. */
function accessName(node) {
  if (ts.isPropertyAccessExpression(node)) return node.name.text;
  if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression)) {
    return node.argumentExpression.text;
  }
  return undefined;
}

/** The final identifier an expression names: `crypto`, `globalThis.crypto` -> 'crypto'. */
function tailName(expr) {
  if (ts.isIdentifier(expr)) return expr.text;
  const name = accessName(expr);
  return name;
}

function ambientUses(sf) {
  const found = [];
  const line = (node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
  function visit(node) {
    if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
      const name = accessName(node);
      const owner = tailName(node.expression);
      if (owner === 'Date' && name === 'now') found.push({ line: line(node), what: 'Date.now' });
      if (owner === 'Math' && name === 'random') found.push({ line: line(node), what: 'Math.random' });
      if (owner === 'crypto' && (name === 'getRandomValues' || name === 'randomUUID')) {
        found.push({ line: line(node), what: `crypto.${name}` });
      }
      if (owner === 'performance' && name === 'now') found.push({ line: line(node), what: 'performance.now' });
    } else if (ts.isNewExpression(node) && tailName(node.expression) === 'Date') {
      if (node.arguments === undefined || node.arguments.length === 0) {
        found.push({ line: line(node), what: 'new Date() without an argument' });
      }
    } else if (ts.isCallExpression(node)) {
      const callee = node.expression;
      // `Date()` called without `new` returns the current time as text.
      if (ts.isIdentifier(callee) && callee.text === 'Date') found.push({ line: line(node), what: 'Date() called as a function' });
      // Intl.DateTimeFormat's format() and formatToParts() without a date format the current time.
      const name = accessName(callee);
      if ((name === 'format' || name === 'formatToParts') && node.arguments.length === 0) {
        found.push({ line: line(node), what: `${name}() without a date` });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  return found;
}

function storeConstructions(sf) {
  const found = [];
  const line = (node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
  // Local names bound to the store classes, including import aliases.
  const names = new Map([...STORE_CLASSES].map((c) => [c, c]));
  for (const stmt of sf.statements) {
    const bindings = ts.isImportDeclaration(stmt) ? stmt.importClause?.namedBindings : undefined;
    if (bindings !== undefined && ts.isNamedImports(bindings)) {
      for (const el of bindings.elements) {
        const imported = (el.propertyName ?? el.name).text;
        if (STORE_CLASSES.has(imported)) names.set(el.name.text, imported);
      }
    }
  }
  function visit(node) {
    if (ts.isNewExpression(node)) {
      const local = tailName(node.expression);
      const cls = local === undefined ? undefined : names.get(local);
      if (cls !== undefined) found.push({ line: line(node), what: `new ${cls}` });
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  return found;
}

/** Names `src/index.ts` exports, with the module each comes from when it is a re-export. */
function indexExports(sf) {
  const exports = [];
  const line = (node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
  const isExported = (node) => (ts.getCombinedModifierFlags(node) & ts.ModifierFlags.Export) !== 0;
  for (const stmt of sf.statements) {
    if (ts.isExportDeclaration(stmt)) {
      const from = stmt.moduleSpecifier && ts.isStringLiteral(stmt.moduleSpecifier) ? stmt.moduleSpecifier.text : undefined;
      if (stmt.exportClause === undefined) {
        exports.push({ name: '*', from, line: line(stmt) });
      } else if (ts.isNamespaceExport(stmt.exportClause)) {
        exports.push({ name: stmt.exportClause.name.text, from, line: line(stmt), namespace: true });
      } else {
        for (const el of stmt.exportClause.elements) {
          exports.push({ name: el.name.text, local: (el.propertyName ?? el.name).text, from, line: line(stmt) });
        }
      }
    } else if (ts.isVariableStatement(stmt) && isExported(stmt)) {
      for (const decl of stmt.declarationList.declarations) {
        if (ts.isIdentifier(decl.name)) exports.push({ name: decl.name.text, line: line(stmt) });
      }
    } else if (
      (ts.isFunctionDeclaration(stmt) || ts.isClassDeclaration(stmt) || ts.isInterfaceDeclaration(stmt) ||
        ts.isTypeAliasDeclaration(stmt) || ts.isEnumDeclaration(stmt)) &&
      isExported(stmt) && stmt.name !== undefined
    ) {
      exports.push({ name: stmt.name.text, line: line(stmt) });
    }
  }
  return exports;
}

function inTesting(rel) {
  return rel === 'src/testing' || rel.startsWith('src/testing/');
}

/** The repository path a relative specifier points at, without extension handling. */
function resolveRelative(fromFile, specifier) {
  return path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), specifier));
}

function pointsAt(target, modulePath) {
  // `target` is a resolved specifier; it names `modulePath` with or without an extension or `/index`.
  const bare = target.replace(SOURCE_EXT, '');
  return bare === modulePath || bare === `${modulePath}/index`;
}

const INGEST = 'src/app/ingest';
const MODULE_SUFFIXES = ['', '.ts', '.tsx', '.mts', '.js', '.mjs', '/index.ts', '/index.tsx', '/index.js'];

/** The file a resolved relative specifier names, if it exists. */
function moduleFile(root, target) {
  for (const suffix of MODULE_SUFFIXES) {
    const candidate = `${target}${suffix}`;
    const full = path.join(root, candidate);
    if (SOURCE_EXT.test(candidate) && existsSync(full) && statSync(full).isFile()) return candidate;
  }
  return undefined;
}

/** True when a module re-exports (directly or through further re-exports) from `src/app/ingest`. */
function reexportsIngest(root, target, seen = new Set()) {
  if (pointsAt(target, INGEST)) return true;
  const file = moduleFile(root, target);
  if (file === undefined || seen.has(file)) return false;
  seen.add(file);
  const sf = ts.createSourceFile(file, readFileSync(path.join(root, file), 'utf8'), ts.ScriptTarget.Latest, true, scriptKind(file));
  for (const stmt of sf.statements) {
    if (ts.isExportDeclaration(stmt) && !stmt.isTypeOnly && stmt.moduleSpecifier && ts.isStringLiteral(stmt.moduleSpecifier) &&
      isRelative(stmt.moduleSpecifier.text) && reexportsIngest(root, resolveRelative(file, stmt.moduleSpecifier.text), seen)) {
      return true;
    }
  }
  return false;
}

/**
 * R6: `src/index.ts` must not expose the evidence seam or the test kit. It fails on an export
 * named or bound to `ingestEvidence`; an export from the test kit; an `export *` or namespace
 * export of a module that re-exports `src/app/ingest`; and any runtime import of
 * `src/app/ingest`, of a name `ingestEvidence`, or of a namespace that re-exports it.
 */
function publicApiViolations(root, rel, sf) {
  const out = [];
  const line = (node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
  for (const ex of indexExports(sf)) {
    const target = ex.from !== undefined && isRelative(ex.from) ? resolveRelative(rel, ex.from) : undefined;
    if (ex.name === 'ingestEvidence' || ex.local === 'ingestEvidence') out.push({ line: ex.line, message: 'exports ingestEvidence' });
    if (target !== undefined && inTesting(target)) out.push({ line: ex.line, message: `exports from the test kit "${ex.from}"` });
    if ((ex.name === '*' || ex.namespace) && target !== undefined && reexportsIngest(root, target)) {
      out.push({ line: ex.line, message: `exports everything from "${ex.from}", which reaches src/app/ingest` });
    }
  }
  for (const stmt of sf.statements) {
    if (!ts.isImportDeclaration(stmt) || !ts.isStringLiteral(stmt.moduleSpecifier)) continue;
    const clause = stmt.importClause;
    if (clause !== undefined && clause.isTypeOnly) continue;
    const spec = stmt.moduleSpecifier.text;
    const target = isRelative(spec) ? resolveRelative(rel, spec) : undefined;
    if (target !== undefined && pointsAt(target, INGEST)) {
      out.push({ line: line(stmt), message: 'imports src/app/ingest' });
      continue;
    }
    const bindings = clause?.namedBindings;
    if (bindings !== undefined && ts.isNamedImports(bindings)) {
      for (const el of bindings.elements) {
        if (!el.isTypeOnly && (el.propertyName ?? el.name).text === 'ingestEvidence') out.push({ line: line(stmt), message: 'imports ingestEvidence' });
      }
    } else if (bindings !== undefined && ts.isNamespaceImport(bindings) && target !== undefined && reexportsIngest(root, target)) {
      out.push({ line: line(stmt), message: `imports a namespace from "${spec}", which reaches src/app/ingest` });
    }
  }
  return out;
}

export function check(root) {
  const violations = [];
  const add = (file, line, rule, message) => violations.push({ file, line, rule, message });

  // The package manifest and lock file.
  let devDependencies = {};
  const manifestPath = path.join(root, 'package.json');
  if (existsSync(manifestPath)) {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    devDependencies = manifest.devDependencies ?? {};
    const runtimeSections = ['dependencies', 'optionalDependencies', 'peerDependencies'];
    for (const section of runtimeSections) {
      for (const name of Object.keys(manifest[section] ?? {})) {
        if (!Object.prototype.hasOwnProperty.call(RULED_DEPENDENCIES, name)) {
          add('package.json', 0, 'R2 dependency', `runtime dependency "${name}" in ${section} has no ruling`);
        }
      }
    }
    for (const name of bundled(manifest)) {
      if (!Object.prototype.hasOwnProperty.call(RULED_DEPENDENCIES, name)) {
        add('package.json', 0, 'R2 dependency', `bundled dependency "${name}" has no ruling`);
      }
    }
    for (const section of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
      for (const name of Object.keys(manifest[section] ?? {})) {
        if (isMlPackage(name)) add('package.json', 0, 'R3 no-ai', `ML or language-model package "${name}" in ${section}`);
      }
    }
    for (const name of bundled(manifest)) {
      if (isMlPackage(name)) add('package.json', 0, 'R3 no-ai', `ML or language-model package "${name}" bundled`);
    }
  }
  const lockPath = path.join(root, 'package-lock.json');
  if (existsSync(lockPath)) {
    const lock = JSON.parse(readFileSync(lockPath, 'utf8'));
    for (const key of Object.keys(lock.packages ?? {})) {
      const at = key.lastIndexOf('node_modules/');
      if (at < 0) continue;
      const name = key.slice(at + 'node_modules/'.length);
      if (isMlPackage(name)) add('package-lock.json', 0, 'R3 no-ai', `ML or language-model package "${name}" installed`);
    }
  }

  const files = existsSync(root) && statSync(root).isDirectory() ? walk(root, '', []).sort() : [];
  for (const rel of files) {
    const text = readFileSync(path.join(root, rel), 'utf8');
    const sf = ts.createSourceFile(rel, text, ts.ScriptTarget.Latest, true, scriptKind(rel));
    const inSrc = rel.startsWith('src/');
    const isTest = TEST_FILE.test(rel);

    for (const ref of moduleReferences(sf)) {
      const relative = isRelative(ref.specifier);
      if (!relative && isMlPackage(packageOf(ref.specifier))) {
        add(rel, ref.line, 'R3 no-ai', `imports ML or language-model package "${ref.specifier}"`);
      }
      if (inSrc && !relative) {
        if (!inTesting(rel)) {
          add(rel, ref.line, 'R1 import', `non-relative import "${ref.specifier}" outside src/testing/`);
        } else if (!BUILTINS.has(ref.specifier) && !BUILTINS.has(packageOf(ref.specifier)) &&
          !Object.prototype.hasOwnProperty.call(devDependencies, packageOf(ref.specifier))) {
          add(rel, ref.line, 'R1 import', `"${ref.specifier}" in src/testing/ is neither a Node built-in nor a devDependency`);
        }
      }
      if (relative && !ref.typeOnly && !isTest && !inTesting(rel)) {
        const target = resolveRelative(rel, ref.specifier);
        if (inTesting(target)) add(rel, ref.line, 'R5 test-kit', `runtime import of the test kit "${ref.specifier}" from a non-test file`);
      }
    }

    if (inSrc && !CLOCK_FILES.has(rel)) {
      for (const use of ambientUses(sf)) add(rel, use.line, 'R4 ambient', `${use.what} outside the Clock implementation`);
    }

    if (inSrc && !STORE_ROOT_FILES.has(rel)) {
      for (const use of storeConstructions(sf)) add(rel, use.line, 'R7 store-root', `${use.what} outside src/app/openStore.ts and the store suite`);
    }

    if (rel === 'src/index.ts') {
      for (const v of publicApiViolations(root, rel, sf)) add(rel, v.line, 'R6 public-api', v.message);
    }
  }
  violations.sort((a, b) => (a.file === b.file ? a.line - b.line : a.file < b.file ? -1 : 1) || (a.rule < b.rule ? -1 : 1));
  return { files: files.length, violations };
}

function main(argv) {
  const at = argv.indexOf('--root');
  const root = at >= 0 && argv[at + 1] !== undefined
    ? path.resolve(argv[at + 1])
    : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const { files, violations } = check(root);
  if (violations.length === 0) {
    process.stdout.write(`check: ok (${files} source files)\n`);
    return 0;
  }
  for (const v of violations) {
    process.stderr.write(`${v.file}${v.line > 0 ? `:${v.line}` : ''}  ${v.rule}  ${v.message}\n`);
  }
  process.stderr.write(`check: ${violations.length} violation(s)\n`);
  return 1;
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
