import type { PatternAtlasEntry } from '../types';

export type AtlasEnOverlay = Partial<
  Pick<
    PatternAtlasEntry,
    'name' | 'whenToUse' | 'coreTools' | 'mentalModel' | 'complexity' | 'commonTraps'
  >
>;

export const EN_ATLAS: Record<string, AtlasEnOverlay> = {
  'pat-sliding-window': {
    name: 'Sliding Window',
    whenToUse: [
      'Prompt asks for a contiguous "substring" or "subarray"',
      'Find longest / shortest / count of segments satisfying a monotonic constraint',
      'Reduce O(N²) nested loops down to a single O(N) pass',
    ],
    coreTools: ['Left/Right pointers', 'Hash Map (frequency or lastIndex)', 'Monotonic Left Boundary'],
    mentalModel:
      'Expand `right` to include new elements; whenever the invariant breaks, shrink or jump `left` to restore validity, then update the best answer.',
    complexity: 'Time O(N) • Space O(Σ) or O(K)',
    commonTraps:
      'Forgetting `lastIdx >= left` causes `left` to jump backwards (classic `"abba"` trap), or off-by-one forgetting `+ 1` in `right - left + 1`.',
  },
  'pat-monotonic-stack': {
    name: 'Monotonic Stack',
    whenToUse: [
      'Find the first greater / smaller element to the right or left (Next Greater/Smaller)',
      'Waiting span, Largest Rectangle in Histogram, sum of subarray minimums',
    ],
    coreTools: ['Stack storing INDICES (not raw values)', 'While-loop popping elements that break monotonicity'],
    mentalModel:
      'The stack is a "waiting room" of unresolved indices; a stronger incoming element resolves all weaker waiting elements on top in one burst.',
    complexity: 'Time O(N) Amortized (each index pushed once, popped ≤ once) • Space O(N)',
    commonTraps:
      'Mixing up `>` vs `>=` on strict inequalities, or failing to prove why a `while` inside a `for` is still O(N) amortized.',
  },
  'pat-two-pointers': {
    name: 'Converging Two Pointers',
    whenToUse: [
      'Sorted arrays (2Sum, 3Sum) or symmetric two-boundary optimization (Container With Most Water, Trapping Rain Water)',
      'Compressing O(N) Prefix/Suffix Max arrays down to O(1) extra space',
    ],
    coreTools: ['left = 0, right = n - 1', 'Running boundary state `leftMax / rightMax`'],
    mentalModel:
      'Always advance the pointer on the **bottleneck side**—its optimal value is already locked regardless of what lies in the middle.',
    complexity: 'Time O(N) • Space O(1)',
    commonTraps:
      'Updating the answer before updating `leftMax/rightMax` (producing negative water), or missing guard clauses for `n < 3`.',
  },
  'pat-topo-sort': {
    name: 'Topological Sort / DAG (Kahn’s BFS)',
    whenToUse: [
      'Dependency resolution (Course Schedule, Build Systems, Multi-Agent DAG Executors)',
      'Detecting cycles / deadlocks in directed graphs',
    ],
    coreTools: ['Adjacency List (`prereq -> next`)', 'In-Degree Array', 'O(1) Queue with `head` pointer'],
    mentalModel:
      'Peel off nodes with `inDegree === 0` wave by wave. If processed nodes < total nodes, a cycle is guaranteed to exist.',
    complexity: 'Time O(V + E) • Space O(V + E)',
    commonTraps:
      'Reversing edge direction, or calling `Array.shift()` which degrades BFS from O(V + E) to O(V²).',
  },
  'pat-heap-kway': {
    name: 'Binary Heap & K-Way Merge',
    whenToUse: [
      'Merging K sorted streams/arrays, Top-K retrieval, streaming Median',
      'Data larger than RAM (External Merge Sort, RocksDB LSM-Tree Compaction)',
    ],
    coreTools: ['Implicit Array Binary Heap (`2i+1`, `2i+2`)', 'SiftUp / SiftDown', 'Frontier Metadata `{ val, listIdx, elemIdx }`'],
    mentalModel:
      'Keep at most K active frontier items in the Heap; whenever you pop the minimum, pull the next item from that exact same stream.',
    complexity: 'Time O(N log K) • Space O(K)',
    commonTraps:
      'Bug in `pop()` when the heap has only 1 element left, or forgetting to skip empty sub-arrays `[]`.',
  },
  'pat-trie': {
    name: 'Trie (Prefix Tree) + Early-Stop DFS',
    whenToUse: [
      'Prefix search (Autocomplete / Typeahead), spell checking, IP Longest Prefix Match',
      'O(P) lookup independent of total dictionary size N',
    ],
    coreTools: ['TrieNode (`Map<char, TrieNode>`, `isEnd`)', 'DRY `_findNode` helper', 'Bounded DFS Pruning'],
    mentalModel:
      'Share common prefixes along tree edges from the root; stop DFS immediately once `limit` suggestions are collected.',
    complexity: 'Insert/Search O(L) • Suggest O(P + visited)',
    commonTraps:
      'Forgetting the `isEnd` flag causes intermediate prefixes to be mistaken for complete words.',
  },
  'pat-hashmap-dll': {
    name: 'Composite Structure: HashMap + Doubly Linked List',
    whenToUse: [
      'Need BOTH O(1) key lookup AND O(1) arbitrary reordering/eviction',
      'LRU Cache, LFU Cache, All O(1) Data Structure, Browser History',
    ],
    coreTools: ['Map<key, ListNode>', 'Doubly Linked List + 2 Sentinel Nodes (head/tail)', 'Back-reference `node.key`'],
    mentalModel:
      'HashMap jumps straight to any node in O(1); Doubly Linked List unlinks and moves nodes to the front or evicts the tail in O(1).',
    complexity: 'Time O(1) exact • Space O(Capacity)',
    commonTraps:
      'Omitting `key` on `ListNode` makes it impossible to delete the evicted key from the HashMap; omitting Sentinel nodes leads to null-pointer edge-case bugs.',
  },
  'pat-lazy-refill': {
    name: 'Lazy Evaluation & Clock Dependency Injection',
    whenToUse: [
      'API Rate Limiter (Token Bucket), TTL Expiration, Circuit Breaker Cooldowns',
      'Eliminating millions of background `setInterval` timers while enabling 1ms deterministic unit tests',
    ],
    coreTools: ['State `{ tokens, lastUpdatedMs }`', 'Injected `nowFn` Clock', 'Clock-skew guard `Math.max(0, now - last)`'],
    mentalModel:
      'Never spawn background timers per user; compute elapsed delta lazily at the exact moment a request arrives.',
    complexity: 'Time O(1) • Zero Idle CPU',
    commonTraps:
      'Hardcoding `Date.now()` breaks deterministic testing; forgetting clock-skew guards or flooring fractional tokens too early loses refill accuracy.',
  },
  'pat-semaphore-pool': {
    name: 'Bounded Concurrency & Snapshot Observer',
    whenToUse: [
      'Capping in-flight async tasks/connections (Backpressure, Connection Pools, `p-limit`)',
      'Pub-Sub Event Bus safe against listeners unsubscribing during `emit()`',
    ],
    coreTools: ['Semaphore `activeCount` + Compacting FIFO Queue', '`finally` Slot Release', 'Snapshot `[...listeners]` + Closure Unsubscribe'],
    mentalModel:
      'Every finite resource needs an explicit concurrency ceiling with guaranteed `finally` release; every event dispatch must iterate over a frozen snapshot.',
    complexity: 'Time O(1) schedule / O(K) emit',
    commonTraps:
      'Uncaught synchronous throws deadlocking the pool; leaving empty Sets in Maps (memory leak); calling `handler()` before `off()` inside `once()`.',
  },
  'pat-system-design-pillars': {
    name: 'System Design Core Pillars (Cache, Atomicity, Sharding)',
    whenToUse: [
      'Designing 100M+ DAU distributed systems (URL Shortener, Rate Limiter, Chat, News Feed, Flash Sale)',
      'Solving Hot Keys, Cache Stampede, Distributed Race Conditions, and Unbounded Partitions',
    ],
    coreTools: ['Redis Cache-Aside + Singleflight', 'Bloom Filter', 'Redis Lua Script (1 RTT)', 'Snowflake ID', 'LSM-Tree + Time Bucketing'],
    mentalModel:
      'Separate Control Plane from Data Plane, decouple Read vs Write paths, push heavy work to Async Queues, and always answer: "What happens when this node dies?"',
    complexity: 'Horizontal Scale • p99 < 20–100ms',
    commonTraps:
      'Drawing dozens of buzzword boxes without explaining *why* each is needed, what data structure runs inside it, and what trade-off you accepted.',
  },
  'pat-binary-search-answer': {
    name: 'Binary Search & Search on Answer Space',
    whenToUse: [
      'Sorted or rotated arrays requiring O(log N) lookup',
      'Finding the minimum / maximum feasible parameter over a monotonic `[F, F, T, T, T]` predicate',
      'MVCC timestamp snapshot queries or clockwise lookup on a Consistent Hash Ring',
    ],
    coreTools: ['`mid = left + ((right - left) >> 1)`', 'Monotonic `canFinish(mid)` predicate', 'Lower-bound `right = mid` vs `left = mid + 1`'],
    mentalModel:
      'Separate two concerns: (1) prove monotonicity to halve the search space; (2) preserve `mid` (`right = mid` or `bestIdx = mid`) whenever `mid` could be the optimal answer.',
    complexity: 'Time O(log N) or O(N log M) • Space O(1)',
    commonTraps:
      'Infinite loop with `left = mid`, or dropping `<=` in `nums[left] <= nums[mid]` which breaks on 2-element rotated arrays `[3, 1]`.',
  },
  'pat-trees-graphs-bfs-dfs': {
    name: 'Trees (Top-Down / Post-Order) & Grid BFS/DFS',
    whenToUse: [
      'Trees propagating ancestor constraints downward (`Validate BST`) or bubbling child signals upward (`LCA`)',
      'Level-by-level traversal, connected components (`Number of Islands`), unweighted shortest path (`Binary Matrix`)',
    ],
    coreTools: ['Range Bounds `(min, max)`', 'Level-Size Snapshot Queue', 'Mark Visited on Enqueue', 'Preorder `#` Null Marker'],
    mentalModel:
      'Use BFS for unweighted shortest paths (mark `visited` ON ENQUEUE, never on pop); use DFS for trees in two flavors: Top-Down constraint passing or Bottom-Up post-order aggregation.',
    complexity: 'Time O(V + E) / O(N) • Space O(H) or O(W)',
    commonTraps:
      'Only checking local `left < node < right` in Validate BST; marking `visited` on pop instead of push causing exponential duplicate enqueues.',
  },
  'pat-dp-backtracking': {
    name: 'Dynamic Programming & Backtracking Pruning',
    whenToUse: [
      'Enumerating ALL valid combinations/configurations -> **Backtracking** (`Choose → Explore → Unchoose`)',
      'Finding optimal count/min/max with overlapping subproblems -> **Dynamic Programming**',
    ],
    coreTools: ['`startIdx` anti-permutation guard + Sort Break Pruning', '1D State Table `dp[a]`', 'Patience Sorting `tails` + Binary Search'],
    mentalModel:
      'Before writing DP, state the exact meaning of `dp[i]` in plain English; before writing Backtracking, always copy `[...path]` when recording a leaf solution.',
    complexity: 'DP: O(N·M) / O(N log N) • Backtracking: branch-pruned',
    commonTraps:
      'Using Greedy on Coin Change; pushing `path` by reference without cloning `[...path]`; mistaking `tails` in LIS for the actual subsequence.',
  },
  'pat-lld-resilience-db': {
    name: 'Production LLD: Resilience, State Machines & DB Internals',
    whenToUse: [
      'Protecting microservices from cascading failures (`Circuit Breaker`, `Retry + Full Jitter`, `Rate Limiter`)',
      'Database & distributed primitives (`Transactional KV Tombstone`, `LFU Cache`, `Consistent Hash Ring`, `WeakMap Deep Clone`)',
    ],
    coreTools: ['3-State FSM (`CLOSED/OPEN/HALF_OPEN`)', 'Symbol Tombstone Overlay Stack', 'WeakMap Cycle Registry', 'Virtual Nodes Hash Ring'],
    mentalModel:
      'Inject non-deterministic dependencies (`nowFn`, `sleepFn`, `rngFn`) into constructors so unit tests execute deterministically in 1ms with zero sleeps.',
    complexity: 'O(1) to O(log N) hot path',
    commonTraps:
      'Hardcoding `Date.now()`/`setInterval`; registering clones in `WeakMap` after recursion; deleting parent keys without a Tombstone in nested transactions.',
  },
  'pat-ai-numerical-transformers': {
    name: 'Numerical Stability & Transformer Core (Softmax, LayerNorm, Attention, LoRA)',
    whenToUse: [
      'Implementing Deep Learning / Transformer operators from scratch without `Infinity/NaN` explosions',
      'Explaining why we divide by `√d_k`, why causal masks use `-Infinity` pre-softmax, and why `B(Ax)` beats `(BA)x` by 2000×',
    ],
    coreTools: ['Max-Shift Softmax & Log-Sum-Exp', 'Pre-Softmax `-Infinity` Causal Mask', 'Per-Token LayerNorm/RMSNorm', 'Decoupled AdamW & Associative LoRA'],
    mentalModel:
      'Only call `exp(x)` on values `<= 0`; normalize Transformers along the feature axis `D` per token; project through low-rank bottleneck `r` before expanding back.',
    complexity: 'Attention O(T²·d) • LoRA O(r·(d_in + d_out))',
    commonTraps:
      'Using `0` instead of `-Infinity` in Causal Mask (`e^0 = 1` leaks future tokens!); spreading `Math.max(...logits)` on 128K vocab causing stack overflow; skipping AdamW bias correction at `t = 1`.',
  },
  'pat-ai-decoding-ir-evals': {
    name: 'LLM Decoding, Hybrid Search (BM25 + RRF) & AI Ranking Evals',
    whenToUse: [
      'Building token samplers (`Temperature`, `Top-K`, `Top-P`, `Beam Search`) or `BPE` subword tokenizers',
      'Fusing lexical (`BM25`) + dense vector search with `RRF` and measuring quality with `NDCG@K`, `MRR`, `F1`, `ROC-AUC`',
    ],
    coreTools: ['Keep-Before-Break Nucleus Cutoff', 'Log-Prob Sum + Length Penalty', 'BM25 (`k1, b`) + RRF (`k=60`)', 'DCG/IDCG & Mann-Whitney U AUC'],
    mentalModel:
      'Never multiply long probability chains (sum `log(p)`); never add raw BM25 to Cosine scores (use RRF); never trust Accuracy on imbalanced classes (use F1 / PR-AUC / NDCG).',
    complexity: 'O(V log V) Decoding • O(N log N) AUC/RRF',
    commonTraps:
      'Forgetting to renormalize after Top-P; dropping the boundary-crossing token in Top-P; computing raw factorials `n!` in `Pass@K` causing `Infinity` overflow.',
  },
  'pat-ai-rag-serving-agents': {
    name: 'Production RAG, vLLM Serving Internals & Safe Agentic Loops',
    whenToUse: [
      'Building enterprise RAG (Recursive Chunking, ACL Pre-Filtering, Semantic Cache, MMR, Citation Verification)',
      'Building LLM serving & safe Agents (Paged KV-Cache, Continuous Batching, SSE Parser, Dual RPM/TPM, Speculative Decoding, ReAct, JSON Schema Repair, PII Vault, HITL, Parallel DAG)',
    ],
    coreTools: ['Paged Block Table', 'Residual SSE Frame Buffer', 'Error-as-Observation ReAct Loop', 'Default-Deny HITL + Reversible PII Vault'],
    mentalModel:
      'Treat every LLM output as **probabilistic & untrusted**: wrap with Schema Validators, Citation Verifiers, Default-Deny Tool Gates, Max-Steps Guards, and Reversible PII Vaults.',
    complexity: 'PagedKV O(1)/token • DAG Parallel = Critical Path',
    commonTraps:
      'Post-filtering ACL yielding empty RAG results; calling `JSON.parse` directly on split TCP chunks; letting tool exceptions crash the Agent loop; injecting real secrets inside sandboxes.',
  },
  'pat-ai-system-design': {
    name: 'AI System Design Pillars (Disaggregated GPU, Voice <500ms, 3D Parallelism, LLMOps)',
    whenToUse: [
      'Architecting million-user AI systems (Enterprise RAG, vLLM Inference, Cursor Coding Assistant, MicroVM Agents, Voice AI, 1024-GPU Training, Two-Tower RecSys, Fraud ML, Diffusion Queues, LLMOps)',
    ],
    coreTools: ['Prefill-Decode Disaggregation + Prefix Routing', 'Firecracker MicroVM + Durable Checkpoints', 'WebRTC Streaming + Barge-In', '3D Parallelism (NVLink TP + IB FSDP)', 'Point-in-Time Feature Store'],
    mentalModel:
      'Match architecture to hardware physics (Compute-Bound vs Memory-Bandwidth-Bound), keep telemetry off the critical path, and always defend against Leakage, Drift, Prompt Injection, and GPU waste.',
    complexity: 'TTFT < 300ms • Voice < 500ms • Fraud < 30ms',
    commonTraps:
      'Round-Robin destroying KV Prefix Cache; running untrusted AI code in plain Docker; joining future feature values (Target Leakage); ignoring Position Bias in LLM-as-a-Judge.',
  },
};
