// Checks what the guides teach: advice that can be run is run, and the marked pattern templates are compared with brute force.
// Run: node --test tools/guide_code.test.js
const { describe, it } = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { Heap } = require('../toolkit/ds');
const { python, seeded } = require('./run_code');

const ROOT = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8').replace(/\r/g, '');
const TRACKED = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' }).split('\0').filter(Boolean);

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

// A template under test has `<!-- code: name -->` on its own line, then its ```js block, then its ```python block.
// Each block is the body of a function: TEMPLATES names its inputs, and the block uses them and returns the answer.
const TEMPLATES = {
  'window-shortest': ['nums', 'target'],
  'window-exactly-k': ['nums', 'k'],
  'knapsack-loops': ['items', 'target'],
  'subsets-duplicates': ['nums'],
  'dp-two-strings': ['a', 'b'],
  'dp-grid': ['grid'],
};
const RANDOM_CASES = 300;

function template(name, file = 'PATTERNS.md') {
  const block = (lang) => '```' + lang + '\\n([\\s\\S]*?)^```';
  const m = read(file).match(new RegExp('^<!-- code: ' + name + ' -->\\n' + block('js') + '\\n' + block('python'), 'm'));
  assert.ok(m, file + ' has no js + python template marked ' + name);
  return { js: m[1], py: m[2] };
}

const rand = seeded(20270101);
const list = (maxLen, lo, hi) => Array.from({ length: rand(0, maxLen) }, () => rand(lo, hi));
const word = () => list(7, 0, 2).map((i) => 'abc'[i]).join('');
const subarrays = (a) => a.flatMap((_, i) => a.slice(i).map((__, j) => a.slice(i, i + j + 1)));
const subsets = (a) => a.reduce((all, x) => all.concat(all.map((s) => [...s, x])), [[]]);
const sum = (a) => a.reduce((t, x) => t + x, 0);
// subsets come in any order, so compare them as a sorted list of strings
const asSet = (lists) => lists.map((l) => JSON.stringify(l)).sort();

// per template: the edge cases that must be there, a random case, and the slow answer that is obviously right
const CHECKS = {
  'window-shortest': {
    edges: [[[], 1], [[5], 5], [[5], 6], [[1, 1, 1], 4], [[1, 2, 3], 6], [[0, 0, 4, 0], 4]],
    random: () => [list(8, 0, 6), rand(1, 20)],
    brute: (nums, target) => {
      const lengths = subarrays(nums).filter((s) => sum(s) >= target).map((s) => s.length);
      return lengths.length ? Math.min(...lengths) : 0;   // none found
    },
  },
  'window-exactly-k': {
    edges: [[[], 0], [[], 1], [[7], 0], [[7], 1], [[7], 2], [[2, 2, 2], 1], [[1, 2, 1], 0], [[1, 2, 1], 3]],
    random: () => [list(8, 1, 4), rand(0, 6)],
    brute: (nums, k) => subarrays(nums).filter((s) => new Set(s).size === k).length,
  },
  'knapsack-loops': {
    edges: [[[], 0], [[], 3], [[3], 0], [[3], 3], [[3], 2], [[4, 6], 5], [[1, 2, 5], 5], [[2, 2], 4]],
    random: () => [list(4, 1, 5), rand(0, 8)],
    brute: (items, target) => {
      // every way to pick items by position: `from` stops a combination being counted again in another order
      const count = (left, from, ordered) => (left === 0 ? 1
        : sum(items.map((x, i) => (x <= left && (ordered || i >= from) ? count(left - x, i, ordered) : 0))));
      return [subsets(items).some((s) => sum(s) === target), count(target, 0, false), count(target, 0, true)];
    },
  },
  'subsets-duplicates': {
    edges: [[[]], [[1]], [[2, 2]], [[2, 1, 2]], [[3, 3, 3, 3]], [[10, 9, 10, 1]]],
    random: () => [list(6, 1, 3)],
    brute: (nums) => [...new Set(asSet(subsets([...nums].sort((x, y) => x - y))))],
    shape: asSet,
  },
  'dp-two-strings': {
    edges: [['', ''], ['', 'abc'], ['abc', ''], ['a', 'a'], ['a', 'b']],
    random: () => [word(), word()],
    brute: (a, b) => {
      const inB = (s) => { let at = 0; return s.every((ch) => { at = b.indexOf(ch, at) + 1; return at > 0; }); };
      return Math.max(...subsets([...a]).filter(inB).map((s) => s.length));
    },
  },
  'dp-grid': {
    edges: [[[]], [[[]]], [[[7]]], [[[1, 2, 3]]], [[[1], [2], [3]]]],
    random: () => {
      const cols = rand(1, 5);
      return [Array.from({ length: rand(1, 5) }, () => Array.from({ length: cols }, () => rand(-3, 9)))];
    },
    brute: (grid) => {
      if (!grid.length || !grid[0].length) return 0;
      const best = (r, c) => {
        const next = [[r + 1, c], [r, c + 1]].filter(([y, x]) => y < grid.length && x < grid[0].length);
        return grid[r][c] + (next.length ? Math.min(...next.map(([y, x]) => best(y, x))) : 0);
      };
      return best(0, 0);
    },
  },
};

describe('pattern templates against brute force', () => {
  const cases = Object.fromEntries(Object.entries(CHECKS).map(([name, c]) =>
    [name, [...c.edges, ...Array.from({ length: RANDOM_CASES }, c.random)]]));
  const expected = (name) => cases[name].map((args) => CHECKS[name].brute(...args));
  const shaped = (name, answers) => (CHECKS[name].shape ? answers.map(CHECKS[name].shape) : answers);

  it('tests every marked template', () => {
    const marked = [...read('PATTERNS.md').matchAll(/^<!-- code: (.+) -->$/gm)].map((m) => m[1]);
    assert.deepStrictEqual(marked.sort(), Object.keys(TEMPLATES).sort());
  });

  for (const [name, params] of Object.entries(TEMPLATES)) {
    it(name + ' in JavaScript', () => {
      const run = new Function(...params, template(name).js);
      // a copy of the input, as some templates sort it
      const got = cases[name].map((args) => run(...structuredClone(args)));
      assert.deepStrictEqual(shaped(name, got), expected(name));
    });
  }

  // one Python process for every template and case
  it('all of them in Python', () => {
    const defs = Object.entries(TEMPLATES).map(([name, params]) =>
      `def ${name.replace(/-/g, '_')}(${params.join(', ')}):\n` + template(name).py.replace(/^(?=.)/gm, '    '));
    const code = ['import json, sys', 'from math import inf', ...defs,
      'print(json.dumps({name: [globals()[name.replace("-", "_")](*args) for args in cases] for name, cases in json.load(sys.stdin).items()}))'].join('\n');
    const got = python(code, cases);
    for (const name of Object.keys(TEMPLATES)) assert.deepStrictEqual(shaped(name, got[name]), expected(name), name);
  });
});

// The Learn page for Connect Four prints the whole solution. Here it plays games against a slow referee that looks at
// the whole board after every move.
describe('Connect Four on its Learn page', () => {
  const { js, py } = template('connect-four', 'rounds/lld-practical.md');
  const DIRECTIONS = { across: [0, 1], up: [1, 0], 'diagonal up': [1, 1], 'diagonal down': [1, -1] };

  // What should happen: one result per move, [row or error, status, whose turn, winner], and how the game was won.
  function referee({ rows = 6, columns = 7, need = 4, moves }) {
    const grid = new Map(), players = ['red', 'yellow'];
    let turn = 0, status = 'playing', winner = null, ending = null;
    const at = (r, c) => grid.get(`${r},${c}`);
    const results = moves.map((column) => {
      const row = [...Array(rows).keys()].find((r) => !at(r, column));
      const state = () => [status, players[turn], winner];
      if (status !== 'playing') return ['the game is over', ...state()];
      if (column < 0 || column >= columns || row === undefined) return ['no free place in this column', ...state()];
      const player = players[turn];
      grid.set(`${row},${column}`, player);
      const lines = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) for (const [name, [dr, dc]] of Object.entries(DIRECTIONS)) {
        if (Array.from({ length: need }, (_, i) => at(r + dr * i, c + dc * i)).every((p) => p === player)) lines.push(name);
      }
      const full = grid.size === rows * columns;
      if (lines.length) { status = 'won'; winner = player; ending = { lines, full, row, column }; }
      else if (full) { status = 'draw'; ending = { lines, full, row, column }; }
      else turn = 1 - turn;
      return [row, ...state()];
    });
    return { results, status, winner, ending };
  }

  // [moves, status, winner, the lines that win]; every column counts from 0 at the left
  const NAMED = {
    'across, the trace on the page': [[3, 3, 4, 4, 5, 5, 6], 'won', 'red', ['across']],
    'across, the last piece in the middle': [[0, 0, 1, 1, 3, 3, 2], 'won', 'red', ['across']],
    'across, at the right edge': [[3, 3, 4, 4, 5, 5, 6], 'won', 'red', ['across']],
    'across, at the left edge': [[3, 3, 2, 2, 1, 1, 0], 'won', 'red', ['across']],
    up: [[0, 1, 0, 1, 0, 1, 0], 'won', 'red', ['up']],
    'up, to the top of the last column': [[6, 6, 6, 0, 6, 0, 6, 0, 6], 'won', 'red', ['up']],
    'diagonal up': [[0, 1, 1, 2, 2, 3, 2, 3, 3, 6, 3], 'won', 'red', ['diagonal up']],
    'diagonal down': [[6, 5, 5, 4, 4, 3, 4, 3, 3, 0, 3], 'won', 'red', ['diagonal down']],
    'the second player wins': [[0, 1, 0, 1, 0, 1, 2, 1], 'won', 'yellow', ['up']],
    'three in a row is not enough': [[0, 0, 1, 1, 2], 'playing', null, []],
    'four pieces with a gap do not win': [[0, 0, 1, 1, 2, 2, 4, 4], 'playing', null, []],
    'a line does not go on at the other side of the board': [[6, 6, 0, 0, 1, 1, 5, 5], 'playing', null, []],
    'a full column, and the same player may try again': [[0, 0, 0, 0, 0, 0, 0, 1], 'playing', null, []],
    'columns that do not exist': [[-1, 7, 3], 'playing', null, []],
    'moves after the end': [[0, 1, 0, 1, 0, 1, 0, 1, 5], 'won', 'red', ['up']],
  };
  const LAST_CELL_WINS = [3, 0, 1, 6, 0, 3, 1, 3, 5, 2, 2, 0, 2, 3, 3, 4, 6, 1, 4, 3, 1, 6, 6, 1, 2, 0, 6, 0, 5, 1, 0, 6, 4, 5, 4, 2, 5, 4, 5, 4, 2, 5];
  const DRAW = [1, 6, 4, 5, 4, 3, 5, 2, 2, 1, 2, 6, 4, 5, 5, 6, 6, 3, 3, 1, 0, 0, 3, 2, 5, 6, 3, 0, 0, 2, 2, 4, 6, 3, 0, 5, 1, 4, 1, 1, 4, 0];
  NAMED['a win with the last free cell is no draw'] = [LAST_CELL_WINS, 'won', 'yellow', ['across']];
  NAMED['a full board without a line is a draw'] = [[...DRAW, 2], 'draw', null, []];

  // small boards end in every possible way; some moves are not allowed, and some come after the end
  const SIZES = [{ rows: 6, columns: 7, need: 4 }, { rows: 4, columns: 4, need: 3 }, { rows: 3, columns: 3, need: 3 }, { rows: 4, columns: 5, need: 4 }];
  const random = SIZES.flatMap((size) => Array.from({ length: 150 }, () => ({
    ...size, moves: Array.from({ length: Math.ceil(size.rows * size.columns * 1.5) }, () => rand(-1, size.columns)),
  })));
  const games = [...Object.values(NAMED).map(([moves]) => ({ moves })), ...random];

  it('is checked with games that end in every way', () => {
    for (const [title, [moves, status, winner, lines]] of Object.entries(NAMED)) {
      const end = referee({ moves });
      assert.deepStrictEqual([end.status, end.winner, end.ending?.lines ?? []], [status, winner, lines], title);
    }
    assert.ok(referee({ moves: LAST_CELL_WINS }).ending.full);
    const seen = new Set(random.flatMap((game) => {
      const { status, ending } = referee(game);
      if (!ending) return [];
      const edges = { bottom: ending.row === 0, top: ending.row === game.rows - 1, left: ending.column === 0, right: ending.column === game.columns - 1 };
      return [status, ...ending.lines.flatMap((line) => [line, ...Object.keys(edges).filter((edge) => edges[edge]).map((edge) => `${line}, ${edge}`)]),
        ...(status === 'won' && ending.full ? ['the last free cell wins'] : [])];
    }));
    // the last piece of an upright line is never at the bottom
    const wanted = Object.keys(DIRECTIONS).flatMap((line) => ['bottom', 'top', 'left', 'right'].map((edge) => `${line}, ${edge}`)).filter((end) => end !== 'up, bottom');
    assert.deepStrictEqual(['draw', 'the last free cell wins', ...wanted].filter((end) => !seen.has(end)), []);
  });
  it('plays by the rules in JavaScript', () => {
    const { Board, Game } = new Function(`${js}\nreturn { Board, Game };`)();
    const play = ({ rows, columns, need, moves }) => {
      const game = rows ? new Game(new Board(rows, columns, need)) : new Game();
      return moves.map((column) => {
        let first;
        try { first = game.play(column); } catch (error) { first = error.message; }
        return [first, game.status, game.player, game.winner];
      });
    };
    for (const game of games) assert.deepStrictEqual(play(game), referee(game).results, JSON.stringify(game));
  });
  it('plays by the rules in Python', () => {
    const got = python(`${py}
import json, sys

def play(game):
    size = [game[key] for key in ('rows', 'columns', 'need') if key in game]
    g = Game(Board(*size)) if size else Game()
    results = []
    for column in game['moves']:
        try:
            first = g.play(column)
        except ValueError as error:
            first = str(error)
        results.append([first, g.status, g.player, g.winner])
    return results

print(json.dumps([play(game) for game in json.load(sys.stdin)]))`, games);
    games.forEach((game, i) => assert.deepStrictEqual(got[i], referee(game).results, JSON.stringify(game)));
  });
});
