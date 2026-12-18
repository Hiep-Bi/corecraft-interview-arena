import type { CodingEnOverlay } from './localize';

export const EN_CODING_PROBLEMS: Record<string, CodingEnOverlay> = {
  // ================= SWE DSA (#1–#30) =================
  'longest-substring-no-repeat': {
    subtitle: 'Longest contiguous substring with all unique characters in O(N)',
    description:
      'Given a string `s`, find the length of the longest contiguous substring without repeating characters.\n\nIn a Big Tech interview, getting the right output is not enough: explain how to jump `left` directly without an inner while-loop, and why the `"abba"` trap breaks naive implementations.',
    realContext:
      'Sliding Window powers stream processing (Apache Flink/Kafka Streams), TCP congestion/flow control, and real-time log anomaly windows.',
    constraints: ['0 <= s.length <= 5 * 10^4', 'ASCII letters, digits, symbols, spaces', 'Single-pass O(N) time required'],
    signals: [
      { trigger: '"contiguous substring / subarray"', meaning: 'Elements must stay adjacent in original order.', leadsTo: 'Sliding Window / Two Pointers' },
      { trigger: '"longest" + "no repeating characters"', meaning: 'Monotonic validity: shrinking a valid window stays valid.', leadsTo: 'Variable-size Sliding Window expanding `right`, jumping `left` on collision' },
      { trigger: 'N <= 50,000 requiring O(N) single pass', meaning: 'Duplicate lookup & jump target must be O(1).', leadsTo: 'Hash Map storing `{ char -> lastSeenIndex }`' },
    ],
    thinkingProgression: [
      { stage: 'Step 1 — Brute Force', approach: 'Check every (i, j) pair with a Set.', bottleneckOrWin: 'Bottleneck: Re-scans already validated ranges; TLE at N = 50,000.' },
      { stage: 'Step 2 — Sliding Window + Set', approach: 'Track active window in Set; shrink `left++` in a while-loop on duplicate.', bottleneckOrWin: 'O(N) total, but visits each character up to twice.' },
      { stage: 'Step 3 — Sliding Window + Last-Index Map (Optimal)', approach: 'Store last seen index in Map; jump `left = prevIdx + 1` directly if `prevIdx >= left`.', bottleneckOrWin: 'Exact single pass! Eliminates inner shrinking loop via Lazy Boundary Jump.' },
    ],
    xraySteps: {
      'ls-1': {
        title: 'Initialize Window State & Hash Index',
        mustUnderstand: 'Unlike a `Set` (which only tells you presence), a `Map<char, lastIndex>` tells you **where** the duplicate sits so `left` can leap past it in O(1).',
        dryRunTrace: 'Start with `lastIndex = Map{}`, `left = 0`, `best = 0`.',
        whatIsUsed: '`new Map()` mapping `char -> lastIndex`, plus `left` and `best`.',
        methodApplied: 'Space-Time Tradeoff (O(1) Indexing).',
        whyHere: 'Avoids plain object `{}` pitfalls where `index === 0` is falsy.',
        pitfall: 'Checking `if (obj[ch])` fails when the duplicate sits at index `0`!',
      },
      'ls-2': {
        title: 'Window Expansion Pointer (`right`)',
        mustUnderstand: 'Decompose the problem into N subproblems: at each `right`, compute the longest valid substring **ending exactly at `right`**.',
        whatIsUsed: 'Linear `for` loop advancing `right` from `0` to `s.length - 1`.',
        methodApplied: 'Sliding Window Expansion.',
        whyHere: 'Guarantees every possible ending position is covered in one pass.',
        pitfall: 'Never rewind `right`—O(N) depends on both pointers moving strictly forward.',
      },
      'ls-3': {
        title: 'Monotonic Left Boundary Invariant (`>= left`)',
        mustUnderstand: 'The golden invariant: `left` must **never move backwards**! Checking `lastIndex.get(ch) >= left` ignores stale entries outside the current window `[left..right]` without deleting them.',
        dryRunTrace: 'On `"abba"` at `right = 3 ("a")`: `lastIndex.get("a") = 0 < left (2)` -> ignore stale `"a"`, keep `left = 2`!',
        whatIsUsed: '`if (lastIndex.has(ch) && lastIndex.get(ch) >= left) left = lastIndex.get(ch) + 1;`.',
        methodApplied: 'Lazy Deletion + Monotonic Boundary Jump.',
        whyHere: 'Prevents the #1 hand-coding bug on `"abba"`.',
        pitfall: 'Omitting `>= left` moves `left` backward to `1` and falsely treats `"bba"` as unique!',
      },
      'ls-4': {
        title: 'Update Index & Greedy Max Length',
        mustUnderstand: 'Always overwrite `lastIndex.set(ch, right)` after restoring validity, then measure closed window length `right - left + 1`.',
        whatIsUsed: '`lastIndex.set(ch, right)` and `Math.max(best, right - left + 1)`.',
        methodApplied: 'Online Greedy Tracking.',
        whyHere: 'Keeps the map fresh for future collisions.',
        pitfall: 'Off-by-one bug: forgetting `+ 1` on closed range `[left, right]`.',
      },
    },
    followUps: [
      { question: 'If input is restricted to 256 ASCII chars, how can you optimize further?', direction: 'Replace `Map` with `Int32Array(256).fill(-1)` for zero hash overhead and 4–5× better CPU cache locality.' },
      { question: 'What if up to K distinct characters are allowed?', direction: 'Switch to a frequency `Map` with a shrinking `while (freq.size > k)` loop.' },
    ],
  },
  'daily-temperatures': {
    subtitle: 'Days until a strictly warmer temperature using a Monotonic Decreasing Stack',
    description:
      'Given an array `temperatures`, return `answer` where `answer[i]` is the number of days you must wait after day `i` to get a **strictly warmer** temperature (or `0` if none exists).',
    signals: [
      { trigger: '"first greater element to the right" (Next Greater Element)', meaning: 'Past elements wait until a stronger element resolves them in a burst.', leadsTo: 'Monotonic Decreasing Stack storing INDICES' },
    ],
    xraySteps: {
      'dt-1': {
        title: 'Pre-Allocate Output Zeros & Index Stack',
        mustUnderstand: 'Store **indices** (not temperatures) in the stack so you can compute day distance `i - prevDay` in O(1) while reading `temperatures[idx]` directly.',
        whatIsUsed: '`new Array(n).fill(0)` and `stack = []`.',
        methodApplied: 'Default-Zero Initialization + Index Stack.',
        whyHere: 'Unresolved days left in the stack at the end automatically keep `0`.',
        pitfall: 'Pushing values instead of indices loses the position needed for `i - prevDay`.',
      },
      'dt-2': {
        title: 'Monotonic Pop Loop & Amortized O(N) Proof',
        mustUnderstand: 'Even though there is a `while` inside a `for`, **each index is pushed once and popped at most once** -> total operations ≤ 2N = **O(N) amortized**!',
        dryRunTrace: '`[75, 71, 69, 72]`: `72` pops `69` (wait 1) and `71` (wait 2), stopping below `75`.',
        whatIsUsed: '`while (stack.length > 0 && currTemp > temperatures[top])`.',
        methodApplied: 'Monotonic Decreasing Stack Resolution.',
        whyHere: 'Strict `>` guarantees equal temperatures do not resolve early.',
        pitfall: 'Using `>=` fails when consecutive days share the same temperature!',
      },
      'dt-3': {
        title: 'Push Current Day onto Waiting Stack',
        mustUnderstand: 'Push `i` only AFTER popping all colder days so the stack remains strictly non-increasing from bottom to top.',
        whatIsUsed: '`stack.push(i)`.',
        methodApplied: 'Invariant Preservation.',
        whyHere: 'Day `i` now waits for a future warmer day.',
        pitfall: 'Pushing before the `while` loop breaks the monotonic invariant.',
      },
    },
  },
  'trapping-rain-water': {
    subtitle: 'Compute trapped rainwater in O(N) time and O(1) extra space via Converging Two Pointers',
    description:
      'Given non-negative integers `height` representing an elevation map, compute how much water can be trapped after raining. Target: **O(N) time and O(1) extra space**.',
    signals: [
      { trigger: 'Water at `i` equals `min(maxLeft, maxRight) - height[i]`', meaning: 'The lower boundary completely locks the water level on its side!', leadsTo: 'Converging Two Pointers advancing the lower-wall side' },
    ],
    xraySteps: {
      'trw-1': {
        title: 'Early Guard Clause (`length < 3`)',
        mustUnderstand: 'At least 3 bars are required to form a basin.',
        whatIsUsed: '`if (height.length < 3) return 0;`',
        methodApplied: 'Defensive Early Return.',
        whyHere: 'Prevents `undefined` access on empty arrays.',
        pitfall: 'Skipping empty-array guard produces `NaN`.',
      },
      'trw-2': {
        title: 'Compress Two O(N) Arrays into 4 O(1) Scalars',
        mustUnderstand: 'Replace `prefixMax[]` and `suffixMax[]` with two inward pointers (`left, right`) and two running walls (`leftMax, rightMax`).',
        whatIsUsed: '`left`, `right`, `leftMax`, `rightMax`, `water`.',
        methodApplied: 'O(1) State Compression.',
        whyHere: 'Cuts auxiliary memory from O(N) down to O(1).',
        pitfall: 'Forgetting to initialize `leftMax` / `rightMax` from endpoints.',
      },
      'trw-3': {
        title: 'Left Bottleneck Proof (`leftMax <= rightMax`)',
        mustUnderstand: 'Because `rightMax >= leftMax`, the true max to the right of `left` is guaranteed `>= rightMax >= leftMax`. Thus `leftMax` is **100% the limiting wall** at `left`!',
        whatIsUsed: 'Advance `left++`, update `leftMax = Math.max(leftMax, height[left])`, then add `leftMax - height[left]`.',
        methodApplied: 'Bottleneck Invariant Proof.',
        whyHere: 'Updating `leftMax` BEFORE subtracting guarantees non-negative water.',
        pitfall: 'Subtracting before updating `leftMax` adds negative numbers!',
      },
      'trw-4': {
        title: 'Symmetric Right Branch',
        mustUnderstand: 'By symmetry, when `rightMax < leftMax`, `rightMax` strictly bounds water at `right`.',
        whatIsUsed: 'Decrement `right--`, update `rightMax`, add `rightMax - height[right]`.',
        methodApplied: 'Symmetric Convergence.',
        whyHere: 'Shrinks interval by 1 each iteration -> exactly `n - 1` steps.',
        pitfall: 'Accidentally incrementing `left++` in the `else` branch.',
      },
    },
  },
  'course-schedule-topo': {
    subtitle: 'Detect dependency cycles in directed graphs via Kahn’s BFS Topological Sort',
    description:
      'Given `numCourses` and `prerequisites[i] = [course, prereq]`, return `true` if you can finish all courses (the dependency graph is a valid DAG with no cycles).',
    signals: [
      { trigger: '"A must finish before B" + "can all tasks complete?"', meaning: 'Directed dependency graph cycle check (DAG verification).', leadsTo: 'Kahn’s BFS with Adjacency List + In-Degree Array' },
    ],
  },
  'merge-k-sorted-arrays': {
    subtitle: 'Merge K sorted streams in O(N log K) using a hand-written Binary Min-Heap',
    description:
      'Merge `K` sorted integer arrays into one sorted array in **O(N log K)** using a hand-coded **Binary Min-Heap** (no flattening + `.sort()`).',
    signals: [
      { trigger: 'K sorted streams + O(N log K) streaming merge', meaning: 'Next global minimum is always one of the K current stream heads.', leadsTo: 'Binary Min-Heap of size K storing `{ val, listIdx, elemIdx }`' },
    ],
  },
  'trie-autocomplete-engine': {
    subtitle: 'Build a Prefix Tree (Trie) with O(P) prefix navigation and bounded DFS suggestions',
    description:
      'Implement `AutocompleteTrie` with `insert(word)`, `search(word)`, and `suggest(prefix, limit)` returning up to `limit` lexicographically sorted matches.',
  },
  'two-sum-complement': {
    subtitle: 'Find two indices summing to target in one O(N) pass via Complement Hash Map',
    description: 'Given unsorted integers `nums` and `target`, return indices `[i, j]` where `nums[i] + nums[j] === target` without reusing the same element.',
  },
  'group-anagrams': {
    subtitle: 'Group anagrams in O(N · K) using a 26-bucket frequency signature key',
    description: 'Group all strings in `strs` that are anagrams of each other without paying O(K log K) per-string sorting.',
  },
  'product-except-self': {
    subtitle: 'Compute array product except self without division in O(N) time and O(1) extra space',
    description: 'Return `answer[i]` equal to the product of all elements except `nums[i]` in O(N) time, **without division** (safe with zeros) and O(1) extra space.',
  },
  'subarray-sum-equals-k': {
    subtitle: 'Count contiguous subarrays summing to K (with negatives!) via Prefix Sum + Hash Map',
    description: 'Given `nums` (including negative numbers and zeros) and `k`, count all contiguous subarrays summing to `k`. Sliding Window fails with negatives—use Prefix Sum + Frequency Map!',
  },
  'longest-consecutive-sequence': {
    subtitle: 'Find longest consecutive integer streak in O(N) without sorting',
    description: 'Given an unsorted array `nums`, return the length of the longest consecutive elements sequence in strict **O(N)** time using a Hash Set root-only expansion guard (`!set.has(x - 1)`).',
  },
  'container-with-most-water': {
    subtitle: 'Maximize water container area in O(N) via Greedy Converging Two Pointers',
    description: 'Choose two vertical lines maximizing `(right - left) * min(height[left], height[right])` in O(N) time by proving why the shorter wall can always be discarded.',
  },
  'three-sum-unique': {
    subtitle: 'Find all unique triplets summing to zero via Sort + Two Pointers + Duplicate Skipping',
    description: 'Return all unique triplets `[a, b, c]` in `nums` summing to `0` without using a string-hashing Set for deduplication.',
  },
  'minimum-window-substring': {
    subtitle: 'Shortest contiguous substring covering all characters of `t` via `formed / required` counter',
    description: 'Given `s` and `t`, find the shortest substring of `s` containing every character of `t` (with multiplicities) in **O(|S| + |T|)** time.',
  },
  'search-rotated-sorted-array': {
    subtitle: 'O(log N) modified binary search identifying the monotonic half at each step',
    description: 'Search `target` in a strictly rotated sorted array of distinct integers in **O(log N)** time using sorted-half elimination.',
  },
  'koko-eating-bananas': {
    subtitle: 'Binary Search on Answer Space over a monotonic feasibility predicate',
    description: 'Find the minimum integer eating speed `k` so Koko finishes all `piles` within `h` hours using **Binary Search on Answer Space `[1..max(piles)]`**.',
  },
  'find-min-rotated': {
    subtitle: 'Locate the rotation pivot minimum in O(log N) by anchoring against `nums[right]`',
    description: 'Find the minimum element in a rotated sorted array in O(log N) time with clean handling of both rotated and non-rotated inputs.',
  },
  'valid-parentheses': {
    subtitle: 'Validate nested bracket scopes via LIFO Stack & closing-to-opening dictionary',
    description: 'Determine whether a string of `()[]{}` brackets is validly balanced and properly nested in O(N) time.',
  },
  'largest-rectangle-histogram': {
    subtitle: 'Max rectangle area in O(N) using a Monotonic Increasing Stack + Sentinel `0` flush',
    description: 'Find the largest rectangular area in a histogram of bar heights in O(N) time by resolving both left and right smaller boundaries simultaneously.',
  },
  'floyd-cycle-entry': {
    subtitle: 'Find duplicate / cycle entry in O(N) time and O(1) space via Floyd’s Tortoise & Hare',
    description: 'Given `n + 1` numbers in `[1..n]`, locate the duplicate without modifying the array and using **O(1) extra space** via 2-phase Floyd cycle detection.',
  },
  'binary-tree-level-order': {
    subtitle: 'Traverse a binary tree level by level via BFS Level-Size Snapshot Queue',
    description: 'Return the level-order traversal of a binary tree using an O(1)-dequeue head-pointer queue and frozen `levelSize` barriers.',
  },
  'validate-bst': {
    subtitle: 'Verify global BST ordering via Top-Down DFS `(min, max)` range propagation',
    description: 'Validate whether a binary tree is a strict Binary Search Tree by propagating inherited `(min, max)` bounds downward rather than naive local parent-child checks.',
  },
  'lowest-common-ancestor': {
    subtitle: 'Find Lowest Common Ancestor in O(N) via Bottom-Up Post-Order DFS',
    description: 'Return the value of the lowest common ancestor of `pVal` and `qVal` in a binary tree (the core algorithm behind `git merge-base`).',
  },
  'serialize-deserialize-tree': {
    subtitle: 'Lossless O(N) tree wire encoding & cursor decoding with Preorder + `#` null markers',
    description: 'Implement `serialize(root)` and `deserialize(data)` in O(N) time without `JSON.stringify`, using explicit `#` null terminators and a recursive-descent cursor.',
  },
  'number-of-islands': {
    subtitle: 'Count 4-directional connected land components on a 2D grid via DFS Flood Fill',
    description: 'Count the number of distinct islands (`"1"`) in a 2D grid without mutating the caller’s input array.',
  },
  'shortest-path-binary-matrix': {
    subtitle: '8-directional unweighted shortest path via BFS with Mark-on-Enqueue prevention',
    description: 'Find the shortest clear path from `(0, 0)` to `(n-1, n-1)` in an `n × n` binary matrix moving in 8 directions, marking cells visited immediately on enqueue.',
  },
  'merge-intervals': {
    subtitle: 'Consolidate overlapping intervals via start-time sorting & greedy envelope merge',
    description: 'Merge all overlapping intervals in O(N log N) time, safely handling nested containment (`[1, 10]` + `[2, 5]`).',
  },
  'combination-sum-backtracking': {
    subtitle: 'Generate unique combinations via Backtracking (`Choose-Explore-Unchoose`) + Sort Pruning',
    description: 'Find all unique combinations of `candidates` (with unlimited reuse) summing to `target`, eliminating duplicate permutations via monotonic `startIdx` and early break pruning.',
  },
  'coin-change-dp': {
    subtitle: 'Minimum coins to make `amount` via Bottom-Up 1D DP (and why Greedy fails)',
    description: 'Compute the fewest coins required to sum to `amount` using Bottom-Up Tabulation DP, overcoming cases like `[1, 3, 4], amount = 6` where Greedy fails.',
  },
  'longest-increasing-subsequence': {
    subtitle: 'O(N log N) Longest Increasing Subsequence via Patience Sorting `tails` + Binary Search',
    description: 'Upgrade classic O(N²) LIS DP to **O(N log N)** by maintaining the smallest possible tail value for each increasing length and binary searching replacements.',
  },

  // ================= SWE LLD (#31–#42) =================
  'lru-cache-o1': {
    subtitle: 'O(1) get & put cache via Hash Map + Doubly Linked List + Sentinel Dummy Nodes',
    description:
      'Design `LRUCache(capacity)` with strict **O(1)** `get(key)` and `put(key, value)` using a HashMap pointing into a Doubly Linked List bounded by Dummy Head/Tail sentinels.',
    xraySteps: {
      'lru-1': {
        title: '`ListNode` Must Store BOTH `key` and `value`',
        mustUnderstand: 'When evicting the tail node (`this.tail.prev`), you MUST know `lruNode.key` to execute `this.map.delete(lruNode.key)` in O(1)!',
        whatIsUsed: '`ListNode` holding `key`, `value`, `prev`, `next`.',
        methodApplied: 'Back-Reference Node Design.',
        whyHere: 'Prevents an O(N) map scan during cache eviction.',
        pitfall: 'Storing only `value` on the node leaves you unable to delete the evicted key from `this.map`!',
      },
      'lru-2': {
        title: 'Sentinel Pattern (Dummy `head` & `tail`)',
        mustUnderstand: 'Sandwiching all real nodes between two permanent dummy sentinels guarantees `node.prev` and `node.next` are **NEVER `null`**, eliminating ~15 lines of bug-prone null checks!',
        whatIsUsed: 'Permanent dummy `head` (MRU side) and `tail` (LRU side) linked to each other.',
        methodApplied: 'Null-Object / Sentinel Pattern.',
        whyHere: 'Makes `_remove` and `_addToFront` trivial 2–4 line pointer swaps.',
        pitfall: 'Forgetting to link `head.next = tail; tail.prev = head;` in the constructor causes immediate null crashes.',
      },
      'lru-3': {
        title: '`put()` Flow: Update vs Insert & Eviction',
        mustUnderstand: 'Insert and move the new node to the front FIRST, then evict `tail.prev` if `map.size > capacity`—this handles `capacity === 1` cleanly without special branches!',
        whatIsUsed: 'Branch on existing key vs new node + `map.delete(lruNode.key)`.',
        methodApplied: 'Invariant-Driven Eviction.',
        whyHere: 'Keeps `map.size === list length <= capacity` at all times.',
        pitfall: 'Removing from the list without calling `this.map.delete(lruNode.key)` leaks memory silently!',
      },
      'lru-4': {
        title: 'Three Composable Atomic Pointer Helpers',
        mustUnderstand: 'Decompose pointer manipulation into `_remove(node)` and `_addToFront(node)`, then compose `_moveToFront(node)` from them.',
        whatIsUsed: 'Three private helper methods with fixed 4-pointer rewrites.',
        methodApplied: 'Single Responsibility & Composition.',
        whyHere: 'In `_addToFront`, link `node.next` and `head.next.prev` BEFORE overwriting `head.next = node`!',
        pitfall: 'Overwriting `this.head.next = node` on line 1 severs the rest of the list!',
      },
    },
  },
  'token-bucket-rate-limiter': {
    subtitle: 'Zero-timer API Rate Limiter with Lazy Refill, Weighted Cost & Injected Clock',
    description:
      'Build `TokenBucketRateLimiter({ capacity, refillRatePerSec, nowFn })` using **Lazy Refill** (zero `setInterval` timers!) and **Dependency Injection** (`nowFn`) for 1ms deterministic testing.',
  },
  'async-concurrency-pool': {
    subtitle: 'Bounded async task pool (`p-limit`) with FIFO Queue, Compaction & Deadlock-Safe `finally`',
    description:
      'Build `ConcurrencyPool(limit)` guaranteeing at most `limit` concurrent tasks in flight, preserving FIFO order, and safely handling both synchronous throws and async rejections without deadlocking.',
  },
  'pubsub-event-bus': {
    subtitle: 'Production Observer/Mediator EventBus with `once`, Closure Unsub & Snapshot Dispatch',
    description:
      'Implement `EventBus` (`on`, `once`, `off`, `emit`) using `Map<event, Set<fn>>`, disposer closures, empty-channel cleanup, and snapshot iteration safe against mutation inside callbacks.',
  },
  'lfu-cache-o1': {
    subtitle: 'O(1) Least Frequently Used Cache with LRU tie-breaking via Two-Tier Frequency Buckets',
    description: 'Design `LFUCache(capacity)` supporting O(1) `get` and `put` by maintaining `Map<key, entry>`, `Map<freq, Set<key>>`, and an O(1) `minFreq` pointer.',
  },
  'circuit-breaker-fsm': {
    subtitle: 'Microservice Circuit Breaker (`CLOSED / OPEN / HALF_OPEN`) with Zero-Timer Lazy Transitions',
    description: 'Implement `CircuitBreaker({ failureThreshold, cooldownMs, nowFn })` to fail fast when downstream services degrade and probe recovery automatically after cooldown.',
  },
  'debounce-throttle-engine': {
    subtitle: 'Hand-code `debounce` (with `.cancel()` & `this` binding) and leading `throttle`',
    description: 'Implement production `debounce(fn, delayMs)` preserving `this`/latest args plus `.cancel()` unmount hygiene, and `throttle(fn, intervalMs)`.',
  },
  'deep-clone-circular': {
    subtitle: 'Deep clone Graphs/Objects/Dates/Maps/Sets safely breaking reference cycles via `WeakMap`',
    description: 'Implement `deepClone(value)` supporting primitives, `Date`, `Array`, `Map`, `Set`, plain objects, and cyclic references without `JSON.stringify` or `structuredClone`.',
  },
  'transactional-kv-store': {
    subtitle: 'In-memory DB with nested `BEGIN / COMMIT / ROLLBACK` via Delta Overlay Stack & Tombstones',
    description: 'Build `TransactionalKV` supporting nested transactions in O(1) `begin`/`rollback` without cloning the database, using a `Symbol("DELETED")` tombstone for delete shadowing.',
  },
  'retry-exponential-backoff': {
    subtitle: 'Resilient async retry middleware with Capped Exponential Backoff, Full Jitter & Selective Retry',
    description: 'Implement `retryWithBackoff(fn, options)` preventing retry storms (Thundering Herd) with AWS Full Jitter, error filtering (`shouldRetry`), and injectable `sleepFn`/`rngFn`.',
  },
  'time-based-kv-store': {
    subtitle: 'MVCC append-only version store with O(log T) floor Binary Search (`get(key, timestamp)`)',
    description: 'Implement `TimeMap` storing monotonically timestamped versions per key in O(1) and retrieving the largest timestamp `<= query` in O(log T).',
  },
  'consistent-hash-ring': {
    subtitle: 'Consistent Hashing Ring with Virtual Nodes & Clockwise Wrap-Around Binary Search',
    description: 'Hand-code `ConsistentHashRing(virtualNodes)` using 32-bit FNV-1a hashing, virtual node replication to prevent data skew, and O(log(N·V)) clockwise binary search.',
  },

  // ================= AI ENGINEER CORE (#51–#70) =================
  'ai-stable-softmax': {
    subtitle: 'Overflow/underflow-safe Softmax via the Log-Sum-Exp Max-Shift Trick',
    description: 'Implement `stableSoftmax(logits)` that handles extreme logits like `[1000, 1001, 1002]` and `[-1000, -1000]` without ever producing `Infinity` or `NaN`.',
  },
  'ai-cross-entropy-grad': {
    subtitle: 'Fused Log-Softmax Cross-Entropy Loss & exact analytic Backprop gradient `p - y`',
    description: 'Compute `{ loss, grad }` directly from raw `logits` using Log-Sum-Exp (avoiding `log(0) = -Infinity`) and the exact cancelled Softmax-CE gradient `softmax(z) - oneHot(y)`.',
  },
  'ai-cosine-similarity': {
    subtitle: 'Single-pass Cosine Similarity (zero-vector safe) & L2 Unit Hypersphere Normalization',
    description: 'Implement `cosineSimilarity(a, b)` in one cache-friendly loop with zero-norm guards and `l2Normalize(v)` turning cosine search into fast dot products.',
  },
  'ai-linear-regression-gd': {
    subtitle: 'Train Linear Regression from scratch via Batch Gradient Descent & MSE derivatives',
    description: 'Implement `fitLinearRegression(X, y, { lr, epochs })` accumulating simultaneous batch gradients `dw, db` normalized by `2 / N`.',
  },
  'ai-logistic-regression': {
    subtitle: 'Binary classifier with Overflow-Free Piecewise Sigmoid & BCE gradient `(p - y)·x`',
    description: 'Implement 2-branch `stableSigmoid(z)` (only calling `exp` on values `<= 0`) and `fitLogisticRegression(X, y)` optimizing Binary Cross-Entropy.',
  },
  'ai-kmeans-clustering': {
    subtitle: 'Unsupervised Lloyd’s K-Means with zero-sqrt distance, early convergence & empty-cluster guard',
    description: 'Implement `kMeans(points, k, maxIters)` powering vector IVF partitioning, avoiding redundant `Math.sqrt` calls and safely guarding empty clusters against `0/0 = NaN`.',
  },
  'ai-knn-classifier': {
    subtitle: 'Non-parametric Top-K Nearest Neighbors classifier with distance-ordered tie breaking',
    description: 'Implement `knnPredict(trainX, trainY, query, k)` using squared Euclidean distance and nearest-neighbor majority voting.',
  },
  'ai-layer-norm': {
    subtitle: 'Per-token Transformer Layer Normalization (`γ · (x - μ) / √(σ² + ε) + β`)',
    description: 'Implement `layerNorm(matrix, gamma, beta, eps)` normalizing independently along each token’s feature axis—and understand why LLMs use LayerNorm/RMSNorm instead of BatchNorm.',
  },
  'ai-scaled-dot-product-attention': {
    subtitle: 'Hand-code the Transformer core: `Attention(Q, K, V) = softmax(QKᵀ / √d_k) · V`',
    description:
      'Implement `scaledDotProductAttention(Q, K, V)` from scratch in pure JS (no PyTorch/NumPy), returning `{ output, weights }` with `1 / √d_k` variance scaling and row-wise stable Softmax.',
    xraySteps: {
      'att-1': {
        title: 'Why We MUST Divide by `Math.sqrt(d_k)` (Variance Proof!)',
        mustUnderstand: 'If elements of `q` and `k` have variance 1, their dot product `Σ q_i·k_i` has **variance `d_k`** (std = `√d_k`). Without dividing by `√d_k`, huge logits saturate Softmax into a hard one-hot `[1, 0, 0]` where gradients vanish to zero!',
        dryRunTrace: 'With `d_k = 2`, `scale = 1 / 1.4142 = 0.7071`. `Q=[1,0] · K_0=[1,0] -> 0.7071`.',
        whatIsUsed: '`const scale = 1 / Math.sqrt(dk)` multiplied into `Q[i] · K[j]`.',
        methodApplied: 'Variance-Preserving Attention Scaling.',
        whyHere: 'Restores pre-softmax logit variance back to `1.0` regardless of head dimension `d_k`.',
        pitfall: 'Forgetting `Math.sqrt(dk)` or transposing `K` incorrectly.',
      },
      'att-2': {
        title: 'Row-Wise Stable Softmax Distribution',
        mustUnderstand: 'Each row `i` sums to `1.0`, representing how much token `i` attends to every key `j`. Notice the `T × T` matrix causes quadratic O(T²) VRAM—which FlashAttention avoids via SRAM tiling!',
        whatIsUsed: 'Max-Shift Softmax per query row.',
        methodApplied: 'Soft Differentiable Dictionary Weighting.',
        whyHere: 'Prevents `exp()` overflow on large attention logits.',
        pitfall: 'Applying Softmax column-wise instead of row-wise breaks probability semantics!',
      },
      'att-3': {
        title: 'Weighted Value Aggregation (`weights · V`)',
        mustUnderstand: 'Think of `Q, K, V` as a differentiable key-value store: `Q` queries `K` to produce soft weights, then blends the corresponding `V` payloads.',
        whatIsUsed: 'Matrix product `weights (T_q × T_k) · V (T_k × d_v)`.',
        methodApplied: 'Context Vector Aggregation.',
        whyHere: 'Completes the fundamental building block of Self-Attention and Cross-Attention.',
        pitfall: 'Assuming output dimension equals `d_k` instead of `d_v`!',
      },
    },
  },
  'ai-causal-mask-attention': {
    subtitle: 'Prevent future token leakage via pre-softmax `-Infinity` lower-triangular masking',
    description: 'Implement `causalSelfAttention(Q, K, V)` for autoregressive Decoders (GPT/Llama) so token `i` attends strictly to `j <= i` with `weights[i][j] === 0` for all `j > i`.',
  },
  'ai-positional-encoding': {
    subtitle: 'Inject sequence order into permutation-invariant Attention via geometric Sin/Cos waves',
    description: 'Implement `sinusoidalPositionalEncoding(seqLen, dModel)` using log-space geometric wavelengths (the direct mathematical foundation of RoPE in Llama-3/DeepSeek).',
  },
  'ai-bpe-tokenizer': {
    subtitle: 'Hand-code Byte-Pair Encoding subword compression behind GPT-4 (`tiktoken`) and Llama',
    description: 'Implement `trainBPE(initialTokens, numMerges)` counting delimiter-safe adjacent pairs and performing non-overlapping greedy merges (`i += 2`).',
  },
  'ai-topk-topp-sampling': {
    subtitle: 'LLM token sampler pipeline: Temperature → Softmax → Top-K → Nucleus Top-P → Renorm',
    description: 'Implement `filterSamplingProbs(logits, { temperature, topK, topP })` handling `T = 0` Greedy argmax, Keep-Before-Break Nucleus cutoff, and probability renormalization.',
  },
  'ai-beam-search': {
    subtitle: 'Log-probability Beam Search decoding with Wu Length Penalty normalization',
    description: 'Implement `beamSearch(getNextProbs, { beamWidth, maxSteps, eosToken, alpha })` summing `Math.log(prob)` to avoid underflow and normalizing by `len ** alpha`.',
  },
  'ai-lora-forward': {
    subtitle: 'Low-Rank Adaptation forward pass `W·x + (α/r)·B(A·x)` in right-associative O(r·d) order',
    description: 'Implement `loraForward(x, W, A, B, alpha)` projecting through the low-rank bottleneck `h = A·x` before `B·h`—2,000× faster than materializing `B·A`!',
  },
  'ai-adamw-optimizer': {
    subtitle: 'LLM standard AdamW step: 1st/2nd moments, Bias Correction `1 - β^t` & Decoupled Weight Decay',
    description: 'Implement `adamWStep(params, grads, state, config)` decoupling weight decay from adaptive gradient moments and debiasing early steps `t >= 1`.',
  },
  'ai-bm25-scorer': {
    subtitle: 'Okapi BM25 lexical retrieval engine with TF saturation (`k1`) and length normalization (`b`)',
    description: 'Implement `bm25Scores(docs, queryTokens, { k1, b })`—the sparse lexical backbone paired with vector search in production Hybrid RAG.',
  },
  'ai-rrf-hybrid-fusion': {
    subtitle: 'Fuse incompatible BM25 + Vector search ranks cleanly with `Σ 1 / (60 + rank)`',
    description: 'Implement `reciprocalRankFusion(rankedLists, k = 60)` combining multiple retrievers by consensus rank without fragile score normalization.',
  },
  'ai-retrieval-metrics-ndcg': {
    subtitle: 'Evaluate RAG & RecSys ranking quality with Recall@K, MRR & Discounted NDCG@K',
    description: 'Implement `evaluateRetrieval(retrievedIds, relevanceMap, k)` computing `DCG@K / IDCG@K` with exponential gain `(2^rel - 1) / log2(rank + 1)`.',
  },
  'ai-f1-roc-auc': {
    subtitle: 'Imbalanced classification evaluation: Precision, Recall, Harmonic F1 & Exact Tie-Aware ROC-AUC',
    description: 'Implement `classificationMetrics(yTrue, yScores, threshold)` computing exact O(N log N) Mann-Whitney U ROC-AUC with tied-score average ranks.',
  },

  // ================= AI ENGINEER LLD (#71–#90) =================
  'ai-recursive-text-chunker': {
    subtitle: 'Hierarchical RAG text splitter (`\\n\\n → \\n → . → space`) preserving overlap boundaries',
    description: 'Implement `recursiveChunkText(text, { chunkSize, chunkOverlap, separators })` splitting recursively from coarse paragraphs to fine words while carrying tail overlap.',
  },
  'ai-vector-store-prefilter': {
    subtitle: 'In-memory Vector Store with write-time L2 norm, ACL Metadata Pre-Filtering & Top-K',
    description: 'Build `VectorStore` enforcing strict metadata pre-filtering (zero cross-tenant leakage!) before dot-product ranking and `minScore` thresholding.',
  },
  'ai-semantic-cache': {
    subtitle: 'Cut LLM token spend 50–70% via Embedding Similarity Cache with Lazy TTL Expiration',
    description: 'Build `SemanticCache({ similarityThreshold, ttlMs, maxSize, nowFn })` returning cached LLM answers on high cosine hits while lazily expiring stale entries.',
  },
  'ai-mmr-reranker': {
    subtitle: 'Balance relevance and diversity in RAG context via Maximal Marginal Relevance (MMR)',
    description: 'Implement `mmrSelect(queryVec, docs, { topK, lambda })` using incremental `maxRedundancy` caching (`O(K·N·D)`) so top chunks never repeat the same paragraph.',
  },
  'ai-token-budget-context': {
    subtitle: 'Pack chat history within strict token budgets: Pin System Prompt + Reserve Output + Recency Tail',
    description: 'Implement `fitMessagesToBudget` pinning system instructions, reserving output tokens, and preserving a contiguous recent conversation suffix.',
  },
  'ai-shingling-jaccard-dedup': {
    subtitle: 'Clean pre-training & RAG corpora via K-Word Shingling and zero-alloc Jaccard Similarity',
    description: 'Implement `deduplicateDocuments(docs, { shingleSize, jaccardThreshold })` catching near-duplicate pages that exact MD5/SHA-256 hashes miss.',
  },
  'ai-citation-grounding-verifier': {
    subtitle: 'Detect hallucinated `[n]` source IDs & unsupported claims in RAG answers',
    description: 'Implement `verifyCitations(answer, chunks, minOverlap)` checking citation bounds and stopword-filtered content overlap per cited sentence.',
  },
  'ai-paged-kv-cache': {
    subtitle: 'vLLM PagedAttention block allocator eliminating GPU VRAM external fragmentation',
    description: 'Build `PagedKVCacheAllocator(totalBlocks, blockSize)` mapping logical sequence pages to non-contiguous physical blocks with atomic OOM checks and zero leaks.',
  },
  'ai-continuous-batching': {
    subtitle: 'Iteration-level LLM scheduler refilling GPU slots immediately when any request hits `<EOS>`',
    description: 'Implement `simulateContinuousBatching(requests, maxBatchSize)` eliminating static-batch straggler waste by dynamically slotting waiting requests at every decode step.',
  },
  'ai-sse-stream-parser': {
    subtitle: 'Split-TCP-safe Server-Sent Events (`data: {...}\\n\\n`) token stream parser',
    description: 'Build `SSETokenParser` using a residual frame buffer (`split("\\n\\n")` + `pop()`) to reliably parse LLM deltas split across arbitrary TCP chunk boundaries.',
  },
  'ai-dual-rpm-tpm-limiter': {
    subtitle: 'Atomic RPM + TPM dual-bucket LLM Rate Limiter with post-call unused token refund',
    description: 'Build `LLMDualRateLimiter` atomically reserving both request & estimated token quotas before calling an LLM, then refunding `estimated - actual` tokens via `reconcile()`.',
  },
  'ai-multi-llm-router': {
    subtitle: 'Resilient multi-provider LLM Router with automatic 429/5xx failover & hard cost caps',
    description: 'Build `LLMRouter(providers, { maxBudgetUsd })` that skips over-budget frontier models, fails over smoothly on provider outages, and tracks real token spend.',
  },
  'ai-speculative-decoding': {
    subtitle: '2–3× lossless LLM decoding via Draft-then-Verify exact Rejection Sampling',
    description: 'Implement `speculativeVerifyStep` accepting draft tokens with probability `min(1, p/q)` and computing the exact residual distribution `norm(max(0, p - q))` on rejection.',
  },
  'ai-react-agent-loop': {
    subtitle: 'Framework-free ReAct Agent Loop with Max-Steps Guard & Error-as-Observation self-healing',
    description: 'Build `runReActAgent` executing Thought → Tool → Observation turns while feeding tool errors back as observations so the LLM can self-correct without crashing.',
  },
  'ai-structured-output-repair': {
    subtitle: 'Extract JSON from LLM Markdown fences & collect complete schema errors for self-repair',
    description: 'Implement `parseAndValidateLLMJson(rawText, schema)` stripping markdown wrappers and aggregating all missing/mismatched fields in one pass.',
  },
  'ai-prompt-injection-pii-guardrail': {
    subtitle: 'Defense-in-depth Prompt Injection detector + Consistent Reversible PII Tokenization Vault',
    description: 'Build `GuardrailVault` flagging prompt injections, consistently replacing emails/phones with `<EMAIL_1>`/`<PHONE_1>` tokens, and restoring originals after LLM generation.',
  },
  'ai-hitl-permission-gate': {
    subtitle: 'Default-Deny Agentic Tool Permission Interceptor with Human-in-the-Loop approval & Audit Log',
    description: 'Build `ToolPermissionGate` auto-allowing read-only tools, requiring human approval for write/destructive tools, denying unlisted tools by default, and logging every decision.',
  },
  'ai-dag-multi-agent-executor': {
    subtitle: 'Execute Multi-Agent DAG workflows in concurrent parallel waves via Layered Kahn’s Sort',
    description: 'Implement `executeAgentDAG(nodes)` running independent agent branches concurrently via `Promise.all`, detecting dependency cycles, and passing shared outputs downstream.',
  },
  'ai-eval-harness-pass-at-k': {
    subtitle: 'Overflow-safe unbiased `Pass@K` estimator (OpenAI Codex paper) + p95 Latency CI Gate',
    description: 'Implement `estimatePassAtK(n, c, k)` using product ratios (zero factorials!) and `evaluateRunGate` blocking prompt regressions on pass rate or p95 tail latency.',
  },
  'ai-ab-prompt-router': {
    subtitle: 'Stateless sticky A/B Prompt Experiment Router via Salted FNV-1a 10,000-Bucket Hashing',
    description: 'Implement `assignPromptVariant(userId, experimentId, variants)` ensuring sticky per-user assignment and orthogonal bucketing across concurrent prompt experiments.',
  },
};
