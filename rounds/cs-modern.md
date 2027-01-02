# CS Fundamentals, Debugging & AI-Assisted Rounds: Learn pages

<!-- item: cs-01 -->
## AI-Assisted Coding Round Protocol & Drill

### What the interviewer is scoring

In an AI-allowed round the AI is your junior pair, and you are graded as the senior engineer driving it. The interviewer is not checking whether the AI can write code (it can). They are checking whether you can be trusted to merge what it writes. They listen for:

- **Context before prompts.** Did you read the spec and the existing code (data shapes, helpers, test style, conventions) before asking for anything?
- **Plan before code.** Did you get a plan, push back on it, and name the edge cases yourself?
- **Small, verified steps.** One change, run the tests, then the next change. Not one giant generated diff.
- **Critical reading.** Can you explain every line you keep? Do you spot the AI's bug and say it out loud?
- **Ownership.** When the AI is wrong, you fix it or re-prompt with a sharper spec. You never say "the AI did that".

Formats are still changing. Meta says many of its interviews now include a built-in AI assistant (it does not say which intern rounds), and candidates report a multi-part problem in a small codebase. Shopify describes three modes (no AI, AI optional, AI mandatory) and says it is still working this out. Ask at the start which tools are allowed. Blindly accepting diffs, or failing to explain generated code, is treated as a fail.

**Two kinds of assistant.** Some only explain: you find the cause and write the fix. Ask those which cases are not tested, write these tests, and let the failures show you the bug. Others write code: give them small steps and check every line. Practise both with the five exercises in [AI-round practice](../practicals/ai-rounds/README.md): two small apps with bugs, two problems in four parts, and one vague request.

### Learn it

#### The loop: Read, Plan, Generate small, Verify, Narrate

| Step | What you do | Time in a 60-min round |
|---|---|---|
| 1. Read | Full spec, every file you will touch, the tests, how data is represented | 8-10 min |
| 2. Plan | Ask the AI for a plan and a list of edge cases; critique it; agree it with the interviewer | 5 min |
| 3. Generate small | One function or one test at a time, with a precise prompt | repeated |
| 4. Verify | Read every line, run tests, add a test for each edge case you named | after every step |
| 5. Narrate | Say what you accepted, what you changed and why | continuously |

#### Reading first: what to extract

Before any prompt, write down (in a comment or the chat): the entry points, the data model (units, types, nullability: is money in cents? are timestamps seconds or ms?), existing helpers you should reuse, how errors are reported (throw vs return null), and how tests are run. The most common AI bug in these rounds is code that is correct in general but wrong for *this* codebase, because the model guessed at conventions you could have told it.

#### Writing a good prompt

A good prompt is a mini spec: the goal in one sentence, the relevant code, constraints ("reuse `parseOrder`", "do not change public signatures", "no new dependencies"), edge cases with expected behavior, and the output shape ("plan as numbered steps, no code yet").

Bad: "Write the discount feature." Good: "In `cart.js`, add `applyDiscount(cart, code)`. Prices are integer cents. Codes come from `DISCOUNTS` in `config.js`. Unknown code throws `InvalidCodeError`. Percent discounts round down to the cent. Do not mutate `cart`. Give me a plan first, no code."

#### What to check in every generated diff

- **Convention drift:** wrong units, wrong error style, reinvented helpers.
- **Hallucinated APIs:** methods that do not exist in this language version or library.
- **Edge cases:** empty input, single element, duplicates, ties, null, very large n.
- **Hidden cost:** a `.includes()` or `.find()` inside a loop (O(n^2)), sorting inside a loop.
- **Mutation and aliasing:** does it modify the input or a shared object?
- **Silent scope creep:** changes to files or functions you did not ask about.
- **Tests that test nothing:** generated tests that assert what the code does rather than what the spec says.

**Checkpoints:** treat every green test run as a save point. If a generated change breaks three tests, revert and re-prompt with a smaller ask instead of patching on top. "This diff is too big to review well, I'll ask for just the parsing part" is a strong signal.

### Worked example

**Task (60 min, AI allowed):** A small repo has `orders.js` with orders like `{ id, customer, amountCents, status }` and a test file. Add `topCustomers(orders, k)`: return the `k` customers with the highest total spend on orders with `status === "paid"`, ties broken by customer name ascending.

**Step 1, Read (narrate):** "Amounts are integer cents. There is an `isPaid(order)` helper in `orders.js`, so I should reuse it. Tests use plain `assert.deepStrictEqual`. Errors elsewhere are thrown as `RangeError` for bad arguments."

**Step 2, Plan:** You prompt: "Plan only, no code: implement `topCustomers(orders, k)` per this spec (pasted). Use `isPaid`. List the edge cases you would test." The AI's plan: sum per customer in a Map, sort by total descending, slice k. Its edge cases: empty orders, k larger than customers. You add out loud: "It missed ties, non-paid orders, and k <= 0. I'll make k <= 0 throw `RangeError` to match the codebase. Sort is O(c log c) for c customers, which is fine; a heap would be O(c log k) if c were huge, I'll mention it but not build it."

**Step 3, Generate small:** You ask for the function only. It returns:

```js
function topCustomers(orders, k) {
  const totals = {};
  for (const o of orders) {
    totals[o.customer] = (totals[o.customer] || 0) + o.amountCents;
  }
  return Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([name]) => name);
}
```

**Step 4, Verify (narrate each catch):**
- "It doesn't filter with `isPaid`, so refunded orders count. That's a spec bug."
- "No tie-break. `sort` is stable in modern JS, so ties keep insertion order, which is not name order. I need `|| (a[0] < b[0] ? -1 : 1)`."
- "No validation of k."
- "The plan said a Map, but it used a plain object: a customer named `__proto__` would break it. Switching to a `Map`."

You fix these yourself (faster than re-prompting for four small things), then write tests for: ties, a refunded order, k = 0 throws, k larger than the customer count, empty input. Run them. All pass.

**Step 5, Wrap up:** "Final complexity O(n + c log c). I accepted the aggregation approach, rejected the missing filter and tie-break, and added five tests from the spec, not from the code."

### Common mistakes

- Prompting in the first minute, before reading the code, so the AI invents conventions.
- Accepting a 100-line diff in one go and then being unable to explain line 40 when asked.
- Letting the AI write the tests and the code from the same misunderstanding, so both agree and both are wrong.
- Re-prompting endlessly instead of fixing a two-character bug by hand.
- Blaming the tool ("it gave me this") instead of owning the result.
- Using AI tools in a round or OA that forbids them. Always confirm the rules first.

### Follow-ups you will get

- "Why did you reject that suggestion?" Name the concrete spec or convention it violated.
- "Explain this line." Explain it as if you wrote it, including complexity.
- "How do you know it's correct?" Tests derived from the spec, plus edge cases you chose, plus a hand trace.
- "What would you do if the AI kept getting it wrong?" Shrink the task, add the missing context, or write it yourself.
- "When would you not use the AI here?" Security-sensitive logic, subtle concurrency, or code faster to type than to review.
- "What's the complexity, and can you do better?" Be ready with the heap or streaming alternative.

### Practice it

30 minutes. Take a medium you have already solved (so you know the right answer) and give an assistant a deliberately vague prompt for it inside a tiny file with one existing helper and a units convention (for example, money in cents). Then: (1) read the output and write down every bug or convention violation before running anything; (2) write 5 spec-based tests; (3) run them and compare with your list; (4) redo it with a precise prompt and note how many issues disappear. Narrate the whole session out loud or record it. Then run a Mock in the Agent (Rounds mode) on this item.

For a full session of 45-60 minutes, take one exercise from [AI-round practice](../practicals/ai-rounds/README.md) and score yourself with its five rows.

<!-- item: cs-02 -->
## Debugging & Code Review Round Drill

### What the interviewer is scoring

You get an unfamiliar mini-repo with failing tests, a bug report, or a buggy PR. The interviewer scores your **process**, not luck:

- Do you reproduce the failure before changing anything?
- Do you form a hypothesis and test it, narrowing the search space by half each time, rather than editing lines at random?
- Do you find the **root cause** and explain *why* it produced this exact symptom?
- Do you add a regression test and look for the same bug elsewhere?
- In a PR review: do you prioritise (correctness and security first, style last) and phrase comments as actionable suggestions?

Commonly reported formats: Amazon's 2026 intern OA includes an AI-assisted bug fix in a small repo; Stripe has a bug-squash round on a real-looking codebase; Shopify and Google include debugging or code-reading in some loops.

### Learn it

#### The four-step method

1. **Reproduce.** Run the failing test, or write a minimal one from the bug report. Shrink the input until removing anything makes the bug disappear. A 3-element repro is worth far more than a 300-line log.
2. **Localise by bisection.** The bug lives somewhere between "input is correct" and "output is wrong". Check the state at the midpoint (a log line, a debugger breakpoint, an assertion). If it is already wrong there, the bug is in the first half; otherwise the second half. Repeat. Tools that bisect for you:
   - The **stack trace**: read it bottom-up to your own code, the top frame in your code is the first suspect.
   - **Assertions** on invariants ("this array must be sorted here").
   - **`git bisect`** when "it worked last week": binary search over commits, O(log n) builds to find the breaking commit.
3. **Fix the root cause.** Ask "why" until you hit the actual wrong assumption. If a value is `undefined` three calls deep, adding `?? 0` at the crash site is a symptom fix; finding why it was never set is the root fix.
4. **Regression test, then sweep.** Add the minimal repro as a permanent test. Search the codebase for the same pattern (`grep` for `.sort()`, for the same helper, for copy-pasted code).

#### Classic JavaScript bug families

| Family | Example |
|---|---|
| Default sort is lexicographic | `[10, 9, 2].sort()` gives `[10, 2, 9]` |
| Off-by-one | `<` vs `<=`, `length` vs `length - 1`, inclusive vs exclusive ranges |
| Mutation and aliasing | Modifying an input array or a shared default object |
| Type coercion | `"5" + 3 === "53"`, `==` vs `===`, `parseInt("08abc")` |
| Async ordering | Missing `await`, `forEach` with an async callback not awaited |
| Floating point | `0.1 + 0.2 !== 0.3`; use integer cents for money |
| Closures in loops | `var` in a loop with callbacks (all see the final value) |
| Falsy checks | `if (!count)` treats a valid 0 as missing |

#### PR review checklist (in priority order)

1. **Correctness:** does it do what the description says? Edge cases: null, empty, one element, duplicates, max size, negative numbers, unicode.
2. **Off-by-one and boundaries:** loop bounds, slicing, pagination, inclusive end dates.
3. **Hidden O(n^2):** `includes`, `indexOf`, `find` or `filter` inside a loop; string concatenation in a loop in some languages; N+1 database queries.
4. **Concurrency:** check-then-act races, shared mutable state, missing locks or transactions, non-idempotent retries.
5. **Security:** string-built SQL, unescaped HTML, secrets in code or logs, missing authorization checks.
6. **Error handling:** swallowed exceptions, missing timeouts, unclear error messages.
7. **Tests:** do they cover the change and its edge cases?
8. **Readability:** naming, duplication. Mark these as non-blocking ("nit:").

### Worked example

**Bug report:** "The calendar merges overlapping meetings incorrectly once times go past 9." Here is the code:

```js
function mergeIntervals(intervals) {
  intervals.sort();
  const out = [intervals[0]];
  for (let i = 1; i < intervals.length; i++) {
    const last = out[out.length - 1];
    if (intervals[i][0] < last[1]) {
      last[1] = Math.max(last[1], intervals[i][1]);
    } else {
      out.push(intervals[i]);
    }
  }
  return out;
}
```

**1. Reproduce (say it):** "Let me write the smallest failing case." `mergeIntervals([[10, 11], [9, 12]])` should give `[[9, 12]]`. It returns `[[10, 12]]`. Two elements, reproduced.

**2. Bisect:** "The function has two phases: sort, then sweep. I'll log right after the sort." The log shows `[[10, 11], [9, 12]]`, so the state is already wrong at the midpoint. The bug is in the sort.

**3. Root cause:** "`Array.prototype.sort` with no comparator converts elements to strings. `[10,11]` becomes `"10,11"` and `[9,12]` becomes `"9,12"`, and `"1"` sorts before `"9"`. That's why it only appears once numbers reach two digits." Fix: `intervals.sort((a, b) => a[0] - b[0])`.

**4. Regression test and sweep:** Add the two-element test. Then, reading the rest of the function with fresh eyes:
- `intervals[i][0] < last[1]`: touching intervals `[1, 3]` and `[3, 5]` are not merged. Ask: "Does the spec treat touching meetings as overlapping?" If yes, use `<=`.
- Empty input returns `[undefined]`. Add a guard: `if (intervals.length === 0) return [];`.
- `last[1] = ...` mutates the caller's interval arrays, and the sort mutates the caller's array. Copy first: `const sorted = intervals.map(([s, e]) => [s, e]).sort(...)`.
- Search the repo for other bare `.sort()` calls on numbers.

Close with: "Root cause was the default string sort. I fixed it, added a regression test, and found three related issues; I'd flag the mutation one as most likely to cause a second bug report."

### Common mistakes

- Editing code before reproducing, so you cannot tell whether your change fixed anything.
- Reading the whole repo top to bottom instead of following the failing path.
- Adding `console.log` everywhere at once instead of one log at the midpoint.
- Patching the symptom (`if (!x) return 0`) without explaining why `x` was missing.
- Fixing the bug but not adding a test, so the interviewer cannot see it stays fixed.
- In PR reviews: leading with style nits and missing the race condition or injection.
- Going quiet. Narrate each hypothesis and what result would confirm or reject it.

### Follow-ups you will get

- "Why did this only fail for some inputs?" Explain the exact mechanism (here, string comparison of digits).
- "How would you find this if there were no failing test?" Write one from the report; or bisect commits with `git bisect`.
- "The bug only happens in production." Logs with request IDs, compare environments, feature flags, data differences, reproduce with prod-like data.
- "It fails intermittently." Suspect races, time, randomness, ordering of async work, shared state between tests.
- "How do you prevent this class of bug?" Lint rules (for example, require a comparator), types, property-based tests, code review checklist.
- "Review this PR: what would you block on?" Correctness, security and data-loss issues block; style is a nit.
- "What's your fix's blast radius?" Who else calls this function and depends on the old behavior.

### Practice it

30 minutes. Take three of your own past LeetCode solutions in JavaScript. For each, inject one bug from the table above (or ask a friend or an assistant to inject one without telling you which). Then, with a 10-minute timer each: write a minimal failing test, bisect with at most two log lines, name the root cause in one sentence, fix it, and keep the test. Afterwards review one of the buggy versions as if it were a PR and write three comments in priority order. Then run a Mock in the Agent (Rounds mode) on this item.

For bugs in a real small app, do "Lost and found" or "Plant reminders" from [AI-round practice](../practicals/ai-rounds/README.md). Each has a README with the rules, tickets from users, and tests.

<!-- item: cs-03 -->
## OS & Concurrency Fundamentals

### What the interviewer is scoring

These come as rapid-fire questions in phone screens or as follow-ups to a coding or design answer ("what if two requests hit this at once?"). They want:

- **Mechanisms, not definitions.** "A thread shares its process's heap but has its own stack and registers" beats "a thread is a lightweight process".
- **Cause and effect.** Why is a context switch expensive? Why does `count++` race?
- **Trade-offs.** When to use processes vs threads, a mutex vs a semaphore.
- **Real-system links.** Chrome uses a process per site for isolation; Node uses one event-loop thread plus a thread pool; Java's `synchronized` is a monitor.

### Learn it

#### Process vs thread

| | Process | Thread |
|---|---|---|
| Address space | Its own (isolated) | Shared with other threads in the process |
| Owns | Page table, heap, open files, at least one thread | Stack, registers, program counter, thread-local storage |
| Crash impact | Contained to the process | Can take down the whole process |
| Communication | IPC: pipes, sockets, shared memory | Shared memory directly (needs synchronization) |
| Creation and switch cost | Higher | Lower |

A **context switch** saves one thread's registers and loads another's. Switching between threads of the same process keeps the address space. Switching between processes also changes the page table, which can invalidate TLB entries, and the new process starts with cold caches. Direct costs are on the order of microseconds; the cache and TLB pollution afterwards is often the bigger cost.

**Stack vs heap:** each thread's stack holds its call frames and local variables (fixed size, often around 1-8 MB by default, freed automatically on return). The heap holds dynamically allocated objects, shared by all threads, managed by `malloc/free` or a garbage collector.

#### Race conditions and critical sections

`count++` is three steps: load, add, store. Two threads can both load 5, both store 6, and one increment is lost. A **race condition** is when correctness depends on timing. A **critical section** is code that touches shared state and must run by one thread at a time. Fixes: a lock around it, or an atomic instruction (compare-and-swap, `AtomicInteger.incrementAndGet`).

JavaScript note: Node runs your JS on one thread, so `count++` alone is safe, but **async races** still happen: `const bal = await getBalance(); await setBalance(bal - 10);` interleaves with another request at the `await`.

#### Mutex vs semaphore vs monitor

- **Mutex:** a lock with an owner. Only the thread that locked it may unlock it. Use it for mutual exclusion.
- **Semaphore:** a counter with `wait` (decrement, block at 0) and `signal` (increment). No owner, so any thread can signal. A counting semaphore limits concurrency (for example, at most 10 DB connections); a binary semaphore can be used for signalling between threads.
- **Monitor:** a mutex plus condition variables, bundled with the data they protect. Java's `synchronized` methods with `wait/notify` are the classic example. Always wait in a `while (!condition)` loop, because of spurious wakeups and because another thread may have consumed the state first.

#### Deadlock: the four Coffman conditions

All four must hold at once:

1. **Mutual exclusion:** a resource is held by one thread at a time.
2. **Hold and wait:** a thread holds one resource while waiting for another.
3. **No preemption:** resources cannot be forcibly taken away.
4. **Circular wait:** T1 waits on T2, which waits on T1 (or a longer cycle).

Break any one to prevent deadlock. **Lock ordering** (always acquire locks in a global order, such as by id) breaks circular wait. **tryLock with a timeout**, releasing what you hold on failure, breaks hold and wait. Acquiring all locks at once also breaks hold and wait. Related: **livelock** (threads keep reacting to each other and make no progress) and **starvation** (one thread never gets the lock).

#### Virtual memory and paging

Each process sees its own virtual address space. The OS maps virtual **pages** (commonly 4 KB) to physical frames via a **page table**; the **TLB** caches recent translations. Touching a page that is not mapped triggers a **page fault**: minor if the page is already in memory (just needs mapping), major if it must be read from disk. When the working set exceeds RAM, the system **thrashes**, spending its time paging. Benefits: isolation, memory larger than RAM, sharing (shared libraries, copy-on-write after `fork`).

#### CPU caches: numbers worth remembering

| Access | Rough latency |
|---|---|
| L1 cache | ~1 ns |
| L2 cache | ~4 ns |
| L3 cache | ~10-40 ns |
| Main memory | ~100 ns |
| NVMe SSD random read | ~10-100 microseconds |
| Same-region network round trip | ~0.5 ms |

Caches move data in **64-byte lines**, so sequential array access is fast and pointer chasing (linked lists) is slow. **False sharing:** two threads writing different variables on the same cache line slow each other down.

#### Garbage collection basics

- **Reference counting** (CPython, Swift ARC): free when the count hits 0; cannot collect cycles alone (CPython adds a cycle detector).
- **Tracing, mark-and-sweep:** mark everything reachable from roots (stacks, globals), sweep the rest. Handles cycles.
- **Generational:** most objects die young, so collect the young generation often and cheaply (JVM, V8).
- Cost: pauses (stop-the-world), CPU overhead, and memory headroom. Leaks still happen when references are kept (a growing cache or an unremoved listener).

### Worked example

**Question:** "Write `transfer(from, to, amount)` for a multithreaded bank. Is there any problem with locking `from` then `to`?"

**Strong spoken answer:** "Locking just the balance update isn't enough: I need both accounts locked so the debit and credit are atomic and nobody sees money missing. The naive version locks `from` then `to`. If thread A runs `transfer(X, Y)` while thread B runs `transfer(Y, X)`, A holds X and waits for Y, B holds Y and waits for X. All four Coffman conditions hold, so that's a deadlock. I'll break circular wait with lock ordering: always lock the account with the smaller id first.

```
first, second = (from.id < to.id) ? (from, to) : (to, from)
lock(first); lock(second)
  if from.balance < amount: throw InsufficientFunds
  from.balance -= amount; to.balance += amount
unlock(second); unlock(first)
```

The balance check is inside the lock, otherwise it's a check-then-act race. I'd also handle `from == to`, since locking a non-reentrant mutex twice would self-deadlock. In a real system the accounts are rows in a database, so I'd use a transaction with `SELECT ... FOR UPDATE` in a consistent id order, which is the same idea."

### Common mistakes

- Saying a semaphore is "just a mutex with a count" without mentioning ownership.
- Listing three Coffman conditions, or not knowing which prevention breaks which condition.
- Checking the condition outside the lock (check-then-act) and calling it thread-safe.
- Using `if` instead of `while` around a condition-variable wait.
- Thinking single-threaded JavaScript cannot have races.
- Saying "threads are faster" without saying why (shared address space, cheaper switch) and what you give up (isolation).

### Follow-ups you will get

- "How does a thread differ from a coroutine or async task?" Threads are preemptively scheduled by the OS; coroutines yield cooperatively in user space, much cheaper.
- "What's a spinlock and when would you use one?" Busy-waits; only for very short critical sections on multi-core systems.
- "How would you detect a deadlock in production?" Thread dumps showing a cycle of waits; lock timeouts; wait-for graphs in databases.
- "What does `volatile` or an atomic give you?" Visibility and ordering (and atomic read-modify-write for atomics), not mutual exclusion for compound actions.
- "What happens on `fork()`?" Child gets a copy of the address space via copy-on-write pages.
- "Producer-consumer with a bounded buffer?" Mutex plus two condition variables (not full, not empty), or two semaphores.

### Practice it

35 minutes. (1) From memory, draw the process vs thread table and the latency table, then check them against this page. (2) Write a bounded blocking queue in Java or Python (capacity, `put` blocks when full, `take` blocks when empty) using a lock and two condition variables, with `while` loops. (3) Write the deadlocking `transfer`, run it with two threads in opposite directions until it hangs, then fix it with lock ordering. (4) Explain out loud, in under 90 seconds, why `count++` loses updates. Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: cs-04 -->
## Networking & Web Protocols

### What the interviewer is scoring

The classic prompt is "What happens when you type a URL and press Enter?" It is open-ended on purpose. The interviewer scores:

- **Correct order** of the layers: DNS, TCP (or QUIC), TLS, HTTP, server, rendering.
- **Depth on demand:** you give a clean 2-minute overview, then can go deep on whichever layer they pick.
- **Round trips and latency:** you know where the time goes and how newer protocols cut it.
- **Trade-offs** between protocols (TCP vs UDP, HTTP/2 vs HTTP/3, WebSockets vs SSE, REST vs gRPC) tied to real use cases.

### Learn it

#### DNS resolution

The name `www.example.com` must become an IP address. The lookup checks caches first and only walks the hierarchy on a miss:

```
Browser cache -> OS cache (and hosts file) -> Recursive resolver (ISP, 8.8.8.8, 1.1.1.1)
   resolver asks: Root server -> ".com" TLD server -> example.com's authoritative server
```

The root says "ask the .com servers", the TLD says "ask example.com's name servers", and the authoritative server returns the A (IPv4) or AAAA (IPv6) record. Every answer carries a **TTL**, so caches can reuse it. DNS normally runs over **UDP port 53** (falls back to TCP for large responses); DNS over HTTPS or TLS encrypts it. CDNs and load balancers often use DNS to point users at a nearby server.

#### TCP vs UDP

**TCP** gives a reliable, ordered byte stream:
- **3-way handshake:** client SYN, server SYN-ACK, client ACK. Costs 1 round trip before data.
- **Reliability:** sequence numbers, acknowledgements, retransmission on loss.
- **Flow control:** the receiver advertises a window so the sender doesn't overflow it.
- **Congestion control:** the sender keeps a congestion window. **Slow start** grows it exponentially, then **AIMD** (additive increase, multiplicative decrease) grows it linearly and halves it on loss. Newer algorithms like BBR estimate bandwidth instead.
- **Head-of-line blocking:** one lost packet stalls all bytes behind it.

**UDP** sends independent datagrams: no handshake, no ordering, no retransmission, tiny header. Use it when late data is useless or the app handles reliability itself: DNS, video calls, games, and QUIC.

#### TLS (HTTPS)

TLS gives encryption, integrity, and server authentication. In **TLS 1.3** the client sends supported ciphers and a key share; the server replies with its key share, its **certificate** and a signature, and both derive session keys (ephemeral Diffie-Hellman, so forward secrecy). That's **1 round trip** (TLS 1.2 needed 2). The browser validates the certificate chain up to a trusted root CA and checks the hostname. Resumption can use **0-RTT**, but 0-RTT data can be replayed, so it should only carry idempotent requests.

#### HTTP versions

| | HTTP/1.1 | HTTP/2 | HTTP/3 |
|---|---|---|---|
| Transport | TCP | TCP | QUIC over UDP |
| Format | Text | Binary frames | Binary frames |
| Concurrency | One in-flight request per connection (pipelining is rarely used); browsers open ~6 per host | Many streams multiplexed on one connection | Many independent streams |
| Header compression | None | HPACK | QPACK |
| Head-of-line blocking | At HTTP level | Fixed at HTTP level, still at TCP level | Removed (loss on one stream doesn't stall others) |
| Setup cost (new connection) | TCP + TLS | TCP + TLS | Combined QUIC+TLS, 1 RTT (0-RTT on resumption) |

QUIC also supports **connection migration** (a connection ID survives a switch from Wi-Fi to cellular).

#### API styles

- **REST:** resources and HTTP verbs, cacheable, simple, can over-fetch or under-fetch.
- **GraphQL:** one endpoint, the client asks for exactly the fields it needs; great for varied front-ends; harder to cache and to protect from expensive queries.
- **gRPC:** Protocol Buffers over HTTP/2, typed contracts, streaming, fast; ideal service-to-service; needs a proxy for browsers.

#### Real-time options

| | Direction | How | Use |
|---|---|---|---|
| Long polling | Server to client (simulated) | Client sends request, server holds it until data or timeout, client re-requests | Fallback, simple infra |
| SSE | Server to client | One long HTTP response, `text/event-stream`, built-in reconnect with `Last-Event-ID` | Notifications, live feeds, streaming AI tokens |
| WebSockets | Both ways | HTTP `Upgrade`, `101 Switching Protocols`, then full-duplex frames | Chat, multiplayer, collaborative editing |

### Worked example

**Question:** "What happens when you type `https://shop.example.com/cart` and press Enter?"

**Strong spoken answer (2 minutes, then offer depth):** "The browser parses the URL: scheme HTTPS, host, path `/cart`, default port 443. It needs an IP, so DNS: it checks its own cache, then the OS cache, then asks a recursive resolver. On a full miss the resolver asks a root server, which points to the `.com` TLD servers, which point to `example.com`'s authoritative servers, which return the address with a TTL. Every layer caches it.

Next, a TCP connection: SYN, SYN-ACK, ACK, one round trip. Then the TLS 1.3 handshake, one more round trip: key exchange, the server's certificate, which the browser verifies against trusted CAs and the hostname. If the server supports HTTP/3, the browser can use QUIC instead and combine transport and TLS setup into one round trip.

Then it sends `GET /cart` with headers and cookies. It likely hits a CDN or load balancer first, which terminates TLS and forwards to an app server; the app checks the session, reads the cart from a cache or database, and returns HTML with a status code and caching headers. The browser parses HTML, builds the DOM, fetches CSS, JS and images (multiplexed over the same HTTP/2 or HTTP/3 connection), builds the CSSOM, runs JS, lays out and paints. Where would you like me to go deeper: DNS, TLS, or the server side?"

### Common mistakes

- Skipping DNS caching layers and jumping straight to root servers.
- Saying TLS "encrypts with the certificate". The certificate authenticates the server; session keys come from the key exchange.
- Claiming HTTP/2 removed head-of-line blocking entirely. It is still there at the TCP level.
- Saying UDP is "faster" without explaining why (no handshake, no retransmission waits) and what you lose.
- Picking WebSockets for one-way updates where SSE is simpler.
- Not counting round trips, which is the whole point of the HTTP/3 story.

### Follow-ups you will get

- "How does a CDN make this faster?" Nearby edge servers cut RTT, cache static content, terminate TLS close to the user.
- "What if the DNS record changes?" Old answers live until TTL expires; lower TTL before a migration.
- "Why is QUIC built on UDP and not a new protocol?" Middleboxes and OS kernels only reliably pass TCP and UDP; UDP lets QUIC ship in user space.
- "How does TCP know the network is congested?" Packet loss (or rising delay in some algorithms); window shrinks.
- "How would you stream an LLM response to a browser?" SSE is a natural fit: one-way, HTTP-friendly, auto-reconnect.
- "When pick gRPC over REST?" Internal services, typed contracts, streaming, performance; REST for public APIs and browsers.
- "What's in a cookie and how is it sent?" Set by `Set-Cookie`, sent automatically to matching domains; flags HttpOnly, Secure, SameSite.

### Practice it

30 minutes. (1) Run `nslookup` or `dig` on a site and find the TTL. (2) Open browser DevTools, Network tab, enable the Protocol column, load a big site and find requests using `h2` and `h3`; look at the Timing tab for DNS, connection and TLS phases. (3) Record yourself answering the URL question in 2 minutes, then deep-dive for 2 more minutes on one layer of your choice. (4) Fill in the HTTP versions table and the real-time table from memory. Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: cs-05 -->
## Databases: Indexes, ACID & Isolation Levels

### What the interviewer is scoring

Database questions show up as direct fundamentals questions and as follow-ups in design rounds ("how do you stop two users booking the same seat?"). The interviewer scores:

- Whether you know **how an index finds rows** and can design one for a given query.
- Whether you can name the **anomaly** a scenario causes and the **isolation level or locking strategy** that prevents it.
- Whether you know the **trade-offs** (B+ tree vs LSM, pessimistic vs optimistic) and which real systems use what.

### Learn it

#### B+ tree vs LSM tree

A **B+ tree** is a balanced tree with very high fanout (hundreds of keys per page). Internal nodes hold only keys for routing; leaves hold the keys (and rows or row pointers) and are linked for range scans. With fanout ~500, a tree 3-4 levels deep covers hundreds of millions of rows, so a lookup is a handful of page reads (and the top levels are usually cached). Updates happen in place. Used by PostgreSQL, MySQL InnoDB, SQL Server.

An **LSM tree** (log-structured merge) optimises writes:

```
write -> WAL (append) + memtable (sorted, in memory)
memtable full -> flush to immutable sorted file (SSTable) on disk
background compaction merges SSTables, drops overwritten and deleted keys
read -> memtable, then SSTables newest to oldest (bloom filters skip files that can't contain the key)
```

Writes are sequential and fast; reads may check several files (read amplification); compaction costs I/O. Used by RocksDB, LevelDB, Cassandra, ScyllaDB.

| | B+ tree | LSM tree |
|---|---|---|
| Best at | Reads, range scans | High write throughput |
| Write pattern | Random in-place page writes | Sequential appends |
| Cost | Write amplification on page splits | Read amplification, compaction |

#### Composite indexes and the leftmost-prefix rule

An index on `(a, b, c)` is sorted by `a`, then `b` within `a`, then `c`. It can serve filters on `a`, `a and b`, `a and b and c`. It cannot seek on `b` alone (rows with the same `b` are scattered). A **range** on a column stops seeking at that column: for `WHERE a = 1 AND b > 5 AND c = 2`, the index seeks on `a` and `b`, then filters `c`. Rule of thumb: equality columns first, then the range or sort column.

A **covering index** contains every column the query needs, so the database answers from the index without touching the table (MySQL shows "Using index", Postgres shows "Index Only Scan").

Indexes cost write time and storage, so don't index everything; indexing a low-selectivity column (such as a boolean) alone rarely helps.

#### ACID and how it is implemented

- **Atomicity:** all or nothing. If a transaction aborts, its changes are undone (InnoDB uses **undo logs**; Postgres keeps old row versions and marks the aborted transaction's versions invisible).
- **Consistency:** constraints (foreign keys, unique, checks) hold before and after.
- **Isolation:** concurrent transactions don't see each other's partial work (to a degree set by the isolation level).
- **Durability:** once committed, it survives a crash. The **write-ahead log (WAL)**: changes are appended to the log and the log is flushed to disk before the commit is acknowledged; data pages are written later. After a crash, the database replays (redoes) the log.

#### Read anomalies and isolation levels

- **Dirty read:** you read another transaction's uncommitted change, which may roll back.
- **Non-repeatable read:** you read a row twice and get different values because another transaction committed in between.
- **Phantom read:** you run the same range query twice and get a different set of rows because another transaction inserted or deleted matching rows.

| Level | Dirty | Non-repeatable | Phantom |
|---|---|---|---|
| Read Uncommitted | Possible | Possible | Possible |
| Read Committed | Prevented | Possible | Possible |
| Repeatable Read | Prevented | Prevented | Possible (per the SQL standard) |
| Serializable | Prevented | Prevented | Prevented |

Defaults: PostgreSQL is Read Committed; MySQL InnoDB is Repeatable Read. Real implementations differ from the standard: Postgres's Repeatable Read is snapshot isolation (no phantoms, but **write skew** is possible: two doctors each check "someone else is on call" and both go off call).

#### Concurrency control

- **Pessimistic locking:** lock before you act. `SELECT ... FOR UPDATE` blocks other writers on those rows until commit. Good when conflicts are frequent; risk of waiting and deadlocks.
- **Optimistic concurrency control (OCC):** read freely, check at write time. A `version` column: `UPDATE item SET qty = ?, version = version + 1 WHERE id = ? AND version = ?`. If 0 rows were updated, someone else won; retry or report a conflict. Good when conflicts are rare. HTTP ETags with `If-Match` are the same idea.
- **MVCC:** the database keeps multiple versions of each row; each transaction reads a consistent snapshot, so **readers don't block writers and writers don't block readers**. Writers still conflict with writers. Postgres, InnoDB and Oracle all use MVCC.

### Worked example

**Question:** "An online store has one unit of an item left and two users click Buy at the same moment. How do you make sure you don't sell two?"

**Strong spoken answer:** "The bug is a lost update: both transactions read `stock = 1`, both see it's positive, both write `stock = 0`, and two orders are created. Read Committed, the Postgres default, doesn't prevent that, because each read is legitimate.

Simplest fix is to make the check and the write one atomic statement: `UPDATE items SET stock = stock - 1 WHERE id = ? AND stock > 0`. The row lock taken by the update serializes the two; the second one re-checks `stock > 0`, matches 0 rows, and I return 'sold out'. Then I insert the order in the same transaction.

If the logic is more complex than one statement, I'd use pessimistic locking, `SELECT ... FOR UPDATE` on the item row, then check and update, because a hot item at a flash sale means conflicts are frequent. If conflicts were rare, say a profile edit, I'd use optimistic concurrency with a version column and retry on 0 rows updated. Serializable isolation would also work, but then I must retry on serialization failures.

Finally, the Buy request itself should carry an idempotency key, so a client retry after a timeout doesn't create a second order."

### Common mistakes

- Saying "add an index" without saying which columns, in what order, and why.
- Thinking `(a, b)` helps a query filtering only on `b`.
- Defining isolation levels by name only, without the anomaly table.
- Assuming the database default (often Read Committed) prevents lost updates.
- Confusing MVCC (versions so reads don't block) with OCC (check versions at commit).
- Saying the WAL is "a backup". It is the durability mechanism, flushed before commit returns.

### Follow-ups you will get

- "Design an index for `WHERE user_id = ? ORDER BY created_at DESC LIMIT 20`." `(user_id, created_at)`: seek on user, read in index order, no sort.
- "Why are writes slower with many indexes?" Every insert or update must maintain each index.
- "When would you pick Cassandra or RocksDB over Postgres?" Huge write volume, simple key access, horizontal scale, with weaker transactions.
- "What is write skew and how do you stop it?" Two transactions read overlapping data and write different rows; use Serializable or lock the rows that were read.
- "How does a database recover after a crash?" Replay the WAL from the last checkpoint (redo), roll back uncommitted work.
- "OCC retry storm under contention?" Switch to pessimistic locking or queue the writes for hot rows.

### Practice it

35 minutes. With SQLite or a local Postgres: (1) create an `orders(id, user_id, status, created_at)` table with 100,000 rows via a script; (2) run `EXPLAIN` (or `EXPLAIN QUERY PLAN` in SQLite) on `WHERE user_id = 42 ORDER BY created_at DESC LIMIT 20` before and after adding `(user_id, created_at)`, then try `(created_at, user_id)` and explain the difference; (3) in two terminal sessions, reproduce a lost update with read-then-write and fix it with the atomic conditional `UPDATE`; (4) draw the anomaly table from memory. Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: cs-06 -->
## Data Structure Internals (HashMap, Array, Heap)

### What the interviewer is scoring

These questions test whether your O(1) and O(log n) claims rest on understanding. Often asked with LC 706 (Design HashMap), or as a follow-up: "you said the map lookup is O(1), is it always?" The interviewer wants:

- The **mechanism** behind each complexity (hashing to a bucket, geometric growth, sift-up and sift-down).
- **Amortized vs worst case**, stated precisely.
- **Trade-offs** between designs (chaining vs open addressing) and what real languages do.
- Clean code if asked to build one.

### Learn it

#### HashMap

1. **Hash:** turn the key into an integer. A good hash spreads similar keys across the range.
2. **Index:** map the hash to a bucket, `hash mod capacity`, or `hash & (capacity - 1)` when capacity is a power of two (Java does this, after mixing high bits into low bits).
3. **Collisions:** two keys land in the same bucket. Two strategies:

| | Separate chaining | Open addressing |
|---|---|---|
| Layout | Each bucket holds a list (or tree) of entries | All entries live in the array itself |
| On collision | Append to the bucket's list | Probe for another slot (linear, quadratic, double hashing) |
| Delete | Remove from list | Needs **tombstones**, or probes break |
| Cache behavior | Pointer chasing | Better locality (especially linear probing) |
| Load factor limit | Can exceed 1 | Must stay well below 1 |
| Used by | Java `HashMap` | Python `dict`, many C++ and Rust maps |

4. **Load factor** = entries / buckets. Java's default is 0.75 with initial capacity 16; past that, the table **doubles** and every entry is rehashed into the new array. Python's dict resizes when about two thirds full. Java converts a long bucket chain (8 or more entries, when the table has at least 64 buckets) into a red-black tree, so a bad bucket costs O(log n) instead of O(n).

**Complexity:** average O(1) for get and put, assuming a good hash and a bounded load factor. Worst case O(n) if every key collides. Attackers can force collisions (**hash flooding**), so languages randomize string hashing with a per-process seed (Python, Rust with SipHash).

#### Dynamic array and amortized O(1) push

A dynamic array (`ArrayList`, Python `list`, JS arrays in the common case, C++ `vector`) keeps a fixed-capacity buffer. When full, it allocates a bigger buffer and copies everything.

With **doubling**, pushing n items costs n writes plus copies of 1 + 2 + 4 + ... + n/2 < n elements, so under 2n work in total: **amortized O(1)** per push, even though a single resize push is O(n). Any constant factor above 1 works (Java's `ArrayList` grows by about 1.5x; CPython over-allocates by about 1.125x plus a constant). Growing by a **constant amount** (+10 each time) gives O(n^2) total, O(n) amortized per push. Insert or delete at the front is O(n) because elements shift.

#### Why mutable objects make bad hash keys

The map stores an entry in the bucket chosen by the key's hash **at insert time**. If you then mutate the key so its hash changes, a lookup computes the new hash, probes the wrong bucket, and the entry is effectively lost (still taking memory, unreachable by `get`, possibly appearing twice). Python forbids it for built-ins: lists are unhashable, use a tuple. Java allows it, so keys should be immutable (String, Integer, records with final fields). Also: if you override `equals` you must override `hashCode` consistently. In JavaScript, `Map` compares object keys by **identity**, so mutating an object key doesn't lose it, but two different objects with equal contents are different keys; people convert to a string key like `` `${r},${c}` ``.

#### Binary heap

A heap is a **complete binary tree stored in an array**: for index i, children are at `2i + 1` and `2i + 2`, parent at `Math.floor((i - 1) / 2)`. Min-heap invariant: every parent is <= its children.

| Operation | How | Cost |
|---|---|---|
| peek | `a[0]` | O(1) |
| push | Append, then **sift up** while smaller than parent | O(log n) |
| pop | Move last element to root, then **sift down**, swapping with the smaller child | O(log n) |
| heapify an array | Sift down from the last parent to index 0 | O(n), not O(n log n) |

Heapify is O(n) because most nodes are near the bottom and sift down only a short distance. A heap is not sorted and cannot search in better than O(n).

### Worked example

**Question:** "Design a HashMap without built-in hash tables (LC 706). Keys and values are non-negative integers."

**Strong spoken answer:** "I'll use separate chaining because deletes are simple. An array of buckets, each a list of `[key, value]` pairs. Index is `key % capacity`. I'll track size and double the capacity when the load factor passes 0.75, rehashing every entry, so operations stay average O(1) and resizing is amortized O(1)."

```js
class MyHashMap {
  constructor() {
    this.cap = 16;
    this.size = 0;
    this.buckets = Array.from({ length: this.cap }, () => []);
  }
  _bucket(key) {
    return this.buckets[key % this.cap];
  }
  put(key, value) {
    const b = this._bucket(key);
    for (const pair of b) {
      if (pair[0] === key) { pair[1] = value; return; }
    }
    b.push([key, value]);
    this.size++;
    if (this.size / this.cap > 0.75) this._resize();
  }
  get(key) {
    for (const [k, v] of this._bucket(key)) if (k === key) return v;
    return -1;
  }
  remove(key) {
    const b = this._bucket(key);
    const i = b.findIndex(([k]) => k === key);
    if (i !== -1) { b.splice(i, 1); this.size--; }
  }
  _resize() {
    const old = this.buckets;
    this.cap *= 2;
    this.buckets = Array.from({ length: this.cap }, () => []);
    for (const b of old) for (const [k, v] of b) this.buckets[k % this.cap].push([k, v]);
  }
}
```

"Edge cases: putting an existing key updates without growing size; removing a missing key is a no-op. Keys that are multiples of 16 all collide with `% 16`; for real keys I'd mix the bits or use a prime capacity. Worst case is O(n) if everything collides; Java mitigates that by turning long chains into trees."

### Common mistakes

- Saying hash map lookup is "O(1)" with no qualifier. Say "average O(1), worst O(n)".
- Forgetting to rehash on resize (copying buckets as-is puts keys in the wrong buckets for the new capacity).
- Not handling update-on-existing-key in `put`, so duplicates appear.
- Deleting from an open-addressing table by emptying the slot, which breaks later probes.
- Claiming heapify is O(n log n), or that a heap supports fast search.
- Explaining amortized O(1) push as "it usually doesn't resize" instead of the geometric-sum argument.

### Follow-ups you will get

- "Why double instead of growing by 100?" Geometric growth gives amortized O(1); constant growth gives O(n) per push.
- "Why a load factor of 0.75?" Trade-off between memory waste and chain length or probe count.
- "How does Python's dict keep insertion order?" A compact array of entries in insertion order plus a sparse index table.
- "What happens if `hashCode` is constant?" Everything collides: O(n) per operation (O(log n) in Java's treeified buckets).
- "Implement a min-heap's push and pop." Sift-up and sift-down with the index formulas.
- "Shrink the array when it gets empty?" Shrink at one quarter full, not one half, to avoid thrashing between grow and shrink.
- "How would you make a thread-safe map?" Lock striping or per-bucket locks (Java's `ConcurrentHashMap` uses fine-grained locking and CAS).

### Practice it

30 minutes. (1) Implement LC 706 with separate chaining and resizing, then a second version with open addressing, linear probing and tombstones. (2) Implement a min-heap class with `push`, `pop`, `peek` and an O(n) `heapify`, and test it by heap-sorting 1,000 random numbers against `sort((a, b) => a - b)`. (3) Explain out loud, in under a minute, why doubling gives amortized O(1). Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: cs-07 -->
## API Design, Auth & Web Security Hygiene

### What the interviewer is scoring

This shows up in Stripe and Shopify style practical rounds, in system design follow-ups, and as direct questions. The interviewer wants practical backend judgment:

- **Clean, predictable APIs:** resources, correct methods and status codes, safe retries.
- **Auth that fits the client:** you know what each option stores where, and how it fails.
- **Security by default:** you prevent injection, XSS and CSRF with the right mechanism, not a vague "sanitize input".
- **Trade-offs:** stateless vs revocable, simplicity vs flexibility.

### Learn it

#### REST basics

- Nouns for resources, plural: `GET /orders/123`, `POST /orders`, `GET /users/7/orders?status=paid`.
- Verbs: GET reads, POST creates or triggers, PUT replaces, PATCH partially updates, DELETE removes.
- Status codes worth knowing:

| Code | Meaning |
|---|---|
| 200 OK / 201 Created / 204 No Content | Success (201 with a `Location` header) |
| 400 Bad Request / 422 Unprocessable | Malformed or invalid input |
| 401 Unauthorized | Not authenticated (who are you?) |
| 403 Forbidden | Authenticated but not allowed |
| 404 Not Found / 409 Conflict | Missing, or conflicts with current state (version mismatch, duplicate) |
| 429 Too Many Requests | Rate limited, send `Retry-After` |
| 500 / 503 | Server bug / temporarily unavailable |

- Version the API (`/v1/` or a header), paginate lists, return consistent error bodies (`{ "error": { "code", "message" } }`).

#### Idempotency

A method is **idempotent** if making the same request N times has the same effect on the server as making it once. GET, HEAD, PUT and DELETE are idempotent by definition; GET and HEAD are also **safe** (no side effects). POST is not idempotent, and PATCH is not guaranteed to be.

Why it matters: networks time out. If a client sends "charge $50" and the response is lost, it doesn't know whether to retry. Fix: the client generates a unique **Idempotency-Key** (a UUID) per logical operation and sends it as a header. The server:

1. Looks up the key. If it has a stored response, return it (do not run the operation again).
2. If the key is in progress, return 409 (or wait).
3. Otherwise record the key (with a hash of the request body), do the work, store the response, return it.
4. Same key with a different body is a client error. Keys expire after a retention window (Stripe documents at least 24 hours).

Insert the key with a unique constraint, in the same transaction as the work if possible, so two concurrent retries can't both run.

#### Session cookies vs JWT vs OAuth 2.0

**Session cookie:** after login, the server creates a session in a store (Redis or DB) and sends an opaque random ID in a cookie with `HttpOnly` (JS can't read it), `Secure` (HTTPS only) and `SameSite`. Each request looks up the session. Easy to revoke (delete it); needs a shared store.

**JWT:** `header.payload.signature`, base64url-encoded. The server signs claims (user id, expiry) and verifies the signature on each request without a lookup. **Signed, not encrypted**: anyone can read the payload, so no secrets in it. Hard to revoke before expiry, so use short-lived access tokens (minutes) plus a refresh token that can be revoked. Always verify the signature and algorithm; never accept `alg: none`.

**OAuth 2.0** is an **authorization delegation** framework: it lets an app act on a user's behalf at another service without getting their password ("Let this app read my GitHub repos"). Main flows:
- **Authorization Code + PKCE:** user is redirected to the provider, logs in and consents, the app gets a short-lived code and exchanges it for tokens. PKCE protects public clients (SPAs, mobile). This is the default today; the implicit flow is deprecated.
- **Client Credentials:** service-to-service, no user.

**OpenID Connect** adds authentication on top of OAuth (an ID token saying who the user is); "Sign in with Google" is OIDC.

#### Top vulnerabilities and their real fixes

- **SQL injection:** building SQL with string concatenation lets input become code (`' OR '1'='1`). Fix: **parameterized queries** (`db.query("SELECT * FROM users WHERE email = $1", [email])`), the driver sends data separately from the SQL. Escaping by hand is not the fix. Least-privilege DB users limit damage.
- **XSS:** attacker-controlled text is rendered as HTML or script in another user's browser (stored, reflected, or DOM-based). Fix: **context-aware output encoding** (frameworks like React escape by default), avoid `innerHTML` and `dangerouslySetInnerHTML` with user data, sanitize HTML with a vetted library if you must allow it, add a **Content-Security-Policy**, and keep session cookies `HttpOnly` so a successful XSS can't read them.
- **CSRF:** a malicious site makes the victim's browser send a request to your site, and the browser attaches your cookies automatically. Fix: `SameSite=Lax` or `Strict` cookies, **CSRF tokens** on state-changing requests, checking the `Origin` header, and never changing state on GET. APIs authenticated by an `Authorization: Bearer` header are not exposed to CSRF (the browser doesn't attach it automatically), but tokens kept in `localStorage` are readable by any XSS.

Also: hash passwords with bcrypt, scrypt or Argon2 (slow, salted), never a fast hash like SHA-256 alone; rate-limit login; check authorization on every object access (`/orders/123` must belong to the caller, otherwise it's an IDOR bug).

### Worked example

**Question:** "Design the API for creating a payment, so a mobile client on a flaky network never double-charges."

**Strong spoken answer:** "`POST /v1/payments` with a body of `amount` in integer cents, `currency`, `customer_id` and `payment_method_id`, authenticated with a short-lived bearer token. The client generates an `Idempotency-Key` UUID when the user taps Pay and reuses it for every retry of that tap.

On the server I insert `(key, request_hash, status = 'processing')` into an idempotency table with a unique constraint on the key. If the insert conflicts: stored response present means return it unchanged; still processing means 409 so the client retries later; different request hash means 422. If the insert succeeds, I create the payment, call the processor, then store the response with the key. Responses: 201 with the payment object, 402 or 422 for a declined card with a machine-readable code, 429 with `Retry-After` when rate-limited. The client retries only on timeouts, 409, 429 and 5xx, with exponential backoff and jitter. `GET /v1/payments/{id}` lets the client check state, and it verifies the payment belongs to the caller. Keys expire after 24 hours or more."

### Common mistakes

- Using GET for actions that change state.
- Saying "POST is idempotent" or "PUT is safe". PUT is idempotent but not safe.
- Mixing up 401 and 403.
- Calling a JWT "encrypted" or putting sensitive data in it, or forgetting revocation.
- Saying "OAuth is a login protocol". It is delegated authorization; OIDC handles identity.
- "Sanitize the input" as the fix for SQL injection instead of parameterized queries.
- Thinking HTTPS prevents XSS or CSRF. It does neither.

### Follow-ups you will get

- "Where do you store tokens in a browser app?" HttpOnly cookie (plus CSRF protection) vs memory; avoid `localStorage` for long-lived tokens.
- "How do you revoke a JWT?" Short expiry, refresh-token revocation, or a denylist checked on use.
- "Offset vs cursor pagination?" Cursor is stable under inserts and fast at depth; offset allows jumping to page N.
- "How do you rate-limit?" Token bucket per key or user, return 429 with `Retry-After`.
- "What does PKCE protect against?" Interception of the authorization code by another app.
- "What is IDOR?" Accessing another user's object by changing an id; check ownership on every request.

### Practice it

35 minutes. Build a tiny Express (or any framework) endpoint `POST /payments` with an in-memory idempotency store: same key returns the same response, same key with a different body returns 422. Test it with three `curl` calls. Then write one vulnerable query using string concatenation, exploit it with `' OR '1'='1` against a local SQLite database, and fix it with a parameterized query. Finish by explaining session cookies vs JWT vs OAuth in 90 seconds out loud. Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: cs-08 -->
## Observability, Testing & Production Readiness

### What the interviewer is scoring

This rarely comes as its own round. It shows up as follow-ups in system design ("how would you know it's broken?"), in Amazon Dive Deep behavioral stories, and in debugging rounds. The interviewer listens for:

- **Production instinct:** you think about failure, monitoring and rollback without being asked.
- **The right tool for each question:** metrics tell you *that* something is wrong, traces tell you *where*, logs tell you *why*.
- **Safe shipping:** tests at the right level, gradual rollout, fast rollback.
- **Resilience patterns** explained by mechanism: timeouts, retries with backoff, circuit breakers, degradation.

### Learn it

#### The three pillars of observability

| Pillar | What it is | Good for | Watch out |
|---|---|---|---|
| Metrics | Numeric time series: counters, gauges, histograms | Dashboards, alerts, trends | High-cardinality labels (user id) explode cost |
| Structured logs | Events as key-value records (JSON) with a request id | Explaining one specific failure | Volume, cost, never log secrets or PII |
| Distributed traces | A tree of **spans** for one request across services, sharing a trace id | Finding which hop is slow or failing | Sampling means not every request is kept |

**What to measure:** the **RED** method for services (Rate, Errors, Duration) and the **USE** method for resources (Utilization, Saturation, Errors). Google's four golden signals: latency, traffic, errors, saturation.

**Latency is a distribution:** track p50, p95, p99, never just the average. One page load can fan out to many backend calls, so a bad p99 in a dependency is felt by many users.

**Alert on symptoms users feel** (error rate, latency against an SLO) rather than on every CPU spike. An **SLO** is a target, such as "99.9% of requests succeed in under 300 ms over 30 days"; 99.9% allows about 43 minutes of failure a month (the **error budget**).

**Traces:** each service creates a span, and the trace context travels in headers (the W3C `traceparent` header). OpenTelemetry is the common standard for emitting all three signals. Put the trace id in every log line so you can jump between them.

#### Testing pyramid

```
        /  E2E  \        few: full user flows, slow, flaky-prone
       / Integr. \       some: real DB, real HTTP between components
      /   Unit    \      many: one function or class, milliseconds
```

Most tests should be fast unit tests; fewer integration tests check that pieces fit (real database, contract tests between services); a handful of E2E tests cover critical journeys like checkout. Every bug fix adds a regression test at the lowest level that reproduces it.

#### Shipping safely

- **Canary rollout:** deploy to a small slice (for example 1%, then 5%, 25%, 100%), compare its error rate and latency with the old version, and **roll back automatically** if metrics regress.
- **Blue-green:** run old and new side by side and switch traffic at once, with instant switch-back.
- **Feature flags:** separate deploy from release. Code ships dark, then is turned on for internal users, a percentage, or everyone. A flag doubles as a **kill switch**. Cost: flag debt, so remove flags once fully launched.
- Database changes: **expand and contract** (add the new column, write both, backfill, switch reads, drop the old one), so every step is backward compatible and rollback is safe.

#### Resilience under downstream failure

- **Timeouts on every network call.** Without one, a slow dependency holds threads or connections until your service runs out and fails too. Set the timeout from the dependency's normal p99 plus margin, and keep it inside the caller's own deadline.
- **Retries** only for transient errors and idempotent operations, with **exponential backoff and jitter** (randomness spreads retries so clients don't stampede together), a small max attempt count, and ideally a retry budget. Retrying at every layer multiplies load (3 layers x 3 retries = 27 calls).
- **Circuit breaker:** three states.
  - *Closed:* calls pass, failures are counted.
  - *Open:* after the failure rate crosses a threshold, fail fast without calling the dependency, for a cool-down.
  - *Half-open:* let a few trial calls through; success closes it, failure reopens it.
- **Bulkheads:** separate pools for different dependencies so one slow dependency can't use up every thread.
- **Graceful degradation:** serve stale cached data, hide the recommendations widget, queue the email for later, rather than failing the whole page. Decide in advance what is critical (checkout) and what is optional (recommendations).

### Worked example

**Question:** "After a deploy, checkout p99 latency went from 300 ms to 4 seconds. Walk me through what you do."

**Strong spoken answer:** "First, limit the damage: the deploy is the prime suspect, so if the timing lines up I roll back, or turn off the new feature flag, before I investigate. Restoring service comes first.

Then investigate. Metrics: is it all checkout requests or a slice (one region, one endpoint, one app version)? Is the error rate up too, or only latency? Is CPU, memory or the DB connection pool saturated? Next, I pull traces for slow requests: the span tree shows which hop takes the time. Say it's the call to the inventory service, taking 3.8 seconds. Then logs for those trace ids in the inventory service: say I see a new query introduced in this deploy doing a full table scan, because it filters on a column with no index.

Fix: add the index, or revert that change, verify with `EXPLAIN` and in a canary, then roll forward. Prevention: the checkout call to inventory had no timeout, which turned slowness into a pile-up, so I'd add a timeout and a circuit breaker; add a latency check to the canary analysis so this rolls back automatically next time; and add a load test with production-sized data. I'd write it up in a blameless postmortem."

### Common mistakes

- Debugging before mitigating while users are affected. Roll back first.
- Alerting on averages, or on CPU instead of user-facing symptoms.
- Logging unstructured strings without a request or trace id, so you can't correlate.
- Retrying non-idempotent calls, or retrying instantly with no backoff, causing a retry storm.
- Calls with no timeout (many HTTP clients default to none or a very long one).
- "We'll test it in production" with no canary, metrics comparison or rollback plan.
- Too many E2E tests, so the suite is slow and flaky and people ignore failures.

### Follow-ups you will get

- "Why p99 and not average?" Averages hide the tail; fan-out makes tail latency common for users.
- "How do you pick a timeout value?" From the dependency's observed p99 and the caller's deadline budget.
- "What's jitter and why?" Random spread of retry times to avoid synchronized retry waves.
- "How does a circuit breaker know when to close?" Half-open trial requests after a cool-down.
- "How do you roll out a schema change safely?" Expand and contract, backward-compatible steps.
- "What do you log, and what never?" Request id, user id (if allowed), inputs summary, outcome, latency; never passwords, tokens, card numbers.
- "Tell me about a time you debugged a production issue." A Dive Deep story with metrics, root cause and prevention.

### Practice it

30 minutes. Write a small Node function `callWithResilience(fn)` that applies a timeout (using `AbortController` or `Promise.race`), up to 3 retries with exponential backoff plus jitter, and a simple circuit breaker (closed, open for 10 seconds after 5 failures, half-open with one trial call). Test it against a fake dependency that fails 50% of the time and one that hangs. Then answer the "p99 jumped after deploy" question out loud in under 3 minutes, covering mitigate, investigate (metrics, traces, logs), fix and prevent. Then run a Mock in the Agent (Rounds mode) on this item.
