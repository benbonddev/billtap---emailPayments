#!/usr/bin/env node
// The module's guard script, `npm run check` (DD-03, DD-16, DD-19; handoff "Conventions").
//
// Usage: node scripts/check.mjs [--root <directory>]   (default: this repository)
// Exit 0 when the tree keeps every rule below; exit 1 with one line per violation otherwise;
// exit 2 when the root is not a directory.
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
//                 `crypto.getRandomValues`, `crypto.randomUUID`, `performance.now`, a
//                 `format()` / `formatToParts()` call without a date, an alias of `Date`,
//                 `Math`, `crypto` or `performance`, or platform randomness or clocks imported
//                 from `crypto` (anything but its deterministic functions) or `perf_hooks`, in
//                 `src/` outside the Clock implementation; and a runtime import of the Clock
//                 implementation from any non-test `src/` file but the public entry point.
//  R5 test-kit    A runtime import of `src/testing/`, or of a test file, from a non-test file
//                 outside `src/testing/` (test files are `**/__tests__/**` and `*.test.ts`).
//                 `import type` is not runtime.
//  R6 public-api  An export of `ingestEvidence` or of any `src/testing/` symbol from
//                 `src/index.ts`, resolved with the type checker through aliases, barrels,
//                 namespaces and `.js` specifiers.
//  R7 store-root  Constructing a `MemoryEmailStore` or `SqliteEmailStore` (judged by the type the
//                 `new` constructs, subclasses included) outside `src/app/openStore.ts` and the
//                 store suite.
//
// Source is parsed with the TypeScript compiler (a dev dependency; this script is outside
// `src/`), so comments and string contents never count as imports or calls. Dot-named entries
// and build output are skipped only at the repository root.

import { readFileSync, readdirSync, existsSync, realpathSync, statSync } from 'node:fs';
import { builtinModules, createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');

/** Runtime dependencies allowed by a ruling: package name -> ruling ID in decisions/DECISIONS.md. */
const RULED_DEPENDENCIES = Object.freeze({});

/** The Clock implementation: the one file allowed to read device time (R4). */
const CLOCK_FILES = new Set(['src/core/systemClock.ts']);
/** The only production file that may import the Clock implementation: the public entry point. */
const CLOCK_IMPORTERS = new Set(['src/index.ts']);

/** Where the email store may be constructed (R7): the composition root and the store suite. */
const STORE_ROOT_FILES = new Set(['src/app/openStore.ts', 'src/testing/storeSuite.ts']);
const STORE_CLASSES = new Set(['MemoryEmailStore', 'SqliteEmailStore', 'StoreKernel']);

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
    // Dot-named entries and build output are skipped at the repository root only, so nothing
    // inside `src/` escapes the rules by its name; dependencies are skipped everywhere.
    if (dir === '' && entry.name.startsWith('.')) continue;
    const rel = dir === '' ? entry.name : `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || (dir === '' && SKIP_DIRS.has(entry.name))) continue;
      walk(root, rel, out);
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

const AMBIENT_GLOBALS = new Set(['Date', 'Math', 'crypto', 'performance']);
const CRYPTO_MODULES = new Set(['crypto', 'node:crypto']);
const PERF_MODULES = new Set(['perf_hooks', 'node:perf_hooks']);
/** What `src/` may import from `crypto` by name: deterministic functions only. */
const CRYPTO_ALLOWED = new Set(['createHash', 'createHmac', 'timingSafeEqual', 'hash', 'getHashes', 'constants']);

/** Strips parentheses and type assertions around an expression. */
function bare(expr) {
  let e = expr;
  while (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isSatisfiesExpression(e) || ts.isNonNullExpression(e)) e = e.expression;
  return e;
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
    } else if (ts.isNewExpression(node) && tailName(bare(node.expression)) === 'Date') {
      if (node.arguments === undefined || node.arguments.length === 0) {
        found.push({ line: line(node), what: 'new Date() without an argument' });
      }
    } else if (ts.isCallExpression(node)) {
      const callee = bare(node.expression);
      // `Date()` (or `globalThis.Date()`) called without `new` returns the current time as text.
      if (tailName(callee) === 'Date') found.push({ line: line(node), what: 'Date() called as a function' });
      // Intl.DateTimeFormat's format() and formatToParts() without a date format the current time.
      const name = accessName(callee);
      const noDate = node.arguments.length === 0 ||
        (node.arguments.length === 1 && ts.isIdentifier(node.arguments[0]) && node.arguments[0].text === 'undefined');
      if ((name === 'format' || name === 'formatToParts') && noDate) {
        found.push({ line: line(node), what: `${name}() without a date` });
      }
    } else if (ts.isVariableDeclaration(node) && node.initializer !== undefined) {
      // Aliasing or destructuring an ambient global (`const D = Date`, `const { now } = Date`).
      const init = bare(node.initializer);
      const owner = ts.isIdentifier(init) || ts.isPropertyAccessExpression(init) || ts.isElementAccessExpression(init)
        ? tailName(init) : undefined;
      if (owner !== undefined && AMBIENT_GLOBALS.has(owner)) found.push({ line: line(node), what: `an alias of the global ${owner}` });
    } else if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier) && !node.importClause?.isTypeOnly) {
      // Platform randomness and clocks imported by name: the module's Random and Clock ports supply them.
      const spec = node.moduleSpecifier.text;
      if (CRYPTO_MODULES.has(spec) || PERF_MODULES.has(spec)) {
        const clause = node.importClause;
        const bindings = clause?.namedBindings;
        const names = bindings !== undefined && ts.isNamedImports(bindings)
          ? bindings.elements.filter((el) => !el.isTypeOnly).map((el) => (el.propertyName ?? el.name).text)
          : [];
        const banned = CRYPTO_MODULES.has(spec)
          ? names.filter((n) => !CRYPTO_ALLOWED.has(n))
          : names.filter((n) => n === 'performance');
        const whole = clause !== undefined && (clause.name !== undefined || (bindings !== undefined && ts.isNamespaceImport(bindings)));
        if (banned.length > 0 || (whole && PERF_MODULES.has(spec))) {
          found.push({ line: line(node), what: `${banned.join(', ') || 'performance'} imported from ${spec}` });
        } else if (whole) {
          found.push({ line: line(node), what: `the whole ${spec} module imported (its randomness is reachable)` });
        }
      }
    } else if (ts.isExportDeclaration(node) && !node.isTypeOnly && node.moduleSpecifier !== undefined &&
      ts.isStringLiteral(node.moduleSpecifier) && (CRYPTO_MODULES.has(node.moduleSpecifier.text) || PERF_MODULES.has(node.moduleSpecifier.text))) {
      // Re-exporting from crypto or perf_hooks passes the same names on.
      const spec = node.moduleSpecifier.text;
      const clause = node.exportClause;
      const names = clause !== undefined && ts.isNamedExports(clause)
        ? clause.elements.filter((el) => !el.isTypeOnly).map((el) => (el.propertyName ?? el.name).text)
        : undefined;
      const banned = names === undefined ? ['*'] : CRYPTO_MODULES.has(spec)
        ? names.filter((n) => !CRYPTO_ALLOWED.has(n)) : names.filter((n) => n === 'performance');
      if (banned.length > 0) found.push({ line: line(node), what: `${banned.join(', ')} re-exported from ${spec}` });
    }
    // `require`, `import x = require()` and `import()` bind the whole module.
    const whole = ts.isImportEqualsDeclaration(node) && !node.isTypeOnly && ts.isExternalModuleReference(node.moduleReference)
      ? node.moduleReference.expression
      : ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
        (ts.isIdentifier(node.expression) && node.expression.text === 'require'))
        ? node.arguments[0] : undefined;
    if (whole !== undefined && ts.isStringLiteralLike(whole) && (CRYPTO_MODULES.has(whole.text) || PERF_MODULES.has(whole.text))) {
      found.push({ line: line(node), what: `the whole ${whole.text} module loaded (its randomness and clocks are reachable)` });
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  return found;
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

/**
 * A type-checked program over every source file in `src/`, so R6 and R7 resolve bindings as the
 * compiler does: through aliases, barrels, `export *`, namespaces and `.js` specifiers.
 */
function srcProgram(root, files) {
  const rootNames = files.filter((f) => f.startsWith('src/')).map((f) => path.join(root, f));
  const program = ts.createProgram(rootNames, {
    noEmit: true,
    allowJs: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    skipLibCheck: true,
    types: [],
  });
  return { program, checker: program.getTypeChecker() };
}

function relOf(root, fileName) {
  return path.relative(root, fileName).split(path.sep).join('/');
}

/** Follows import and export aliases to the symbol they finally name. */
function resolveAlias(checker, symbol) {
  return symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
}

/**
 * R6: what `src/index.ts` exports, followed to its declarations. It fails on any export that is,
 * or whose value is, `ingestEvidence` declared in `src/app/ingest`, or a declaration in
 * `src/testing/`; on a namespace that contains either; and on any runtime import of
 * `src/app/ingest` or of a binding that resolves to `ingestEvidence`.
 */
function publicApiViolations(root, rel, ctx) {
  const out = [];
  const { program, checker } = ctx;
  const sf = program.getSourceFile(path.join(root, rel));
  if (sf === undefined) return out;
  const line = (node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;

  /** Why a symbol is forbidden in the public API, or undefined. */
  function forbidden(symbol, seen) {
    const target = resolveAlias(checker, symbol);
    if (seen.has(target)) return undefined;
    seen.add(target);
    for (const decl of target.declarations ?? []) {
      const file = relOf(root, decl.getSourceFile().fileName);
      if (inTesting(file)) return `a test-kit symbol from ${file}`;
      if (pointsAt(file, INGEST) && target.name === 'ingestEvidence') return 'ingestEvidence';
      if (ts.isSourceFile(decl) || ts.isModuleDeclaration(decl)) {
        for (const member of checker.getExportsOfModule(target)) {
          const why = forbidden(member, seen);
          if (why !== undefined) return `${why}, through the namespace ${target.name}`;
        }
      }
      if (ts.isVariableDeclaration(decl) && decl.initializer !== undefined) {
        const why = forbiddenValue(decl.initializer, seen);
        if (why !== undefined) return why;
      }
    }
    return undefined;
  }

  /** A value expression that is, or directly carries, a forbidden binding. */
  function forbiddenValue(expr, seen) {
    let e = expr;
    while (ts.isParenthesizedExpression(e) || ts.isAsExpression(e) || ts.isSatisfiesExpression(e) || ts.isNonNullExpression(e)) e = e.expression;
    if (ts.isIdentifier(e) || ts.isPropertyAccessExpression(e)) {
      const sym = checker.getSymbolAtLocation(e);
      return sym === undefined ? undefined : forbidden(sym, seen);
    }
    if (ts.isObjectLiteralExpression(e) || ts.isArrayLiteralExpression(e)) {
      const parts = ts.isObjectLiteralExpression(e) ? e.properties : e.elements;
      for (const p of parts) {
        const inner = ts.isShorthandPropertyAssignment(p)
          ? checker.getShorthandAssignmentValueSymbol(p)
          : undefined;
        const why = inner !== undefined
          ? forbidden(inner, seen)
          : ts.isPropertyAssignment(p) ? forbiddenValue(p.initializer, seen)
          : ts.isSpreadAssignment(p) || ts.isSpreadElement(p) ? forbiddenValue(p.expression, seen)
          : ts.isExpression(p) ? forbiddenValue(p, seen) : undefined;
        if (why !== undefined) return why;
      }
    }
    return undefined;
  }

  const moduleSymbol = checker.getSymbolAtLocation(sf);
  if (moduleSymbol !== undefined) {
    for (const exp of checker.getExportsOfModule(moduleSymbol)) {
      const decl = exp.declarations?.[0];
      const at = decl !== undefined && decl.getSourceFile() === sf ? line(decl) : 1;
      if (exp.name === 'ingestEvidence') { out.push({ line: at, message: 'exports ingestEvidence' }); continue; }
      const why = forbidden(exp, new Set());
      if (why !== undefined) out.push({ line: at, message: `exports ${exp.name}, which is ${why}` });
    }
  }
  for (const stmt of sf.statements) {
    if (!ts.isImportDeclaration(stmt) || !ts.isStringLiteral(stmt.moduleSpecifier)) continue;
    const clause = stmt.importClause;
    if (clause !== undefined && clause.isTypeOnly) continue;
    const spec = stmt.moduleSpecifier.text;
    if (isRelative(spec) && pointsAt(resolveRelative(rel, spec).replace(/\.js$/, ''), INGEST)) {
      out.push({ line: line(stmt), message: 'imports src/app/ingest' });
      continue;
    }
    const bindings = clause?.namedBindings;
    if (bindings !== undefined && ts.isNamedImports(bindings)) {
      for (const el of bindings.elements) {
        if (el.isTypeOnly) continue;
        const sym = checker.getSymbolAtLocation(el.name);
        if (sym !== undefined && forbidden(sym, new Set()) === 'ingestEvidence') out.push({ line: line(stmt), message: 'imports ingestEvidence' });
      }
    }
  }
  return out;
}

/** True when a type is, or derives from, one of the store classes (unions: any member). */
function isStoreType(checker, type, seen = new Set()) {
  if (seen.has(type)) return false;
  seen.add(type);
  if (type.isUnionOrIntersection()) return type.types.some((t) => isStoreType(checker, t, seen));
  const symbol = type.getSymbol();
  if (symbol !== undefined && STORE_CLASSES.has(symbol.name) && (symbol.flags & ts.SymbolFlags.Class) !== 0) return true;
  if (type.isClassOrInterface()) return checker.getBaseTypes(type).some((t) => isStoreType(checker, t, seen));
  return false;
}

/**
 * R7 with the checker: a `new` is judged by what it constructs, so a class held in a variable, a
 * conditional, a lookup object or a subclass is caught as well as the class name itself.
 */
function storeConstructionsResolved(sf, checker) {
  const found = [];
  function visit(node) {
    if (ts.isNewExpression(node)) {
      const sym = checker.getSymbolAtLocation(node.expression);
      const named = sym !== undefined ? resolveAlias(checker, sym).name : tailName(node.expression);
      if ((named !== undefined && STORE_CLASSES.has(named)) || isStoreType(checker, checker.getTypeAtLocation(node))) {
        found.push({ line: sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1, what: `new ${node.expression.getText(sf)} (an email store)` });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  return found;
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
  // The type-checked program is built only when R6 or R7 has something to resolve.
  const texts = new Map(files.map((f) => [f, readFileSync(path.join(root, f), 'utf8')]));
  const needsProgram = files.some((f) => f === 'src/index.ts' ||
    (f.startsWith('src/') && [...STORE_CLASSES].some((c) => texts.get(f).includes(c))));
  const ctx = needsProgram ? srcProgram(root, files) : undefined;
  for (const rel of files) {
    const text = texts.get(rel);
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
        // A test file may import the kit, so production code importing a test file would reach it.
        else if (TEST_FILE.test(target) || TEST_FILE.test(`${target}.ts`) || TEST_FILE.test(`${target}/`)) {
          add(rel, ref.line, 'R5 test-kit', `runtime import of a test file "${ref.specifier}" from a non-test file`);
        }
      }
    }

    // The Clock implementation reaches the module only as the injected `Clock`: no `src/` file but
    // the public entry point (and tests) may load it, so no component can read device time through it.
    if (inSrc && !isTest && !CLOCK_FILES.has(rel) && !CLOCK_IMPORTERS.has(rel)) {
      for (const ref of moduleReferences(sf)) {
        if (ref.typeOnly || !isRelative(ref.specifier)) continue;
        const target = resolveRelative(rel, ref.specifier).replace(SOURCE_EXT, '');
        if ([...CLOCK_FILES].some((f) => f.replace(SOURCE_EXT, '') === target)) {
          add(rel, ref.line, 'R4 ambient', `imports the Clock implementation "${ref.specifier}"; take a Clock as a dependency`);
        }
      }
    }
    if (inSrc && !CLOCK_FILES.has(rel)) {
      for (const use of ambientUses(sf)) add(rel, use.line, 'R4 ambient', `${use.what} outside the Clock implementation`);
    }

    if (inSrc && !STORE_ROOT_FILES.has(rel)) {
      const checked = ctx?.program.getSourceFile(path.join(root, rel));
      const uses = ctx !== undefined && checked !== undefined ? storeConstructionsResolved(checked, ctx.checker) : [];
      for (const use of uses) add(rel, use.line, 'R7 store-root', `${use.what} outside src/app/openStore.ts and the store suite`);
    }

    if (rel === 'src/index.ts') {
      for (const v of publicApiViolations(root, rel, ctx)) add(rel, v.line, 'R6 public-api', v.message);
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
  if (!existsSync(root) || !statSync(root).isDirectory()) {
    process.stderr.write(`check: --root ${root} is not a directory\n`);
    return 2;
  }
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

/** True when this file is the program Node was asked to run, however the path was spelled. */
function isEntryPoint() {
  const entry = process.argv[1];
  if (entry === undefined) return false;
  try {
    return realpathSync(path.resolve(entry)) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isEntryPoint()) {
  process.exitCode = main(process.argv.slice(2));
}
