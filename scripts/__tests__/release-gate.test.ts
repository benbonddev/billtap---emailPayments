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
const bug = (state: string, more = 'resolves: X1\n'): string => `---\nid: BUG-1\nstate: ${state}          # queued | complete\n${more}---\n\nKnown as X1 and X2. state: complete is only said here in the text.\n`;

describe('[logic] release-gate.mjs', () => {
  test.each(['queued', 'active', 'parked', 'backlog', 'rejected'])('a blocker whose item is %s stops the acceptance', (state) => {
    const r = gate(workspace({ 'context/release-blockers.json': list(entry({})), 'items/BUG-1.md': bug(state) }));
    expect(r.status).toBe(1); expect(r.text).toContain('NOT "module accepted for host integration"'); expect(r.text).toContain(`BUG-1 is ${state}`);
  });
  test('it passes once the item is complete, in its header or its ITEM.yaml', () => {
    expect(gate(workspace({ 'context/release-blockers.json': list(entry({})), 'items/BUG-1.md': bug('complete') })).status).toBe(0);
    expect(gate(workspace({ 'context/release-blockers.json': list(entry({ record: 'items/BUG-1/BUG.md' })), 'items/BUG-1/BUG.md': 'x', 'items/BUG-1/ITEM.yaml': 'id: BUG-1\nstate: complete\nresolves: X1\n' })).status).toBe(0);
  });
  test('the item opened as a folder speaks, not the queued file it came from', () => {
    expect(gate(workspace({ 'context/release-blockers.json': list(entry({})), 'items/BUG-1.md': bug('complete'), 'items/BUG-1/ITEM.yaml': 'id: BUG-1\nstate: active\nresolves: X1\n' })).status).toBe(1);
  });
  test('one with no item yet is open, and one that is only proposed too', () => {
    const r = gate(workspace({ 'context/release-blockers.json': list(entry({ item: null, status: 'proposed' })), 'items/BUG-1.md': bug('complete') }));
    expect(r.status).toBe(1); expect(r.text).toContain('no item has been opened');
  });
  test('a gate of an item counts by its own result', () => {
    const files = (result: string): Record<string, string> => ({ 'context/release-blockers.json': list(entry({ item: undefined, blocks: 'S3', record: 'items/S3/ITEM.yaml', gate: { item: 'S3', name: 'repair-X55' } })), 'items/S3/ITEM.yaml': `id: S3\nstate: complete\ngates:\n- gate: other\n  result: passed\n- gate: repair-X55\n  result: ${result}\n  record: X1, result passed\n- gate: last\n  result: passed\n` });
    expect(gate(workspace(files('pending')), 'S3').status).toBe(1); expect(gate(workspace(files('pending'))).status).toBe(1); expect(gate(workspace(files('passed')), 'S3').status).toBe(0);
  });
  test('an item asks only for its own, and the release for all', () => {
    const root = workspace({ 'context/release-blockers.json': list(entry({}), entry({ id: 'X2', blocks: 'S3', item: undefined, gate: { item: 'S3', name: 'g' } })), 'items/BUG-1.md': bug('queued'), 'items/S3/ITEM.yaml': 'state: active\ngates:\n- gate: g\n  result: passed\n  record: X2\n' });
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
    expect(r.status).toBe(2); expect(r.text).toContain('does not say "resolves: X1"');
  });
  test('a gate counts by its own lines: twice is an error, without a result it is open, indented it is found', () => {
    const files = (gates: string): Record<string, string> => ({ 'context/release-blockers.json': list(entry({ item: undefined, blocks: 'S3', record: 'items/S3/ITEM.yaml', gate: { item: 'S3', name: 'g' } })), 'items/S3/ITEM.yaml': `id: S3\nstate: active\ngates:\n${gates}` });
    expect(gate(workspace(files('- gate: g\n  result: passed\n- gate: g\n  result: failed\n')), 'S3').status).toBe(2);
    expect(gate(workspace(files('- gate: g\n  record: X1\nother:\n  result: passed\n')), 'S3').status).toBe(1);
    expect(gate(workspace(files('- gate: g\n  record: X1\n- gate: h\n  result: passed\n')), 'S3').status).toBe(1);
    expect(gate(workspace(files('  - gate: g\n    result: passed\n    record: X1\n')), 'S3').status).toBe(0);
    expect(gate(workspace(files('  - gate: g\n    result: pending\n    record: X1\n')), 'S3').status).toBe(1);
  });
  // X73 (owner, DC-20): only the gate's own result counts. Each of these passed, or could, on the script before.
  test.each([
    ['an earlier round in the entry, then its own result', '- gate: g\n  record: X1\n  rounds:\n  - round: 1\n    result: passed\n  result: pending\n', 1],
    ['its own result, then an earlier round', '- gate: g\n  record: X1\n  result: failed\n  rounds:\n    - result: passed\n', 1],
    ['an earlier round and no result of its own', '- gate: g\n  record: X1\n  rounds:\n    - result: passed\n', 1],
    ['the words in a note', '- gate: g\n  record: |\n    X1\n    result: passed\n  result: pending\n', 1],
    ['the gate itself only in a note', '- gate: h\n  record: |\n    X1\n    - gate: g\n      result: passed\n', 1],
    ['the gate itself in another list', '- gate: h\n  result: passed\nolder:\n- gate: g\n  result: passed\n  record: X1\n', 1],
    ['two results of its own', '- gate: g\n  record: X1\n  result: passed\n  result: pending\n', 2],
    ['two gates lists', '- gate: g\n  record: X1\n  result: pending\ngates:\n- gate: g\n  record: X1\n  result: passed\n', 2],
    ['passed with a condition', '- gate: g\n  record: X1\n  result: passed with X1 deferred\n', 1],
    ['its own result, passed, beside an earlier failed round', '- gate: g\n  record: X1\n  rounds:\n    - result: failed\n  result: passed # second round\n', 0],
  ])('the gate\'s own result alone counts: %s', (_name, gates, status) => {
    const files = { 'context/release-blockers.json': list(entry({ item: undefined, blocks: 'S3', record: 'items/S3/ITEM.yaml', gate: { item: 'S3', name: 'g' } })), 'items/S3/ITEM.yaml': `id: S3\nstate: active\ngates:\n${gates}` };
    expect(gate(workspace(files), 'S3').status).toBe(status); expect(gate(workspace(files)).status).toBe(status);
  });
  test('an item with two states says two things, and that is an error', () => {
    const r = gate(workspace({ 'context/release-blockers.json': list(entry({})), 'items/BUG-1.md': bug('complete', 'resolves: X1\nstate: queued\n') }));
    expect(r.status).toBe(2); expect(r.text).toContain('is there 2 times');
  });
  // The whole of a value counts, also where it goes on to the next line, as YAML reads it.
  test.each([
    ['a state that goes on', 'state: complete\n  pending code review\nresolves: X1\n', 2],
    ['after a blank line and a comment', 'state: complete\n\n  # so far\n  pending code review\nresolves: X1\n', 2],
    ['a state that goes on at the margin', 'state: complete\npending code review\nresolves: X1\n', 2],
    ['what it resolves is put off', 'state: complete\nresolves: X1\n  is put off\n', 2],
    ['a second state that is nested', 'state: complete\nresolves: X1\nstate:\n  now: queued\n', 2],
    ['a second state that is empty', 'state: complete\nresolves: X1\nstate:\n', 2],
    ['a second state whose key is in quotes', 'state: complete\nresolves: X1\n"state": queued\n', 2],
    ['a state that is a block', 'state: |\n  complete\nresolves: X1\n', 2],
    ['only a nested state', 'state:\n  now: complete\nresolves: X1\n', 1],
    ['a comment and a blank line after it', 'state: complete # done\n\n  # a note of its own\nresolves: X1\nnotes:\n  - pending\n', 0],
    ['written with a tab and a carriage return', 'state:\tcomplete\r\nresolves: X1\r\n', 0],
  ])('the whole value of an item\'s field counts: %s', (_name, fields, status) => {
    const list_ = { 'context/release-blockers.json': list(entry({ record: 'items/BUG-1/BUG.md' })), 'items/BUG-1/BUG.md': 'x' };
    expect(gate(workspace({ ...list_, 'items/BUG-1/ITEM.yaml': `id: BUG-1\n${fields}` })).status).toBe(status);
    expect(gate(workspace({ 'context/release-blockers.json': list(entry({})), 'items/BUG-1.md': `---\nid: BUG-1\n${fields}---\n\ntext\n` })).status).toBe(status);
  });
  test.each([
    ['a result that goes on', '- gate: g\n  record: X1\n  result: passed\n    with X1 deferred\n', 2],
    ['a result that goes on, last but one', '- gate: g\n  result: passed\n    with X1 deferred\n  record: X1\n', 2],
    ['a gate whose name only starts so', '- gate: g draft, not the gate\n  record: X1\n  result: passed\n', 1],
    ['a gate whose name goes on', '- gate: g\n    draft\n  record: X1\n  result: passed\n', 2],
    ['a second result whose key is in quotes', '- gate: g\n  record: X1\n  result: passed\n  "result": pending\n', 2],
    ['a second entry whose name is in quotes', '- gate: g\n  record: X1\n  result: passed\n- gate: "g"\n  result: pending\n', 2],
    ['a second list whose key is in quotes', '- gate: g\n  record: X1\n  result: passed\n"gates":\n- gate: g\n  result: pending\n', 2],
    ['a name with a comment behind it', '- gate: g # the second\n  record: X1\n  result: passed\n', 0],
    ['a word with a # in it', '- gate: g\n  record: X1\n  result: passed#later\n', 1],
    ['a second entry whose name is not first', '- gate: g\n  record: X1\n  result: passed\n- result: pending\n  gate: g\n', 2],
    ['a second entry with more spaces', '- gate: g\n  record: X1\n  result: passed\n-   gate: g\n    result: pending\n', 2],
    ['a second entry in braces', '- gate: g\n  record: X1\n  result: passed\n- {gate: g, result: pending}\n', 2],
    ['an entry that opens with a dash alone', '- gate: g\n  record: X1\n-\n  result: passed\n', 2],
    ['a first entry whose name is not first', '- result: pending\n  gate: g\n- gate: g\n  record: X1\n  result: passed\n', 2],
    ['a second entry whose key is in quotes', '- gate: g\n  record: X1\n  result: passed\n- "gate": g\n  result: pending\n', 2],
    ['the same, all of it indented', '  - gate: g\n    record: X1\n    result: passed\n  -\n    gate: g\n    result: pending\n', 2],
    ['an entry written so before a second of its name', '# the gates\n\n- {gate: h}\n- gate: g\n  record: X1\n  result: passed\n', 2],
    ['a second name on the next line', '- gate: g\n  record: X1\n  result: passed\n- gate: >-\n    g\n  result: pending\n', 2],
    ['the same, line by line', '- gate: g\n  record: X1\n  result: passed\n- gate: |\n    g\n  result: pending\n', 2],
    ['a second name behind a comment', '- gate: g\n  record: X1\n  result: passed\n- gate: # note\n    g\n  result: pending\n', 2],
    ['a second name with nothing on its line', '- gate: g\n  record: X1\n  result: passed\n- gate: \n    g\n  result: pending\n', 2],
    ['a second name with a tag', '- gate: g\n  record: X1\n  result: passed\n- gate: !!str g\n  result: pending\n', 2],
    ['a second name with an anchor', '- gate: g\n  record: X1\n  result: passed\n- gate: &a g\n  result: pending\n', 2],
    ['a second name by an alias', '- gate: g\n  record: X1\n  result: passed\n- gate: *a\n  result: pending\n', 2],
    ['a second name with an escape', '- gate: g\n  record: X1\n  result: passed\n- gate: "\\x67"\n  result: pending\n', 2],
    ['another gate whose name is in quotes', '- gate: g\n  record: X1\n  result: passed\n- gate: "h" # later\n  result: pending\n', 0],
    ['entries with blank lines and comments between them', '\n# first\n- gate: h\n  result: failed\n\n# second\n- gate: g\n  record: X1\n  result: passed\n', 0],
    ['its result, then a list of rounds', '- gate: g\n  record: X1\n  result: passed\n  rounds:\n  - round: 1\n    result: failed\n', 0],
  ])('the whole of a gate\'s name and result counts: %s', (_name, gates, status) => {
    const files = { 'context/release-blockers.json': list(entry({ item: undefined, blocks: 'S3', record: 'items/S3/ITEM.yaml', gate: { item: 'S3', name: 'g' } })), 'items/S3/ITEM.yaml': `id: S3\nstate: active\ngates:\n${gates}` };
    expect(gate(workspace(files), 'S3').status).toBe(status); expect(gate(workspace(files)).status).toBe(status);
  });
  // X74 (owner, DC-20): each defect needs its own proof.
  test.each([
    ['"true"', 2], ['True', 2], ['yes', 2], ["'true'", 2], ['on', 2], ['', 2], ['# later', 2], ['no', 2], ['true and more', 2], ['true', 2], ['true # its own ticket', 2],
    ['false', 0], ['false # not yet', 0],
  ])('an item that says release_blocking: %s and is not on the list', (value, status) => {
    const files = { 'context/release-blockers.json': list(entry({})), 'items/BUG-1.md': bug('complete') };
    expect(gate(workspace({ ...files, 'items/BUG-2.md': `---\nid: BUG-2\nrelease_blocking: ${value}\nstate: queued\n---\n\ntext\n` })).status).toBe(status);
    expect(gate(workspace({ ...files, 'items/BUG-2/ITEM.yaml': `id: BUG-2\nrelease_blocking: ${value}\nstate: queued\n` })).status).toBe(status);
  });
  test('a record is read with either line end', () => {
    const windows = (text: string): string => text.replace(/\n/g, '\r\n');
    const files = { 'context/release-blockers.json': list(entry({})), 'items/BUG-1.md': bug('complete') };
    expect(gate(workspace({ ...files, 'items/BUG-1.md': windows(bug('complete')) })).status).toBe(0);
    expect(gate(workspace({ ...files, 'items/BUG-1.md': windows(bug('queued')) })).status).toBe(1);
    const hidden = gate(workspace({ ...files, 'items/BUG-2.md': windows('---\nid: BUG-2\n# a note\nrelease_blocking: true\nstate: queued\n---\n\ntext\n') }));
    expect(hidden.status).toBe(2); expect(hidden.text).toContain('BUG-2 is marked release_blocking');
    const item = (result: string): Record<string, string> => ({ 'context/release-blockers.json': list(entry({ item: undefined, blocks: 'S3', record: 'items/S3/ITEM.yaml', gate: { item: 'S3', name: 'g' } })), 'items/S3/ITEM.yaml': windows(`id: S3\nstate: active\ngates:\n# the gates\n- gate: g\n  record: X1\n  result: ${result}\n`) });
    expect(gate(workspace(item('passed')), 'S3').status).toBe(0); expect(gate(workspace(item('pending')), 'S3').status).toBe(1);
  });
  test('one gate for two defects, or a gate that does not name its defect, is an error', () => {
    const item = (record: string): Record<string, string> => ({ 'items/S3/ITEM.yaml': `id: S3\nstate: active\ngates:\n- gate: g\n  result: passed\n  record: ${record}\n` });
    const by = (id: string, name = 'g'): object => entry({ id, item: undefined, blocks: 'S3', record: 'items/S3/ITEM.yaml', gate: { item: 'S3', name } });
    const two = gate(workspace({ 'context/release-blockers.json': list(by('X1'), by('X2')), ...item('X1 and X2') }), 'S3'); expect(two.status).toBe(2); expect(two.text).toContain('each needs its own');
    const other = gate(workspace({ 'context/release-blockers.json': list(by('X1')), ...item('X12 is repaired') }), 'S3'); expect(other.status).toBe(2); expect(other.text).toContain('does not name it');
    expect(gate(workspace({ 'context/release-blockers.json': list(by('X1')), ...item('X1 is repaired') }), 'S3').status).toBe(0);
  });
  test('a finished item that only says it put the defect off resolves nothing', () => {
    const r = gate(workspace({ 'context/release-blockers.json': list(entry({ item: 'FEAT-9' })), 'items/BUG-1.md': bug('queued'), 'items/FEAT-9.md': '---\nid: FEAT-9\nstate: complete\n---\n\nX1 is deferred to a later item.\n' }));
    expect(r.status).toBe(2); expect(r.text).toContain('does not say "resolves: X1"');
  });
  // The owner's sentence itself: no deferred defect of this repository is ever taken for resolved. All the others are finished here.
  test('this repository: with any one blocker open, whichever it is, the release is refused', () => {
    const { required, blockers } = JSON.parse(readFileSync(path.join(REPO, 'context', 'release-blockers.json'), 'utf8')) as { required: string[]; blockers: { id: string; blocks: string; gate?: { name: string } }[] };
    const all = (open: string | null, how: 'state' | 'deferred' | 'none'): { status: number | null; text: string } => {
      const files: Record<string, string> = { 'items/R.md': 'x' }; let gates = '';
      const entries = blockers.map((b) => { const isOpen = b.id === open;
        if (b.gate !== undefined) { gates += `- gate: ${b.gate.name}\n  record: ${b.id}\n${isOpen ? (how === 'state' ? '  result: pending\n' : how === 'deferred' ? '  rounds:\n    - result: passed\n  result: deferred\n' : '') : '  result: passed\n'}`; return { ...b, record: 'items/R.md', gate: { item: 'FEAT-001-S3', name: b.gate.name } }; }
        if (!(isOpen && how === 'none')) files[`items/I-${b.id}.md`] = `---\nid: I-${b.id}\nstate: ${isOpen ? (how === 'deferred' ? 'deferred' : 'queued') : 'complete'}\nresolves: ${b.id}\n---\n`;
        return { ...b, record: 'items/R.md', item: isOpen && how === 'none' ? null : `I-${b.id}` }; });
      files['items/FEAT-001-S3/ITEM.yaml'] = `id: FEAT-001-S3\nstate: complete\ngates:\n${gates}`; files['context/release-blockers.json'] = JSON.stringify({ required, blockers: entries });
      return gate(workspace(files));
    };
    expect(all(null, 'state').status).toBe(0);
    for (const id of required) for (const how of ['state', 'deferred', 'none'] as const) { const r = all(id, how); expect([id, how, r.status]).toEqual([id, how, 1]); expect(r.text).toContain(`  ${id}  `); expect(r.text).toContain('1 of'); }
  }, 120000);
  test('an item and a gate at once, or one item for two defects, is an error', () => {
    const both = gate(workspace({ 'context/release-blockers.json': list(entry({ gate: { item: 'S3', name: 'g' } })), 'items/BUG-1.md': bug('complete'), 'items/S3/ITEM.yaml': 'id: S3\nstate: active\ngates:\n- gate: g\n  result: pending\n' }));
    expect(both.status).toBe(2); expect(both.text).toContain('both an item and a gate');
    const { blockers } = JSON.parse(list(entry({}))) as { blockers: Record<string, unknown>[] };
    const two = gate(workspace({ 'context/release-blockers.json': JSON.stringify({ required: ['X1'], blockers: [...blockers, { ...blockers[0], id: 'X2' }] }), 'items/BUG-1.md': bug('complete') }));
    expect(two.status).toBe(2); expect(two.text).toContain('each needs its own');
  });
  test('a state with a condition behind it is not complete', () => {
    for (const state of ['complete pending code review', 'complete (not reviewed)', 'complete, but for X1', 'completed']) {
      const r = gate(workspace({ 'context/release-blockers.json': list(entry({})), 'items/BUG-1.md': bug(state) }));
      expect([state, r.status]).toEqual([state, 1]);
    }
    expect(gate(workspace({ 'context/release-blockers.json': list(entry({})), 'items/BUG-1.md': bug('complete') })).status).toBe(0);
  });
  test('an item that does not exist can\'t be closed', () => { expect(gate(workspace({ 'context/release-blockers.json': list(entry({})), 'items/BUG-1.md': bug('complete') }), 'S9').status).toBe(2); });
  // The owner's word takes one off this list (D-019). A change here needs his decision beside it.
  test('this repository: every defect that must be repaired before release is on the list', () => {
    const { required, blockers } = JSON.parse(readFileSync(path.join(REPO, 'context', 'release-blockers.json'), 'utf8')) as { required: string[]; blockers: { id: string; blocks: string; item: string }[] };
    expect([...required].sort()).toEqual(['X39', 'X42', 'X43', 'X55', 'X64', 'X65', 'X66', 'X67', 'X68', 'X69', 'X70', 'X71', 'X72', 'X73', 'X74', 'X75', 'X76', 'X77', 'X78']);
    expect(blockers.filter((b) => b.blocks === 'FEAT-001-S3').map((b) => b.id)).toEqual(['X55', 'X68']);
    expect(blockers.filter((b) => b.id === 'X66' || b.id === 'X67').map((b) => [b.blocks, b.item])).toEqual([['release', 'BUG-001-past-due-before-first-month'], ['release', 'BUG-002-past-due-without-amount']]);
    expect(gate(REPO).status).not.toBe(2);
  });
});
