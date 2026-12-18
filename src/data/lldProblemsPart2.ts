import type { CodingProblem } from '../types';

export const LLD_PROBLEMS_PART2: CodingProblem[] = [
  {
    id: 'lfu-cache-o1',
    number: 35,
    track: 'lld',
    topic: 'Caching & Eviction',
    title: 'LFU Cache (O(1) Frequency + LRU Tie-Breaker)',
    subtitle: 'Thiết kế bộ nhớ đệm đuổi theo tần suất ít dùng nhất, hòa thì đuổi cũ nhất trong O(1)',
    difficulty: 'Hard',
    companies: ['Google', 'Meta', 'Amazon', 'ByteDance'],
    primaryPattern: 'Double HashMap + Min-Frequency Ordered Buckets (`Map<freq, Set<key>>`)',
    techniques: ['Key-to-Entry Map', 'Freq-to-Ordered-Bucket Map', 'Dynamic `minFreq` Tracking', 'O(1) Promotion & Eviction'],
    timeComplexity: 'O(1) cho cả get & put',
    spaceComplexity: 'O(capacity)',
    estimatedMinutes: 35,
    interviewFrequency: 'Cao',
    description:
      'Hãy cài đặt `LFUCache(capacity)`:\n- `get(key)`: Trả về `value` và tăng tần suất dùng (`freq + 1`), trả `-1` nếu không có.\n- `put(key, value)`: Cập nhật hoặc chèn mới (với `freq = 1`). Khi đầy bộ nhớ, đuổi phần tử có **`freq` nhỏ nhất**; nếu nhiều phần tử có cùng `freq` nhỏ nhất, đuổi phần tử **lâu không dùng nhất (LRU tie-breaker)**.\n- Cả 2 thao tác phải đạt **O(1)**!',
    realContext:
      'Redis hỗ trợ chính sách `allkeys-lfu` (Morris Counter) bên cạnh LRU vì LFU chống được hiện tượng một đợt quét dữ liệu hiếm (scan pollution) làm bay sạch các key cực nóng!',
    constraints: ['0 <= capacity <= 10^4', 'Cả get() và put() phải là O(1)'],
    examples: [
      { input: 'cap=2: put(1,1), put(2,2), get(1) [freq1=2], put(3,3) -> đuổi key 2 (freq=1)', output: 'get(2)=-1, get(3)=3, get(1)=1', explanation: 'Key 2 có tần suất thấp hơn key 1 nên bị đuổi.' },
    ],
    signals: [
      { trigger: 'Vừa cần theo dõi `minFreq` trong O(1) vừa cần phá thế hòa bằng thứ tự LRU trong cùng tần suất', meaning: '1 danh sách đơn lẻ không phân tầng được tần suất -> cần **2 tầng bảng băm**: `key -> { val, freq }` và `freq -> danh sách có thứ tự LRU`!', leadsTo: 'Map<key, entry> + Map<freq, Set<key>> + biến `minFreq`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Min-Heap theo `(freq, timestamp)`', approach: 'Dùng Priority Queue tìm phần tử tần suất thấp nhất.', timeComplexity: 'O(log N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Vi phạm yêu cầu O(1) tuyệt đối.' },
      { stage: 'Bước 2 — Frequency Buckets + `minFreq` Pointer (Optimal)', approach: 'Mỗi mức tần suất `f` là 1 bucket giữ thứ tự chèn (LinkedHashSet / JS `Set`). Tăng tần suất chỉ là xóa khỏi bucket `f` và thêm vào bucket `f + 1` trong O(1)!', timeComplexity: 'O(1)', spaceComplexity: 'O(capacity)', bottleneckOrWin: 'Tối ưu O(1) cực gọn, dễ giải thích cấu trúc 2 tầng cho interviewer!', isOptimal: true },
    ],
    starterCode: `class LFUCache {\n  constructor(capacity) {\n    // Dùng keyMap + freqBuckets Map<freq, Set<key>> + minFreq\n  }\n  get(key) {}\n  put(key, value) {}\n}`,
    referenceSolution: `class LFUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.keyMap = new Map();
    this.freqBuckets = new Map();
    this.minFreq = 0;
  }

  get(key) {
    const entry = this.keyMap.get(key);
    if (!entry) return -1;
    this._promote(key, entry);
    return entry.value;
  }

  put(key, value) {
    if (this.capacity <= 0) return;

    const existing = this.keyMap.get(key);
    if (existing) {
      existing.value = value;
      this._promote(key, existing);
      return;
    }

    if (this.keyMap.size >= this.capacity) {
      const minBucket = this.freqBuckets.get(this.minFreq);
      const lruKey = minBucket.values().next().value;
      minBucket.delete(lruKey);
      if (minBucket.size === 0) this.freqBuckets.delete(this.minFreq);
      this.keyMap.delete(lruKey);
    }

    this.keyMap.set(key, { value, freq: 1 });
    this._addToBucket(1, key);
    this.minFreq = 1;
  }

  _promote(key, entry) {
    const oldFreq = entry.freq;
    const oldBucket = this.freqBuckets.get(oldFreq);
    oldBucket.delete(key);

    if (oldBucket.size === 0) {
      this.freqBuckets.delete(oldFreq);
      if (this.minFreq === oldFreq) {
        this.minFreq = oldFreq + 1;
      }
    }

    entry.freq = oldFreq + 1;
    this._addToBucket(entry.freq, key);
  }

  _addToBucket(freq, key) {
    if (!this.freqBuckets.has(freq)) {
      this.freqBuckets.set(freq, new Set());
    }
    this.freqBuckets.get(freq).add(key);
  }
}`,
    xrayAnnotations: [
      {
        id: 'lfu-1',
        startLine: 2,
        endLine: 7,
        title: 'Kiến trúc 2 Tầng Bảng Băm + Con trỏ `minFreq`',
        badge: 'Two-Tier Map',
        color: 'cyan',
        mustUnderstand: 'Hãy tưởng tượng `freqBuckets` như một tủ hồ sơ có các ngăn đánh số tần suất `1, 2, 3...`. Trong mỗi ngăn (`Set`), phần tử nào lâu không dùng nhất nằm ở **đầu ngăn**, phần tử vừa dùng nằm ở **cuối ngăn**. Biến `minFreq` luôn trỏ thẳng vào ngăn thấp nhất còn dữ liệu!',
        dryRunTrace: 'Sau `put(1,1), put(2,2), get(1)`: `freqBuckets = { 1: Set{2}, 2: Set{1} }`, `minFreq = 1`.',
        whatIsUsed: '`keyMap: Map<key, {value, freq}>`, `freqBuckets: Map<freq, Set<key>>`, và `minFreq`.',
        methodApplied: 'Composite Multi-Index Data Structure.',
        whyHere: 'JS `Set` được đặc tả duy trì thứ tự chèn bằng Linked Hash Table bên dưới -> `.delete(k)` và `.add(k)` đều O(1), phần tử đầu tiên `set.values().next().value` chính là LRU!',
        pitfall: 'Trong Java/Go/C++ không có OrderedSet built-in thì thay `Set` bằng Doubly Linked List giống bài #31 LRU Cache!',
        localComplexity: 'O(1)',
      },
      {
        id: 'lfu-2',
        startLine: 26,
        endLine: 36,
        title: 'Luồng Eviction & Reset `this.minFreq = 1` Khi Chèn Key Mới',
        badge: 'Evict + Reset minFreq',
        color: 'amber',
        mustUnderstand: 'Hai chi tiết sống còn khi chèn key mới:\n1. Phải **evict TRƯỚC** khi chèn key mới (nếu chèn key mới trước sẽ reset `minFreq = 1` và vô tình đuổi luôn chính key vừa chèn!).\n2. Sau khi chèn key mới (tần suất = 1), `this.minFreq` CHẮC CHẮN trở thành `1` — không cần tìm kiếm gì cả!',
        dryRunTrace: 'Khi đầy và `minFreq = 5`: rút phần tử đầu của ngăn 5 để đuổi, rồi chèn key mới vào ngăn 1 và đặt `minFreq = 1`!',
        whatIsUsed: '`minBucket.values().next().value` lấy phần tử cũ nhất trong ngăn `minFreq`.',
        methodApplied: 'Evict-Before-Insert Ordering.',
        whyHere: 'Giữ chặt bất biến `minFreq` luôn nhỏ nhất toàn cục trong O(1).',
        pitfall: 'Quên `if (this.capacity <= 0) return;` sẽ crash khi `capacity = 0`!',
        localComplexity: 'O(1)',
      },
      {
        id: 'lfu-3',
        startLine: 39,
        endLine: 53,
        title: 'Nâng cấp Tần suất `_promote` & Quy tắc Tăng `minFreq`',
        badge: 'O(1) Promotion',
        color: 'emerald',
        mustUnderstand: 'Tại sao ta cập nhật được `minFreq` trong O(1) mà KHÔNG cần quét các bucket? Vì một lần truy cập chỉ tăng `freq` thêm đúng **+1**! Nếu ngăn cũ `oldFreq` vừa trở nên **rỗng** VÀ nó chính là ngăn thấp nhất (`this.minFreq === oldFreq`), thì ngăn thấp nhất mới CHẮC CHẮN là `oldFreq + 1`!',
        dryRunTrace: 'Ngăn 1 chỉ còn mỗi key A (`minFreq=1`). Gọi `get(A)` -> xóa A khỏi ngăn 1 -> ngăn 1 rỗng -> `minFreq` tự động tăng lên `2`!',
        whatIsUsed: 'Xóa khỏi `oldBucket`, kiểm tra `oldBucket.size === 0 && this.minFreq === oldFreq`, thêm vào `oldFreq + 1`.',
        methodApplied: 'Incremental Minimum Maintenance.',
        whyHere: 'Đó là toàn bộ bí mật giúp LFU đạt O(1) thay vì O(log N)!',
        pitfall: 'Tăng `minFreq++` ngay cả khi ngăn `oldFreq` vẫn còn phần tử khác bên trong -> làm `minFreq` trỏ sai ngăn!',
        localComplexity: 'O(1)',
      },
    ],
    realWorldMappings: [
      { system: 'Redis (`allkeys-lfu`) / Caffeine Cache (W-TinyLFU)', whereUsed: 'Scan-Resistant Caching', detail: 'Caffeine (Java cache nhanh nhất thế giới) dùng Window-TinyLFU để vừa chống cache scan pollution vừa thích nghi nhanh với traffic mới.' },
    ],
    followUps: [
      { question: 'Nhược điểm lớn nhất của LFU thuần ngoài đời thực là gì?', direction: 'Một key từng rất hot 1 tháng trước có `freq = 1,000,000` sẽ chiếm chỗ mãi mãi dù không còn ai đọc -> thực tế phải dùng **Frequency Decay** (chia đôi tần suất định kỳ)!' },
    ],
    testCases: [
      { id: 'lfu-t1', name: 'Eviction theo tần suất + LRU tie-breaker', inputLabel: 'cap=2: put(1,1), put(2,2), get(1), put(3,3), get(2), get(3), put(4,4), get(1), get(3), get(4)', expectedLabel: '[1,-1,3,-1,3,4]', verifyScript: `const c=new LFUCache(2); c.put(1,1); c.put(2,2); const r1=c.get(1); c.put(3,3); const r2=c.get(2); const r3=c.get(3); c.put(4,4); const r4=c.get(1); const r5=c.get(3); const r6=c.get(4); const a=[r1,r2,r3,r4,r5,r6]; return { pass: JSON.stringify(a)==='[1,-1,3,-1,3,4]', actual: JSON.stringify(a), expected: '[1,-1,3,-1,3,4]' };` },
      { id: 'lfu-t2', name: 'Biên capacity = 0', inputLabel: 'cap=0: put(1,1), get(1)', expectedLabel: '-1', hidden: true, verifyScript: `const c=new LFUCache(0); c.put(1,1); const a=c.get(1); return { pass: a===-1, actual: String(a), expected: '-1' };` },
    ],
  },
  {
    id: 'circuit-breaker-fsm',
    number: 36,
    track: 'lld',
    topic: 'API Resilience',
    title: 'Circuit Breaker State Machine',
    subtitle: 'Thiết kế cầu dao tự ngắt Microservice (`CLOSED / OPEN / HALF_OPEN`) chống sập dây chuyền',
    difficulty: 'Medium',
    companies: ['Netflix', 'Stripe', 'Amazon', 'Uber'],
    primaryPattern: 'Finite State Machine (CLOSED → OPEN → HALF_OPEN) + Clock Injection',
    techniques: ['3-State FSM Transition', 'Fail-Fast Rejection', 'Cooldown Probe (Half-Open)', 'Dependency Injection (`nowFn`)'],
    timeComplexity: 'O(1) per call',
    spaceComplexity: 'O(1)',
    estimatedMinutes: 25,
    interviewFrequency: 'Rất cao',
    description:
      'Hãy cài đặt `CircuitBreaker({ failureThreshold, cooldownMs, nowFn })` bọc quanh các lời gọi tới service bên ngoài:\n- Bắt đầu ở trạng thái `"CLOSED"`. Khi số lỗi liên tiếp đạt `failureThreshold` -> chuyển sang `"OPEN"`.\n- Khi đang `"OPEN"`, mọi lệnh `exec(fn)` lập tức bị **reject nhanh (Fail-Fast)** với lỗi `"CIRCUIT_OPEN"` mà KHÔNG gọi `fn`!\n- Sau khi trôi qua `cooldownMs`, chuyển sang `"HALF_OPEN"` và cho phép **1 request thăm dò** đi qua: thành công -> đóng lại `"CLOSED"` (reset lỗi về 0); thất bại -> mở lại `"OPEN"` và reset đồng hồ cooldown!',
    realContext:
      'Pattern sống còn trong kiến trúc Microservices (Netflix Hystrix, Resilience4j, Envoy Outlier Detection): ngăn 1 service đang chậm/chết kéo sập toàn bộ thread pool của hàng chục service gọi tới nó!',
    constraints: ['Hỗ trợ hàm async `exec(fn)`', 'Cho phép inject `nowFn` để unit test không cần chờ thật', 'Phơi bày getter `getState()`'],
    examples: [
      { input: 'threshold=2, cooldown=5000ms -> 2 lần fail -> OPEN -> gọi tiếp bị chặn ngay -> sau 5000ms thử thành công -> CLOSED', output: 'CLOSED -> OPEN -> HALF_OPEN -> CLOSED', explanation: 'Ngắt mạch bảo vệ downstream và tự phục hồi khi downstream khỏe lại.' },
    ],
    signals: [
      { trigger: 'Vòng đời có các trạng thái rời rạc và quy tắc chuyển đổi nghiêm ngặt giữa chúng', meaning: 'Finite State Machine (FSM) — vẽ đủ sơ đồ 3 trạng thái và mọi mũi tên chuyển trạng thái trước khi code!', leadsTo: '3-State FSM (`CLOSED`, `OPEN`, `HALF_OPEN`) + Lazy Transition check theo thời gian' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Dùng `setTimeout` để chuyển từ OPEN sang HALF_OPEN', approach: 'Tạo timer khi mở mạch.', timeComplexity: 'O(1)', spaceComplexity: 'Timer handle leak', bottleneckOrWin: 'Khó test và dễ leak timer trong serverless/unit tests.' },
      { stage: 'Bước 2 — Lazy State Transition theo `nowFn()` (Optimal)', approach: 'Kiểm tra `now - openedAt >= cooldownMs` ngay khi có yêu cầu gọi vào `getState()` / `exec()`.', timeComplexity: 'O(1)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Zero timers, 100% deterministic khi test, sạch chuẩn production!', isOptimal: true },
    ],
    starterCode: `class CircuitBreaker {\n  constructor({ failureThreshold = 3, cooldownMs = 5000, nowFn = () => Date.now() } = {}) {\n    \n  }\n  getState() {}\n  async exec(fn) {}\n}`,
    referenceSolution: `class CircuitBreaker {
  constructor({ failureThreshold = 3, cooldownMs = 5000, nowFn = () => Date.now() } = {}) {
    this.failureThreshold = failureThreshold;
    this.cooldownMs = cooldownMs;
    this.nowFn = nowFn;
    this.state = 'CLOSED';
    this.consecutiveFailures = 0;
    this.openedAt = 0;
  }

  getState() {
    if (this.state === 'OPEN' && this.nowFn() - this.openedAt >= this.cooldownMs) {
      return 'HALF_OPEN';
    }
    return this.state;
  }

  async exec(fn) {
    const currentState = this.getState();
    if (currentState === 'OPEN') {
      throw new Error('CIRCUIT_OPEN');
    }

    if (currentState === 'HALF_OPEN') {
      this.state = 'HALF_OPEN';
    }

    try {
      const result = await fn();
      this._onSuccess();
      return result;
    } catch (err) {
      this._onFailure();
      throw err;
    }
  }

  _onSuccess() {
    this.consecutiveFailures = 0;
    this.state = 'CLOSED';
  }

  _onFailure() {
    this.consecutiveFailures++;
    if (this.state === 'HALF_OPEN' || this.consecutiveFailures >= this.failureThreshold) {
      this.state = 'OPEN';
      this.openedAt = this.nowFn();
    }
  }
}`,
    xrayAnnotations: [
      {
        id: 'cb-1',
        startLine: 11,
        endLine: 16,
        title: 'Lazy Transition `OPEN → HALF_OPEN` Không Cần Timer',
        badge: 'Lazy FSM Check',
        color: 'cyan',
        mustUnderstand: 'Giống kỹ thuật Lazy Refill ở bài Rate Limiter: ta **không cần `setTimeout`** để chuyển `OPEN` sang `HALF_OPEN`. Chỉ cần kiểm tra `nowFn() - openedAt >= cooldownMs` ngay lúc đọc trạng thái!',
        dryRunTrace: 'Mở mạch tại `t=1000`, `cooldown=5000`. Tại `t=4000` -> `OPEN`; tại `t=6000` -> `HALF_OPEN`!',
        whatIsUsed: '`getState()` tính trạng thái hiệu lực dựa trên `nowFn()`.',
        methodApplied: 'Zero-Timer State Derivation.',
        whyHere: 'Tránh memory leak timer và unit test chạy tức thì trong 0.5ms.',
        pitfall: 'Không đồng bộ `this.state = "HALF_OPEN"` trong `exec()` sẽ làm `_onFailure()` không nhận ra request thăm dò vừa thất bại!',
        localComplexity: 'O(1)',
      },
      {
        id: 'cb-2',
        startLine: 18,
        endLine: 36,
        title: 'Fail-Fast Guard & Rethrow Lỗi Gốc Minh bạch',
        badge: 'Fail-Fast Boundary',
        color: 'amber',
        mustUnderstand: 'Khi `currentState === "OPEN"`, ta ném ngay `CIRCUIT_OPEN` **trước khi gọi `fn()`** để downstream đang ốm có thời gian hồi phục. Khi `fn()` chạy thật và lỗi, ta cập nhật `_onFailure()` rồi **PHẢI `throw err` trả lại lỗi gốc** cho caller xử lý fallback!',
        dryRunTrace: 'Fail #1 (`failures=1`, CLOSED) -> Fail #2 (`failures=2`, OPEN) -> Call #3 chặn ngay không gọi `fn()`!',
        whatIsUsed: '`try / catch` bọc `await fn()` tách biệt `_onSuccess()` và `_onFailure()`.',
        methodApplied: 'Resilience Proxy / Interceptor Pattern.',
        whyHere: 'Tách rõ 2 hàm chuyển trạng thái `_onSuccess` và `_onFailure` giúp dễ nâng cấp lên Sliding Window Failure Rate về sau.',
        pitfall: 'Nuốt lỗi trong `catch` thay vì `throw err` sẽ làm caller tưởng lời gọi đã thành công!',
        localComplexity: 'O(1)',
      },
      {
        id: 'cb-3',
        startLine: 43,
        endLine: 49,
        title: 'Luật Chuyển về `OPEN` Ngay lập tức Khi Thăm dò `HALF_OPEN` Thất bại',
        badge: 'Half-Open Trip',
        color: 'rose',
        mustUnderstand: 'Ở trạng thái `HALF_OPEN`, chỉ cần **1 request thăm dò thất bại** là lập tức bật lại `OPEN` và cập nhật `openedAt = nowFn()` để đợi thêm 1 chu kỳ cooldown mới — không đợi đủ `failureThreshold` lần nữa!',
        dryRunTrace: 'Đang `HALF_OPEN` -> probe fail -> `state = "OPEN"`, `openedAt = 6000` -> khóa tiếp tới `11000`!',
        whatIsUsed: '`if (this.state === "HALF_OPEN" || this.consecutiveFailures >= this.failureThreshold)`.',
        methodApplied: 'Probe-Failure Immediate Re-Trip.',
        whyHere: 'Nếu downstream vẫn chưa khỏe, bảo vệ ngay lập tức thay vì xả thêm lỗi.',
        pitfall: 'Quên điều kiện `this.state === "HALF_OPEN"` nếu trước đó đã reset `consecutiveFailures`!',
        localComplexity: 'O(1)',
      },
    ],
    realWorldMappings: [
      { system: 'Netflix Hystrix / Resilience4j / Istio', whereUsed: 'Service Mesh Outlier Detection', detail: 'Tự động cô lập các instance bị lỗi 5xx liên tiếp khỏi vòng quay Load Balancer.' },
    ],
    followUps: [
      { question: 'Ở traffic cao, nếu 500 request cùng lúc đến đúng thời điểm chuyển `HALF_OPEN`, làm sao không để cả 500 request cùng lọt vào thăm dò?', direction: 'Thêm cờ `probeInFlight` (hoặc giới hạn `halfOpenMaxCalls = 1`) — chỉ cho ĐÚNG 1 request đầu tiên đi thăm dò, 499 request còn lại vẫn bị reject `CIRCUIT_OPEN` cho đến khi có kết quả probe!' },
    ],
    testCases: [
      { id: 'cb-t1', name: 'Vòng đời đầy đủ CLOSED -> OPEN -> HALF_OPEN -> CLOSED', inputLabel: 'threshold=2, cooldown=1000ms', expectedLabel: 'chặn lúc OPEN và tự phục hồi sau cooldown', verifyScript: `let now=0, calls=0; const cb=new CircuitBreaker({failureThreshold:2, cooldownMs:1000, nowFn:()=>now}); await cb.exec(()=>{calls++; throw new Error('e1');}).catch(()=>{}); await cb.exec(()=>{calls++; throw new Error('e2');}).catch(()=>{}); const s1=cb.getState(); let openBlocked=false; await cb.exec(()=>{calls++;}).catch(e=>{openBlocked = e.message==='CIRCUIT_OPEN';}); now=1000; const s2=cb.getState(); const okVal = await cb.exec(async()=>{calls++; return 'ok';}); const s3=cb.getState(); const pass = s1==='OPEN' && openBlocked && calls===3 && s2==='HALF_OPEN' && okVal==='ok' && s3==='CLOSED'; return { pass, actual: JSON.stringify({s1,openBlocked,calls,s2,s3}), expected: '{"s1":"OPEN","openBlocked":true,"calls":3,"s2":"HALF_OPEN","s3":"CLOSED"}' };` },
      { id: 'cb-t2', name: 'HALF_OPEN thăm dò thất bại phải bật lại OPEN ngay', inputLabel: 'fail in HALF_OPEN -> OPEN again', expectedLabel: 'OPEN', hidden: true, verifyScript: `let now=0; const cb=new CircuitBreaker({failureThreshold:1, cooldownMs:500, nowFn:()=>now}); await cb.exec(()=>{throw new Error('x');}).catch(()=>{}); now=500; await cb.exec(()=>{throw new Error('still down');}).catch(()=>{}); const s=cb.getState(); return { pass: s==='OPEN', actual: s, expected: 'OPEN' };` },
    ],
  },
  {
    id: 'debounce-throttle-engine',
    number: 37,
    track: 'lld',
    topic: 'Frontend & Runtime',
    title: 'Debounce & Throttle Engine',
    subtitle: 'Tự viết `debounce` (kèm `.cancel()`) và `throttle` chuẩn hành vi Closure & Timer',
    difficulty: 'Medium',
    companies: ['Meta', 'Google', 'Airbnb', 'Vercel'],
    primaryPattern: 'Higher-Order Function Closure + Timer Lifecycle Control',
    techniques: ['Lexical Closure State', 'clearTimeout Rescheduling', 'Context `this` & Latest Args Forwarding', 'Cancelable Disposer'],
    timeComplexity: 'O(1) per invocation',
    spaceComplexity: 'O(1) per wrapped fn',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Hãy cài đặt 2 hàm tiện ích kiến trúc kinh điển:\n1. `debounce(fn, delayMs)`: Chỉ gọi `fn` sau khi đã ngừng gọi liên tiếp ít nhất `delayMs`, dùng **bộ tham số mới nhất**, và gắn thêm phương thức `debounced.cancel()` để dọn dẹp timer khi component unmount!\n2. `throttle(fn, intervalMs)`: Thực thi ngay lần gọi đầu tiên (leading), sau đó chặn các lần gọi kế tiếp trong khoảng `intervalMs`.',
    realContext:
      'Câu hỏi phỏng vấn Frontend / Fullstack #1 tại Meta & Google: kiểm tra hiểu biết thực thụ về JavaScript Closure, Event Loop Timer, `this` binding, và phòng chống Memory Leak khi unmount!',
    constraints: ['Bảo toàn `this` và `...args`', 'Hỗ trợ `.cancel()` trên debounced function'],
    examples: [
      { input: 'debounce gọi "a", "ab", "abc" cách nhau 5ms với delay=25ms', output: 'fn chỉ chạy ĐÚNG 1 lần với "abc"', explanation: 'Mỗi lần gọi mới hủy timer cũ và đặt lại mốc 25ms.' },
    ],
    signals: [
      { trigger: 'Gom chuỗi sự kiện liên tiếp (gõ ô search, resize cửa sổ) hoặc giới hạn tần suất (scroll, click)', meaning: '**Debounce** = đợi im lặng `delayMs` rồi mới bắn phát cuối; **Throttle** = bắn đều đặn tối đa 1 lần mỗi `intervalMs`!', leadsTo: 'Higher-Order Closure giữ `timerId` / `lastRun`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Phân biệt bản chất Debounce vs Throttle', approach: 'Debounce reset đồng hồ mỗi lần gọi; Throttle khóa cổng trong 1 chu kỳ cố định.', timeComplexity: 'O(1)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Nắm sai sự khác nhau là câu hỏi loại sớm phổ biến nhất!' },
      { stage: 'Bước 2 — Closure + `fn.apply(this, args)` + `.cancel()` (Optimal)', approach: 'Dùng `function(...args)` (không dùng arrow function ở lớp ngoài để giữ `this`), truyền `fn.apply(this, args)`, và gắn `.cancel()` dọn timer.', timeComplexity: 'O(1)', spaceComplexity: 'O(1)', bottleneckOrWin: 'An toàn với method của class, zero timer leak!', isOptimal: true },
    ],
    starterCode: `function debounce(fn, delayMs) {\n  // Cài đặt debounce bảo toàn this/args + phương thức .cancel()\n  \n}\n\nfunction throttle(fn, intervalMs) {\n  // Cài đặt throttle (leading edge)\n  \n}`,
    referenceSolution: `function debounce(fn, delayMs) {
  let timerId = null;

  function debounced(...args) {
    const context = this;
    if (timerId !== null) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => {
      timerId = null;
      fn.apply(context, args);
    }, delayMs);
  }

  debounced.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  return debounced;
}

function throttle(fn, intervalMs) {
  let isLocked = false;

  return function throttled(...args) {
    if (isLocked) return;
    isLocked = true;
    fn.apply(this, args);
    setTimeout(() => {
      isLocked = false;
    }, intervalMs);
  };
}`,
    xrayAnnotations: [
      {
        id: 'dt-c1',
        startLine: 4,
        endLine: 13,
        title: 'Tại sao Dùng `function debounced()` thay vì Arrow Function?',
        badge: 'Dynamic `this` Binding',
        color: 'cyan',
        mustUnderstand: 'Nếu ai đó gắn `obj.onInput = debounce(fn, 200)` rồi gọi `obj.onInput()`, arrow function sẽ làm mất `this` (`this === undefined`)! Dùng `function debounced(...args)` giữ nguyên `const context = this` rồi gọi `fn.apply(context, args)`!',
        dryRunTrace: 'Gọi 3 lần liên tiếp trong 10ms -> 2 lần đầu bị `clearTimeout`, chỉ lần thứ 3 chạy sau `delayMs` với đúng `context` và `args` mới nhất.',
        whatIsUsed: 'Biến closure `timerId`, `clearTimeout`, `setTimeout`, và `fn.apply(context, args)`.',
        methodApplied: 'Higher-Order Function Decorator.',
        whyHere: 'Bảo toàn 100% ngữ nghĩa OOP khi wrap method của object/class.',
        pitfall: 'Quên đặt `timerId = null` sau khi timer nổ sẽ khiến trạng thái nội bộ không sạch.',
        localComplexity: 'O(1)',
      },
      {
        id: 'dt-c2',
        startLine: 15,
        endLine: 20,
        title: 'Phương thức `.cancel()` Chống Memory Leak Khi Unmount',
        badge: 'Cleanup Lifecycle',
        color: 'emerald',
        mustUnderstand: 'Trong React/SPA, nếu user gõ search rồi chuyển trang ngay lập tức, timer debounce cũ vẫn còn treo và có thể bắn API / gọi `setState` vào component đã bị hủy! Gắn `.cancel()` thể hiện ngay tư duy kỹ sư production.',
        dryRunTrace: 'Gọi `d("abc")` rồi gọi ngay `d.cancel()` -> `fn` không bao giờ bị gọi.',
        whatIsUsed: 'Gắn thuộc tính hàm `debounced.cancel = () => ...`.',
        methodApplied: 'Cancelable Async Handle.',
        whyHere: 'Giúp `useEffect(() => () => debounced.cancel(), [])` dọn dẹp sạch sẽ.',
        pitfall: 'Thiếu `.cancel()` là câu follow-up cực hay gặp trong vòng phỏng vấn Senior Frontend.',
        localComplexity: 'O(1)',
      },
      {
        id: 'dt-c3',
        startLine: 25,
        endLine: 36,
        title: 'Throttle Cổng Khóa Cố định (`isLocked`)',
        badge: 'Leading Throttle',
        color: 'amber',
        mustUnderstand: 'Khác với Debounce (liên tục dời lịch mỗi lần gọi), Throttle bắn ngay lập tức khi cổng mở (`!isLocked`), khóa cổng trong đúng `intervalMs`, và bỏ qua mọi lệnh gọi chen ngang cho tới khi mở khóa!',
        dryRunTrace: 'Gọi lúc t=0ms (CHẠY!), t=5ms (bỏ), t=10ms (bỏ), sau 30ms mở khóa -> t=35ms (CHẠY!).',
        whatIsUsed: 'Biến boolean `isLocked` mở lại qua `setTimeout`.',
        methodApplied: 'Fixed-Interval Execution Gate.',
        whyHere: 'Phù hợp tuyệt đối cho nút bấm chống double-submit và sự kiện scroll/drag.',
        pitfall: 'Nhầm lẫn làm reset timer trong Throttle sẽ biến nó ngược thành Debounce!',
        localComplexity: 'O(1)',
      },
    ],
    realWorldMappings: [
      { system: 'Lodash / React Search UI / Google Docs Auto-save', whereUsed: 'Event Coalescing', detail: 'Debounce ô tìm kiếm 250ms để giảm 80% request thừa lên backend.' },
    ],
    followUps: [
      { question: 'Làm sao hỗ trợ thêm `trailing: true` cho Throttle (đảm bảo cú scroll cuối cùng trong cửa sổ khóa vẫn được thực thi khi hết giờ)?', direction: 'Lưu thêm `pendingArgs` khi đang `isLocked`; khi timer hết hạn, nếu có `pendingArgs` thì chạy nó và tiếp tục khóa thêm 1 chu kỳ!' },
    ],
    testCases: [
      { id: 'dte-t1', name: 'Debounce chỉ chạy 1 lần với tham số cuối & giữ this', inputLabel: 'gọi 3 lần trong 5ms, delay=20ms', expectedLabel: '["ok:3"]', verifyScript: `const log=[]; const obj={ tag:'ok', run: debounce(function(v){ log.push(this.tag+':'+v); }, 20) }; obj.run(1); obj.run(2); obj.run(3); await new Promise(r=>setTimeout(r,45)); return { pass: JSON.stringify(log)==='["ok:3"]', actual: JSON.stringify(log), expected: '["ok:3"]' };` },
      { id: 'dte-t2', name: 'Debounce .cancel() hủy thực thi', inputLabel: 'call then cancel()', expectedLabel: '[]', verifyScript: `const log=[]; const fn=debounce((v)=>log.push(v), 15); fn('x'); fn.cancel(); await new Promise(r=>setTimeout(r,35)); return { pass: log.length===0, actual: JSON.stringify(log), expected: '[]' };` },
      { id: 'dte-t3', name: 'Throttle chạy ngay lần đầu và chặn trong khoảng khóa', inputLabel: 'interval=25ms', expectedLabel: '[1, 4]', hidden: true, verifyScript: `const log=[]; const t=throttle((v)=>log.push(v), 25); t(1); t(2); t(3); await new Promise(r=>setTimeout(r,35)); t(4); return { pass: JSON.stringify(log)==='[1,4]', actual: JSON.stringify(log), expected: '[1,4]' };` },
    ],
  },
  {
    id: 'deep-clone-circular',
    number: 38,
    track: 'lld',
    topic: 'Runtime & Memory',
    title: 'Deep Clone with Circular Reference Safety',
    subtitle: 'Sao chép sâu đồ thị Object/Array/Date/Map/Set chống vòng tham chiếu bằng `WeakMap`',
    difficulty: 'Medium',
    companies: ['Meta', 'Google', 'ByteDance', 'Figma'],
    primaryPattern: 'Graph DFS + `WeakMap` Memoization Registry (Cycle Breaking)',
    techniques: ['WeakMap Reference Graph', 'Register Clone BEFORE Recursing', 'Built-in Type Handling (Date/Map/Set/Array)'],
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    estimatedMinutes: 25,
    interviewFrequency: 'Cao',
    description:
      'Tại sao `JSON.parse(JSON.stringify(obj))` là thảm họa trong production? Nó làm mất `Date`, vỡ `Map`/`Set`, bỏ qua `undefined`, và **crash ngay với `TypeError: Converting circular structure to JSON`** khi gặp vòng tham chiếu (`a.self = a`)!\n\nHãy tự viết hàm `deepClone(value)` xử lý an toàn: Primitives, `Date`, `Array`, `Map`, `Set`, plain `Object`, và **đồ thị có vòng tham chiếu**!',
    realContext:
      'Đây thực chất là bài toán **Clone Graph (LeetCode 133)** trong vỏ bọc kỹ thuật JavaScript Runtime (đằng sau `structuredClone` và Redux/Immer state snapshots)!',
    constraints: ['Không dùng `JSON.stringify` hay `structuredClone` có sẵn', 'Không được Stack Overflow khi `a.self = a`'],
    examples: [
      { input: 'const a = { x: 1 }; a.self = a; const b = deepClone(a);', output: 'b !== a && b.self === b && b.x === 1', explanation: 'Bản sao giữ nguyên cấu trúc vòng tham chiếu nội bộ của chính nó.' },
    ],
    signals: [
      { trigger: 'Sao chép sâu cấu trúc lồng nhau CÓ THỂ trỏ vòng lại chính nó', meaning: 'Object trong RAM thực chất là **Đồ thị có hướng có thể có chu trình** -> phải có bảng ánh xạ `oldNode -> clonedNode`!', leadsTo: 'DFS + `WeakMap` đăng ký bản sao rỗng TRƯỚC khi đệ quy vào các thuộc tính con' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Đệ quy thuần không lưu bảng `seen`', approach: 'Gặp object thì đệ quy sao chép từng key.', timeComplexity: 'Vòng lặp vô hạn!', spaceComplexity: 'Stack Overflow', bottleneckOrWin: 'Chết ngay khi gặp `a.self = a` hoặc 2 object trỏ chéo nhau `a.b = b; b.a = a`.' },
      { stage: 'Bước 2 — DFS + `WeakMap` Register-Before-Recurse (Optimal)', approach: 'Tạo shell rỗng `clone` -> lập tức ghi `seen.set(val, clone)` TRƯỚC khi đệ quy con! Nếu gặp lại `val`, trả luôn `seen.get(val)`.', timeComplexity: 'O(V + E)', spaceComplexity: 'O(V)', bottleneckOrWin: 'Xử lý trọn vẹn mọi vòng tham chiếu và bảo toàn cả đồ thị DAG chia sẻ tham chiếu!', isOptimal: true },
    ],
    starterCode: `function deepClone(value, seen = new WeakMap()) {\n  // Xử lý primitive, Date, Array, Map, Set, Object và vòng tham chiếu bằng WeakMap\n  \n}`,
    referenceSolution: `function deepClone(value, seen = new WeakMap()) {
  if (value === null || typeof value !== 'object') {
    return value;
  }

  if (seen.has(value)) {
    return seen.get(value);
  }

  if (value instanceof Date) {
    return new Date(value.getTime());
  }

  if (value instanceof Map) {
    const mapClone = new Map();
    seen.set(value, mapClone);
    for (const [k, v] of value.entries()) {
      mapClone.set(deepClone(k, seen), deepClone(v, seen));
    }
    return mapClone;
  }

  if (value instanceof Set) {
    const setClone = new Set();
    seen.set(value, setClone);
    for (const item of value.values()) {
      setClone.add(deepClone(item, seen));
    }
    return setClone;
  }

  const clone = Array.isArray(value) ? [] : {};
  seen.set(value, clone);

  for (const key of Object.keys(value)) {
    clone[key] = deepClone(value[key], seen);
  }

  return clone;
}`,
    xrayAnnotations: [
      {
        id: 'dc-1',
        startLine: 1,
        endLine: 8,
        title: 'Kiểm tra Primitive + Bẫy `typeof null === "object"` + Tra cứu `WeakMap`',
        badge: 'Cycle Lookup',
        color: 'cyan',
        mustUnderstand: 'Hai chi tiết bắt buộc phải biết: (1) Trong JS lịch sử, `typeof null === "object"` nên LUÔN phải check `value === null` trước; (2) Dùng `WeakMap` thay cho `Map` giúp Garbage Collector tự dọn bộ nhớ mà không giữ tham chiếu mạnh tới object gốc.',
        dryRunTrace: 'Khi đệ quy gặp lại `a` qua `a.self`: `seen.has(a)` là `true` -> trả ngay `clone` đã tạo -> cắt đứt vòng lặp vô hạn!',
        whatIsUsed: '`value === null || typeof value !== "object"` và `seen.has(value)`.',
        methodApplied: 'Graph Memoization / Visited Map.',
        whyHere: 'Chuyển bài toán cây đệ quy dễ nổ stack thành duyệt đồ thị tổng quát O(V + E).',
        pitfall: 'Quên `value === null` sẽ làm `Object.keys(null)` ném TypeError ngay lập tức!',
        localComplexity: 'O(1)',
      },
      {
        id: 'dc-2',
        startLine: 32,
        endLine: 38,
        title: 'Quy tắc Vàng: `seen.set(value, clone)` PHẢI đứng TRƯỚC Vòng lặp Đệ quy!',
        badge: 'Register-Before-Recurse',
        color: 'rose',
        mustUnderstand: 'Đây là điểm mấu chốt nhất của bài Clone Graph / Deep Clone! Bạn phải tạo vỏ rỗng (`[]` hoặc `{}`) rồi **đăng ký ngay vào `seen.set(value, clone)` TRƯỚC khi đi sâu vào các thuộc tính con**. Nếu đăng ký sau vòng lặp, lúc con trỏ ngược về cha thì cha vẫn chưa có mặt trong `seen` -> **Stack Overflow!**',
        dryRunTrace: '`a = { x: 1 }; a.self = a`: tạo `clone = {}` -> lưu `seen.set(a, clone)` -> gán `clone.x = 1` -> `clone.self = deepClone(a)` trả ngay `clone`!',
        whatIsUsed: '`const clone = Array.isArray(value) ? [] : {}; seen.set(value, clone);`.',
        methodApplied: 'Pre-Order Allocation & Registration.',
        whyHere: 'Áp dụng nhất quán cho cả `Map`, `Set`, `Array` và `Object`.',
        pitfall: 'Đặt `seen.set` ở dòng cuối trước `return clone` là vô tác dụng hoàn toàn với vòng tham chiếu!',
        localComplexity: 'O(V + E) tổng thể',
      },
    ],
    realWorldMappings: [
      { system: 'HTML Structured Clone / State Management (Immer/Redux)', whereUsed: 'Cross-Worker Serialization & Snapshots', detail: 'Truyền đồ thị object giữa Main Thread và Web Worker an toàn.' },
    ],
    followUps: [
      { question: 'Nếu object có `Symbol` keys hoặc cần giữ nguyên prototype của Class tùy chỉnh?', direction: 'Dùng `Reflect.ownKeys(value)` thay cho `Object.keys(value)` và `Object.create(Object.getPrototypeOf(value))` để giữ prototype!' },
    ],
    testCases: [
      { id: 'dc-t1', name: 'Vòng tham chiếu trực tiếp & chéo nhau', inputLabel: 'a.self = a; a.b = b; b.a = a', expectedLabel: 'clone giữ đúng cấu trúc vòng và tách biệt tham chiếu', verifyScript: `const a={x:1}; const b={y:2, a}; a.b=b; a.self=a; const c=deepClone(a); c.x=99; const ok = c!==a && c.self===c && c.b!==b && c.b.a===c && a.x===1; return { pass: ok, actual: String(ok), expected: 'true' };` },
      { id: 'dc-t2', name: 'Hỗ trợ Date, Map, Set, Nested Array & null', inputLabel: '{ d: Date, m: Map, s: Set, arr: [1, null] }', expectedLabel: 'sao chép sâu độc lập hoàn toàn', verifyScript: `const orig={d:new Date(1700000000000), m:new Map([['k',{v:1}]]), s:new Set([1,2]), arr:[1,null]}; const c=deepClone(orig); c.m.get('k').v=999; c.arr.push(3); const ok = c.d instanceof Date && c.d!==orig.d && c.d.getTime()===orig.d.getTime() && orig.m.get('k').v===1 && orig.arr.length===2 && c.s.has(2); return { pass: ok, actual: String(ok), expected: 'true' };` },
    ],
  },
  {
    id: 'transactional-kv-store',
    number: 39,
    track: 'lld',
    topic: 'Database Internals',
    title: 'Transactional KV Store (Nested BEGIN / ROLLBACK)',
    subtitle: 'Thiết kế Database trong RAM hỗ trợ giao dịch lồng nhau bằng Transaction Overlay Stack & Tombstone',
    difficulty: 'Hard',
    companies: ['Stripe', 'Databricks', 'Snowflake', 'Coinbase'],
    primaryPattern: 'Overlay Diff Stack + Tombstone Sentinel (`DELETED`)',
    techniques: ['Copy-on-Write Delta Layers', 'Symbol Tombstone for Deletion', 'Top-Down Layer Lookup', 'Nested Commit Merge'],
    timeComplexity: 'O(D) get, O(1) set/rollback, O(K) commit',
    spaceComplexity: 'O(Modified Keys)',
    estimatedMinutes: 30,
    interviewFrequency: 'Rất cao',
    description:
      'Bài phỏng vấn kiến trúc Database kinh điển tại Stripe & Coinbase! Hãy cài đặt `TransactionalKV` hỗ trợ:\n- `set(key, val)`, `get(key)` (trả `null` nếu không có), `delete(key)`\n- `begin()`: Mở một transaction mới (hỗ trợ **lồng nhiều tầng**: `begin` trong `begin`!).\n- `rollback()`: Hủy bỏ toàn bộ thay đổi của transaction trong cùng (ném lỗi nếu không có transaction đang mở).\n- `commit()`: Hợp nhất thay đổi của transaction trong cùng xuống lớp cha (hoặc xuống store gốc nếu là tầng cuối).\n\n**Bẫy cực lớn**: Nếu key `"x"` tồn tại ở tầng gốc (`x = 10`), vào `begin()` rồi gọi `delete("x")`, sau đó gọi `get("x")` PHẢI trả về `null` (KHÔNG được rơi xuống đọc `10` ở tầng gốc!), và nếu `rollback()` thì `"x"` PHẢI sống lại là `10`!',
    realContext:
      'Cơ chế **Overlay Diff Stack + Tombstone Marker** là nền tảng của **LSM-Tree Deletes**, **Database Savepoints**, **Git Stash/Index**, và **Docker OverlayFS** (whiteout files)!',
    constraints: ['Không được clone toàn bộ database mỗi lần `begin()` (sẽ là O(N) nếu DB có 10 triệu key!)', 'Xử lý chuẩn xóa key tồn tại ở tầng cha bằng Tombstone'],
    examples: [
      { input: 'set("a",1); begin(); delete("a"); get("a") -> null; rollback(); get("a") -> 1', output: '[null, 1]', explanation: 'Tombstone che giá trị ở tầng cha trong transaction và biến mất sạch khi rollback.' },
    ],
    signals: [
      { trigger: '"transaction lồng nhau BEGIN / COMMIT / ROLLBACK" + "không clone toàn bộ DB"', meaning: 'Chỉ ghi lại **những thay đổi (diff/delta)** vào 1 lớp `Map` trên đỉnh Stack! Đọc từ đỉnh xuống đáy; Rollback chỉ là `stack.pop()` trong **O(1)**!', leadsTo: 'Stack of Delta Maps + `const TOMBSTONE = Symbol("DELETED")`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Snapshot toàn bộ DB vào Stack khi `begin()`', approach: 'Copy toàn bộ `new Map(db)` mỗi lần `begin()`.', timeComplexity: 'O(N) mỗi begin', spaceComplexity: 'O(D × N)', bottleneckOrWin: 'Sập RAM ngay khi DB có 1 triệu key và mở 5 transaction lồng nhau!' },
      { stage: 'Bước 2 — Delta Overlay Stack + Tombstone Symbol (Optimal)', approach: 'Lưu tầng gốc `base` và mảng `txStack` chứa các delta Map. Khi `delete(k)` trong transaction, ghi `TOMBSTONE` vào lớp trên cùng để chặn lookup không rơi xuống tầng cha!', timeComplexity: 'O(1) begin & rollback!', spaceComplexity: 'O(chỉ số key bị sửa)', bottleneckOrWin: 'Chuẩn kiến trúc Database Engine thực thụ — giải quyết trọn vẹn bài toán Delete Shadowing!', isOptimal: true },
    ],
    starterCode: `class TransactionalKV {\n  constructor() {\n    // Dùng base Map + txStack + Symbol TOMBSTONE cho lệnh delete!\n  }\n  set(key, value) {}\n  get(key) {}\n  delete(key) {}\n  begin() {}\n  rollback() {}\n  commit() {}\n}`,
    referenceSolution: `const TOMBSTONE = Symbol('DELETED');

class TransactionalKV {
  constructor() {
    this.base = new Map();
    this.txStack = [];
  }

  set(key, value) {
    this._currentLayer().set(key, value);
  }

  get(key) {
    for (let i = this.txStack.length - 1; i >= 0; i--) {
      if (this.txStack[i].has(key)) {
        const val = this.txStack[i].get(key);
        return val === TOMBSTONE ? null : val;
      }
    }
    return this.base.has(key) ? this.base.get(key) : null;
  }

  delete(key) {
    if (this.txStack.length > 0) {
      this.txStack[this.txStack.length - 1].set(key, TOMBSTONE);
    } else {
      this.base.delete(key);
    }
  }

  begin() {
    this.txStack.push(new Map());
  }

  rollback() {
    if (this.txStack.length === 0) throw new Error('NO_ACTIVE_TRANSACTION');
    this.txStack.pop();
  }

  commit() {
    if (this.txStack.length === 0) throw new Error('NO_ACTIVE_TRANSACTION');
    const top = this.txStack.pop();
    const target = this._currentLayer();

    for (const [k, v] of top.entries()) {
      if (v === TOMBSTONE) {
        if (this.txStack.length === 0) {
          target.delete(k);
        } else {
          target.set(k, TOMBSTONE);
        }
      } else {
        target.set(k, v);
      }
    }
  }

  _currentLayer() {
    return this.txStack.length > 0
      ? this.txStack[this.txStack.length - 1]
      : this.base;
  }
}`,
    xrayAnnotations: [
      {
        id: 'tkv-1',
        startLine: 1,
        endLine: 7,
        title: '`Symbol("DELETED")` — Vũ khí Tombstone Không Thể Đụng Độ Giá trị User',
        badge: 'Tombstone Pattern',
        color: 'rose',
        mustUnderstand: 'Tại sao dùng `Symbol("DELETED")` thay vì `null` hoặc `"__DELETED__"`? Vì người dùng hoàn toàn có thể hợp lệ lưu `set("x", null)` hoặc `set("x", "__DELETED__")`! Một `Symbol` riêng tư là duy nhất tuyệt đối — không bao giờ đụng độ với dữ liệu người dùng!',
        dryRunTrace: '`base = { a: 1 }`. Vào `begin()` gọi `delete("a")` -> `txStack[0] = { a: TOMBSTONE }`.',
        whatIsUsed: '`const TOMBSTONE = Symbol("DELETED")` + `this.base` + `this.txStack`.',
        methodApplied: 'LSM-Tree / OverlayFS Tombstone Whiteout.',
        whyHere: 'Giải quyết triệt để vấn đề "làm sao xóa 1 key ở tầng trên mà vẫn phục hồi được nếu rollback".',
        pitfall: 'Gọi `txTop.delete(key)` khi `delete(key)` trong transaction là SAI HOÀN TOÀN vì `get(key)` sẽ xuyên xuống đọc lại giá trị cũ trong `base`!',
        localComplexity: 'O(1)',
      },
      {
        id: 'tkv-2',
        startLine: 13,
        endLine: 21,
        title: 'Đọc Xuyên Tầng từ Đỉnh Stack xuống `base` (Layer Resolution)',
        badge: 'Top-Down Lookup',
        color: 'cyan',
        mustUnderstand: 'Khi gọi `get(key)`, ta quét từ transaction mới nhất (đỉnh stack) xuống đáy. Ngay lớp đầu tiên có `.has(key)`: nếu là `TOMBSTONE` -> dừng ngay trả `null` (không rơi xuống nữa!); nếu là giá trị thật -> trả ngay!',
        dryRunTrace: 'TX2 có `{ a: TOMBSTONE }`, TX1 có `{ a: 5 }`, `base` có `{ a: 1 }` -> `get("a")` gặp TX2 dừng ngay trả `null`!',
        whatIsUsed: 'Vòng lặp ngược `i = txStack.length - 1` về `0` kiểm tra `.has(key)`.',
        methodApplied: 'Layered Shadowing Read.',
        whyHere: 'Không tốn bất kỳ thao tác copy dữ liệu nào khi `begin()` hoặc `rollback()`!',
        pitfall: 'Kiểm tra `if (layer.get(key))` sẽ sai khi user lưu giá trị falsy `0`, `false`, hoặc `""` — bắt buộc dùng `.has(key)`!',
        localComplexity: 'O(độ sâu transaction D)',
      },
      {
        id: 'tkv-3',
        startLine: 40,
        endLine: 56,
        title: 'Hợp nhất `commit()` Tầng Lồng nhau vs Tầng Cuối (`base`)',
        badge: 'Nested Commit Merge',
        color: 'amber',
        mustUnderstand: 'Hãy chú ý nhánh xử lý `TOMBSTONE` khi `commit()`:\n- Nếu vẫn còn transaction cha bên dưới (`this.txStack.length > 0`), ta PHẢI **truyền tiếp `TOMBSTONE`** xuống transaction cha (để tiếp tục che giá trị ở `base` cho đến khi cha commit hoặc rollback!).\n- Chỉ khi `commit()` thẳng xuống `base` (`this.txStack.length === 0`), ta mới gọi `target.delete(k)` xóa hẳn khỏi `base` để tránh tích tụ rác Tombstone!',
        dryRunTrace: 'TX2 xóa `a` -> commit vào TX1 -> TX1 giữ `a: TOMBSTONE` -> TX1 rollback -> `base.a` vẫn sống nguyên!',
        whatIsUsed: 'Phân nhánh `this.txStack.length === 0 ? target.delete(k) : target.set(k, TOMBSTONE)`.',
        methodApplied: 'Hierarchical Tombstone Propagation & Compaction.',
        whyHere: 'Chi tiết phân loại kỹ sư Senior vs Mid ngay lập tức trong vòng phỏng vấn Stripe!',
        pitfall: 'Xóa `target.delete(k)` khi commit vào transaction cha sẽ khiến key từ `base` đột ngột "đội mồ sống dậy"!',
        localComplexity: 'O(số key sửa đổi trong TX)',
      },
    ],
    realWorldMappings: [
      { system: 'Docker OverlayFS / RocksDB LSM-Tree / PostgreSQL Savepoints', whereUsed: 'Whiteout / Tombstone Layering', detail: 'Xóa file/key ở lớp trên mà không sửa lớp immutable bên dưới bằng bản ghi Tombstone.' },
    ],
    followUps: [
      { question: 'Làm sao hỗ trợ thêm lệnh `count(value)` (đếm số key đang có giá trị `value`) trong O(1)?', direction: 'Duy trì thêm một `valueCount` Overlay Map song song theo dõi delta cộng/trừ số lượng của mỗi `value` ở mỗi lớp transaction!' },
    ],
    testCases: [
      { id: 'tkv-t1', name: 'Delete trong TX + Rollback khôi phục', inputLabel: 'set(a,1), begin, delete(a), get(a), rollback, get(a)', expectedLabel: '[null, 1]', verifyScript: `const db=new TransactionalKV(); db.set('a',1); db.begin(); db.delete('a'); const r1=db.get('a'); db.rollback(); const r2=db.get('a'); return { pass: r1===null && r2===1, actual: JSON.stringify([r1,r2]), expected: '[null,1]' };` },
      { id: 'tkv-t2', name: 'Nested TX: TX2 delete -> commit vào TX1 -> TX1 rollback', inputLabel: 'nested tombstone propagation test', expectedLabel: '[null, 10]', verifyScript: `const db=new TransactionalKV(); db.set('x',10); db.begin(); db.begin(); db.delete('x'); db.commit(); const r1=db.get('x'); db.rollback(); const r2=db.get('x'); return { pass: r1===null && r2===10, actual: JSON.stringify([r1,r2]), expected: '[null,10]' };` },
      { id: 'tkv-t3', name: 'Commit thẳng xuống base & giá trị falsy (0)', inputLabel: 'set(n,0), begin, set(k,2), commit', expectedLabel: '[0, 2]', hidden: true, verifyScript: `const db=new TransactionalKV(); db.set('n',0); db.begin(); db.set('k',2); db.commit(); return { pass: db.get('n')===0 && db.get('k')===2, actual: JSON.stringify([db.get('n'),db.get('k')]), expected: '[0,2]' };` },
    ],
  },
  {
    id: 'retry-exponential-backoff',
    number: 40,
    track: 'lld',
    topic: 'API Resilience',
    title: 'Retry with Exponential Backoff & Full Jitter',
    subtitle: 'Thiết kế lớp Retry chống Thundering Herd bằng Capped Backoff, Jitter & Selective Retry',
    difficulty: 'Medium',
    companies: ['AWS', 'Google', 'Stripe', 'Shopee'],
    primaryPattern: 'Resilience Middleware + Capped Exponential Backoff + Full Jitter',
    techniques: ['2^attempt Exponential Cap', 'Full Jitter Anti-Thundering-Herd', 'Selective `shouldRetry(err)`', 'Injectable `sleepFn` & `rngFn`'],
    timeComplexity: 'O(maxRetries)',
    spaceComplexity: 'O(1)',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Viết hàm `retryWithBackoff(fn, options)` gọi lại tác vụ bất đồng bộ khi gặp lỗi tạm thời (503, network timeout):\n- `maxRetries`: Số lần thử lại tối đa (tổng chạy tối đa `1 + maxRetries` lần).\n- `baseDelayMs` & `maxDelayMs`: Thời gian chờ tăng theo hàm mũ `min(maxDelayMs, baseDelayMs * 2^attempt)`.\n- Áp dụng **Full Jitter**: `delay = rngFn() * cappedDelay` (với `rngFn` mặc định `Math.random`).\n- `shouldRetry(err)`: Chỉ thử lại với lỗi tạm thời (ví dụ KHÔNG retry lỗi `400 Bad Request` hay `401 Unauthorized`!).',
    realContext:
      'AWS Architecture Blog nổi tiếng chứng minh: nếu 10,000 client đồng loạt retry với backoff cố định (không jitter), tất cả sẽ đâm sầm vào server đúng cùng giây thứ 1, 2, 4 -> gây **Retry Storm (Thundering Herd)** làm server không bao giờ gượng dậy được!',
    constraints: ['Inject được `sleepFn` và `rngFn` để test xác định trong 1ms', 'Ném lại đúng lỗi cuối cùng nếu hết lượt retry'],
    examples: [
      { input: 'fail 2 lần, lần 3 thành công với baseDelay=100, rng=0.5', output: 'ngủ [50ms, 100ms] rồi trả kết quả lần 3', explanation: 'attempt 0: 0.5*100=50ms; attempt 1: 0.5*200=100ms.' },
    ],
    signals: [
      { trigger: 'Gọi API/DB qua mạng không ổn định cần tự phục hồi nhưng không đánh sập server đích', meaning: 'Cần 4 trụ cột: (1) Trần retry, (2) Capped Exponential Backoff, (3) Random Jitter giãn tải, (4) Phân loại lỗi nào nên retry!', leadsTo: 'Retry Loop + `rngFn() * Math.min(maxDelayMs, baseDelayMs * 2 ** attempt)`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Retry ngay lập tức hoặc cố định 1 giây', approach: 'Lỗi là gọi lại ngay.', timeComplexity: 'Gây DDoS nội bộ!', spaceComplexity: 'O(1)', bottleneckOrWin: 'Biến một trục trặc nhỏ 2 giây thành sập toàn bộ hệ thống.' },
      { stage: 'Bước 2 — Capped Exponential Backoff + Full Jitter + Selective Predicate (Optimal)', approach: 'Kiểm tra `shouldRetry(err)` trước khi ngủ; tính trần mũ rồi nhân hệ số ngẫu nhiên `[0, 1]` để rải đều thời điểm retry của hàng vạn client.', timeComplexity: 'O(maxRetries)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Chuẩn AWS/Google SRE Production!', isOptimal: true },
    ],
    starterCode: `async function retryWithBackoff(fn, options = {}) {\n  // options: { maxRetries = 3, baseDelayMs = 100, maxDelayMs = 5000, shouldRetry, sleepFn, rngFn }\n  \n}`,
    referenceSolution: `async function retryWithBackoff(fn, {
  maxRetries = 3,
  baseDelayMs = 100,
  maxDelayMs = 5000,
  shouldRetry = () => true,
  sleepFn = (ms) => new Promise((r) => setTimeout(r, ms)),
  rngFn = Math.random,
} = {}) {
  let attempt = 0;

  while (true) {
    try {
      return await fn(attempt);
    } catch (err) {
      if (attempt >= maxRetries || !shouldRetry(err)) {
        throw err;
      }

      const expDelay = baseDelayMs * (2 ** attempt);
      const cappedDelay = Math.min(maxDelayMs, expDelay);
      const jitteredDelay = Math.floor(rngFn() * cappedDelay);

      await sleepFn(jitteredDelay);
      attempt++;
    }
  }
}`,
    xrayAnnotations: [
      {
        id: 'reb-1',
        startLine: 1,
        endLine: 8,
        title: 'Thiết kế API Dễ Kiểm thử: Inject `sleepFn`, `rngFn`, và `shouldRetry`',
        badge: 'Clean DI Design',
        color: 'cyan',
        mustUnderstand: 'Một hàm có `Math.random()` và `setTimeout()` cứng bên trong là cơn ác mộng khi viết Unit Test. Cho phép inject `sleepFn` và `rngFn` (có giá trị mặc định chuẩn) giúp kiểm chứng toán học chính xác từng millisecond delay mà không mất 1ms ngủ thật nào!',
        dryRunTrace: 'Truyền `sleepFn: (ms) => delays.push(ms)` và `rngFn: () => 0.5` để ghi lại toàn bộ lịch ngủ.',
        whatIsUsed: 'Destructured options object với default implementations.',
        methodApplied: 'Dependency Injection for Non-Deterministic Effects (Time & Randomness).',
        whyHere: 'Điểm cộng cực lớn ở các vòng Code Design tại Stripe / AWS / Google.',
        pitfall: 'Quên đặt `= {}` ở cuối tham số options sẽ ném lỗi khi caller chỉ gọi `retryWithBackoff(fn)`.',
        localComplexity: 'O(1)',
      },
      {
        id: 'reb-2',
        startLine: 15,
        endLine: 24,
        title: 'Lọc Lỗi Không Nên Retry + Công thức Full Jitter (`rng * min(cap, base * 2^attempt)`)',
        badge: 'Full Jitter Formula',
        color: 'amber',
        mustUnderstand: 'Hiểu 3 lớp bảo vệ:\n1. **`!shouldRetry(err)`**: Lỗi 4xx (sai mật khẩu, dữ liệu đầu vào sai) retry 100 lần vẫn sai -> dừng ngay!\n2. **`Math.min(maxDelayMs, ...)`**: Chặn trần để `2^20` không biến thành 29 giờ chờ.\n3. **`rngFn() * cappedDelay` (Full Jitter)**: Rải đều thời gian thức dậy của 10,000 client trong khoảng `[0, cappedDelay]` -> triệt tiêu Thundering Herd!',
        dryRunTrace: '`base=100, cap=250, rng=0.5`: attempt 0 -> `0.5*100=50`; attempt 1 -> `0.5*200=100`; attempt 2 -> `0.5*min(250,400)=125`.',
        whatIsUsed: '`2 ** attempt`, `Math.min(maxDelayMs, expDelay)`, và `rngFn()`.',
        methodApplied: 'AWS Full Jitter Backoff Algorithm.',
        whyHere: 'Giảm hơn 50% tổng số request xung đột trên server đang quá tải so với Exponential Backoff thuần.',
        pitfall: 'Nhầm điều kiện `attempt > maxRetries` sẽ chạy thừa thêm 1 lần retry so với `maxRetries`!',
        localComplexity: 'O(maxRetries)',
      },
    ],
    realWorldMappings: [
      { system: 'AWS SDK / gRPC Client / Stripe SDK', whereUsed: 'Automatic Transient Error Recovery', detail: 'Mặc định tích hợp Full Jitter Backoff + Idempotency-Key header cho mọi lệnh gọi thanh toán/cloud.' },
    ],
    followUps: [
      { question: 'Nếu API là `POST /charge-credit-card` và bị timeout, tự động retry có nguy hiểm không?', direction: 'CỰC NGUY HIỂM nếu không có **Idempotency-Key**! Phải chỉ retry các lệnh idempotent (GET/PUT) hoặc bắt buộc đính kèm `Idempotency-Key` để server chống trừ tiền 2 lần!' },
    ],
    testCases: [
      { id: 'reb-t1', name: 'Backoff đúng lịch + Capped + Full Jitter', inputLabel: 'fail 3 lần, lần 4 thành công', expectedLabel: 'delays=[50,100,125], result="ok"', verifyScript: `const delays=[]; let calls=0; const res = await retryWithBackoff(async()=>{ calls++; if(calls<4) throw new Error('503'); return 'ok'; }, { maxRetries:3, baseDelayMs:100, maxDelayMs:250, rngFn:()=>0.5, sleepFn:async(ms)=>delays.push(ms) }); return { pass: res==='ok' && JSON.stringify(delays)==='[50,100,125]', actual: JSON.stringify({res,delays}), expected: '{"res":"ok","delays":[50,100,125]}' };` },
      { id: 'reb-t2', name: 'Không retry lỗi 400 nhờ shouldRetry', inputLabel: '400 Bad Request', expectedLabel: 'chỉ gọi 1 lần rồi throw ngay', verifyScript: `let calls=0, errMsg=''; try { await retryWithBackoff(async()=>{ calls++; const e=new Error('400'); e.retryable=false; throw e; }, { maxRetries:5, shouldRetry:(e)=>e.retryable!==false, sleepFn:async()=>{} }); } catch(e){ errMsg=e.message; } return { pass: calls===1 && errMsg==='400', actual: JSON.stringify({calls,errMsg}), expected: '{"calls":1,"errMsg":"400"}' };` },
    ],
  },
  {
    id: 'time-based-kv-store',
    number: 41,
    track: 'lld',
    topic: 'Database Internals',
    title: 'Time-Based Key-Value Store (MVCC Snapshot)',
    subtitle: 'Lưu lịch sử phiên bản theo thời gian & truy vấn `get(key, timestamp)` trong O(log T)',
    difficulty: 'Medium',
    companies: ['Google', 'Databricks', 'Lyft', 'Amazon'],
    primaryPattern: 'Append-Only Version Log + Upper-Bound Binary Search (`<= timestamp`)',
    techniques: ['Map<key, Version[]>', 'Monotonic Timestamp Append O(1)', 'Rightmost Binary Search O(log T)'],
    timeComplexity: 'set O(1), get O(log T)',
    spaceComplexity: 'O(Total Writes)',
    estimatedMinutes: 20,
    interviewFrequency: 'Cao',
    description:
      'Hãy cài đặt `TimeMap` (mô hình lõi của **MVCC — Multi-Version Concurrency Control** trong PostgreSQL/CockroachDB):\n- `set(key, value, timestamp)`: Lưu giá trị tại mốc `timestamp` (các lần gọi `set` cho cùng 1 key có `timestamp` tăng dần nghiêm ngặt).\n- `get(key, timestamp)`: Trả về `value` được ghi ở mốc thời gian **lớn nhất nhưng `<= timestamp`**, trả `""` nếu chưa có phiên bản nào trước mốc đó.',
    realContext:
      'MVCC (Time-Travel Queries) cho phép Database phục vụ câu truy vấn đọc snapshot nhất quán tại thời điểm T mà **không bị block bởi các giao dịch ghi mới** đang diễn ra song song!',
    constraints: ['timestamp tăng dần nghiêm ngặt ở mỗi lần `set`', 'get() bắt buộc O(log T) bằng Binary Search'],
    examples: [
      { input: 'set("foo","bar",1); get("foo",1)->"bar"; get("foo",3)->"bar"; set("foo","bar2",4); get("foo",4)->"bar2"; get("foo",3)->"bar"', output: '["bar","bar","bar2","bar"]', explanation: 'Tại t=3, mốc lớn nhất <= 3 vẫn là t=1 ("bar").' },
    ],
    signals: [
      { trigger: '"timestamp tăng dần nghiêm ngặt" + "tìm bản ghi lớn nhất <= queryTime"', meaning: 'Danh sách phiên bản của mỗi key ĐÃ TỰ ĐỘNG SẮP XẾP TĂNG DẦN -> `set` là O(1) append, `get` là Upper-Bound Binary Search O(log T)!', leadsTo: '`Map<key, Array<[ts, val]>>` + Binary Search tìm phần tử phải nhất `<= timestamp`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Quét ngược tuyến tính từ cuối mảng', approach: 'Duyệt từ phiên bản mới nhất về cũ nhất.', timeComplexity: 'O(T) mỗi lần get', spaceComplexity: 'O(Total)', bottleneckOrWin: 'Chậm khi một key có hàng trăm nghìn phiên bản lịch sử.' },
      { stage: 'Bước 2 — Append-Only Log + Upper-Bound Binary Search (Optimal)', approach: 'Tận dụng tính chất timestamp tăng dần để push O(1) và Binary Search O(log T).', timeComplexity: 'set O(1), get O(log T)', spaceComplexity: 'O(Total)', bottleneckOrWin: 'Nhanh gấp hàng nghìn lần trên lịch sử dài!', isOptimal: true },
    ],
    starterCode: `class TimeMap {\n  constructor() {\n    // Map<key, Array<[timestamp, value]>>\n  }\n  set(key, value, timestamp) {}\n  get(key, timestamp) {}\n}`,
    referenceSolution: `class TimeMap {
  constructor() {
    this.store = new Map();
  }

  set(key, value, timestamp) {
    if (!this.store.has(key)) {
      this.store.set(key, []);
    }
    this.store.get(key).push([timestamp, value]);
  }

  get(key, timestamp) {
    const history = this.store.get(key);
    if (!history || history.length === 0 || timestamp < history[0][0]) {
      return '';
    }

    let left = 0;
    let right = history.length - 1;
    let bestIdx = -1;

    while (left <= right) {
      const mid = left + ((right - left) >> 1);
      if (history[mid][0] <= timestamp) {
        bestIdx = mid;
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    return bestIdx === -1 ? '' : history[bestIdx][1];
  }
}`,
    xrayAnnotations: [
      {
        id: 'tm-1',
        startLine: 6,
        endLine: 11,
        title: 'Append-Only Version Log (`O(1)` Ghi Không Cần Sắp xếp)',
        badge: 'Append-Only Log',
        color: 'cyan',
        mustUnderstand: 'Vì đề đảm bảo `timestamp` của `set` luôn tăng dần, việc `.push([timestamp, value])` tự động giữ mảng luôn được sắp xếp -> không tốn O(log T) hay O(T) chèn giữa mảng!',
        dryRunTrace: '`history = [[1, "bar"], [4, "bar2"], [10, "bar3"]]`.',
        whatIsUsed: '`Map<key, Array<[timestamp, value]>>`.',
        methodApplied: 'Immutable Append-Only MVCC Log.',
        whyHere: 'Tối ưu hoàn hảo cho lưu trữ chuỗi thời gian và lịch sử phiên bản.',
        pitfall: 'Nếu phỏng vấn hỏi Follow-up "timestamp đến không theo thứ tự (out-of-order)" thì đổi mảng sang Balanced BST (TreeMap) hoặc SkipList!',
        localComplexity: 'O(1)',
      },
      {
        id: 'tm-2',
        startLine: 19,
        endLine: 33,
        title: 'Binary Search Tìm Mốc Phải nhất `<= timestamp` (Candidate Recording)',
        badge: 'Rightmost <= Target',
        color: 'emerald',
        mustUnderstand: 'Mỗi khi thấy `history[mid][0] <= timestamp`, `mid` là một ứng viên hợp lệ -> ta **lưu `bestIdx = mid`** rồi vẫn cố tìm xem bên phải (`left = mid + 1`) còn mốc nào lớn hơn nhưng vẫn `<= timestamp` không! Kỹ thuật `bestIdx` giúp loại bỏ 100% lỗi off-by-one!',
        dryRunTrace: '`[[1,"a"],[4,"b"],[10,"c"]]`, query `t=6`: mid=1 (`4<=6` -> `bestIdx=1, left=2`) -> mid=2 (`10>6` -> `right=1`) -> dừng -> trả `history[1][1] = "b"`!',
        whatIsUsed: 'Biến `bestIdx` kết hợp vòng đóng `while (left <= right)`.',
        methodApplied: 'Floor Binary Search (Largest Element <= Target).',
        whyHere: 'Dễ đọc, không bao giờ dính vòng lặp vô hạn như biến thể `left = mid`!',
        pitfall: 'Chỉ tìm khớp chính xác `=== timestamp` sẽ sai hoàn toàn khi query nằm giữa 2 mốc ghi!',
        localComplexity: 'O(log T)',
      },
    ],
    realWorldMappings: [
      { system: 'PostgreSQL MVCC / CockroachDB / Datomic', whereUsed: 'Point-in-Time Snapshot Reads', detail: 'Đọc dữ liệu nhất quán tại `AS OF SYSTEM TIME` mà không khóa ghi.' },
    ],
    followUps: [
      { question: 'Nếu một key có hàng triệu phiên bản cũ không còn ai đọc, làm sao dọn RAM?', direction: 'Cài đặt **MVCC Vacuum / Compaction** định kỳ cắt bỏ các phiên bản cũ hơn ngưỡng `oldestActiveTransactionTimestamp` (chỉ giữ lại 1 phiên bản mới nhất trước ngưỡng đó).' },
    ],
    testCases: [
      { id: 'tm-t1', name: 'Truy vấn khớp và giữa các mốc thời gian', inputLabel: 'set(foo,bar,1), set(foo,bar2,4)', expectedLabel: '["","bar","bar","bar2","bar"]', verifyScript: `const tm=new TimeMap(); tm.set('foo','bar',1); tm.set('foo','bar2',4); const a=[tm.get('foo',0), tm.get('foo',1), tm.get('foo',3), tm.get('foo',4), tm.get('foo',2)]; return { pass: JSON.stringify(a)==='["","bar","bar","bar2","bar"]', actual: JSON.stringify(a), expected: '["","bar","bar","bar2","bar"]' };` },
      { id: 'tm-t2', name: 'Key không tồn tại & mốc rất lớn', inputLabel: 'missing key & t=9999', expectedLabel: '["", "bar2"]', hidden: true, verifyScript: `const tm=new TimeMap(); tm.set('foo','bar2',4); const a=[tm.get('none',5), tm.get('foo',9999)]; return { pass: JSON.stringify(a)==='["","bar2"]', actual: JSON.stringify(a), expected: '["","bar2"]' };` },
    ],
  },
  {
    id: 'consistent-hash-ring',
    number: 42,
    track: 'lld',
    topic: 'Distributed Systems LLD',
    title: 'Consistent Hash Ring (with Virtual Nodes)',
    subtitle: 'Tự code Vòng băm Nhất quán + Virtual Nodes (lõi của DynamoDB, Cassandra, Redis Cluster)',
    difficulty: 'Hard',
    companies: ['Amazon', 'Discord', 'Cloudflare', 'Uber'],
    primaryPattern: 'Consistent Hashing Ring + Virtual Nodes + Clockwise Binary Search',
    techniques: ['32-bit FNV-1a Deterministic Hash', 'Virtual Nodes (`node#0..v-1`)', 'Sorted Ring Array', 'Binary Search + Wrap-Around `% len`'],
    timeComplexity: 'getNode O(log(N·V)), add/remove O(V log(N·V))',
    spaceComplexity: 'O(N · V)',
    estimatedMinutes: 35,
    interviewFrequency: 'Rất cao',
    description:
      'Tại sao `hash(key) % numServers` là thảm họa khi thêm/bớt máy chủ? Khi cụm 10 server rớt 1 server xuống còn 9, gần **90% toàn bộ cache key bị đổi chỗ**, gây Cache Stampede đánh sập DB!\n\nHãy tự viết class `ConsistentHashRing(virtualNodes = 50)`:\n- `addNode(nodeId)`: Gắn `virtualNodes` điểm ảo của server lên vòng băm 32-bit để phân tải đồng đều.\n- `removeNode(nodeId)`: Gỡ server khỏi vòng (chỉ ~`1/N` lượng key bị chuyển sang server kế tiếp!).\n- `getNode(key)`: Băm `key` và dùng **Binary Search** tìm node đầu tiên theo chiều kim đồng hồ `>= hash(key)` (xoay vòng về index `0` nếu vượt quá điểm lớn nhất!).',
    realContext:
      'Consistent Hashing là một trong những thuật toán Distributed Systems quan trọng nhất lịch sử: được dùng trong **Amazon DynamoDB, Apache Cassandra, Discord Guild Routing, Nginx Upstream Hash, và Akamai CDN**!',
    constraints: ['Phân bổ key đều nhờ Virtual Nodes', 'Khi thêm/xóa 1 server trong 4 server, đa số key (>60%) phải GIỮ NGUYÊN server cũ!', 'getNode() chạy O(log(N·V))'],
    examples: [
      { input: 'addNode("S1"), addNode("S2"), addNode("S3") -> getNode("user:42") -> removeNode("S2")', output: 'Chỉ các key nằm trên S2 bị chuyển, key của S1 & S3 giữ nguyên!', explanation: 'Đây là sức mạnh cốt lõi của Consistent Hashing.' },
    ],
    signals: [
      { trigger: 'Phân tán key lên cụm máy chủ động (thêm/xóa node liên tục) mà **giảm thiểu tối đa tỷ lệ di chuyển dữ liệu**', meaning: 'Ánh xạ cả Server lẫn Key lên cùng 1 vòng tròn `[0 .. 2^32 - 1]`.', leadsTo: 'Sorted Hash Ring + Virtual Nodes (chống lệch tải) + Clockwise Binary Search' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — `hash(key) % N` (Modulo Hashing)', approach: 'Chia lấy dư theo số server hiện tại.', timeComplexity: 'O(1)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Khi N thay đổi, ~`((N-1)/N)` ≈ 90%+ key bị xáo trộn sạch!' },
      { stage: 'Bước 2 — Vòng băm 1 điểm mỗi server', approach: 'Mỗi server đặt 1 điểm trên vòng.', timeComplexity: 'O(log N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Dễ bị **Hotspot / Data Skew** (1 server vô tình ôm 60% vòng tròn).' },
      { stage: 'Bước 3 — Consistent Hash Ring + Virtual Nodes (Optimal)', approach: 'Mỗi server đặt `V = 50..150` điểm ảo (`"S1#0"`, `"S1#1"`...) rải đều trên vòng + Binary Search chiều kim đồng hồ.', timeComplexity: 'O(log(N·V))', spaceComplexity: 'O(N·V)', bottleneckOrWin: 'Cân bằng tải cực đều (<5% lệch) và khi thêm/bớt 1 node chỉ di chuyển đúng `~1/N` key!', isOptimal: true },
    ],
    starterCode: `class ConsistentHashRing {\n  constructor(virtualNodes = 50) {\n    // Lưu danh sách điểm sorted trên vòng + Map<hash, nodeId>\n  }\n  addNode(nodeId) {}\n  removeNode(nodeId) {}\n  getNode(key) {}\n}`,
    referenceSolution: `class ConsistentHashRing {
  constructor(virtualNodes = 50) {
    this.virtualNodes = virtualNodes;
    this.ring = [];
    this.pointToNode = new Map();
    this.nodes = new Set();
  }

  _hash(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  addNode(nodeId) {
    if (this.nodes.has(nodeId)) return;
    this.nodes.add(nodeId);

    for (let v = 0; v < this.virtualNodes; v++) {
      const point = this._hash(nodeId + '#' + v);
      if (!this.pointToNode.has(point)) {
        this.pointToNode.set(point, nodeId);
        this.ring.push(point);
      }
    }
    this.ring.sort((a, b) => a - b);
  }

  removeNode(nodeId) {
    if (!this.nodes.has(nodeId)) return;
    this.nodes.delete(nodeId);

    const removedPoints = new Set();
    for (let v = 0; v < this.virtualNodes; v++) {
      const point = this._hash(nodeId + '#' + v);
      if (this.pointToNode.get(point) === nodeId) {
        this.pointToNode.delete(point);
        removedPoints.add(point);
      }
    }
    this.ring = this.ring.filter((p) => !removedPoints.has(p));
  }

  getNode(key) {
    if (this.ring.length === 0) return null;

    const target = this._hash(String(key));
    let left = 0;
    let right = this.ring.length;

    while (left < right) {
      const mid = left + ((right - left) >> 1);
      if (this.ring[mid] < target) {
        left = mid + 1;
      } else {
        right = mid;
      }
    }

    const idx = left === this.ring.length ? 0 : left;
    return this.pointToNode.get(this.ring[idx]);
  }
}`,
    xrayAnnotations: [
      {
        id: 'chr-1',
        startLine: 9,
        endLine: 16,
        title: 'Hàm Băm 32-bit Không dấu FNV-1a (`h >>> 0`)',
        badge: 'FNV-1a Hash',
        color: 'cyan',
        mustUnderstand: 'Phép dịch bit không dấu `h >>> 0` ép kết quả về số nguyên dương 32-bit trong `[0 .. 2^32 - 1]`. Dùng `Math.imul` thực hiện phép nhân 32-bit chuẩn C giúp các chuỗi gần giống nhau (`"S1#0"`, `"S1#1"`) phân tán đều khắp vòng tròn (avalanche effect)!',
        dryRunTrace: '`hash("S1#0")` và `hash("S1#1")` rơi vào hai góc hoàn toàn khác nhau của vòng `[0..4.29B]`.',
        whatIsUsed: 'FNV-1a offset basis `0x811c9dc5`, prime `0x01000193`, `Math.imul`, và `>>> 0`.',
        methodApplied: 'Deterministic Non-Cryptographic Uniform Hashing.',
        whyHere: 'Nhanh gấp 20 lần SHA-256 nhưng phân phối rất đều cho routing!',
        pitfall: 'Dùng hàm băm đơn giản cộng mã ASCII sẽ làm mọi key dồn cục vào một góc nhỏ của vòng tròn!',
        localComplexity: 'O(length of key)',
      },
      {
        id: 'chr-2',
        startLine: 18,
        endLine: 30,
        title: 'Virtual Nodes (`nodeId + "#" + v`) — Chống Lệch Tải (Data Skew)',
        badge: 'Virtual Nodes',
        color: 'amber',
        mustUnderstand: 'Nếu chỉ có 3 server, 3 điểm ngẫu nhiên trên vòng có thể chia vòng thành 3 cung cực kỳ mất cân bằng (ví dụ 70% / 20% / 10%). Bằng cách nhân bản mỗi server thành **50–150 Virtual Nodes** xen kẽ nhau, mỗi server nhận xấp xỉ **33.3% ± 3%** lượng key — và khi 1 server chết, tải của nó được chia đều cho TẤT CẢ các server còn lại thay vì đổ 100% vào 1 server hàng xóm duy nhất!',
        dryRunTrace: '3 server × 50 vnodes = 150 điểm trên `this.ring`, luôn được giữ tăng dần.',
        whatIsUsed: 'Vòng lặp `v = 0..virtualNodes-1` tạo `nodeId + "#" + v` rồi sắp xếp `this.ring`.',
        methodApplied: 'Virtual Node Replication (Dynamo Paper 2007).',
        whyHere: 'Cũng cho phép gán trọng số (server cấu hình mạnh gấp đôi -> gán gấp đôi `virtualNodes`!).',
        pitfall: 'Quên kiểm tra va chạm điểm băm `!this.pointToNode.has(point)` có thể làm 1 điểm trên ring bị xóa nhầm khi remove node khác.',
        localComplexity: 'O(V log(N·V)) khi thêm node',
      },
      {
        id: 'chr-3',
        startLine: 47,
        endLine: 65,
        title: 'Tìm kiếm Nhị phân Chiều Kim đồng hồ & Xoay vòng (`left === ring.length ? 0 : left`)',
        badge: 'Clockwise Wrap-Around',
        color: 'emerald',
        mustUnderstand: 'Vì vòng băm là **hình tròn khép kín**: Lower-Bound Binary Search tìm điểm đầu tiên `ring[idx] >= target`. Nếu `target` lớn hơn cả điểm lớn nhất trên mảng (`left === this.ring.length`), đi tiếp theo chiều kim đồng hồ qua mốc `0` chính là phần tử đầu tiên **`this.ring[0]`**!',
        dryRunTrace: 'Vòng có `[100, 500, 900]`: `target = 600` -> `idx = 2 (900)`; `target = 950` -> `left = 3` -> xoay vòng về `idx = 0 (100)`!',
        whatIsUsed: 'Lower-bound Binary Search + `left === this.ring.length ? 0 : left`.',
        methodApplied: 'Circular Lower-Bound Lookup.',
        whyHere: 'Định tuyến mỗi request trong vài microsecond O(log(N·V))!',
        pitfall: 'Quên bước wrap-around về `0` sẽ trả `undefined` cho mọi key có hash lớn hơn điểm cuối cùng của vòng!',
        localComplexity: 'O(log(N·V))',
      },
    ],
    realWorldMappings: [
      { system: 'Amazon DynamoDB / Apache Cassandra / Discord', whereUsed: 'Partition Placement & Shard Routing', detail: 'Định tuyến bản ghi tới đúng shard và sao lưu sang `R` node vật lý kế tiếp trên vòng (tránh chọn trùng cùng 1 server vật lý từ các vnode liền kề!).' },
    ],
    followUps: [
      { question: 'Khi cần sao lưu (Replication Factor = 3) trên vòng Consistent Hashing có Virtual Nodes, cần chú ý điều gì?', direction: 'Đi tiếp theo chiều kim đồng hồ nhưng phải **bỏ qua các virtual node thuộc cùng một physical `nodeId`** cho đến khi gom đủ 3 máy chủ vật lý khác nhau!' },
    ],
    testCases: [
      { id: 'chr-t1', name: 'Định tuyến nhất quán & chỉ di chuyển ~1/N key khi thêm node mới', inputLabel: '3 nodes -> thêm node thứ 4 trên 200 keys', expectedLabel: '> 60% keys giữ nguyên server cũ', verifyScript: `const ring=new ConsistentHashRing(50); ['S1','S2','S3'].forEach(n=>ring.addNode(n)); const before=Array.from({length:200},(_,i)=>ring.getNode('key:'+i)); ring.addNode('S4'); const after=Array.from({length:200},(_,i)=>ring.getNode('key:'+i)); const stayed=before.filter((n,i)=>n===after[i]).length; return { pass: stayed >= 120 && stayed < 200, actual: stayed + '/200 keys stayed', expected: '>= 120/200 keys stayed (~75%)' };` },
      { id: 'chr-t2', name: 'Xóa node chỉ ảnh hưởng các key của node đó', inputLabel: 'removeNode("S2")', expectedLabel: '0 key thuộc S1/S3 bị đổi chỗ', verifyScript: `const ring=new ConsistentHashRing(40); ['S1','S2','S3'].forEach(n=>ring.addNode(n)); const keys=Array.from({length:120},(_,i)=>'u:'+i); const before=keys.map(k=>ring.getNode(k)); ring.removeNode('S2'); const after=keys.map(k=>ring.getNode(k)); const broken=keys.filter((_,i)=>before[i]!=='S2' && after[i]!==before[i]).length; const anyS2=after.includes('S2'); return { pass: broken===0 && !anyS2, actual: JSON.stringify({broken,anyS2}), expected: '{"broken":0,"anyS2":false}' };` },
    ],
  },
];
