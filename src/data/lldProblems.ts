import type { CodingProblem } from '../types';

export const LLD_PROBLEMS: CodingProblem[] = [
  {
    id: 'lru-cache-o1',
    number: 31,
    track: 'lld',
    topic: 'Caching & Eviction',
    title: 'LRU Cache (O(1) Get & Put)',
    subtitle: 'Thiết kế bộ nhớ đệm đuổi phần tử ít dùng nhất bằng HashMap + Doubly Linked List',
    difficulty: 'Medium',
    companies: ['Meta', 'Netflix', 'Google', 'ByteDance', 'Amazon'],
    primaryPattern: 'Hash Map + Doubly Linked List + Sentinel Nodes',
    techniques: ['Composite Data Structure', 'Sentinel Dummy Head/Tail', 'O(1) Node Unlink & Move-to-Front', 'Cache Eviction Policy'],
    timeComplexity: 'O(1) cho cả get & put',
    spaceComplexity: 'O(capacity)',
    estimatedMinutes: 30,
    interviewFrequency: 'Rất cao',
    description:
      'Hãy cài đặt cấu trúc `LRUCache(capacity)` hỗ trợ:\n- `get(key)`: Trả về `value` nếu `key` tồn tại (và đánh dấu key này là **vừa mới dùng gần nhất**), ngược lại trả về `-1`.\n- `put(key, value)`: Cập nhật nếu key đã tồn tại, hoặc thêm mới. Nếu vượt quá `capacity`, phải đuổi (evict) key **lâu không dùng nhất (Least Recently Used)**.\n\n**Yêu cầu kiến trúc**: Cả `get` và `put` phải đạt trung bình **O(1)**. Tuyệt đối không dựa vào trick `Map` insertion order nếu interviewer yêu cầu cài đặt cấu trúc lõi từ con trỏ để chứng minh bạn hiểu bên dưới OS/Redis chạy thế nào!',
    realContext:
      'LRU là thuật toán nền tảng trong CPU Cache, OS Page Replacement, Redis (`allkeys-lru`), CDN Edge Caching, và Database Buffer Pool (PostgreSQL/InnoDB).',
    constraints: [
      '1 <= capacity <= 3000',
      'Cả get() và put() phải là O(1) thời gian',
      'Thao tác cập nhật key đã tồn tại phải vừa đổi value vừa đưa lên đầu (MRU)',
    ],
    examples: [
      {
        input: 'cache = new LRUCache(2); put(1,1); put(2,2); get(1); put(3,3); get(2);',
        output: 'get(1) -> 1, get(2) -> -1',
        explanation: 'Vì get(1) vừa làm 1 trở thành mới nhất, khi put(3,3) thì key 2 bị đuổi (evicted).',
      },
    ],
    signals: [
      {
        trigger: '"Tra cứu key trong O(1)"',
        meaning: 'Cần truy cập ngẫu nhiên theo key trong O(1).',
        leadsTo: 'Hash Map: `key -> Node pointer`',
      },
      {
        trigger: '"Di chuyển một phần tử bất kỳ lên đầu & xóa phần tử ở cuối trong O(1)"',
        meaning: 'Mảng (Array) dịch chuyển tốn O(N); Singly Linked List không tìm được node đứng trước để xóa trong O(1).',
        leadsTo: 'Doubly Linked List (con trỏ `prev` & `next`) kết hợp 2 Sentinel Node (`head`, `tail`)',
      },
    ],
    thinkingProgression: [
      {
        stage: 'Bước 1 — Mảng + Timestamp hoặc Move-to-End',
        approach: 'Tìm key và dịch phần tử trong mảng.',
        timeComplexity: 'O(capacity)',
        spaceComplexity: 'O(capacity)',
        bottleneckOrWin: 'Vi phạm yêu cầu O(1). Ở hệ thống 100,000 QPS, duyệt tuyến tính làm sập latency.',
      },
      {
        stage: 'Bước 2 — HashMap + Doubly Linked List + Sentinel Nodes (Optimal)',
        approach: 'HashMap trỏ trực tiếp tới Node trong Doubly Linked List. Dùng 2 nút giả `head` và `tail` để loại bỏ 100% nhánh `if (node === null)` phức tạp.',
        timeComplexity: 'O(1) tuyệt đối',
        spaceComplexity: 'O(capacity)',
        bottleneckOrWin: 'Chuẩn mực kiến trúc Low-Level Design! Cực sạch, tách bạch helper `_remove` và `_addToFront`.',
        isOptimal: true,
      },
    ],
    starterCode: `class LRUCache {
  /**
   * @param {number} capacity
   */
  constructor(capacity) {
    // Kết hợp HashMap + Doubly Linked List (Sentinel Head & Tail)
  }

  get(key) {
    
  }

  put(key, value) {
    
  }
}`,
    referenceSolution: `class ListNode {
  constructor(key = 0, value = 0) {
    this.key = key;
    this.value = value;
    this.prev = null;
    this.next = null;
  }
}

class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.map = new Map();
    this.head = new ListNode();
    this.tail = new ListNode();
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  get(key) {
    const node = this.map.get(key);
    if (!node) return -1;
    this._moveToFront(node);
    return node.value;
  }

  put(key, value) {
    const existing = this.map.get(key);
    if (existing) {
      existing.value = value;
      this._moveToFront(existing);
      return;
    }

    const node = new ListNode(key, value);
    this.map.set(key, node);
    this._addToFront(node);

    if (this.map.size > this.capacity) {
      const lruNode = this.tail.prev;
      this._remove(lruNode);
      this.map.delete(lruNode.key);
    }
  }

  _remove(node) {
    node.prev.next = node.next;
    node.next.prev = node.prev;
  }

  _addToFront(node) {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next.prev = node;
    this.head.next = node;
  }

  _moveToFront(node) {
    this._remove(node);
    this._addToFront(node);
  }
}`,
    xrayAnnotations: [
      {
        id: 'lru-1',
        startLine: 1,
        endLine: 8,
        title: 'ListNode phải lưu CẢ `key` lẫn `value`',
        badge: 'Reverse Lookup Key',
        color: 'rose',
        whatIsUsed: 'Node của Doubly Linked List chứa `this.key`, `this.value`, `this.prev`, `this.next`.',
        methodApplied: 'Back-Reference Design: lưu ngược `key` ngay trong Node.',
        whyHere: 'Khi bộ nhớ đầy và ta rút `lruNode = this.tail.prev` ra để đuổi, ta CẦN `lruNode.key` để gọi `this.map.delete(lruNode.key)` trong O(1)!',
        pitfall: 'Lỗi kinh điển khi code tay: chỉ lưu `value` trong Node -> đến lúc evict thì không biết key nào trong HashMap để xóa!',
        localComplexity: 'O(1) mỗi node',
      },
      {
        id: 'lru-2',
        startLine: 11,
        endLine: 18,
        title: 'Sentinel Pattern (Dummy Head & Tail)',
        badge: 'Sentinel Nodes',
        color: 'cyan',
        whatIsUsed: 'Hai nút giả `this.head` (phía mới nhất MRU) và `this.tail` (phía cũ nhất LRU) nối sẵn với nhau.',
        methodApplied: 'Null-Object / Sentinel Pattern: mọi node thật luôn nằm GIỮA `head` và `tail`, nên `node.prev` và `node.next` KHÔNG BAO GIỜ là `null`.',
        whyHere: 'Loại bỏ hoàn toàn ~15 dòng `if (!this.head) ... else if (node === this.tail) ...` vốn là ổ sinh bug chết người khi phỏng vấn whiteboard!',
        pitfall: 'Quên nối 2 chiều ban đầu (`head.next = tail` và `tail.prev = head`) sẽ gây `TypeError: Cannot set properties of null` ngay lần `put` đầu tiên.',
        localComplexity: 'O(1) bộ nhớ cố định',
      },
      {
        id: 'lru-3',
        startLine: 27,
        endLine: 44,
        title: 'Luồng Put: Update vs Insert & Eviction',
        badge: 'Eviction Flow',
        color: 'amber',
        whatIsUsed: 'Tách rõ 2 nhánh: key đã có (update value + `_moveToFront`) vs key mới (insert + kiểm tra `size > capacity` để evict `tail.prev`).',
        methodApplied: 'Invariant-Driven Eviction: luôn giữ `map.size === số node thật trong list <= capacity`.',
        whyHere: 'Đẩy node mới lên đầu TRƯỚC rồi mới kiểm tra tràn `capacity` giúp hoạt động đúng tuyệt đối ngay cả trường hợp biên `capacity = 1`!',
        pitfall: 'Quên xóa `lruNode.key` khỏi `this.map` (chỉ gỡ khỏi list) -> gây Memory Leak âm thầm và `map.size` phình mãi!',
        localComplexity: 'O(1)',
      },
      {
        id: 'lru-4',
        startLine: 46,
        endLine: 61,
        title: '3 Atomic Pointer Primitives (`_remove`, `_addToFront`, `_moveToFront`)',
        badge: 'Modular Pointer Ops',
        color: 'emerald',
        whatIsUsed: 'Tách 2 thao tác nguyên tử `_remove` và `_addToFront`, rồi hợp thành `_moveToFront` (Composition).',
        methodApplied: 'Single Responsibility & Composable Primitives: mỗi hàm chỉ làm đúng 1 việc 2-4 dòng, gần như không thể viết sai thứ tự con trỏ.',
        whyHere: 'Trong `_addToFront`, phải gán `node.next = this.head.next` và `this.head.next.prev = node` TRƯỚC khi ghi đè `this.head.next = node` để không làm mất liên kết tới phần tử đầu cũ.',
        pitfall: 'Gán `this.head.next = node` ngay dòng đầu tiên trong `_addToFront` sẽ làm mất dấu toàn bộ phần còn lại của danh sách!',
        localComplexity: 'O(1) cố định 4 phép gán con trỏ',
      },
    ],
    realWorldMappings: [
      {
        system: 'Redis (`maxmemory-policy allkeys-lru`)',
        whereUsed: 'Approximated LRU Sampling',
        detail: 'Để tiết kiệm 16 byte con trỏ prev/next trên hàng trăm triệu key, Redis không dùng DLL đầy đủ mà lưu timestamp 24-bit rồi lấy mẫu ngẫu nhiên 5 key để đuổi key cũ nhất!',
      },
      {
        system: 'MySQL InnoDB Buffer Pool',
        whereUsed: 'Midpoint Insertion LRU',
        detail: 'Cải tiến LRU bằng cách chèn trang mới vào giữa danh sách (5/8) để tránh một câu `SELECT *` full-table scan quét sạch hot cache.',
      },
    ],
    followUps: [
      {
        question: 'Nếu 1000 thread cùng gọi `get()` và `put()` đồng thời, bạn xử lý concurrency thế nào?',
        direction: 'Dùng Sharded LRU (chia thành 16-64 segment theo `hash(key) % shards`, mỗi shard có một Mutex riêng) để giảm lock contention thay vì 1 Global Lock duy nhất!',
      },
      {
        question: 'Nếu cần thêm TTL (hết hạn theo thời gian) cho mỗi key?',
        direction: 'Lưu `expireAt` trên `ListNode`. Kiểm tra hết hạn theo kiểu **Lazy Expiration** khi `get()` + một background sweeper hoặc Min-Heap theo `expireAt` để dọn chủ động.',
      },
    ],
    testCases: [
      {
        id: 'lru-tc-1',
        name: 'Chuỗi thao tác Eviction chuẩn',
        inputLabel: 'cap=2: put(1,1), put(2,2), get(1), put(3,3), get(2), put(4,4), get(1), get(3), get(4)',
        expectedLabel: '[1, -1, -1, 3, 4]',
        verifyScript: `
          const c = new LRUCache(2);
          c.put(1, 1); c.put(2, 2);
          const r1 = c.get(1);
          c.put(3, 3);
          const r2 = c.get(2);
          c.put(4, 4);
          const r3 = c.get(1);
          const r4 = c.get(3);
          const r5 = c.get(4);
          const actual = [r1, r2, r3, r4, r5];
          const expected = [1, -1, -1, 3, 4];
          return { pass: JSON.stringify(actual) === JSON.stringify(expected), actual: JSON.stringify(actual), expected: JSON.stringify(expected) };
        `,
      },
      {
        id: 'lru-tc-2',
        name: 'Cập nhật key đã có phải làm mới độ ưu tiên (MRU)',
        inputLabel: 'cap=2: put(1,10), put(2,20), put(1,100), put(3,30) -> key 2 bị đuổi',
        expectedLabel: 'get(1)=100, get(2)=-1, get(3)=30',
        verifyScript: `
          const c = new LRUCache(2);
          c.put(1, 10); c.put(2, 20);
          c.put(1, 100);
          c.put(3, 30);
          const actual = [c.get(1), c.get(2), c.get(3)];
          const expected = [100, -1, 30];
          return { pass: JSON.stringify(actual) === JSON.stringify(expected), actual: JSON.stringify(actual), expected: JSON.stringify(expected) };
        `,
      },
      {
        id: 'lru-tc-3',
        name: 'Biên capacity = 1',
        inputLabel: 'cap=1: put(1,1), put(2,2), get(1), get(2)',
        expectedLabel: '[-1, 2]',
        hidden: true,
        verifyScript: `
          const c = new LRUCache(1);
          c.put(1, 1); c.put(2, 2);
          const actual = [c.get(1), c.get(2)];
          return { pass: JSON.stringify(actual) === "[-1,2]", actual: JSON.stringify(actual), expected: "[-1,2]" };
        `,
      },
    ],
  },
  {
    id: 'token-bucket-rate-limiter',
    number: 32,
    track: 'lld',
    topic: 'API Resilience',
    title: 'Token Bucket API Rate Limiter',
    subtitle: 'Xây dựng bộ giới hạn lưu lượng API với Lazy Refill & Clock Injection',
    difficulty: 'Medium',
    companies: ['Stripe', 'Cloudflare', 'Shopee', 'Uber'],
    primaryPattern: 'Token Bucket Algorithm + Lazy Refill + Dependency Injection',
    techniques: ['Lazy Evaluation (Zero Timers)', 'Per-Key State Isolation', 'Clock Dependency Injection', 'Burst Tolerance'],
    timeComplexity: 'O(1) mỗi request',
    spaceComplexity: 'O(Active Clients)',
    estimatedMinutes: 25,
    interviewFrequency: 'Rất cao',
    description:
      'Hãy xây dựng class `TokenBucketRateLimiter({ capacity, refillRatePerSec, nowFn })` để bảo vệ API Gateway:\n- `capacity`: Số token tối đa trong xô (cho phép chịu burst ngắn hạn).\n- `refillRatePerSec`: Tốc độ nạp thêm token mỗi giây (có thể nạp lẻ theo thời gian trôi qua).\n- `nowFn`: Hàm trả về timestamp hiện tại tính bằng **milliseconds** (mặc định `() => Date.now()`).\n- `allow(clientId, cost = 1)`: Trả về `true` nếu client còn đủ token (và trừ `cost`), ngược lại trả về `false`.\n\n**Thử thách kiến trúc**: KHÔNG ĐƯỢC dùng `setInterval` để nạp token cho từng user! Hãy dùng kỹ thuật **Lazy Refill** tính toán tức thời theo độ chênh lệch thời gian.',
    realContext:
      'Được sử dụng thực tế bởi Stripe API, AWS API Gateway, Envoy Proxy và Cloudflare để chống DDoS, bảo vệ database khỏi traffic spike mà vẫn cho phép người dùng hợp lệ burst ngắn hạn.',
    constraints: [
      'Không tạo background timer (`setInterval`) cho từng client',
      'Xử lý chính xác trường hợp thời gian không tăng (clock skew / cùng millisecond)',
      'Hỗ trợ multi-tenant: mỗi `clientId` có xô token độc lập',
      'Số token sau khi refill không bao giờ vượt quá `capacity`',
    ],
    examples: [
      {
        input: 'capacity=3, refillRatePerSec=1 -> 3 req lúc t=0ms -> OK, req thứ 4 lúc t=0ms -> false, sau 1000ms -> nạp 1 token -> OK',
        output: '[true, true, true, false, true]',
        explanation: 'Burst 3 request được duyệt ngay; sau 1 giây có thêm 1 token được tính bằng Lazy Refill.',
      },
    ],
    signals: [
      {
        trigger: '"Cho phép burst ngắn hạn" + "giới hạn tốc độ trung bình lâu dài"',
        meaning: 'Fixed Window dễ bị lỗi 2x burst ở ranh giới phút; Sliding Log tốn bộ nhớ lưu mọi timestamp.',
        leadsTo: 'Token Bucket: O(1) bộ nhớ mỗi client + cho phép burst lên tới `capacity`',
      },
      {
        trigger: '"Hàng triệu client" + "không dùng setInterval"',
        meaning: 'Tạo timer cho 1 triệu user sẽ giết chết event loop và RAM.',
        leadsTo: 'Lazy Refill: chỉ lưu `{ tokens, lastRefillMs }`, tính số token sinh thêm ngay lúc có request đến',
      },
      {
        trigger: '"Viết code dễ unit-test không cần `sleep()`"',
        meaning: 'Hardcode `Date.now()` làm unit test chậm và flaky.',
        leadsTo: 'Dependency Injection: truyền `nowFn` vào constructor!',
      },
    ],
    thinkingProgression: [
      {
        stage: 'Bước 1 — Active Timer (`setInterval`)',
        approach: 'Mỗi client tạo một interval cộng token mỗi giây.',
        timeComplexity: 'O(N) CPU nền liên tục',
        spaceComplexity: 'O(N) timer handles',
        bottleneckOrWin: 'Thảm họa kiến trúc! 100,000 user rảnh rỗi vẫn đốt CPU và gây Memory Leak nếu không hủy timer.',
      },
      {
        stage: 'Bước 2 — Lazy Refill + Injected Clock (Optimal)',
        approach: 'Mỗi client chỉ lưu 2 số: `tokens` và `lastRefillMs`. Khi `allow()` được gọi, tính `elapsed = max(0, now - lastRefillMs)`, cộng `elapsed/1000 * rate` rồi kẹp bởi `capacity`.',
        timeComplexity: 'O(1) chỉ tính khi có request',
        spaceComplexity: 'O(Active Clients)',
        bottleneckOrWin: 'Chuẩn production! Không tốn 1% CPU khi rảnh, test tức thì trong 1ms nhờ injected clock.',
        isOptimal: true,
      },
    ],
    starterCode: `class TokenBucketRateLimiter {
  constructor({ capacity, refillRatePerSec, nowFn = () => Date.now() }) {
    // Lưu cấu hình & Map chứa bucket theo clientId
  }

  allow(clientId, cost = 1) {
    // Cài đặt Lazy Refill + kiểm tra trừ cost
  }
}`,
    referenceSolution: `class TokenBucketRateLimiter {
  constructor({ capacity, refillRatePerSec, nowFn = () => Date.now() }) {
    if (capacity <= 0 || refillRatePerSec < 0) {
      throw new Error('Invalid rate limiter configuration');
    }
    this.capacity = capacity;
    this.refillRatePerSec = refillRatePerSec;
    this.nowFn = nowFn;
    this.buckets = new Map();
  }

  allow(clientId, cost = 1) {
    if (cost <= 0) return true;
    const now = this.nowFn();
    const bucket = this._getOrCreateBucket(clientId, now);

    this._refill(bucket, now);

    if (bucket.tokens >= cost) {
      bucket.tokens -= cost;
      return true;
    }

    return false;
  }

  _getOrCreateBucket(clientId, now) {
    let bucket = this.buckets.get(clientId);
    if (!bucket) {
      bucket = { tokens: this.capacity, lastRefillMs: now };
      this.buckets.set(clientId, bucket);
    }
    return bucket;
  }

  _refill(bucket, now) {
    const elapsedMs = Math.max(0, now - bucket.lastRefillMs);
    if (elapsedMs === 0) return;

    const addedTokens = (elapsedMs / 1000) * this.refillRatePerSec;
    bucket.tokens = Math.min(this.capacity, bucket.tokens + addedTokens);
    bucket.lastRefillMs = now;
  }
}`,
    xrayAnnotations: [
      {
        id: 'tb-1',
        startLine: 2,
        endLine: 10,
        title: 'Dependency Injection (`nowFn`) & Fail-Fast Validation',
        badge: 'Testable Architecture',
        color: 'cyan',
        whatIsUsed: 'Constructor nhận options object với `nowFn = () => Date.now()` và kiểm tra invariant ngay đầu vào.',
        methodApplied: 'Inversion of Control (IoC) / Clock Injection + Fail-Fast Validation.',
        whyHere: 'Giúp kiểm thử chính xác từng millisecond bằng Fake Clock mà không bao giờ dùng `setTimeout` làm flaky test — dấu hiệu nhận biết ngay kỹ sư từng làm hệ thống production.',
        pitfall: 'Hardcode `Date.now()` thẳng trong hàm `allow()` khiến việc test hành vi refill theo thời gian gần như bất khả thi.',
        localComplexity: 'O(1)',
      },
      {
        id: 'tb-2',
        startLine: 12,
        endLine: 25,
        title: 'Luồng Kiểm soát Atomic: Get -> Refill -> Consume',
        badge: 'Cost-Aware Gate',
        color: 'emerald',
        whatIsUsed: 'Hỗ trợ tham số `cost = 1` (weighted rate limiting — ví dụ API nặng như export PDF tốn 5 token, API nhẹ tốn 1 token).',
        methodApplied: 'Check-Then-Act Encapsulation: chỉ trừ token khi `bucket.tokens >= cost`, nếu không đủ thì giữ nguyên số token đang có.',
        whyHere: 'Một request bị từ chối KHÔNG được phép làm tụt số token còn lại của user (nếu không user spam sẽ bị phạt vĩnh viễn âm token).',
        pitfall: 'Trừ token trước rồi mới kiểm tra `< 0` mà quên hoàn trả, hoặc làm tròn số token xuống số nguyên sớm quá khiến tốc độ nạp lẻ (`0.5 req/s`) bị mất vĩnh viễn!',
        localComplexity: 'O(1)',
      },
      {
        id: 'tb-3',
        startLine: 36,
        endLine: 43,
        title: 'Công thức Lazy Refill & Bảo vệ Clock Skew',
        badge: 'Lazy Evaluation',
        color: 'amber',
        whatIsUsed: '`Math.max(0, now - bucket.lastRefillMs)` và `Math.min(this.capacity, bucket.tokens + addedTokens)`.',
        methodApplied: 'Continuous Lazy Refill: tính toán chính xác bằng số thực (float) dựa trên delta thời gian, loại bỏ 100% background timer.',
        whyHere: '`Math.max(0, ...)` chống lỗi NTP clock skew (đồng hồ server lùi lại vài ms làm âm token). `Math.min(this.capacity, ...)` đảm bảo xô không tràn vô hạn sau nhiều giờ rảnh.',
        pitfall: 'Trong môi trường phân tán (nhiều server Node/Go), nếu đọc-sửa-ghi Redis bằng 2 lệnh tách rời sẽ bị **Race Condition**! Production phải gộp toàn bộ khối `_refill + consume` này vào **1 Redis Lua Script nguyên tử**.',
        localComplexity: 'O(1) thời gian & không gian',
      },
    ],
    realWorldMappings: [
      {
        system: 'Stripe & AWS API Gateway',
        whereUsed: 'Distributed Redis + Lua Token Bucket',
        detail: 'Chạy chính công thức Lazy Refill này bên trong Redis Lua Script để đảm bảo tính nguyên tử (atomicity) trên hàng trăm gateway node.',
      },
      {
        system: 'Envoy Proxy / Kong',
        whereUsed: 'Local + Global Rate Limit Filters',
        detail: 'Áp dụng Token Bucket ngay ở tầng L7 Proxy để chặn traffic độc hại trước khi chạm tới Backend Service.',
      },
    ],
    followUps: [
      {
        question: 'Nếu có 50 triệu IP gọi vào rồi biến mất, `this.buckets` Map sẽ bị tràn RAM (Memory Leak). Xử lý sao?',
        direction: 'Đặt TTL hết hạn cho mỗi bucket bằng đúng thời gian để xô đầy lại (`capacity / refillRatePerSec`) — sau khoảng đó trạng thái bucket giống hệt bucket mới nên có thể xóa an toàn bằng LRU hoặc Redis `EXPIRE`!',
      },
    ],
    testCases: [
      {
        id: 'tb-tc-1',
        name: 'Burst ban đầu & Lazy Refill sau 1 giây',
        inputLabel: 'cap=3, rate=1/s -> 4 req tại t=0, sau đó t=1000ms gọi thêm 2 req',
        expectedLabel: '[true, true, true, false, true, false]',
        verifyScript: `
          let now = 0;
          const rl = new TokenBucketRateLimiter({ capacity: 3, refillRatePerSec: 1, nowFn: () => now });
          const r1 = rl.allow("u1");
          const r2 = rl.allow("u1");
          const r3 = rl.allow("u1");
          const r4 = rl.allow("u1");
          now = 1000;
          const r5 = rl.allow("u1");
          const r6 = rl.allow("u1");
          const actual = [r1, r2, r3, r4, r5, r6];
          const expected = [true, true, true, false, true, false];
          return { pass: JSON.stringify(actual) === JSON.stringify(expected), actual: JSON.stringify(actual), expected: JSON.stringify(expected) };
        `,
      },
      {
        id: 'tb-tc-2',
        name: 'Không vượt quá capacity sau thời gian dài & tách biệt client',
        inputLabel: 'cap=2, rate=2/s -> chờ 10 giây -> tối đa chỉ được 2 burst; client u2 độc lập',
        expectedLabel: 'u1=[true,true,false], u2=true',
        verifyScript: `
          let now = 0;
          const rl = new TokenBucketRateLimiter({ capacity: 2, refillRatePerSec: 2, nowFn: () => now });
          rl.allow("u1"); rl.allow("u1");
          now = 10000;
          const a = rl.allow("u1");
          const b = rl.allow("u1");
          const c = rl.allow("u1");
          const d = rl.allow("u2");
          const actual = [a, b, c, d];
          const expected = [true, true, false, true];
          return { pass: JSON.stringify(actual) === JSON.stringify(expected), actual: JSON.stringify(actual), expected: JSON.stringify(expected) };
        `,
      },
      {
        id: 'tb-tc-3',
        name: 'Weighted cost & tích lũy token lẻ (500ms + 500ms)',
        inputLabel: 'cap=5, rate=2/s -> cost=4 -> sau 500ms (+1) đủ cho cost=2',
        expectedLabel: '[true, false, true]',
        hidden: true,
        verifyScript: `
          let now = 1000;
          const rl = new TokenBucketRateLimiter({ capacity: 5, refillRatePerSec: 2, nowFn: () => now });
          const r1 = rl.allow("vip", 4);
          const r2 = rl.allow("vip", 2);
          now = 1500;
          const r3 = rl.allow("vip", 2);
          const actual = [r1, r2, r3];
          const expected = [true, false, true];
          return { pass: JSON.stringify(actual) === JSON.stringify(expected), actual: JSON.stringify(actual), expected: JSON.stringify(expected) };
        `,
      },
    ],
  },
  {
    id: 'async-concurrency-pool',
    number: 33,
    track: 'lld',
    topic: 'Concurrency & Async',
    title: 'Async Concurrency Task Pool',
    subtitle: 'Giới hạn số lượng tác vụ bất đồng bộ chạy song song (p-limit / Worker Pool)',
    difficulty: 'Hard',
    companies: ['Uber', 'Vercel', 'Grab', 'Meta'],
    primaryPattern: 'Bounded Concurrency + FIFO Promise Queue (Backpressure)',
    techniques: ['Semaphore / Permit Counter', 'Deferred Promise Queue', 'try/finally Resource Release', 'Error Isolation'],
    timeComplexity: 'O(1) schedule / dequeue',
    spaceComplexity: 'O(Queued Tasks)',
    estimatedMinutes: 30,
    interviewFrequency: 'Rất cao',
    description:
      'Khi bạn cần gọi 10,000 API hoặc xử lý 5,000 file, dùng `Promise.all()` trực tiếp sẽ làm sập server đích hoặc tràn bộ nhớ. Hãy cài đặt class `ConcurrencyPool(limit)` với phương thức:\n- `run(taskFn)`: Nhận một hàm `taskFn` (trả về Promise hoặc giá trị thường), đảm bảo tại **bất kỳ thời điểm nào chỉ có tối đa `limit` task đang thực thi song song**.\n- Trả về Promise resolve/reject đúng kết quả/lỗi của `taskFn`.\n- Nếu một task bị throw/reject, slot PHẢI được giải phóng để các task đang chờ tiếp tục chạy (không được deadlock pool!).',
    realContext:
      'Mẫu thiết kế Semaphore / Bounded Worker Pool xuất hiện ở mọi hệ thống: Database Connection Pool (pg-pool, HikariCP), Web Crawler, CI/CD Runner, và thư viện `p-limit` có hơn 150 triệu lượt tải mỗi tuần trên npm.',
    constraints: [
      'limit >= 1',
      'Thứ tự khởi chạy các task đang chờ phải tuân theo FIFO',
      'Task bị lỗi (throw đồng bộ hoặc reject bất đồng bộ) KHÔNG được làm kẹt pool',
      'Tránh `Array.shift()` O(N) nếu hàng đợi lớn (hoặc dùng queue head index)',
    ],
    examples: [
      {
        input: 'pool = new ConcurrencyPool(2); chạy 4 task mỗi task mất 20ms',
        output: 'maxActiveObserved === 2 và toàn bộ 4 task trả đúng kết quả',
        explanation: 'Task 1 & 2 chạy trước; ngay khi 1 trong 2 xong thì task 3 lập tức chiếm slot, không chờ cả batch xong như chunking.',
      },
    ],
    signals: [
      {
        trigger: '"Tối đa K tác vụ chạy cùng lúc" + "còn lại xếp hàng chờ"',
        meaning: 'Cần cơ chế cấp phát giấy phép (Semaphore) kết hợp hàng đợi FIFO lưu các tác vụ chờ.',
        leadsTo: 'Biến đếm `activeCount` + `queue` chứa các callback/task chờ giải phóng',
      },
      {
        trigger: '"Task lỗi không được làm treo toàn bộ hệ thống"',
        meaning: 'Slot tài nguyên phải luôn được hoàn trả dù thành công hay thất bại.',
        leadsTo: 'Bắt buộc giải phóng slot và gọi `_drain()` trong khối `finally`!',
      },
    ],
    thinkingProgression: [
      {
        stage: 'Bước 1 — Batch Chunking (`Promise.all` từng nhóm K)',
        approach: 'Chia mảng thành các lô kích thước K, chờ xong cả lô mới chạy lô tiếp theo.',
        timeComplexity: 'Chậm do Straggler Effect',
        spaceComplexity: 'O(N)',
        bottleneckOrWin: 'Nếu 1 task trong lô tốn 10 giây còn K-1 task tốn 10ms, toàn bộ K-1 slot còn lại bị bỏ không chờ 10 giây!',
      },
      {
        stage: 'Bước 2 — Dynamic Semaphore + FIFO Drain Queue (Optimal)',
        approach: 'Duy trì `activeCount` và hàng đợi FIFO. Bất cứ khi nào 1 task kết thúc (trong `finally`), giảm `activeCount` và kích hoạt ngay task kế tiếp trong queue.',
        timeComplexity: 'Tận dụng 100% concurrency slot',
        spaceComplexity: 'O(Pending Queue)',
        bottleneckOrWin: 'Loại bỏ hoàn toàn Straggler Bottleneck, xử lý an toàn cả lỗi sync throw lẫn async reject!',
        isOptimal: true,
      },
    ],
    starterCode: `class ConcurrencyPool {
  constructor(limit) {
    // Khởi tạo limit, activeCount và hàng đợi FIFO
  }

  run(taskFn) {
    // Trả về Promise thực thi taskFn với giới hạn song song = limit
  }
}`,
    referenceSolution: `class ConcurrencyPool {
  constructor(limit) {
    if (!Number.isInteger(limit) || limit < 1) {
      throw new Error('Concurrency limit must be >= 1');
    }
    this.limit = limit;
    this.activeCount = 0;
    this.queue = [];
    this.head = 0;
  }

  run(taskFn) {
    return new Promise((resolve, reject) => {
      this.queue.push({ taskFn, resolve, reject });
      this._drain();
    });
  }

  _drain() {
    while (this.activeCount < this.limit && this.head < this.queue.length) {
      const { taskFn, resolve, reject } = this.queue[this.head++];
      if (this.head > 64 && this.head * 2 >= this.queue.length) {
        this.queue = this.queue.slice(this.head);
        this.head = 0;
      }

      this.activeCount++;
      Promise.resolve()
        .then(() => taskFn())
        .then(resolve, reject)
        .finally(() => {
          this.activeCount--;
          this._drain();
        });
    }
  }
}`,
    xrayAnnotations: [
      {
        id: 'cp-1',
        startLine: 6,
        endLine: 10,
        title: 'Semaphore State & O(1) Amortized Queue',
        badge: 'Semaphore + Queue',
        color: 'cyan',
        whatIsUsed: '`this.activeCount` đóng vai trò Semaphore counter; `this.queue` + `this.head` tạo thành FIFO Queue O(1) dequeue.',
        methodApplied: 'Bounded Resource Pool Pattern: kiểm soát áp lực ngược (backpressure) cho các tài nguyên hữu hạn.',
        whyHere: 'Không cần giữ tham chiếu tới các Promise đã hoàn thành, tránh leak bộ nhớ khi pool chạy hàng triệu task suốt vòng đời server.',
        pitfall: 'Dùng `queue.shift()` liên tục khi có 100,000 task xếp hàng sẽ khiến event loop bị block hàng giây vì copy mảng O(N).',
        localComplexity: 'O(1) khởi tạo',
      },
      {
        id: 'cp-2',
        startLine: 12,
        endLine: 17,
        title: 'Deferred Promise Wrapper (Tách lời gọi khỏi thời điểm chạy)',
        badge: 'Deferred Pattern',
        color: 'emerald',
        whatIsUsed: 'Bọc `{ taskFn, resolve, reject }` vào queue bên trong `new Promise(...)` và gọi `this._drain()`.',
        methodApplied: 'Producer-Consumer Decoupling: người gọi nhận ngay một Promise đại diện cho kết quả tương lai, còn thời điểm gọi `taskFn()` hoàn toàn do Scheduler (`_drain`) quyết định.',
        whyHere: 'Đó là lý do `run` nhận vào **hàm factory `() => fetch(...)`** chứ không phải một `Promise` đã tạo sẵn (vì Promise trong JS là eager — vừa tạo là đã chạy ngay!).',
        pitfall: 'Ứng viên hay hỏi "sao không truyền trực tiếp Promise?". Trả lời được "vì Promise là eager, không thể trì hoãn việc khởi chạy trừ khi bọc trong thunk/factory function" là điểm Senior cực mạnh!',
        localComplexity: 'O(1)',
      },
      {
        id: 'cp-3',
        startLine: 22,
        endLine: 25,
        title: 'Periodic Queue Compaction (Chống Memory Leak của Head Pointer)',
        badge: 'Memory Hygiene',
        color: 'violet',
        whatIsUsed: 'Khi `head > 64` và đã vượt quá nửa mảng, cắt gọn `this.queue = this.queue.slice(this.head)` và reset `head = 0`.',
        methodApplied: 'Amortized O(1) Circular/Compacting Queue.',
        whyHere: 'Nếu chỉ tăng `this.head++` mà không bao giờ dọn mảng, các closure `{ taskFn, resolve, reject }` cũ ở đầu mảng sẽ bị giữ lại vĩnh viễn -> Memory Leak trong service chạy 24/7!',
        pitfall: 'Một lỗi cực kỳ tinh vi trong server dài hạn: giữ tham chiếu trong mảng chỉ vì dùng con trỏ `head` mà quên giải phóng phần đã duyệt.',
        localComplexity: 'Amortized O(1)',
      },
      {
        id: 'cp-4',
        startLine: 27,
        endLine: 34,
        title: 'Sync-Throw Safety & `finally` Slot Release',
        badge: 'Deadlock Prevention',
        color: 'amber',
        whatIsUsed: '`Promise.resolve().then(() => taskFn())` kết hợp `.finally(() => { this.activeCount--; this._drain(); })`.',
        methodApplied: 'Unified Error Boundary + RAII-style Release: gom cả lỗi **throw đồng bộ** bên trong `taskFn()` lẫn **Promise reject** vào chung một chuỗi Promise an toàn.',
        whyHere: 'Nếu gọi trực tiếp `taskFn().then(...)` mà `taskFn` bị `throw new Error()` đồng bộ trước khi kịp trả về Promise, khối `.finally()` sẽ KHÔNG BAO GIỜ chạy -> `activeCount` kẹt mãi -> **Deadlock toàn bộ Pool!**',
        pitfall: 'Đây là bẫy #1 trong phỏng vấn Node.js/TypeScript Senior: quên bọc `taskFn()` để bắt synchronous throw hoặc quên giảm `activeCount` khi reject.',
        localComplexity: 'O(1) scheduling overhead',
      },
    ],
    realWorldMappings: [
      {
        system: 'PostgreSQL / HikariCP / pg-pool',
        whereUsed: 'Connection Pool Queue',
        detail: 'Giới hạn số lượng kết nối TCP mở đồng thời tới Database (ví dụ max = 20) để tránh DB bị OOM hoặc context-switch thrashing.',
      },
      {
        system: 'Chrome / HTTP Browser Engine',
        whereUsed: 'Max 6 Concurrent Connections per Origin (HTTP/1.1)',
        detail: 'Trình duyệt dùng chính mô hình FIFO Queue + Concurrency Limit để điều phối hàng trăm request ảnh/script trên cùng một domain.',
      },
    ],
    followUps: [
      {
        question: 'Làm sao hỗ trợ hủy tác vụ đang xếp hàng bằng `AbortSignal` hoặc thêm giới hạn `maxQueueSize` (Load Shedding)?',
        direction: 'Kiểm tra `queue.length - head >= maxQueueSize` thì reject ngay với `503 Overloaded` (Fail-Fast Load Shedding); gắn listener `signal.addEventListener("abort")` để đánh dấu task bị hủy trước khi `_drain()` chạy nó.',
      },
    ],
    testCases: [
      {
        id: 'cp-tc-1',
        name: 'Không bao giờ vượt quá giới hạn song song (limit = 2)',
        inputLabel: 'limit=2, 5 tác vụ bất đồng bộ 15ms',
        expectedLabel: 'maxConcurrent === 2 và đủ 5 kết quả đúng thứ tự',
        verifyScript: `
          const pool = new ConcurrencyPool(2);
          let active = 0, maxActive = 0;
          const makeTask = (val) => () => new Promise((res) => {
            active++;
            maxActive = Math.max(maxActive, active);
            setTimeout(() => { active--; res(val * 10); }, 12);
          });
          const results = await Promise.all([1,2,3,4,5].map(v => pool.run(makeTask(v))));
          const ok = maxActive === 2 && JSON.stringify(results) === "[10,20,30,40,50]";
          return { pass: ok, actual: JSON.stringify({ maxActive, results }), expected: '{"maxActive":2,"results":[10,20,30,40,50]}' };
        `,
      },
      {
        id: 'cp-tc-2',
        name: 'Chống Deadlock khi gặp cả Sync Throw lẫn Async Reject',
        inputLabel: 'limit=1: task 1 throw đồng bộ, task 2 reject, task 3 thành công',
        expectedLabel: 'task 3 vẫn chạy và trả về "recovered"',
        verifyScript: `
          const pool = new ConcurrencyPool(1);
          const p1 = pool.run(() => { throw new Error("sync boom"); }).catch(e => e.message);
          const p2 = pool.run(() => Promise.reject(new Error("async boom"))).catch(e => e.message);
          const p3 = pool.run(async () => "recovered");
          const actual = await Promise.all([p1, p2, p3]);
          const expected = ["sync boom", "async boom", "recovered"];
          return { pass: JSON.stringify(actual) === JSON.stringify(expected), actual: JSON.stringify(actual), expected: JSON.stringify(expected) };
        `,
      },
      {
        id: 'cp-tc-3',
        name: 'Đảm bảo thứ tự khởi chạy FIFO',
        inputLabel: 'limit=1, 4 task ghi nhận thứ tự bắt đầu',
        expectedLabel: 'startOrder === ["A","B","C","D"]',
        hidden: true,
        verifyScript: `
          const pool = new ConcurrencyPool(1);
          const order = [];
          await Promise.all(["A","B","C","D"].map(label => pool.run(async () => {
            order.push(label);
            await new Promise(r => setTimeout(r, 5));
            return label;
          })));
          return { pass: JSON.stringify(order) === '["A","B","C","D"]', actual: JSON.stringify(order), expected: '["A","B","C","D"]' };
        `,
      },
    ],
  },
  {
    id: 'pubsub-event-bus',
    number: 34,
    track: 'lld',
    topic: 'Design Patterns',
    title: 'Production Pub-Sub Event Bus',
    subtitle: 'Kiến trúc Observer/Mediator hỗ trợ `once`, Closure Unsubscribe & Snapshot Iteration',
    difficulty: 'Medium',
    companies: ['Meta', 'Figma', 'Atlassian', 'Shopify'],
    primaryPattern: 'Observer / Pub-Sub Pattern + Snapshot Dispatch + Closure Cleanup',
    techniques: ['Map<Event, Set<Listener>>', 'Unsubscribe Closure', 'Snapshot Iteration Safety', 'Once Wrapper Pattern'],
    timeComplexity: 'O(1) on/off, O(K) emit',
    spaceComplexity: 'O(Listeners)',
    estimatedMinutes: 25,
    interviewFrequency: 'Cao',
    description:
      'Hãy thiết kế class `EventBus` chuẩn production cho hệ thống Frontend/Microservice nội bộ:\n- `on(event, handler)`: Đăng ký listener, trả về hàm `unsubscribe()` để hủy nhanh.\n- `once(event, handler)`: Chỉ chạy đúng 1 lần rồi tự gỡ.\n- `off(event, handler)`: Gỡ listener (và dọn sạch key khỏi Map nếu không còn listener nào).\n- `emit(event, ...args)`: Phát sự kiện tới tất cả listener đã đăng ký.\n\n**Bẫy kiến trúc cần vượt qua**: Nếu một listener (như `once`) tự gọi `off()` **ngay trong lúc `emit()` đang duyệt danh sách listener**, các listener phía sau KHÔNG được phép bị bỏ sót!',
    realContext:
      'Đây là nền tảng của Node.js `EventEmitter`, Redux Store Subscription, DOM Event System, và các hệ thống Event-Driven Architecture trong Microservices.',
    constraints: [
      'Đăng ký trùng cùng một handler cho cùng một event chỉ chạy 1 lần (idempotent)',
      'Hủy đăng ký bên trong callback của `emit` không được làm bỏ sót listener kế tiếp',
      'Không để lại Set rỗng gây rò rỉ bộ nhớ sau khi tất cả listener đã `off`',
    ],
    examples: [
      {
        input: 'bus.once("login", fn1); bus.on("login", fn2); bus.emit("login", "Alice"); bus.emit("login", "Bob");',
        output: 'fn1 nhận ["Alice"], fn2 nhận ["Alice", "Bob"]',
        explanation: 'fn1 tự hủy sau lần 1 nhưng fn2 vẫn nhận đầy đủ cả 2 lần emit.',
      },
    ],
    signals: [
      {
        trigger: '"Thêm/xóa listener O(1), không chạy trùng cùng 1 handler"',
        meaning: 'Mảng phải tìm `indexOf` O(N) và dễ trùng lặp.',
        leadsTo: '`Map<string, Set<Function>>` vừa O(1) delete vừa tự khử trùng',
      },
      {
        trigger: '"Listener có thể tự xóa chính nó hoặc xóa listener khác ngay trong lúc `emit`"',
        meaning: 'Sửa collection trong khi đang iterate sẽ gây bỏ sót phần tử hoặc hành vi không xác định.',
        leadsTo: 'Snapshot Iteration: tạo bản sao `[...listeners]` trước khi gọi lần lượt',
      },
    ],
    thinkingProgression: [
      {
        stage: 'Bước 1 — Object + Array listeners (Naive)',
        approach: 'Dùng `{ [event]: [fn1, fn2] }` và `splice` khi `off`.',
        timeComplexity: 'O(K) khi off',
        spaceComplexity: 'O(Listeners)',
        bottleneckOrWin: 'Dính 3 lỗi kinh điển: (1) prototype collision nếu event tên `"toString"`, (2) `splice` trong lúc `for` bỏ sót listener sau `once`, (3) quên xóa key rỗng gây leak.',
      },
      {
        stage: 'Bước 2 — Map + Set + Snapshot Dispatch + Closure Unsub (Optimal)',
        approach: 'Dùng `Map<event, Set<fn>>`, trả về closure `unsubscribe`, bọc `once` tự động gỡ trước khi gọi, và duyệt trên snapshot `[...set]` khi `emit`.',
        timeComplexity: 'O(1) on/off, O(K) emit',
        spaceComplexity: 'O(Listeners)',
        bottleneckOrWin: 'An toàn tuyệt đối trước re-entrant mutation, zero memory leak, API cực kỳ gọn cho caller!',
        isOptimal: true,
      },
    ],
    starterCode: `class EventBus {
  constructor() {
    // Dùng Map<eventName, Set<handler>>
  }

  on(event, handler) {
    
  }

  once(event, handler) {
    
  }

  off(event, handler) {
    
  }

  emit(event, ...args) {
    
  }
}`,
    referenceSolution: `class EventBus {
  constructor() {
    this.channels = new Map();
  }

  on(event, handler) {
    if (!this.channels.has(event)) {
      this.channels.set(event, new Set());
    }
    this.channels.get(event).add(handler);
    return () => this.off(event, handler);
  }

  once(event, handler) {
    const wrapper = (...args) => {
      this.off(event, wrapper);
      handler(...args);
    };
    return this.on(event, wrapper);
  }

  off(event, handler) {
    const listeners = this.channels.get(event);
    if (!listeners) return;

    listeners.delete(handler);
    if (listeners.size === 0) {
      this.channels.delete(event);
    }
  }

  emit(event, ...args) {
    const listeners = this.channels.get(event);
    if (!listeners || listeners.size === 0) return;

    const snapshot = Array.from(listeners);
    for (const handler of snapshot) {
      handler(...args);
    }
  }
}`,
    xrayAnnotations: [
      {
        id: 'eb-1',
        startLine: 2,
        endLine: 12,
        title: '`Map<Event, Set<Handler>>` & Closure Unsubscribe',
        badge: 'Observer + Closure',
        color: 'cyan',
        whatIsUsed: '`Map` tránh xung đột prototype (như tên event `"constructor"`), `Set` đảm bảo O(1) add/delete & chống trùng lặp; trả về `() => this.off(event, handler)`.',
        methodApplied: 'Disposer / Cleanup Closure Pattern (tương tự `useEffect` cleanup và Redux `subscribe`).',
        whyHere: 'Người dùng không cần phải giữ lại reference tới `handler` để gọi `off` về sau — chỉ cần lưu `const unsub = bus.on(...)` và gọi `unsub()`.',
        pitfall: 'Dùng plain object `{}` sẽ vỡ ngay khi có event tên `"__proto__"` hoặc `"toString"`.',
        localComplexity: 'O(1)',
      },
      {
        id: 'eb-2',
        startLine: 14,
        endLine: 20,
        title: 'Decorator Wrapper cho `once` — Gỡ TRƯỚC khi Gọi!',
        badge: 'Decorator Pattern',
        color: 'amber',
        whatIsUsed: 'Tạo hàm `wrapper` gọi `this.off(event, wrapper)` **trước** rồi mới thực thi `handler(...args)`.',
        methodApplied: 'Re-entrancy Safe Decorator: tự hủy đăng ký trước khi chạy logic người dùng.',
        whyHere: 'Nếu `handler` bên trong lại phát đệ quy chính event đó (`bus.emit(event)`), việc gỡ trước đảm bảo `once` KHÔNG BAO GIỜ bị chạy 2 lần hoặc gây Stack Overflow!',
        pitfall: 'Gọi `handler(...args)` trước rồi mới `off()` sẽ nổ bug ngay nếu `handler` throw exception (wrapper không bị gỡ -> chạy tiếp lần sau!) hoặc re-emit event.',
        localComplexity: 'O(1)',
      },
      {
        id: 'eb-3',
        startLine: 22,
        endLine: 30,
        title: 'Dọn dẹp Empty Channel (Zero Memory Leak)',
        badge: 'GC Hygiene',
        color: 'emerald',
        whatIsUsed: 'Kiểm tra `if (listeners.size === 0) this.channels.delete(event);` trong `off()`.',
        methodApplied: 'Eager Key Eviction: giải phóng key động (ví dụ `order:12345:updated`) ngay khi không còn ai lắng nghe.',
        whyHere: 'Trong hệ thống có hàng triệu tên event động theo ID, giữ lại hàng triệu `Set {}` rỗng trong `Map` là nguyên nhân Memory Leak số 1.',
        pitfall: 'Quên xóa key rỗng khỏi Map sau khi `listeners.delete(handler)`.',
        localComplexity: 'O(1)',
      },
      {
        id: 'eb-4',
        startLine: 32,
        endLine: 40,
        title: 'Snapshot Iteration khi Phát sự kiện',
        badge: 'Mutation Safety',
        color: 'violet',
        whatIsUsed: '`const snapshot = Array.from(listeners);` trước khi chạy vòng lặp `for (const handler of snapshot)`.',
        methodApplied: 'Copy-on-Read Snapshot: cô lập danh sách thực thi của lần `emit` hiện tại khỏi các thao tác `on`/`off` xảy ra bên trong handler.',
        whyHere: 'Nếu một handler trong lúc chạy gọi `bus.on(event, newFn)`, `newFn` không nên bị gọi nhầm ngay trong sự kiện cũ đã phát trước khi nó đăng ký!',
        pitfall: 'Duyệt trực tiếp trên `Set` gốc khi handler bên trong gọi `bus.on(event, fn)` có thể gây vòng lặp vô hạn nếu handler liên tục đăng ký thêm listener mới.',
        localComplexity: 'O(K) với K là số listener của event',
      },
    ],
    realWorldMappings: [
      {
        system: 'Node.js EventEmitter / RxJS Subject',
        whereUsed: 'In-Process Reactive Dispatch',
        detail: 'Tách rời hoàn toàn (decouple) module phát sự kiện khỏi các module tiêu thụ theo nguyên lý Open/Closed (SOLID).',
      },
    ],
    followUps: [
      {
        question: 'Nếu listener #1 throw lỗi, listener #2 và #3 có bị dừng theo không? Bạn thiết kế Error Isolation ra sao?',
        direction: 'Bọc từng lệnh gọi `handler(...args)` trong `try/catch` (hoặc truyền `onError` hook / emit vào kênh `"error"`) để lỗi của một subscriber không thể làm sập các subscriber độc lập khác!',
      },
    ],
    testCases: [
      {
        id: 'eb-tc-1',
        name: 'on, emit, và closure unsubscribe hoạt động chuẩn',
        inputLabel: 'on("msg"), emit(1), unsub(), emit(2)',
        expectedLabel: 'received === [1]',
        verifyScript: `
          const bus = new EventBus();
          const got = [];
          const unsub = bus.on("msg", (v) => got.push(v));
          bus.emit("msg", 1);
          unsub();
          bus.emit("msg", 2);
          return { pass: JSON.stringify(got) === "[1]", actual: JSON.stringify(got), expected: "[1]" };
        `,
      },
      {
        id: 'eb-tc-2',
        name: 'once tự hủy mà không bỏ sót listener sau + an toàn khi re-emit',
        inputLabel: 'once(fn1) + on(fn2), emit 2 lần',
        expectedLabel: 'fn1=1 lần, fn2=2 lần',
        verifyScript: `
          const bus = new EventBus();
          let c1 = 0, c2 = 0;
          bus.once("go", () => { c1++; });
          bus.on("go", () => { c2++; });
          bus.emit("go");
          bus.emit("go");
          const ok = c1 === 1 && c2 === 2;
          return { pass: ok, actual: JSON.stringify({ c1, c2 }), expected: '{"c1":1,"c2":2}' };
        `,
      },
      {
        id: 'eb-tc-3',
        name: 'An toàn với tên event nhạy cảm ("toString") & đăng ký trùng',
        inputLabel: 'on("toString", fn) hai lần -> emit 1 lần chỉ chạy 1 lần',
        expectedLabel: 'count === 1',
        hidden: true,
        verifyScript: `
          const bus = new EventBus();
          let count = 0;
          const fn = () => count++;
          bus.on("toString", fn);
          bus.on("toString", fn);
          bus.emit("toString");
          return { pass: count === 1, actual: String(count), expected: "1" };
        `,
      },
    ],
  },
];
