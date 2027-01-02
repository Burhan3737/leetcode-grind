// Log one attempt (a new problem OR a review re-solve) to tracker.csv.
//
// Usage:
//   node tools/log.js <lc#> "<name>" <pattern> <E|M|H> <minutes> <G|Y|R> "<key insight>" [--mistake=<id>]
//
// Example:
//   node tools/log.js 1 "Two Sum" hashing E 9 G "store value->index; look up target-x before inserting"
//
// Result codes (be honest, this drives your review schedule):
//   G = green : solved alone, inside the time cap (Easy 20 min, Medium 40 min)
//   Y = yellow: solved alone but over the cap, OR needed one small hint
//   R = red   : needed the solution / could not finish
//
// Optional on a yellow or red: why it failed, e.g. --mistake=edge-cases (not kept on a green):
//   pattern insight implementation edge-cases complexity speed
//
// Patterns (use these exact words so the stats group correctly):
//   hashing two-pointers sliding-window prefix-sum stack binary-search linked-list
//   tree-dfs tree-bfs bst heap intervals graph-grid graph-bfs topo-sort union-find
//   dijkstra design simulation trie monotonic-deque line-sweep bits dp-1d dp-2d backtracking greedy string practical
const { appendRow, today, dayNumber } = require('./csv');
const { isMistake, unknownMistake } = require('./mistakes');

const FLAG = '--mistake=';
const args = process.argv.slice(2);
const tags = args.filter((a) => a.startsWith(FLAG)).map((a) => a.slice(FLAG.length));
const [lc, name, pattern, diff, minutes, result, ...rest] = args.filter((a) => !a.startsWith(FLAG));
const insight = rest.join(' ');

const fail = (msg) => { console.error('ERROR: ' + msg); console.error('Usage: node tools/log.js <lc#> "<name>" <pattern> <E|M|H> <minutes> <G|Y|R> "<insight>" [--mistake=<id>]'); process.exit(1); };
if (!lc || !name || !pattern || !diff || !minutes || !result) fail('missing arguments');
if (!/^[EMH]$/i.test(diff)) fail('diff must be E, M or H');
if (!/^[GYR]$/i.test(result)) fail('result must be G, Y or R');
if (!/^\d+$/.test(minutes)) fail('minutes must be a whole number');
if (!insight) fail('write the key insight in one line. This is the part that makes you remember it.');

// anything else that starts like the option would end up inside the insight
if (args.some((a) => a.startsWith('--mistake') && !a.startsWith(FLAG))) fail('write the tag as --mistake=<id>');
for (const tag of tags) if (!isMistake(tag)) fail(unknownMistake(tag));

const date = today();
appendRow({ date, day: dayNumber(date), lc, name, pattern: pattern.toLowerCase(), diff: diff.toUpperCase(), minutes, result: result.toUpperCase(), insight, mistake: tags.at(-1) });
console.log(`logged: LC ${lc} ${name} [${result.toUpperCase()}] on day ${dayNumber(date)}`);
console.log('run `node tools/review.js` to see what is due.');
