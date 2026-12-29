#!/usr/bin/env node
// Whether an acceptance may be claimed: `npm run release-gate`, or `npm run release-gate -- <ITEM-ID>` for an item's close
// (owner, DC-18, 2026-12-28: "Ensure the module cannot receive final acceptance for host integration while these
// release-blocking defects remain unresolved").
//
// Usage: node scripts/release-gate.mjs [<ITEM-ID>] [--root <directory>]
// Reads `context/release-blockers.json`. With no ID it asks for "module accepted for host integration": every blocker on
// the list must be resolved, an item's own among them. With an ID, only those that block that item's close.
// Exit 0 when none is open; 1 with one line for each that is; 2 when the list can't be read, or is not complete.
//
// A blocker is resolved only by a record: its item's `state: complete` (`items/<ID>/ITEM.yaml`, or the header of
// `items/<ID>.md`), or its gate's `result: passed` in that item's ITEM.yaml. No item and no gate: open. An item marked
// `release_blocking: true` that the list leaves out is an error, and so is an ID under "required" that is not listed or a
// "blocks" that names nothing. This repository's own IDs are pinned by its test, so taking one off changes that too.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const at = args.indexOf('--root');
const root = at >= 0 ? path.resolve(args[at + 1] ?? '') : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scope = args.find((a, i) => !a.startsWith('--') && (at < 0 || i !== at + 1)) ?? 'release';

const stop = (message) => { console.error(`release-gate: ${message}`); process.exit(2); };
const read = (p) => readFileSync(path.join(root, p), 'utf8');

/** An item's own words: its ITEM.yaml, or the header of its queued file. */
function recordOf(id) {
  if (existsSync(path.join(root, 'items', id, 'ITEM.yaml'))) return read(`items/${id}/ITEM.yaml`);
  if (existsSync(path.join(root, 'items', `${id}.md`))) return /^---\n([\s\S]*?)\n---/.exec(read(`items/${id}.md`))?.[1];
  return undefined;
}
const field = (text, name) => new RegExp(`^${name}:[ \\t]*([^\\s#]+)`, 'm').exec(text)?.[1];

/** The result of one gate in an ITEM.yaml's `gates:` list: from its own lines alone, and never where the gate is there twice. */
function gateResult(text, name) {
  const lines = text.split('\n'), at = lines.flatMap((l, i) => { const m = /^([ \t]*)- gate:[ \t]*(\S+)/.exec(l); return m !== null && m[2] === name ? [{ i, indent: m[1].length }] : []; });
  if (at.length > 1) stop(`gate ${name} is there ${at.length} times`);
  if (at.length === 0) return undefined;
  for (const l of lines.slice(at[0].i + 1)) {
    if (l.trim() !== '' && l.length - l.trimStart().length <= at[0].indent) return undefined;
    const m = /^[ \t]+result:[ \t]*(\S+)/.exec(l); if (m !== null) return m[1];
  }
  return undefined;
}
/** Whether a text names a defect's ID as a word of its own. */
const namesId = (text, id) => new RegExp(`(^|[^A-Za-z0-9])${id}([^A-Za-z0-9]|$)`).test(text ?? '');

let list, required;
try { ({ blockers: list, required } = JSON.parse(read('context/release-blockers.json'))); } catch (e) { stop(`context/release-blockers.json can't be read (${e.message})`); }
if (!Array.isArray(list) || list.length === 0) stop('context/release-blockers.json lists nothing: an empty list accepts nothing');

if (!Array.isArray(required) || required.length === 0) stop('context/release-blockers.json has no "required" list of IDs');

/** The items there are, by the exact name of their folder or file. */
const names = existsSync(path.join(root, 'items')) ? readdirSync(path.join(root, 'items')) : [];
const ids = new Set(names.flatMap((name) => (statSync(path.join(root, 'items', name)).isDirectory() ? [name] : name.endsWith('.md') ? [name.slice(0, -3)] : [])));

const seen = new Set();
for (const b of list) {
  for (const key of ['id', 'title', 'blocks', 'decided', 'record']) if (typeof b[key] !== 'string' || b[key] === '') stop(`an entry has no "${key}": ${JSON.stringify(b)}`);
  if (seen.has(b.id)) stop(`${b.id} is listed twice`);
  if (b.blocks !== 'release' && !ids.has(b.blocks)) stop(`${b.id}: it blocks "${b.blocks}", which is neither "release" nor an item`);
  seen.add(b.id);
  if (!existsSync(path.join(root, b.record))) stop(`${b.id}: its record ${b.record} does not exist`);
  if (typeof b.item === 'string' && recordOf(b.item) === undefined) stop(`${b.id}: its item ${b.item} does not exist`);
  // Two ways to be resolved, and only one read, would hide the other; one item for two defects would resolve both when it is done with one.
  if (typeof b.item === 'string' && b.gate !== undefined) stop(`${b.id}: it has both an item and a gate; give the one that resolves it`);
  if (typeof b.item === 'string' && list.some((o) => o !== b && o.item === b.item)) stop(`${b.id}: its item ${b.item} is another defect's too; each needs its own`);
  // The item has to be this defect's own, not some other one that is finished.
  if (typeof b.item === 'string' && ![`items/${b.item}.md`, `items/${b.item}/ITEM.yaml`].some((p) => existsSync(path.join(root, p)) && namesId(read(p), b.id))) stop(`${b.id}: its item ${b.item} does not name it`);
}

for (const id of required) if (!seen.has(id)) stop(`${id} is required and is not on the list: only the owner's word takes it off`);

for (const id of ids) {
  const text = recordOf(id);
  if (text !== undefined && field(text, 'release_blocking') === 'true' && !list.some((b) => b.item === id)) stop(`${id} is marked release_blocking and is not in context/release-blockers.json`);
}

function why(b) {
  if (typeof b.item === 'string') { const state = field(recordOf(b.item), 'state'); return state === 'complete' ? undefined : `${b.item} is ${state ?? 'without a state'}`; }
  if (b.gate !== undefined) { const text = recordOf(b.gate.item), result = text === undefined ? undefined : gateResult(text, b.gate.name); return result === 'passed' ? undefined : `gate ${b.gate.name} of ${b.gate.item} is ${result ?? 'not there'}`; }
  return 'no item has been opened for it';
}

const asked = list.filter((b) => scope === 'release' || b.blocks === scope);
if (scope !== 'release' && !ids.has(scope)) stop(`there is no item ${scope}`);
const open = asked.flatMap((b) => { const reason = why(b); return reason === undefined ? [] : [{ b, reason }]; });
const claim = scope === 'release' ? 'module accepted for host integration' : `${scope} closed`;
if (open.length > 0) {
  console.error(`release-gate: NOT "${claim}". ${open.length} of ${asked.length} open:`);
  for (const { b, reason } of open) console.error(`  ${b.id}  ${b.title} (${reason}; ${b.record})`);
  process.exit(1);
}
console.log(`release-gate: none of ${asked.length} blockers is open for "${claim}". The other conditions in context/SCOPE.md still apply.`);
