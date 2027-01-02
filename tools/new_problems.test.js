// Runs the worked solutions of six practice problems, as printed in PATTERNS.md, against brute force, and checks their
// catalog entries.
// Run: node --test tools/new_problems.test.js
const { describe, it } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { PROBLEMS, getCatalog } = require('../app/catalog');
const { parseSolved } = require('../app/roadmap');
const { python, seeded } = require('./run_code');

const ROOT = path.join(__dirname, '..');
const patterns = fs.readFileSync(path.join(ROOT, 'PATTERNS.md'), 'utf8').replace(/\r/g, '');
const RANDOM_CASES = 300;

const rand = seeded(20270102);
const list = (minLen, maxLen, lo, hi) => Array.from({ length: rand(minLen, maxLen) }, () => rand(lo, hi));
const word = (minLen, maxLen, letters) => list(minLen, maxLen, 0, letters - 1).map((i) => 'abc'[i]).join('');
const byValue = (a, b) => a - b;
// every way to keep or drop each position
const picks = (n) => Array.from({ length: 2 ** n }, (_, mask) => Array.from({ length: n }, (__, i) => i).filter((i) => mask & (1 << i)));
// any order of subsets, and of the numbers inside one, is the same answer; a repeat stays visible
const asSet = (lists) => lists.map((l) => JSON.stringify([...l].sort(byValue))).sort();

// per problem: the edge cases that must be there, a random case, and the slow answer that is obviously right
const PROBLEM_CHECKS = {
  283: {
    title: 'Move Zeroes', diff: 'E', pattern: 'two-pointers', companies: ['Amazon', 'Google', 'Microsoft', 'Meta'],
    fn: 'moveZeroes', inPlace: true,
    edges: [[[0]], [[7]], [[0, 0, 0]], [[1, 2, 3]], [[0, 1]], [[1, 0]], [[0, 1, 0, 3, 12]], [[-2147483648, 0, 2147483647]]],
    random: () => [list(1, 10, -2, 2)],
    brute: (nums) => [...nums.filter((x) => x !== 0), ...nums.filter((x) => x === 0)],
  },
  647: {
    title: 'Palindromic Substrings', diff: 'M', pattern: 'two-pointers', companies: ['Intuit'],
    fn: 'countSubstrings',
    edges: [['a'], ['aa'], ['aaaaaa'], ['ab'], ['aba'], ['abba'], ['abc']],
    random: () => [word(1, 10, 3)],
    brute: (s) => [...s].flatMap((_, i) => [...s].slice(i).map((__, j) => s.slice(i, i + j + 1)))
      .filter((t) => t === [...t].reverse().join('')).length,
  },
  438: {
    title: 'Find All Anagrams in a String', diff: 'M', pattern: 'sliding-window', companies: ['Databricks', 'Microsoft'],
    fn: 'findAnagrams',
    edges: [['a', 'a'], ['a', 'b'], ['a', 'aa'], ['abc', 'abc'], ['abc', 'cab'], ['aaaaa', 'aa'], ['abab', 'ab'], ['baa', 'aa']],
    random: () => [word(1, 12, 3), word(1, 4, 3)],
    brute: (s, p) => {
      const sorted = (t) => [...t].sort().join('');
      return [...s].map((_, i) => i).filter((i) => sorted(s.slice(i, i + p.length)) === sorted(p));
    },
  },
  213: {
    title: 'House Robber II', diff: 'M', pattern: 'dp-1d', companies: ['Databricks'],
    fn: 'rob',
    edges: [[[0]], [[5]], [[2, 7]], [[7, 2]], [[3, 3, 3]], [[4, 4, 4, 4]], [[9, 1, 1, 9]], [[0, 0, 0]]],
    random: () => [list(1, 10, 0, 20)],
    brute: (nums) => {
      const n = nums.length;
      // no two chosen houses next to each other on the circle; a single house is not its own neighbour
      const allowed = (chosen) => chosen.every((i) => n === 1 || !chosen.includes((i + 1) % n));
      return Math.max(...picks(n).filter(allowed).map((chosen) => chosen.reduce((t, i) => t + nums[i], 0)));
    },
  },
  518: {
    title: 'Coin Change II', diff: 'M', pattern: 'dp-1d', companies: ['Microsoft'],
    fn: 'change',
    edges: [[0, [1]], [0, [2, 5]], [3, [2]], [7, [2, 4]], [1, [5]], [10, [10]], [5, [1, 2, 5]], [5, [5, 2, 1]]],
    random: () => [rand(0, 12), [...new Set(list(1, 4, 1, 7))]],
    brute: (amount, coins) => {
      // choose how many of the first coin, then of the next: each mix of coins is reached exactly once
      const ways = (left, i) => {
        if (i === coins.length) return left === 0 ? 1 : 0;
        let total = 0;
        for (let used = 0; used * coins[i] <= left; used++) total += ways(left - used * coins[i], i + 1);
        return total;
      };
      return ways(amount, 0);
    },
  },
  90: {
    title: 'Subsets II', diff: 'M', pattern: 'backtracking', companies: [],
    fn: 'subsetsWithDup', shape: asSet,
    edges: [[[0]], [[1, 2]], [[2, 2]], [[2, 1, 2]], [[4, 4, 4, 4]], [[-1, -1, 0]], [[10, -10, 10, -10]], [[3, 2, 1]]],
    random: () => [list(1, 7, -2, 2)],
    brute: (nums) => [...new Set(asSet(picks(nums.length).map((chosen) => chosen.map((i) => nums[i]))))]
      .map((key) => JSON.parse(key)),
  },
};

const LCS = Object.keys(PROBLEM_CHECKS);
const cases = Object.fromEntries(LCS.map((lc) => {
  const c = PROBLEM_CHECKS[lc];
  return [lc, [...c.edges, ...Array.from({ length: RANDOM_CASES }, c.random)]];
}));
const shaped = (lc, answers) => (PROBLEM_CHECKS[lc].shape ? answers.map(PROBLEM_CHECKS[lc].shape) : answers);
const expected = (lc) => shaped(lc, cases[lc].map((args) => PROBLEM_CHECKS[lc].brute(...structuredClone(args))));

function solution(lc, lang) {
  const block = patterns.match(new RegExp('^<details id="lc-' + lc + '">\\n[\\s\\S]*?^</details>', 'm'));
  assert.ok(block, 'PATTERNS.md has no solution for ' + lc);
  const code = block[0].match(new RegExp('^```' + lang + '\\n([\\s\\S]*?)^```', 'm'));
  assert.ok(code, `solution ${lc} has no ${lang}`);
  return code[1];
}

describe('new worked solutions against brute force', () => {
  for (const lc of LCS) {
    const c = PROBLEM_CHECKS[lc];
    it(`${lc} ${c.title} in JavaScript`, () => {
      const run = new Function(solution(lc, 'js') + `\nreturn ${c.fn};`)();
      const got = cases[lc].map((args) => {
        const own = structuredClone(args);
        const result = run(...own);
        return c.inPlace ? own[0] : result;   // an in-place problem is judged by the array it was given
      });
      assert.deepStrictEqual(shaped(lc, got), expected(lc));
    });
  }

  // one Python process for every problem and case, each solution in its own namespace
  it('all of them in Python', () => {
    const input = Object.fromEntries(LCS.map((lc) => [lc, {
      code: solution(lc, 'python'), fn: PROBLEM_CHECKS[lc].fn, inPlace: !!PROBLEM_CHECKS[lc].inPlace, cases: cases[lc],
    }]));
    const got = python([
      'import json, sys',
      'out = {}',
      'for lc, job in json.load(sys.stdin).items():',
      '    space = {}',
      '    exec(job["code"], space)',
      '    run = space[job["fn"]]',
      '    out[lc] = []',
      '    for args in job["cases"]:',
      '        result = run(*args)',
      '        out[lc].append(args[0] if job["inPlace"] else result)',
      'print(json.dumps(out))',
    ].join('\n'), input);
    for (const lc of LCS) assert.deepStrictEqual(shaped(lc, got[lc]), expected(lc), lc);
  });
});

describe('new catalog entries', () => {
  it('lists all of them as good to do, with the companies the research notes support', () => {
    for (const lc of LCS) {
      const { title, diff, pattern, companies } = PROBLEM_CHECKS[lc];
      const found = PROBLEMS.find((p) => p.lc === lc);
      assert.ok(found, 'not in the catalog: ' + lc);
      assert.deepStrictEqual(
        { title: found.title, slug: found.slug, diff: found.diff, pattern: found.pattern, tier: found.tier, companies: found.companies },
        { title, slug: title.toLowerCase().replace(/ /g, '-'), diff, pattern, tier: 'good', companies }, lc);
    }
  });
  it('has each solution under its own pattern, with the same difficulty', () => {
    const { categories } = getCatalog();
    const solved = parseSolved(ROOT);
    for (const lc of LCS) {
      const { title, diff, pattern } = PROBLEM_CHECKS[lc];
      assert.strictEqual(solved[lc], categories.find((cat) => cat.id === pattern).patternsHeading, lc);
      const level = { E: 'Easy', M: 'Medium', H: 'Hard' }[diff];
      assert.ok(patterns.includes(`<summary><b>${lc}. ${title}</b> (${level})</summary>`), 'summary of ' + lc);
    }
  });
  it('has no number twice, and the counts add up', () => {
    const numbers = PROBLEMS.map((p) => p.lc);
    assert.deepStrictEqual(numbers.filter((lc, i) => numbers.indexOf(lc) !== i), []);
    const { counts, categories, problems } = getCatalog();
    assert.strictEqual(counts.total, PROBLEMS.length);
    assert.strictEqual(counts.must + counts.good, counts.total);
    assert.strictEqual(problems.length, counts.total);
    assert.strictEqual(categories.reduce((n, cat) => n + cat.count, 0), counts.total);
  });
});
