# Behavioral & Leadership: Learn pages

<!-- item: beh-01 -->
## Build the 7-Story Master Bank

### What the interviewer is scoring
Behavioral interviewers usually fill in a written rubric after the call, one box per competency (ownership, collaboration, dealing with ambiguity, learning, results). They can only score what you actually said, so every story has to hand them evidence. The signals they look for:

- **Ownership and scope:** what *you* were responsible for, and how big the problem was.
- **"I" vs "we":** whether they can tell which actions were yours. "We fixed it" scores nothing for you.
- **Judgment:** the options you considered and why you picked one.
- **Measurable results:** a number, or at least a concrete before/after.
- **Self-awareness:** a real learning, not "I learned teamwork is important."

A **weak answer** spends a minute on background, says "we" throughout, and ends with "and it went well." A **strong answer** sets the scene in two sentences, spends most of its time on your decisions, ends with "load time went from 4 seconds to 300 ms," and closes with one sentence on what you do differently now.

### Learn it
The bank exists so you never improvise a story under pressure. Seven stories, prepared once, cover about 90% of prompts because most questions are rewordings of the same few themes.

#### Step 1: Dump your raw material (10 minutes)
List every internship, class project, hackathon, part-time job, club role, TA position and side project. Under each, write any moment where something broke, someone disagreed, the plan was unclear, the deadline was tight, or you did more than asked.

#### Step 2: Fill the 7 slots
| # | Slot | Also answers |
|---|---|---|
| 1 | Hardest technical challenge / proudest project | "most interesting project", "something you're proud of" |
| 2 | Failure or production bug | "a mistake", "missed deadline" |
| 3 | Technical conflict / disagree and commit | "disagreed with a teammate", "convinced someone" |
| 4 | Ambiguity / under-defined scope | "unclear requirements", "no guidance" |
| 5 | Tight deadline / pragmatic trade-off | "prioritized", "cut scope" |
| 6 | Going above and beyond / ownership | "took initiative", "outside your role" |
| 7 | Fast learning / hard feedback | "learned something new quickly", "critical feedback" |

Use a different source experience for most slots so you don't sound like you have only one project.

#### Step 3: Write each one in STAR/CARL with a timing budget
Target 2 to 2.5 minutes spoken (about 300-350 words).
- **Situation (15%, ~20 s):** context, scale, stakes. One or two sentences.
- **Task (15%, ~20 s):** your specific responsibility.
- **Action (50%, ~70 s):** 3-4 concrete steps, each starting with "I". Include one trade-off.
- **Result + Learning (20%, ~30 s):** a number, then one sentence of learning.

CARL (Context, Action, Result, Learning) is the same idea with Situation and Task merged. Use whichever you remember better.

#### Step 4: Find a number for every result
Student projects rarely have revenue, so use proxies: time saved, users, grade, test count, page load time, bugs closed, setup time, hours per week. If you truly have no number, give a concrete before/after ("the TA stopped getting the same question every week").

#### Step 5: Tag each story
Map each story to at least 2 Amazon Leadership Principles and to the values of each target company (Google's Googleyness & Leadership, Microsoft's growth mindset, Meta's impact and speed). One story can be told with different emphasis: the same outage story is "Ownership" for Amazon and "learning from mistakes" for Microsoft.

### Worked example
Slot 1, "Tell me about a technical challenge you're proud of":

> "In my third-year software engineering course, five of us built a carpool-matching web app for students at my university. We had a demo day with real users at the end of the term. I owned the backend matching service. Two weeks before demo day, the 'find rides' page was taking about 4 seconds to load once we seeded realistic data, around 2,000 rides. I didn't want to guess, so I turned on query logging and found the endpoint was running one database query per ride to fetch the driver's profile, so 2,000 extra queries per request. I had two options: add a cache, or fix the query itself. A cache would hide the problem and add invalidation bugs, so I rewrote it as a single join and added an index on departure time and campus, which were the two columns we filtered on. I also wrote a small load script so the team could re-check it before every merge. The page went from about 4 seconds to under 300 milliseconds, and on demo day about 40 students used it without it slowing down. What I took from it: I now measure before I optimize, because my first guess was the frontend and it was wrong."

- Every action starts with "I" and the team context takes one sentence.
- It names a rejected option (cache) and why, which is the judgment signal.
- It has a before/after number and a learning that is a changed habit.

### Common mistakes
- **Using "we" for everything.** The interviewer cannot credit you for team work. Say "we" for context, "I" for actions.
- **A 60-second Situation.** Background is not evidence. Cut it to two sentences and let them ask for more.
- **No result, or "it went well."** Always land on a number or a concrete change.
- **Memorizing word for word.** It sounds recited and breaks when they interrupt. Memorize the bullet points and the numbers, not the sentences.
- **Using the same project for all 7 stories.** It makes your experience look thin. Spread across at least 3-4 experiences.
- **Picking stories with no tension.** "I was assigned a task and did it" has nothing to score. Each story needs a problem, a choice, or a disagreement.

### Follow-ups you will get
- **"What exactly did you do vs your teammates?"** Name your part precisely and credit theirs in one sentence.
- **"How did you measure that?"** Say where the number came from (logs, timer, user count). Never invent one you can't explain.
- **"What other options did you consider?"** Have at least one rejected alternative and the reason.
- **"What would you do differently?"** A specific change, not "start earlier."
- **"Can you give me a different example?"** This is why you need 7 stories. Switch to another slot that fits.
- **"What did your manager/professor think?"** Mention concrete feedback if you have it.

### Practice it
30 minutes:
1. (10 min) Do the raw-material dump from Step 1.
2. (10 min) Fill the 7-slot table with one experience each and one result number each. Bullets only.
3. (10 min) Pick slot 1, set a 2:30 timer, and say it out loud while recording on your phone. Play it back and count how many times you said "we" for an action and how long the Situation took. Fix and re-record once.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: beh-02 -->
## Amazon Top 8 Leadership Principles Drill

### What the interviewer is scoring
Amazon has 16 Leadership Principles (LPs), and behavioral questions in its loops are built directly from them. Each interviewer is commonly reported to be assigned a few LPs and to write up evidence for or against each one. Full-time loops include a **Bar Raiser**, an interviewer from outside the hiring team who is trained to hold the hiring bar and carries a lot of weight in the final debrief. Intern loops are shorter (COMPANY_INTEL lists 1-2 interviews, each with a coding problem plus LP questions), so each LP answer carries more weight.

What scores well:
- **Specific data.** Exact numbers, dates, names of tools.
- **Depth under probing.** You can answer the third "why" without the story falling apart.
- **Trade-offs and data behind decisions.** Not "I thought it was better" but "it cut p95 latency from X to Y."
- **Your own role**, clearly separated from the team's.

A **weak answer** is a good story that collapses at the second follow-up ("I'm not sure how we measured that"). A **strong answer** survives three levels of "how do you know?" because it's true and you remember the details.

### Learn it
#### The 16 LPs
(1) Customer Obsession, (2) Ownership, (3) Invent and Simplify, (4) Are Right, A Lot, (5) Learn and Be Curious, (6) Hire and Develop the Best, (7) Insist on the Highest Standards, (8) Think Big, (9) Bias for Action, (10) Frugality, (11) Earn Trust, (12) Dive Deep, (13) Have Backbone; Disagree and Commit, (14) Deliver Results, (15) Strive to be Earth's Best Employer, (16) Success and Scale Bring Broad Responsibility.

#### The 8 to drill first
This track picks 8 that fit student experience well and are commonly reported in intern and new-grad interviews. Have one story each for Deliver Results and Have Backbone too (beh-05 covers the second).

| LP | What it means in a student story | Typical prompt |
|---|---|---|
| Customer Obsession | You started from what the user needed | "A time you went out of your way for a customer/user" |
| Ownership | You acted beyond your assigned task, long-term thinking | "A time you took on something outside your responsibility" |
| Bias for Action | You moved with incomplete information, calculated risk | "A time you made a decision without all the data" |
| Dive Deep | You found the real root cause in the details | "A time you solved a problem by digging into data" |
| Invent and Simplify | You made something simpler or found a new approach | "A time you simplified a process" |
| Learn and Be Curious | You learned something new on your own | "Something you learned recently outside of school" |
| Insist on the Highest Standards | You refused to ship something not good enough | "A time you raised the bar on quality" |
| Earn Trust | You were honest, self-critical, listened | "A time you got critical feedback" |

#### Build a 2x8 matrix
Two distinct stories per LP. Your 7-story bank (beh-01) supplies most of them; some stories legitimately cover two LPs. Rule: **never tell the same story twice in one loop**, because interviewers compare notes in the debrief. Write down which story you used in which interview.

#### Prepare 3 levels of depth for every story
For each story write: (1) the main number, (2) how you measured it, (3) one detail below that (the query, the log line, the person you talked to). If you cannot answer level 3, pick a different story.

#### State the trade-off out loud
Put "I considered A and B; I chose B because of this data" in every Action section.

#### Work-style survey
The online assessment includes a work-style survey. Answer it consistently (the same idea is asked in different words) and lean toward Ownership, Customer Obsession, Bias for Action and Dive Deep, as INTERVIEW_PLAYBOOK says. Don't answer randomly or contradict yourself.

### Worked example
Customer Obsession, with Dive Deep follow-ups:

> "Last summer I interned at a small logistics company with about 30 employees. I was building features for the internal tool dispatchers use to create delivery orders. My assigned task was a reporting page, but in my first week I sat with two dispatchers for an hour to see how they used the tool, because I'd never seen it used for real. I noticed they were copying addresses from emails into three separate fields, and they told me it was the slowest part of their day. It wasn't on my task list, so I asked my manager if I could spend two days on it, and I showed her my notes. I added one paste box that split an address into street, city and postal code, with the fields still editable in case the split was wrong. Before shipping, I tested it on 200 real addresses from the last month: it parsed 188 correctly, and I fixed the two most common failures, which were unit numbers. To measure it, I compared the timestamps for opening and saving an order: average time per order dropped from about 90 seconds to about 50. Dispatchers create around 150 orders a day, so that's roughly 1.5 hours a day saved across the team."

- It starts from watching real users, which is the core of Customer Obsession.
- The numbers come with their source (timestamps, a 200-address test), so the Dive Deep follow-ups have answers.
- It shows Ownership too: going beyond the assigned task, but with the manager's agreement.

### Common mistakes
- **Telling hypothetical answers.** "I would..." is not evidence. Amazon asks "tell me about a time" and expects a real time.
- **Rounding or inventing numbers.** You'll be asked how you measured. An approximate number you can explain beats a precise one you can't.
- **Reusing one story across the loop.** Interviewers compare notes in the debrief, and repeats look like thin experience.
- **Treating Ownership as "worked late."** Ownership means caring about the outcome beyond your scope, not heroics.
- **Inconsistent work-style survey answers.** Contradictions are easy to spot.
- **Skipping the downside.** Not mentioning any risk or trade-off sounds unrealistic.

### Follow-ups you will get
- **"How did you measure that?"** The exact source of the number.
- **"Why did you choose that approach over X?"** The alternative and the data that decided it.
- **"What would have happened if you hadn't done it?"** The cost to the user, to show you understood stakes.
- **"What did you do when the data was incomplete?"** How you decided with what you had (Bias for Action).
- **"What was the root cause?"** One level deeper than the symptom (Dive Deep).
- **"Who disagreed with you, and how did you handle it?"** Ties to Earn Trust and Have Backbone.
- **"What would you do differently now?"** A specific improvement.

### Practice it
40 minutes:
1. (15 min) Make a table: 8 LPs as rows, two columns. Fill each cell with a story name from your bank. Mark gaps.
2. (10 min) For the 3 stories you'll use most, write the 3 levels of depth (number, how measured, one detail below).
3. (15 min) Ask a friend (or record yourself) to tell one story, then ask "why?" or "how did you know?" three times in a row. Note where you hesitated and fix that detail.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: beh-03 -->
## Shopify "Life Story" Chronological Pitch

### What the interviewer is scoring
Shopify's Life Story interview is commonly reported as a long, conversational walk through your life, roughly chronological, where the interviewer asks why you made each decision. Candidates often report that it carries a lot of weight in the final decision. It is not a list of "tell me about a time" questions, and there is no single right answer. What they are looking for:

- **Agency:** moments where you decided something and made it happen without being told to.
- **Curiosity and builder energy:** what you built because you wanted to, not only because it was assigned.
- **Self-awareness:** you can explain your own decisions, including the bad ones.
- **Growth:** each chapter shows you learning something that changed what you did next.
- **Authenticity:** it sounds like your life, not a cover letter.

A **weak answer** is a resume read aloud ("then I went to university, then I did an internship"). A **strong answer** has a thread ("I keep ending up fixing the tools other people use"), and every chapter has a decision with a reason.

### Learn it
#### Step 1: Draw your timeline
Write 5-7 chapters from roughly high school (or earlier, if that's where the curiosity started) to now. For each chapter write:
- **What happened** (one line)
- **A decision you made** and why
- **Something you built or did on your own initiative**
- **What you learned** that changed the next chapter

#### Step 2: Find the thread
Look across the chapters for one or two repeated themes: you like making things that people use, you teach yourself by building, you move toward harder problems. This thread becomes the opening and closing lines.

#### Step 3: Prepare two lengths
- A **2-minute version** for "walk me through your background" (useful at any company, Stripe included, since many interviews open with a background question).
- A **15-20 minute expanded version** where each chapter can grow into 2-3 minutes when the interviewer asks.

In the real interview, give each chapter in about 60-90 seconds and pause. The interviewer will drive. Don't deliver a 20-minute monologue.

#### Step 4: Include the honest parts
Pivots (switched majors, dropped a project, didn't get an internship you wanted) are good material if you explain what you learned and what you did next. Don't hide them, and don't dwell on them.

#### Step 5: Mark your high-agency moments
Highlight 2-3 moments where you shipped something without hand-holding: started a project, fixed a process nobody owned, learned a new stack to get something done. These are the moments you slow down on.

#### Step 6: End with "why this, why now"
Connect the last chapter to Shopify (or the target company): what you want to build next and why this role is the next step. Keep it specific to the work, not the brand.

### Worked example
The opening 2 minutes:

> "I'll start around grade 10. My school's robotics club had one shared laptop and nobody could find anything, so I wrote a small script that organized our code by competition. It was terrible code, but three people used it, and that was the first time I felt that building something for others was fun. That's why I picked computer science. My first year was harder than I expected: I nearly failed my first programming course because I was trying to memorize instead of build. I switched how I studied, I started rebuilding every lab from scratch without looking, and got an A in the next course. In second year I joined the campus developer club and noticed new members took about two days to get our project running, so I wrote a setup script and a short guide, and that's the thing from university I'm proudest of, because it helped people I'd never met. Last summer I interned at a small logistics company, and the best week was the one where I sat with the dispatchers and found out what was actually slow for them. Looking back, the common thread is that I like building tools that make other people faster, and that's why I'm excited about Shopify: the whole product is tools for merchants. Happy to go deeper on any part."

- A clear thread (tools that help others) runs from the first chapter to "why Shopify."
- It includes an honest setback (nearly failing) with a concrete change in behavior.
- Each chapter has a decision and something built on your own initiative.

### Common mistakes
- **Reading your resume.** Dates and titles without decisions or reasons.
- **A 20-minute monologue.** It's a conversation; give 60-90 seconds per chapter, then let them ask.
- **Hiding setbacks.** A life story with no pivots sounds edited. Show one real setback and how you responded.
- **Only school and work.** A part-time job, a sport, or a side project often shows agency better than a course.
- **No "why."** Every decision needs a reason, because that is exactly what they ask.
- **Generic close.** "Shopify is a great company" says nothing. Name what you want to build.

### Follow-ups you will get
- **"Why did you choose that?"** The real reason, even if it was partly practical (cost, location).
- **"What would you have done differently?"** A specific change, with what you know now.
- **"What did you build that nobody asked you to?"** Your best high-agency moment, with a result.
- **"What was the hardest period, and how did you get through it?"** Honest, then the concrete actions you took.
- **"What do you do outside of school and work?"** Something real; it shows who you are.
- **"Where do you want to be in a few years?"** The kind of problems you want to work on, not a title.
- **"Why Shopify?"** Connect your thread to their product and to builders/merchants.

### Practice it
30 minutes:
1. (10 min) Draw your timeline: 5-7 chapters, each with a decision, something built, and a learning.
2. (5 min) Write one sentence for your thread and one sentence for "why this role now."
3. (15 min) Record the 2-minute version, then record a 3-minute expansion of your strongest chapter. Check: did every chapter include a "why"?

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: beh-04 -->
## Failure, Production Bug & Tough Feedback

### What the interviewer is scoring
Almost every company asks this, in one of these forms: "a time you made a mistake," "a bug you shipped," "a deadline you missed," "critical feedback you got." It maps to Amazon's Ownership and Earn Trust (which includes being vocally self-critical) and to Microsoft's growth mindset. What they score:

- **Ownership:** you say it was your mistake in the first 30 seconds, with no blame on others.
- **Response under pressure:** how fast and calmly you triaged and limited the damage.
- **Root cause thinking:** you found why it happened, not just what happened.
- **Systemic fix:** you added something that stops it from happening again (a test, CI check, alert, runbook).
- **Lasting change:** your habits are different now, with evidence.

A **weak answer** picks a fake failure ("I work too hard"), blames a teammate or the requirements, or ends at "and then I fixed it." A **strong answer** has a real consequence, owns it plainly, and ends with a guardrail plus a habit you still use.

### Learn it
#### Picking the story
- Pick a **real mistake with a real consequence** (users affected, a deadline slipped, a grade dropped, a teammate blocked).
- Avoid a mistake that shows a **character flaw** (dishonesty, not caring) or one that was catastrophic and not resolved.
- It should be **yours**, not a team failure you were near.

#### Structure for a mistake or bug (about 2.5 minutes)
1. **What happened, owned in one sentence** (15 s): "I shipped a change that broke X."
2. **Impact** (15 s): who was affected and how badly.
3. **Mitigation** (30 s): what you did first to stop the damage (rollback, hotfix, telling people).
4. **Root cause** (30 s): ask "why" until you reach something in the process, not just the code. "The function assumed UTC" is a cause; "there were no tests with time zones, and I didn't think to add one" is the root cause.
5. **Guardrail** (20 s): the check you added so it cannot happen silently again.
6. **Habit change** (20 s): what you do differently now, with an example of using it since.

#### Structure for tough feedback
1. **The feedback**, quoted as closely as you remember.
2. **Your honest first reaction** (a little defensiveness is human and makes it believable).
3. **What you did with it:** asked for examples, made a plan.
4. **Evidence it stuck:** what changed and how someone noticed.

#### Say "I"
"I didn't test it with time zones" is stronger than "the code wasn't tested." Ownership is shown by grammar.

### Worked example
> "Last summer during my internship I was on a three-person team maintaining an internal tool that emailed a weekly sales report to about 20 managers. I was asked to refactor the date-parsing code to remove a deprecated library. I tested it locally, it passed the existing tests, and it shipped on Thursday. On Monday a sales manager emailed that the report was missing all of Sunday's orders. That was my change. I told my mentor right away, rolled back to the previous version within about an hour, and re-sent the corrected report the same morning. Then I looked for the root cause. My new code treated every timestamp as UTC, but orders were stored in local time, so anything after 7 p.m. on Sunday landed in the next week. The existing tests only used noon timestamps, so they could never catch it, and I hadn't thought to add any. I fixed the conversion, added tests for times right at the day and week boundaries in two time zones, and added a check to the report job that compares its order count to the database and alerts if they differ. Since then, whenever I touch dates or money, I write the boundary test first. I did it again two months later on a billing feature and caught a similar bug before review."

- Ownership in the first lines ("That was my change") with no excuses.
- Root cause goes beyond the bug to the missing test, which is the process gap.
- The habit change has evidence: a later bug caught because of it.

### Common mistakes
- **A fake failure** ("I'm a perfectionist"). Interviewers hear it constantly and score it as evasive.
- **Blame-shifting** ("the requirements were unclear," "my teammate didn't review it"). Even if true, lead with your part.
- **Stopping at the fix.** The fix is the minimum; the guardrail and habit change are what get scored.
- **A failure with no stakes.** If nothing bad happened, there's nothing to learn from.
- **Spending 90 seconds on the disaster** and 15 seconds on what you did. Flip that ratio.
- **For feedback stories: "I took it on board."** Say exactly what you changed and how you know it worked.

### Follow-ups you will get
- **"How did you find out?"** Be honest, even if a user found it first; then say how you'd catch it earlier now.
- **"What was the root cause, really?"** Go one level deeper than code to the process gap.
- **"Why didn't your tests catch it?"** Name the missing case and what you added.
- **"How did you communicate it?"** Who you told, how fast, and what you said.
- **"What would you do if it happened again tomorrow?"** Your triage steps in order.
- **"Has the change stuck? Give an example."** A later situation where the new habit mattered.
- **"How did you feel about the feedback at first?"** Honest, brief, then what you did.

### Practice it
25 minutes:
1. (5 min) List 3 candidate mistakes. Pick the one with a real consequence and a guardrail you actually added.
2. (10 min) Write it in the six-step structure above, one or two bullets per step. Check that the first sentence contains "I" and the word "my".
3. (10 min) Say it out loud under 2:30, then answer "why didn't your tests catch it?" and "has it stuck?" without notes.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: beh-05 -->
## Technical Conflict & Influence Without Authority

### What the interviewer is scoring
"Tell me about a time you disagreed with a teammate (or senior engineer, or PM)." They are checking how you behave when you think someone else is wrong and you have no power to overrule them, which is the normal situation for an intern. Signals:

- **Respect and fairness:** you describe the other person's position accurately and kindly (steelmanning).
- **Evidence over ego:** you made your case with a prototype, benchmark, data or user impact, not seniority or volume.
- **Process:** you raised it at the right time, in the right place (1:1 or a doc, not in front of a client).
- **Resolution:** either a data-driven agreement, or a clean "disagree and commit," where you fully supported the decision you argued against.
- **Relationship:** you still work well with them afterward.

Amazon calls the last part "Have Backbone; Disagree and Commit." Meta and Google interviewers look for the same thing under conflict resolution and collaboration.

A **weak answer** makes the other person the villain, or "wins" by going over their head, or has no real disagreement at all. A **strong answer** has a reasonable opponent, a test that settled it, and a respectful ending, even if you lost.

### Learn it
#### Picking the story
- A **technical or product** disagreement, not a personality clash.
- The other side should have had **good reasons**. If they were just wrong, the story shows no judgment.
- Stories where **you were wrong**, or where you lost and committed, are often stronger than stories where you won.

#### Structure (about 2.5 minutes)
1. **Context** (20 s): the project and the decision at stake.
2. **Both positions** (30 s): their view and their constraints, said fairly, then yours.
3. **How you tested it** (45 s): the prototype, benchmark, data or user check you ran, and how you shared it (short doc, 1:1, team meeting).
4. **Resolution** (30 s): what was decided and why. If you lost: how you committed (you didn't keep relitigating, you made the chosen option succeed).
5. **Result and learning** (20 s): the outcome, and what you learned about disagreeing well.

#### Steelman sentence template
"Her concern was ___, which made sense because ___." Say this before your own position. It is the single strongest signal in this answer.

#### Influence without authority toolkit
- Ask questions before arguing ("what's the main risk you're worried about?").
- Make it cheap to test: a 2-hour spike beats a 2-day debate.
- Write it down: one page with options, pros, cons and a recommendation.
- Offer a compromise that keeps both people's non-negotiables.
- Agree on who decides and by when, then stop arguing once it's decided.

### Worked example
> "In my university's developer club, I was one of four students building the event check-in app for orientation week, which about 600 first-years would use. Two weeks before launch I disagreed with our project lead, a fourth-year student, about testing. I wanted to add automated tests to our CI before launch, because the check-in logic had already broken twice during development. His concern was that orientation week was a hard deadline and we still had two unfinished features, which was fair: a late app was worse than a buggy one. Instead of arguing in the group chat, I asked him for 15 minutes and brought a short list: the three flows that would hurt most if they broke (check-in, duplicate scan, offline mode), and an estimate of four hours to write smoke tests for just those. He agreed to the smoke tests but not full coverage before launch. I disagreed a bit, but I committed: I wrote the three smoke tests in one afternoon, didn't bring up full coverage again, and spent the rest of the time helping finish the features. During orientation the duplicate-scan test caught a regression the night before day two. After launch I wrote the remaining tests, and we kept them for the next year. What I learned is that a small, cheap proposal with a clear risk list moves people faster than arguing about principles."

- The other side's reasoning is described fairly ("which was fair").
- The disagreement was resolved by a cheap concrete proposal, not ego.
- It shows a clean disagree-and-commit and a measurable payoff.

### Common mistakes
- **Villainizing the other person.** It makes you look hard to work with.
- **No real conflict** ("we discussed and agreed"). There's nothing to score.
- **Winning by escalation** ("I went to the professor/manager"). Escalation is sometimes right, but only after trying directly, and say so.
- **Arguing from preference** ("I just think Postgres is better"). Use data, benchmarks or user impact.
- **Committing badly:** "we did it their way and it failed, so I was right." Even if true, focus on how you supported it.
- **Interpersonal drama** (someone not doing their share). That's a different question; pick a technical disagreement here.

### Follow-ups you will get
- **"What if they still hadn't agreed?"** You'd agree on a decision-maker and deadline, then commit.
- **"Was there a time you were wrong in a disagreement?"** Have one ready; show you updated quickly.
- **"How did you make sure the relationship was okay afterward?"** A concrete sign (worked together again, asked for their review).
- **"What data did you use?"** The specific measurement or prototype result.
- **"Why didn't you just escalate?"** Direct first, escalate only when stuck and with the other person aware.
- **"What would you do if a senior engineer dismissed your idea?"** Ask what you're missing, offer a cheap test, then commit.
- **"How do you disagree with your manager?"** Privately, with evidence and a proposal, then support the decision.

### Practice it
25 minutes:
1. (5 min) List 2-3 disagreements. Pick one where the other side had a good reason.
2. (5 min) Write the steelman sentence for the other person, then your position in one sentence.
3. (5 min) Write the test or evidence you used, and the resolution (agreement or disagree and commit).
4. (10 min) Tell it aloud under 2:30. Then answer "what if they still hadn't agreed?" and "were you ever wrong?"

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: beh-06 -->
## Project Deep-Dive & Architecture Pitch (2-Min + Q&A)

### What the interviewer is scoring
"Walk me through a project on your resume." This can be a few minutes of a behavioral round or a whole round (commonly reported at Shopify, Google, Stripe and others). They want to know if you really built it and understand it. Signals:

- **Communication:** a clear 2-minute summary that a busy engineer can follow.
- **Depth:** you can explain any box in your architecture and why it is there.
- **Ownership:** what you built vs what came from a tutorial, template or teammate.
- **Trade-offs:** every choice had alternatives, and you know them.
- **Honesty:** you say "I didn't handle that" instead of bluffing.
- **Growth:** you can say what you'd redesign and what breaks at 10x scale.

A **weak answer** lists technologies ("React, Node, MongoDB, Docker") and can't explain why any of them were chosen. A **strong answer** starts with the user problem, draws the data flow from memory, and defends each choice with a reason tied to the project's constraints.

### Learn it
#### Step 1: Pick the right project
Your strongest project is the one you can go deepest on and where you made the key decisions, not the one with the most buzzwords. Know every line of your part.

#### Step 2: The 2-minute pitch
| Part | Time | Content |
|---|---|---|
| Problem and user | 20 s | Who had what problem |
| What you built and your role | 20 s | The product, team size, your part |
| Architecture | 40 s | The main components and how one request flows |
| Hardest problem | 30 s | The bottleneck or bug and how you solved it |
| Result and next | 10 s | Users or numbers, and the v2 you'd build |

Stop at 2 minutes and say "happy to go deeper on any part." Let them choose.

#### Step 3: Draw it from memory
Practice drawing boxes and arrows in under 3 minutes: client, API/server, database, any cache, queue or background job, external services (auth, storage, email). Then trace one real request end to end. In a virtual interview you'll draw in a shared doc or whiteboard tool, so practice there too.

#### Step 4: Build a defense table
For every major choice (database, caching, auth, API style, hosting):

| Choice | Why | Alternative I considered | When I'd switch |
|---|---|---|---|
| Postgres | Relational data, needed transactions for reservations | MongoDB | If data became mostly unstructured documents |

"It was what the tutorial used" is an honest answer, but follow it with whether it was the right choice in hindsight.

#### Step 5: 10x scale and v2
Ask: what breaks first if users grow 10x? Usually the database (missing indexes, too many reads), large files served from the app server, or work done inside the request that should be a background job. Prepare 1-2 v2 improvements you'd make today and why.

### Worked example
The 2-minute pitch:

> "At my university, students sell used textbooks through a Facebook group, and listings get buried in a day. With one friend, I built a textbook exchange web app where you search by course code. About 300 students used it last term. I built the backend and the database; my friend built the React frontend. The architecture is simple: a React single-page app calls a Node and Express REST API, which reads and writes a Postgres database. Book photos go straight from the browser to cloud object storage using a signed upload URL, so large files never pass through our server. A nightly job emails sellers whose listings are older than 30 days. The hardest problem was a race condition. Two buyers clicked 'reserve' on the same book within a second, and both got a confirmation. The code read the status and then updated it in two steps. I changed it to a single conditional update, 'set reserved where status is available,' and checked how many rows changed: if zero, the second buyer gets a 'just taken' message. We've had no double reservations since. If I rebuilt it today, I'd add full-text search in Postgres instead of our LIKE queries, which are already slowing down at a few thousand listings. Happy to go deeper on any part."

- Starts with the user problem and states the split of work honestly.
- The hardest problem is a real engineering bug with a precise fix.
- It ends with a v2 grounded in an actual limitation.

### Common mistakes
- **Listing technologies instead of explaining the system.** "We used Docker and Redis" scores nothing without a reason.
- **Rambling past 2 minutes** before they've asked anything.
- **Claiming the whole project** when it was a team. You will be caught in the deep-dive.
- **Bluffing on scale.** If you don't know how it would scale, reason it out loud from your components.
- **Not knowing your own code.** If it's on your resume, you must be able to explain any part you wrote.
- **No v2.** "It's pretty much done" suggests you haven't reflected on it.

### Follow-ups you will get
- **"Why that database?"** The data shape and access pattern that made it fit.
- **"What happens if 10x more users show up?"** What breaks first and the fix (index, cache, CDN, background job).
- **"How does auth work?"** The login flow, where tokens or sessions live, and one risk.
- **"How did you test it?"** What was tested automatically, what manually, and a gap you'd close.
- **"What was the hardest bug?"** Symptom, root cause, fix.
- **"What did you not build that you wish you had?"** Honest gap and why you cut it.
- **"What would you change about the API design?"** One concrete change (pagination, naming, versioning).
- **"Which parts did you write?"** Specific files or features.

### Practice it
40 minutes:
1. (10 min) Write the 2-minute pitch using the table, then time yourself saying it.
2. (10 min) On a blank page or whiteboard tool, draw the architecture from memory and trace one request.
3. (10 min) Fill a defense table for your 4 biggest choices.
4. (10 min) Write what breaks first at 10x and your top 2 v2 changes, then answer "why that database?" out loud.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: beh-07 -->
## Ambiguity & Scoping an MVP Under Urgency

### What the interviewer is scoring
"Tell me about a time you were given an ambiguous problem or a tight deadline." This is listed under dealing with ambiguity at Google, moving fast at Meta, Bias for Action at Amazon, and execution at Uber and DoorDash. Signals:

- **Surfacing unknowns fast:** you asked the right questions of the right people early, instead of guessing or waiting.
- **Alignment:** you got the stakeholder to agree on what "done" meant, preferably in writing.
- **Prioritization:** you deliberately cut things, and you can say what and why.
- **Non-negotiables:** you held the line on what mattered most (correctness, data safety, the core user flow).
- **Iteration:** after shipping v1 you measured and improved it.

A **weak answer** either waited for perfect requirements ("I asked my manager to clarify and then did what they said") or built everything badly. A **strong answer** shows you turned a vague ask into a short, agreed scope, shipped it on time, and improved it based on real use.

### Learn it
#### The 5-step scoping method (use it in real life too)
1. **Find the real goal.** Ask "what decision or action will this help someone make?" and "what happens if we don't ship by the deadline?"
2. **List the unknowns** and who can answer each. Talk to 2-3 actual users or the requester within the first day or two.
3. **Write a one-paragraph definition of done** and send it to the requester: "By Friday, X will do A and B. It will not do C yet." Their reply is your alignment.
4. **Sort features into Must / Cut / Later.** Must is the smallest thing that achieves the goal. Name 1-2 things you refuse to compromise on and why.
5. **Ship, measure, iterate.** Watch real use for a few days, then pick the next improvement from what users actually did or asked for.

#### Structure for the answer (about 2.5 minutes)
- **Situation and the vague ask** (20 s): quote the original request if you can.
- **Unknowns and who you talked to** (30 s).
- **Scope decision** (45 s): Must / Cut / non-negotiable, with reasons.
- **Shipping** (20 s): when, and how you handled one surprise.
- **Iteration and result** (30 s): what changed after v1, plus a number.
- **Learning** (10 s).

#### Cut vs refuse
Good things to cut: polish, rare edge-case features, configurability, automation of a step done once a week. Good things to refuse to cut: correctness of numbers people will make decisions on, data loss protection, security basics, the one flow the user actually needs.

### Worked example
> "During my internship at a small software company, my manager asked me on a Monday for 'a dashboard for support tickets' before the quarterly review the next Tuesday, so I had about six working days. Nobody had defined what should be on it. On the first day, I talked to the two support leads who'd present it and asked what question the review needed to answer. It turned out they only cared about three numbers: tickets opened per week, median time to first response, and the top five ticket categories. I wrote that down in a short message to my manager and both leads: 'By Monday the dashboard will show these three numbers for the last 12 weeks. It won't have filters or real-time updates yet.' They agreed. I cut real-time refresh, custom date ranges and the charting library customizations, and used the company's existing internal login rather than building access control. The one thing I refused to compromise on was correctness, because these numbers were going in front of leadership, so I cross-checked my weekly totals against the ticketing system's own export for four weeks and found and fixed a double-count on reopened tickets. I shipped on Friday, a day early. After the review, the leads asked for a filter by product area, which I added the next week, and the dashboard replaced a spreadsheet they'd been updating by hand for about two hours a week. I learned that a written one-paragraph scope saves more time than anything I could code."

- The vague ask turns into three numbers within a day, by talking to users.
- Explicit cuts and one explicit non-negotiable, with a reason.
- Shipping, a caught bug, iteration from real feedback and a time-saved result.

### Common mistakes
- **Waiting for clarity.** "I asked my manager and they told me what to do" shows no ambiguity handling.
- **No explicit cuts.** If you shipped everything, the story isn't about scoping.
- **Cutting correctness or testing** to make the deadline, and presenting that as pragmatism.
- **No alignment step.** Deciding scope alone and surprising the stakeholder is a risk, not a strength.
- **Stopping at launch.** Interviewers want to hear what happened after v1.
- **A deadline that was only tight because you procrastinated.** That's a different story.

### Follow-ups you will get
- **"How did you decide what to cut?"** The goal you tied each feature to.
- **"What if the stakeholder disagreed with your scope?"** Show the trade-off (date vs features) and let them choose.
- **"What would you have done with two more weeks?"** The Later list, in priority order.
- **"Did anything you cut turn out to matter?"** Honest answer and how you handled it.
- **"How did you know v1 was good enough?"** It answered the original goal; the check you ran.
- **"How did you handle a surprise mid-way?"** One concrete surprise and the adjustment.
- **"How do you approach a problem when nobody can tell you the requirements?"** Talk to users, write a guess, get it corrected.

### Practice it
25 minutes:
1. (5 min) Pick a story with a vague ask or tight deadline. Write the original ask word for word.
2. (10 min) Write your Must / Cut / Later lists and your one non-negotiable with its reason. Write the one-paragraph "definition of done" you sent (or should have sent).
3. (10 min) Tell the story aloud under 2:30, then answer "how did you decide what to cut?" and "did anything you cut matter?"

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: beh-08 -->
## Mentorship, Uplifting Peers & Cross-Team Collaboration

### What the interviewer is scoring
"Tell me about a time you helped a teammate succeed," "improved your team's velocity," or "worked with another team." Google's Googleyness & Leadership interview and Microsoft's growth mindset values are commonly described as weighting this heavily, and Amazon covers it under Hire and Develop the Best and Earn Trust. Signals:

- **Empathy:** you noticed someone was stuck before they had to ask loudly.
- **Humility and psychological safety:** you made it easy for people to ask questions and admit not knowing.
- **Multiplier effect:** you made the whole team faster, not just yourself (docs, tooling, review habits).
- **Their success, not yours:** the hero of the story is the person you helped.
- **Quantified team impact:** faster onboarding, more PRs merged, fewer repeated questions.

A **weak answer** is "I helped a teammate debug their code once" with no follow-through, or a story where you rescued someone and took over their task. A **strong answer** shows you noticed a pattern, built something that helped several people, and can point to their growth.

### Learn it
#### Story types that work for students
- **Onboarding:** new club members, new interns, new lab members.
- **Shared tooling or docs:** a setup script, a README, a test helper, a template.
- **Teaching:** TA work, tutoring, running a workshop.
- **Review culture:** giving useful code reviews, or changing how the team reviews.
- **Cross-team:** working with design, another dev team, a non-technical client, a professor's research group.

#### Structure (about 2.5 minutes)
1. **The pattern you noticed** (20 s): who was struggling and how you saw it.
2. **Why it mattered** (15 s): cost to the person and the team.
3. **What you did** (60 s): first for the individual (pairing, listening), then the systemic fix (doc, script, process). Show how you made it safe for them to ask.
4. **Their outcome** (30 s): what *they* did afterward, plus a team number.
5. **Learning** (15 s): what you learned about helping people.

#### Teaching without taking over
Ask questions before giving answers ("what have you tried?"), let them drive the keyboard when pairing, and explain the why so they can solve the next one alone. Say this explicitly in your answer; it is what separates mentoring from doing the work for someone.

#### Cross-team version
Show you learned the other team's constraints and vocabulary, agreed on a shared interface or timeline in writing, and kept them updated without being asked.

### Worked example
> "In my second year I was a returning member of the campus developer club, which builds small apps for student groups. Each term about eight new members joined, and I noticed most of them were quiet in the first meetings. When I asked one of them, she said she'd spent two evenings trying to get the project running and felt embarrassed to ask, because everyone else seemed to know already. I realized that wasn't her problem, it was ours: our setup instructions were out of date. First, I sat with her for an hour, and let her type while I explained what each step did, so she'd understand the setup and not just follow it. Then I fixed the cause. I wrote a setup script that installed dependencies and seeded a local database, rewrote the README with a troubleshooting section built from the errors new members had actually hit, and started a 'no question is too small' thread in our chat where I answered quickly for the first few weeks. Setup went from about two days to under an hour. In the next term, six of the eight new members merged their first pull request within two weeks, compared to about two the term before. The member I'd first paired with ended up leading the next term's onboarding session. What I learned is that when someone is struggling quietly, the fix is often in the system, not the person."

- The hero is the new member; her outcome (leading onboarding later) is the strongest result.
- It goes from helping one person to a systemic fix that helped everyone.
- It shows psychological safety explicitly (the question thread, letting her type).

### Common mistakes
- **Being the hero.** "They couldn't do it, so I did it for them" scores poorly.
- **A one-off favor** with no lasting effect. Show a pattern and a fix.
- **No outcome for the other person.** Say what they did afterward.
- **Condescending tone** ("they were struggling with basic stuff"). Describe others respectfully.
- **No number.** Onboarding time, PRs merged, questions answered, people helped.
- **For cross-team stories: blaming the other team** for delays. Focus on how you aligned.

### Follow-ups you will get
- **"How did you notice they needed help?"** The specific signal you saw.
- **"How did you make them comfortable asking?"** Concrete actions (1:1, public thread, admitting your own gaps).
- **"What did they do differently afterward?"** Their independent result.
- **"How did you balance this with your own work?"** Time spent and how you protected your deliverables.
- **"What if they didn't want help?"** Offer, don't force; make resources available.
- **"How did you measure the team impact?"** Before/after numbers and where they came from.
- **"Tell me about working with a team that had different priorities."** Learn their constraints, agree in writing, communicate proactively.

### Practice it
25 minutes:
1. (5 min) List 3 times you helped someone or a group. Pick the one with a systemic fix and a visible outcome for them.
2. (10 min) Write the 5-part structure in bullets. Make sure the "outcome" bullet is about the other person, and add one team number.
3. (10 min) Tell it aloud under 2:30, then answer "how did you make them comfortable asking?" and "how did you balance it with your own work?"

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: beh-09 -->
## Reverse Interview Questions Bank

### What the interviewer is scoring
Most interviews end with "Do you have any questions for me?" It's usually the last 5 minutes and your last impression. It's rarely a formal rubric line, but interviewers do notice it, and some write it into their feedback. Signals:

- **Preparation:** your questions show you know what the company and team do.
- **Genuine interest:** you ask about the work, not only perks.
- **Role calibration:** your questions fit an intern or new grad (ramp-up, mentorship, first projects), not a VP.
- **Listening:** you follow up on something the interviewer said earlier.

A **weak answer** is "No, I think you covered everything," or "What's the culture like?", or a question answered on the careers page. A **strong answer** is one specific, well-chosen question, a short follow-up on their answer, and a thank-you, all within the time left.

### Learn it
#### Build a bank of 5-6 questions across these categories
| Category | Example question |
|---|---|
| Ramp-up and success | "What does a successful first month look like for an intern on your team?" |
| Team and roadmap | "What is your team working on this half that you're most excited about?" |
| Engineering practice | "How does code review work on your team? How long does a typical PR take to get merged?" |
| Architecture and trade-offs | "What's a technical trade-off your team made recently that you'd revisit?" |
| On-call and quality | "Do interns or new grads join on-call, and how are they supported in the first rotation?" |
| Interviewer's experience | "What's something you learned in your first year here that surprised you?" |

#### Tailor at least one question
Before each interview, check the interviewer's team or product if you know it (job posting, LinkedIn profile, engineering blog). Write one question about their specific domain: "Since your team works on payments, how do you test changes that touch money?"

#### Match the question to the interviewer
- **Engineer:** code review, testing, a recent technical challenge, what they'd change.
- **Manager:** how interns are mentored, how projects are chosen, what separates strong interns.
- **Interviewer from another team** (for example an Amazon Bar Raiser in a full-time loop): company-wide questions about learning, what they've seen make new engineers successful.

#### Rules
- Ask 1-2 questions in the time left, not all 6. Keep the rest for other interviewers.
- Don't ask about salary or benefits in a technical interview; ask the recruiter.
- Don't ask "how did I do?" It puts the interviewer in an awkward position.
- Don't ask what the careers page answers ("What does the company do?").
- Have a backup in case your main question was already answered.

### Worked example
The last 5 minutes:

> "Yes, thanks, I have a couple. Earlier you mentioned your team owns the checkout service and that you're moving some of it off a legacy system. For an intern joining in the middle of that, what does a successful first month look like, is it more fixing bugs in the old system or building on the new one?"
>
> *(Interviewer answers: interns usually start with a small feature on the new service and pair with a mentor for the first two weeks.)*
>
> "That's helpful. When you pair with someone new on a migration like that, how do you handle testing, since the old and new systems have to agree?"
>
> *(Interviewer answers about running both in parallel and comparing outputs.)*
>
> "That makes sense, comparing outputs is a nice way to make it safe. Thanks for explaining it. And thanks for your time today, I enjoyed the problem, especially the part about handling the empty input."

- The first question ties to something the interviewer said earlier, which shows listening.
- The second question is a natural follow-up on their answer, not a jump to the next scripted item.
- It's short, role-calibrated (what an intern does first), and ends with a specific thank-you.

### Common mistakes
- **"No questions."** It reads as low interest. Always have at least one.
- **Generic questions** ("What's the culture like?") without anything specific.
- **Questions answered on the careers page** or in the job posting.
- **Asking about salary, perks or return-offer rates** in the technical interview. Save those for the recruiter.
- **Using 15 minutes** when they have 5. Watch the clock and ask one or two.
- **Not listening to the answer**, then reading the next scripted question.
- **Asking "Did I pass?"**

### Follow-ups you will get
These are the questions interviewers often ask back in this part of the interview:
- **"Why do you want to work here?"** One specific reason tied to the team's work, plus one about how you want to grow.
- **"What kind of team are you looking for?"** Concrete: code review, mentorship, shipping to real users.
- **"What do you know about our team?"** What you found from the posting or blog; it's fine to say you'd like to learn more.
- **"Do you have any other questions?"** Ask your backup if time allows, otherwise thank them.
- **"What are you hoping to learn in this internship?"** One or two specific skills or kinds of systems.
- **"Any questions about the process?"** Fine to ask about next steps and timeline here.

### Practice it
20 minutes:
1. (10 min) Write one question per category from the table in your own words (6 total). Mark the 2 you like most.
2. (5 min) For your next real interview (or a target company), write one tailored question about that team's domain.
3. (5 min) Say your top question aloud, imagine an answer, and practice one natural follow-up and a specific thank-you.

Then run a Mock in the Agent (Rounds mode) on this item.
