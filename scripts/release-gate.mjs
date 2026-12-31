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
// A blocker is resolved only by a record: `state: complete` of the item that says `resolves: <its ID>` (`items/<ID>/ITEM.yaml`,
// or the header of `items/<ID>.md`), or the `result: passed` of its own gate, in the `gates:` list of that item's ITEM.yaml. No item and no gate: open. An item marked
// `release_blocking: true` that the list leaves out is an error, so is any value of it but `true` or `false`, and so is an ID under "required" that is not listed or a
// "blocks" that names nothing. This repository's own IDs are pinned by its test, so taking one off changes that too.

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const at = args.indexOf('--root');
const root = at >= 0 ? path.resolve(args[at + 1] ?? '') : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const scope = args.find((a, i) => !a.startsWith('--') && (at < 0 || i !== at + 1)) ?? 'release';

const stop = (message) => { console.error(`release-gate: ${message}`); process.exit(2); };
/** A file's text, whichever line ends it has. */
const read = (p) => readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n');

/** An item's own words: its ITEM.yaml, or the header of its queued file. */
function recordOf(id) {
  if (existsSync(path.join(root, 'items', id, 'ITEM.yaml'))) return read(`items/${id}/ITEM.yaml`);
  if (existsSync(path.join(root, 'items', `${id}.md`))) return /^---\n([\s\S]*?)\n---/.exec(read(`items/${id}.md`))?.[1];
  return undefined;
}
/** A value as its line gives it, up to a comment. */
const plain = (value) => value.replace(/(^|[ \t])#.*$/, '').trim();
/** A key at a depth, quoted or not, and what follows it on its line. */
const keyed = (line, depth, name) => new RegExp(`^${depth}(["']?)${name}\\1[ \\t]*:(?:[ \\t]+(.*))?\\r?$`).exec(line);
/** Whether a line after a value at a depth opens something new: a key or a list entry no deeper than it, or a document's end. */
const opens = (line, depth) => /^[ \t]*/.exec(line)[0].length <= depth.length && /^[ \t]*(-([ \t]|$)|(["']?)[^\s"'#][^"'#]*\3[ \t]*:([ \t]|\r?$)|---|\.\.\.)/.test(line);
/** The whole value that `lines[at]` starts. One that goes on to the next line says more than its first line, so it stops the gate. */
function whole(lines, at, value, depth, name) {
  const said = plain(value ?? ''), next = lines.slice(at + 1).find((l) => !/^\s*(#.*)?$/.test(l));
  if (said !== '' && next !== undefined && !opens(next, depth)) stop(`"${name}" goes on after its line ("${said}")`);
  return said;
}
/** A top-level field of a record. Given twice it says two things, so neither counts, whatever the second one holds. */
function field(text, name) {
  const lines = text.split('\n'), all = lines.flatMap((l, i) => { const m = keyed(l, '', name); return m === null ? [] : [whole(lines, i, m[2], '', name)]; });
  if (all.length > 1) stop(`"${name}" is there ${all.length} times in one record`);
  return all[0] === '' ? undefined : all[0];
}

/**
 * The one entry of a gate in an ITEM.yaml's own `gates:` list, and its own result (X73). Every entry of that list starts with
 * `- gate: <name>`, a plain word or a quoted one; one written another way could be this gate's, so it stops the gate. The whole name is compared, and only a
 * `result:` at the depth of the entry's own keys is its result: one deeper is an earlier round's, or a note's.
 */
function gateEntry(text, name) {
  const lines = text.split('\n'), heads = lines.flatMap((l, i) => (keyed(l, '', 'gates') !== null ? [i] : []));
  if (heads.length > 1) stop('one record has two "gates:" lists');
  if (heads.length === 0 || plain(keyed(lines[heads[0]], '', 'gates')[2] ?? '') !== '') return undefined;
  const list = []; for (const l of lines.slice(heads[0] + 1)) { if (/^[^\s#-]/.test(l)) break; list.push(l); }
  const says = (l) => !/^\s*(#.*)?$/.test(l), indent = (l) => /^[ \t]*/.exec(l)[0], head = list.find(says);
  if (head === undefined) return undefined;
  const depth = indent(head), keys = `${depth}  `;
  const starts = list.flatMap((l, i) => (says(l) && indent(l).length <= depth.length ? [i] : []));
  const other = starts.map((i) => list[i]).find((l) => !l.startsWith(`${depth}- gate: `) || /^([>|!&*]|".*\\|$)/.test(plain(l.slice(`${depth}- gate: `.length))));
  if (other !== undefined) stop(`the "gates:" list has an entry that doesn't start with "- gate: " and a plain name ("${other.trim()}")`);
  const entries = starts.map((at, k) => list.slice(at, starts[k + 1])).filter((e) => {
    const m = keyed(e[0].replace('- ', '  '), keys, 'gate');
    return m !== null && plain(m[2] ?? '').replace(/^(["'])(.*)\1$/, '$2') === name && whole(e, 0, m[2], keys, 'gate') !== '';
  });
  if (entries.length > 1) stop(`gate ${name} is there ${entries.length} times`);
  if (entries.length === 0) return undefined;
  const own = entries[0].flatMap((l, i) => { const m = keyed(l, keys, 'result'); return m === null ? [] : [whole(entries[0], i, m[2], keys, 'result')]; });
  if (own.length > 1) stop(`gate ${name} has ${own.length} results of its own`);
  return { result: own[0] === '' ? undefined : own[0], text: entries[0].join('\n') };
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
  // The item has to be this defect's own, not some other one that is finished: it says so in a field, `resolves: <ID>`. That it
  // names the ID somewhere is not enough, for a finished item may name a defect that it put off.
  if (typeof b.item === 'string' && field(recordOf(b.item), 'resolves') !== b.id) stop(`${b.id}: its item ${b.item} does not say "resolves: ${b.id}"`);
  // One gate for two defects would resolve both when it passes for one (X74), and its own entry has to name the defect.
  if (b.gate !== undefined && (typeof b.gate.item !== 'string' || typeof b.gate.name !== 'string')) stop(`${b.id}: its gate needs an "item" and a "name"`);
  if (b.gate !== undefined && list.some((o) => o !== b && o.gate !== undefined && o.gate.item === b.gate.item && o.gate.name === b.gate.name)) stop(`${b.id}: gate ${b.gate.name} is another defect's too; each needs its own`);
  if (b.gate !== undefined) { const text = recordOf(b.gate.item), entry = text === undefined ? undefined : gateEntry(text, b.gate.name); if (entry !== undefined && !namesId(entry.text, b.id)) stop(`${b.id}: gate ${b.gate.name} of ${b.gate.item} does not name it`); }
}

for (const id of required) if (!seen.has(id)) stop(`${id} is required and is not on the list: only the owner's word takes it off`);

for (const id of ids) {
  const text = recordOf(id), blocking = text === undefined ? undefined : field(text, 'release_blocking');
  const said = text !== undefined && text.split('\n').some((l) => keyed(l, '', 'release_blocking') !== null);
  if (said && blocking !== 'true' && blocking !== 'false') stop(`${id} says release_blocking: ${blocking ?? 'nothing'}; it is true or false`);
  if (blocking === 'true' && !list.some((b) => b.item === id)) stop(`${id} is marked release_blocking and is not in context/release-blockers.json`);
}

function why(b) {
  if (typeof b.item === 'string') { const state = field(recordOf(b.item), 'state'); return state === 'complete' ? undefined : `${b.item} is ${state ?? 'without a state'}`; }
  if (b.gate !== undefined) { const text = recordOf(b.gate.item), result = text === undefined ? undefined : gateEntry(text, b.gate.name)?.result; return result === 'passed' ? undefined : `gate ${b.gate.name} of ${b.gate.item} is ${result ?? 'not there'}`; }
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
