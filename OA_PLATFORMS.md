# OA platforms: how each one works

What the **OA Simulator** tab is built on. Researched in December 2026. Every claim is marked by where it comes from:

- **Official**: the platform's own documentation or papers.
- **Reported**: candidates' write-ups and prep sites. Useful, but a small and uneven sample.
- **Assumed**: nobody publishes it, so the simulator picks a reasonable value and says so.

The simulator is not affiliated with any of these companies. Its questions are original, written by Claude in each
platform's format. Employers configure most platforms themselves, so **your invite email always wins over this page**.

## At a glance

| Platform | Simulated test | Clock | What you see on submit | What counts |
|---|---|---|---|---|
| CodeSignal GCA | 4 questions | 70 min, any order | every test's pass or fail | best submission, 200-600 |
| CodeSignal ICA | 1 system, 4 levels | 90 min | every test, the earlier levels' included; the next level opens when all pass | levels |
| HackerRank | 2 or 3 coding questions, or bug fixes + coding | 60-75 min, any order | hidden tests as pass or fail, with your own output and errors | **latest** submission |
| Codility | 2 or 3 tasks | 60 or 120 min, any order | nothing; the task locks | correctness and performance |
| HackerEarth | 3 programs (stdin / stdout) | 90 min, any order | hidden tests as pass or fail | best submission |
| HireVue CodeVue | 2 challenges (stdin / stdout) | one clock each, no going back | nothing about the private tests | share of private tests |
| CoderPad Screen | 3 questions | one clock each, no going back | nothing about the hidden validators | hidden validators only |
| Coderbyte | 3 challenges | 60 min, any order | "code saved" only; the challenge locks | share of tests |

## CodeSignal

**General Coding Assessment (GCA).** Official: 4 questions in 70 minutes, with suggested times of 10, 15, 20 and 30 minutes.

| Question | What the framework says |
|---|---|
| Q1 | Basic: a short task with simple loops or conditions |
| Q2 | Data manipulation: strings, arrays, numbers, nested loops |
| Q3 | Implementation efficiency: more code, several steps. The framework **excludes** graphs, number theory, dynamic programming and advanced data structures |
| Q4 | Problem solving: greedy, divide and conquer, two pointers, hash maps, discrete maths |

- **Q3 is not "the grid question".** The framework does not ask for a matrix there. Reports of matrix questions at Q3 come mostly
  from one employer (Capital One). The simulator draws Q3's topic at random; a matrix comes up in about a third of draws.
- Official score points: Q1 alone 296, Q1-2 396, Q1-3 496, Q1+2+4 500, all four 600. Scores for partly solved questions are not
  published, so the simulator estimates them between those points.
- Official: submit as often as you like, the best one counts. Syntax lookups are allowed, AI is not. Proctoring (camera,
  microphone, screen, ID) is the employer's choice. Retakes: 2 in 30 days, 3 in 180 days.
- Reported: questions can be done in any order; about 4 seconds per test.

**Industry Coding Assessment (ICA).** Official: one system built over 4 levels in 90 minutes. Reported: a level opens when every
test of the one before passes; in-memory databases and banking systems are the most common, then file storage, worker hours, task
managers, text editors and package managers. Official: 15-20 lines at level 1, 30-45 at level 2, 90-130 at level 3 and 110-160 at
level 4. These are cumulative, the size of the whole solution so far, not of each level. Earlier behaviour must keep working. Assumed:
running a level also runs the tests of the levels before it, so breaking earlier work shows. CodeSignal publishes no table from levels to a score, so the simulator reports levels.

CodeSignal also sells AI-assisted and agentic assessments (2026). It is not the only one: HackerRank and Codility offer AI
assistants inside tests, CoderPad has one in its live interview pads, and Karat has a rubric for interviews where AI is allowed.
None of these is simulated.

## HackerRank

- The employer builds the test, so there is no single format. Reported: usually 2-3 coding questions in 60-90 minutes.
- Official: easy questions suggest 15 minutes and 50 points, medium 30 and 75, hard 45-60 and 100. The statement always runs in the same order: story,
  Example, Function Description, Returns, Constraints, Sample Cases with explanations.
- Official: **your most recent submission is scored, not your best.** If you never submit, your latest run is evaluated. Don't
  "just try something" on a question you already solved.
- Official: tab switches and pastes are tracked by default. You are not shown a score.
- Reported topics (17 reports): sliding window 6, hashing 5, graphs 5, strings 4, DP 3, intervals and prefix sums 3, then greedy, bits
  and OOP at 2. A matrix appeared once.
- Official: for a hidden test you see pass or fail with your own output, console output and error message, never the input or the
  expected answer. An employer can turn this off.
- As on the real site, the sample input is shown as raw stdin next to the parameter each line fills (an array is its size, then one element per line).
- Limits: 10 seconds for Python (official). JavaScript's is not published: 5 is assumed, because 10 would let slow solutions pass.
- Real tests often add SQL, multiple choice, REST APIs or a repository to fix. Those are not simulated.

## Codility

- Official: you only see the example tests, and they are worth nothing. Hidden tests cover **correctness and performance**. A
  submitted task is locked. At time-up, the code in the editor is submitted for you.
- Reported: Microsoft 2-3 tasks in 60-110 minutes, on Codility or HackerRank; others 3 tasks in about 2 hours. Topics are spread widely: strings, graphs and trees, then
  arrays, counting, hashing and prefix sums, greedy and sorting, some DP.
- Wording is distinctive: "Write a function: ... that, given ..., returns ..." and "Write an efficient algorithm for the following assumptions".
- No time limit is published; the simulator assumes 6 seconds per test.

## HackerEarth

- Official: read stdin, print to stdout. Sample tests score nothing, hidden tests add up to 100 per question, and the best submission counts.
  "Compile & Test" runs the samples, "Submit" runs everything.
- Reported: 3 questions in 90 minutes, mostly in reports from India.
- Official: time limits are set per question, and a language can get a multiplier. The judge page lists the same one for JavaScript and
  Python, but the page may be old. Assumed: 5 seconds per test for both.

## HireVue CodeVue

- Official: the **editor is on the left** and the problem on the right. Each challenge has its own clock (easy 15-25 minutes, medium
  20-40). "Submit Final Answer" is final. Only 1-2 of the 5-15 tests are public: here, the
  examples in the statement. You run your code against those only; the private ones decide the score. No autocomplete.
- Reported: 2-4 easier challenges for campus hiring, reading stdin and writing stdout.
- Assumed: 5 seconds per test, and unfinished code is graded when time runs out.

## CoderPad Screen

- Official: usually one timer per question and no way back. The visible tests are **not** graded; separate hidden validators are. Code in the
  editor at time-up is submitted. Limits: Node 6 seconds, Python 5.
- Official: Google and Stack Overflow are normally allowed. Check your invite.
- Real tests mix in multiple-choice questions, which are not simulated.
- This is the take-alone test. A live CoderPad interview with a person is a different thing: use the Agent's Grill for that.

## Coderbyte

- Official: one clock that cannot be paused, any order, and by default you are only told that your code was saved.
- Official: Coderbyte recommends that employers block resubmitting, so a submitted challenge is locked here. Some employers allow it.
- As on the real site, the starter code ends with a line that calls your function and prints the result. Leave it as it is.
- Reported: 3-7 challenges with "Have the function ..." wording.
- No typical length or time limit is published: 60 minutes and 5 seconds are assumed.

## Looked at and left out

| Platform | Why |
|---|---|
| TestDome | Its JavaScript questions lean on the browser page (DOM), which this runner does not have |
| TestGorilla, Qualified, iMocha, Mettl, SHL / AMCAT, DevSkiller, CodeSubmit, Woven | Little evidence of use for software internships at the companies in this plan, or too little published about the format |
| Karat, Byteboard | Live interviews or project work, not a timed solo test |

Multiple-choice, SQL, REST, front-end, repository and AI-assisted questions are not simulated on any platform.

## How the simulator keeps a test fair

1. **Topics are drawn by the app, not by Claude**, at random from each platform's researched list, avoiding what the same question
   was about in your last 2 tests of that kind. Nothing about
   you, your log or your weak patterns is sent.
2. Claude writes the question, a reference solution and the hidden inputs. The app runs the reference to get the
   expected outputs and rejects the question if an example disagrees.
3. A second Claude call, which sees **only the statement**, solves the question. If the two disagree, the wording or the solution is
   corrected; hidden tests still in dispute are dropped. If this call fails twice, the question is used unchecked and your report says why.
4. Where the constraints allow large inputs, up to 8 of the hidden tests are large, most of them at or near the maximum size. Claude also
   writes the obvious slow solution, and the app runs it: at least half of the large tests must be too slow for it, or the question is
   repaired or rewritten. If that never works out, the question is still used, and your report says that slow solutions may pass it.
   This check runs JavaScript; Python is held to the platform's Python limit.
5. Each question's difficulty and size are checked against its place in the test. See the next section.
6. A submission that arrives before time runs out counts, even if its tests finish later or the app restarts in between.

## How difficulty is checked

- **How hard it is.** Claude, in two separate calls, places the question on a ladder of 13 well-known problems with ratings measured from LeetCode
  contests (higher is harder). It sees only the statement, not the platform or the difficulty we want. The app takes the average and
  corrects for a known tendency to rate too low.
- **How big it is.** The app counts the lines of code in the reference solution and the words in the statement. Only a clear miss counts: under half the
  smallest or over 1.6 times the largest line count, or a text that takes more than a third of the question's time to read.
- A question that misses goes back to be rewritten, in at most 3 rounds. If none fits, the best one is used and your report says whether it
  came out easier or harder than it should be, or missed on size. If the judge does not answer, the question is used and the report says "not checked".

| Difficulty | Rating (assumed) | Lines of code (assumed) |
|---|---|---|
| easy | up to 1400 | 3-25 |
| easy to medium | 1200-1650 | 5-35 |
| medium | 1400-1900 | 8-50 |
| medium to hard | 1600-2200 | 10-60 |
| hard | 1900-2500 | 12-80 |

A rating counts as a miss when it is 150 or more outside the range.

- **Official**: only CodeSignal's line counts, which replace the ones above: 5-10, 10-20, 25-40 and 25-35 for the GCA's four questions, and 110-160 for the
  whole ICA project.
- **Assumed**: the ratings each label stands for, everybody else's line counts, and the reading limit (180 words a minute).
- **Validated**: the judge was tested on contest problems from September to December 2026, whose real ratings are known. On 38 problems not used
  for tuning, its order matched the real one closely (rank correlation 0.95) and it was never two levels off. It rejected 1 of 38 fitting questions
  and caught 41 of 53 clear misfits, so about one in four clear misfits still gets through.
- **Limits**: it compares with contest problems, not with each platform's own questions. It was validated with the Claude model used in December
  2026; another model needs a new validation. Bug-fix and four-level questions are not judged, only measured for size.

## Main sources

- CodeSignal: General Coding Framework technical paper (discover.codesignal.com), support.codesignal.com, the CodeSignal blog. Reports: fastprep.io, leetcode.com/discuss,
  teamblind.com, interviewcake.com. The help pages could only be read as search excerpts.
- HackerRank: support.hackerrank.com, candidatesupport.hackerrank.com. Reports: leetcode.com/discuss, prachub.com.
- AI assistants (checked January 2027): codility.com/ai-native-tasks, coderpad.io/resources/docs, karat.com/resource.
- Microsoft timing (reports and prep sites): finalroundai.com/blog/microsoft-online-assessment, leetcode.com/discuss.
- Codility: support.codility.com, codility.com/candidates, app.codility.com. Reports: leetcode.com/discuss, teamblind.com, candidates' blogs.
- HackerEarth: help.hackerearth.com, hackerearth.com/docs. Reports: leetcode.com/discuss, geeksforgeeks.org.
- HireVue: hirevue.com/blog, hvclassichelp.zendesk.com. Reports: interviewlegend.com, prachub.com.
- CoderPad: coderpad.io/resources/docs. Coderbyte: coderbyte.com/candidate-guide, help.coderbyte.com.
