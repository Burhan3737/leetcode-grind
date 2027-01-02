// Tests for the tracker (old and new CSV files), the mistake tags and the GRIND_DATA folder.
// Everything that touches files runs in a child process with its own temp folder, so your data is never used.
// Run: node --test tools/csv.test.js
const { describe, it, after } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const OLD_HEADER = 'date,day,lc,name,pattern,diff,minutes,result,insight';
const NEW_HEADER = OLD_HEADER + ',mistake';
// two old rows: one insight with commas, quotes and newlines (pasted code), one plain
const OLD_ROWS = '2026-01-02,1,1,Two Sum,hashing,E,9,Y,"store value, then ""index""\nfor x in nums:\n\n    seen[x] = 1, 2"\n'
  + '2026-01-03,2,20,Valid Parentheses,stack,E,12,R,push the closer\n';

const dirs = [];
after(() => { for (const d of dirs) fs.rmSync(d, { recursive: true, force: true }); });

function folder(tracker) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'grind-csv-'));
  dirs.push(dir);
  if (tracker !== undefined) fs.writeFileSync(path.join(dir, 'tracker.csv'), tracker);
  return dir;
}
const read = (dir) => fs.readFileSync(path.join(dir, 'tracker.csv'), 'utf8');
const node = (dir, args) => spawnSync(process.execPath, args, { cwd: ROOT, env: { ...process.env, GRIND_DATA: dir }, encoding: 'utf8' });
// run some code in a fresh process and get back what it returns
function run(dir, body) {
  const r = node(dir, ['-e', `const out = (() => { ${body} })(); process.stdout.write('\\n@@' + JSON.stringify(out === undefined ? null : out));`]);
  assert.strictEqual(r.status, 0, r.stderr);
  return JSON.parse(r.stdout.slice(r.stdout.lastIndexOf('\n@@') + 3));
}
const rowsOf = (dir) => run(dir, `return require('./tools/csv').readRows();`);
const NEW_ROW = { date: '2026-01-04', day: 3, lc: '121', name: 'Best Time', pattern: 'sliding-window', diff: 'E', minutes: '8', result: 'Y', insight: 'track the low', mistake: 'speed' };
const NEW_LINE = '2026-01-04,3,121,Best Time,sliding-window,E,8,Y,track the low,speed\n';
const append = (dir, row = NEW_ROW) => run(dir, `require('./tools/csv').appendRow(${JSON.stringify(row)});`);
const LOG = ['tools/log.js', '1', 'Two Sum', 'hashing', 'E', '9'];

describe('GRIND_DATA', () => {
  const paths = `const c = require('./tools/csv'); return [c.TRACKER, c.CONFIG, c.PROGRESS, require('./tools/notes').DIR];`;
  it('puts tracker, config, progress and notes directly in that folder', () => {
    const dir = folder();
    assert.deepStrictEqual(run(dir, paths), ['tracker.csv', 'config.json', 'progress.json', 'notes'].map((f) => path.join(dir, f)));
  });
  it('leaves the paths as they were when unset', () => {
    assert.deepStrictEqual(run('', paths), ['tracker.csv', 'tools/config.json', 'progress.json', 'notes'].map((f) => path.join(ROOT, f)));
  });
  it('creates a folder that does not exist yet', () => {
    const dir = path.join(folder(), 'fresh');
    append(dir);
    assert.strictEqual(read(dir), NEW_HEADER + '\n' + NEW_LINE);
  });
  it('is where the Agent reads its config from', () => {
    const dir = folder();
    const shared = folder();
    fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify({ start: '2026-01-01', agentFolders: [shared] }));
    assert.deepStrictEqual(run(dir, `return require('./app/mode_kit').agentFolders();`), [fs.realpathSync(shared)]);
  });
});

describe('old 9-column tracker', () => {
  const old = OLD_HEADER + '\n' + OLD_ROWS;

  it('loads unchanged, with an empty mistake', () => {
    const dir = folder(old);
    const rows = rowsOf(dir);
    assert.strictEqual(rows.length, 2);
    assert.strictEqual(rows[0].insight, 'store value, then "index"\nfor x in nums:\n\n    seen[x] = 1, 2');
    assert.deepStrictEqual(rows.map((r) => r.mistake), ['', '']);
    assert.strictEqual(read(dir), old);
  });
  it('gets the 10th header on the next log and keeps every old byte', () => {
    const dir = folder(old);
    append(dir);
    assert.strictEqual(read(dir), NEW_HEADER + '\n' + OLD_ROWS + NEW_LINE);
    assert.deepStrictEqual(rowsOf(dir).map((r) => r.mistake), ['', '', 'speed']);
    assert.deepStrictEqual(fs.readdirSync(dir), ['tracker.csv']);   // no temporary file left behind
  });
  it('keeps CRLF line ends', () => {
    const crlf = (OLD_HEADER + '\n' + OLD_ROWS).replace(/\n/g, '\r\n');
    const dir = folder(crlf);
    append(dir);
    assert.strictEqual(read(dir), NEW_HEADER + crlf.slice(OLD_HEADER.length) + NEW_LINE);
  });
  it('does not glue the new row onto a last line with no newline', () => {
    for (const start of [old.slice(0, -1), OLD_HEADER]) {
      const dir = folder(start);
      append(dir);
      assert.strictEqual(read(dir), NEW_HEADER + start.slice(OLD_HEADER.length) + '\n' + NEW_LINE);
    }
  });
  it('leaves any other header alone', () => {
    const custom = OLD_HEADER + ',my notes\n' + OLD_ROWS;
    const dir = folder(custom);
    append(dir);
    assert.strictEqual(read(dir), custom + NEW_LINE);
  });
  it('does not read a custom 10th column as a mistake tag', () => {
    const custom = OLD_HEADER + ',my notes\n2026-01-02,1,1,Two Sum,hashing,E,9,Y,the note,speed\n';
    assert.deepStrictEqual(rowsOf(folder(custom)).map((r) => [r.insight, r.mistake]), [['the note', '']]);
  });
  // symlinks need extra rights on Windows, so the link is faked: realpathSync answers with another file
  it('upgrades the file a linked tracker points at, flushed to disk before the rename', () => {
    const dir = folder(old);
    const target = path.join(folder(old), 'tracker.csv');
    const calls = run(dir, `
      const fs = require('fs');
      const { TRACKER, appendRow } = require('./tools/csv');
      const calls = [];
      const { realpathSync, fsyncSync, renameSync } = fs;
      fs.realpathSync = (p, ...a) => (p === TRACKER ? ${JSON.stringify(target)} : realpathSync(p, ...a));
      fs.fsyncSync = (fd) => { calls.push('fsync'); fsyncSync(fd); };
      fs.renameSync = (from, to) => { calls.push(['rename', from, to]); renameSync(from, to); };
      appendRow(${JSON.stringify(NEW_ROW)});
      return calls;`);
    assert.deepStrictEqual(calls, ['fsync', ['rename', target + '.tmp', target]]);
    assert.strictEqual(fs.readFileSync(target, 'utf8'), NEW_HEADER + '\n' + OLD_ROWS);
  });
  it('is not rewritten again once it has the new header', () => {
    const dir = folder(NEW_HEADER + '\n');
    append(dir);
    assert.strictEqual(read(dir), NEW_HEADER + '\n' + NEW_LINE);
  });
});

describe('log.js --mistake', () => {
  it('stores a valid tag, wherever the option is written', () => {
    for (const args of [['--mistake=edge-cases', ...LOG.slice(1), 'Y', 'the note'], [...LOG.slice(1), 'Y', '--mistake=edge-cases', 'the note'], [...LOG.slice(1), 'Y', 'the note', '--mistake=edge-cases']]) {
      const dir = folder();
      const r = node(dir, ['tools/log.js', ...args]);
      assert.strictEqual(r.status, 0, r.stderr);
      const [row] = rowsOf(dir);
      assert.deepStrictEqual([row.lc, row.result, row.insight, row.mistake], ['1', 'Y', 'the note', 'edge-cases']);
    }
  });
  it('works without a tag', () => {
    const dir = folder();
    assert.strictEqual(node(dir, [...LOG, 'R', 'the note']).status, 0);
    assert.strictEqual(rowsOf(dir)[0].mistake, '');
  });
  it('rejects an unknown or empty tag and writes nothing', () => {
    for (const [result, tag] of [['Y', 'typo'], ['G', 'typo'], ['R', '']]) {
      const dir = folder(OLD_HEADER + '\n' + OLD_ROWS);
      const r = node(dir, [...LOG, result, 'the note', `--mistake=${tag}`]);
      assert.strictEqual(r.status, 1);
      assert.match(r.stderr, /unknown mistake tag.*pattern, insight, implementation, edge-cases, complexity, speed/i);
      assert.strictEqual(read(dir), OLD_HEADER + '\n' + OLD_ROWS);
    }
  });
  it('rejects a --mistake written any other way, with the usage line, and writes nothing', () => {
    for (const extra of [['--mistake', 'speed'], ['--mistake'], ['--mistakes=speed']]) {
      const dir = folder(OLD_HEADER + '\n' + OLD_ROWS);
      const r = node(dir, [...LOG, 'Y', 'the note', ...extra]);
      assert.strictEqual(r.status, 1, r.stdout);
      assert.match(r.stderr, /--mistake=<id>[\s\S]*Usage: node tools\/log\.js/);
      assert.strictEqual(read(dir), OLD_HEADER + '\n' + OLD_ROWS);
    }
  });
  it('stores an empty tag for a green attempt', () => {
    const dir = folder();
    const r = node(dir, [...LOG, 'g', 'the note', '--mistake=speed']);
    assert.strictEqual(r.status, 0, r.stderr);
    assert.strictEqual(rowsOf(dir)[0].mistake, '');
    assert.match(read(dir), /,G,the note,\n$/);
  });
});

describe('recentMisses', () => {
  const { MISTAKES, isMistake, recentMisses } = require('./mistakes');
  const row = (result, mistake = '') => ({ result, mistake });
  const ids = (m) => m.counts.map((c) => `${c.id} ${c.count}`);

  it('knows its six tags', () => {
    assert.deepStrictEqual(MISTAKES.map((m) => m.id), ['pattern', 'insight', 'implementation', 'edge-cases', 'complexity', 'speed']);
    assert.ok(MISTAKES.every((m) => m.label));
    assert.ok(isMistake('speed'));
    assert.ok(!isMistake('typo') && !isMistake('') && !isMistake(undefined));
  });
  it('is empty with no rows', () => {
    assert.deepStrictEqual(recentMisses([]), { window: 0, tagged: 0, counts: [] });
  });
  it('takes only the latest n yellow and red rows, by file order', () => {
    const rows = [row('R', 'pattern'), row('Y', 'insight'), row('G'), row('R', 'speed'), row('G'), row('Y')];
    assert.deepStrictEqual(recentMisses(rows, 3), { window: 3, tagged: 2, counts: [
      { id: 'insight', label: MISTAKES[1].label, count: 1 }, { id: 'speed', label: MISTAKES[5].label, count: 1 }] });
    const seven = [row('R', 'pattern'), ...Array.from({ length: 6 }, () => row('Y', 'speed'))];
    assert.deepStrictEqual(ids(recentMisses(seven)), ['speed 6']);
  });
  it('sorts by count, and ties in tag order', () => {
    const rows = [row('Y', 'speed'), row('Y', 'complexity'), row('R', 'edge-cases'), row('R', 'edge-cases'), row('Y', 'pattern'), row('Y', 'nonsense')];
    const m = recentMisses(rows);
    assert.deepStrictEqual(ids(m), ['edge-cases 2', 'pattern 1', 'complexity 1', 'speed 1']);
    assert.strictEqual(m.tagged, 5);
  });
  it('is part of analyze()', () => {
    const { analyze } = require('./schedule');
    const rows = [{ date: '2026-01-02', lc: '1', result: 'Y', mistake: 'speed' }];
    assert.deepStrictEqual(analyze(rows, '2026-01-02').misses, recentMisses(rows));
  });
});

describe('where the tag is shown', () => {
  const tagged = NEW_HEADER + '\n'
    + '2026-01-02,1,1,Two Sum,hashing,E,9,Y,the note,edge-cases\n'
    + '2026-01-03,2,1,Two Sum,hashing,E,30,R,the note,edge-cases\n'
    + '2026-01-04,3,20,Valid Parentheses,stack,E,30,R,push the closer,speed\n';

  it('review.js sums up recent misses', () => {
    const r = node(folder(tagged), ['tools/review.js']);
    assert.strictEqual(r.status, 0, r.stderr);
    assert.match(r.stdout, /^RECENT MISSES \(last 3 yellow\/red\): edge-cases 2, speed 1$/m);
  });
  it('review.js says nothing when no attempt is tagged', () => {
    const r = node(folder(OLD_HEADER + '\n' + OLD_ROWS), ['tools/review.js']);
    assert.strictEqual(r.status, 0, r.stderr);
    assert.doesNotMatch(r.stdout, /RECENT MISSES/);
  });
  it('the Chat and Rescue prompts show it next to the attempt', () => {
    const p = run(folder(tagged), `
      const { CHAT } = require('./app/modes_chat');
      const { RESCUE } = require('./app/modes_practice');
      return {
        chat: CHAT.system({}),
        triage: RESCUE.system({ kind: 'triage' }),
        repair: RESCUE.system({ kind: 'repair', lc: '1', name: 'Two Sum', diff: 'E', slug: 'two-sum' }),
      };`);
    assert.match(p.chat, /2026-01-04 \| 20\. .*mistake: speed/);
    assert.match(p.triage, /2026-01-03 R 30min mistake: edge-cases/);
    assert.match(p.repair, /2026-01-02: yellow.*mistake: edge-cases/);
  });
  it('Rescue uses the same list of failure types', () => {
    const { FAILURE_TYPES } = require('../app/modes_practice');
    assert.deepStrictEqual(FAILURE_TYPES, require('./mistakes').MISTAKES.map((m) => m.id));
  });
});
