// The gate on an acceptance (owner, DC-18, 2026-12-28). Each case writes a small workspace and runs the script on it.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const SCRIPT = path.resolve(__dirname, '..', 'release-gate.mjs');
const REPO = path.resolve(__dirname, '..', '..');
const made: string[] = [];
afterAll(() => { for (const d of made) rmSync(d, { recursive: true, force: true }); });

function workspace(files: Record<string, string>): string {
  const root = mkdtempSync(path.join(os.tmpdir(), 'release-gate-')); made.push(root);
  for (const [name, text] of Object.entries(files)) { mkdirSync(path.dirname(path.join(root, name)), { recursive: true }); writeFileSync(path.join(root, name), text); }
  return root;
}
const gate = (root: string, ...args: string[]): { status: number | null; text: string } => {
  const r = spawnSync(process.execPath, [SCRIPT, ...args, '--root', root], { encoding: 'utf8' });
  return { status: r.status, text: r.stdout + r.stderr };
};
const entry = (o: object): object => ({ id: 'X1', title: 'A defect', blocks: 'release', decided: 'owner', record: 'items/BUG-1.md', item: 'BUG-1', ...o });
const list = (...blockers: object[]): string => JSON.stringify({ required: blockers.length === 0 ? ['X1'] : blockers.map((b) => (b as { id: string }).id), blockers });
const bug = (state: string, more = ''): string => `---\nid: BUG-1\nstate: ${state}          # queued | complete\n${more}---\n\nKnown as X1 and X2. state: complete is only said here in the text.\n`;

describe('[logic] release-gate.mjs', () => {
  test.each(['queued', 'active', 'parked', 'backlog', 'rejected'])('a blocker whose item is %s stops the acceptance', (state) => {
    const r = gate(workspace({ 'context/release-blockers.json': list(entry({})), 'items/BUG-1.md': bug(state) }));
    expect(r.status).toBe(1); expect(r.text).toContain('NOT "module accepted for host integration"'); expect(r.text).toContain(`BUG-1 is ${state}`);
  });
  test('it passes once the item is complete, in its header or its ITEM.yaml', () => {
    expect(gate(workspace({ 'context/release-blockers.json': list(entry({})), 'items/BUG-1.md': bug('complete') })).status).toBe(0);
    expect(gate(workspace({ 'context/release-blockers.json': list(entry({ record: 'items/BUG-1/BUG.md' })), 'items/BUG-1/BUG.md': 'x', 'items/BUG-1/ITEM.yaml': 'id: BUG-1\nstate: complete\ntitle: X1, a defect\n' })).status).toBe(0);
  });
  test('the item opened as a folder speaks, not the queued file it came from', () => {
    expect(gate(workspace({ 'context/release-blockers.json': list(entry({})), 'items/BUG-1.md': bug('complete'), 'items/BUG-1/ITEM.yaml': 'id: BUG-1\nstate: active\n' })).status).toBe(1);
  });
  test('one with no item yet is open, and one that is only proposed too', () => {
    const r = gate(workspace({ 'context/release-blockers.json': list(entry({ item: null, status: 'proposed' })), 'items/BUG-1.md': bug('complete') }));
    expect(r.status).toBe(1); expect(r.text).toContain('no item has been opened');
  });
  test('a gate of an item counts by its own result', () => {
    const files = (result: string): Record<string, string> => ({ 'context/release-blockers.json': list(entry({ item: undefined, blocks: 'S3', record: 'items/S3/ITEM.yaml', gate: { item: 'S3', name: 'repair-X55' } })), 'items/S3/ITEM.yaml': `id: S3\nstate: complete\ngates:\n- gate: other\n  result: passed\n- gate: repair-X55\n  result: ${result}\n  record: result passed\n- gate: last\n  result: passed\n` });
    expect(gate(workspace(files('pending')), 'S3').status).toBe(1); expect(gate(workspace(files('pending'))).status).toBe(1); expect(gate(workspace(files('passed')), 'S3').status).toBe(0);
  });
  test('an item asks only for its own, and the release for all', () => {
    const root = workspace({ 'context/release-blockers.json': list(entry({}), entry({ id: 'X2', blocks: 'S3', item: undefined, gate: { item: 'S3', name: 'g' } })), 'items/BUG-1.md': bug('queued'), 'items/S3/ITEM.yaml': 'state: active\n- gate: g\n  result: passed\n' });
    expect(gate(root, 'S3').status).toBe(0); expect(gate(root).status).toBe(1);
  });
  test('a list that is missing, empty, broken or names a file that is not there accepts nothing', () => {
    expect(gate(workspace({ 'items/BUG-1.md': bug('complete') })).status).toBe(2);
    expect(gate(workspace({ 'context/release-blockers.json': list() })).status).toBe(2);
    expect(gate(workspace({ 'context/release-blockers.json': '{' })).status).toBe(2);
    expect(gate(workspace({ 'context/release-blockers.json': list(entry({ record: 'gone.md' })), 'items/BUG-1.md': bug('complete') })).status).toBe(2);
    expect(gate(workspace({ 'context/release-blockers.json': list(entry({ item: 'BUG-9' })), 'items/BUG-1.md': bug('complete') })).status).toBe(2);
    expect(gate(workspace({ 'context/release-blockers.json': list(entry({}), entry({})), 'items/BUG-1.md': bug('complete') })).status).toBe(2);
  });
  test('an item marked release_blocking that the list leaves out is an error', () => {
    const r = gate(workspace({ 'context/release-blockers.json': list(entry({ item: null })), 'items/BUG-1.md': bug('complete', 'release_blocking: true\n') }));
    expect(r.status).toBe(2); expect(r.text).toContain('is marked release_blocking');
  });
  test('one with no item of its own can\'t be taken off without a sign', () => {
    const { blockers } = JSON.parse(list(entry({}))) as { blockers: object[] };
    const r = gate(workspace({ 'context/release-blockers.json': JSON.stringify({ required: ['X1', 'X42'], blockers }), 'items/BUG-1.md': bug('complete') }));
    expect(r.status).toBe(2); expect(r.text).toContain('X42 is required and is not on the list');
    expect(gate(workspace({ 'context/release-blockers.json': JSON.stringify({ blockers }), 'items/BUG-1.md': bug('complete') })).status).toBe(2);
  });
  test('a "blocks" that names nothing is an error, not a pass', () => {
    const r = gate(workspace({ 'context/release-blockers.json': list(entry({ blocks: 's3', item: undefined, gate: { item: 'S3', name: 'g' } })), 'items/BUG-1.md': bug('complete'), 'items/S3/ITEM.yaml': 'state: active\n- gate: g\n  result: pending\n' }), 'S3');
    expect(r.status).toBe(2); expect(r.text).toContain('it blocks "s3"');
  });
  test('an item that is finished and is about something else resolves nothing', () => {
    const r = gate(workspace({ 'context/release-blockers.json': list(entry({ item: 'FEAT-9' })), 'items/BUG-1.md': bug('queued'), 'items/FEAT-9/ITEM.yaml': 'id: FEAT-9\nstate: complete\ntitle: X12 and more\n' }));
    expect(r.status).toBe(2); expect(r.text).toContain('does not name it');
  });
  test('a gate counts by its own lines: twice is an error, without a result it is open, indented it is found', () => {
    const files = (gates: string): Record<string, string> => ({ 'context/release-blockers.json': list(entry({ item: undefined, blocks: 'S3', record: 'items/S3/ITEM.yaml', gate: { item: 'S3', name: 'g' } })), 'items/S3/ITEM.yaml': `id: S3\nstate: active\ngates:\n${gates}` });
    expect(gate(workspace(files('- gate: g\n  result: passed\n- gate: g\n  result: failed\n')), 'S3').status).toBe(2);
    expect(gate(workspace(files('- gate: g\n  record: none\nother:\n  result: passed\n')), 'S3').status).toBe(1);
    expect(gate(workspace(files('- gate: g\n  record: none\n- gate: h\n  result: passed\n')), 'S3').status).toBe(1);
    expect(gate(workspace(files('  - gate: g\n    result: passed\n')), 'S3').status).toBe(0);
    expect(gate(workspace(files('  - gate: g\n    result: pending\n')), 'S3').status).toBe(1);
  });
  test('an item and a gate at once, or one item for two defects, is an error', () => {
    const both = gate(workspace({ 'context/release-blockers.json': list(entry({ gate: { item: 'S3', name: 'g' } })), 'items/BUG-1.md': bug('complete'), 'items/S3/ITEM.yaml': 'id: S3\nstate: active\ngates:\n- gate: g\n  result: pending\n' }));
    expect(both.status).toBe(2); expect(both.text).toContain('both an item and a gate');
    const { blockers } = JSON.parse(list(entry({}))) as { blockers: Record<string, unknown>[] };
    const two = gate(workspace({ 'context/release-blockers.json': JSON.stringify({ required: ['X1'], blockers: [...blockers, { ...blockers[0], id: 'X2' }] }), 'items/BUG-1.md': bug('complete').replace('X1', 'X1 and X2') }));
    expect(two.status).toBe(2); expect(two.text).toContain('each needs its own');
  });
  test('an item that does not exist can\'t be closed', () => { expect(gate(workspace({ 'context/release-blockers.json': list(entry({})), 'items/BUG-1.md': bug('complete') }), 'S9').status).toBe(2); });
  // The owner's word takes one off this list (D-019). A change here needs his decision beside it.
  test('this repository: every defect that must be repaired before release is on the list', () => {
    const { required, blockers } = JSON.parse(readFileSync(path.join(REPO, 'context', 'release-blockers.json'), 'utf8')) as { required: string[]; blockers: { id: string; blocks: string; item: string }[] };
    expect([...required].sort()).toEqual(['X39', 'X42', 'X43', 'X55', 'X64', 'X65', 'X66', 'X67', 'X68', 'X69', 'X70', 'X71', 'X72']);
    expect(blockers.filter((b) => b.blocks === 'FEAT-001-S3').map((b) => b.id)).toEqual(['X55', 'X68']);
    expect(blockers.filter((b) => b.id === 'X66' || b.id === 'X67').map((b) => [b.blocks, b.item])).toEqual([['release', 'BUG-001-past-due-before-first-month'], ['release', 'BUG-002-past-due-without-amount']]);
    expect(gate(REPO).status).not.toBe(2);
  });
});
