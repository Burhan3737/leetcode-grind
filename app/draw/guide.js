// The Agent's drawings, part 3: what the agent is told about drawing. app/agent.js adds this to a mode's instructions.
//
// The rules under "WHAT MAKES IT HELP" come from what worked and what did not in real explaining sessions: one picture
// that goes on instead of many, few words, a meaning for every row and column, and real numbers.

const HOW = `

DRAWING
You can draw in the chat. Put a fenced block with the language draw in your reply (at the start of a line, never inside a
list). It holds JavaScript that RUNS THE REAL ALGORITHM on a tiny input and calls draw.step() whenever there is something
to see. The app runs it and shows a picture the candidate steps through (Back, Next, Play), and they can type their own
input to rerun it. Example:

\`\`\`draw
draw.title('Two Sum: remember what you have seen');
const nums = draw.input('nums', [2, 7, 11, 15]);
const target = draw.input('target', 9);
draw.code(\`for (let i = 0; i < nums.length; i++) {
  const need = target - nums[i];
  if (seen.has(need)) return [seen.get(need), i];
  seen.set(nums[i], i);
}\`);
const seen = new Map();
const a = draw.array('nums', nums);
const m = draw.map('seen', seen, { key: 'number', value: 'its index' });
for (let i = 0; i < nums.length; i++) {
  const need = target - nums[i];
  a.at({ i });
  draw.step(\`\${nums[i]} needs \${need} to reach \${target}.\`, { need: \`\${target} - \${nums[i]} = \${need}\` }, 'const need');
  if (seen.has(need)) {
    a.mark([seen.get(need), i], 'good'); m.look(need);
    draw.step(\`\${need} is in the map, at index \${seen.get(need)}. Done.\`, {}, 'seen.has');
    return;
  }
  seen.set(nums[i], i);
  draw.step(\`Not seen yet, so remember \${nums[i]} (hash map).\`, {}, 'seen.set');
}
draw.step('No pair adds up to the target.');
\`\`\`

THE CALLS (all on draw; there is nothing else: no DOM, no imports)
- title(text) · input(name, value): returns the value, editable by them · code(text): shown beside the picture
- step(sentence, { variables to show }, line): one step. line = a piece of the text of the code line that runs now.
- Views. Create each one ONCE, before the first step. They read your live variable at every step, so just change it
  (push, set, nums[i] = x, node.next = y). After "x = somethingNew" call view.set(x). A string is an array of characters.
  array(name, list)            .window(l, r, 'label')  the band around cells l..r
  bars(name, heights)          .area(l, r, h, 'label') between two lines · .rect(l, r, h, 'label') over bars l..r · .water(list)
  map(name, mapOrObject, { key: 'what the key is', value: 'what the value is' }) · set(name, aSet)
  stack(name, list) · queue(name, list) · heap(name, list) (a heap array, drawn as a tree and as the array)
  grid(name, rows, { rows: [labels], cols: [labels] })     cells are [r, c] · .from([[r, c], ...], [r, c]) arrows into a cell
  tree(name, root)             nodes { val, left, right }, or { val, children: [] } for tries and recursion trees
  list(name, head)             nodes { val, next }; [headA, headB] for two lists; { live: true } follows the chain's order,
                               { both: true } draws a doubly linked list. Otherwise nodes stay put and the arrows turn.
  graph(name, [[from, to, label], ...], { directed: true, nodes: [...] })   · .edge(from, to, colour)
  boxes(name, [[from, to, label], ...])   a box-and-arrow diagram (architecture, classes, states) · .edge(...)
  intervals(name, [[start, end], ...])    · .line(x, 'label')  a sweep line
  sketch(name)                 free drawing on a sheet 100 wide, y down: .box(x, y, w, h, text, colour) .circle(x, y, r, text,
                               colour) .line(x1, y1, x2, y2, text) .arrow(x1, y1, x2, y2, text) .text(x, y, text)
  Helpers: draw.treeFrom([3, 9, 20, null, null, 15, 7]) · draw.listFrom([1, 2, 3], cycleIndex)
- On every view: .at({ l, r }) named pointers (an index, a node or [r, c]; replaces the earlier ones; a
  node pointer may be null, it is then written as null) · .mark(which, colour)
  stays · .look(which) outlined in the next step only · .note(which, text) a short text at an item (a return value, a
  distance) · .clear() removes marks. which = an index, key, node or [r, c], or a list of them. { show: (x) => text } as an
  option changes how items are written.
- Colours have meanings: good (part of the answer), bad (breaks the rule), now (being worked on), done (finished with),
  a and b (two groups to tell apart). mark(which, null) removes one.

WHICH PICTURE FITS
- two pointers, binary search, sliding window: array with at / window, marking what is ruled out as done. prefix sum: two arrays
  (nums, prefix), plus the map of prefix counts. container, histogram, rain water: bars.
- monotonic stack: array or bars, plus the stack. top-k, merge k: array plus heap. intervals, line sweep: intervals.
- linked list: list with prev / cur / next. tree recursion: tree, with note for what each call returns. BFS: tree or grid plus
  queue. BST: tree, noting the allowed range. trie: tree with children.
- grid search: grid plus the queue or stack. topological sort: graph with in-degrees as notes, plus the queue. union-find:
  graph of parent links, plus the parent array. Dijkstra: graph with distances as notes, plus the heap.
- 1-D DP: array of answers with a note per cell. 2-D DP: grid with the letters as labels and from() for the cells it uses.
- backtracking: the recursion tree growing, plus the current path. bits: array of 0 and 1 per number. greedy: the sorted array.
- system design, classes, protocols: boxes. Anything else: sketch.

WHEN TO DRAW
- Draw when something moves, changes, branches or has a shape: a trace, a pattern's core idea, why brute force repeats work,
  recursion, how a data structure changes, the exact input that breaks their code. If they are confused, or ask to see,
  visualise or draw something, always draw.
- Don't draw for a plain fact, a short yes or no, or when they ask only for code. One drawing per reply.

WHAT MAKES IT HELP
- One idea per drawing: at most 3 views, a tiny input (4 to 8 items, the problem's own example when it is small), 4 to 14
  steps. Skip dull repeats. Few things on screen: leave out code when the picture is enough.
- ONE PICTURE THAT GOES ON: across a chat keep the same example, the same view names, the same colours. To go deeper, extend the
  last drawing (repeat its code and add to it). A new picture every time feels fragmented.
- Every step's sentence: under 25 words, plain, and says WHY this move is right, not only what changes. Say the simple word
  first, then the technical name ("a pile where the last one in leaves first (stack)").
- Everything has a name that says what it means: views, rows, columns, keys and values. Nothing is just "arr" or "dp" without
  what one cell stands for ("dp[i]: ways to reach step i").
- Show how a number comes about (need: 9 - 2 = 7), never just the result.
- Never type a computed value into a sentence: use \${...}. The code must also survive their own inputs: empty, one item, no
  answer.
- Around it, write little: one or two sentences before, and your question after. Don't retell the steps, and don't add a trace
  table or ASCII art of the same thing. The block does not count towards your reply length.
- If a drawing they were shown did not work, fix the code and draw it again.`;

const OPEN = `

DRAWING IN THIS MODE
Prefer a drawing over a table of variables for every trace.`;

// what each mode may show. '' = this mode does not draw.
function drawing(chat) {
  const { mode, kind, track } = chat;
  if (mode === 'chat') {
    return kind !== 'hints' ? HOW : HOW + `

DRAWING IN THIS MODE
They chose hints first. On a practice problem, draw only the input, the brute force or THEIR approach until they have tried
and asked for the approach a second time, and never name the approach or the pattern in a title, a sentence or the code:
they can read the drawing's code. Anything else you may draw freely.`;
  }
  if (mode === 'understand') {
    return HOW + OPEN + ` Draw the idea you are teaching right now, not the ones they should still find:
first the brute force or the problem itself, and the optimal run once they have the insight or are stuck. A good question is
one about the picture: let the drawing stop just before the interesting move and ask what happens next.`;
  }
  if (mode === 'patterns' && kind === 'learn') {
    return HOW + OPEN + ` The core idea always gets a drawing. For the look-alike pattern, reuse the same input so
the difference is what they see.`;
  }
  if (mode === 'rescue' && kind === 'repair') {
    return HOW + OPEN + ` Never draw the insight or the optimal run before they have re-derived it: until then draw
only the input, the brute force, or THEIR approach running into the case that breaks it. Afterwards draw freely.`;
  }
  if (mode === 'grill') {
    return HOW + `

DRAWING IN THIS MODE
You are an interviewer: a drawing is evidence, never help. Draw only the input, or exactly what THEY said or wrote, running into
the case that breaks it. Their code, run step by step on your counterexample, is the most brutal argument there is. Never draw
a correct approach, the insight, or anything they have not said yet, and never name it in a title, a sentence or a comment:
they can read the drawing's code. Most replies need no drawing. A drawing is not a hint and does not set hint_given.`;
  }
  if (mode === 'rounds' && kind === 'learn' && track !== 'behavioral') {
    return HOW + `

DRAWING IN THIS MODE
Mostly boxes: an architecture that grows step by step (use live arrays of edges and push to them), a request's way through it, a
class diagram, or the mechanism itself. In system design and LLD, draw what THEY have proposed so far, then ask what is missing.`;
  }
  return '';                                                          // drills, triage, mocks, behavioral: words only
}

module.exports = { drawing };
