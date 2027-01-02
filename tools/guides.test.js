// Checks the guides: every local link and #anchor resolves, and the worked solutions in PATTERNS.md match the catalog.
// Run: node --test tools/guides.test.js
const { describe, it } = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { PROBLEMS } = require('../app/catalog');

const ROOT = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r/g, '');
// only what git tracks: a link to a file that exists just on this machine is broken in a clone
const TRACKED = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(Boolean);
const GUIDES = TRACKED.filter((f) => f.endsWith('.md'));
const EXISTS = new Set(TRACKED.flatMap((f) => f.split('/').map((_, i, parts) => parts.slice(0, i + 1).join('/'))));

// the app's own rule, read from the page so the two cannot drift apart
const slug = new Function('return ' + read('app/index.html').match(/^const slug = (.+);$/m)[1])();

const outsideCode = (md) => md.replace(/^\s*```[\s\S]*?^\s*```/gm, '');
function anchorsOf(file) {
  const md = outsideCode(read(file));
  return new Set([
    ...[...md.matchAll(/^#{1,6}\s+(.*)$/gm)].map((m) => slug(m[1])),
    ...[...md.matchAll(/<details id="(lc-\d+)">/g)].map((m) => m[1]),
  ]);
}
// from `](` on, so a title or brackets in the link text cannot hide a link from the check
const hrefsIn = (md) => [...md.replace(/`[^`\n]*`/g, '').matchAll(/\]\(([^)\s]+)(?:\s+(?:"[^"\n]*"|'[^'\n]*'))?\)/g)].map((m) => m[1]);
const linksOf = (file) => hrefsIn(outsideCode(read(file)))
  .filter((href) => !/^[a-z]+:/i.test(href));   // http:, mailto: ...

// catalog problems that have no worked solution yet: take a number out when you write its solution
const UNSOLVED = ['59', '73', '463', '498', '542', '657', '733', '885', '1020', '1254', '1260', '1275', '1861', '1914', '2257'];

const patterns = read('PATTERNS.md');
const solutions = [...patterns.matchAll(/^<details id="lc-(\d+)">\n([\s\S]*?)^<\/details>/gm)].map((m) => ({ lc: m[1], body: m[2] }));

describe('guides', () => {
  it('reads a link with a title or with brackets in its text', () => {
    assert.deepStrictEqual(hrefsIn('[a](one.md) [b](two.md "A title") [c](three.md \'t\') [[1] d](four.md#x) [e [f] g](five.md) `[no](code.md)`'),
      ['one.md', 'two.md', 'three.md', 'four.md#x', 'five.md']);
  });
  it('has no broken relative link or anchor', () => {
    const broken = [];
    const anchors = new Map();
    for (const file of GUIDES) {
      for (const href of linksOf(file)) {
        const [to, anchor] = href.split('#');
        const target = to ? path.posix.join(path.posix.dirname(file), to).replace(/\/$/, '') : file;
        if (!EXISTS.has(target)) { broken.push(`${file}: ${href} (no such file)`); continue; }
        if (!anchor || !target.endsWith('.md')) continue;
        if (!anchors.has(target)) anchors.set(target, anchorsOf(target));
        if (!anchors.get(target).has(anchor)) broken.push(`${file}: ${href} (no such anchor)`);
      }
    }
    assert.deepStrictEqual(broken, []);
  });
  it('has one worked solution for each catalog problem, apart from the known gaps', () => {
    const ids = [...patterns.matchAll(/<details id="lc-(\d+)">/g)].map((m) => m[1]);
    const catalog = new Set(PROBLEMS.map((p) => String(p.lc)));
    assert.deepStrictEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], 'listed twice');
    assert.deepStrictEqual(ids.filter((id) => !catalog.has(id)), [], 'solved but not in the catalog');
    assert.deepStrictEqual([...catalog].filter((id) => !ids.includes(id)).sort((a, b) => a - b), UNSOLVED, 'in the catalog but not solved');
    assert.strictEqual(solutions.length, ids.length, 'a <details> block is not closed');
  });
  it('gives every solution in both languages', () => {
    const missing = solutions.flatMap((s) => ['js', 'python']
      .filter((lang) => !new RegExp('^```' + lang + '$', 'm').test(s.body))
      .map((lang) => `lc-${s.lc}: ${lang}`));
    assert.deepStrictEqual(missing, []);
  });
  it('names no plan day in a summary', () => {
    const dated = GUIDES.flatMap((file) => (read(file).match(/<summary>.*Day \d.*<\/summary>/g) || []).map((s) => `${file}: ${s}`));
    assert.deepStrictEqual(dated, []);
  });
});
