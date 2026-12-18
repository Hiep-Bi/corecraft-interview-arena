import type { SystemDesignProblem } from '../types';

export const SYSTEM_DESIGN_PROBLEMS_PART2: SystemDesignProblem[] = [
  {
    id: 'sd-social-news-feed',
    number: 46,
    track: 'system-design',
    topic: 'Feed & Fan-Out',
    title: 'Social News Feed & Timeline (Twitter/X)',
    subtitle: 'Thiết kế News Feed 300M DAU xử lý bài toán Celebrity 50 triệu follower bằng Hybrid Fan-Out',
    difficulty: 'Hard',
    companies: ['Meta', 'X (Twitter)', 'TikTok', 'LinkedIn'],
    primaryPattern: 'Hybrid Fan-Out (Push cho User thường + Pull cho Celebrity) + Redis Sorted Set',
    techniques: ['Fan-out-on-Write (Push)', 'Fan-out-on-Read (Pull)', 'Redis ZSET Timeline Cache', 'Cursor-based Pagination', 'Post Hydration'],
    estimatedMinutes: 45,
    scaleTarget: '300M DAU • 500K Feed Read QPS • 5K Post Write QPS',
    description:
      'Thiết kế hệ thống News Feed cho phép người dùng đăng bài, theo dõi (follow) người khác và tải trang chủ (Home Timeline) trong `< 200ms`. Bài toán hóc búa nhất: khi người nổi tiếng có **50 triệu follower** đăng 1 bài, nếu đẩy bài vào 50 triệu hộp thư ngay lập tức sẽ làm tắc nghẽn toàn cụm!',
    functionalReqs: [
      'Đăng bài mới (text + ảnh/video) và cập nhật nhanh lên bảng tin của người theo dõi.',
      'Tải Home Timeline theo thứ tự thời gian (kèm ranking) với phân trang mượt không trùng bài (Cursor Pagination).',
    ],
    nonFunctionalReqs: [
      'Read-heavy cực lớn (100:1) — tải feed p99 < 200ms.',
      'Chấp nhận Eventual Consistency (bài mới xuất hiện trên feed sau 1–5 giây là chấp nhận được).',
    ],
    signals: [
      { trigger: 'Đa số user có < 1,000 follower, nhưng 0.01% Celebrity có 50 triệu follower', meaning: 'Dùng thuần Fan-out-on-Write sẽ chết bởi Celebrity; dùng thuần Fan-out-on-Read sẽ làm trang chủ chậm vì phải JOIN 500 người đang follow!', leadsTo: 'Hybrid Fan-Out: Push vào Redis cho user thường + Pull & Merge trực tiếp bài Celebrity lúc đọc Feed' },
    ],
    nodes: [
      { id: 'nf-client', label: 'Mobile / Web App', shortRole: 'Cursor Pagination Feed', tier: 'client', x: 10, y: 50, color: 'cyan', whatIsUsed: 'Tải feed theo con trỏ `cursor = last_post_id` (thay vì `OFFSET/LIMIT`).', methodApplied: 'Keyset / Cursor Pagination.', dataStructureInside: 'Snowflake Post ID giảm dần.', whyHere: 'Khi có bài mới chèn lên đầu, `OFFSET 20` sẽ gây lặp bài cũ và chậm O(N) trong DB; Cursor đọc thẳng O(log N) không bao giờ trùng!', tradeOffs: 'Không nhảy thẳng tới "trang 7" được (nhưng infinite scroll không cần nhảy trang).', failureMitigation: 'Cache bản feed gần nhất trên thiết bị để mở app thấy ngay.' },
      { id: 'nf-post', label: 'Post & Fan-Out Workers', shortRole: 'Write Path + Kafka', tier: 'async', x: 38, y: 20, color: 'amber', whatIsUsed: 'Lưu bài vào Post DB rồi bắn sự kiện sang Kafka để cụm Fan-Out Worker đẩy `post_id` vào Redis Timeline của các follower.', methodApplied: 'Fan-out-on-Write (cho user có `< 10K` follower).', dataStructureInside: 'Social Graph DB (Tao / Adjacency List) + Kafka Partitions.', whyHere: 'Làm sẵn danh sách `post_id` trong RAM lúc ghi giúp lúc đọc feed nhanh tức thì!', tradeOffs: 'Tốn RAM Redis cho user không hoạt động -> chỉ cache Timeline cho user online trong 14 ngày gần nhất!', failureMitigation: 'Nếu bài của Celebrity (>10K follower) -> BỎ QUA Fan-out-on-Write, đánh dấu để trộn lúc đọc!' },
      { id: 'nf-feed', label: 'Feed Aggregator Service', shortRole: 'Hybrid Read Merge', tier: 'service', x: 40, y: 60, color: 'emerald', whatIsUsed: 'Đọc sẵn danh sách `post_id` từ Redis Timeline + gọi lấy vài bài mới của Celebrity đang follow rồi **K-Way Merge** theo thời gian!', methodApplied: 'Hybrid Push-Pull Merge + Post Hydration.', dataStructureInside: 'Min/Max-Heap K-Way Merge (chính là bài DSA #5!).', whyHere: 'Giải quyết trọn vẹn bài toán Celebrity mà vẫn giữ p99 đọc feed < 150ms!', tradeOffs: 'Phức tạp hơn 1 chút ở bước trộn 2 nguồn, nhưng là chuẩn thực tế của Twitter/Instagram.', failureMitigation: 'Nếu Celebrity service chậm -> trả trước phần Timeline đã cache (Graceful Degradation).' },
      { id: 'nf-redis', label: 'Redis Timeline Cache', shortRole: 'ZSET (postId, timestamp)', tier: 'cache', x: 74, y: 26, color: 'rose', whatIsUsed: 'Mỗi Active User có 1 Redis Sorted Set chỉ lưu tối đa **500 `post_id`** mới nhất (KHÔNG lưu nội dung text/ảnh trong timeline!).', methodApplied: 'ID-Only Timeline Caching (Thin Payload) + Cap 500 entries.', dataStructureInside: 'Redis `ZSET` (SkipList + HashTable) — `ZREVRANGE` O(log N + K).', whyHere: 'Chỉ lưu 8-byte `post_id` giúp 100M active user chỉ tốn ~400GB RAM và khi tác giả sửa/xóa bài không phải cập nhật lại 10 triệu timeline!', tradeOffs: 'Cần thêm 1 bước Hydrate (MGET batch nội dung bài từ Post Cache) ở đường đọc.', failureMitigation: 'Nếu user nghỉ 1 tháng mới quay lại (cache miss) -> rebuild timeline on-demand từ DB.' },
      { id: 'nf-db', label: 'Post Store & Media CDN', shortRole: 'Sharded DB + S3/CDN', tier: 'storage', x: 76, y: 68, color: 'violet', whatIsUsed: 'Lưu nội dung bài viết (Sharded by `user_id` hoặc `post_id`) và ảnh/video trên S3 + CDN.', methodApplied: 'Batch Hydration (`MGET`) + CDN Media Offloading.', dataStructureInside: 'LSM-Tree / Sharded Postgres + Redis Post Object Cache.', whyHere: 'Tách dữ liệu nặng (ảnh/video) hoàn toàn khỏi luồng metadata feed.', tradeOffs: 'Eventual consistency vài giây khi cập nhật số like/comment (đếm qua async counter).', failureMitigation: 'Multi-AZ replicas + CDN fallback.' },
    ],
    edges: [
      { from: 'nf-client', to: 'nf-post', label: 'POST /tweet' },
      { from: 'nf-client', to: 'nf-feed', label: 'GET /feed?cursor' },
      { from: 'nf-post', to: 'nf-redis', label: 'Push (<10K)', async: true },
      { from: 'nf-feed', to: 'nf-redis', label: 'ZREVRANGE IDs' },
      { from: 'nf-feed', to: 'nf-db', label: 'Hydrate + Celeb Pull' },
    ],
    capacity: { dauMillions: 300, writesPerUserPerDay: 2, readWriteRatio: 80, payloadBytes: 1024, retentionYears: 5, notes: 'Mỗi Timeline chỉ lưu 500 post_id (8 Bytes) -> 4KB/active user; nội dung bài viết và media nằm tách biệt trên Post Cache & CDN.' },
    scenarios: [
      {
        id: 'sd46-q1',
        question: 'Tại sao Redis Timeline chỉ lưu danh sách **`post_id`** chứ KHÔNG nhúng luôn toàn bộ JSON nội dung bài viết + thông tin tác giả vào timeline của từng follower?',
        context: 'Câu hỏi kiểm tra tư duy Data Modeling & Memory Efficiency.',
        options: [
          { id: 'a', label: 'Vì Redis không lưu được chuỗi JSON.', isBest: false, critique: 'Redis lưu JSON hoàn toàn bình thường.' },
          { id: 'b', label: 'Để giảm 50x–100x dung lượng RAM và tránh lỗi dữ liệu cũ khi tác giả chỉnh sửa bài, đổi avatar hoặc xóa bài viết (chỉ cần cập nhật đúng 1 nơi ở Post Cache rồi Hydrate lúc đọc).', isBest: true, critique: 'CHÍNH XÁC TUYỆT ĐỐI! Lưu ID-only (Thin Timeline) + Batch Hydrate (`MGET`) là thiết kế kinh điển tại Twitter/Meta!' },
        ],
      },
    ],
    deepDiveChecklist: [
      { topic: 'Giải quyết Celebrity Hotspot', whatToMention: 'Hybrid Fan-Out: Push cho user thường, Pull + K-Way Merge lúc đọc cho Celebrity.', pattern: 'Hybrid Push/Pull' },
      { topic: 'Tiết kiệm RAM & Nhất quán nội dung', whatToMention: 'Lưu ID-only trong Redis ZSET (cap 500) + Batch Hydrate lúc đọc.', pattern: 'Thin Cache + Hydration' },
      { topic: 'Phân trang không lặp bài', whatToMention: 'Cursor Pagination bằng Snowflake ID thay vì `OFFSET/LIMIT`.', pattern: 'Keyset Pagination' },
    ],
  },
  {
    id: 'sd-flash-sale-inventory',
    number: 47,
    track: 'system-design',
    topic: 'Consistency & E-Commerce',
    title: 'Flash Sale & Inventory Booking (Shopee / Ticketmaster)',
    subtitle: 'Chống bán quá số lượng (Overselling) dưới bão 500,000 người săn 1,000 suất trong 1 giây',
    difficulty: 'Hard',
    companies: ['Shopee', 'Amazon', 'TikTok Shop', 'Ticketmaster'],
    primaryPattern: 'Redis Lua Atomic Decrement + Waiting Queue + Idempotent Outbox DB Commit',
    techniques: ['Redis Lua Atomic Stock Check', 'Queue-Based Load Leveling', 'Idempotency Key', 'Optimistic Lock (`stock >= qty`)', 'TTL Reservation Release'],
    estimatedMinutes: 45,
    scaleTarget: '500K Spike QPS • 1,000 Items • Zero Overselling (Strong Consistency)',
    description:
      'Thiết kế hệ thống Flash Sale / Săn vé Concert: đúng 00:00 có **500,000 người** cùng bấm "Mua ngay" cho **1,000 sản phẩm** giảm giá 90%. Yêu cầu tuyệt đối: **KHÔNG BAO GIỜ bán âm kho (Overselling)**, không làm sập Database thanh toán, và nếu user giữ suất nhưng không thanh toán trong 10 phút thì tự động hoàn kho!',
    functionalReqs: [
      'Đặt giữ chỗ (Reserve) tồn kho chính xác 100%, mỗi user tối đa 1 suất.',
      'Hết hạn 10 phút chưa thanh toán phải tự trả lại suất cho người khác mua.',
    ],
    nonFunctionalReqs: [
      'Strong Consistency trên bộ đếm tồn kho (CP — tuyệt đối không bán 1,001 cái cho kho 1,000).',
      'Hấp thụ bão traffic 500K QPS ở tầng ngoài, chỉ cho đúng ~1,000 giao dịch thắng cuộc đi xuống SQL Database!',
    ],
    signals: [
      { trigger: '500,000 người cùng giành ĐÚNG 1 dòng dữ liệu (`product_id = 999`) trong SQL', meaning: 'Khóa dòng (`SELECT ... FOR UPDATE`) trong MySQL/Postgres chỉ chịu được ~1,000–3,000 TPS trên 1 hot row -> DB sẽ treo cứng hoàn toàn!', leadsTo: 'Đẩy 99.8% lưu lượng lên **Redis Lua Atomic Decrement** -> chỉ 1,000 người giành được suất mới đẩy vào Kafka -> SQL DB!' },
    ],
    nodes: [
      { id: 'fs-cdn', label: 'CDN + Static Edge + Queue Gate', shortRole: 'Hấp thụ 500K QPS trang sản phẩm', tier: 'edge', x: 11, y: 48, color: 'cyan', whatIsUsed: 'Trang chi tiết sản phẩm Flash Sale được cache tĩnh 100% ở CDN; nút Mua mở đúng giờ đồng bộ với server + Edge Rate Limiter chặn bot.', methodApplied: 'Static-Dynamic Separation + Waiting Room.', dataStructureInside: 'CDN Edge Cache + Captcha/BotID.', whyHere: 'Tách traffic xem trang (95%) khỏi traffic đặt hàng (5%) để không chạm backend trước giờ G!', tradeOffs: 'Cần cơ chế đồng bộ đồng hồ server tránh lệch giờ giữa các máy client.', failureMitigation: 'Khi hết sạch hàng, bật cờ `SOLD_OUT` ngay ở Edge/Gateway trả về lập tức trong 1ms!' },
      { id: 'fs-redis', label: 'Redis Atomic Stock Gate (Lua)', shortRole: 'Chặn 499,000 lệnh trượt trong RAM', tier: 'cache', x: 40, y: 26, color: 'amber', whatIsUsed: 'Chạy **1 Redis Lua Script nguyên tử**: kiểm tra `user_bought_set` (chống mua 2 lần) + `stock >= qty` -> trừ kho `DECRBY` và ghi `reservation_id`!', methodApplied: 'Atomic In-Memory Inventory Deduction (1 RTT, Zero Race Condition).', dataStructureInside: 'Redis String (`stock:999`) + Redis Set (`bought:999`).', whyHere: 'Redis đơn luồng xử lý 100K+ lệnh Lua/giây trên 1 key (hoặc chia 1000 suất thành 10 sub-key `stock:999:0..9` = 100 suất/shard để scale lên 1M QPS)!', tradeOffs: 'Cần cơ chế đồng bộ ngược về Redis nếu đơn bị hủy hoặc hết 10 phút chưa thanh toán.', failureMitigation: 'Nếu Redis failover mất 1-2ms dữ liệu, tầng SQL DB phía sau vẫn có ràng buộc `CHECK (stock >= 0)` làm chốt chặn cuối cùng!' },
      { id: 'fs-kafka', label: 'Order Queue (Kafka)', shortRole: 'San phẳng tải (Load Leveling)', tier: 'async', x: 42, y: 70, color: 'violet', whatIsUsed: 'Chỉ ~1,000 yêu cầu ĐÃ TRỪ KHO THÀNH CÔNG trên Redis mới được đẩy vào Kafka kèm `idempotency_key`!', methodApplied: 'Queue-Based Load Leveling + Asynchronous Order Creation.', dataStructureInside: 'Partitioned Commit Log.', whyHere: 'Biến bão 500K QPS thành dòng chảy êm đềm 1,000 đơn để SQL DB và Payment Service xử lý thong thả không bao giờ sập!', tradeOffs: 'UI hiển thị "Đang giữ suất / Đang tạo đơn..." (polling/WebSocket 1–2s) thay vì chờ đồng bộ.', failureMitigation: 'Dead-Letter Queue + Replay an toàn nhờ Idempotency Key.' },
      { id: 'fs-db', label: 'SQL Order DB + Payment', shortRole: 'ACID Source of Truth', tier: 'storage', x: 78, y: 36, color: 'emerald', whatIsUsed: 'PostgreSQL / MySQL lưu đơn hàng ACID với `UNIQUE(user_id, campaign_id)` và cập nhật `UPDATE inventory SET stock = stock - 1 WHERE id = ? AND stock >= 1`!', methodApplied: 'Optimistic Concurrency Control + Unique Constraint Idempotency.', dataStructureInside: 'B-Tree Index + WAL ACID Transaction.', whyHere: 'Đảm bảo kể cả message bị Kafka gửi lại 2 lần (At-Least-Once), DB vẫn KHÔNG BAO GIỜ tạo 2 đơn hay trừ âm kho!', tradeOffs: 'Throughput thấp hơn Redis nhưng chỉ phải gánh đúng 1,000 người thắng cuộc.', failureMitigation: 'Transactional Outbox để phát sự kiện thanh toán đồng nhất với DB.' },
      { id: 'fs-ttl', label: 'Delayed Timeout Sweeper', shortRole: 'Hoàn kho sau 10 phút chưa trả tiền', tier: 'service', x: 78, y: 74, color: 'rose', whatIsUsed: 'Delayed Queue kiểm tra đơn hàng sau đúng 10 phút: nếu trạng thái vẫn là `PENDING_PAYMENT` -> hủy đơn trong DB và `INCRBY` hoàn kho lại Redis!', methodApplied: 'Saga Compensating Transaction (Hoàn tác khi quá hạn).', dataStructureInside: 'Delayed Queue / Redis ZSET theo `expireAt`.', whyHere: 'Chống đối thủ tạo 1,000 đơn ảo giữ hết hàng mà không thanh toán!', tradeOffs: 'Cần lock ngắn/CAS (`WHERE status = "PENDING"`) để tránh race condition khi user vừa bấm trả tiền đúng giây thứ 599!', failureMitigation: 'Idempotent compensation job chạy định kỳ quét lại các đơn treo.' },
    ],
    edges: [
      { from: 'fs-cdn', to: 'fs-redis', label: 'Buy Req (Lua)' },
      { from: 'fs-redis', to: 'fs-kafka', label: 'Only 1,000 Winners', async: true },
      { from: 'fs-kafka', to: 'fs-db', label: 'Create Order (ACID)' },
      { from: 'fs-db', to: 'fs-ttl', label: '10m Expiry Check', async: true },
      { from: 'fs-ttl', to: 'fs-redis', label: 'Restock if Unpaid', async: true },
    ],
    capacity: { dauMillions: 20, writesPerUserPerDay: 5, readWriteRatio: 50, payloadBytes: 512, retentionYears: 3, notes: 'Thách thức không nằm ở tổng dung lượng đĩa mà ở **Burst Spike tập trung vào 1 Hot Row duy nhất** trong 5 giây đầu giờ G!' },
    scenarios: [
      {
        id: 'sd47-q1',
        question: 'Tại sao câu SQL `UPDATE products SET stock = stock - 1 WHERE id = 999 AND stock >= 1` lại an toàn hơn việc `SELECT stock` ra app rồi mới `UPDATE`?',
        context: 'Kiến thức nền tảng về Concurrency Control trong Database.',
        options: [
          { id: 'a', label: 'Vì điều kiện `AND stock >= 1` được đánh giá nguyên tử ngay bên trong Row Lock của lệnh UPDATE (Atomic Compare-And-Swap), triệt tiêu lỗi Lost Update / TOCTOU.', isBest: true, critique: 'CHUẨN 100%! `SELECT` rồi `UPDATE` dính lỗi Time-Of-Check-To-Time-Of-Use (2 luồng cùng thấy `stock = 1` và cùng trừ xuống `-1`)!' },
          { id: 'b', label: 'Vì `UPDATE` không bao giờ khóa dòng trong SQL.', isBest: false, critique: 'Ngược lại! `UPDATE` đặt exclusive row lock nguyên tử lên dòng `id = 999`.' },
        ],
      },
    ],
    deepDiveChecklist: [
      { topic: 'Chống bán âm kho (Zero Overselling)', whatToMention: 'Redis Lua Script nguyên tử ở tầng ngoài + SQL `WHERE stock >= qty` chốt chặn cuối.', pattern: 'Multi-Layer Atomicity' },
      { topic: 'Xử lý Hot Key 1M QPS', whatToMention: 'Stock Splitting: chia kho 1,000 cái thành 10 bucket Redis (`stock:999:0..9` = 100 cái/shard).', pattern: 'Key Sharding' },
      { topic: 'Chống giữ hàng ảo không trả tiền', whatToMention: 'Delayed Timeout Sweeper + Saga Restock kèm CAS trạng thái đơn hàng.', pattern: 'Compensating Saga' },
    ],
  },
  {
    id: 'sd-distributed-job-scheduler',
    number: 48,
    track: 'system-design',
    topic: 'Distributed Infrastructure',
    title: 'Distributed Job Scheduler & Delayed Queue',
    subtitle: 'Lập lịch 10 triệu tác vụ định kỳ / trễ hạn đảm bảo không mất job & không chạy trùng (Lease + Fencing)',
    difficulty: 'Hard',
    companies: ['Google', 'Uber', 'Temporal', 'Airbnb'],
    primaryPattern: 'Partitioned Time-Bucket Polling + Lease/Heartbeat + Fencing Token + Idempotency',
    techniques: ['Time-Bucket Sharding', 'Worker Lease & Heartbeat', 'Fencing Token (Monotonic Epoch)', 'At-Least-Once + Idempotent Worker'],
    estimatedMinutes: 45,
    scaleTarget: '10M Scheduled Jobs • 50K Executions/sec • < 2s Trigger Jitter',
    description:
      'Thiết kế hệ thống hẹn giờ & chạy tác vụ nền phân tán (tương tự AWS EventBridge Scheduler / Temporal / Delayed Queue): người dùng đăng ký chạy 1 job tại thời điểm `run_at` hoặc theo lịch cron. Phải chịu được worker crash giữa chừng mà không mất job và không chạy trùng gây hỏng dữ liệu!',
    functionalReqs: [
      'Tạo, hủy và cập nhật job chạy 1 lần tại `run_at` hoặc lặp theo cron.',
      'Tự động retry có backoff khi job thất bại và đẩy vào Dead-Letter Queue sau N lần.',
    ],
    nonFunctionalReqs: [
      'Độ lệch thời gian kích hoạt (trigger jitter) < 2 giây.',
      'High Availability: không được có Single Point of Failure ở Scheduler Master.',
    ],
    signals: [
      { trigger: 'Hàng triệu job đến hạn mỗi phút — làm sao nhiều Scheduler cùng lấy job mà KHÔNG tranh nhau chạy trùng?', meaning: 'Không thể dùng 1 bảng SQL quét `SELECT * WHERE run_at <= NOW()` liên tục -> phân mảnh theo **(shard_id, minute_bucket)** + cơ chế **Lease (thuê quyền chạy có hạn)**!', leadsTo: 'Time-Bucketed DB + Lease/Heartbeat + Fencing Token chống Split-Brain' },
    ],
    nodes: [
      { id: 'js-api', label: 'Job Control API', shortRole: 'CRUD + Cron Parser', tier: 'service', x: 11, y: 48, color: 'cyan', whatIsUsed: 'Nhận yêu cầu đăng ký job, tính sẵn `next_run_at`, gắn `shard_id = hash(job_id) % K` và lưu vào Job Store.', methodApplied: 'Write-Time Sharding.', dataStructureInside: 'Cron Expression Next-Tick Calculator.', whyHere: 'Trải đều 10 triệu job vào `K` shard độc lập để nhiều Scheduler cùng kéo song song không khóa lẫn nhau.', tradeOffs: 'Job cron lặp cần tạo bản ghi chu kỳ tiếp theo nguyên tử khi hoàn tất.', failureMitigation: 'Idempotency key trên API tạo job tránh client tạo trùng khi mạng lag.' },
      { id: 'js-db', label: 'Time-Bucketed Job Store', shortRole: 'Sharded Postgres / Cassandra', tier: 'storage', x: 38, y: 26, color: 'violet', whatIsUsed: 'Đánh chỉ mục theo `(shard_id, run_at_minute, status)` — mỗi truy vấn chỉ quét ĐÚNG 1 phút hiện tại của 1 shard!', methodApplied: 'Time-Bucket Indexing + Optimistic Lease Claim (`UPDATE ... SET lease_until = NOW()+30s, epoch = epoch+1`).', dataStructureInside: 'Composite B-Tree / LSM-Tree Time Bucket.', whyHere: 'Tránh full table scan trên 100 triệu job nằm ở tương lai xa!', tradeOffs: 'Cần dọn dẹp (archive) các bucket quá khứ sau khi xong.', failureMitigation: 'Multi-AZ Replication + chỉ mục riêng cho job bị quá hạn lease (`lease_until < NOW()`).' },
      { id: 'js-poller', label: 'Coordinator / Poller Fleet', shortRole: 'Consistent Hash Shard Owners', tier: 'edge', x: 40, y: 68, color: 'amber', whatIsUsed: 'Mỗi Poller sở hữu một tập shard (gán qua Etcd/ZooKeeper), mỗi giây kéo trước job sắp đến hạn trong 5 giây tới rồi đẩy sang Queue!', methodApplied: 'Shard Ownership + Lookahead Prefetching.', dataStructureInside: 'In-Memory Timing Wheel cho 5 giây sắp tới.', whyHere: 'Không có Single Master — thêm Poller là tự động gánh thêm shard!', tradeOffs: 'Khi 1 Poller chết, Etcd tái cân bằng shard trong 5–10 giây.', failureMitigation: 'Etcd TTL Lease phát hiện Poller chết tức thì.' },
      { id: 'js-queue', label: 'Execution Queue (Kafka / SQS)', shortRole: 'Buffered Dispatch + DLQ', tier: 'async', x: 72, y: 48, color: 'emerald', whatIsUsed: 'Đệm các job đã đến giờ chạy (kèm `job_id` + `fencing_token`) để Worker Fleet kéo xử lý theo năng lực thực tế.', methodApplied: 'Decoupled Dispatch + Dead-Letter Queue.', dataStructureInside: 'Partitioned Queue + Retry Topics.', whyHere: 'Tách tốc độ kích hoạt (trigger) khỏi tốc độ thực thi (execution) — job chậm không làm trễ đồng hồ lập lịch!', tradeOffs: 'Phải chấp nhận At-Least-Once delivery -> Worker bắt buộc phải Idempotent.', failureMitigation: 'Backpressure tự động scale Worker theo chiều dài queue.' },
      { id: 'js-worker', label: 'Stateless Worker Fleet', shortRole: 'Heartbeat Lease + Fencing', tier: 'service', x: 88, y: 24, color: 'rose', whatIsUsed: 'Worker chạy job, gia hạn `heartbeat` mỗi 10s; khi ghi kết quả luôn gửi kèm **`fencing_token`** (epoch tăng dần) để chặn worker zombie!', methodApplied: 'Heartbeat Lease Renewal + Fencing Token (Martin Kleppmann).', dataStructureInside: 'Bounded Concurrency Pool (chính là bài LLD #33!).', whyHere: 'Nếu Worker A bị đứng GC pause 40s (hết lease), Worker B đã nhận job với `epoch = 2`; khi Worker A tỉnh dậy gửi ghi với `epoch = 1` sẽ bị Storage bác bỏ ngay lập tức!', tradeOffs: 'Hệ thống đích phải kiểm tra `epoch >= current_epoch` hoặc hỗ trợ Idempotency Key.', failureMitigation: 'Graceful SIGTERM drain + Auto-reclaim sau khi hết lease.' },
    ],
    edges: [
      { from: 'js-api', to: 'js-db', label: 'Persist Job' },
      { from: 'js-poller', to: 'js-db', label: 'Claim Lease (5s)' },
      { from: 'js-poller', to: 'js-queue', label: 'Dispatch + Epoch', async: true },
      { from: 'js-queue', to: 'js-worker', label: 'Execute Job' },
      { from: 'js-worker', to: 'js-db', label: 'Heartbeat / Done' },
    ],
    capacity: { dauMillions: 10, writesPerUserPerDay: 5, readWriteRatio: 4, payloadBytes: 512, retentionYears: 1, notes: 'Với 50K job/s và 64 shard, mỗi shard chỉ phải kéo ~780 job/giây — nằm gọn trong năng lực của 1 node DB!' },
    scenarios: [
      {
        id: 'sd48-q1',
        question: 'Worker A lấy job thanh toán (lease 30s) rồi bị treo mạng/GC 45 giây. Hệ thống cấp lại job cho Worker B. Giây thứ 46 Worker A tỉnh dậy và chạy nốt! Làm sao chặn Worker A ghi đè dữ liệu?',
        context: 'Tình huống Split-Brain Zombie Worker kinh điển trong Distributed Systems.',
        options: [
          { id: 'a', label: 'Mỗi lần cấp lease, Scheduler tăng một **Fencing Token** đơn điệu (`epoch = 1 -> 2`). Storage / Payment chỉ chấp nhận thao tác có `token >= lastSeenToken` và từ chối Worker A (`1 < 2`)!', isBest: true, critique: 'ĐẲNG CẤP STAFF ENGINEER! Fencing Token là lời giải toán học duy nhất chống lại Garbage Collection Pause / Network Delay trong hệ thống phân tán!' },
          { id: 'b', label: 'Tăng thời gian lease lên 10 phút.', isBest: false, critique: 'Chỉ làm chậm thời gian phát hiện worker chết thật sự mà KHÔNG giải quyết bản chất race condition khi quá 10 phút.' },
        ],
      },
    ],
    deepDiveChecklist: [
      { topic: 'Chống quét bảng lớn', whatToMention: 'Time-Bucket Partitioning `(shard_id, run_at_minute)` + Lookahead Timing Wheel.', pattern: 'Time-Bucket Sharding' },
      { topic: 'Phát hiện Worker chết giữa chừng', whatToMention: 'Lease + Heartbeat định kỳ; hết lease chưa xong -> tự động reclaim cho worker khác.', pattern: 'Lease / Heartbeat' },
      { topic: 'Chống Zombie Worker', whatToMention: 'Monotonic Fencing Token + Idempotent Execution.', pattern: 'Fencing Token' },
    ],
  },
  {
    id: 'sd-video-streaming',
    number: 49,
    track: 'system-design',
    topic: 'Media & CDN',
    title: 'Global Video Streaming (YouTube / Netflix)',
    subtitle: 'Upload nối tiếp file GB, DAG Transcoding đa độ phân giải HLS/DASH & Multi-Tier CDN',
    difficulty: 'Hard',
    companies: ['Google (YouTube)', 'Netflix', 'ByteDance (TikTok)', 'Meta'],
    primaryPattern: 'Presigned Chunked Upload + DAG Transcoding Pipeline + Adaptive Bitrate (ABR) CDN',
    techniques: ['Presigned S3 Multipart Upload', 'DAG Chunk Transcoding', 'HLS / DASH Adaptive Bitrate', 'Multi-Tier Edge CDN (Open Connect)'],
    estimatedMinutes: 45,
    scaleTarget: '500M DAU • 5M Concurrent Streams • 500 Hours Uploaded/min',
    description:
      'Thiết kế nền tảng xem và đăng tải video toàn cầu. Video gốc 4GB tải lên phải tự động chia nhỏ, chuyển mã (transcode) song song sang nhiều độ phân giải (`360p, 720p, 1080p, 4K`) và phát mượt không giật khi người xem đổi từ Wi-Fi sang 4G!',
    functionalReqs: [
      'Upload video dung lượng lớn có thể tạm dừng / nối tiếp khi rớt mạng (Resumable Chunked Upload).',
      'Phát video thích ứng băng thông mạng (Adaptive Bitrate Streaming) với thời gian khởi chạy < 1.5s.',
    ],
    nonFunctionalReqs: [
      'Băng thông tải xuống cực khổng lồ (hàng chục Terabits/giây) -> 95%+ lưu lượng PHẢI phục vụ từ CDN gần người dùng!',
      'Độ bền dữ liệu video 99.999999999% (11 số 9).',
    ],
    signals: [
      { trigger: 'Video 4GB upload qua API Server sẽ nghẽn sạch RAM/băng thông Backend', meaning: 'Client upload trực tiếp từng mảnh (chunk 10MB) lên Object Storage qua **Presigned URL**!', leadsTo: 'Direct-to-S3 Resumable Upload + DAG Transcoding chia theo GOP segment + HLS/DASH trên CDN' },
    ],
    nodes: [
      { id: 'vs-client', label: 'Creator & Viewer Apps', shortRole: 'Chunk Uploader & ABR Player', tier: 'client', x: 10, y: 48, color: 'cyan', whatIsUsed: 'Player đọc file manifest `.m3u8` (HLS) / `.mpd` (DASH) và tự chọn phân đoạn 4 giây ở chất lượng phù hợp tốc độ mạng hiện tại!', methodApplied: 'Adaptive Bitrate Streaming (ABR).', dataStructureInside: 'Client Buffer + Bandwidth Moving Average.', whyHere: 'Khi mạng yếu xuống 4G, player tự hạ từ 1080p xuống 480p ở đúng đoạn 4 giây tiếp theo mà không bị đứng hình!', tradeOffs: 'Lưu trữ nhiều bản encode (360p/720p/1080p/AV1/H.264) tốn thêm ~3x đĩa nhưng tối ưu trải nghiệm xem.', failureMitigation: 'Resumable upload chỉ gửi lại đúng mảnh chunk bị rớt dựa trên checksum MD5/ETag.' },
      { id: 'vs-api', label: 'Video Metadata Service', shortRole: 'Presigned URLs & State', tier: 'service', x: 36, y: 20, color: 'emerald', whatIsUsed: 'Cấp **Presigned S3 URLs** cho từng chunk và quản lý trạng thái video (`UPLOADING -> PROCESSING -> READY`).', methodApplied: 'Control Plane vs Data Plane Separation.', dataStructureInside: 'Metadata SQL DB + Upload Session State.', whyHere: 'Tách luồng file nặng (GB) ra khỏi API Server giúp API Server nhẹ tênh, chỉ xử lý JSON vài KB!', tradeOffs: 'Phải verify chữ ký và giới hạn kích thước file trong Presigned Policy.', failureMitigation: 'Stateless multi-AZ fleet.' },
      { id: 'vs-s3', label: 'Raw & Encoded Object Storage', shortRole: 'Amazon S3 / GCS', tier: 'storage', x: 40, y: 62, color: 'violet', whatIsUsed: 'Lưu file gốc (Raw Bucket) và các phân đoạn `.ts / .m4s` đã chuyển mã + thumbnail.', methodApplied: 'Blob Offloading + Event-Driven Trigger.', dataStructureInside: 'Erasure-Coded Distributed Object Store.', whyHere: 'Rẻ, mở rộng vô hạn tới Exabyte và tự bắn sự kiện khi upload xong chunk cuối!', tradeOffs: 'Độ trễ đọc trực tiếp từ Origin cao -> không bao giờ để viewer đọc thẳng từ S3.', failureMitigation: 'Cross-Region Replication + Lifecycle Policy chuyển video ít xem sang Cold Storage.' },
      { id: 'vs-dag', label: 'DAG Transcoding Pipeline', shortRole: 'Split -> Parallel Encode -> Merge', tier: 'async', x: 74, y: 24, color: 'amber', whatIsUsed: 'Cắt video 1 tiếng thành 900 đoạn 4 giây (GOP) -> phân tán cho **hàng trăm worker mã hóa SONG SONG** bằng FFmpeg -> ghép manifest!', methodApplied: 'DAG Parallel Map-Reduce Transcoding (chính là Topological Sort DAG #4!).', dataStructureInside: 'Task DAG (`Split -> [Encode 360p, 720p, 1080p, Thumbnail, Moderation] -> Publish`).', whyHere: 'Biến thời gian xử lý video 1 tiếng từ 2 giờ xuống còn **dưới 2 phút** nhờ song song hóa theo từng đoạn GOP!', tradeOffs: 'Chi phí CPU/GPU transcoding cao -> chỉ encode 4K/AV1 cho các video vượt ngưỡng lượt xem (Popular-Tier Encoding)!', failureMitigation: 'Nếu 1 worker crash ở đoạn #42, chỉ chạy lại ĐÚNG đoạn #42 nhờ tính độc lập từng mảnh!' },
      { id: 'vs-cdn', label: 'Global Multi-Tier CDN', shortRole: 'Edge PoPs / ISP Open Connect', tier: 'edge', x: 76, y: 68, color: 'rose', whatIsUsed: 'Đặt máy chủ cache ngay tại các nhà mạng ISP (như Netflix Open Connect) chứa 20% video hot chiếm 80% lưu lượng toàn cầu.', methodApplied: 'Multi-Tier Edge Caching + Predictive Pre-Warming (đẩy phim mới ra ISP vào 3h sáng!).', dataStructureInside: 'SSD Edge Cache + LRU/LFU + Origin Shield.', whyHere: 'Giảm >95% băng thông đường trục quốc tế và hạ latency phát khung hình đầu tiên xuống < 100ms!', tradeOffs: 'Video đuôi dài (long-tail ít người xem) bị cache miss -> đi qua Origin Shield gom request về S3.', failureMitigation: 'DNS Geo-steering tự chuyển hướng sang PoP lân cận nếu 1 Edge PoP quá tải.' },
    ],
    edges: [
      { from: 'vs-client', to: 'vs-api', label: 'Get Presigned URL' },
      { from: 'vs-client', to: 'vs-s3', label: 'Direct Chunk Upload' },
      { from: 'vs-s3', to: 'vs-dag', label: 'Parallel Transcode', async: true },
      { from: 'vs-dag', to: 'vs-s3', label: 'Write HLS Segments', async: true },
      { from: 'vs-s3', to: 'vs-cdn', label: 'Origin Fill' },
      { from: 'vs-cdn', to: 'vs-client', label: 'ABR Video Stream' },
    ],
    capacity: { dauMillions: 500, writesPerUserPerDay: 1, readWriteRatio: 100, payloadBytes: 2048, retentionYears: 5, notes: '500 giờ video tải lên/phút × nhiều độ phân giải tạo ra hàng Petabyte mỗi tuần; 95% lưu lượng đọc đi hoàn toàn qua Edge CDN!' },
    scenarios: [
      {
        id: 'sd49-q1',
        question: 'Tại sao YouTube không mã hóa toàn bộ một video dài 2 tiếng trên 1 máy chủ duy nhất mà lại cắt thành từng đoạn nhỏ 4–10 giây (GOP) rồi chạy DAG song song?',
        context: 'Kiến trúc Transcoding Pipeline ở quy mô Big Tech.',
        options: [
          { id: 'a', label: 'Giảm độ trễ xử lý từ hàng giờ xuống vài phút nhờ song song hóa ngang, hỗ trợ Adaptive Bitrate theo từng đoạn 4s, và nếu 1 máy lỗi chỉ cần retry đúng 1 đoạn nhỏ!', isBest: true, critique: 'CHÍNH XÁC 100%! Fault isolation + Parallel speedup + ABR chunking là 3 lợi ích đồng thời của GOP-level DAG Transcoding!' },
          { id: 'b', label: 'Vì FFmpeg không đọc được file lớn hơn 100MB.', isBest: false, critique: 'FFmpeg đọc được file hàng chục GB; lý do là latency song song và khả năng chịu lỗi từng mảnh.' },
        ],
      },
    ],
    deepDiveChecklist: [
      { topic: 'Upload file GB không nghẽn API', whatToMention: 'Presigned S3 Multipart Resumable Upload với chunk checksum.', pattern: 'Direct-to-Storage Upload' },
      { topic: 'Tốc độ xử lý & chịu lỗi Transcode', whatToMention: 'Cắt theo GOP -> DAG Worker mã hóa song song -> sinh HLS/DASH manifest.', pattern: 'DAG Parallel Pipeline' },
      { topic: 'Tối ưu chi phí & băng thông xem', whatToMention: 'Multi-tier CDN + Origin Shield + chỉ encode 4K/AV1 cho video hot.', pattern: 'Edge Offloading' },
    ],
  },
  {
    id: 'sd-search-autocomplete',
    number: 50,
    track: 'system-design',
    topic: 'Search & Indexing',
    title: 'Search Autocomplete & Typeahead (Google Suggest)',
    subtitle: 'Gợi ý Top-5 từ khóa tìm kiếm trong < 50ms ở quy mô 200,000 QPS bằng Sharded Top-K Trie',
    difficulty: 'Medium',
    companies: ['Google', 'Shopee', 'Amazon', 'Airbnb'],
    primaryPattern: 'Precomputed Top-K Cached Trie + Prefix Sharding + Offline Log Aggregation',
    techniques: ['Cached Top-K per Trie Node (O(P))', 'Range-Based Prefix Sharding', 'Offline MapReduce/Spark Aggregation', 'Client Debounce + Browser Cache'],
    estimatedMinutes: 40,
    scaleTarget: '100M DAU • 200K Keystroke QPS • p99 < 50ms',
    description:
      'Thiết kế thanh gợi ý tìm kiếm (Search Typeahead): mỗi khi người dùng gõ từng chữ (`"i"`, `"ip"`, `"iph"`, `"ipho"`), hệ thống phải trả về **Top 5 từ khóa phổ biến nhất** bắt đầu bằng tiền tố đó trong `< 50ms` (nhanh hơn tốc độ gõ phím của con người)!',
    functionalReqs: [
      'Trả về Top 5 gợi ý xếp theo độ phổ biến gần đây (frequency + recency decay).',
      'Lọc bỏ từ khóa vi phạm / nhạy cảm trước khi xuất hiện trên gợi ý.',
    ],
    nonFunctionalReqs: [
      'Độ trễ cực thấp p99 < 50ms — chậm hơn 100ms người dùng sẽ thấy giật lag!',
      'Không cần cập nhật real-time từng giây (cập nhật Trie mỗi 15–60 phút hoặc hàng ngày qua pipeline offline là đủ).',
    ],
    signals: [
      { trigger: 'Phải trả về Top-5 cho tiền tố `P` trong `< 50ms` trên 1 tỷ từ khóa', meaning: 'Duyệt DFS toàn bộ cây con dưới chữ `"a"` (100 triệu nút) sẽ mất nhiều giây -> **Lưu sẵn Top-5 tại NGAY MỖI NÚT của Trie** để tra cứu chỉ tốn **O(length of prefix) ≈ O(1)**!', leadsTo: 'Offline-built Immutable Top-K Trie + Prefix Sharding + Client Debounce' },
    ],
    nodes: [
      { id: 'sa-client', label: 'Search Box (Client)', shortRole: 'Debounce + Local Cache', tier: 'client', x: 10, y: 48, color: 'cyan', whatIsUsed: 'Áp dụng **Debounce 150ms** (bài LLD #37!), hủy request cũ bằng `AbortController`, và cache gợi ý theo prefix trên trình duyệt (với `Cache-Control: max-age=3600`).', methodApplied: 'Client-Side Debouncing & HTTP Caching.', dataStructureInside: 'Browser Cache / In-Memory Prefix Map.', whyHere: 'Cắt giảm ngay 60–70% lưu lượng phím gõ dư thừa trước khi chạm mạng!', tradeOffs: 'Debounce quá dài (>300ms) tạo cảm giác chậm -> 100–150ms là điểm ngọt.', failureMitigation: 'Nếu API timeout > 150ms thì im lặng bỏ qua, không chặn user nhấn Enter tìm kiếm!' },
      { id: 'sa-cdn', label: 'CDN / Edge Prefix Cache', shortRole: 'Cache Top 1–3 Ký tự Siêu Nóng', tier: 'edge', x: 35, y: 48, color: 'emerald', whatIsUsed: 'Cache cứng kết quả cho các tiền tố cực ngắn 1–3 ký tự (`"a"`, `"ip"`, `"gi"` — chiếm >50% tổng traffic toàn cầu!).', methodApplied: 'Hot-Prefix Edge Caching.', dataStructureInside: 'Edge KV Cache với TTL 15–60 phút.', whyHere: 'Số lượng tiền tố 1–2 chữ cái chỉ có `26 + 676 = 702` khóa -> nhét gọn vào RAM Edge phục vụ trong 5ms!', tradeOffs: 'Không cá nhân hóa theo từng user ở tầng CDN (muốn cá nhân hóa thì trộn lịch sử tìm kiếm cá nhân ngay ở Client!).', failureMitigation: 'Stale-While-Revalidate phục vụ bản cũ nếu Origin đang tái tạo.' },
      { id: 'sa-trie', label: 'Sharded Trie Servers (In-RAM)', shortRole: 'Read-Only Top-K Trie (O(P))', tier: 'cache', x: 66, y: 26, color: 'amber', whatIsUsed: 'Mỗi nút Trie lưu sẵn `top5 = [w1..w5]` và **chỉ đọc (Immutable)**! Toàn bộ cây Trie được chia mảnh theo dải tiền tố (`"a–c"`, `"d–h"`, `"s–sa"`, `"sb–sz"` tùy mật độ lịch sử)!', methodApplied: 'Precomputed Top-K Trie (nâng cấp từ bài DSA #6!) + Data-Skew Prefix Sharding.', dataStructureInside: 'Compressed Radix Trie với `topK[5]` tại mỗi nút — truy vấn `O(P)` tuyệt đối, ZERO DFS!', whyHere: 'Không cho phép ghi trực tiếp lên Trie đang phục vụ -> không cần Lock, 100% lock-free read siêu tốc!', tradeOffs: 'Tốn thêm RAM lưu mảng 5 chuỗi tại mỗi nút (nhưng giới hạn độ dài prefix <= 50 ký tự nên cực nhỏ, vài chục GB!).', failureMitigation: 'Blue-Green Swap: nạp snapshot Trie mới vào RAM rồi đổi con trỏ nguyên tử không downtime!' },
      { id: 'sa-log', label: 'Search Log Pipeline (Kafka + Spark)', shortRole: 'Offline Top-K Aggregation', tier: 'async', x: 66, y: 72, color: 'violet', whatIsUsed: 'Ghi nhận log tìm kiếm (lấy mẫu 1% để tiết kiệm chi phí), Spark/MapReduce tổng hợp tần suất theo tuần có suy giảm thời gian (Time Decay), lọc từ cấm, rồi build sẵn Snapshot Trie mới!', methodApplied: 'Offline Batch Aggregation + Sampling + Filter Pipeline.', dataStructureInside: 'Aggregated Frequency Table + Serialization Snapshot.', whyHere: 'Tách biệt hoàn toàn đường Ghi/Thống kê nặng khỏi đường Đọc 200K QPS siêu nhạy latency!', tradeOffs: 'Xu hướng mới (breaking news) trễ 15 phút (có thể bổ sung 1 luồng Flink Trending nhỏ để trộn nếu cần real-time).', failureMitigation: 'Nếu batch job lỗi, Trie Servers vẫn tiếp tục phục vụ snapshot ổn định trước đó!' },
    ],
    edges: [
      { from: 'sa-client', to: 'sa-cdn', label: 'Debounced GET ?q=iph' },
      { from: 'sa-cdn', to: 'sa-trie', label: 'Cache Miss (Route by Prefix)' },
      { from: 'sa-log', to: 'sa-trie', label: 'Swap Immutable Snapshot', async: true },
    ],
    capacity: { dauMillions: 100, writesPerUserPerDay: 10, readWriteRatio: 20, payloadBytes: 256, retentionYears: 1, notes: 'Trung bình mỗi truy vấn tìm kiếm gõ 6 ký tự (sau debounce ~3 request) -> 100M × 10 × 3 / 86400 ≈ 35K avg QPS, Peak ~100K–200K QPS!' },
    scenarios: [
      {
        id: 'sd50-q1',
        question: 'Tại sao ta KHÔNG cập nhật trực tiếp vào cây Trie đang chạy mỗi khi có 1 người bấm tìm kiếm, mà lại gom log xây Snapshot Trie mới ở Offline rồi hoán đổi (Swap)?',
        context: 'Thiết kế Lock-Free Read Path cho hệ thống độ trễ < 50ms.',
        options: [
          { id: 'a', label: 'Vì ghi trực tiếp ở 200K QPS gây Lock Contention nặng trên nút gốc & phải tính lại Top-K dọc đường đi làm sập p99 latency — trong khi gợi ý tìm kiếm không cần phản ánh từng cú click trong 1ms!', isBest: true, critique: 'CHUẨN SENIOR! Biến Trie thành cấu trúc **Immutable Read-Only + Atomic Pointer Swap** giúp đạt 100% Lock-Free Read, siêu nhanh và cực dễ rollback nếu dữ liệu bẩn!' },
          { id: 'b', label: 'Vì cây Trie không hỗ trợ thao tác `insert`.', isBest: false, critique: 'Trie hỗ trợ `insert` bình thường (như bài DSA #6), lý do là tránh tranh chấp khóa (lock contention) ở tốc độ 200K QPS!' },
        ],
      },
    ],
    deepDiveChecklist: [
      { topic: 'Hạ độ phức tạp Query xuống O(P)', whatToMention: 'Cache sẵn mảng Top-5 tại mỗi TrieNode -> không bao giờ DFS khi phục vụ request!', pattern: 'Precomputed Top-K' },
      { topic: 'Chống lệch Shard theo chữ cái', whatToMention: 'Không chia cứng A-Z đều nhau (chữ `S`, `C` dày gấp 20 lần chữ `X`, `Z`) -> Shard động theo mật độ dữ liệu (`sa-sm`, `sn-sz`).', pattern: 'Adaptive Prefix Sharding' },
      { topic: 'Cập nhật không gián đoạn', whatToMention: 'Offline Spark Aggregation + Sampling + Filter từ cấm + Atomic Snapshot Swap.', pattern: 'Immutable Read-Only Index' },
    ],
  },
];
