// What each assessment platform is like, from the research written up in OA_PLATFORMS.md (sources and confidence there).
//
// Topic lists: every topic that official material or candidate reports name for that slot, with a weight (w, default 1)
// that follows how often it is reported, damped so that no topic owns a slot. A topic seen in one employer's reports
// only is not treated as the platform's signature. Topics are drawn at random by plan.js; nothing here, and nothing in
// the prompts built from it, depends on the person taking the test.
//
// ui: how the test behaves
//   runs        'examples' | 'all'            what the Run button runs
//   hidden      'open' | 'output' | 'status' | 'none'   what a hidden test shows during the test: everything, pass/fail with
//                                             your own output and errors, pass/fail only, nothing
//   counts      'best' | 'last'               which submission is scored
//   finalSubmit true: a submitted question is locked
//   unsubmitted 'graded' | 'last-run' | 'lost' what happens to code that was never submitted
//   samplesScore false: example tests carry no points
//   publicTests a number: only that many examples are public, any further one is a hidden test
// format.nav    'free' | 'linear' (one question at a time, each on its own clock, no going back)
const T = (t, w = 1, extra = {}) => ({ t, w, ...extra });

// Lines of code in a normal solution. CodeSignal publishes them (the "lines" on its slots below); for everyone else these are assumed.
const ASSUMED_LINES = { easy: [3, 25], 'easy to medium': [5, 35], medium: [8, 50], 'medium to hard': [10, 60], hard: [12, 80] };
const linesFor = (slot) => slot.lines || ASSUMED_LINES[slot.difficulty] || null;

// ---------------------------------------------------------------- CodeSignal
const GCA = {
  q1: {
    lines: [5, 10],
    text: `Module 1, Basic Coding. Official framework: 5-10 lines, about 10 minutes, a combination of 2 to 3 basic concepts, solvable with a
single loop, and the statement gives step-by-step instructions. It must NOT need: noticing or proving patterns, basic algorithms or
optimization, designing or figuring out implementation details.`,
    topics: [T('counting or combining the digits of numbers'), T('comparing neighbouring elements of an array'), T('finding the first element that meets a condition'),
      T('evaluating a very simple expression given as a string'), T('totalling scores and comparing a few totals'), T('counting occurrences and reporting one simple fact'),
      T('picking characters from a string by a simple rule'), T('walking an array while keeping one running value')],
  },
  q2: {
    lines: [10, 20],
    text: `Module 2, Data Manipulation. Official framework: 10-20 lines, about 15 minutes, 3 to 5 basic concepts, 1 to 2 nested loops; things like
splitting numbers into digits, taking substrings, reversing or concatenating arrays. It must NOT need: noticing or proving patterns, basic
algorithms or optimization.`,
    topics: [T('replaying a short history of commands (with undo or repeat)'), T('parsing times written as strings and finding the next event'), T('simplifying or normalising a path-like string'),
      T('counting the subarrays or substrings that match a short pattern (small sizes)'), T('counting entries in a list of log lines'), T('cyclic shifts or rotations of digits or characters'),
      T('groups in a circular arrangement'), T('character or word frequencies'), T('rebuilding an array by a stable rearrangement rule'), T('joining pieces of arrays or strings and comparing the result')],
  },
  q3: {
    lines: [25, 40],
    text: `Module 3, Implementation Efficiency. Official framework: 25-40 lines, about 20 minutes, an implementation challenge that means translating
step-by-step instructions into code, for example a specific comparator for strings or a specific merge function for arrays. Expected knowledge:
splitting a task into subtasks, multidimensional arrays, built-in hash maps. It must NOT need: advanced data structures such as binary indexed
trees, graphs, number theory, or dynamic programming. The difficulty is careful, longer code, not a clever idea.`,
    // Matrices are allowed by the framework, not required by it. They dominate one employer's reports and appear in
    // others', so together they get roughly a third of the draw.
    topics: [T('sorting records with a custom comparator that has several tie-break rules'), T('merging two or more sequences by a specific rule'), T('laying out text: word wrapping, alignment, borders'),
      T('finding common free time or bookings across schedules'), T('tracking an inventory or accounts from a list of text commands'), T('a turn-by-turn simulation of queues or players'),
      T('transforming an array in several rule-based phases'), T('rotating or rearranging parts of a matrix', 1.2), T('a step-by-step simulation on a matrix', 1.2), T('reading or building patterns inside a matrix', 1.2)],
  },
  q4: {
    lines: [25, 35],
    text: `Module 4, Problem Solving. Official framework: 25-35 lines, about 30 minutes: greedy, divide and conquer, two pointers; optimizing queries
with data structures like hash maps or sets; fundamentals of discrete mathematics. It must NOT need: brain teasers, Dijkstra, Kruskal or FFT, or
complicated and time-consuming implementation steps. A brute-force solution must be too slow for the largest inputs.`,
    topics: [T('counting pairs that satisfy a relation, with a hash map', 2), T('counting triplets or groups that satisfy a relation', 1.5), T('sweeping a fixed-size window over an array', 1.5), T('two pointers over sorted data', 1.5),
      T('a greedy choice processed in the right order', 1.5), T('answering many queries fast with hash maps or sets', 1.5), T('range updates or sweeping over intervals', 1.5), T('divide and conquer over an array'),
      T('counting with basic discrete maths instead of brute force'), T('counting substrings or string pairs efficiently')],
  },
};
const ICA_LEVELS = `Official framework for the four levels (90 minutes in total; candidates are not expected to finish everything).
The line counts are cumulative: the size of the whole solution once that level is done, not what the level adds.
Level 1, Initial Design & Basic Functions: 3-4 simple methods, 15-20 lines for the solution so far; conditions, arrays, hash tables, corner cases.
Level 2, Data Structures & Data Processing: 1-2 medium methods, 30-45 lines for the whole solution so far; aggregation, filtering, sorting, with exact output format and tie-breaks.
Level 3, Refactoring & Encapsulation: 3-5 medium methods, 90-130 lines for the whole solution so far; extends the system (often with timestamps, expiry or scheduling) while everything earlier keeps working.
Level 4, Extending Design & Functionality: 1-2 medium-advanced methods, 110-160 lines for the whole solution; adds a capability such as history, restore or merging without breaking earlier levels.
Levels must NOT need niche algorithms (binary search, two pointers, dynamic programming), third-party libraries or concurrency.`;

const CODESIGNAL = {
  id: 'codesignal', name: 'CodeSignal', accent: '#1062FB',
  blurb: 'Standard tests with a published framework: the same shape at every company that uses them.',
  limits: { js: 4000, py: 4000 },
  style: `The statement is plain and direct: a short setup, then the task. The function is always named solution.`,
  ui: { style: 'codesignal', starter: 'plain', layout: 'statement-left', editor: 'dark', run: 'Run tests', submit: 'Submit', runs: 'examples', hidden: 'status', counts: 'best', unsubmitted: 'graded', custom: true, complete: true },
  rules: ['Look up language syntax only. No AI tools, including AI search answers, and no outside editor.', 'When proctoring is on: camera, microphone and screen are recorded, and you show ID. (Not recorded here.)', 'Submit as often as you like: your highest-scoring submission counts.', 'Real retakes are limited: 2 in 30 days, 3 in 180 days for the GCA.'],
  formats: [
    {
      id: 'gca', name: 'General Coding Assessment', minutes: 70, nav: 'free', score: 'gca', io: 'function', fn: 'solution',
      desc: '4 questions, 70 minutes, any order. Easy to hard, one function each.',
      slots: [
        { label: 'Question 1', difficulty: 'easy', minutes: 10, ...GCA.q1 }, { label: 'Question 2', difficulty: 'easy to medium', minutes: 15, ...GCA.q2 },
        { label: 'Question 3', difficulty: 'medium', minutes: 20, ...GCA.q3 }, { label: 'Question 4', difficulty: 'medium to hard', minutes: 30, ...GCA.q4 },
      ],
      basis: { official: 'Question count, time, what each question covers and excludes, the 200-600 score table.', reported: 'Free order, the topics within each question, 4-second limit.', assumed: 'The score for partly solved questions is an estimate from the published table.' },
    },
    {
      id: 'ica', name: 'Industry Coding Assessment', minutes: 90, nav: 'free', score: 'levels', io: 'class',
      desc: 'One system built over 4 levels in 90 minutes. The next level opens when every test passes, the earlier levels\' tests included.',
      ui: { runs: 'all', hidden: 'open' },
      slots: [{ label: 'Project', difficulty: 'four levels, simple to medium-advanced', minutes: 90, levels: 4, lines: [110, 160], text: ICA_LEVELS,
        topics: [T('an in-memory database of records and fields', 2), T('a simplified banking system', 2), T('a file or cloud storage service'), T('a tracker of employees and their working hours'), T('a task or recipe manager'), T('the core of a text editor'), T('a package manager with dependencies')] }],
      basis: { official: 'Four levels, 90 minutes, the size and focus of each level, class-based.', reported: 'Levels unlock when all tests pass, the kinds of system, readable tests.', assumed: 'Each level also runs the tests of the levels before it. Method names are camelCase in JavaScript (reports only show Python). Score is shown as levels and tests: CodeSignal publishes no table for its 200-600 scale here.' },
    },
  ],
};

// ---------------------------------------------------------------- HackerRank
const HR_BASIC = [T('string processing and parsing', 2), T('array traversal with counting', 2), T('sorting with a simple rule'), T('frequency counting', 1.5), T('a direct simulation of a described process'), T('number and digit manipulation'), T('comparing or merging two lists')];
const HR_MID = [T('a sliding window or subarray question', 2), T('hash maps and counting', 2), T('graph traversal or connectivity on an edge list', 1.5), T('ordering tasks with dependencies'), T('string processing with a non-trivial rule', 1.5),
  T('simple dynamic programming', 1.5), T('intervals or prefix sums', 1.5), T('a greedy choice after sorting', 1.5), T('bit manipulation'), T('two pointers'), T('a heap or priority queue'), T('a stack or queue'), T('a tree given as a parent array'), T('simple coordinate geometry', 0.5), T('a matrix', 0.5)];
const HR_BASIC_TEXT = 'HackerRank "Problem Solving (Basic)": arrays and strings, traversals, simple sorts; a straightforward or brute-force solution is enough.';
const HR_MID_TEXT = 'HackerRank "Problem Solving (Intermediate)": hash maps, stacks, queues, heaps, trees, simple dynamic programming; an optimal solution is needed and a brute-force one times out.';
const HACKERRANK = {
  id: 'hackerrank', name: 'HackerRank', accent: '#1BA94C',
  blurb: 'Each company builds its own test, so these are the shapes candidates report most.',
  limits: { js: 5000, py: 10000 },
  style: `The statement is a short real-world or business story followed by the exact task, in HackerRank's voice. The function has a descriptive camelCase name (never "solution"). Parameter descriptions are short, like "the prices of each item".`,
  ui: { style: 'hackerrank', starter: 'hackerrank', layout: 'statement-left', editor: 'light', run: 'Run Code', submit: 'Submit Code', runs: 'all', hidden: 'output', counts: 'last', unsubmitted: 'last-run', custom: true, complete: true, samplesScore: false },
  rules: ['Your most recent submission is scored, not your best one.', 'Running never affects your score. Code you never ran or submitted scores 0.', 'For a hidden test you see your own output, console output and error, never the input or the expected answer. Employers can turn this off.', 'Copy-paste and leaving the tab are tracked by default. Secure mode adds full screen and blocks outside paste.', 'Allowed resources and the AI assistant are set by the employer; assume no AI. You are not shown a score afterwards (you are here).'],
  formats: [
    {
      id: 'coding-2', name: 'Coding test, 2 questions', minutes: 75, nav: 'free', score: 'points', io: 'function', desc: '2 coding questions in 75 minutes (reports range from 60 to 90).',
      slots: [{ label: 'Question 1', difficulty: 'easy to medium', minutes: 30, points: 50, text: HR_BASIC_TEXT, topics: HR_BASIC }, { label: 'Question 2', difficulty: 'medium', minutes: 45, points: 75, text: HR_MID_TEXT, topics: HR_MID }],
      basis: { official: 'Statement layout, code stubs, test-case scoring, last submission counts, 50 / 75 points.', reported: 'Two questions in 60-90 minutes, the topics.', assumed: '5-second limit for JavaScript (HackerRank publishes 10 s for Python and none for JavaScript; 10 s would let slow solutions pass).' },
    },
    {
      id: 'coding-3', name: 'Coding test, 3 questions', minutes: 75, nav: 'free', score: 'points', io: 'function', desc: '3 coding questions in 75 minutes: one easy, two medium.',
      slots: [{ label: 'Question 1', difficulty: 'easy', minutes: 15, points: 50, text: HR_BASIC_TEXT, topics: HR_BASIC }, { label: 'Question 2', difficulty: 'medium', minutes: 30, points: 75, text: HR_MID_TEXT, topics: HR_MID }, { label: 'Question 3', difficulty: 'medium', minutes: 30, points: 75, text: HR_MID_TEXT, topics: HR_MID }],
      basis: { official: 'Statement layout, code stubs, test-case scoring, last submission counts, points and minutes per difficulty.', reported: 'Three questions in 75 minutes, the topics.', assumed: '5-second limit for JavaScript (none is published).' },
    },
    {
      id: 'debug-mix', name: 'Debugging and coding', minutes: 60, nav: 'free', score: 'points', io: 'function', desc: '2 bug fixes and 1 coding question in 60 minutes.',
      slots: [{ label: 'Bug fix 1', type: 'bugfix', bugs: 'one', difficulty: 'easy', minutes: 15, points: 50, text: HR_BASIC_TEXT, topics: HR_BASIC }, { label: 'Bug fix 2', type: 'bugfix', bugs: 'one or two', difficulty: 'easy to medium', minutes: 15, points: 50, text: HR_BASIC_TEXT, topics: HR_BASIC }, { label: 'Coding', difficulty: 'medium', minutes: 30, points: 75, text: HR_MID_TEXT, topics: HR_MID }],
      basis: { official: 'Statement layout, scoring rules.', reported: 'Tests that mix bug fixing and coding.', assumed: 'The exact mix, and the 5-second limit for JavaScript (none is published). Real ones often add SQL and multiple choice, which are not simulated.' },
    },
  ],
};

// ---------------------------------------------------------------- Codility
const COD_TOPICS = [T('string processing', 2), T('graphs, trees or shortest paths given as arrays', 2), T('arrays, counting and hash maps', 2), T('prefix sums', 1.2), T('greedy after sorting', 1.6), T('dynamic programming', 1.4), T('a sliding window or the caterpillar method', 1.2),
  T('stacks and queues'), T('a heap or priority queue'), T('number theory: primes, divisors, gcd'), T('binary search on the answer'), T('maximum slice'), T('a direct simulation'), T('a matrix', 0.7)];
const COD_EASY = [T('string processing', 2), T('arrays and counting', 2), T('hash maps'), T('sorting'), T('prefix sums'), T('iterating over the digits or bits of a number'), T('a direct simulation')];
const codSlot = (n, difficulty, minutes, topics) => ({ label: `Task ${n}`, difficulty, minutes, topics, text: `A Codility algorithmic task of ${difficulty} difficulty, scored on correctness tests and performance tests.${difficulty === 'easy' ? '' : ' A slower complexity than intended must fail the performance tests.'}` });
const CODILITY = {
  id: 'codility', name: 'Codility', accent: '#0A7F8C',
  blurb: 'You only ever see the example tests. Correctness and speed are both graded after you submit.',
  limits: { js: 6000, py: 6000 },
  style: `Follow Codility's house style. The function is solution, parameters are single capital letters (N, A, S, K...). The statement states the situation in short neutral sentences. "returns.desc" must be a clause that completes "Write a function solution(A) that, ..." and starts with "given", for example "given an array A of N integers, returns the number of ...". Constraints are written like "N is an integer within the range [1..100,000]" and "each element of array A is an integer within the range [-1,000,000..1,000,000]".`,
  ui: { style: 'codility', starter: 'codility', layout: 'statement-left', editor: 'light', run: 'Run', submit: 'Submit Task', runs: 'examples', hidden: 'none', counts: 'last', finalSubmit: true, unsubmitted: 'graded', custom: true, complete: true, samplesScore: false },
  rules: ['Example tests carry no points. Hidden correctness and performance tests run after you submit, and you do not see the result.', 'A submitted task is locked. You can move freely between the others.', 'When time runs out, the code in the editor is submitted as it is.', 'Pastes, tab switches and typing patterns can be tracked. The intro page says whether AI is allowed; assume it is not.'],
  formats: [
    { id: 'two', name: '2 tasks', minutes: 60, nav: 'free', score: 'codility', io: 'function', fn: 'solution', desc: '2 tasks in 60 minutes: easy, then medium.', slots: [codSlot(1, 'easy', 25, COD_EASY), codSlot(2, 'medium', 35, COD_TOPICS)],
      basis: { official: 'Example-only feedback, locking, auto-submit, correctness and performance scoring, statement style.', reported: '2 tasks in 60 minutes, the topics.', assumed: '6-second limit per test (none is published).' } },
    { id: 'three', name: '3 tasks', minutes: 120, nav: 'free', score: 'codility', io: 'function', fn: 'solution', desc: '3 tasks in 120 minutes: easy, medium, hard.', slots: [codSlot(1, 'easy', 25, COD_EASY), codSlot(2, 'medium', 40, COD_TOPICS), codSlot(3, 'hard', 55, COD_TOPICS)],
      basis: { official: 'Example-only feedback, locking, auto-submit, correctness and performance scoring, statement style.', reported: '3 tasks in about 2 hours, the topics.', assumed: 'The difficulty steps, and the 6-second limit per test (none is published).' } },
  ],
};

// ---------------------------------------------------------------- HackerEarth
const HE_EASY = [T('hash maps, frequency and sorting', 2), T('string processing', 1.5), T('basic number theory or maths', 1.5), T('arrays and prefix sums'), T('a greedy choice')];
const HE_TOPICS = [T('graph or tree traversal', 2), T('dynamic programming', 2), T('hash maps, frequency and sorting', 1.5), T('number theory or combinatorics', 1.5), T('string processing', 1.2), T('a greedy choice'), T('range queries with a tree structure'), T('a heap or priority queue'), T('a matrix')];
const heSlot = (n, difficulty, minutes, topics, text) => ({ label: `Question ${n}`, difficulty, minutes, points: 100, topics, text: `HackerEarth's own definition of ${difficulty}: ${text}` });
const HACKEREARTH = {
  id: 'hackerearth', name: 'HackerEarth', accent: '#2C3E8F',
  blurb: 'Contest-style questions: your program reads standard input and prints the answer.',
  limits: { js: 5000, py: 5000 },
  style: `Contest style: a short setup, then the task. Input usually starts with T, the number of test cases, and constraints use powers such as 10^5 and 10^9.`,
  ui: { style: 'hackerearth', starter: 'stdin', layout: 'statement-left', editor: 'light', run: 'Compile & Test', submit: 'Submit', runs: 'examples', hidden: 'status', counts: 'best', unsubmitted: 'lost', custom: true, complete: true, samplesScore: false },
  rules: ['Sample tests carry no points. Hidden tests add up to 100 per question, so a slow solution earns part of it.', 'Submit as often as you like: the best submission counts. Code you never submit scores nothing.', 'Leaving the test screen gives a warning; the default is 5 warnings, then you are logged out. (Counted here, never enforced.)', 'Problem statements cannot be copied, and pasting may be blocked.'],
  formats: [{ id: 'three', name: '3 coding questions', minutes: 90, nav: 'free', score: 'points', io: 'stdin', desc: '3 questions in 90 minutes: easy, medium, hard.',
    slots: [heSlot(1, 'easy', 20, HE_EASY, 'direct concepts and simple constraints.'), heSlot(2, 'medium', 30, HE_TOPICS, 'advanced concepts plus some maths.'), heSlot(3, 'hard', 40, HE_TOPICS, 'several advanced concepts combined.')],
    basis: { official: 'Statement headings, stdin and stdout, 100 points per question, best submission counts, difficulty definitions.', reported: '3 questions in 90 minutes (many reports are from India), the topics.', assumed: '5 seconds per test in both languages: limits are set per question, and the judge page, which may be old, lists the same multiplier for JavaScript and Python. Function-style questions also exist there.' } }],
};

// ---------------------------------------------------------------- HireVue CodeVue
const CV_TOPICS = [T('string parsing and manipulation', 1.6), T('arrays', 1.6), T('number problems'), T('hash maps'), T('sorting'), T('recursion'), T('bit manipulation', 0.8), T('a tree given as text or arrays'), T('a graph given as an edge list', 0.8), T('updating the state of a simple game', 0.8)];
const HIREVUE = {
  id: 'hirevue', name: 'HireVue CodeVue', accent: '#5B2D8E',
  blurb: 'One challenge at a time, each on its own clock, often inside a video interview.',
  limits: { js: 5000, py: 5000 },
  style: `The statement is a short "Programming challenge description". The program reads standard input and prints the answer, and the output must match exactly. Keep the input format simple (often one or two lines).`,
  ui: { style: 'hirevue', starter: 'stdin', layout: 'editor-left', editor: 'light', run: 'Run Test Cases', submit: 'Submit Final Answer', runs: 'examples', hidden: 'none', counts: 'last', finalSubmit: true, unsubmitted: 'graded', custom: false, complete: false, samplesScore: false, publicTests: 2 },
  rules: ['Each challenge has its own time limit. "Submit Final Answer" ends it, and there is no going back.', 'You run your code against the public test cases only. The private ones decide your score, and you do not see how they went.', 'Pastes, leaving the page and long pauses are marked on a playback of your session.', 'A recorded video explanation of your code often follows. Practise saying it out loud.'],
  formats: [{ id: 'two', name: '2 challenges', minutes: 50, nav: 'linear', score: 'percent', io: 'stdin', examples: '1-2', desc: '2 challenges, 20 and 30 minutes, each on its own clock.',
    slots: [{ label: 'Challenge 1', difficulty: 'easy', minutes: 20, topics: CV_TOPICS, text: 'A HireVue "easy" coding challenge (15-25 minutes).' }, { label: 'Challenge 2', difficulty: 'medium', minutes: 30, topics: CV_TOPICS, text: 'A HireVue "medium" coding challenge (20-40 minutes).' }],
    basis: { official: 'Per-challenge time, minutes per difficulty, editor on the left, button names, runs against the public tests only, percentage scoring on the private ones.', reported: 'Two challenges, the topics (a small sample), stdin and stdout.', assumed: 'Unfinished code is graded when time runs out, 5-second limit.' } }],
};

// ---------------------------------------------------------------- CoderPad Screen
const CP_TOPICS = [T('strings', 1.5), T('arrays and sorting', 1.5), T('searching'), T('maps and sets', 1.5), T('recursion', 0.8), T('a small simulation with clear rules'), T('traversing a small map', 0.6)];
const CODERPAD = {
  id: 'coderpad', name: 'CoderPad Screen', accent: '#D1495B',
  blurb: 'Formerly CodinGame for Work. Short questions, usually one timer per question.',
  limits: { js: 6000, py: 5000 },
  style: `A practical, concise statement of the problem. Do not end it with "Implement the function ...": the page adds that line. The function has a descriptive camelCase name and clearly typed parameters.`,
  ui: { style: 'coderpad', starter: 'plain', layout: 'statement-left', editor: 'dark', run: 'Run tests', submit: 'Submit and continue', runs: 'examples', hidden: 'none', counts: 'last', finalSubmit: true, unsubmitted: 'graded', custom: true, complete: true, samplesScore: false },
  rules: ['Each question has its own timer, then the test moves on. You cannot go back.', 'The tests you can see are not graded. Separate hidden validators are, so passing the visible tests is not enough.', 'Code in the editor when time runs out is submitted and can earn points.', 'Google and Stack Overflow are officially allowed on programming questions. AI is only allowed if the test includes it.'],
  formats: [{ id: 'three', name: '3 programming questions', minutes: 45, nav: 'linear', score: 'percent', io: 'function', desc: '3 questions with 10, 15 and 20-minute timers.',
    slots: [{ label: 'Question 1', difficulty: 'easy', minutes: 10, topics: CP_TOPICS, text: 'A short, easy programming question.' }, { label: 'Question 2', difficulty: 'easy to medium', minutes: 15, topics: CP_TOPICS, text: 'A programming question of moderate length.' }, { label: 'Question 3', difficulty: 'medium', minutes: 20, topics: CP_TOPICS, text: 'A medium programming question; reliability on edge cases is part of what is graded.' }],
    basis: { official: 'Per-question timers, hidden validators, time limits (Node 6 s, Python 5 s), what is allowed.', reported: 'Tests of 30-90 minutes, the topics (one guide).', assumed: 'The minutes per question. Real tests usually add multiple-choice questions, which are not simulated.' } }],
};

// ---------------------------------------------------------------- Coderbyte
const CB = (n) => ({ fn: `${n}Challenge` });
const CB_TOPICS = [T('string processing', 1.5, CB('String')), T('arrays', 1.5, CB('Array')), T('hash maps and counting', 1, CB('Array')), T('sorting', 1, CB('Array')), T('recursion', 1, CB('Math')), T('breadth-first or depth-first search', 1, CB('Searching')), T('number problems', 1, CB('Math')), T('a small rule-based calculation from business data', 1, CB('Array'))];
const CODERBYTE = {
  id: 'coderbyte', name: 'Coderbyte', accent: '#E07A1F',
  blurb: 'All challenges on one page, one clock. You are only told that your code was saved.',
  limits: { js: 5000, py: 5000 },
  style: `Coderbyte's voice: the statement opens with "Have the function NAME(params) take ..." (use the real function and parameter names) and describes what to return, all in one or two paragraphs. Parameters are named like str, strArr, num or arr.`,
  ui: { style: 'coderbyte', starter: 'coderbyte', layout: 'statement-left', editor: 'dark', run: 'Run Code', submit: 'Submit', runs: 'examples', hidden: 'none', counts: 'last', finalSubmit: true, unsubmitted: 'lost', custom: true, complete: true },
  rules: ['The clock covers the whole assessment and cannot be paused. Any order.', 'By default you are not shown results, only that your code was saved.', 'Coderbyte recommends that employers block resubmitting, so a submitted challenge is locked here. Some employers allow it.', 'The starter code ends with a call to your function. Leave that line as it is.', 'Paste and tab-leaving detection are on by default.', 'Allowed resources are set by the employer; assume no AI.'],
  formats: [{ id: 'three', name: '3 challenges', minutes: 60, nav: 'free', score: 'percent', io: 'function', desc: '3 challenges in 60 minutes: easy, medium, medium to hard.',
    slots: [{ label: 'Challenge 1', difficulty: 'easy', minutes: 12, topics: CB_TOPICS, text: 'A Coderbyte easy algorithmic challenge.' }, { label: 'Challenge 2', difficulty: 'medium', minutes: 20, topics: CB_TOPICS, text: 'A Coderbyte medium algorithmic challenge.' }, { label: 'Challenge 3', difficulty: 'medium to hard', minutes: 28, topics: CB_TOPICS, text: 'A harder Coderbyte algorithmic challenge.' }],
    basis: { official: 'One clock, all challenges listed, saved-only feedback, resubmitting blocked (recommended, set by the employer), a share of points per test.', reported: 'Three to seven challenges, "Have the function..." wording, the topics.', assumed: '60 minutes and 5 seconds per test: no typical length or limit is published. SQL and front-end questions are not simulated.' } }],
};

const PLATFORMS = [CODESIGNAL, HACKERRANK, CODILITY, HACKEREARTH, HIREVUE, CODERPAD, CODERBYTE];
const platformById = (id) => PLATFORMS.find((p) => p.id === id) || null;
const formatById = (pid, fid) => { const p = platformById(pid); return (p && p.formats.find((f) => f.id === fid)) || null; };
// what the page needs to draw the picker (no topic lists: they would give away what is coming)
function publicPlatforms() {
  return PLATFORMS.map((p) => ({
    id: p.id, name: p.name, accent: p.accent, blurb: p.blurb, rules: p.rules,
    formats: p.formats.map((f) => ({ id: f.id, name: f.name, desc: f.desc, minutes: f.minutes, nav: f.nav, basis: f.basis, questions: f.slots.map((s) => ({ label: s.label, difficulty: s.difficulty, minutes: s.minutes })) })),
  }));
}

module.exports = { PLATFORMS, platformById, formatById, publicPlatforms, linesFor };
