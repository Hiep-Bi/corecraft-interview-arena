import type { SystemDesignEnOverlay } from './localize';

export const EN_SYSTEM_DESIGN_PROBLEMS: Record<string, SystemDesignEnOverlay> = {
  // ================= SWE HLD (#43–#50) =================
  'sd-url-shortener': {
    subtitle: 'Global URL Shortener at 100M DAU, 100:1 Read/Write ratio, < 20ms p99 redirect',
    description:
      'Design a global URL shortening service (Bitly / TinyURL) producing unique 7-char Base62 codes with sub-30ms redirect latency and asynchronous click analytics.',
    functionalReqs: [
      'Generate unique 7-character `[a-zA-Z0-9]` short codes (62^7 ≈ 3.5 trillion combinations).',
      'Redirect short URLs to original URLs with p99 < 30ms.',
      'Support optional TTL expiration and async click analytics.',
    ],
    nonFunctionalReqs: [
      'Extreme read-heavy load (100:1) — prioritize High Availability (AP).',
      'Zero ID collisions across concurrent stateless write servers.',
      'Non-predictable codes and resilience against viral celebrity hotspots.',
    ],
    capacityNotes:
      'Each record holds shortCode (7B) + longUrl (~250B) + metadata (~240B) ≈ 500 Bytes.',
    signals: [
      { trigger: '100:1 Read:Write + Pareto 80/20 hot links', meaning: 'Disk DB cannot handle 100K+ read QPS directly.', leadsTo: 'Redis LRU Cache-Aside + CDN Edge Redirect for viral links' },
      { trigger: 'Concurrent write servers generating collision-free 7-char codes', meaning: 'Truncated hashes risk collisions; single SQL auto-increment is a SPOF.', leadsTo: 'Batch Range ID Coordinator (Etcd/Raft) + Base62 + Scramble' },
      { trigger: 'Click analytics must NOT slow down the redirect hot path', meaning: 'Sync analytics writes ruin p99.', leadsTo: 'Fire-and-forget Kafka event pipeline -> ClickHouse' },
    ],
    scenarios: {
      'sd1-q1': {
        context: 'Production crisis: Cache Stampede / Thundering Herd on a viral Hot Key.',
        question: 'A celebrity link surges to 500,000 clicks/sec right as its Redis TTL expires! What happens and how do you stop it?',
        options: {
          a: { label: 'Scale up Database disk size and add more DB CPU cores.', critique: 'Doesn’t fix the root cause—500K simultaneous cache misses will still exhaust DB connections instantly.' },
          b: { label: 'Use Request Coalescing (Singleflight) on App Servers + short L1 local cache (5–30s) + Probabilistic Early TTL Refresh.', critique: 'SENIOR LEVEL! Singleflight collapses thousands of concurrent misses into ONE DB query, while L1 local cache protects Redis itself from hot-key saturation.' },
          c: { label: 'Disable Redis TTL forever so keys never expire.', critique: 'Causes unbounded RAM growth and stale redirects when links are edited or deleted.' },
        },
      },
      'sd1-q2': {
        context: 'Production crisis: Cache Penetration Attack.',
        question: 'An attacker sends 100,000 req/s for RANDOM non-existent short codes (`/zzzz999`), missing Redis every time and hammering the DB. How do you defend?',
        options: {
          a: { label: 'Place a Bloom Filter in front of Cache/DB + Negative Caching (cache `NULL` with short 60s TTL for repeated misses).', critique: 'EXCELLENT! A Bloom Filter rejects 99%+ non-existent keys in O(k) using tiny RAM before touching the DB.' },
          b: { label: 'Switch Redis eviction from LRU to LFU.', critique: 'LFU cannot help when keys don’t exist in the cache at all.' },
          c: { label: 'Add a SQL B-Tree index on `shortCode`.', critique: 'Even with an index, 100K lookups/sec will saturate DB IOPS.' },
        },
      },
    },
    deepDiveChecklist: [
      { topic: 'Collision-free ID generation', whatToMention: 'Compare Hash+Truncate vs Batch Range ID + Base62 + Feistel Scramble.' },
      { topic: 'Hot Key & Thundering Herd defense', whatToMention: 'L1 Local Cache + Singleflight + CDN Edge Redirect.' },
      { topic: 'Cache Penetration defense', whatToMention: 'Bloom Filter + Negative Caching + Edge Rate Limiting.' },
    ],
  },
  'sd-distributed-rate-limiter': {
    subtitle: 'Protect 500K QPS multi-node gateways against Race Conditions & Cascading Failures',
    description:
      'Design a distributed API Gateway Rate Limiter across 200 gateway nodes with dynamic per-tier rules, < 3ms overhead, and zero race conditions.',
    functionalReqs: [
      'Enforce dynamic rules by User ID, IP, Endpoint, and Plan Tier.',
      'Return standard HTTP `429 Too Many Requests` with `X-RateLimit-Remaining` and `Retry-After`.',
      'Propagate rule changes within seconds without restarting gateways.',
    ],
    nonFunctionalReqs: [
      'Ultra-low latency overhead (< 2–5ms p99).',
      'Zero race conditions across 200 concurrent gateway instances.',
      'Fault tolerance: Redis outages must NOT take down core business APIs.',
    ],
    capacityNotes:
      'Each active client occupies ~64 Bytes in a Redis Hash with auto-expiring TTL -> 10M concurrent active clients fit in ~640 MB RAM!',
    scenarios: {
      'sd2-q1': {
        context: 'Concurrency & Data-Plane Latency Deep-Dive.',
        question: 'Why use a **Redis Lua Script** instead of `GET` -> compute in App -> `SET`, or a Distributed Lock?',
        options: {
          a: { label: 'Because Lua executes faster than Go or Node.js.', critique: 'Not the real reason—the win is Atomicity and network round-trips (RTT).' },
          b: { label: 'Redis runs Lua scripts atomically on its single thread, eliminating race conditions in EXACTLY 1 network RTT without distributed lock overhead.', critique: '100% SPOT ON! GET+SET takes 2 RTT and races; Distributed Locks take 3–4 RTT and risk deadlocks. `EVALSHA` Lua gives atomic 1-RTT execution.' },
          c: { label: 'Because Redis lacks an `INCR` command.', critique: 'Redis has `INCR`, but Token Bucket / Sliding Window needs multi-field conditional read-modify-write atomicity.' },
        },
      },
    },
    deepDiveChecklist: [
      { topic: 'Rate Limiting Algorithms', whatToMention: 'Compare Token Bucket (bursty), Leaky Bucket (smooth), Fixed Window (2x edge bug), Sliding Window Counter.' },
      { topic: 'Multi-node Race Conditions', whatToMention: 'Atomic 1-RTT Redis `EVALSHA` Lua Script.' },
      { topic: 'Redis Failure Mode', whatToMention: 'Circuit Breaker + Fail-Open with local fallback vs Fail-Closed for sensitive endpoints.' },
    ],
  },
  'sd-realtime-chat': {
    subtitle: '50M concurrent WebSockets, strict message ordering & billions of messages on LSM-Tree DB',
    description:
      'Design a real-time 1-1 & group messaging system (WhatsApp / Slack) supporting multi-device sync, delivery receipts, and accurate Online/Offline presence.',
    functionalReqs: [
      'Low-latency bidirectional messaging for 1-1 and group chats (up to 500 members).',
      'Durable history with cursor-based offline catch-up sync.',
      'Accurate Online / Last Seen presence without hammering the DB.',
    ],
    nonFunctionalReqs: [
      'Consistent message ordering per channel across all devices.',
      'At-Least-Once delivery + Client Idempotency (`client_msg_id`) to prevent duplicates.',
      'Horizontal scaling for 50M long-lived stateful WebSocket connections.',
    ],
    capacityNotes:
      'Average text message + metadata ≈ 256 Bytes. Images/videos go straight to S3 + CDN with only URLs stored in messages.',
    scenarios: {
      'sd3-q1': {
        context: 'Famous Discord Engineering architecture lesson at trillion-message scale.',
        question: 'Why did Discord change Cassandra partition keys from `channel_id` to `(channel_id, bucket_10_days)`?',
        options: {
          a: { label: 'To encrypt chat history more securely.', critique: 'Partition keys control shard placement, not encryption.' },
          b: { label: 'To prevent Unbounded / Hot Partitions: multi-year active channels grow single partitions to hundreds of GB, stalling compaction and GC on that node.', critique: 'ARCHITECTURAL GOLD! Time-bucketing keeps every partition compact (~100MB) and spreads load evenly across the cluster.' },
          c: { label: 'Because Cassandra deletes data after 10 days.', critique: 'Cassandra stores data indefinitely; 10-day buckets bound partition size cleanly.' },
        },
      },
    },
    deepDiveChecklist: [
      { topic: 'Distributed Message Ordering', whatToMention: '64-bit Snowflake IDs (never trust client clocks!).' },
      { topic: 'Duplicate Message Prevention', whatToMention: 'Client-generated UUID `client_msg_id` + server idempotency check.' },
      { topic: 'Time-Series Partition Modeling', whatToMention: 'Time-bucketing `(channel_id, bucket)` on LSM-Tree DB (Scylla/Cassandra).' },
    ],
  },
  'sd-social-news-feed': {
    subtitle: '300M DAU News Feed solving the 50M-follower Celebrity problem via Hybrid Fan-Out',
    description:
      'Design a Home Timeline / News Feed (Twitter/X) loading in < 200ms while gracefully handling celebrities with 50M+ followers.',
    functionalReqs: [
      'Publish posts and propagate quickly to followers’ Home Timelines.',
      'Infinite-scroll timeline with zero duplicates via Cursor Pagination.',
    ],
    nonFunctionalReqs: [
      '100:1 read-heavy load with p99 < 200ms.',
      'Eventual consistency (1–5s propagation delay acceptable).',
    ],
    capacityNotes:
      'Thin Redis ZSET Timelines store only 500 8-byte `post_id`s (~4KB/active user); full post bodies & media are hydrated from Post Cache & CDN.',
    scenarios: {
      'sd46-q1': {
        context: 'Data Modeling & Memory Efficiency Deep-Dive.',
        question: 'Why store only `post_id`s in Redis Timelines instead of embedding full post JSON + author profiles?',
        options: {
          a: { label: 'Because Redis cannot store JSON strings.', critique: 'Redis handles JSON fine.' },
          b: { label: 'Cuts RAM by 50–100× and avoids stale copies when authors edit/delete posts or change avatars (single source in Post Cache hydrated via batch `MGET`).', critique: '100% CORRECT! Thin ID-only timelines + batch hydration is the Twitter/Meta gold standard.' },
        },
      },
    },
  },
  'sd-flash-sale-inventory': {
    subtitle: 'Zero-Overselling Flash Sale under 500K QPS spikes via Redis Lua + Load-Leveling Queue',
    description:
      'Design an inventory booking engine (Shopee / Ticketmaster) where 500,000 users compete for 1,000 discounted items at 00:00 with **zero overselling** and automatic 10-minute unpaid restock.',
    functionalReqs: [
      'Strictly enforce exact stock limits and 1 item per user.',
      'Release reserved inventory automatically if unpaid after 10 minutes.',
    ],
    nonFunctionalReqs: [
      'Strong consistency (CP) on stock counts—never sell 1,001 items for 1,000 stock.',
      'Absorb 500K QPS at edge/Redis so only the ~1,000 winning orders reach the SQL DB.',
    ],
    capacityNotes:
      'The bottleneck is NOT disk volume—it is extreme contention on ONE hot row (`product_id = 999`) during the first 5 seconds!',
    scenarios: {
      'sd47-q1': {
        context: 'Database Concurrency Control Fundamentals.',
        question: 'Why is `UPDATE products SET stock = stock - 1 WHERE id = 999 AND stock >= 1` strictly safer than `SELECT stock` in app code followed by `UPDATE`?',
        options: {
          a: { label: 'Evaluating `stock >= 1` inside the UPDATE’s row lock performs an atomic Compare-And-Swap, preventing Lost Update / TOCTOU race conditions.', critique: 'EXACTLY! Separate SELECT + UPDATE allows concurrent requests to read `stock = 1` and drive inventory negative.' },
          b: { label: 'Because SQL UPDATE statements never take row locks.', critique: 'Opposite—UPDATE takes an exclusive row lock guaranteeing atomic evaluation.' },
        },
      },
    },
  },
  'sd-distributed-job-scheduler': {
    subtitle: 'Schedule 10M cron/delayed jobs with Time-Bucket Sharding, Leases & Fencing Tokens',
    description:
      'Design a fault-tolerant distributed scheduler (Temporal / AWS EventBridge) guaranteeing no lost jobs and no zombie split-brain overwrites when workers crash.',
    functionalReqs: [
      'Schedule one-shot (`run_at`) and recurring cron jobs with retry backoff & DLQ.',
      'Recover automatically when a worker dies mid-execution.',
    ],
    nonFunctionalReqs: [
      'Trigger jitter < 2 seconds.',
      'Zero Single Point of Failure—horizontally scalable shard pollers.',
    ],
    capacityNotes: 'At 50K jobs/sec across 64 shards, each shard only pulls ~780 due jobs/sec—well within a single DB node’s IOPS!',
    scenarios: {
      'sd48-q1': {
        context: 'Classic Split-Brain Zombie Worker problem in Distributed Systems.',
        question: 'Worker A’s 30s lease expires during a 45s GC pause; Worker B takes over. At second 46 Worker A wakes up and attempts to commit! How do you stop Worker A?',
        options: {
          a: { label: 'Increment a monotonic **Fencing Token** (`epoch = 1 -> 2`) on every lease grant; downstream storage rejects any write with `token < lastSeenToken`!', critique: 'STAFF ENGINEER LEVEL! Fencing tokens mathematically eliminate zombie writes across arbitrary network/GC pauses.' },
          b: { label: 'Increase lease duration to 10 minutes.', critique: 'Only slows down real crash detection without fixing the fundamental race condition.' },
        },
      },
    },
  },
  'sd-video-streaming': {
    subtitle: 'Resumable GB Uploads, Parallel GOP DAG Transcoding & Multi-Tier ABR CDN (YouTube/Netflix)',
    description:
      'Design a global video streaming platform supporting resumable multi-GB uploads, parallel multi-resolution transcoding (`360p–4K`), and stutter-free HLS/DASH adaptive streaming.',
    functionalReqs: [
      'Direct-to-S3 resumable chunked uploads via Presigned URLs.',
      'Adaptive Bitrate (ABR) playback adapting seamlessly between Wi-Fi and 4G.',
    ],
    nonFunctionalReqs: [
      '95%+ egress served from ISP/Edge CDNs (< 1.5s startup time).',
      'Eleven-nines (99.999999999%) video durability.',
    ],
    capacityNotes: '500 hours uploaded/min across multiple resolutions generate petabytes weekly; 95%+ of read bandwidth is offloaded to Edge CDN PoPs.',
    scenarios: {
      'sd49-q1': {
        context: 'Big Tech Media Transcoding Architecture.',
        question: 'Why split a 2-hour video into 4–10s GOP segments for a parallel DAG transcoding pipeline instead of encoding on one big machine?',
        options: {
          a: { label: 'Cuts processing from hours to minutes via horizontal parallelism, naturally outputs 4s ABR HLS/DASH chunks, and isolates retries to a single failed chunk!', critique: '100% SPOT ON! Parallel speedup + ABR chunking + chunk-level fault isolation.' },
          b: { label: 'Because FFmpeg cannot read files larger than 100MB.', critique: 'FFmpeg reads multi-GB files easily; chunking is for parallel latency and fault isolation.' },
        },
      },
    },
  },
  'sd-search-autocomplete': {
    subtitle: 'Top-5 Search Typeahead in < 50ms at 200K QPS via Immutable Sharded Top-K Trie',
    description:
      'Design Google Suggest / Shopee Typeahead returning Top-5 trending completions for every keystroke in `< 50ms` using precomputed Top-K Trie nodes and offline aggregation.',
    functionalReqs: [
      'Return Top-5 suggestions ranked by recent frequency + time decay.',
      'Filter unsafe/banned queries before serving.',
    ],
    nonFunctionalReqs: [
      'Ultra-low latency p99 < 50ms (faster than human typing speed).',
      'Eventual freshness (15–60 min batch updates acceptable).',
    ],
    capacityNotes: 'Average 6-char search after 150ms client debounce sends ~3 requests -> ~35K avg QPS, ~100K–200K peak QPS!',
    scenarios: {
      'sd50-q1': {
        context: 'Lock-Free Read Path Design at 200K QPS.',
        question: 'Why build immutable Trie snapshots offline and atomic-swap them instead of updating the live Trie on every search click?',
        options: {
          a: { label: 'Live writes at 200K QPS cause severe lock contention on root nodes and ruin p99 latency, while autocomplete does not need millisecond write visibility!', critique: 'SENIOR LEVEL! Immutable Read-Only Trie + Atomic Pointer Swap delivers 100% lock-free reads and instant rollback.' },
          b: { label: 'Because Tries do not support `insert()`.', critique: 'Tries support `insert()` trivially—the constraint is multi-core read/write lock contention.' },
        },
      },
    },
  },

  // ================= AI SYSTEM DESIGN HLD (#91–#100) =================
  'ai-sd-enterprise-rag': {
    subtitle: '100M-Doc Enterprise Hybrid RAG with Zero ACL Permission Leakage & Citation Grounding',
    description:
      'Design a corporate knowledge RAG platform (Glean / Notion AI) syncing Drive, Slack, and Jira with live permission enforcement, hybrid BM25+HNSW retrieval, Cross-Encoder reranking, and verified citations.',
    functionalReqs: [
      'Incremental CDC sync on document edits, deletes, and permission changes.',
      'Grounded answers with clickable `[1][2]` citations and abstention when unsupported.',
    ],
    nonFunctionalReqs: [
      'Zero Permission Leakage: retrieve strictly chunks permitted by live `user_acl_groups`.',
      'Time-to-First-Token (TTFT) < 1.2s at p95.',
    ],
    capacityNotes:
      '1B chunks × 1536 Float32 = 6 TB raw RAM! Scalar Quantization (Int8) cuts to 1.5 TB; Binary Quantization + Disk Rescore fits in ~200 GB RAM!',
    scenarios: {
      'aisd91-q1': {
        context: 'Stale ACL Security Crisis in Enterprise RAG.',
        question: 'An employee loses Finance Drive access this morning and queries the RAG bot 5 minutes later. How do you guarantee zero data leakage?',
        options: {
          a: { label: 'Rely solely on a static `allowed_users` array frozen inside the Vector DB last week.', critique: 'DANGEROUS! Static per-user lists go stale immediately and require re-indexing millions of chunks on org changes.' },
          b: { label: 'Store Group/Role IDs on chunks + resolve live user groups from IdP at query time + perform a Live ACL check on the final Top-5 `doc_id`s before sending to the LLM!', critique: 'ENTERPRISE GOLD! Fast group pre-filtering + <10ms live verification on Top-5 guarantees ZERO stale-ACL leakage!' },
        },
      },
    },
  },
  'ai-sd-llm-inference-engine': {
    subtitle: '100K Tokens/sec LLM Serving via Prefill-Decode Disaggregation, PagedAttention & Prefix Routing',
    description:
      'Architect a GPU inference cluster serving 70B+ models optimizing BOTH Time-to-First-Token (TTFT) and Inter-Token Latency (ITL) by separating compute-bound Prefill from memory-bandwidth-bound Decode.',
    functionalReqs: [
      'Stream SSE completions for both short prompts and 64K shared-prefix agent contexts.',
      'Maximize tokens/sec/GPU while honoring strict TTFT & ITL SLAs.',
    ],
    nonFunctionalReqs: [
      'TTFT p95 < 400ms; ITL p95 < 30ms (~33+ tok/s/user).',
      '>90% HBM VRAM utilization via PagedAttention + FP8 KV-Cache.',
    ],
    capacityNotes:
      'Llama-3 70B (GQA 8 KV heads, 80 layers, FP8): 1 token KV-Cache ≈ 160 KB -> 100K context tokens ≈ 16 GB VRAM; 70B FP8 weights ≈ 70 GB.',
    scenarios: {
      'aisd92-q1': {
        context: 'Production LLM Serving Optimization at Anthropic / DeepSeek / Cursor.',
        question: 'Why does switching from Round-Robin load balancing to **Prefix-Aware Routing** cut TTFT by up to 80% for AI Agents?',
        options: {
          a: { label: 'Agents resend identical multi-thousand-token System Prompts, tool schemas, and prior history every turn—routing matching prefixes to the same GPU hits Radix KV-Cache and skips 90% of Prefill compute!', critique: 'EXACTLY! Prefix KV-Cache reuse is the single biggest latency & cost win for agentic workloads.' },
          b: { label: 'Because Round-Robin does not support SSE streaming.', critique: 'Round-Robin supports SSE fine, but scatters multi-turn requests across GPUs causing 100% prefix cache misses.' },
        },
      },
    },
  },
  'ai-sd-coding-assistant': {
    subtitle: 'Sub-150ms Tab Autocomplete (FIM + Speculative Edits) + Multi-File AST/LSP Coding Agent',
    description:
      'Design an AI Coding Assistant (Cursor / Copilot) unifying an ultra-fast `< 150ms` inline Fill-in-the-Middle Tab path with a deep multi-file Agentic path powered by Tree-sitter AST and Merkle-tree repo sync.',
    functionalReqs: [
      'Inline Fill-in-the-Middle (FIM) ghost completions using both prefix and suffix context.',
      'Fast incremental codebase indexing across 100K-file repos on branch switches.',
    ],
    nonFunctionalReqs: [
      'Tab completion p95 < 150ms (slower than 300ms feels sluggish).',
      'Zero Data Retention privacy mode.',
    ],
    capacityNotes: '5M devs × 400 Tab calls/day = 2B FIM calls/day (~150K peak QPS) — requires FP8 small models + Prompt-Lookup Speculative Edits to be profitable.',
    scenarios: {
      'aisd93-q1': {
        context: 'Secret behind 1,000+ tok/s Instant Code Apply.',
        question: 'Why does **Speculative Edits** achieve 1,000+ tokens/sec when rewriting a 200-line file?',
        options: {
          a: { label: 'Most lines remain unchanged from the original file: feeding the existing file’s tokens directly as Draft Tokens lets the GPU verify 50+ identical lines in ONE parallel forward pass!', critique: 'BRILLIANT! Zero extra draft model needed—the file itself acts as an 80–95% accurate speculator!' },
          b: { label: 'Because it zips the source file before sending to the GPU.', critique: 'Compression does not accelerate autoregressive Transformer decoding.' },
        },
      },
    },
  },
  'ai-sd-multi-agent-sandbox': {
    subtitle: 'Hardware-Isolated Firecracker MicroVMs + Durable Event-Sourced Checkpointing for Long-Running Agents',
    description:
      'Architect a platform running 100K autonomous code/browser agents safely executing untrusted AI code while surviving crashes and multi-day Human-in-the-Loop pauses.',
    functionalReqs: [
      'Provision isolated code execution sandboxes in < 500ms per agent session.',
      'Persist every Thought/Tool step durably so agents sleep at 0 CPU during HITL approvals and resume seamlessly.',
    ],
    nonFunctionalReqs: [
      'Hardware-level kernel isolation (Firecracker MicroVM)—never raw Docker containers sharing host kernel.',
      'Zero-secret sandboxes & strict egress firewall blocking cloud metadata (`169.254.169.254`).',
    ],
    capacityNotes: 'With 100K concurrent sessions and ~10% actively executing code at any instant, Durable Suspend lets ~10K active MicroVMs serve all 100K agents!',
    scenarios: {
      'aisd94-q1': {
        context: 'Zero-Trust AI Sandbox Security.',
        question: 'Why must you NEVER inject real `STRIPE_SECRET_KEY` or `GITHUB_TOKEN` env vars inside an AI Agent’s code execution sandbox?',
        options: {
          a: { label: 'Malicious packages or Indirect Prompt Injection can dump `process.env` and exfiltrate secrets! Keep secrets in an external **Tool Auth Proxy** outside the sandbox!', critique: 'ZERO-TRUST GOLD! Separating execution sandboxes from credential vaults is non-negotiable for enterprise agents.' },
          b: { label: 'Because Firecracker MicroVMs do not support environment variables.', critique: 'Firecracker runs full Linux; the reason is strictly secret exfiltration prevention.' },
        },
      },
    },
  },
  'ai-sd-voice-ai-agent': {
    subtitle: 'Sub-500ms Conversational Voice AI via WebRTC UDP, VAD Barge-In & Pipelined ASR → LLM → TTS',
    description:
      'Design a natural real-time Voice AI agent responding in `< 500ms` mouth-to-ear latency with instant `< 100ms` Barge-In interruption when users speak over the AI.',
    functionalReqs: [
      'Full-duplex natural conversation under 500ms latency.',
      'Instant Barge-In: stop speaking immediately when the user interrupts.',
    ],
    nonFunctionalReqs: [
      'WebRTC UDP 20ms audio frames (avoiding TCP Head-of-Line blocking).',
      'Overlapped streaming pipeline—never wait for full ASR, full LLM, or full TTS audio.',
    ],
    capacityNotes: 'Tight 500ms latency budget: WebRTC network (40ms) + VAD/ASR tail (160ms) + LLM TTFT & first clause (180ms) + Streaming TTS TTFB (120ms) = 500ms!',
    scenarios: {
      'aisd95-q1': {
        context: 'Production Barge-In State Synchronization.',
        question: 'The user interrupts the AI 3 seconds into a 15-second explanation. What exact sequence must execute?',
        options: {
          a: { label: 'Fire `AbortSignal` to cancel in-flight LLM & TTS streams, flush the WebRTC audio output buffer immediately, AND **truncate the assistant’s chat history to the exact words actually spoken before interruption**!', critique: 'EXPERT DETAIL! Forgetting to truncate spoken history makes the LLM hallucinate that the user heard the unspoken remainder!' },
          b: { label: 'Finish playing the current sentence before listening.', critique: 'Creates frustrating legacy IVR feel instead of natural conversation.' },
        },
      },
    },
  },
  'ai-sd-distributed-training': {
    subtitle: '1,024-GPU LLM Pre-Training Cluster: 3D Parallelism (NVLink TP + IB FSDP) & Async Checkpointing',
    description:
      'Design a 1,024-H100 training cluster for 70B+ LLMs maximizing MFU (>50%) and surviving frequent hardware GPU failures via 2-second Async RAM Checkpointing and Hot-Spare swaps.',
    functionalReqs: [
      'Shard >1.1 TB of 70B model weights, gradients, and AdamW states across 1,024 GPUs.',
      'Detect failed/straggler GPUs and recover via Hot-Spare nodes in < 2 minutes.',
    ],
    nonFunctionalReqs: [
      'Overlap communication & compute to sustain >45–55% MFU.',
      'Non-blocking checkpointing (2s GPU pause instead of 15-min stall).',
    ],
    capacityNotes: 'Mixed-precision AdamW memory rule: 70B params × 16 Bytes (BF16 weight+grad + FP32 master+m+v) = 1.12 TB before activations!',
    scenarios: {
      'aisd96-q1': {
        context: 'Hardware-Topology Matching in Distributed ML Systems.',
        question: 'On 16 nodes (8× H100 per node with 900 GB/s NVLink inside, 400 Gbps InfiniBand between nodes), why place **Tensor Parallelism (TP=8) intra-node** and **FSDP/Pipeline inter-node**?',
        options: {
          a: { label: 'Tensor Parallelism requires blocking `All-Reduce` twice per Transformer layer (needs 900 GB/s NVLink), while FSDP/Pipeline communicate less frequently and overlap cleanly across InfiniBand!', critique: 'DEEP-TECH PERFECTION! Matching collective communication intensity to NVLink vs InfiniBand bandwidth is the key to >50% MFU.' },
          b: { label: 'Because PyTorch cannot run Data Parallel inside a single node.', critique: 'DDP/FSDP works intra-node too; the constraint is TP’s extreme bandwidth requirement.' },
        },
      },
    },
  },
  'ai-sd-two-tower-recsys': {
    subtitle: '4-Stage RecSys Funnel (100M → 500 → 50 → 10 in < 100ms) with Real-Time Feedback Loop',
    description:
      'Design a TikTok/YouTube-scale recommendation funnel combining Two-Tower ANN Candidate Generation, Multi-Task Deep Ranking, Diversity/Bandit Re-Ranking, and seconds-fresh streaming features.',
    functionalReqs: [
      'Adapt feed within seconds of user watch/skip interactions.',
      'Solve Cold-Start for brand-new videos via exploration slots.',
    ],
    nonFunctionalReqs: [
      'End-to-end funnel p99 < 100ms at 500K QPS.',
      'Prevent Filter Bubbles via diversity constraints & Multi-Armed Bandits.',
    ],
    capacityNotes: 'Stage 1 ANN filters out 99.9995% of 100M videos in 15ms; Stage 2 GPU Ranker scores only 500 candidates in ~40ms.',
    scenarios: {
      'aisd97-q1': {
        context: 'Fundamental Multi-Stage RecSys Design.',
        question: 'Why use a **Two-Tower Model** at Stage 1 (Recall) and a heavy **Cross-Network / DLRM** at Stage 2 (Ranking)?',
        options: {
          a: { label: 'Two-Tower decouples User & Item towers so all 100M item embeddings are precomputed offline for O(log N) ANN lookup, while Stage 2 runs deep cross-feature interactions on just 500 candidates for top precision!', critique: '100% SPOT ON! That trade-off is the entire foundation of modern RecSys & Ads funnels.' },
          b: { label: 'Because Two-Tower is more accurate than DLRM but slower.', critique: 'Opposite—Two-Tower is much faster (ANN-indexable) but lacks deep feature crosses.' },
        },
      },
    },
  },
  'ai-sd-fraud-detection-ml': {
    subtitle: 'Sub-30ms Real-Time Fraud ML with Flink Velocity Features, Point-in-Time Store & Drift Monitor',
    description:
      'Architect a Stripe Radar-grade fraud scoring engine returning `ALLOW / STEP_UP_OTP / BLOCK` in `< 30ms` while preventing Temporal Data Leakage, Training-Serving Skew, and Concept Drift.',
    functionalReqs: [
      'Score card transactions in `< 30ms` combining hard rules + fast GBDT/NN models.',
      'Compute real-time sliding velocity features (`tx_count_5m`, `distinct_devices_1h`).',
    ],
    nonFunctionalReqs: [
      'Critical-path p99 < 30ms with safe rule-based fallback on ML timeout.',
      'Handle 0.1% fraud class imbalance and 30–90 day delayed chargeback labels.',
    ],
    capacityNotes: '30ms p99 budget: Network (4ms) + Redis Batch Feature Fetch (5ms) + Hard Rules (1ms) + Compiled LightGBM/ONNX (3ms) = ~13ms p99!',
    scenarios: {
      'aisd98-q1': {
        context: 'Most Expensive ML Engineering Bug in Production.',
        question: 'Your offline Fraud model hit 0.97 PR-AUC but flopped in production because training joined current `users.total_chargebacks` onto 6-month-old transactions. What bug is this and how do you fix it?',
        options: {
          a: { label: '**Temporal / Target Data Leakage** (leaking future outcomes into past training rows)! Fix with **Point-in-Time (`ASOF`) Joins** in a Unified Feature Store using only values known at `tx.timestamp`!', critique: 'SENIOR ML ENGINEER! Every historical training feature MUST be a strict Point-in-Time snapshot.' },
          b: { label: 'Overfitting—just lower XGBoost `max_depth`.', critique: 'Hyperparameter tuning cannot fix future target leakage in training data.' },
        },
      },
    },
  },
  'ai-sd-multimodal-diffusion': {
    subtitle: 'Async Priority GPU Queue, Spot/On-Demand Hybrid Fleet & Dual Safety for Image/Video GenAI',
    description:
      'Design a Midjourney/Sora-scale generative media platform handling 5–90s GPU jobs via Async 202 queues, Pro/Free priority tiers, 60%-cheaper Spot GPUs, and dual Text+Vision safety classifiers.',
    functionalReqs: [
      'Return immediate `202 Accepted` + `job_id` with real-time denoising progress via SSE/WebSocket.',
      'Serve Pro users on fast On-Demand GPUs and Free users on Spot GPU pools.',
    ],
    nonFunctionalReqs: [
      'Zero lost credits or stuck jobs on Spot GPU 2-minute preemption notices.',
      'Pre-generation text safety + Post-generation vision NSFW safety + C2PA watermarks.',
    ],
    capacityNotes: '10M images/day ≈ 115 avg / 350 peak images/sec -> ~525 FP8 H100 GPUs at peak; hybrid On-Demand + Spot auto-scaling slashes GPU bills by ~55%!',
    scenarios: {
      'aisd99-q1': {
        context: 'Generative AI GPU Cold-Start Bottleneck.',
        question: 'Scaling up 50 new GPU nodes at peak traffic takes 4 minutes before the first image renders. Why, and how do you cut cold-start under 15s?',
        options: {
          a: { label: 'Pulling 15GB AI Docker images + 25GB weights sequentially from S3! Fix with **Custom Baked AMIs / NVMe Snapshots**, fast parallel weight storage (FSx Lustre), and a **Buffer Warm Pool**!', critique: 'INFRA EXCELLENCE! Local NVMe snapshots + Warm Pool cut GPU cold-start from 4 minutes down to ~15 seconds!' },
          b: { label: 'Double the CPU cores on the Load Balancer.', critique: 'The bottleneck is container image + 25GB weight loading into GPU VRAM, not Load Balancer CPU.' },
        },
      },
    },
  },
  'ai-sd-llmops-gateway': {
    subtitle: 'Unified <5ms AI Gateway, Async OTel Span Tree (ClickHouse) & Online LLM-as-a-Judge Rollback',
    description:
      'Design a centralized LLMOps & Governance platform across 40 engineering teams providing PII protection, token FinOps, hierarchical Agent tracing, and automated Canary rollback via Online Evals.',
    functionalReqs: [
      'Capture hierarchical Trace Trees (`Trace → Retrieval → Tool → LLM Generation`) with cost & TTFT.',
      'Continuously score live traffic (Faithfulness, Hallucination) and auto-rollback regressed prompts.',
    ],
    nonFunctionalReqs: [
      'Proxy overhead < 5ms p99—all tracing & LLM-as-a-Judge run strictly asynchronously off the critical path.',
      'Query billions of spans instantaneously via ClickHouse OLAP.',
    ],
    capacityNotes: '200M spans/day × 8KB raw ≈ 1.6 TB/day -> Zstd compression (5×) = 320 GB/day -> 30-day hot ClickHouse NVMe (~10 TB) + S3 cold archive.',
    scenarios: {
      'aisd100-q1': {
        context: 'Famous Evaluation Pitfall in LLMOps.',
        question: 'Your LLM-as-a-Judge picks Response A (listed first) 65% of the time even when A and B are identical! What bias is this and how do you eliminate it?',
        options: {
          a: { label: '**Position Bias** (and Verbosity Bias)! Mitigate via **Position Swapping** (evaluate both `(A, B)` and `(B, A)`, counting wins only when consistent) + explicit Rubrics + Human Alignment calibration (Cohen’s Kappa)!', critique: 'STAFF AI ENGINEER! Defending against Position Bias, Verbosity Bias, and validating Human-Judge Alignment is essential for trustworthy Evals.' },
          b: { label: 'Raise the Judge Model’s temperature to 1.5 for randomness.', critique: 'High temperature destroys evaluation reproducibility (Judge should run at `temperature = 0`).' },
        },
      },
    },
  },
};
