// Checks what the guides teach: the string sort advice is run against Python, and the pattern picker reaches every section.
// Run: node --test tools/guide_code.test.js
const { describe, it } = require('node:test');
const assert = require('node:assert');
const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { Heap } = require('../toolkit/ds');

const ROOT = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r/g, '');
const TRACKED = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(Boolean);

const PYTHON = (process.platform === 'win32' ? ['python', 'py'] : ['python3', 'python'])
  .find((exe) => spawnSync(exe, ['--version'], { windowsHide: true }).status === 0);
const python = (code, input) => JSON.parse(execFileSync(PYTHON, ['-I', '-X', 'utf8', '-c', code], { input: JSON.stringify(input), encoding: 'utf8', windowsHide: true }));

const STRINGS = ['b', 'a', 'B', '_', 'Z'];
const ORDERED = ['B', 'Z', '_', 'a', 'b'];
const kit = read('JS_SURVIVAL_KIT.md');

describe('string sort order', () => {
  it('matches Python for every snippet in the "Sort strings" trap', () => {
    const row = kit.split('\n').find((line) => /^\| \d+ \| Sort strings \|/.test(line));
    const snippets = [...row.split(/(?<!\\)\|/)[4].matchAll(/`(arr\.[^`]+)`/g)].map((m) => m[1]);
    assert.strictEqual(snippets.length, 2, "the default sort and the comparator");
    assert.deepStrictEqual(python('import json, sys; print(json.dumps(sorted(json.load(sys.stdin))))', STRINGS), ORDERED);
    for (const code of snippets) {
      const arr = [...STRINGS];
      new Function('arr', code)(arr);
      assert.deepStrictEqual(arr, ORDERED, code);
    }
  });
  it('orders tied words the same way in the multi-key sort example', () => {
    const code = kit.match(/^items\.sort\(\(a, b\) => \{\n[\s\S]*?^\}\);$/m)[0];
    const items = STRINGS.map((word) => ({ word, count: 1 })).concat({ word: 'z', count: 2 });
    new Function('items', code)(items);
    assert.deepStrictEqual(items.map((i) => i.word), ['z', ...ORDERED]);
  });
  it('breaks ties the same way in both languages in the 692 solution', () => {
    const block = read('PATTERNS.md').match(/<details id="lc-692">[\s\S]*?<\/details>/)[0];
    const [js, py] = ['js', 'python'].map((lang) => block.match(new RegExp('^```' + lang + '\\n([\\s\\S]*?)^```', 'm'))[1]);
    const words = [...STRINGS, '1', '10', '2', 'ab', 'aB'];
    const expected = ['1', '10', '2', 'B', 'Z', '_', 'a', 'aB', 'ab', 'b'];
    const topKFrequent = new Function('Heap', js + '\nreturn topKFrequent;')(Heap);
    assert.deepStrictEqual(topKFrequent(words, words.length), expected);
    assert.deepStrictEqual(python(py + '\nimport json, sys\nwords = json.load(sys.stdin)\nprint(json.dumps(topKFrequent(words, len(words))))', words), expected);
  });
  // the app's own screens and tools sort dates and names for a person to read, so app/ and tools/ may keep localeCompare
  it('has no guide, toolkit or practical that recommends localeCompare', () => {
    const files = TRACKED.filter((f) => !/^(app|tools)\//.test(f) && (f.endsWith('.md') || /^(toolkit|practicals)\//.test(f)));
    const mentions = files.flatMap((f) => read(f).split('\n').filter((line) => line.includes('localeCompare')).map((line) => `${f}: ${line}`));
    // the one allowed mention is the warning under the trap table
    assert.strictEqual(mentions.length, 1, mentions.join('\n'));
    assert.match(mentions[0], /^JS_SURVIVAL_KIT\.md: Do not use `localeCompare` /);
  });
});

describe('pattern picker', () => {
  it('links to every numbered pattern section', () => {
    const patterns = read('PATTERNS.md');
    const picker = patterns.split(/^## Pattern picker.*$/m)[1].split(/^## /m)[0];
    const linked = new Set([...picker.matchAll(/\]\(#(\d+)-/g)].map((m) => m[1]));
    const sections = [...patterns.matchAll(/^## (\d+)\. /gm)].map((m) => m[1]);
    assert.ok(sections.length > 20);
    assert.deepStrictEqual(sections.filter((n) => !linked.has(n)), []);
  });
});

// two corrections that are easy to undo by accident while tidying
describe('limits and language facts', () => {
  it('gives O(n!) and O(2ⁿ) their own rows in the input size table', () => {
    const rows = read('PATTERNS.md').split('\n').filter((line) => /^> \|.*O\((n!|2ⁿ)\)/.test(line));
    assert.deepStrictEqual(rows.map((row) => row.split('|').slice(1, 3).map((cell) => cell.trim())), [['10', 'O(n!)'], ['20', 'O(2ⁿ)']]);
  });
  it('says which Python versions have no max-heap', () => {
    const row = read('PYTHON_SURVIVAL_KIT.md').split('\n').find((line) => /^\| \d+ \| \*\*Max-heap\*\* \|/.test(line));
    assert.match(row, /before Python 3\.14 `heapq` has no max-heap/);
  });
});
