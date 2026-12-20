# System Design (HLD): Learn pages

<!-- item: sd-01 -->
## Building Block: DNS, CDN, Load Balancers & Stateless Scaling

### What the interviewer is scoring
- **Request path fluency:** can you trace one request from the browser to the database and name every hop without hand-waving?
- **Right tool, stated reason:** you pick L4 or L7 load balancing, push or pull CDN, and say why in one sentence.
- **Statelessness:** you move session and file state out of app servers before you talk about auto-scaling.
- **Failure thinking:** health checks, what happens when one server or one availability zone dies, and why DNS failover is slow.
- **Strong vs weak (intern/new grad):** a weak answer draws "Client -> LB -> Server -> DB" and moves on. A strong answer adds the CDN for static assets, says where sessions live, explains how unhealthy servers leave the pool, and keeps headroom for a lost zone.

### Learn it
#### The request path
```
Browser
  | 1. DNS lookup (cached by OS/resolver for the record's TTL)
  v
Recursive resolver -> authoritative DNS (GeoDNS / latency-based answer)
  | 2. static assets: images, JS, CSS, video
  v
CDN edge (nearest PoP) --miss--> origin (object storage or web tier)
  | 3. dynamic API calls
  v
L4/L7 load balancer (redundant pair or managed service)
  v
Stateless app servers (N copies, across 2-3 availability zones)
  v
Cache (Redis)  /  Database  /  Queue  /  Object store
```
- **DNS** maps a name to IPs. GeoDNS or latency-based routing returns the closest region. DNS is coarse load balancing only: clients and resolvers cache answers for the TTL (often 60-300 s, and some ignore it), so DNS failover takes minutes, not seconds.
- **Anycast** (one IP announced from many locations) is how CDNs and global LBs send you to the nearest edge.

#### L4 vs L7 load balancing
| | L4 (transport) | L7 (application) |
|---|---|---|
| Sees | IP, port, TCP/UDP | HTTP method, path, headers, cookies |
| Can do | Forward connections, very high throughput, low latency | TLS termination, path routing (`/api` vs `/img`), header rewrites, retries, auth, rate limits |
| Cost | Cheap per request | More CPU (parses every request) |
| Use for | Raw TCP, WebSockets at huge scale, non-HTTP protocols | Most web APIs and microservice routing |

Algorithms: round robin, weighted round robin, least connections (good when request cost varies), hash on a key (cache affinity), and "power of two choices" (pick 2 random servers, send to the less loaded one).

**Health checks:** active checks hit `GET /healthz` every 5-10 s and remove a server after 2-3 failures; passive checks (outlier detection) eject servers returning many 5xx. Keep the health endpoint **shallow** (is this process able to serve?). A deep check that pings the database can mark every server unhealthy during a short DB blip and take the whole site down.

The LB itself must not be a single point of failure: managed LBs are already redundant; self-hosted ones run as an active-passive pair with a floating IP.

#### Why stateless tiers scale easily
State inside a server (sessions in memory, uploaded files on local disk, in-process counters) ties a user to that server. Move it out:
- Sessions -> Redis, or a signed token (JWT) the client sends each time.
- Files -> object storage (S3) with the DB holding the key.
- Shared counters -> Redis or the DB.

Now any server can handle any request, so you can add servers on CPU or QPS triggers, do rolling deploys, and kill any instance without losing data. Sticky sessions are a workaround, not a design: they cause uneven load and lose sessions when a server dies. Exception: WebSocket servers hold a live connection, so they are stateful by nature; keep everything except the socket itself in shared storage.

Auto-scaling is not instant (VMs take 1-3 minutes, containers seconds plus warm-up), so keep 30-50% headroom and pre-scale for known peaks.

#### CDN: push vs pull, headers, invalidation
- **Pull CDN:** the edge fetches from origin on the first miss, then caches per your headers. Zero upload work, first user per edge is slow. Default choice for web assets and long-tail content.
- **Push CDN:** you upload content to the CDN ahead of time. Good for large, known releases (a new video, a game patch) where you want edges warm before the spike. You manage storage and expiry.
- **Headers:** `Cache-Control: public, max-age=31536000, immutable` for fingerprinted files (`app.3f9a1c.js`); `Cache-Control: private` or `no-store` for user-specific responses; `s-maxage` sets the TTL for shared caches only; `ETag` + `If-None-Match` lets a client revalidate and get a cheap `304 Not Modified`; `stale-while-revalidate` serves a stale copy while refreshing in the background.
- **Invalidation:** (1) let the TTL expire, (2) call the CDN purge API (seconds to minutes to propagate), or (3) best: **version the URL** so you never need to purge; a new deploy references `app.7b2e44.js`.
- Rough numbers: an edge hit is often 10-30 ms away; a cross-continent origin fetch is ~150 ms round trip. Static asset hit ratios of 90%+ are normal.

### Worked example
A news site has 10M DAU, 5 page views each, 2 MB of static assets per page view, and 4 API calls per page.
- Page views: 50M/day / ~100,000 s ≈ 580/s average, peak x3 ≈ 1,750/s.
- Asset bytes without a CDN: 50M x 2 MB = 100 TB/day ≈ 1.16 GB/s ≈ 9.3 Gbps average from your origin. With a 95% CDN hit ratio, origin serves 5 TB/day.
- API RPS at peak: 1,750 x 4 = 7,000 RPS. Assume one app server handles ~1,000 RPS for this workload. You need 7, plus headroom. Run 12 servers, 4 in each of 3 zones. If one zone dies you still have 8 x 1,000 = 8,000 RPS ≥ 7,000.
- An L7 LB routes `/api/*` to the app pool and terminates TLS. Sessions live in Redis, so a deploy that replaces all 12 servers logs nobody out.
- Deploy: JS/CSS file names include a content hash, cached for a year; HTML is cached for 60 s with `stale-while-revalidate`.

### Common mistakes
- Using DNS as your failover mechanism and expecting it to take effect in seconds.
- Keeping sessions in server memory, then proposing auto-scaling (users get logged out on every scale-in).
- A deep health check that depends on the database, so one DB hiccup empties the pool.
- Drawing a single load balancer with no redundancy and not mentioning it.
- Caching user-specific responses on a CDN with `public` headers (one user sees another's data).
- Relying on purge for every deploy instead of versioned asset URLs.
- Forgetting multi-AZ capacity: sizing for exactly the load means a zone failure overloads the rest.

### Follow-ups you will get
- **"Traffic goes 10x tomorrow."** Pre-scale the stateless tier, confirm the CDN absorbs static growth, then find the next bottleneck (usually the DB or cache).
- **"An entire AZ fails."** LB health checks drain it; you sized N+1 zones so the remaining zones carry peak.
- **"Why not sticky sessions?"** Uneven load, lost sessions on failure; externalize state instead.
- **"L4 or L7 for WebSockets?"** Either works; L7 if you need path/auth routing at upgrade, L4 for very high connection counts and lower overhead.
- **"How do you roll back a bad deploy cached on the CDN?"** Versioned URLs mean old HTML points to old assets; roll back HTML and purge only the HTML.
- **"How do users in Asia get low latency?"** CDN edges for static, GeoDNS/anycast to a nearby region for dynamic, data replication question follows.
- **"What if the LB becomes the bottleneck?"** Managed LBs scale out; self-hosted: DNS round robin across several LBs or L4 in front of L7.

### Practice it
30-40 minutes, on paper or a whiteboard:
1. (10 min) Draw the full request path for loading your favorite social app's home page. Label DNS, CDN, LB type, app tier, cache, DB.
2. (10 min) Redo the worked example with 50M DAU and 3 MB per page. Compute origin bandwidth with and without the CDN and the app server count with one zone down.
3. (10 min) Write the `Cache-Control` header you would set for: a hashed JS bundle, the HTML shell, a user's profile JSON, a public product image.
4. (5 min) Say out loud, in under 60 seconds, why stateless servers make auto-scaling easy.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-02 -->
## Building Block: Caching Strategies, Eviction & Failure Modes

### What the interviewer is scoring
- You know **where** to cache (browser, CDN, API/in-process, distributed cache like Redis/Memcached) and what each layer is good for.
- You pick a **read/write pattern** and explain what happens on a write (invalidation), not only on a read.
- You size the cache with numbers and state the hit ratio you need.
- You know the **failure modes**: stampede, penetration, avalanche, hot keys, stale data, and you have a fix for each.
- **Strong vs weak:** weak says "add Redis, it's fast." Strong says "cache-aside with a 10 minute TTL, delete on write, 90% hit ratio needed to keep the DB under 2k QPS, and single-flight to stop a stampede when a hot key expires."

### Learn it
#### Where caches sit
| Layer | Holds | Notes |
|---|---|---|
| Browser | Static files, some API responses | Controlled by HTTP headers; you can't purge it |
| CDN | Static assets, public pages | Great for global latency |
| In-process (L1) | Tiny hot set, config, hot keys | Fastest (~100 ns), but each server has its own copy, so it is stale-prone |
| Distributed (Redis/Memcached) | Sessions, objects, computed results | ~0.5-1 ms round trip in the same DC; a single Redis node commonly handles on the order of 100k simple ops/s |

Redis vs Memcached: Redis has data structures (sorted sets, hashes, streams), persistence options and replication; Memcached is a simple multi-threaded string cache. In interviews Redis is the default unless you need nothing but get/set.

#### Read and write patterns
- **Cache-aside (lazy loading):** app reads cache; on miss, reads DB and fills cache. On write, app writes DB then **deletes** the cache key. Most common. Only requested data gets cached; a miss costs 3 round trips.
- **Read-through:** the cache library itself loads from the DB on a miss. Same behavior, logic moves into the cache layer.
- **Write-through:** every write goes to cache and DB synchronously. Cache is always fresh, writes are slower, and you cache data that may never be read.
- **Write-back (write-behind):** write to cache, acknowledge, flush to DB asynchronously in batches. Very fast writes, but data is lost if the cache node dies before flushing. Use for counters, metrics, view counts, never for money.
- **Write-around:** write to DB only; cache fills on the next read. Good when written data is rarely re-read soon.

Why **delete** instead of **update** on write: two concurrent writers can update the cache in the opposite order from the DB, leaving the cache permanently wrong. Deleting forces the next read to load the truth. Always keep a TTL as a safety net so any inconsistency heals itself.

#### Eviction
- **LRU:** evict the least recently used. Good default for recency-driven traffic.
- **LFU:** evict the least frequently used. Better when some items are popular for a long time; resists one-off scans flushing the cache.
- **TTL:** items expire after a time. Controls staleness, not memory. You usually combine TTL with LRU/LFU.
- Redis uses approximated LRU/LFU (it samples keys), configured by `maxmemory-policy` (for example `allkeys-lru`, `volatile-ttl`).

#### Failure modes and fixes
- **Cache stampede / thundering herd:** a hot key expires and 10,000 requests miss at once and all hit the DB. Fixes: a per-key lock or "single-flight" so only one request rebuilds while others wait or get stale data; serve stale while refreshing in the background; refresh popular keys early (probabilistic early expiration); add random **jitter** to TTLs.
- **Cache avalanche:** many keys expire together (all set with TTL 3600 at deploy time) or the cache cluster restarts. Fixes: TTL jitter, warm the cache before taking traffic, circuit breaker plus rate limiting in front of the DB.
- **Cache penetration:** requests for keys that don't exist (bots asking for `id=-1`) always miss and always hit the DB. Fixes: cache the "not found" result with a short TTL (30-60 s), and/or a Bloom filter of valid IDs checked before the DB.
- **Hot key:** one key gets most of the traffic, overloading one cache shard (CPU or network). Fixes: in-process L1 cache with a 1-5 s TTL in front of Redis; replicate the key as `key#1..key#N` across shards and read a random copy; read from replicas.
- **Stale reads after writes:** accept a TTL-bounded window, or read your own writes from the DB for a few seconds after a user updates their own data.

Meta's memcache paper (NSDI 2013) publicly describes "leases" to solve both stampedes and stale sets; mentioning it is a bonus, not required.

### Worked example
A product page service serves 20,000 read QPS at peak. The product DB comfortably handles about 2,000 reads/s with headroom. Catalog: 1M products x 2 KB = 2 GB.
- Required hit ratio: DB load = 20,000 x (1 - h) ≤ 2,000, so h ≥ 90%.
- Sizing: 80/20 rule says 20% of products get 80% of reads. Caching the hot 20% is 400 MB; the whole catalog is only 2 GB, so just cache everything in a small Redis cluster (with replicas) and expect 95%+ hits.
- Pattern: cache-aside, TTL 10 minutes plus 0-60 s of random jitter, delete on product update.
- Flash sale: one product gets 50,000 QPS. That is 50,000 x 2 KB = 100 MB/s (800 Mbps) on one Redis shard, close to a 1 Gbps NIC and a big share of one node's ops. Add an in-process L1 cache with a 2 s TTL: with 50 app servers, Redis now sees about 50 x 0.5 = 25 requests/s for that key. Cost: price changes appear up to 2 s late, which you state and accept (checkout re-reads the price from the DB).

### Common mistakes
- Saying "add a cache" without the pattern, the TTL, or what happens on a write.
- Updating the cache on write instead of deleting (race leaves permanent stale data).
- Write-back for data you cannot lose (orders, payments).
- No TTL at all, so one bug leaves stale data forever.
- Ignoring the cold start: a restarted cache sends 100% of traffic to a DB sized for 10%.
- Caching per-user data under a key that doesn't include the user ID.
- Treating the cache as the source of truth.

### Follow-ups you will get
- **"The Redis cluster goes down."** DB gets full load: rate-limit or shed non-critical reads, circuit breaker, replicas with automatic failover, warm-up before full traffic.
- **"A celebrity key gets 1M QPS."** L1 in-process cache plus key replication across shards.
- **"How stale can data be?"** Name the TTL, explain which reads must bypass the cache (checkout, balances).
- **"Why not write-through everywhere?"** Slower writes and caches data nobody reads.
- **"How do you invalidate across regions?"** Publish invalidation events on a stream that each region's cache consumes; accept a short window.
- **"How big should the cache be?"** Hot set from 80/20 times object size, plus replication factor and ~30% overhead.
- **"LRU or LFU?"** LRU for recency traffic, LFU when a stable popular set exists and scans would pollute LRU.

### Practice it
30 minutes:
1. (10 min) For a Twitter-like profile endpoint, write the cache-aside read and write paths as 6-8 lines of pseudocode, including delete-on-write and TTL with jitter.
2. (10 min) Size it: 200M users, 1 KB profile, 30,000 read QPS, DB capacity 3,000 reads/s. Required hit ratio? Cache memory for the hot 20%?
3. (10 min) For each failure mode (stampede, avalanche, penetration, hot key), write one sentence: cause, symptom, fix.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-03 -->
## Building Block: SQL vs NoSQL, Replication, Sharding & Consistent Hashing

### What the interviewer is scoring
- **Storage choice driven by access patterns:** you say what queries you run, then pick the database.
- **Replication:** you know how data is copied, what replication lag does to reads, and what happens on leader failure.
- **Sharding:** you choose a shard key with a reason and spot hot partitions.
- **Consistent hashing:** you can explain why `hash(key) % N` hurts when N changes and what virtual nodes fix.
- **CAP / PACELC:** you use them to justify a choice, not to recite definitions.
- **Strong vs weak:** weak says "NoSQL because it scales." Strong says "orders need transactions and are queried by user, so Postgres sharded by user_id; the merchant view gets an async copy keyed by merchant_id."

### Learn it
#### Picking a store
| Type | Examples | Pick it when |
|---|---|---|
| Relational (SQL) | Postgres, MySQL | You need ACID transactions, joins, constraints: payments, orders, inventory, user accounts. Scales further than people think (read replicas, then sharding). |
| Key-value | Redis, DynamoDB | Lookups by one key at huge scale: sessions, URL mappings, feature flags. |
| Document | MongoDB, Firestore | Self-contained JSON-like records read as a whole, flexible schema: product catalogs, profiles. |
| Wide-column | Cassandra, HBase, Bigtable | Very high write throughput, data accessed by partition key + sorted clustering key: chat history, time-ordered events. |
| Time-series | InfluxDB, TimescaleDB | Metrics with timestamps, downsampling, retention. |
| Graph | Neo4j | Multi-hop relationship queries (friends of friends, fraud rings). |
| Search | Elasticsearch | Full-text search, filtering, ranking. Usually a secondary index, not the source of truth. |
| Object store | S3, GCS | Large blobs (images, video, files). Store the key in a DB. |

Rough single-node numbers (state them as assumptions): a well-tuned Postgres/MySQL server handles low thousands to around 10k simple writes/s and many more reads; a few TB per node is comfortable.

#### Replication
- **Leader-follower:** all writes go to the leader, which streams changes to followers; reads can go to followers. Async replication means **replication lag** (usually ms, sometimes seconds), so a user can write and then not see their own write. Fixes: read-your-writes by sending that user's reads to the leader for a few seconds after a write, or by tracking the write's log position. Failover: promote a follower; with async replication, the last few writes can be lost, and a stale old leader coming back can cause **split brain** (fence it off).
- **Multi-leader:** each region has a leader accepting writes; good for multi-region writes and offline clients. You must resolve **conflicts**: last-write-wins (loses data), merge functions, or CRDTs.
- **Leaderless (Dynamo style):** clients write to N replicas and wait for W acks; read from R replicas and take the newest. If **W + R > N**, every read set overlaps every write set, so a read sees at least one copy of the latest acknowledged write. Common: N=3, W=2, R=2. W=1, R=1 is fast but may read stale data.

#### Sharding (partitioning)
- **Hash sharding:** shard = hash(key). Even spread, but range queries hit every shard.
- **Range sharding:** shard by key ranges (A-F, G-M). Range scans are efficient, but sequential keys (timestamps, auto-increment IDs) send all new writes to the last shard.
- **Directory/lookup sharding:** a table maps tenant -> shard. Flexible (move a big tenant alone), but the directory is one more critical component.
- **Choosing the key:** use the field that almost every query filters by (user_id for "my orders", chat_id for "messages in this chat"). Queries by other fields become scatter-gather or need a secondary index (local per shard, or a separate global index updated asynchronously).
- **Hot partitions:** a celebrity, a mega-tenant, or "today" in a time-ranged key. Fixes: add a random suffix (salting) to spread writes and merge on read, composite keys like `(user_id, month)`, or isolate the giant tenant.

#### Consistent hashing
With `hash(key) % N`, going from 4 to 5 servers remaps about 80% of keys (a key stays only if its hash gives the same remainder for both N), which empties caches and forces huge data moves. Consistent hashing places servers and keys on a ring (0 to 2^32 - 1); a key belongs to the first server clockwise. Adding a server moves only about 1/N of the keys, from its neighbor. With few servers the arcs are uneven, so each physical server gets many **virtual nodes** (often 100-256) scattered around the ring: load evens out, and a stronger machine can take more vnodes. A common practical alternative: a fixed number of logical shards (say 1,024) mapped to physical machines by a table; you move whole logical shards.

#### CAP and PACELC
- **CAP:** during a network **P**artition you choose **C**onsistency (refuse some requests) or **A**vailability (answer with possibly stale data). Partitions are not optional, so the real choice is C vs A when one happens.
- **PACELC:** **E**lse (no partition), you trade **L**atency vs **C**onsistency, because synchronous replication costs round trips.
- Commonly cited examples: Cassandra and DynamoDB default to PA/EL with tunable consistency (DynamoDB offers strongly consistent reads as an option); Google Spanner is PC/EC, using synchronized clocks (TrueTime) as publicly described in its paper.
- Interview use: "Payments and inventory pick C; likes, feeds, and presence pick A."

### Worked example
An e-commerce orders service: 10M orders/day, 1 KB per order row with items.
- Writes: 10M / 100,000 s ≈ 116/s, peak x3 ≈ 350/s. One Postgres leader handles this easily.
- Storage: 10 GB/day, 3.65 TB/year, about 18 TB in 5 years (before indexes and replicas). That outgrows a comfortable single node, so plan sharding by year 2.
- Queries: "my orders" (by user_id, 90% of reads), "merchant dashboard" (by merchant_id), "order by order_id".
- Shard key: **user_id**, hash-sharded into 1,024 logical shards on 8 physical nodes. Embed the shard number in the order_id so lookups by order_id go straight to the right shard.
- Merchant view: a CDC stream (change data capture) feeds a separate store keyed by merchant_id; it is seconds behind and that is fine for a dashboard.
- Each shard: 1 leader + 2 followers across zones, semi-synchronous replication to one follower so an acknowledged order survives a leader crash.

### Common mistakes
- Picking NoSQL "for scale" for data that needs multi-row transactions (money, inventory).
- Sharding on a key no query uses, making every read scatter-gather.
- Auto-increment or timestamp range sharding, which sends every new write to one shard.
- Reading from async followers right after a write and not addressing read-your-writes.
- Using `% N` hashing and then proposing to add nodes casually.
- Reciting "CAP: pick 2 of 3" instead of "during a partition, choose C or A."
- Sharding a 50 GB dataset that one node (plus replicas) handles.

### Follow-ups you will get
- **"One shard gets 10x the traffic."** Identify the hot key; salt it, split the logical shard, or isolate that tenant.
- **"The leader dies."** Followers elect a new leader (Raft/managed failover); some async writes may be lost unless at least one follower is synchronous.
- **"How do you add a node with no downtime?"** Move logical shards: copy, catch up via replication log, flip routing, delete old copy.
- **"How do you query by a non-shard-key field?"** Global secondary index maintained asynchronously, or a search index fed by CDC.
- **"What does W=1, R=N buy you?"** Fast writes, slow but consistent reads; pick per workload.
- **"Cross-shard transaction?"** Avoid by choosing the shard key; otherwise two-phase commit (slow, blocking) or a saga with compensations.
- **"Is your system CP or AP?"** Answer per data type, not for the whole system.

### Practice it
40 minutes:
1. (10 min) For 5 data types (chat messages, user accounts, product catalog, metrics, friend graph) pick a store and write one sentence of justification each.
2. (10 min) For the chat messages, choose a partition key and sort key; name the hot partition risk and its fix.
3. (10 min) Draw a ring with 3 nodes, add a 4th, and show which keys move. Then redo with 4 vnodes per node.
4. (10 min) Explain W + R > N with N=3 using a specific write and two possible reads.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-04 -->
## Building Block: Message Queues, Event Streams & Async Backpressure

### What the interviewer is scoring
- You know **when to go async**: slow work (emails, transcoding), bursty work, or work several services react to.
- You pick a **work queue** or an **event log** with a reason, not by brand name.
- You state the **delivery semantics** and make consumers **idempotent**.
- You handle failure: retries with backoff and jitter, a dead-letter queue, poison messages.
- You can explain **backpressure**: what happens when producers outrun consumers.
- **Strong vs weak:** weak says "put it in Kafka." Strong says "SQS work queue, at-least-once, consumers dedupe on job_id, 5 attempts with jittered backoff then DLQ, autoscale workers on queue depth."

### Learn it
#### Work queue vs event log
| | Work queue (SQS, RabbitMQ) | Partitioned event log (Kafka, Kinesis) |
|---|---|---|
| Model | Each message goes to **one** consumer, then is deleted after ack | Messages are appended to partitions and **kept** for a retention period (Kafka's default is 7 days) |
| Consumers | Competing workers share the queue | Each consumer group reads every message and tracks its own offset; many groups read independently |
| Replay | No (once acked, gone) | Yes, reset the offset |
| Ordering | Best effort (SQS standard) or per group (SQS FIFO) | Strict **within a partition** |
| Parallelism | Add workers freely | Max active consumers per group = number of partitions |
| Use for | Background jobs: send email, resize image, call a slow API | Event streams many systems consume: order events to billing, analytics, search index; CDC; activity logs |

**Pub/sub fan-out** without a log: a topic (SNS, Google Pub/Sub) copies each message to several subscriber queues.

**Ordering:** if events for one entity must be in order (order created -> paid -> shipped), use the entity ID as the partition key so they land in the same partition. Global ordering across all events requires a single partition, which caps throughput; you almost never need it.

#### Delivery semantics
- **At-most-once:** ack before processing. A crash loses the message. OK for metrics sampling.
- **At-least-once:** process, then ack. A crash after processing but before the ack causes **redelivery**, so duplicates happen. This is the default you design for.
- **Exactly-once:** true end-to-end exactly-once across systems is not something you get for free. Kafka offers transactions for read-process-write within Kafka; SQS FIFO deduplicates within a 5-minute window. In practice you build **effectively-once** = at-least-once delivery + **idempotent consumers**.

**Idempotent consumer techniques:**
- A `processed_messages(message_id PRIMARY KEY)` table written in the same DB transaction as the side effect; a duplicate hits the unique constraint and is skipped.
- Natural idempotency: `SET status = 'SHIPPED'` is safe to repeat; `balance = balance + 10` is not, so key it by a transaction ID.
- Pass an idempotency key to downstream APIs (payment providers support this).

#### Retries, backoff, DLQ
- Retry transient failures (timeouts, 503) with **exponential backoff**: delay = base x 2^attempt, capped (for example base 100 ms, cap 30 s).
- Add **jitter** so thousands of clients don't retry in lockstep: "full jitter" = random(0, min(cap, base x 2^attempt)). AWS's architecture blog publicly describes this.
- Don't retry permanent errors (400, validation failures).
- After N attempts (often 3-5), move the message to a **dead-letter queue** and alert. A **poison message** (one that always crashes the consumer) would otherwise block a partition or loop forever. Fix the bug, then **redrive** the DLQ.
- In SQS, the **visibility timeout** hides a message while a worker processes it; if the worker doesn't ack in time, the message reappears. Set it longer than the worst-case processing time.

#### Backpressure
When producers are faster than consumers, something must give. Options, in order of preference:
1. **Buffer** in a durable queue (the main point of a queue: absorb bursts).
2. **Scale consumers** on queue depth or consumer lag (the number one metric to alert on).
3. **Slow producers:** bounded queues block or reject (HTTP 429/503 with Retry-After).
4. **Shed load:** drop or defer low-priority work (marketing emails before OTPs).

**Little's Law:** items in the system L = arrival rate λ x time in system W. Use it to size workers: concurrency needed = throughput x processing time.

Planning number (rule of thumb, varies with message size and hardware): one Kafka partition handles on the order of 10 MB/s of writes; size partition count from the target throughput and the consumer parallelism you want.

### Worked example
Thumbnail generation: 2M uploads/day ≈ 23/s average, normal peak 100/s, and a viral event bursts to 1,000/s for 5 minutes. Each job takes 2 s of one CPU core.
- Steady peak concurrency (Little's Law): 100/s x 2 s = 200 jobs in flight. With 8-core workers that is 25 workers.
- The burst: 1,000/s for 300 s = 300,000 jobs. With 25 workers you process 100/s, so the backlog grows by 900/s to about 270,000.
- If autoscaling doubles workers to 50 (200/s) while arrivals return to 100/s, the backlog drains at a net 100/s: about 45 minutes. Good enough for thumbnails? Say so explicitly: "Users see a placeholder for up to 45 minutes in a viral burst; if that's unacceptable, scale to 100 workers and it drains in about 9 minutes."
- Semantics: SQS standard, at-least-once. Output path is `thumbs/{image_id}_{size}.jpg`, so re-processing a duplicate overwrites the same file: naturally idempotent.
- Failures: visibility timeout 30 s (15x the job time), 5 attempts with jittered backoff, then DLQ with an alarm when DLQ depth > 0.

### Common mistakes
- Claiming exactly-once delivery without explaining how duplicates are handled.
- Non-idempotent consumers (incrementing balances or sending emails on every redelivery).
- Retrying immediately in a tight loop with no backoff or jitter, creating a retry storm.
- No DLQ, so one poison message blocks a Kafka partition forever.
- Using Kafka for a simple job queue that needs per-message acks and no replay (or SQS when five teams need to replay the same events).
- Expecting global ordering while also wanting 100 partitions of parallelism.
- Not monitoring consumer lag.

### Follow-ups you will get
- **"Consumers crash mid-message."** Message becomes visible again (or offset is not committed), gets redelivered; idempotency makes that safe.
- **"Consumers fall hours behind."** Scale on lag, add partitions (for future keys), shed low-priority work, check for a slow downstream.
- **"You need events for one user in order."** Partition by user_id; one consumer per partition processes sequentially.
- **"The queue itself goes down."** Managed queues replicate across zones; producers buffer locally briefly or fail the request; use the outbox pattern so DB writes and events don't diverge.
- **"How do you guarantee a DB write and its event both happen?"** Transactional outbox: write the event row in the same transaction, a relay publishes it.
- **"10x traffic?"** Partitions and workers scale horizontally; check the downstream DB each consumer writes to.
- **"When would you NOT use a queue?"** When the user needs the answer in the same request (reads, synchronous validation).

### Practice it
30-40 minutes:
1. (10 min) For 4 tasks (send welcome email, update search index on product change, charge a card, record page views) choose: synchronous, work queue, or event log. Justify each in one line.
2. (10 min) Write pseudocode for an idempotent consumer that credits a user's account, including the dedupe table and the transaction.
3. (10 min) Redo the thumbnail math for a burst of 3,000/s for 10 minutes with 5 s jobs. How many workers drain it within 30 minutes?
4. (5 min) Explain full jitter to an imaginary interviewer in 3 sentences.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-05 -->
## Building Block: Back-of-the-Envelope Estimation Cheat Sheet

### What the interviewer is scoring
- **Speed and sanity:** you turn DAU into QPS, storage, bandwidth and cache size in about 4 minutes with round numbers.
- **Stated assumptions:** "Assume 100M DAU, 10 reads and 1 write per user per day, 1 KB per post." Interviewers care more about clear assumptions than exact values.
- **Using the result:** the numbers must change your design ("1,200 write QPS fits one DB leader; 120 TB doesn't fit one node, so we shard").
- **Strong vs weak:** weak spends 10 minutes on long division or skips estimation entirely. Strong rounds aggressively, writes 4-5 lines, and draws one conclusion from each.

### Learn it
#### Time conversions
- 1 day = 86,400 s ≈ **10^5 s** (round up to keep the math easy; you slightly underestimate QPS, so add margin through the peak factor).
- 1 month ≈ 2.5 million s; 1 year ≈ 3 x 10^7 s.
- **1M requests/day ≈ 12 QPS. 100M/day ≈ 1,200 QPS. 1B/day ≈ 12,000 QPS.**
- **Peak = 2-3x average** for most consumer apps (higher for event-driven spikes: flash sales, sports).

#### Size conversions
- 1 KB x 1M = 1 GB. 1 KB x 1B = 1 TB. 1 MB x 1M = 1 TB. 1 MB x 1B = 1 PB.
- Typical sizes (assumptions to state): a tweet-like text row 300 B - 1 KB; a user row 1 KB; a compressed photo 200 KB - 2 MB; one minute of 1080p video roughly 50-100 MB at common bitrates; an ID 8 bytes; a UUID 16 bytes; a timestamp 8 bytes.
- Bandwidth: bytes/s x 8 = bits/s. 100 MB/s = 800 Mbps.

#### Latency numbers (orders of magnitude)
| Operation | Approx. latency |
|---|---|
| L1 cache reference | ~1 ns |
| Main memory (RAM) reference | ~100 ns |
| Read 1 MB sequentially from RAM | ~250 us (tens of us on modern hardware) |
| SSD random read | ~100 us |
| Round trip within the same datacenter | ~0.5 ms |
| Redis GET over the network (same DC) | ~0.5-1 ms |
| Disk (HDD) seek | ~10 ms |
| Round trip US <-> Europe | ~80-150 ms |
| Round trip California <-> Netherlands <-> California | ~150 ms |

Takeaways: memory is ~1,000x faster than SSD, a network hop inside a DC costs about as much as a few SSD reads, and **cross-continent round trips dominate** everything, which is why you use CDNs and regional deployments and avoid chatty cross-region calls.

#### Rough capacity per machine (planning assumptions, say them out loud)
- Stateless app server: ~1,000 - 10,000 simple RPS (depends heavily on work per request).
- Redis node: on the order of 100k simple ops/s.
- Relational DB leader: low thousands to ~10k simple writes/s.
- Server NIC: 10 Gbps common in data centers.
- RAM per cache node: 64-256 GB.

#### The formulas
1. **QPS** = DAU x actions per user per day / 10^5. Do reads and writes separately; the read:write ratio drives the design.
2. **Peak QPS** = QPS x 2-3.
3. **Storage per day** = writes/day x bytes per write. **5-year storage** = per day x 365 x 5 (≈ x 1,800), then x 3 for replication if asked.
4. **Bandwidth** = QPS x response size (egress) or write QPS x upload size (ingress).
5. **Cache size (80/20)** = 20% of the daily read data (20% of items serve 80% of reads). Equivalently, cache the hot 20% of the unique items read per day.
6. **Servers** = peak QPS / per-server capacity, plus headroom (and +1 zone).

### Worked example
Photo-sharing app. Assumptions (said out loud): 100M DAU; each user views 50 photos/day and uploads 0.1 photos/day; a photo is 500 KB after compression plus a 1 KB metadata row; 3 thumbnail sizes add 100 KB total.
- **Write QPS:** 100M x 0.1 = 10M uploads/day / 10^5 = **100 QPS**, peak 300. One metadata DB leader handles this.
- **Read QPS:** 100M x 50 = 5B views/day / 10^5 = **50,000 QPS**, peak 150,000. Read:write = 500:1, so the design is about the read path: CDN plus cache.
- **Storage/day:** 10M x 600 KB = 6 TB/day of blobs; 10M x 1 KB = 10 GB/day of metadata.
- **5 years:** 6 TB x 1,800 ≈ 11 PB of blobs (object storage, not a DB); metadata ≈ 18 TB (shard it).
- **Egress:** 150,000 peak x ~100 KB (the feed shows a medium thumbnail) = 15 GB/s ≈ 120 Gbps: only a CDN serves this.
- **Metadata cache:** daily read metadata = 5B x 1 KB = 5 TB of reads, but many repeat the same photos. Say unique photos viewed per day ≈ 500M; 20% hot = 100M x 1 KB = 100 GB: a small Redis cluster.
- Conclusions you say: "Writes are tiny, reads are huge: CDN for blobs, Redis for metadata, metadata DB sharded by photo_id or user_id within 2 years, object storage for 11 PB."

### Common mistakes
- Skipping estimation or doing it and never using the result.
- Doing exact arithmetic (86,400) instead of 10^5 and losing 3 minutes.
- Forgetting the peak factor, or the read:write split.
- Mixing bits and bytes in bandwidth (off by 8x).
- Estimating storage without the 5-year horizon or replication.
- Sizing a cache to "all data" when the hot set is a small fraction.
- Unstated assumptions, so the interviewer can't follow or correct you.

### Follow-ups you will get
- **"Where did 10 actions per user come from?"** It's an assumption; give a reason and offer to adjust.
- **"What's the peak, not the average?"** 2-3x, more for known events; size servers for peak.
- **"How many servers?"** Peak QPS / per-server assumption, plus headroom and a zone.
- **"Does it fit in memory?"** Hot set vs RAM per node; if not, shard the cache.
- **"What dominates cost?"** Usually storage for media apps and egress bandwidth; CDN and tiered storage fix both.
- **"Grow 10x?"** Re-multiply, then name what breaks first (usually the DB or one hot shard).

### Practice it
30 minutes, timer on, 4 minutes per problem, written in 5 lines each:
1. URL shortener: 100M new URLs/month, 100:1 read:write, 500 B per row, 5 years.
2. Chat app: 500M DAU, 40 messages sent per user per day, 100 B per message.
3. Video platform: 500 hours uploaded per minute, stored in 4 renditions averaging 1 GB per hour each.
4. Ride sharing: 1M active drivers sending a location every 4 s.
5. Notifications: 1B notifications/day, 5x peak during morning campaigns.
6. Check each against the formulas above, then write one design conclusion per problem.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-06 -->
## Design a Distributed Rate Limiter

### What the interviewer is scoring
- **Scoping:** limit by what key (user, IP, API key), which rules, and what the client sees when limited.
- **Algorithm choice with trade-offs:** you compare at least three algorithms and pick one for a reason (burst tolerance, memory, accuracy).
- **Correctness under concurrency:** you spot the read-modify-write race across many gateways and fix it atomically.
- **Latency and availability:** the limiter sits on every request, so it must add ~1 ms and must not take the API down when it fails.
- **Strong vs weak:** weak gives one algorithm in a single process. Strong compares algorithms, uses Redis with a Lua script, sizes Redis, and decides fail-open vs fail-closed per endpoint.

### Learn it
#### Requirements
- Functional: enforce rules like "100 requests/minute per API key" or "5 login attempts/15 minutes per IP"; different limits per endpoint and plan tier; limited requests get **HTTP 429 Too Many Requests** with a **Retry-After** header; rules change without redeploy.
- Non-functional: adds ≤ 1-2 ms p99; works across dozens of gateway instances; highly available; small inaccuracy is acceptable for general API limits.

#### Estimate
- Assume 1M requests/s at peak across all gateways and 10M active keys.
- Token bucket state per key: tokens + last refill timestamp + key name ≈ 100 B with overhead. 10M x 100 B = **1 GB**: fits in Redis easily (replicate it).
- Ops: 1 Redis call per request = 1M ops/s. At ~100k ops/s per node, about 10-20 shards, partitioned by the rate-limit key.

#### API
- Internal: `checkLimit(key, ruleId) -> {allowed, remaining, resetAt}`.
- Response headers: `429`, `Retry-After: 12`, plus the common (non-standard) `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`. An IETF draft standardizes `RateLimit` headers; mentioning it is optional.
- Rules stored as config: `{endpoint: "POST /charges", tier: "free", limit: 100, window: 60s}`, pushed to gateways and cached locally.

#### Algorithms
| Algorithm | How | Pros | Cons |
|---|---|---|---|
| Token bucket | Bucket holds up to C tokens, refills at R/s; each request takes 1 | Allows short bursts up to C, 2 numbers per key, smooth average | Two parameters to tune |
| Leaky bucket | Requests enter a queue that drains at a fixed rate | Perfectly smooth output | Queued requests add latency; bursts get delayed or dropped |
| Fixed window counter | `INCR count:{key}:{minute}` with expiry | Simplest, 1 counter | Boundary burst: 100 at 0:59 and 100 at 1:00 = 200 in 2 s |
| Sliding window log | Sorted set of request timestamps; drop those older than the window | Exact | Memory O(limit) per key; expensive at high limits |
| Sliding window counter | Current count + previous window count x overlap fraction | Close to exact with 2 counters | Approximate (assumes even spread in the previous window) |

Sliding window counter estimate: `count = curr + prev x (1 - elapsed_in_curr / window)`. Stripe has publicly described using token buckets in Redis; Cloudflare has publicly described the sliding window counter. **Default pick: token bucket** (burst-friendly and cheap), or sliding window counter if you want a strict "N per minute."

#### Architecture
```
Client -> LB -> API Gateway (rate limit middleware) ---allowed---> Services
                     |  1 Lua call per request              \
                     v                                         -> 429 + Retry-After
              Redis Cluster (sharded by limit key, replicas)
                     ^
              Rules config service -> pushed and cached in gateways
```

#### Deep dive 1: the race and the Lua fix
Two gateways read `tokens = 1` at the same time, both allow, both write 0: you let 2 requests through. Fix: do read, refill, decide, and write in **one atomic Redis operation**. Redis runs a Lua script without interleaving other commands:
```
-- KEYS[1]=bucket, ARGV: capacity, refill_per_sec, now_ms, ttl_ms
local capacity, rate = tonumber(ARGV[1]), tonumber(ARGV[2])
local now, ttl_ms = tonumber(ARGV[3]), tonumber(ARGV[4])
local b = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens = tonumber(b[1]) or capacity
local ts = tonumber(b[2]) or now
tokens = math.min(capacity, tokens + (now - ts) / 1000 * rate)
local allowed = tokens >= 1
if allowed then tokens = tokens - 1 end
redis.call('HSET', KEYS[1], 'tokens', tokens, 'ts', now)
redis.call('PEXPIRE', KEYS[1], ttl_ms)
return {allowed and 1 or 0, tokens}
```
Pass `now` from the gateway or use Redis `TIME` to avoid clock skew between gateways. For a fixed window, `INCR` + `EXPIRE` is already atomic enough.

#### Deep dive 2: placement and latency
- Put it in the **API gateway** or a sidecar, never trust the client. Per-service limits can live in middleware.
- One Redis round trip (~0.5-1 ms) is acceptable. For extreme QPS, use a **local token cache**: each gateway grabs a batch of tokens (say 10) from Redis and spends them locally, trading accuracy for fewer calls.

#### Deep dive 3: failure modes
- **Redis down or slow:** use a short timeout (5-10 ms). **Fail open** (allow) for general APIs so a limiter outage doesn't become a full outage, optionally falling back to a coarse in-memory per-gateway limit. **Fail closed** for abuse-sensitive endpoints: login, OTP sends, password reset, expensive AI calls.
- **Hot key:** one API key at 100k RPS hammers one shard; use local batching for that key.
- **Multi-region:** enforce per region (limit / number of regions) or accept async sync; global exactness costs cross-region latency on every request.

### Worked example
- **0-5 min (requirements):** "Is this per user, per IP, or per API key? Server-side, I assume. Hard limits or soft? What should a limited client get? I'll assume 429 with Retry-After, rules per endpoint and tier, under 2 ms overhead, and approximate accuracy is OK for general APIs."
- **5-9 (estimate):** "1M RPS, 10M active keys, about 100 bytes each, so 1 GB of state. 1M Redis ops/s means roughly 10-20 shards."
- **9-15 (API and data):** "Internally `checkLimit(key, rule)`. Externally 429 plus Retry-After and remaining headers. Redis key `rl:{apiKey}:{ruleId}` holding tokens and last refill time, with a TTL."
- **15-30 (high level):** Draw the diagram. "I'll compare token bucket, fixed window, and sliding window. Fixed window allows 2x bursts at the boundary. I'll pick token bucket because our API clients are bursty and it's 2 numbers per key."
- **30-45 (deep dives):** "The dangerous part is concurrency: two gateways reading the same count. I'll make the check one Lua script so Redis executes it atomically." Then: "If Redis times out after 10 ms, we fail open for normal endpoints and fail closed for login and OTP." Close with multi-region and hot keys.

### Common mistakes
- Storing counters in each gateway's memory, so a user with 20 gateways gets 20x the limit.
- GET then SET without atomicity.
- Not knowing the fixed window boundary problem.
- Sliding window log for a 10,000/hour limit (huge sorted sets per key).
- No answer for "Redis is down."
- Forgetting the response contract (429, Retry-After), so clients retry blindly.
- Rate limiting on the client.

### Follow-ups you will get
- **"10x traffic."** More Redis shards by key, local token batching, keep the script O(1).
- **"Redis is down."** Short timeout; fail open plus coarse local limits, fail closed on sensitive endpoints.
- **"One customer is a hot key."** Local batch tokens for that key or a dedicated shard.
- **"Clocks differ between gateways."** Use Redis `TIME` or a monotonic timestamp source in the script.
- **"Limit across regions?"** Per-region budgets; exact global limits need a cross-region round trip.
- **"Different limits for paid tiers?"** Rule lookup by tier, cached in the gateway, updated by config push.
- **"Throttle instead of reject?"** Leaky bucket queue, or return Retry-After and let clients back off with jitter.

### Practice it
40 minutes:
1. (10 min) Write requirements and the estimate for a limiter protecting a public API at 200k RPS with 2M keys.
2. (10 min) Implement token bucket and sliding window counter in your language as single-process functions with a fake clock; test the boundary burst case.
3. (10 min) Rewrite the token bucket as the Redis Lua script above from memory.
4. (10 min) Say the fail-open vs fail-closed argument for 3 endpoints: `GET /feed`, `POST /login`, `POST /sms/send`.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-07 -->
## Design a URL Shortener (TinyURL)

### What the interviewer is scoring
- Clear scope: create, redirect, optional custom alias, expiry, analytics.
- Estimation that sizes the **code length** and shows the read-heavy ratio.
- **Key generation:** you compare counter/Snowflake, hashing, and a Key Generation Service with real trade-offs (collisions, coordination, guessability).
- **301 vs 302** and what it means for analytics.
- A cached, sharded read path, with analytics kept off the redirect's critical path.
- **Strong vs weak:** weak says "MD5 the URL" and stops. Strong shows 62^7 = 3.5 trillion codes, picks a key strategy, explains collisions, chooses 302 because analytics matters, and caches redirects.

### Learn it
#### Requirements
- Functional: `shorten(longUrl, customAlias?, expiresAt?) -> shortUrl`; `GET /{code}` redirects; optional per-link click stats.
- Non-functional: redirect latency p99 < 50 ms server-side; redirects highly available (a broken link is visible everywhere); 100:1 read:write; codes shouldn't be trivially enumerable (nice to have).

#### Estimate
- Writes: 100M new URLs/month / 2.5M s ≈ **40/s**. Reads at 100:1 ≈ **4,000/s**, peak ~12,000/s.
- 5 years: 100M x 60 = 6B URLs x 500 B = **3 TB**. Fits a sharded KV store easily.
- Code length: base62 (a-z, A-Z, 0-9). 62^6 ≈ 57 billion, 62^7 ≈ **3.5 trillion**. 7 characters gives ~500x headroom over 6B.
- Cache: reads/day ≈ 400M; links are heavily skewed. Cache the hottest ~20M links x 500 B = **10 GB** of Redis.

#### API
```
POST /api/v1/urls        {long_url, custom_alias?, expires_at?}  -> 201 {code, short_url}
GET  /{code}             -> 302 Location: {long_url}  (404 if unknown, 410 if expired)
GET  /api/v1/urls/{code}/stats -> {clicks, by_day, by_country}
```
#### Data model
`urls(code PK, long_url, user_id, created_at, expires_at)`. Access is always by code, so a KV store (DynamoDB, Cassandra) or Postgres sharded by `hash(code)` both work. Clicks go to a separate analytics store.

#### Architecture
```
Client --GET /aB3xK9q--> CDN/edge (optional) -> LB -> Redirect service --hit--> Redis
                                                          | miss
                                                          v
                                                    URL store (sharded KV)
                                                          |
                            click event (async) --> Kafka --> aggregator --> analytics DB
Client --POST--> LB -> Create service -> Key Generation Service / ID generator -> URL store
```

#### Deep dive 1: generating the code
| Strategy | How | Pros | Cons |
|---|---|---|---|
| Base62 of a counter | Global counter -> base62 | No collisions, short codes | Counter is a coordination point; sequential codes are guessable. Fix: each server leases a range of 1M IDs from a DB/ZooKeeper; optionally scramble with a reversible permutation |
| Snowflake-style ID | 64-bit: 41 bits ms timestamp, 10 bits machine, 12 bits sequence (4,096/ms per machine) | No central coordination per request | Base62 of 64 bits is up to 11 chars, longer than needed |
| Hash + collision retry | First 7 base62 chars of SHA-256(long_url) | Same URL gives same code (dedupe) | Collisions grow with size; every create needs a DB check, retry with a salt; conditional insert (`PUT if not exists`) to handle races |
| Key Generation Service | Pre-generate random unique 7-char keys offline into a table; app servers fetch batches of 1,000 into memory | Fast, random, no collision check at write time | Extra service; keys in a crashed server's batch are lost (fine, the space is huge); KGS needs replication |

A good answer: "KGS or range-leased counter with scrambling. Custom aliases are inserted with a conditional write and fail if taken."

#### Deep dive 2: 301 vs 302
- **301 Moved Permanently:** browsers cache the redirect, so repeat clicks never reach you. Less load, but **you lose analytics** and can't change or expire the target for those users.
- **302 Found (or 307):** every click hits your service, so you count it and can change the destination. More load, handled by caching.
- Pick 302 when analytics or editable links matter (the usual case), 301 when you only want to minimize load.

#### Deep dive 3: read path and scaling
- Redis cache-aside on `code -> long_url`, LRU, TTL of hours; negative-cache unknown codes for 60 s to stop scanning bots from hitting the DB.
- Optionally cache redirects at the CDN with a short `Cache-Control`; then count clicks from CDN logs.
- Shard the store by `hash(code)` for even spread; 3 replicas.
- Analytics: the redirect service emits `{code, ts, country, referrer}` to Kafka and returns immediately; a stream job aggregates into an OLAP store. The redirect must never wait on analytics.
- Expiry: check `expires_at` on read; a background job deletes expired rows.

### Worked example
- **0-5:** "Core flows are shorten and redirect. Do we need custom aliases, expiry, and analytics? I'll assume yes to all three, analytics can lag by minutes. Read-heavy, around 100:1."
- **5-9:** "100M creates a month is about 40 writes/s and 4,000 reads/s. 6B URLs over 5 years at 500 bytes is 3 TB. 62^7 is 3.5 trillion, so 7 characters is plenty."
- **9-15:** "POST /api/v1/urls returns the code; GET /{code} returns a 302. The table is code to long_url plus owner and expiry. Access is purely by key, so a KV store sharded by code."
- **15-30:** Draw the diagram. "Reads go LB, redirect service, Redis, then the store on a miss. Writes get a key from the KGS. Click events go to Kafka asynchronously."
- **30-45:** "Let me compare key strategies..." (table above). "I'm choosing 302 because analytics is a requirement; caching makes the extra load cheap." "If Redis dies the KV store handles 12k reads/s with replicas, so we degrade gracefully." Close with abuse: rate-limit creates, scan long URLs against a malware list.

### Common mistakes
- No collision handling for hashing, or a non-atomic "check then insert."
- A single global counter with no plan for its failure or throughput.
- Choosing 301 and then promising click analytics.
- Writing analytics synchronously in the redirect path.
- Forgetting custom alias conflicts and expiry.
- Over-engineering: a 3 TB, 40 writes/s system doesn't need a custom distributed database.

### Follow-ups you will get
- **"Two users shorten the same URL."** Either dedupe via hash (same code) or give separate codes per user for separate stats; state the choice.
- **"The KGS goes down."** Servers hold batches in memory; KGS is replicated; fall back to range-leased counters.
- **"A link goes viral (hot key)."** Cached in Redis, in-process cache, and CDN; it's read-only so replication is easy.
- **"Prevent enumeration?"** Random keys from KGS or a scrambled counter; rate-limit 404s per IP.
- **"10x writes?"** KGS batches scale; store shards by code; nothing global per request.
- **"Malicious URLs?"** Check against a safe-browsing list at create time and asynchronously re-scan.
- **"Delete or edit a link?"** Update the store, delete the cache key, which is easy with 302.

### Practice it
35 minutes:
1. (5 min) Write requirements and the estimate with the code-length math.
2. (10 min) Draw the architecture from memory.
3. (10 min) Fill the 4-row key generation table without looking.
4. (5 min) Write base62 encode for a 64-bit integer in your language.
5. (5 min) Explain 301 vs 302 out loud in under 45 seconds.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-08 -->
## Design a News Feed / Timeline (Twitter / Instagram)

### What the interviewer is scoring
- Scope: post, follow, home timeline, pagination, media. Ranking only if asked.
- Estimation that exposes the **fan-out** cost (posts x followers).
- The **push vs pull vs hybrid** trade-off, with the celebrity problem handled.
- A precomputed timeline cache and **cursor pagination**.
- Media through object storage and a CDN, never through the app servers.
- **Strong vs weak:** weak joins `posts` with `follows` on every feed load. Strong computes fan-out writes per second, chooses hybrid, caps the timeline cache, skips inactive users, and pages with a cursor.

### Learn it
#### Requirements
- Functional: create a post (text + images/video); follow/unfollow; load home timeline (newest first, 20 at a time); see a user's own profile posts.
- Non-functional: timeline load p99 < 300 ms; new posts appear in followers' feeds within a few seconds (eventual consistency OK); highly available; heavily read-skewed.

#### Estimate
- 300M DAU, 10 feed loads/day each = 3B/day ≈ **30,000 QPS**, peak ~90,000.
- 1 post per 5 users per day = 60M posts/day ≈ **600 writes/s**.
- Average 200 followers: fan-out = 60M x 200 = 12B timeline inserts/day ≈ **120,000/s**. That number is why fan-out strategy is the core question.
- Timeline cache: keep the latest 800 entries (post_id + author_id = 16 B) per active user ≈ 13 KB x 300M ≈ **4 TB** of Redis, spread over dozens of nodes. Twitter has publicly described keeping home timelines in Redis capped at about 800 entries.
- Media: 10% of posts have a 500 KB image = 3 TB/day into object storage.

#### API
```
POST /v1/media/upload-url           -> {upload_url (pre-signed), media_id}
POST /v1/posts {text, media_ids[]}  -> 201 {post_id}
GET  /v1/feed?cursor={post_id}&limit=20 -> {posts[], next_cursor}
POST /v1/users/{id}/follow, DELETE /v1/users/{id}/follow
```
#### Data model
- `posts(post_id, author_id, text, media_keys, created_at)`: post_id is a Snowflake-style time-ordered ID. Sharded by post_id; a per-author index (or a second table keyed by author_id) serves profile pages.
- `follows`: store both directions, `followers(user_id, follower_id)` and `following(user_id, followee_id)`, each partitioned by the first column (wide-column store or sharded SQL).
- Timeline cache: Redis sorted set or list `timeline:{user_id}` of post IDs, trimmed to 800.
- Post objects cached separately (`post:{id}`), so timelines hold only IDs.

#### Architecture
```
Client -> CDN (media) 
Client -> LB -> Post service -> Posts DB
                     | publish PostCreated
                     v
                   Kafka -> Fan-out workers -> (followers list) -> Timeline cache (Redis)
Client -> LB -> Feed service -> Timeline cache -> hydrate via Post cache / Posts DB
                     \-> merge recent posts from followed celebrities (pull)
Client -> pre-signed URL -> Object storage (S3) -> CDN
```

#### Deep dive 1: push, pull, hybrid
- **Fan-out-on-write (push):** on post, write the post ID into every follower's timeline. Reads are one cache lookup (fast). Costly for an account with 50M followers (50M writes per post, delayed delivery) and wasted on inactive followers.
- **Fan-out-on-read (pull):** at read time, fetch recent posts of everyone you follow and merge. Writes are cheap, reads are slow (hundreds of lookups per load).
- **Hybrid:** push for normal authors; for authors above a threshold (say 100k followers), skip fan-out and **merge their recent posts at read time**. Also skip fan-out to users inactive for 30+ days and rebuild their timeline on next login. Twitter has publicly described this kind of hybrid.

#### Deep dive 2: pagination
Offset pagination (`?page=3`) breaks when new posts arrive (duplicates and gaps) and gets slow at deep offsets. Use a **cursor**: the last post_id seen; the next page is "IDs less than the cursor." Time-ordered IDs make this a simple range read on the sorted set.

#### Deep dive 3: media and hydration
- Clients upload straight to object storage with a pre-signed URL; the app server never handles the bytes. An async job makes thumbnails/transcodes; the CDN serves them.
- Feed load: get 20 IDs from the timeline, then multi-get post objects and author profiles from cache (batched, parallel). Remove deleted posts at hydration time.
- Ranking (if asked): the timeline becomes a candidate set; a ranking service scores candidates with engagement features.

### Worked example
- **0-5:** "Text and image posts, follow, a reverse-chronological home feed, 20 per page. Ranking out of scope unless you want it. Feed freshness within a few seconds is fine."
- **5-9:** "300M DAU, 30k feed QPS, 600 posts/s. With 200 followers on average, fan-out is 120k timeline writes per second. That's the number to design around."
- **9-15:** Write the API and tables. "Timelines store only post IDs; posts are hydrated from a cache."
- **15-30:** Draw the diagram. "Posting writes the DB, emits an event, fan-out workers push the ID to followers' timelines in Redis. Reading is one Redis range read plus a batched hydrate."
- **30-45:** "Push breaks for celebrities: one post would be 50M writes. So hybrid: no fan-out above 100k followers, merged at read time. Inactive users are skipped. Pagination uses a post_id cursor. If a Redis timeline shard dies we rebuild timelines by pulling from the posts store, slower but correct."

### Common mistakes
- Computing the feed with a SQL join over follows and posts on every request.
- Pure push without handling celebrities, or pure pull without noting read cost.
- Storing full post objects in every follower's timeline (huge memory, painful edits/deletes).
- Offset pagination.
- Media bytes through app servers.
- Never quantifying fan-out writes per second.

### Follow-ups you will get
- **"A celebrity with 100M followers posts."** No fan-out; merged at read time from a hot, heavily cached celebrity-posts list.
- **"Timeline cache node dies."** Replicas; otherwise rebuild on read from posts of followees (pull) and repopulate.
- **"User deletes a post."** Remove from post store; filter at hydration; lazily clean timeline entries.
- **"User unfollows someone."** Filter at read time and clean asynchronously.
- **"10x users?"** More Redis shards by user_id, more fan-out workers on Kafka partitions; lower the celebrity threshold.
- **"Ranked feed?"** Pull candidates from timeline + other sources, score with a model, cache the ranked page briefly.
- **"Consistency: I posted and don't see it."** Insert the author's own post into their timeline synchronously (read-your-writes).

### Practice it
40 minutes:
1. (5 min) Redo the estimate for 500M DAU and 300 average followers.
2. (10 min) Draw the hybrid architecture from memory, including the celebrity merge.
3. (10 min) Write the feed read pseudocode: get IDs by cursor, merge celebrity posts, hydrate, return next_cursor.
4. (10 min) Answer "push or pull?" out loud in 90 seconds, with numbers.
5. (5 min) List 3 failure modes and your fix for each.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-09 -->
## Design a Chat System (WhatsApp / Messenger)

### What the interviewer is scoring
- Scope: 1:1 and group messaging, delivery and read receipts, presence, offline delivery, history across devices.
- **Real-time transport:** you choose persistent connections (WebSockets) and explain why polling doesn't fit.
- **Routing between stateful servers:** how a message on server A reaches a user connected to server B.
- **Ordering, ACKs and no lost messages**, including retries without duplicates.
- **Storage** for a huge, append-heavy, per-conversation workload.
- **Strong vs weak:** weak says "WebSocket to a server that writes to a DB." Strong explains the session registry, per-conversation ordering, client message IDs for dedupe, the sent/delivered/read ACK chain, push notifications for offline users, and the partition key for history.

### Learn it
#### Requirements
- Functional: 1:1 chat; groups (assume up to 500 members); sent/delivered/read receipts; online/last-seen presence; offline users get the message later plus a push notification; history syncs on every device.
- Non-functional: delivery under ~200-500 ms when both users are online in the same region; no message loss once the sender sees "sent"; messages in order within a conversation; highly available.

#### Estimate
- 500M DAU x 40 messages/day = 20B messages/day ≈ **200,000 msg/s**, peak ~600,000.
- Storage: ~100 B per message with metadata = 2 TB/day, about **3.6 PB in 5 years** before replication.
- Connections: assume 200M concurrent. Planning 100k connections per server (conservative; tuned servers hold more) means ~**2,000 chat servers**.

#### API
WebSocket frames (JSON or protobuf):
```
client -> server: SEND    {client_msg_id, conversation_id, body}
server -> client: ACK     {client_msg_id, message_id, server_ts}     // "sent" tick
server -> client: MESSAGE {message_id, conversation_id, sender_id, body}
client -> server: RECEIPT {message_id, type: DELIVERED | READ}
```
REST: `GET /v1/conversations/{id}/messages?before={message_id}&limit=50`, `POST /v1/conversations` (create group), `GET /v1/sync?since={cursor}`.

#### Data model
- `messages`: partition key `conversation_id` (plus a time bucket for very long chats), clustering key `message_id` descending. A wide-column store (Cassandra, HBase) fits: huge write volume, reads are "latest N in one conversation." Discord has publicly described storing messages in Cassandra (later ScyllaDB) partitioned by channel and time bucket; Facebook publicly described HBase for Messenger.
- `conversation_members(conversation_id, user_id)` and `user_inbox(user_id, conversation_id, last_message_id, last_read_message_id)`.
- Session registry in Redis: `session:{user_id} -> [{device_id, chat_server_id}]` with a TTL refreshed by heartbeats.

#### Architecture
```
Sender --WS--> L4 LB --> Chat server A --1. persist--> Message store (Cassandra)
                              |  2. lookup recipients' sessions in Redis registry
                              |  3a. online: forward to Chat server B (internal RPC / pub-sub)
                              |  3b. offline: --> Push queue --> Push workers --> APNs / FCM
                              v
Recipient <--WS-- Chat server B        Presence service (heartbeats, Redis TTL keys)
```
Service discovery (for example ZooKeeper or a registry service) tells clients which chat server to connect to and lets servers find each other.

#### Deep dive 1: ordering, IDs and the ACK flow
- The client generates a `client_msg_id` (UUID). If the send times out, it retries with the same ID; the server dedupes on it, so retries never create duplicates.
- The server assigns `message_id`. Use a per-conversation sequence number (one writer orders a conversation) or a time-ordered Snowflake-style ID. Sequence numbers make gaps visible ("I have 41 and 43, fetch 42").
- Flow: persist first, then ACK the sender ("sent"). Deliver to the recipient's device; its ack makes "delivered"; opening the chat sends READ. Receipts are just small messages flowing back the same way.
- On reconnect, the client calls sync with the last message_id it has per conversation and pulls the gap. Delivery via WebSocket is a fast path; **the store plus sync is the source of truth**, which is what guarantees no loss.

#### Deep dive 2: presence
- Clients send a heartbeat every ~30 s; presence is a Redis key with a ~60-90 s TTL. Missing heartbeats means offline, which avoids flapping on brief network drops.
- Don't broadcast every change to every contact. Push presence only to users currently viewing that chat, or let clients fetch presence lazily. Skip presence fan-out in large groups.

#### Deep dive 3: groups and fan-out
- Small groups: store the message once in the conversation partition, then fan out delivery to each online member's server and push to offline ones. 500 members x 1 message = 500 deliveries, fine.
- Huge broadcast channels: no per-member delivery push; members pull the conversation when they open it.
- End-to-end encryption (WhatsApp publicly describes using the Signal protocol) means the server stores and routes ciphertext only; mention it if asked.

### Worked example
- **0-5:** "1:1 and groups up to 500, receipts, presence, offline push, multi-device history. Text only; media would go through object storage. Ordering matters within a conversation."
- **5-9:** "500M DAU at 40 messages each is 200k messages/s, 2 TB/day. 200M concurrent connections means around 2,000 chat servers at 100k each."
- **9-15:** "WebSocket frames: SEND with a client_msg_id, ACK with the server message_id, MESSAGE, RECEIPT. History is partitioned by conversation_id and clustered by message_id."
- **15-30:** Draw it. "Server A persists, looks up the recipient in the session registry, forwards to server B, or hands off to the push service if they're offline."
- **30-45:** "Retries reuse client_msg_id so the server dedupes. Per-conversation sequence numbers give ordering and gap detection. If a chat server dies, clients reconnect through the LB to another one and sync from their last message_id, so nothing is lost. Presence uses heartbeats with a TTL."

### Common mistakes
- HTTP polling every second for 200M users.
- Delivering before persisting, so a crash loses an acknowledged message.
- No dedupe on retry (double messages).
- Ordering by client timestamps (clocks are wrong).
- Storing chat history in a single SQL table with no partition plan.
- Broadcasting every presence change to every contact.
- Forgetting multi-device and offline sync.

### Follow-ups you will get
- **"A chat server crashes."** Clients reconnect elsewhere, the registry updates, sync fills gaps; messages were already persisted.
- **"How does server A find server B?"** Session registry lookup plus internal RPC or a pub/sub channel per server.
- **"A group of 100k members?"** Switch to pull-based delivery and no presence fan-out.
- **"Messages out of order?"** Server-assigned per-conversation sequence; client sorts and fetches gaps.
- **"10x traffic?"** More chat servers (stateless apart from sockets), more store nodes; partition key keeps writes spread.
- **"Search old messages?"** Async index into a search cluster (only without E2E encryption, or done on-device).
- **"Hot conversation partition?"** Time-bucketed partition keys.

### Practice it
40 minutes:
1. (5 min) Write requirements and the estimate from memory.
2. (10 min) Draw the architecture, labeling each step of the send path with a number.
3. (10 min) Write the sequence of frames for: A sends to offline B, B comes online, B reads it. Include every ACK.
4. (10 min) Design the Cassandra table for messages; explain the partition and clustering keys out loud.
5. (5 min) Explain how you guarantee "no lost message" in 3 sentences.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-10 -->
## Design Ride-Sharing / Delivery Dispatch (Uber / DoorDash)

### What the interviewer is scoring
- Scope: driver location updates, rider request, nearby search, matching, accept/decline, trip tracking, ETA.
- Estimation that exposes the **location write rate** as the dominant load.
- **Spatial indexing:** you know at least two of Geohash, QuadTree, H3/S2 and their trade-offs.
- A location write path that stays **in memory**, not one disk write per ping.
- **Never double-dispatching** a driver: a state machine with atomic transitions.
- **Strong vs weak:** weak stores lat/lng in SQL and runs `ORDER BY distance`. Strong shards an in-memory geo index by region, searches neighboring cells, uses compare-and-set on driver state with offer timeouts, and ranks by ETA, not straight-line distance.

### Learn it
#### Requirements
- Functional: drivers send location every ~4 s while online; riders request a ride from a pickup point; the system finds nearby available drivers and offers the ride to one at a time; the driver accepts or declines within ~15 s; both sides see live trip location; ETA shown before and during the trip.
- Non-functional: match within a few seconds; location freshness ~5 s; a driver is never assigned to two rides; highly available per city; strong consistency for assignment, eventual for map positions.

#### Estimate
- 1M concurrent active drivers / 4 s = **250,000 location writes/s**.
- Current positions: 1M x ~50 B = **50 MB**: fits in memory on one machine, so the problem is write throughput and query fan-out, not size.
- Location history for analytics: 250k x 100 B x 86,400 s ≈ 2 TB/day, streamed to cold storage.
- Rides: 20M/day ≈ 230/s, peak ~1,000/s. Each request triggers a nearby search plus an ETA computation for ~10 candidates.

#### API
```
POST /v1/drivers/me/location {lat, lng, heading, ts}   (or frames on a persistent connection)
POST /v1/rides {pickup, dropoff}          -> {ride_id, status: MATCHING}
push/WS to driver: OFFER {ride_id, pickup, expires_at}
POST /v1/rides/{id}/accept | /decline
GET  /v1/rides/{id}                        -> {status, driver, driver_location, eta}
```
#### Data model
- In-memory geo index: `cell_id -> set(driver_id)` plus `driver_id -> {lat, lng, ts, cell_id}`.
- `driver_state(driver_id, status AVAILABLE | OFFERED | ON_TRIP | OFFLINE, ride_id, offer_expires_at, version)`.
- `rides(ride_id, rider_id, driver_id, status, pickup, dropoff, fare, timestamps)` in a relational DB (transactions, money).

#### Architecture
```
Driver app --pings--> Gateway --> Location service --> In-memory geo index (sharded by city/cell)
                                         \--> Kafka (location stream) --> history, ETA models, surge
Rider app --request--> Ride service --> Matching service --query nearby--> Geo index
                                              |  rank by ETA (Routing/ETA service)
                                              |  atomic CAS on driver_state
                                              v
                                  Offer to driver (push/WS) --accept--> Ride service --> Rides DB
```

#### Deep dive 1: spatial indexing
| Index | How | Pros | Cons |
|---|---|---|---|
| Geohash | Interleave lat/lng bits into a base32 string; shared prefix = same box. Length 5 ≈ 4.9 x 4.9 km, 6 ≈ 1.2 x 0.6 km, 7 ≈ 153 x 153 m | Simple, string prefix queries, Redis GEO uses it | Fixed-size cells (dense downtown vs empty suburb); neighbors can have different prefixes, so always search the cell plus its 8 neighbors |
| QuadTree | Split a region into 4 children when it holds more than K drivers | Adapts to density | In-memory tree, frequent updates for moving points, rebalancing |
| H3 / S2 | Hierarchical cells over the globe: H3 hexagons (Uber's open-source library), S2 squares on a Hilbert curve (Google) | Uniform neighbor distance (hexagons), "k-ring" neighbor queries, multiple resolutions | Library dependency, a bit more to explain |

Default answer: "H3 or geohash cells of ~1 km, search the k-ring around the pickup, expand the ring if too few drivers." Redis `GEOADD`/`GEOSEARCH` is a fine concrete implementation.

#### Deep dive 2: the location write path
- 250k writes/s go to the **in-memory index** sharded by city or cell range; each ping updates one entry (and moves the driver between cells when the cell changes).
- Don't write each ping to a disk database. Publish pings to Kafka for history, ETA training and surge pricing.
- If a shard dies, drivers re-send within 4 s, so the index rebuilds itself in seconds: the data is ephemeral.

#### Deep dive 3: no double dispatch
- Driver state machine: `AVAILABLE -> OFFERED(ride_id, expires_at) -> ON_TRIP -> AVAILABLE`.
- Matching claims a driver with an atomic **compare-and-set**: `UPDATE driver_state SET status='OFFERED', ride_id=?, version=version+1 WHERE driver_id=? AND status='AVAILABLE'`. Only one matcher's update succeeds; the loser tries the next candidate. In Redis: `SET lock:driver:{id} {ride_id} NX PX 15000`.
- The offer expires after ~15 s (TTL), returning the driver to AVAILABLE if they don't respond, so a crashed matcher can't strand a driver.
- The ride also moves `MATCHING -> ASSIGNED` once, by the same CAS pattern, so a ride doesn't get two drivers.
- Rank candidates by **ETA on the road network** (a routing service using traffic), not straight-line distance: a driver across a river is "close" but 15 minutes away.

### Worked example
- **0-5:** "Drivers ping every 4 s, riders request, we match the best nearby driver, one offer at a time with a 15 s timeout. Assignment must be strongly consistent; map positions can be a few seconds stale."
- **5-9:** "1M active drivers means 250k location writes per second. Current positions are only ~50 MB, so this is an in-memory, write-heavy problem. Rides are ~1,000/s at peak."
- **9-15:** "Location ping endpoint, ride request, offer and accept. Driver state and rides in a transactional store, positions in memory."
- **15-30:** Draw it. "Pings go to a location service that updates an H3-indexed in-memory map, sharded by city, and to Kafka. Matching searches the k-ring around the pickup and ranks by ETA."
- **30-45:** "Double dispatch: claiming a driver is a CAS from AVAILABLE to OFFERED with an expiry. If the matching service dies mid-offer, the expiry frees the driver. A geo shard crash rebuilds from the next round of pings in 4 seconds. Hot spot: a stadium after a game; use finer cells and batch-match requests in that area."

### Common mistakes
- Storing pings in SQL and computing distance to every driver per request.
- Searching only the pickup's cell and missing a driver 50 m away across a cell edge.
- Locking without a TTL, so a crash leaves a driver stuck.
- Ranking by straight-line distance.
- Treating location data as precious and replicating it synchronously.
- No answer for dense hot spots (airports, stadiums).

### Follow-ups you will get
- **"Two riders get the same driver."** Atomic CAS on driver state; the loser picks the next candidate.
- **"Location service shard dies."** Data refills from pings within seconds; route to a replica meanwhile.
- **"Airport with 2,000 waiting drivers."** Use a FIFO driver queue for the airport zone instead of nearest-first.
- **"10x drivers?"** Shard the geo index more finely, reduce ping rate when stationary.
- **"How do you compute ETA?"** Routing on a road graph with live traffic, plus ML correction; cache segment travel times.
- **"Batch matching?"** Collect requests for 1-2 s in a zone and solve a global assignment to reduce total wait.
- **"Food delivery differences?"** Add restaurant prep time; dispatch so the courier arrives as food is ready.

### Practice it
40 minutes:
1. (5 min) Estimate for 3M drivers pinging every 3 s.
2. (10 min) Draw the architecture from memory.
3. (10 min) Write the driver state machine with every transition and what triggers it (accept, decline, timeout, trip end).
4. (10 min) Explain geohash neighbor search out loud with a sketch of 9 cells; then explain why H3 hexagons help.
5. (5 min) Write the CAS query and the Redis `SET NX PX` alternative.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-11 -->
## Design a Payment System & Ledger (Stripe)

### What the interviewer is scoring
- You recognize that **correctness beats scale**: the QPS is small, the cost of a bug is huge.
- **Idempotency** on every mutating call, including your calls to the external payment provider (PSP).
- A **double-entry, append-only ledger**, money in integer minor units.
- Handling the **unknown state** when a PSP call times out.
- The **dual-write problem** solved with a transactional outbox.
- Webhooks, retries and **reconciliation**.
- **Strong vs weak:** weak has a `balance` column updated in place and retries on timeout with a fresh request. Strong uses idempotency keys end to end, a payment state machine, immutable ledger entries, the outbox, and a nightly reconciliation job.

### Learn it
#### Requirements
- Functional: merchant creates a payment (charge a tokenized card through a PSP); refunds; payment status; webhooks to merchants on status changes; ledger of balances for merchants and fees; later payouts.
- Non-functional: never charge twice, never lose a payment; strongly consistent; full audit trail; high availability but **fail safe** (it's better to show "pending" than to guess); never store raw card numbers (the PSP or a vault tokenizes them, which keeps you out of most PCI scope).

#### Estimate
- 10M payments/day ≈ **115/s**, peak ~500/s. A sharded or even single well-provisioned SQL leader handles this.
- Ledger: ~3 entries per payment = 30M rows/day x 200 B = 6 GB/day ≈ **11 TB in 5 years**. Partition by time or account.
- The hard part is the external PSP: it is slow (hundreds of ms to seconds) and sometimes times out.

#### API
```
POST /v1/payments
  Idempotency-Key: 6f1c...           (client-generated UUID)
  {merchant_id, amount: 1999, currency: "USD", payment_method_token, order_id}
  -> 201 {payment_id, status: "processing" | "succeeded" | "failed"}
POST /v1/payments/{id}/refunds   (Idempotency-Key required)
GET  /v1/payments/{id}
Webhook to merchant: POST {merchant_url} {event_id, type: "payment.succeeded", data}
```
Amounts are integers in the smallest unit (1999 = $19.99). Never floats. Stripe publicly documents this exact `Idempotency-Key` header pattern.

#### Data model
- `idempotency_keys(merchant_id, key, request_hash, status, response, created_at)` with UNIQUE(merchant_id, key).
- `payments(payment_id, merchant_id, amount, currency, status, psp_reference, created_at, updated_at)`. Status: `CREATED -> PROCESSING -> SUCCEEDED | FAILED`, then `REFUNDED`.
- `ledger_entries(entry_id, transaction_id, account_id, direction DEBIT|CREDIT, amount, currency, created_at)`: **insert-only**.
- `outbox(id, aggregate_id, event_type, payload, created_at, published_at)`.

#### Architecture
```
Merchant --POST + Idempotency-Key--> API -> Payment service --(1 txn)--> Payments DB
                                                 |                      (payments, ledger,
                                                 |                       idempotency, outbox)
                                                 |--call with our idempotency key--> PSP / card network
                                                 v
Outbox relay (poll or CDC) --> Kafka --> Webhook sender (retries, backoff) --> Merchant
                                     \-> Ledger/analytics consumers
PSP webhooks --> Webhook receiver (verify signature, dedupe event_id) --> Payment service
Nightly: Reconciliation job compares ledger vs PSP settlement files and bank statements
```

#### Deep dive 1: idempotency and the timeout problem
- On request: insert the key row. If it already exists with a stored response, return that response (no second charge). If it is still in progress, return 409 (or wait). If the same key comes with a different body, reject (the request hash doesn't match).
- Our call to the PSP carries **our own idempotency key** (for example the payment_id), so retrying the PSP call can't charge twice.
- **PSP timeout = unknown outcome.** Never "retry with a new request." Keep the payment `PROCESSING`, retry with the same key, or query the PSP for status; the PSP's webhook or reconciliation resolves it. The merchant sees "processing" meanwhile.
- Keys expire after a window (Stripe documents that keys may be pruned after at least 24 hours).

#### Deep dive 2: double-entry ledger
- Every transaction writes entries whose debits equal credits. A $20.00 charge with a $0.88 fee: debit `psp_clearing` 2000; credit `merchant_balance` 1912; credit `fee_revenue` 88. Sum of debits (2000) = sum of credits (1912 + 88).
- Entries are never updated or deleted. Mistakes and refunds are new, reversing entries. This gives a full audit trail and lets you recompute any balance at any time.
- Balance = sum of entries for an account; keep a cached balance or periodic snapshots for speed, but the entries are the truth.

#### Deep dive 3: outbox, webhooks, reconciliation
- **Dual-write problem:** "update DB, then publish to Kafka" can crash in between, so the event is lost (or published for a rolled-back change). **Transactional outbox:** write the status change and an outbox row in the same DB transaction; a relay publishes outbox rows to Kafka and marks them sent. Delivery is at-least-once, so consumers dedupe by event ID.
- **Webhooks out:** retry with exponential backoff and jitter over hours to days, sign payloads (HMAC), include `event_id` so merchants dedupe.
- **Webhooks in (from the PSP):** verify the signature, store the event ID (dedupe), return 2xx fast, process asynchronously.
- **Reconciliation:** daily, match every ledger entry with the PSP settlement report and bank statement. Mismatches (missing, amount differs, unknown) go to an exception queue for automated fixes or humans. This is the safety net that catches anything the online path got wrong.

### Worked example
- **0-5:** "Card payments through an external PSP, refunds, status, merchant webhooks, and a ledger. Correctness over latency: no double charges, no lost money. Strong consistency."
- **5-9:** "10M payments a day is only ~115/s. The challenge is not throughput, it's correctness with an unreliable external dependency."
- **9-15:** "POST /payments requires an Idempotency-Key header. Amounts in cents. Tables: idempotency_keys, payments with a state machine, insert-only ledger_entries, outbox."
- **15-30:** Draw it. "One DB transaction records the payment, the key, and an outbox row. We call the PSP with our own key. Results come back synchronously or via PSP webhook."
- **30-45:** "If the PSP times out, the outcome is unknown, so the payment stays PROCESSING and we retry with the same key or query status. Ledger is double-entry and immutable; refunds are reversing entries. The outbox avoids dual writes. A nightly reconciliation compares our ledger with the PSP's settlement file."

### Common mistakes
- Floats for money.
- A mutable `balance` column as the only record.
- Retrying a timed-out charge as a new request.
- Publishing events outside the DB transaction.
- Trusting incoming webhooks without verifying signatures or deduping.
- Storing raw card numbers.
- Choosing eventual consistency or NoSQL "for scale" when 115 TPS doesn't need it.

### Follow-ups you will get
- **"Client retries after a network error."** Same key returns the stored response; no second charge.
- **"PSP is down."** Fail fast with a retryable error, circuit breaker, optionally route to a second PSP for new payments only.
- **"Our DB commits but the response is lost."** Client retries with the key and gets the stored result.
- **"Ledger and PSP disagree."** Reconciliation flags it; fix with adjusting entries, never edits.
- **"Multi-currency?"** Store currency on every entry; FX conversions are their own transactions with an FX account.
- **"Scale 10x?"** Shard by merchant_id; ledger partitioned by account and time.
- **"Exactly-once webhooks?"** Not possible; at-least-once with event IDs for merchant-side dedupe.

### Practice it
45 minutes:
1. (10 min) Write the 4 tables with columns and keys from memory.
2. (10 min) Write ledger entries for: a $50 charge with a $1.75 fee, then a full refund (who absorbs the fee? state your assumption).
3. (10 min) Write pseudocode for `POST /payments` handling the new key, duplicate key, in-progress key, and different-body cases.
4. (10 min) Draw the outbox flow and explain the dual-write problem out loud.
5. (5 min) Explain the PSP-timeout case in 3 sentences.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-12 -->
## Design a Notification System

### What the interviewer is scoring
- Scope: push, SMS and email; triggered by other services and by campaigns; user preferences; templates; delivery tracking.
- **Decoupling:** a queue and worker pool per channel, so a slow email provider can't block push.
- **Priority:** an OTP must never wait behind a 50M-user marketing blast.
- **Correctness for users:** deduplication, opt-outs, per-user rate limits, quiet hours.
- **Failure handling:** retries with backoff, DLQ, invalid device tokens, provider outages.
- **Strong vs weak:** weak has one queue and one worker calling APNs. Strong separates channels and priorities, dedupes with an idempotency key, honors preferences before enqueueing, and tracks status from provider callbacks.

### Learn it
#### Requirements
- Functional: internal services call one API to notify a user (or a segment) with a template and parameters; channels are push (APNs for iOS, FCM for Android), SMS (for example Twilio), email (for example SendGrid or SES); scheduled sends; user preferences per category and channel; delivery status (sent, delivered, opened).
- Non-functional: critical messages (OTP, security alerts) delivered in a few seconds; marketing may be delayed and throttled; no duplicates in normal operation; absorbs campaign bursts; highly available.

#### Estimate
- 1B notifications/day ≈ **12,000/s** average; a morning campaign peaks at ~5x = **60,000/s**.
- Mix: 80% push, 15% email, 5% SMS. SMS costs real money per message, so duplicates and runaway retries are a cost problem, not only a UX problem.
- Notification log: 1B x 500 B = 500 GB/day; 90-day retention ≈ **45 TB** (wide-column or KV store, TTL'd).

#### API
```
POST /v1/notifications
  {idempotency_key, user_id | segment_id, template_id, params, category: "otp" | "order" | "marketing",
   channels?: ["push","sms"], send_at?}
  -> 202 {notification_id}
GET/PUT /v1/users/{id}/notification-preferences
POST /v1/providers/{name}/callbacks   (delivery receipts from providers)
```
#### Data model
- `devices(user_id, device_token, platform, app_version, updated_at)`.
- `preferences(user_id, category, channel, enabled)` plus quiet hours and timezone.
- `templates(template_id, channel, locale, subject, body)`.
- `notifications(notification_id, user_id, channel, category, status, provider_message_id, attempts, created_at)`.

#### Architecture
```
Services / Campaign scheduler
        |
        v
Notification API (validate, idempotency check)
        |
        v
Processor: preferences + opt-out + per-user rate limit + template render + device lookup
        |
        +--> [push-critical] [push-bulk] [sms] [email-critical] [email-bulk]   (separate topics/queues)
                 |              |          |         |              |
              Push workers   Push workers  SMS workers  Email workers ...
                 |                          |            |
              APNs / FCM                  Twilio      SendGrid / SES
                 |
        provider callbacks --> Status service --> notifications store --> analytics stream
        failures --> retry queue (backoff) --> DLQ after N attempts
```

#### Deep dive 1: priority lanes and throttling
- Separate queues **and** worker pools per channel and priority. OTPs use a reserved pool that bulk traffic can't consume.
- Campaigns are expanded into per-user messages by a scheduler that enqueues at a controlled rate (for example 20k/s) instead of all 50M at once.
- Respect provider limits (APNs, FCM, Twilio and email providers all throttle senders) with a token bucket per provider; back off on their 429s.

#### Deep dive 2: dedupe, preferences, rate limits
- Callers send an `idempotency_key` (for example `order_shipped:{order_id}`). Before sending, workers do `SET sent:{key}:{channel} NX EX 86400` in Redis; if it already exists, skip. Delivery is still at-least-once in rare crash windows; that's acceptable for most categories.
- Check preferences and opt-outs **before** enqueueing (cheaper) and re-check critical ones at send time. Marketing email must include an unsubscribe path (required by laws such as CAN-SPAM).
- Per-user caps: for example at most 3 marketing pushes/day; quiet hours in the user's timezone delay non-critical sends.

#### Deep dive 3: retries, invalid tokens, status
- Transient failures (timeouts, 5xx): retry with exponential backoff and jitter, 3-5 attempts, then DLQ with an alert.
- Permanent failures: an invalid or expired device token (APNs returns 410 for an unregistered token) means delete the token, not retry. Invalid phone number: mark and stop.
- Fallback: if an OTP push isn't delivered in ~30 s, send SMS.
- Status pipeline: provider callbacks and app "opened" events feed the status store and an analytics stream (sent -> delivered -> opened -> clicked rates per template).

### Worked example
- **0-5:** "Push, SMS and email, triggered by internal services and campaigns. OTPs must arrive in seconds; marketing can wait. Users control preferences per category. We track delivery status."
- **5-9:** "1B a day is 12k/s average and 60k/s in campaigns. Mostly push. SMS is the expensive channel, so dedupe and retry limits matter."
- **9-15:** "One API: POST /notifications with an idempotency key, template and category. Tables for devices, preferences, templates and the notification log."
- **15-30:** Draw it. "The API validates and dedupes, a processor applies preferences and rate limits and renders templates, then routes to a channel-and-priority queue. Workers call providers."
- **30-45:** "OTPs get their own queue and reserved workers, so a 50M campaign can't delay them. Retries use backoff with jitter then a DLQ; a 410 from APNs deletes the token. If SendGrid is down, email queues back up harmlessly and drain later, or we fail over to a second provider."

### Common mistakes
- One shared queue for everything (OTPs stuck behind marketing).
- Calling providers synchronously from the triggering service.
- Retrying permanent failures forever, or retrying SMS without dedupe (users get 5 codes and you pay 5 times).
- Checking preferences only after rendering and sending.
- No per-provider throttling, so you get rate-limited or blocked by the provider.
- Forgetting timezones and quiet hours.

### Follow-ups you will get
- **"A provider goes down."** Queue absorbs it; circuit breaker; fail over to a secondary provider for critical channels.
- **"Send to 100M users now."** Segment expansion job, controlled enqueue rate, bulk lane only.
- **"User gets the same notification twice."** Idempotency key check in Redis; explain the remaining crash window.
- **"OTP latency SLA?"** Dedicated lane, reserved capacity, SMS fallback, monitor p99 end to end.
- **"10x volume?"** Scale workers per lane on queue depth; provider limits become the bottleneck, so negotiate or add providers.
- **"How do you measure delivery?"** Provider callbacks plus app open events into analytics.
- **"Multi-device?"** Send to every active token for push; dedupe on device in the app.

### Practice it
35 minutes:
1. (5 min) Requirements and estimate from memory.
2. (10 min) Draw the architecture with the 5 queues.
3. (10 min) Write the worker's send loop in pseudocode: dedupe check, preference check, provider call, classify error (transient, permanent), retry or DLQ.
4. (10 min) Explain how you'd send a 50M-user campaign without delaying any OTP, out loud, in 90 seconds.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-13 -->
## Design a Ticket Booking / Flash Sale System

### What the interviewer is scoring
- You separate **browsing** (cacheable, can be slightly stale) from **booking** (must be strongly consistent).
- You protect the backend from a 100x spike with a **virtual waiting room** and admission control.
- You prevent overselling with **holds that expire** and an atomic claim (Redis NX/Lua, or DB optimistic/pessimistic locking), and you can compare those.
- You handle the multi-step checkout as a **saga** with compensations, including the payment-timeout case.
- **Strong vs weak:** weak does "check availability, then insert booking" (a race). Strong uses a conditional update or atomic Redis op, a 10-minute hold with TTL, a queue in front, and explains what happens when payment succeeds after a hold expired.

### Learn it
#### Requirements
- Functional: view an event and its seat map; select seats; hold them for ~10 minutes; pay; get a confirmed ticket. Flash sale variant: N units of one item (for example 10,000 consoles) at a set time.
- Non-functional: **never oversell or double-book**; fair-ish ordering; survives a spike of millions of users at on-sale time; seat map may be seconds stale; booking strongly consistent.

#### Estimate
- A popular concert: 50,000 seats; 2M users arrive in the first 10 minutes ≈ 3,300 new users/s, each refreshing and clicking: **100k+ RPS** of reads.
- Successful writes are bounded by inventory: at most 50k bookings, maybe 200k hold attempts. **Writes are small; contention on the same rows is huge.**
- Seat rows: 50k x 200 B = 10 MB per event: tiny, all in memory.

#### API
```
GET  /v1/events/{id}                     (CDN-cached)
GET  /v1/events/{id}/seats               (availability, cached 1-2 s)
POST /v1/queue/{event_id}/join           -> {queue_token, position}
GET  /v1/queue/{event_id}/status         -> {position, admitted, access_token?}
POST /v1/events/{id}/holds {seat_ids}    (requires access_token) -> {hold_id, expires_at}
POST /v1/holds/{hold_id}/checkout {payment_token}  Idempotency-Key -> {booking_id, status}
```
#### Data model
- `seats(event_id, seat_id, status AVAILABLE | HELD | BOOKED, hold_id, hold_expires_at, version)` in a relational DB.
- `holds(hold_id, user_id, event_id, seat_ids, expires_at, status)`.
- `bookings(booking_id, user_id, event_id, seat_ids, payment_id, status)`.
- Flash sale: `inventory(item_id, remaining)` plus a Redis counter.

#### Architecture
```
Users --> CDN (event pages, static) 
      --> Waiting room service (queue position, admits K users/min, signs access tokens)
      --> Gateway (checks access token) --> Booking service --hold--> Redis (seat holds, TTL)
                                                  |                 \-> Seats DB (source of truth)
                                                  |--checkout--> Payment service --> PSP
                                                  v
                                        Saga orchestrator / expiry worker (release holds)
```

#### Deep dive 1: virtual waiting room
- At on-sale, everyone joins a queue. Positions are assigned FIFO or randomized among those who arrived before the start (fairer against bots refreshing early).
- The waiting room admits users at the rate the booking path can sustain (for example 2,000 users/minute) and gives each a short-lived **signed access token**; the gateway rejects booking calls without one.
- The queue page itself is cheap: static page + polling a status endpoint served from Redis or a CDN-friendly response.
- Bot defense: CAPTCHA, per-account limits, pre-registration ("verified fan" style).

#### Deep dive 2: holding seats without races
Compare the options:
- **Redis hold:** `SET hold:{event}:{seat} {user} NX EX 600` per seat; for multiple seats, a Lua script that claims all or none. Fast, auto-expires, absorbs contention. Then write the hold to the DB (or only at checkout) since the DB is the source of truth.
- **Optimistic locking in the DB:** `UPDATE seats SET status='HELD', hold_id=?, hold_expires_at=now()+10m, version=version+1 WHERE event_id=? AND seat_id IN (...) AND status='AVAILABLE'`; if fewer rows changed than requested, roll back. No lock waits; under heavy contention many attempts fail and retry.
- **Pessimistic locking:** `SELECT ... FOR UPDATE` then update in one transaction. Simple correctness, but lock waits pile up on hot rows.
- **Rule of thumb:** optimistic for low contention, Redis or a queue in front for extreme contention, pessimistic for short, high-value critical sections.
- **Expiry:** treat `HELD AND hold_expires_at < now()` as available (lazy), plus a sweeper job that resets expired holds.
- **Flash sale (no seat map):** `DECR stock:{item}` in Redis; if the result is < 0, sold out (`INCR` back); winners get an order created asynchronously via a queue; the DB applies `UPDATE inventory SET remaining = remaining - 1 WHERE item_id=? AND remaining > 0` as the final guard.

#### Deep dive 3: checkout saga
Steps: hold -> create order (PENDING) -> charge payment (idempotency key) -> mark seats BOOKED -> issue ticket. Each step has a **compensation**:
- Payment declined: release seats, cancel order.
- Payment times out: keep the order PENDING, extend the hold briefly, query the PSP. If it still can't be resolved, release and void/refund later.
- Payment succeeds but the hold already expired and the seat was resold: **refund automatically** (compensating action). Avoid this by extending the hold while a payment is in flight.
An orchestrator (one service drives the steps and stores saga state) is easier to reason about in an interview than choreography (services reacting to each other's events).

### Worked example
- **0-5:** "Reserved seating with a 10-minute hold, then payment. No overselling is the hard requirement. Browsing can be stale by a couple of seconds. I'll also cover the flash sale variant."
- **5-9:** "50k seats, 2M users in 10 minutes, 100k+ RPS of reads. Writes are small but all hit the same rows, so contention, not storage, is the problem."
- **9-15:** "Endpoints for queue join and status, hold, and checkout with an idempotency key. The seats table has status, hold expiry and a version column."
- **15-30:** Draw it. "CDN for pages, waiting room in front of booking, Redis holds with TTL, the seats DB as the source of truth, and a saga for checkout."
- **30-45:** "A hold is an atomic claim: SET NX with a 600-second TTL, or a conditional UPDATE where status is AVAILABLE. Two users clicking the same seat: one succeeds, the other gets 'seat taken.' If payment times out we extend the hold and query the PSP; if a payment lands after a seat was resold, we refund. The waiting room admits users at the rate the DB can handle."

### Common mistakes
- Check-then-insert without atomicity (classic oversell).
- Holds with no expiry, so abandoned carts lock seats forever.
- Letting 2M users hit the booking DB directly.
- Serving the seat map from the primary DB on every refresh.
- Ignoring payment timeouts and late successes.
- Distributed locks without TTLs or fencing.

### Follow-ups you will get
- **"Two users click the same seat at the same millisecond."** Atomic NX or conditional update; exactly one wins.
- **"Redis loses the holds (failover)."** The DB conditional update at checkout is the final guard; worst case a user loses a hold, never an oversell.
- **"10x traffic."** Waiting room absorbs it; admission rate stays fixed to backend capacity.
- **"Bots buy everything."** CAPTCHA, per-account limits, verified pre-registration, randomized queue positions.
- **"User abandons the cart."** TTL expiry plus sweeper returns seats.
- **"Saga vs 2PC?"** 2PC blocks across services and the PSP won't participate; saga with compensations is the practical choice.
- **"Show accurate availability?"** Short-cached counts; accept staleness on display, enforce correctness on hold.

### Practice it
40 minutes:
1. (5 min) Requirements and estimate.
2. (10 min) Draw the architecture with the waiting room.
3. (10 min) Write the optimistic-locking UPDATE and the Redis Lua all-or-nothing hold for 3 seats.
4. (10 min) Write the saga steps and the compensation for each failure, including payment-after-expiry.
5. (5 min) Explain optimistic vs pessimistic locking in 60 seconds.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-14 -->
## Design a Distributed Key-Value Store / Cache

### What the interviewer is scoring
- Partitioning with **consistent hashing and virtual nodes**, and how nodes join and leave.
- Replication with **tunable quorums (N, W, R)** and what each setting trades.
- Availability mechanisms: **sloppy quorum, hinted handoff**, and convergence via **read repair and Merkle-tree anti-entropy**.
- **Conflict resolution:** last-write-wins vs vector clocks, with the cost of each.
- Failure detection (gossip) and the storage engine on each node.
- **Strong vs weak:** weak says "a hash map on many servers." Strong walks through the Dynamo-style design (Amazon's Dynamo paper is the public reference) and explains every mechanism by the failure it handles.

### Learn it
#### Requirements
- Functional: `put(key, value)`, `get(key)`, `delete(key)`; values up to ~1 MB; per-request consistency level.
- Non-functional: horizontally scalable to hundreds of nodes; always writable (high availability) during node or rack failures; single-digit ms p99 latency; durable; data spread evenly.

#### Estimate
- 100 TB of data, replication factor 3 = 300 TB. At 2 TB usable SSD per node: **150 nodes** (storage-bound).
- Traffic: 1M ops/s, 80% reads. Reads touch R=2 replicas; writes are sent to all N=3 replicas: 800k x 2 + 200k x 3 = 2.2M replica ops/s. At ~50k ops/s per node that's ~44 nodes, so storage, not throughput, sets the node count.

#### API
```
get(key, consistency=QUORUM)          -> (value(s), context)    // context carries version info
put(key, value, context, consistency=QUORUM)
delete(key)                           // writes a tombstone
```
#### Data model and storage engine
Each node stores its key ranges in an **LSM tree**: writes go to a commit log (WAL) and an in-memory memtable, which is flushed to immutable sorted SSTables; background compaction merges them; per-SSTable **Bloom filters** let reads skip files that can't contain the key. LSM favors write throughput; B-trees favor read latency and in-place updates.

#### Architecture
```
Client --> any node (coordinator) or partition-aware client
                |
                v
   Hash ring (0 .. 2^64-1), each physical node owns ~256 virtual nodes
   key K -> hash -> first vnode clockwise -> preference list = next N distinct physical nodes
                |
      +---------+---------+
      v         v         v
   Node A     Node B     Node C      (replicas in different racks / AZs)
   commit log + memtable + SSTables + Bloom filters
Gossip: every node exchanges membership/heartbeat state with random peers every ~1 s
```

#### Deep dive 1: partitioning and membership
- Consistent hashing means adding a node moves only ~1/N of the data, from its ring neighbors. Virtual nodes spread each machine's ownership across the ring, so load is even and a failed node's load spreads across many peers rather than one neighbor. Weaker machines get fewer vnodes.
- Replicas: the N successors on the ring, skipping vnodes on the same physical node and placing copies in different racks/AZs.
- Membership and failure detection via **gossip**: each node periodically shares its view with random peers; a node not heard from for a while is suspected down. No single master.
- (If the interviewer says "cache": Redis Cluster uses a fixed 16,384 hash slots mapped to nodes, a simpler alternative to a ring.)

#### Deep dive 2: quorums and staying available
- N=3, W=2, R=2 gives W + R > N: read and write sets overlap, so reads normally see the latest acknowledged write. W=1/R=1 maximizes speed and availability; W=N makes writes fragile.
- **Sloppy quorum:** if a home replica is down, the coordinator writes to the next healthy node on the ring with a **hint** ("this belongs to C"). The write still succeeds (always writable).
- **Hinted handoff:** when C recovers, the hint holder forwards the data and deletes its copy. Trade-off: during this period W + R > N no longer guarantees overlap with the home replicas, so reads can be stale.
- **Read repair:** a coordinator that sees replicas disagree on a read returns the newest value and writes it back to stale replicas.
- **Anti-entropy with Merkle trees:** each node builds a hash tree per key range (leaves hash key ranges, parents hash children). Two replicas compare root hashes; if equal, done; otherwise descend only into differing subtrees. Only the differing keys are transferred, which matters when ranges hold millions of keys.
- **Deletes:** tombstones kept for a grace period (Cassandra's default `gc_grace_seconds` is 10 days) so a recovering replica doesn't resurrect deleted data.

#### Deep dive 3: conflicts
- **Last-write-wins (LWW):** each write carries a timestamp; highest wins. Simple, used by Cassandra. Risk: clock skew silently drops a concurrent write.
- **Vector clocks:** each version carries `{node: counter}` pairs. If one clock dominates the other, it's a newer version; if neither dominates, the writes were **concurrent**, and the store returns both siblings for the client to merge (the Dynamo paper's shopping-cart example merges by union). Correct but more complex, and clocks must be pruned as they grow.
- Pick LWW for caches, sessions and idempotent overwrites; vector clocks or CRDTs when concurrent updates must not be lost.

### Worked example
- **0-5:** "Get, put, delete with values up to 1 MB. I'll optimize for availability, Dynamo-style, with tunable consistency per request. Hundreds of nodes."
- **5-9:** "100 TB times 3 replicas is 300 TB, about 150 nodes at 2 TB each. Throughput needs only ~44, so storage sizes the cluster."
- **9-15:** "get returns value plus a version context; put takes the context back so we can detect conflicts. Each node runs an LSM tree."
- **15-30:** Draw the ring. "Keys hash onto a ring with vnodes; the preference list is the next three distinct nodes across AZs. Any node can coordinate. Gossip handles membership."
- **30-45:** "Quorum N=3, W=2, R=2. If a replica is down, sloppy quorum with hinted handoff keeps writes available. Read repair and Merkle-tree anti-entropy converge replicas. Conflicts: LWW is simple but loses writes under skew; vector clocks detect concurrency and return siblings. I'd default to LWW and offer vector clocks for data like carts."

### Common mistakes
- `hash % N` partitioning.
- Claiming strong consistency while describing sloppy quorums.
- Not explaining how replicas converge after a failure.
- Mixing up vector clocks (versioning) with physical timestamps.
- Forgetting tombstones, so deleted data comes back.
- A central master node for every request.

### Follow-ups you will get
- **"A node dies permanently."** Its vnodes' ranges are re-replicated from remaining replicas to new owners; vnodes spread the work.
- **"Network partition."** Both sides accept writes (AP); conflicts resolved after healing via LWW or siblings.
- **"Hot key."** Replicate it further or cache it on the client/coordinator; consistent hashing alone doesn't fix skew.
- **"Need strong consistency for some keys."** W + R > N with strict quorum (no sloppy), or a consensus-based (Raft) store for those keys.
- **"Add 50 nodes."** Bootstrap them with vnodes; data streams from neighbors gradually; throttle streaming.
- **"Why LSM and not B-tree?"** Sequential writes, high write throughput; reads need Bloom filters and compaction.
- **"How do you detect failures without a master?"** Gossip heartbeats plus a phi-accrual or timeout-based suspicion.

### Practice it
45 minutes:
1. (10 min) Draw a ring with 4 nodes and 3 vnodes each; place 6 keys; show the preference list for N=3.
2. (10 min) Walk through a write with node C down: sloppy quorum, hint, recovery, handoff.
3. (10 min) Build a 2-level Merkle tree on paper for 4 key ranges on two replicas that differ in one range; show which comparisons happen.
4. (10 min) Work two concurrent updates with vector clocks and show why neither dominates.
5. (5 min) Say the LWW vs vector clocks trade-off in 45 seconds.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-15 -->
## Design Search Autocomplete / Typeahead

### What the interviewer is scoring
- You split the problem into a **fast read path** (serve top-K for a prefix in milliseconds) and an **offline write path** (aggregate query logs, rebuild the index).
- The **data structure:** a trie with precomputed top-K at each node, and why that beats walking the subtree per request.
- **Latency budget** under 100 ms end to end, with client debouncing and caching.
- **Sharding and freshness** trade-offs.
- **Strong vs weak:** weak updates a trie on every search and searches the whole subtree per keystroke. Strong precomputes top-K per prefix, rebuilds offline from aggregated logs, swaps snapshots atomically, debounces on the client, and caches short prefixes at the edge.

### Learn it
#### Requirements
- Functional: as the user types, return the top 5-10 completions for the prefix, ranked by popularity (with recency); support locales; filter offensive or private suggestions.
- Non-functional: < 100 ms from keystroke to rendered suggestions (server p99 ~10-20 ms); very high availability (if it fails, search still works, so degrade silently); suggestions may be hours stale, trending ones minutes stale.

#### Estimate
- 100M DAU x 10 searches/day x ~20 characters typed. Without debouncing: 20B requests/day ≈ 200k QPS. With a ~150 ms debounce and client caching, assume ~5 requests per search: 5B/day ≈ **50k QPS**, peak ~150k.
- Index: after dropping rare queries (privacy and noise), keep ~100M unique queries. Store top-10 references for prefixes up to 20 chars: on the order of 1B prefix entries x ~100 B ≈ **100 GB**. Fits in memory across a handful of replicated shards.
- Logs: 1B searches/day x 50 B = 50 GB/day into the aggregation pipeline.

#### API
```
GET /v1/suggest?q=how%20to%20b&locale=en-US&limit=8
-> 200 {suggestions: ["how to boil eggs", "how to budget", ...]}
Cache-Control: public, max-age=300   (for non-personalized responses)
```
#### Data model
- Serving: a trie where each node stores its children and a precomputed list of top-K `(phrase, score)`. Equivalent flattened form: a KV map `prefix -> [top-K phrases]`, which is easy to shard and to store in RocksDB or Redis.
- Offline: `query_counts(query, locale, window, count)` with time-decayed scores.

#### Architecture
```
Client (debounce 100-150 ms, cancel stale requests, per-prefix local cache)
   |
   v
CDN / edge cache (short popular prefixes, non-personalized)
   |
   v
LB -> Suggest service (in-memory trie shard replicas) -> optional personalization merge
                     ^
                     | load new immutable snapshot, atomic swap
Offline: search logs -> Kafka -> aggregation (hourly/daily, time decay, filters)
         -> trie builder -> snapshot in object storage -> rollout to servers
Trending: streaming windowed counts (last 15 min) -> small hot list merged at query time
```

#### Deep dive 1: trie with top-K per node
- Naive: walk to the prefix node (O(p)), then traverse the entire subtree to find the top K (can be millions of nodes for "a"). Too slow per keystroke.
- Precompute: each node stores its top-K. A request is O(p) to reach the node plus O(K) to return. The cost is memory (top-K lists duplicated at every ancestor) and update work (a score change updates up to p ancestors), which is why updates happen offline.
- Cap prefix length (e.g., 20-30 chars); long prefixes are rare and can fall back to search.
- Score = time-decayed frequency (for example daily counts with exponential decay), optionally blended with freshness and quality signals.

#### Deep dive 2: the offline update pipeline
- Never mutate the serving trie on every query: it causes lock contention and lets a burst of bot traffic shape suggestions instantly.
- Aggregate logs in batch (hourly or daily) with filters: drop queries below a minimum count (privacy and noise), blocklist offensive phrases, strip anything that looks like personal data.
- Build a new immutable trie snapshot, upload it, and have servers load it in the background and atomically swap the pointer. Rollback = point back to the previous snapshot.
- Trending terms: a streaming job keeps counts for the last ~15 minutes and publishes a small hot list that servers merge into results.

#### Deep dive 3: latency, caching, sharding
- **Client:** debounce keystrokes, cancel in-flight requests when a new key is typed, cache results per prefix, and filter the cached list locally when the user types one more character if results are still valid.
- **Edge:** 1-3 character prefixes are a small set with enormous traffic; cache them at the CDN with a TTL of minutes.
- **Sharding:** if the whole index fits on one server (~100 GB with compact encoding), simply replicate it fully; that's simplest. If not, shard by prefix ranges chosen from traffic data (not naively by first letter, since "s" is far bigger than "x"), with a small routing table; replicate each shard for throughput.
- **Personalization:** merge a few of the user's recent searches (from a per-user store) with the global list at request time.

### Worked example
- **0-5:** "Top 8 suggestions per prefix, ranked by popularity with recency, under 100 ms. Staleness of hours is fine except trending. Any personalization? I'll add it as an extension."
- **5-9:** "100M DAU, 10 searches each, 20 keystrokes. Debouncing cuts it to about 5 calls per search: 50k QPS, 150k peak. About 100 GB of prefix data after filtering."
- **9-15:** "GET /suggest?q=prefix returns a list; it's cacheable. The index is prefix to top-K phrases; the offline table holds decayed counts."
- **15-30:** Draw it. "Reads: client debounce, CDN for short prefixes, suggest servers with an in-memory trie. Writes: logs to Kafka, batch aggregation, build a snapshot, atomic swap."
- **30-45:** "Each trie node stores its top-K so a request is O(prefix length). Updates happen offline because recomputing ancestors per query is expensive. If a suggest server dies, replicas take over; if all fail, the UI just shows no suggestions. Trending queries come from a 15-minute streaming window merged in."

### Common mistakes
- Traversing the subtree on every request.
- Writing to the trie on every search.
- A database `LIKE 'prefix%'` query per keystroke.
- No client debouncing (5x more traffic for no benefit).
- Sharding by first letter without considering skew.
- Not filtering offensive or personal queries.

### Follow-ups you will get
- **"Make it update within minutes."** Streaming trending layer merged at query time; full rebuild stays batch.
- **"Multiple languages?"** Separate tries per locale; Unicode normalization.
- **"10x traffic."** More replicas, more edge caching; index size is unchanged.
- **"Typos?"** Fuzzy matching (edit distance within 1) on a small candidate set, or spelling correction before lookup.
- **"A suggest server holds a stale snapshot."** Versioned snapshots and health checks on snapshot version.
- **"Personalized suggestions?"** Merge user history at request time; don't cache those responses publicly.
- **"How big is the trie?"** Walk through the prefix count x entry size estimate.

### Practice it
35 minutes:
1. (10 min) Implement a trie in your language with top-3 per node, built from a list of (phrase, count); query a prefix.
2. (10 min) Draw the read and write paths from memory.
3. (10 min) Redo the estimate for 500M DAU and decide: full replication or sharding?
4. (5 min) Explain, out loud, why updates are offline.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-16 -->
## Design File Storage & Sync (Dropbox / Google Drive)

### What the interviewer is scoring
- **Separation of metadata and file bytes:** a transactional metadata store and an object/block store.
- **Chunking and content-addressed dedupe**, so an edit uploads only changed blocks.
- The **sync protocol:** how devices learn about changes and fetch only what they lack.
- **Conflict handling** for concurrent and offline edits.
- Large-file upload: resumable, parallel, direct to storage.
- **Strong vs weak:** weak stores whole files and re-uploads them on every change. Strong uses 4 MB blocks hashed with SHA-256, asks the server which blocks are missing, commits a new version atomically with a base version, and notifies other devices through a change journal.

### Learn it
#### Requirements
- Functional: upload, download, delete, move files and folders; automatic sync across a user's devices; share folders; version history and restore; offline edits sync later.
- Non-functional: **never lose data** (very high durability; S3 is publicly documented as designed for 99.999999999% durability); metadata strongly consistent; bandwidth-efficient; files up to tens of GB with resumable uploads; sync visible on other devices within seconds.

#### Estimate
- 100M users x 5 GB average = **500 PB** of logical data before dedupe and replication.
- 20M DAU x 10 file changes/day = 200M changes/day ≈ **2,300 commits/s**, peak ~7,000.
- If deltas average 1 MB of changed blocks: 200 TB/day of upload traffic.
- Metadata: 100M users x 1,000 files x 500 B ≈ **50 TB**: sharded SQL.

#### API
```
POST /v1/uploads {path, size, block_hashes[]}       -> {missing_hashes[], upload_urls{hash: url}}
PUT  {upload_url} (block bytes, direct to block storage)
POST /v1/files/commit {path, block_hashes[], base_version}  -> {file_id, version} | 409 conflict
GET  /v1/files/{id}?version=v                       -> {block_hashes[], download_urls}
GET  /v1/changes?cursor={c}                         -> {entries[], new_cursor}  (long-poll capable)
GET  /v1/files/{id}/versions ; POST /v1/files/{id}/restore {version}
```
#### Data model
- `namespaces(namespace_id, owner_id)`, `namespace_members(namespace_id, user_id, permission)` for sharing.
- `files(file_id, namespace_id, path, latest_version, is_deleted)`.
- `file_versions(file_id, version, block_hashes[], size, device_id, created_at)`.
- `blocks(hash PK, size, storage_key, ref_count)`.
- `journal(namespace_id, seq, file_id, version, op)`: an append-only change log per namespace; a client's cursor is the last seq it applied.

#### Architecture
```
Desktop/mobile client (watcher, chunker, local DB of hashes, sync engine)
   |  1. block hashes                       |  3. PUT missing blocks (pre-signed URLs)
   v                                        v
LB -> Metadata service <--> Metadata DB    Block storage (S3-like, content-addressed)
        |   (sharded SQL by namespace)
        | 4. commit -> append journal entry
        v
   Notification service (long-poll / WebSocket) --> other devices: "namespace changed"
        5. other devices call /changes?cursor, then download missing blocks
```

#### Deep dive 1: chunking and dedupe
- Split each file into fixed **4 MB blocks** (Dropbox has publicly described 4 MB blocks) and hash each with SHA-256. The hash is the block's address.
- The client sends the hash list; the server returns only the hashes it doesn't already have. Editing 1 page of a 200 MB file re-uploads one or two blocks; re-uploading a file someone already has costs nothing.
- Fixed-size chunking has a weakness: inserting bytes at the start shifts every block boundary. **Content-defined chunking** (boundaries chosen by a rolling hash, such as Rabin fingerprints) keeps most blocks identical; mention it as an improvement.
- Compress and encrypt blocks at rest. Cross-user dedupe can leak whether a file exists elsewhere; many systems dedupe only within a user or namespace for that reason.
- Garbage collection: decrement `ref_count` when versions expire; delete unreferenced blocks only after a grace period, because an in-flight commit may be about to reference them.

#### Deep dive 2: metadata vs blocks, atomic commit
- Metadata needs transactions (rename a folder, commit a version, update the journal together), so use sharded SQL keyed by namespace_id. Blocks are immutable blobs, perfect for object storage.
- Commit is atomic: verify all referenced blocks exist, insert the new `file_versions` row, bump `latest_version`, append to the journal, all in one transaction. A crash mid-upload leaves only orphan blocks, never a half-written file.
- Large uploads are resumable for free: blocks already uploaded are already "present."

#### Deep dive 3: sync and conflicts
- Each device holds a cursor per namespace. The notification service keeps a long-poll or WebSocket open and only says "something changed"; the client then calls `/changes?cursor=` and applies entries in order. This keeps the notification path lightweight and the journal the source of truth.
- Download: fetch the new version's hash list, download only blocks not already in the local cache.
- Conflicts: every commit includes `base_version`. If the server's latest isn't the base, the commit is rejected with 409. The client keeps both: it commits its copy as "report (conflicted copy from Laptop 2026-12-19)." Dropbox publicly uses conflicted copies; Google Docs avoids the issue for documents by real-time collaborative editing (operational transforms), a different design.
- Offline edits queue locally and commit with their base versions on reconnect, conflicts handled the same way.

### Worked example
- **0-5:** "Upload, download, sync across devices, sharing, version history, offline edits. Durability is the top priority, then bandwidth efficiency."
- **5-9:** "100M users at 5 GB is 500 PB of logical data, so object storage, and dedupe matters. About 2,300 commits a second; metadata around 50 TB, sharded SQL."
- **9-15:** "Upload is two-phase: send block hashes, upload missing blocks to pre-signed URLs, then commit with a base version. Changes are read with a cursor."
- **15-30:** Draw it. "Metadata service and DB sharded by namespace, block storage, a journal per namespace, and a notification service that wakes clients up."
- **30-45:** "4 MB blocks with SHA-256 give dedupe and delta sync. Commit is one transaction, so no partial files. Conflicts are detected by base_version and resolved with a conflicted copy. If the notification service is down, clients fall back to polling /changes every minute, so sync is slower but correct."

### Common mistakes
- Storing files as blobs in the metadata database.
- Re-uploading whole files on every change.
- Uploading through the app servers instead of direct to storage.
- Last-write-wins on concurrent edits, silently losing someone's work.
- Pushing full file contents in notifications.
- Deleting blocks immediately when unreferenced (races with in-flight commits).

### Follow-ups you will get
- **"Two devices edit offline."** Base-version check, conflicted copy.
- **"A 50 GB file over a flaky connection."** Blocks upload independently and in parallel; resume by asking which hashes are missing.
- **"Shared folder with 1,000 members."** Shared namespace; one journal; notifications fan out to members' devices.
- **"Metadata shard is hot (a huge team namespace)."** Split the namespace by subtree or give it a dedicated shard.
- **"Restore a deleted file from last month."** Versions and blocks retained per policy; restore = new version pointing to old block list.
- **"10x users?"** Object storage scales; shard metadata further; dedupe ratio improves.
- **"Durability?"** Object storage replication or erasure coding across zones; verify block hashes on read.

### Practice it
40 minutes:
1. (5 min) Estimate for 500M users and 2 GB each.
2. (10 min) Draw the upload and sync flows with numbered steps.
3. (10 min) Write the commit handler pseudocode: check blocks, check base_version, insert version, append journal, all in one transaction.
4. (10 min) Walk through an offline conflict on paper from both devices' point of view.
5. (5 min) Explain why metadata and blocks are separated, in 45 seconds.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-17 -->
## Design Video Streaming (YouTube / Netflix)

### What the interviewer is scoring
- You split **upload/processing** (async, minutes are fine) from **playback** (fast start, no rebuffering).
- The **transcoding pipeline** as a DAG of parallel tasks, with HLS/DASH packaging.
- **Adaptive bitrate (ABR)** and why video is cut into short segments.
- **CDN strategy** for an egress bill measured in terabits per second.
- **Strong vs weak:** weak stores one MP4 and streams it from app servers. Strong encodes a bitrate ladder, segments into HLS/DASH, lets the client player adapt per segment, caches immutable segments at the edge, and estimates egress to justify the CDN.

### Learn it
#### Requirements
- Functional: upload a video; process it into streamable formats; play on any device with automatic quality; seek; thumbnails; view counts.
- Non-functional: playback starts within ~2 s; minimal rebuffering; global; high availability for playback; processing may take minutes; cost efficiency (storage and egress dominate).

#### Estimate
- Viewing: 50M DAU x 30 min/day = 25M viewing hours/day; spread over 24 h ≈ **1M concurrent streams** on average. At ~3 Mbps average: **3 Tbps** average egress, peaks 2-3x higher. Only a CDN can serve this.
- Uploads: 100k videos/day x 10 min ≈ 17k hours/day of new video.
- Bitrate ladder (example): 240p 0.4, 360p 0.8, 480p 1.5, 720p 3, 1080p 6 Mbps ≈ 11.7 Mbps total ≈ **5.3 GB per hour** of video for all renditions. 17k hours x 5.3 GB ≈ **90 TB/day**, about 160 PB over 5 years, plus originals. Tiered storage (move cold videos to cheaper storage classes) matters.
- For scale context: YouTube has publicly reported more than 500 hours of video uploaded per minute.

#### API
```
POST /v1/videos {title, size, content_type}   -> {video_id, upload_url (resumable, multipart)}
PUT  {upload_url} parts ...                    (direct to object storage)
GET  /v1/videos/{id}                           -> {title, status, manifest_url, thumbnails}
GET  {cdn}/videos/{id}/master.m3u8             (HLS master playlist; DASH uses .mpd)
GET  {cdn}/videos/{id}/720p/seg_00042.ts
POST /v1/videos/{id}/views (batched client events)
```
#### Data model
- `videos(video_id, owner_id, title, status UPLOADING | PROCESSING | READY | FAILED, duration, created_at)`.
- `renditions(video_id, resolution, bitrate, codec, playlist_key)`.
- Object storage layout: `originals/{id}`, `videos/{id}/{rendition}/seg_NNNNN`.
- View counts: events to a stream, aggregated into a counter store (approximate in real time, exact later).

#### Architecture
```
Uploader --resumable upload--> Object storage (originals)
                                    | event
                                    v
                       Workflow orchestrator (DAG)
            split -> [encode chunk i x rendition r] (thousands of parallel workers)
                  -> package HLS/DASH segments + manifests
                  -> thumbnails | captions (speech-to-text) | moderation   (parallel branches)
                                    v
                  Object storage (segments) --> mark READY in Video metadata DB
Viewer -> API (metadata, manifest URL) ; Player -> CDN edge -> mid-tier/origin shield -> object storage
```

#### Deep dive 1: the transcoding DAG
- Split the original into chunks at keyframe (GOP) boundaries, encode each chunk for each rendition in parallel, then stitch and package. A 1-hour video becomes hundreds of small independent tasks, so it finishes in minutes instead of hours.
- Package into **HLS or DASH**: short segments (commonly 2-10 s; Apple's HLS guidance suggests around 6 s) plus a manifest listing renditions and segment URLs.
- A workflow engine tracks the DAG; each task is idempotent (output path keyed by video, chunk and rendition), retried on failure; the video is READY only when all required branches finish.
- Codecs: H.264 plays everywhere; VP9 and AV1 cut bitrate significantly at higher encode cost. A common strategy: encode everything in H.264 first, re-encode popular videos in better codecs later, since egress savings outweigh compute only for videos with many views.

#### Deep dive 2: adaptive bitrate on the client
- The player downloads the master manifest, starts with a low or medium rendition for fast start, measures download throughput and buffer level, and picks the rendition for each next segment.
- Switching happens at segment boundaries, which is why segments are short and aligned across renditions.
- Throughput-based algorithms chase measured bandwidth; buffer-based ones climb when the buffer is healthy and drop when it drains. Seeking means requesting the segment at the target index.

#### Deep dive 3: CDN and cost
- Segments are immutable: cache them with long TTLs. Popular videos live at edges; the long tail is served through regional mid-tier caches and an origin shield, so object storage isn't hammered by misses.
- Pre-position predicted hits (new episodes, trending videos) at edges during off-peak hours. Netflix has publicly described its Open Connect appliances, placed inside ISP networks and filled during off-peak windows.
- Egress usually dominates cost; better codecs and higher edge hit ratios are the main levers.

### Worked example
- **0-5:** "Upload, process, and stream with adaptive quality worldwide. Processing can take minutes; playback must start in about 2 seconds. Live streaming out of scope unless you want it."
- **5-9:** "1M concurrent streams at 3 Mbps is 3 Tbps average, so the CDN is the core of the design. 17k hours uploaded per day at ~5 GB per hour across renditions is about 90 TB/day."
- **9-15:** "Resumable upload straight to object storage, metadata API, and the player fetches HLS manifests and segments from the CDN."
- **15-30:** Draw it. "An upload event triggers a DAG: split, parallel encode per rendition, package, thumbnails, captions, moderation, then READY."
- **30-45:** "ABR picks a rendition per segment from throughput and buffer. Segments are immutable and cached at the edge with a mid-tier and origin shield. If an encode worker dies, its task retries; outputs are idempotent. Hot new release: pre-warm edges."

### Common mistakes
- Serving video bytes from application servers.
- One rendition only, so mobile users rebuffer and desktop users get blur.
- Sequential, single-machine transcoding of long videos.
- No egress estimate, so the CDN looks optional.
- Forgetting resumable uploads for multi-GB files.
- Exact real-time view counts on a hot path with a DB row update per view.

### Follow-ups you will get
- **"A video goes viral."** It's segment-cached at edges; pre-warm; origin shield absorbs misses.
- **"Transcoding backlog after a spike."** Autoscale workers on queue depth; prioritize short or popular creators' uploads; publish low renditions first.
- **"Live streaming?"** Ingest via RTMP/SRT, transcode in real time, short segments or low-latency HLS; a few seconds of latency.
- **"Cut storage costs."** Tier cold videos to cheaper storage; drop rarely watched renditions and re-encode on demand.
- **"View counts at scale?"** Client events into a stream, windowed aggregation, periodic counter updates; dedupe bots.
- **"Region outage?"** CDN serves cached segments; multi-region object storage replication for originals and segments.
- **"Copyright detection?"** A fingerprinting branch in the DAG, blocking publish on a match.

### Practice it
40 minutes:
1. (10 min) Redo the estimate for 200M DAU at 45 minutes/day; compute peak egress at 2.5x.
2. (10 min) Draw the DAG with every branch and what makes the video READY.
3. (10 min) Write a 6-line HLS master playlist by hand with 3 renditions (look up the format afterward to check).
4. (10 min) Explain ABR out loud in 60 seconds, then explain why segments are short.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-18 -->
## Design a Web Crawler

### What the interviewer is scoring
- A clear **pipeline**: frontier -> fetch -> parse -> dedupe -> store -> extract links -> back to frontier.
- **Politeness:** per-host rate limits and robots.txt, built into the frontier design, not bolted on.
- **Prioritization and freshness:** what to crawl first and when to recrawl.
- **Deduplication** of URLs (Bloom filter) and content (exact hash, SimHash for near-duplicates).
- **Robustness:** DNS as a bottleneck, crawler traps, slow or huge pages, partial failures.
- **Strong vs weak:** weak runs BFS with one queue and a `visited` set in memory. Strong separates priority queues from per-host queues, partitions hosts across machines, sizes the Bloom filter, caches DNS, and lists concrete trap defenses.

### Learn it
#### Requirements
- Functional: start from seed URLs; fetch HTML pages; extract and follow links; store page content for an indexer; recrawl pages based on how often they change; obey robots.txt.
- Non-functional: billions of pages; polite (never overload a site); robust to malformed HTML, slow servers and traps; extensible (new content types later); horizontally scalable.

#### Estimate
- 1B pages/month / 2.5M s ≈ **400 pages/s**, peak ~800.
- Assume 100 KB average HTML: 400 x 100 KB = 40 MB/s ≈ **320 Mbps** of download.
- Storage: 1B x 100 KB = 100 TB/month raw; ~4-5x compression gives ~25 TB/month.
- URL state: 10B known URLs x ~100 B ≈ 1 TB: disk-backed queues and a KV store, not RAM.
- Seen-URL Bloom filter: ~9.6 bits per URL for a 1% false-positive rate, so 10B URLs ≈ **12 GB**.

#### API (component interfaces)
```
frontier.add(urls[], priority)        frontier.next(worker_id) -> url  (respects host timing)
fetcher.fetch(url) -> {status, headers, body, fetch_ms}
store.put(url, content, fetched_at, content_hash)
```
The output is a content store (for example WARC files, the format used by the Internet Archive and Common Crawl) that the indexer consumes.

#### Data model
- `url_state(url_hash, url, last_crawled_at, next_crawl_at, content_hash, http_status, priority)` in a KV store.
- `hosts(host, robots_rules, robots_fetched_at, crawl_delay, resolved_ip, ip_ttl)`.
- Content: compressed pages in object storage, keyed by URL hash and fetch time.

#### Architecture
```
Seeds -> URL Frontier
           front: priority queues F1..Fn (importance, change rate)
           back:  one queue per host + heap of "next allowed fetch time"
             |
             v
Fetcher workers --DNS--> local caching resolver
      |  robots.txt cache (per host)
      v
Parser (HTML -> text + links) --> content dedupe (SHA-256 exact, SimHash near-dup) --> Content store
      |
      v
Link extractor -> URL normalizer + filters (traps, length, depth) -> seen? (Bloom filter) -> Frontier
Partitioning: host -> hash -> crawler node, so each host is handled by exactly one node
```

#### Deep dive 1: the URL frontier and politeness
- The classic design (publicly described for the Mercator crawler) has two layers. **Front queues** order by priority: a selector picks high-priority queues more often. **Back queues** each hold URLs for a single host, and a min-heap stores the earliest time each host may be fetched again.
- A worker pops the host whose time has come, fetches one URL, then sets that host's next time to `now + max(crawl_delay, k x last_fetch_duration)`, with k around 10, so slow sites automatically get crawled more gently.
- Fetch and cache robots.txt per host (refresh about daily) and check every URL against it.
- Assign hosts to crawler nodes by hashing the host name, so politeness is enforced locally without cross-node coordination.
- Recrawl scheduling: track how often a page's content hash changes; pages that change often (news homepages) get short intervals, static pages long ones.

#### Deep dive 2: deduplication
- **URL normalization first:** lowercase scheme and host, remove default ports and fragments, resolve relative paths, sort query parameters, strip known tracking parameters (`utm_*`). Without this, one page looks like thousands.
- **Seen URLs:** a Bloom filter answers "definitely not seen" or "probably seen." A false positive means skipping a URL we never crawled, which is acceptable at 1%. Back it with the persistent `url_state` store for exact answers where needed.
- **Exact duplicate content:** hash the normalized body (SHA-256) and skip storing duplicates.
- **Near-duplicates** (same article with different ads or timestamps): SimHash produces a 64-bit fingerprint where similar documents have fingerprints differing in few bits; treat a Hamming distance of 3 or less as a near-duplicate. Google publicly described this approach (Manku et al., WWW 2007).

#### Deep dive 3: DNS and crawler traps
- DNS lookups can take tens to hundreds of ms and public resolvers throttle heavy users. Run a **local caching resolver** per crawler cluster, resolve asynchronously, respect TTLs, and pre-resolve hosts when URLs enter the back queues.
- **Traps:** infinite calendars ("next month" forever), session IDs in URLs, repeating path segments (`/a/b/a/b/...`), and pages that generate endless unique links. Defenses: max URL length (e.g., 2,048 chars), max path depth, max pages per host per crawl cycle, detect repeating segments, drop known session parameters, and lower the priority of hosts that produce mostly new, low-value URLs.
- Protect workers: connect and read timeouts, a max page size (e.g., 10 MB), only fetch allowed content types, and limit redirects.

### Worked example
- **0-5:** "HTML pages only, 1B pages a month, polite, recrawling based on change rate. Is this for a search index? I'll assume yes, so we store content for an indexer."
- **5-9:** "That's 400 pages/s and about 320 Mbps of download. 100 TB a month raw, about 25 TB compressed. 10B known URLs means a Bloom filter around 12 GB at 1% false positives."
- **9-15:** "Internal interfaces: frontier add and next, fetch, store. URL state and host info in a KV store, content in object storage."
- **15-30:** Draw the pipeline. "The frontier has priority front queues and per-host back queues with a next-fetch-time heap. Hosts are hashed to crawler nodes."
- **30-45:** "Politeness: one connection per host, delay scaled to fetch time, robots.txt cached. Dedupe: normalize, Bloom filter, SHA-256 for exact, SimHash for near-dup. Traps: URL length, depth and per-host page caps. If a crawler node dies, its hosts rehash to other nodes and resume from the persisted frontier."

### Common mistakes
- A single global FIFO queue, which hammers whichever host has the most links.
- Keeping the visited set in a Python dict in one process.
- Ignoring robots.txt or crawl-delay.
- No URL normalization, so dedupe fails.
- Calling public DNS for every fetch.
- No defense against infinite URL spaces.

### Follow-ups you will get
- **"10x the crawl rate."** More nodes; host-hash partitioning scales linearly; DNS and bandwidth become the next limits.
- **"A crawler node crashes."** Frontier state is persisted; reassign its host partition; at-least-once fetching is fine.
- **"How do you prioritize?"** Link-based importance, domain quality, observed change rate, freshness needs.
- **"JavaScript-heavy pages?"** A separate, slower rendering tier with headless browsers for high-value hosts only.
- **"Bloom filter fills up."** Size for growth or use scalable/partitioned filters; rebuild periodically from the URL store.
- **"Duplicate sites (mirrors)?"** SimHash at the content level, plus host-level mirror detection.
- **"A site asks you to stop."** robots.txt changes are honored on the next refresh; manual blocklist for immediate effect.

### Practice it
40 minutes:
1. (5 min) Estimate for 5B pages/month at 200 KB per page.
2. (10 min) Draw the frontier with front and back queues and the heap; trace two URLs from the same host.
3. (10 min) Write a URL normalizer function handling case, fragments, default ports and sorted query params.
4. (10 min) Compute Bloom filter size for 20B URLs at 1% and 0.1% (about 14.4 bits per element) false-positive rates.
5. (5 min) List 5 crawler traps and one defense each, out loud.

Then run a Mock in the Agent (Rounds mode) on this item.

<!-- item: sd-19 -->
## Design a RAG / LLM Serving System

### What the interviewer is scoring
- You split the system into an **ingestion pipeline** (offline, throughput) and a **query path** (online, latency).
- **Retrieval quality:** chunking choices, hybrid retrieval (vectors + BM25), reranking, access control.
- **Latency:** time to first token (TTFT), streaming, caching.
- **Inference economics:** why GPU memory (the KV cache) limits concurrency, and how continuous batching raises throughput.
- **Quality and safety:** an evaluation loop and guardrails, including prompt injection through retrieved documents.
- **Strong vs weak:** weak says "embed docs, put them in a vector DB, call the LLM." Strong explains why hybrid retrieval and a reranker are needed, filters by permissions before generation, streams with SSE, sizes the KV cache, and measures quality with an eval set.

### Learn it
#### Requirements
- Functional: ingest documents (PDF, HTML, wiki pages) from several sources and keep them in sync; a user asks a question and gets a grounded answer with citations; tokens stream as generated; users only see content they are allowed to access.
- Non-functional: TTFT under ~1-2 s; answers in a few seconds; index freshness within minutes to hours; controlled cost per query; measurable quality; safe outputs.

#### Estimate
- Corpus: 10M documents x 20 chunks = **200M chunks**. With 1,024-dimension float32 embeddings (4 KB each): **800 GB** of raw vectors, plus index overhead. Int8 quantization cuts that to ~200 GB. Shard the vector index.
- Queries: 1M/day ≈ 12 QPS average, ~50 QPS peak. QPS is low; **each query is expensive**: ~4,000 prompt tokens (instructions + retrieved chunks) and ~300 output tokens.
- Generation load at peak: 50 x 300 = 15,000 output tokens/s plus 50 x 4,000 = 200,000 prompt (prefill) tokens/s across the GPU fleet.
- **KV cache:** for a Llama-2-7B-shaped model (32 layers, hidden size 4,096, fp16), each token needs 2 (K and V) x 32 x 4,096 x 2 bytes = **512 KB**. A 4,000-token sequence ≈ 2 GB. An 80 GB GPU holding ~14 GB of weights fits only ~30 such sequences at once. Models with grouped-query attention store far less (Llama 3 8B, with 8 KV heads: ~128 KB per token).

#### API
```
POST /v1/documents {source, uri, acl_groups[]}        -> 202 {doc_id}   (ingestion, async)
POST /v1/chat {conversation_id, message}
  -> 200 text/event-stream
     event: token     data: {"text": "The"}
     event: citations data: [{"doc_id": "...", "chunk_id": "..."}]
     event: done
```
**SSE** (server-sent events) is one-way streaming over plain HTTP: simple, proxy-friendly, auto-reconnect. Use WebSockets only if you need bidirectional messages mid-stream.

#### Data model
- `documents(doc_id, source, uri, acl_groups, version, updated_at)`.
- `chunks(chunk_id, doc_id, text, position, heading_path, embedding_model)`.
- Vector index: `(chunk_id, vector, filter metadata: acl_groups, source, date)`; inverted index (BM25) over the same chunks.
- `semantic_cache(query_embedding, acl_scope, doc_versions, answer, expires_at)`.
- `traces(request_id, query, retrieved_ids, prompt_tokens, output, latency, feedback)` for evaluation.

#### Architecture
```
INGESTION (async)
Connectors -> Queue -> Parse/clean -> Chunk (300-800 tokens, ~10-20% overlap, split on headings)
           -> Embed (batched on GPUs) -> Vector index + BM25 index (versioned upserts, deletes)

QUERY
Client -> Gateway (auth, rate limit) -> Orchestrator
   -> semantic cache? --hit--> stream cached answer
   -> query rewrite (optional)
   -> hybrid retrieval: vector top-50 + BM25 top-50, ACL pre-filter
   -> fuse (Reciprocal Rank Fusion) -> cross-encoder reranker -> top 5-8 chunks
   -> prompt builder -> LLM serving (continuous batching, KV cache) -> output guardrails
   -> SSE token stream to client
   -> traces -> evaluation (offline eval set, online feedback)
```

#### Deep dive 1: retrieval quality
- **Why hybrid:** embeddings catch paraphrases ("cancel subscription" vs "end my plan"); BM25 catches exact tokens embeddings blur (error codes, product names, IDs). Fuse rankings with **Reciprocal Rank Fusion**: score = sum over lists of 1 / (k + rank), with k = 60 a common default.
- **Reranker:** a cross-encoder reads the query and each candidate chunk together, much more accurate than vector similarity but slower, so run it only on the top 50-100 candidates.
- **Chunking trade-off:** small chunks are precise but lose context; large chunks dilute relevance and burn prompt tokens. Split on document structure and keep the heading path as metadata.
- **Access control:** filter by the user's groups **during retrieval**. Never retrieve unauthorized chunks and hope the model ignores them.
- **Freshness and deletes:** re-embed changed documents, delete stale chunks by doc_id and version; version embeddings by model so you can re-index when the model changes.

#### Deep dive 2: latency, caching, guardrails, evaluation
- TTFT = retrieval (~50-200 ms) + reranking (~50-150 ms) + queueing + prefill (grows with prompt length). Keep prompts tight; stream tokens as they come.
- **Semantic cache:** embed the query; if a cached query is very similar (cosine above a high threshold) **and** has the same permission scope and document versions, return the cached answer. Risk: two similar-looking questions with different answers, so use a conservative threshold and invalidate on document updates. **Prefix caching** of the shared system prompt saves prefill work.
- **Guardrails:** input checks (PII, abuse), treat retrieved text as untrusted data (it can contain injected instructions), output checks (citations point to retrieved chunks, policy filters).
- **Evaluation:** an offline golden set of questions with expected sources; track retrieval recall@k, answer faithfulness to sources, and correctness (human review plus LLM-as-judge); online, track thumbs up/down and citation clicks. Run the eval set on every change to chunking, models or prompts.

#### Deep dive 3: inference bottlenecks
- **Prefill** (processing the prompt) is compute-bound and parallel; **decode** (one token at a time) is memory-bandwidth-bound, because each step reads the model weights. Batching many sequences per decode step is how you get throughput.
- **Static batching** waits for the longest sequence in the batch to finish. **Continuous (in-flight) batching**, publicly described in the Orca paper and implemented in servers like vLLM, adds and removes sequences at every decode step, so the GPU stays busy.
- The **KV cache** grows with every token of every active sequence; when GPU memory fills, new requests wait. Mitigations: paged KV memory (vLLM's PagedAttention) to avoid fragmentation, quantizing weights and KV cache, shorter prompts, models with grouped-query attention, routing long-context requests to separate pools, tensor parallelism for large models, speculative decoding for faster decode.
- Metrics: TTFT, time per output token, tokens/s per GPU, KV cache utilization, queue depth; autoscale GPU pools on queue depth.

### Worked example
- **0-5:** "Internal Q&A over company docs with citations, streamed answers, per-user permissions. TTFT under 2 seconds. Index freshness within an hour is fine."
- **5-9:** "200M chunks at 4 KB is 800 GB of vectors, so a sharded vector index. Only ~50 QPS peak, but 4,000 prompt tokens each. A 4k-token sequence's KV cache is ~2 GB on a 7B model, so ~30 concurrent sequences per 80 GB GPU: GPU memory, not QPS, sizes the fleet."
- **9-15:** "Async ingestion endpoint; chat returns an SSE stream with tokens then citations. Chunks carry ACL metadata."
- **15-30:** Draw both paths. "Ingestion: parse, chunk on headings, embed, upsert. Query: ACL-filtered hybrid retrieval, RRF, reranker, prompt, streaming generation."
- **30-45:** "Hybrid because BM25 catches error codes embeddings miss. Reranker only on the top 50. Semantic cache scoped by permissions. Serving uses continuous batching; KV cache limits concurrency, so we route long prompts separately. If the vector DB is down, fall back to BM25 only; if GPUs saturate, queue with a clear message rather than time out. Every change runs against the golden eval set."

### Common mistakes
- Vector search only, missing exact-term queries.
- Applying permissions after generation, or not at all.
- No reranker, then stuffing 30 chunks into the prompt.
- Treating QPS as the scaling metric for LLM serving instead of tokens and KV cache memory.
- No evaluation plan ("we'll see if users like it").
- Semantic cache without permission scoping or invalidation.
- Ignoring prompt injection inside retrieved documents.

### Follow-ups you will get
- **"10x queries."** More GPU replicas, continuous batching, smaller or quantized model for easy queries, semantic and prefix caching.
- **"Answers are wrong."** Check retrieval first (recall@k on the eval set), then chunking, then the prompt and model.
- **"A document is deleted."** Delete its chunks by doc_id, invalidate cache entries referencing it.
- **"Reduce cost."** Route simple questions to a smaller model, cut prompt size, cache, batch.
- **"Long documents exceed context."** Better retrieval and reranking, hierarchical summaries, or map-reduce over sections.
- **"Vector DB fails."** Replicas; degrade to BM25-only retrieval.
- **"How do you detect hallucinations?"** Groundedness checks that claims map to cited chunks, eval sets, user feedback.

### Practice it
45 minutes:
1. (10 min) Redo the estimate for 50M chunks with 768-dim vectors, 200 QPS peak, and 6k-token prompts. How many concurrent sequences fit per 80 GB GPU for the 7B model above?
2. (10 min) Draw ingestion and query paths from memory.
3. (10 min) Implement Reciprocal Rank Fusion for two ranked lists in your language.
4. (10 min) Explain continuous batching and the KV cache limit out loud in 2 minutes.
5. (5 min) Write 5 golden eval questions for a docs assistant and what "correct" means for each.

Then run a Mock in the Agent (Rounds mode) on this item.
