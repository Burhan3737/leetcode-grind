// Non-DSA Big Tech Technical Interview Curriculum:
//   1. Behavioral & Leadership Rounds
//   2. System Design (High-Level Design / HLD)
//   3. Low-Level Design (LLD / OOD) & Practical Coding
//   4. CS Fundamentals, Debugging & AI-Assisted Rounds
//
// Each item has a stable id, tier ('must' | 'good'), company tags, summary/prompt,
// actionable checklist items, and optional docLink (e.g., to practicals P1/P2/P3).

const TRACKS = [
  {
    id: 'behavioral',
    title: 'Behavioral & Leadership',
    shortTitle: 'Behavioral',
    intro: 'Every Big Tech loop evaluates ownership, collaboration, and technical judgment. Build 7 reusable STAR/CARL stories once and adapt them to Amazon LPs, Google G&L, Meta Behavioral, Microsoft Growth Mindset, and Shopify Life Story.',
    items: [
      {
        id: 'beh-01',
        title: 'Build the 7-Story Master Bank',
        tier: 'must',
        companies: ['Google', 'Amazon', 'Meta', 'Microsoft', 'Shopify', 'Uber', 'Lyft', 'DoorDash', 'Stripe', 'Databricks'],
        summary: 'Draft 7 reusable STAR/CARL stories covering ~90% of behavioral prompts: (1) Hardest Technical Challenge / Proud Project, (2) Failure or Production Bug, (3) Technical Conflict / Disagree & Commit, (4) Ambiguity / Under-defined Scope, (5) Tight Deadline / Pragmatic Trade-off, (6) Going Above & Beyond / Ownership, (7) Fast Learning / Hard Feedback.',
        checklist: [
          'Keep each spoken story under 2.5 minutes (S 15%, T 15%, A 50%, R+L 20%)',
          'Use "I" for your actions and decisions, not vague "we"',
          'Include concrete metrics in Results (latency %, users, time saved, test coverage)',
          'End every story with a 1-sentence Learning / Retrospective',
          'Map each story to at least 2 Amazon LPs and target company values',
        ],
      },
      {
        id: 'beh-02',
        title: 'Amazon Top 8 Leadership Principles Drill',
        tier: 'must',
        companies: ['Amazon'],
        summary: 'Amazon tests LPs in every single round + Bar Raiser. Prepare for 3+ levels of "Dive Deep" follow-up probes on Customer Obsession, Ownership, Bias for Action, Dive Deep, Invent & Simplify, Learn & Be Curious, Insist on Highest Standards, and Earn Trust.',
        checklist: [
          'Map 2 distinct stories to each of the top 8 LPs (never repeat the same story twice in one loop)',
          'Practice answering 3 consecutive "why / how did you measure that?" Dive Deep follow-ups',
          'Explicitly state trade-offs evaluated and data that drove your decision',
          'Calibrate work-style survey responses consistently toward Ownership & Customer Obsession',
        ],
      },
      {
        id: 'beh-03',
        title: 'Shopify "Life Story" Chronological Pitch',
        tier: 'must',
        companies: ['Shopify', 'Stripe'],
        summary: 'Shopify\'s Life Story round often decides the offer. Prepare an authentic 15-20 min conversational narrative connecting your origin story, pivotal projects, why you love building software, and how you operate with high agency.',
        checklist: [
          'Connect early curiosity -> formative projects/internships -> why this role now',
          'Highlight high-agency moments where you shipped without hand-holding',
          'Be honest about pivots, setbacks, and what they taught you',
        ],
      },
      {
        id: 'beh-04',
        title: 'Failure, Production Bug & Tough Feedback',
        tier: 'must',
        companies: ['Google', 'Amazon', 'Meta', 'Microsoft', 'Databricks'],
        summary: 'Prompt: "Tell me about a time you broke something, missed a deadline, or received critical feedback on your code or design."',
        checklist: [
          'Own the mistake immediately with zero blame-shifting',
          'Explain root cause analysis and immediate mitigation/triage',
          'Detail the systemic guardrail added afterward (tests, CI checks, alerts, runbook)',
          'Show how your engineering habits permanently changed',
        ],
      },
      {
        id: 'beh-05',
        title: 'Technical Conflict & Influence Without Authority',
        tier: 'must',
        companies: ['Meta', 'Google', 'Amazon', 'Uber', 'DoorDash'],
        summary: 'Prompt: "Tell me about a time you disagreed with a teammate, senior engineer, or PM on an architecture or implementation choice."',
        checklist: [
          'Steelman the other person\'s constraints and reasoning fairly',
          'Anchor your argument in benchmarks, prototypes, or user impact rather than ego',
          'Show either data-driven consensus or clean "Disagree & Commit"',
        ],
      },
      {
        id: 'beh-06',
        title: 'Project Deep-Dive & Architecture Pitch (2-Min + Q&A)',
        tier: 'must',
        companies: ['Google', 'Shopify', 'Stripe', 'Databricks', 'Microsoft'],
        summary: 'Walk through your strongest resume project end-to-end: problem, architecture, hardest technical bottleneck, trade-offs, and what you would redesign at 10x scale.',
        checklist: [
          'Deliver a crisp 2-minute executive summary without rambling',
          'Sketch the component & data-flow diagram cleanly from memory',
          'Defend every major tech choice (database, caching, auth, API design)',
          'Articulate 1-2 concrete v2 improvements you would make today',
        ],
      },
      {
        id: 'beh-07',
        title: 'Ambiguity & Scoping an MVP Under Urgency',
        tier: 'good',
        companies: ['Meta', 'DoorDash', 'Google', 'Uber'],
        summary: 'Prompt: "Tell me about a time you were handed an ambiguous problem or tight deadline and had to scope an MVP."',
        checklist: [
          'Show how you surfaced unknowns and aligned stakeholders quickly',
          'Explain what you deliberately cut vs. what you refused to compromise on',
          'Describe how you iterated after shipping v1',
        ],
      },
      {
        id: 'beh-08',
        title: 'Mentorship, Uplifting Peers & Cross-Team Collaboration',
        tier: 'good',
        companies: ['Google', 'Lyft', 'Microsoft'],
        summary: 'Prompt: "Tell me about a time you helped a teammate succeed or improved your team\'s engineering velocity."',
        checklist: [
          'Demonstrate psychological safety, empathy, and humility (Googleyness / Growth Mindset)',
          'Quantify team impact (faster onboarding, unblocked PRs, shared tooling)',
        ],
      },
      {
        id: 'beh-09',
        title: 'Reverse Interview Questions Bank',
        tier: 'good',
        companies: ['Google', 'Amazon', 'Meta', 'Microsoft', 'Shopify', 'Uber', 'Lyft', 'DoorDash', 'Stripe', 'Databricks'],
        summary: 'Prepare 5-6 sharp, role-calibrated questions for the final 5 minutes (team roadmap, ramp-up expectations, architecture trade-offs, code review & on-call culture).',
        checklist: [
          'Avoid generic questions easily answered by the company careers page',
          'Tailor at least 1 question to the interviewer\'s specific team or domain',
        ],
      },
    ],
  },

  {
    id: 'system-design',
    title: 'System Design (HLD)',
    shortTitle: 'System Design',
    intro: 'Master the 5 core building blocks first, then practice the highest-frequency Big Tech designs using the 45-min flow: Requirements (5m) -> Estimation (4m) -> API & Data Model (6m) -> High-Level Architecture (15m) -> Deep Dives & Failure Modes (15m).',
    items: [
      {
        id: 'sd-01',
        title: 'Building Block: DNS, CDN, Load Balancers & Stateless Scaling',
        tier: 'must',
        companies: ['Google', 'Amazon', 'Meta', 'Microsoft', 'Uber', 'DoorDash', 'Stripe'],
        summary: 'Understand the full request path from client to backend and how horizontal scaling works.',
        checklist: [
          'L4 (TCP) vs L7 (HTTP) load balancing and health checks',
          'Why stateless application tiers enable effortless auto-scaling',
          'Push vs Pull CDN, cache headers, and TTL invalidation',
        ],
      },
      {
        id: 'sd-02',
        title: 'Building Block: Caching Strategies, Eviction & Failure Modes',
        tier: 'must',
        companies: ['Meta', 'Amazon', 'Google', 'Uber', 'Microsoft'],
        summary: 'Know where caches sit (browser, CDN, API, Redis/Memcached), read/write patterns, and what breaks under load.',
        checklist: [
          'Cache-Aside vs Write-Through vs Write-Back vs Read-Through',
          'Eviction policies: LRU, LFU, TTL expiration',
          'Mitigating Cache Stampede (thundering herd), Cache Penetration, and Hot Keys',
        ],
      },
      {
        id: 'sd-03',
        title: 'Building Block: SQL vs NoSQL, Replication, Sharding & Consistent Hashing',
        tier: 'must',
        companies: ['Google', 'Amazon', 'Meta', 'Microsoft', 'Uber', 'Databricks', 'Stripe'],
        summary: 'Pick the right storage engine and scale reads/writes horizontally without data loss or hot shards.',
        checklist: [
          'When to pick SQL (ACID, joins) vs KV, Document, Wide-Column, Time-Series, or Graph DB',
          'Leader-Follower vs Multi-Leader vs Leaderless replication (Quorum W + R > N)',
          'Sharding keys, avoiding hot partitions, and Consistent Hashing with virtual nodes',
          'CAP and PACELC trade-offs in real distributed systems',
        ],
      },
      {
        id: 'sd-04',
        title: 'Building Block: Message Queues, Event Streams & Async Backpressure',
        tier: 'must',
        companies: ['Amazon', 'Uber', 'DoorDash', 'Stripe', 'Meta'],
        summary: 'Decouple slow or bursty workloads using queues (SQS/RabbitMQ) vs durable event logs (Kafka/Kinesis).',
        checklist: [
          'Point-to-point work queue vs Pub/Sub partitioned event log',
          'Delivery semantics: at-most-once, at-least-once + idempotent consumers',
          'Dead-letter queues (DLQ) and retries with exponential backoff + jitter',
        ],
      },
      {
        id: 'sd-05',
        title: 'Building Block: Back-of-the-Envelope Estimation Cheat Sheet',
        tier: 'must',
        companies: ['Google', 'Meta', 'Amazon', 'Microsoft'],
        summary: 'Quickly convert DAU into QPS, storage, bandwidth, and cache memory during the first 5 minutes.',
        checklist: [
          '1M req/day ~= 12 QPS; 100M req/day ~= 1,200 QPS (peak = 2-3x)',
          'Memorize latency orders: RAM (~100ns), SSD (~100us), same-DC network (~0.5ms), cross-continent (~150ms)',
          'Estimate 80/20 cache sizing and 5-year storage cleanly',
        ],
      },
      {
        id: 'sd-06',
        title: 'Design a Distributed Rate Limiter',
        tier: 'must',
        companies: ['Amazon', 'Stripe', 'Google', 'Uber', 'Meta'],
        summary: 'Throttle API requests per user/IP/API-key across distributed API gateways with minimal added latency.',
        checklist: [
          'Compare Token Bucket, Leaky Bucket, Fixed Window, Sliding Window Log & Counter',
          'Use Redis + atomic Lua script to eliminate read-modify-write race conditions',
          'Discuss gateway placement, HTTP 429 + Retry-After headers, and fail-open vs fail-closed',
        ],
      },
      {
        id: 'sd-07',
        title: 'Design a URL Shortener (TinyURL)',
        tier: 'must',
        companies: ['Google', 'Amazon', 'Uber', 'Microsoft'],
        summary: 'Generate short aliases and redirect at 100:1 read-heavy scale with optional click analytics.',
        checklist: [
          'Compare Base62 counter/Snowflake ID vs Hash + collision retry vs Key Generation Service',
          '301 (permanent, browser-cached) vs 302 (temporary, preserves server analytics)',
          'Read-heavy Redis/CDN caching and DB sharding strategy',
        ],
      },
      {
        id: 'sd-08',
        title: 'Design a News Feed / Timeline (Twitter / Instagram)',
        tier: 'must',
        companies: ['Meta', 'Google', 'Microsoft', 'Amazon'],
        summary: 'Users follow others, publish posts with media, and load a fast home timeline.',
        checklist: [
          'Fan-out-on-write (push) vs Fan-out-on-read (pull) vs Hybrid approach for celebrities',
          'Precomputed timeline cache in Redis + cursor-based pagination',
          'Media upload to Object Storage (S3) served via CDN',
        ],
      },
      {
        id: 'sd-09',
        title: 'Design a Chat System (WhatsApp / Messenger)',
        tier: 'must',
        companies: ['Meta', 'Google', 'Amazon', 'Microsoft'],
        summary: 'Real-time 1:1 and group messaging with online presence, delivery receipts, and offline sync.',
        checklist: [
          'Stateful WebSocket Chat Servers + Service Discovery + message routing',
          'Message ordering (Snowflake/sequence IDs), ACK flow, and offline push notifications',
          'Presence heartbeats and wide-column storage (Cassandra/HBase) for chat history',
        ],
      },
      {
        id: 'sd-10',
        title: 'Design Ride-Sharing / Delivery Dispatch (Uber / DoorDash)',
        tier: 'must',
        companies: ['Uber', 'Lyft', 'DoorDash', 'Google'],
        summary: 'Ingest real-time driver GPS pings, query nearby drivers, match rides/orders without double-booking, and compute ETAs.',
        checklist: [
          'Spatial indexing: Geohash, QuadTree, or H3/S2 hexagonal cells',
          'High-frequency location write path (in-memory geospatial index / Redis GEO)',
          'Distributed lock / state machine preventing double-dispatching a driver',
        ],
      },
      {
        id: 'sd-11',
        title: 'Design a Payment System & Ledger (Stripe)',
        tier: 'must',
        companies: ['Stripe', 'Amazon', 'Meta', 'Uber'],
        summary: 'Process payments reliably through external PSPs with zero double-charges and an auditable financial ledger.',
        checklist: [
          'Idempotency keys on every mutation to make network retries safe',
          'Double-entry immutable ledger + Transactional Outbox pattern',
          'Async webhooks with retries and periodic bank/PSP reconciliation',
        ],
      },
      {
        id: 'sd-12',
        title: 'Design a Notification System',
        tier: 'must',
        companies: ['Amazon', 'Meta', 'Uber', 'DoorDash'],
        summary: 'Deliver Push, SMS, and Email notifications at scale with user preferences, rate limits, and retries.',
        checklist: [
          'Decoupled per-channel queues and workers (APNs/FCM, Twilio, SendGrid)',
          'Priority lanes (OTP vs marketing), deduplication, and user opt-in/rate-limits',
          'Retry queues, DLQ, and delivery status analytics',
        ],
      },
      {
        id: 'sd-13',
        title: 'Design a Ticket Booking / Flash Sale System',
        tier: 'good',
        companies: ['Amazon', 'Google', 'Meta'],
        summary: 'Handle massive traffic spikes for scarce inventory without overselling or double-booking seats.',
        checklist: [
          'Virtual waiting room / queue to absorb traffic spikes',
          'Temporary seat holds using Redis TTL locks or DB optimistic/pessimistic locking',
          'Transactional checkout with Saga compensation on payment timeout',
        ],
      },
      {
        id: 'sd-14',
        title: 'Design a Distributed Key-Value Store / Cache',
        tier: 'good',
        companies: ['Amazon', 'Google', 'Databricks'],
        summary: 'Horizontally scalable, fault-tolerant KV store with tunable consistency (Dynamo/Cassandra style).',
        checklist: [
          'Consistent hashing ring with virtual nodes for balanced partitioning',
          'Sloppy quorum (N, W, R), hinted handoff, read repair, and Merkle trees',
          'Conflict resolution via Last-Write-Wins (LWW) vs Vector Clocks',
        ],
      },
      {
        id: 'sd-15',
        title: 'Design Search Autocomplete / Typeahead',
        tier: 'good',
        companies: ['Google', 'Amazon', 'Meta', 'DoorDash'],
        summary: 'Return top-K prefix suggestions in <100ms as users type.',
        checklist: [
          'Distributed Trie caching top-K phrases at each prefix node',
          'Offline log aggregation pipeline to update weights without blocking reads',
          'Client debouncing, browser/CDN caching, and prefix sharding',
        ],
      },
      {
        id: 'sd-16',
        title: 'Design File Storage & Sync (Dropbox / Google Drive)',
        tier: 'good',
        companies: ['Google', 'Microsoft', 'Meta'],
        summary: 'Upload/download large files with delta sync, deduplication, and version history across devices.',
        checklist: [
          'Chunking (e.g., 4MB blocks) + content-addressed deduplication (SHA-256)',
          'Metadata DB (SQL) separated from Block Storage (S3)',
          'Sync notification service and offline edit conflict handling',
        ],
      },
      {
        id: 'sd-17',
        title: 'Design Video Streaming (YouTube / Netflix)',
        tier: 'good',
        companies: ['Google', 'Amazon', 'Meta'],
        summary: 'Ingest, transcode, and globally stream video with smooth playback.',
        checklist: [
          'DAG transcoding pipeline (split -> multi-bitrate encode -> HLS/DASH manifests)',
          'Adaptive Bitrate Streaming (ABR) on the client',
          'Global CDN edge caching for popular videos',
        ],
      },
      {
        id: 'sd-18',
        title: 'Design a Web Crawler',
        tier: 'good',
        companies: ['Google', 'Microsoft', 'Amazon'],
        summary: 'Crawl billions of pages politely while avoiding infinite traps and duplicate content.',
        checklist: [
          'URL Frontier separating priority queues and per-host politeness queues (robots.txt)',
          'Deduplication via Bloom Filter (URLs) and SimHash (page content)',
          'Distributed DNS caching and crawler trap detection',
        ],
      },
      {
        id: 'sd-19',
        title: 'Design a RAG / LLM Serving System',
        tier: 'good',
        companies: ['Google', 'Meta', 'Amazon', 'Databricks'],
        summary: 'Document ingestion, hybrid retrieval, and low-latency token streaming for AI applications.',
        checklist: [
          'Chunking + embedding pipeline -> Vector DB + BM25 hybrid retrieval + reranker',
          'Semantic caching, SSE token streaming, and evaluation/guardrail layer',
          'Inference bottlenecks: continuous batching and KV-cache memory limits',
        ],
      },
    ],
  },

  {
    id: 'lld-practical',
    title: 'LLD / OOD & Practical Coding',
    shortTitle: 'LLD & Practicals',
    intro: 'Multi-level "build then extend" assessments (CodeSignal Industry, Stripe, DoorDash, Instacart, Intuit, Shopify Craft) and pragmatic Object-Oriented Design rounds reward clean interfaces, composition, and calm extensibility.',
    items: [
      {
        id: 'lld-01',
        title: 'Practical P1: Dasher Payout Calculator (4 Levels)',
        tier: 'must',
        companies: ['DoorDash', 'Stripe', 'Shopify'],
        docLink: 'P1',
        summary: 'Built-in repo practical (`practicals/p1-dasher-payout/`): Base pay -> peak windows -> messy/out-of-order/duplicate event feed -> leaderboard. Target: Levels 1-2 in 45 min, all 4 levels in 90 min.',
        checklist: [
          'Pass all tests with `node practicals/p1-dasher-payout/test.js` (or `python practicals/p1-dasher-payout/test.py`)',
          'Compute interval overlaps cleanly for peak-pay windows',
          'Handle duplicate and out-of-order events idempotently',
          'Reuse Level 3 calculation cleanly inside Level 4 leaderboard',
        ],
      },
      {
        id: 'lld-02',
        title: 'Practical P2: In-Memory Database (4 Levels)',
        tier: 'must',
        companies: ['Intuit', 'Stripe', 'Shopify', 'Databricks'],
        docLink: 'P2',
        summary: 'Built-in repo practical (`practicals/p2-inmemory-db/`): Records -> prefix scan -> TTL expiration -> backup & restore preserving remaining TTL. One 90-min sitting.',
        checklist: [
          'Pass all tests with `node practicals/p2-inmemory-db/test.js` (or `test.py`)',
          'Centralize `isAlive(entry, timestamp)` instead of duplicating expiry checks',
          'Deep-copy snapshots storing remaining TTL at backup time',
          'Explain how you would structure Level 1 differently knowing Level 4',
        ],
      },
      {
        id: 'lld-03',
        title: 'Practical P3: Banking System (4 Levels)',
        tier: 'must',
        companies: ['Instacart', 'Stripe', 'Intuit'],
        docLink: 'P3',
        summary: 'Built-in repo practical (`practicals/p3-banking-system/`): Accounts/transfers -> top spenders -> scheduled payments -> account merge & point-in-time balance history. One 90-min sitting.',
        checklist: [
          'Pass all tests with `node practicals/p3-banking-system/test.js` (or `test.py`)',
          'Call a single `processDuePayments(timestamp)` helper at the top of every method',
          'Store append-only balance history `(timestamp, balance)` + binary search for point-in-time queries',
          'Merge accounts cleanly without losing historical balance lookups',
        ],
      },
      {
        id: 'lld-04',
        title: 'SOLID Principles & The 5 Interview Design Patterns',
        tier: 'must',
        companies: ['Amazon', 'Microsoft', 'Uber', 'Shopify'],
        docLink: 'LLD_DRILLS',
        summary: 'Use clean OOP without over-engineering: SRP, OCP, Dependency Inversion, Composition over Inheritance, plus Strategy, State, Observer, Factory, and Singleton.',
        checklist: [
          'Use Strategy pattern for swappable pricing, payment, or eviction rules',
          'Use State pattern for order/elevator/vending-machine lifecycle transitions',
          'Use Observer pattern for event notifications without tight coupling',
          'Follow the 7-step LLD flow: Scope -> Entities and relationships -> Interfaces -> Main path -> Trace -> Edge cases and concurrency -> Extension',
          'Pass at least two of the five object-design drills (`practicals/lld-drills/`)',
        ],
      },
      {
        id: 'lld-05',
        title: 'OOD: Versioned Key-Value Store with Transactions',
        tier: 'must',
        companies: ['Lyft', 'Databricks', 'Stripe'],
        summary: 'Design & implement a KV store supporting `get`, `set`, `delete`, `begin`, `commit`, and `rollback` (including nested transactions) + optional timestamped versions.',
        checklist: [
          'Represent active transactions as a stack of delta maps (using a TOMBSTONE sentinel for deletes)',
          'Implement O(1) `rollback()` by popping the top transaction frame',
          'Merge changes cleanly into parent transaction or base store on `commit()`',
        ],
      },
      {
        id: 'lld-06',
        title: 'OOD: Parking Lot / Portfolio / Ride-Booking Model',
        tier: 'must',
        companies: ['Amazon', 'Uber', 'Microsoft'],
        summary: 'Classic domain modeling: clean entities, enums, pricing strategy, allocation policy, and handling a live extension requirement cleanly.',
        checklist: [
          'Model Parking Lot (`Vehicle`, `Spot`, `Floor`, `Ticket`, `PricingStrategy`) OR `Portfolio` (`buy`, `sell`, `position`, `averageCost`, `cash`)',
          'Keep business logic cohesive and separate from I/O',
          'Explain how to prevent double-allocation under concurrent requests',
        ],
      },
      {
        id: 'lld-07',
        title: 'OOD: Production-Clean LRU/LFU Cache & Rate Limiter',
        tier: 'must',
        companies: ['Microsoft', 'Amazon', 'Uber', 'Databricks'],
        summary: 'Go beyond LeetCode 146: structure a clean, extensible cache or Token Bucket / Sliding Window Rate Limiter class with interfaces and concurrency awareness.',
        checklist: [
          'Decouple eviction/rate-limit policy behind a clean interface',
          'Handle TTL expiration and thread safety (locks/mutexes) cleanly',
          'Write unit tests covering boundary capacities and concurrent edge cases',
        ],
      },
      {
        id: 'lld-08',
        title: 'OOD: In-Memory File System',
        tier: 'good',
        companies: ['Amazon', 'Microsoft', 'Databricks'],
        summary: 'Model files and directories supporting `ls`, `mkdir`, `addContentToFile`, `readContentFromFile`, and extensible search filters (by size, extension, name).',
        checklist: [
          'Apply Composite pattern (`Node` -> `File`, `Directory`) with trie-like path traversal',
          'Use Specification/Filter pattern for composable search predicates (AND/OR)',
        ],
      },
      {
        id: 'lld-09',
        title: 'OOD: Splitwise / Transaction Fee & Ledger Engine',
        tier: 'good',
        companies: ['Stripe', 'Amazon', 'Uber'],
        summary: 'Split expenses (equal, exact, percentage) and settle balances, or build a Stripe-style fee calculator / CSV reconciliation engine.',
        checklist: [
          'Store money in integer cents (never floating-point dollars)',
          'Use immutable transaction records and Strategy pattern for split/fee rules',
        ],
      },
      {
        id: 'lld-10',
        title: 'OOD: Elevator System / Delayed Task Scheduler',
        tier: 'good',
        companies: ['Amazon', 'Microsoft', 'Uber'],
        summary: 'Model state transitions and scheduling policies (SCAN/LOOK dispatch for elevators, or min-heap + worker pool for delayed tasks).',
        checklist: [
          'Separate dispatcher strategy from elevator/worker state machine',
          'Handle idle state, direction changes, and graceful shutdown cleanly',
        ],
      },
      {
        id: 'lld-11',
        title: 'Shopify Robot Grid Extension & Stripe API Hygiene',
        tier: 'good',
        companies: ['Shopify', 'Stripe'],
        summary: 'Extend LC 874 (Walking Robot Simulation) to support multi-robot collision + position reporting; review Stripe idempotency & cursor pagination patterns.',
        checklist: [
          'Refactor robot commands into an extensible command registry',
          'Know cursor vs offset pagination trade-offs and HTTP 409/429/503 semantics',
        ],
      },
      {
        id: 'lld-12',
        title: 'OOD: Connect Four',
        tier: 'good',
        companies: ['Databricks'],
        summary: 'A two-player game in two classes: the board owns the rules of the grid, the game owns the turns. Related to LC 348 (Design Tic-Tac-Toe), which is on the Databricks list; we have no report of Connect Four itself.',
        checklist: [
          'Split the work: `Board` knows where a piece lands and what wins, `Game` knows whose turn it is and when it is over',
          'Check only the lines through the last move, in four directions',
          'Test a win in each direction, at the edges, and with the last free cell (a win, not a draw)',
          'Refuse a full column and a move after the end, without changing anything',
        ],
      },
    ],
  },

  {
    id: 'cs-modern',
    title: 'CS Fundamentals, Debugging & Modern Rounds',
    shortTitle: 'CS & Modern',
    intro: 'Big Tech loops in 2025-2026 increasingly include AI-assisted coding rounds, repo debugging/PR reviews, and targeted OS, networking, and database follow-ups.',
    items: [
      {
        id: 'cs-01',
        title: 'AI-Assisted Coding Round Protocol & Drill',
        tier: 'must',
        companies: ['Meta', 'Shopify', 'Stripe', 'Amazon', 'Instacart'],
        summary: 'In AI-allowed rounds, you are graded as the Senior Driver steering an AI assistant across a codebase. Blindly accepting diffs or failing to explain generated code is an automatic fail.',
        checklist: [
          'Read the full spec and existing codebase before writing your first prompt',
          'Ask the AI for an implementation plan and critique edge cases before generating code',
          'Work in small checkpoints and run tests after every change',
          'Read every generated line critically and narrate any AI bug you catch out loud',
          'Work well with both kinds of assistant: one that only explains and one that writes code',
        ],
      },
      {
        id: 'cs-02',
        title: 'Debugging & Code Review Round Drill',
        tier: 'must',
        companies: ['Amazon', 'Stripe', 'Shopify', 'Google'],
        summary: 'Given an unfamiliar mini-repo with failing tests (or a buggy PR), systematically isolate and fix the root cause.',
        checklist: [
          'Reproduce the bug via a minimal failing test before touching code',
          'Binary-search the failure (stack trace, assertions, targeted logs) rather than guessing',
          'Fix the root cause, not the symptom, and add a regression test',
          'PR review checklist: edge cases, null/empty, off-by-one, hidden O(n²), concurrency, security',
          'Explain each root cause out loud: why it gave exactly this symptom, and where else it matters',
        ],
      },
      {
        id: 'cs-03',
        title: 'OS & Concurrency Fundamentals',
        tier: 'must',
        companies: ['Google', 'Amazon', 'Microsoft', 'Databricks', 'Meta'],
        summary: 'Core operating systems & concurrency concepts probed in live screens and backend follow-ups.',
        checklist: [
          'Process vs Thread (memory isolation, stack vs heap, context switching overhead)',
          'Mutex vs Semaphore vs Monitor; Race conditions and critical sections',
          'Deadlock: 4 Coffman conditions + prevention (lock ordering, timeouts)',
          'Virtual memory, paging, CPU caching, and garbage collection basics',
        ],
      },
      {
        id: 'cs-04',
        title: 'Networking & Web Protocols',
        tier: 'must',
        companies: ['Stripe', 'Shopify', 'Google', 'Amazon', 'Meta'],
        summary: 'Walk through "What happens when you type a URL in the browser?" and compare modern transport/API protocols.',
        checklist: [
          'DNS resolution path (Browser -> OS -> Resolver -> Root -> TLD -> Authoritative)',
          'TCP (3-way handshake, reliability, congestion control) vs UDP',
          'HTTP/1.1 vs HTTP/2 (multiplexing) vs HTTP/3 (QUIC); HTTPS/TLS handshake',
          'REST vs GraphQL vs gRPC; Long Polling vs SSE vs WebSockets',
        ],
      },
      {
        id: 'cs-05',
        title: 'Databases: Indexes, ACID & Isolation Levels',
        tier: 'must',
        companies: ['Amazon', 'Stripe', 'Uber', 'DoorDash', 'Databricks'],
        summary: 'Explain how relational and NoSQL databases make queries fast and concurrent writes safe.',
        checklist: [
          'B+ Tree vs LSM-Tree indexes; composite index leftmost-prefix rule; covering indexes',
          'ACID guarantees (Write-Ahead Log for durability, undo logs for atomicity)',
          'Read anomalies (Dirty, Non-Repeatable, Phantom) and the 4 SQL isolation levels',
          'Pessimistic locking vs Optimistic Concurrency Control (OCC) vs MVCC',
        ],
      },
      {
        id: 'cs-06',
        title: 'Data Structure Internals (HashMap, Array, Heap)',
        tier: 'good',
        companies: ['Microsoft', 'Google', 'NVIDIA', 'Amazon'],
        summary: 'Explain under-the-hood mechanics of everyday containers (often asked directly alongside LC 706).',
        checklist: [
          'HashMap: hash function, separate chaining vs open addressing, load factor, amortized O(1) resizing',
          'Dynamic array: amortized O(1) push via geometric doubling',
          'Why mutable objects should not be used as hash keys',
        ],
      },
      {
        id: 'cs-07',
        title: 'API Design, Auth & Web Security Hygiene',
        tier: 'good',
        companies: ['Stripe', 'Shopify', 'Meta', 'Amazon'],
        summary: 'Practical backend craft: clean REST design, authentication flows, and preventing top vulnerabilities.',
        checklist: [
          'Idempotent HTTP methods (GET/PUT/DELETE) vs POST + Idempotency-Key',
          'Session cookies vs JWT vs OAuth 2.0 flows',
          'Preventing SQL Injection (parameterized queries), XSS, and CSRF',
        ],
      },
      {
        id: 'cs-08',
        title: 'Observability, Testing & Production Readiness',
        tier: 'good',
        companies: ['Amazon', 'DoorDash', 'Uber', 'Databricks'],
        summary: 'How production teams ship safely and diagnose incidents (high leverage in Behavioral Dive Deep & HLD).',
        checklist: [
          'Three pillars of observability: Metrics, Structured Logs, Distributed Traces',
          'Testing pyramid (Unit, Integration, E2E) + canary rollouts & feature flags',
          'Timeouts, circuit breakers, and graceful degradation under downstream failure',
        ],
      },
    ],
  },
];

function getTracks() {
  const counts = { total: 0, must: 0, good: 0 };
  for (const t of TRACKS) {
    for (const it of t.items) {
      counts.total++;
      if (it.tier === 'must') counts.must++;
      else counts.good++;
    }
  }
  return { tracks: TRACKS, counts };
}

module.exports = { TRACKS, getTracks };
