// Checks the guides: every local link and #anchor resolves, and the worked solutions in PATTERNS.md match the catalog.
// Run: node --test tools/guides.test.js
const { describe, it } = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { PROBLEMS } = require('../app/catalog');
const { TRACKS } = require('../app/interview_tracks');
const { MOCK_MINUTES } = require('../app/modes_rounds');
const { allPages } = require('../app/rounds_learn');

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
  it('gives the same seven steps for object design everywhere, and they take 45 minutes', () => {
    const steps = (file, heading) => {
      const section = read(file).split(`\n${heading}\n`)[1].split(/^#/m)[0];
      assert.match(section, /our suggestion/, `${file} says who made the split`);
      return [...section.matchAll(/^\d+\. \*\*(.+?)\*\* \((\d+) min\b/gm)].map((m) => ({ name: m[1], minutes: Number(m[2]) }));
    };
    const learn = steps('rounds/lld-practical.md', '#### The 7-step LLD flow');
    assert.deepStrictEqual(learn.map((s) => s.minutes), [5, 5, 8, 12, 5, 5, 5]);
    assert.strictEqual(learn.reduce((sum, s) => sum + s.minutes, 0), MOCK_MINUTES['lld-practical'], 'as long as a mock round');
    assert.deepStrictEqual(steps('INTERVIEW_PREP.md', '### The 7-Step LLD Protocol'), learn);
    const item = TRACKS.flatMap((t) => t.items).find((i) => i.id === 'lld-04');
    const line = item.checklist.find((l) => l.includes('7-step LLD flow'));
    assert.deepStrictEqual(line.split(': ')[1].split(' -> '), learn.map((s) => s.name));
    const old = TRACKED.filter((f) => /\.(md|js|html)$/.test(f) && f !== 'tools/guides.test.js' && /\b6[- ]steps?\b/i.test(read(f)));
    assert.deepStrictEqual(old, [], 'still has the old six steps');
  });
  it('has a Learn page with the same title for every interview item', () => {
    const pages = allPages();
    const titles = TRACKS.flatMap((t) => t.items).map((i) => [i.id, i.title]);
    assert.deepStrictEqual(titles.filter(([id]) => !pages.has(id)), []);
    assert.deepStrictEqual(titles.filter(([id, title]) => pages.get(id).split('\n')[0].trim() !== `## ${title}`), []);
    assert.ok(titles.some(([id, title]) => id === 'lld-12' && title.includes('Connect Four')));
  });
  it('names no plan day in a summary', () => {
    const dated = GUIDES.flatMap((file) => (read(file).match(/<summary>.*Day \d.*<\/summary>/g) || []).map((s) => `${file}: ${s}`));
    assert.deepStrictEqual(dated, []);
  });
});
