import type { SystemDesignProblem } from '../types';

export const AI_SYSTEM_DESIGN_PART2: SystemDesignProblem[] = [
  {
    id: 'ai-sd-distributed-training',
    number: 96,
    track: 'ai-system-design',
    topic: 'Distributed ML Training',
    title: 'Distributed LLM Pre-Training Cluster (1,024 GPUs)',
    subtitle: 'Thiết kế cụm huấn luyện mô hình 70B+ với 3D Parallelism (TP/PP/FSDP), Async Checkpointing & Xử lý GPU Chết',
    difficulty: 'Hard',
    companies: ['OpenAI', 'Meta AI', 'Google DeepMind', 'xAI'],
    primaryPattern: '3D Parallelism (Intra-Node Tensor + Inter-Node Pipeline/FSDP) + Async Non-Blocking Checkpointing',
    techniques: ['Tensor Parallelism (NVLink)', 'FSDP / ZeRO-3 Sharding', 'Activation Checkpointing', 'Async In-Memory Checkpointing', 'Hot-Spare Straggler Swap'],
    estimatedMinutes: 50,
    scaleTarget: '1,024 H100 GPUs • 70B–405B Params • 15T Tokens • >50% MFU',
    description:
      'Huấn luyện Llama-3 70B trên 15 nghìn tỷ token kéo dài nhiều tuần trên 1,024 GPU! Với 1,024 GPU, **trung bình cứ mỗi vài giờ lại có 1 GPU bị lỗi phần cứng (ECC memory error / NVLink drop)**! Nếu mỗi lần 1 GPU chết mà cả cụm phải dừng lại mất 30 phút nạp lại checkpoint, bạn sẽ mất hàng triệu USD tiền thuê GPU!',
    functionalReqs: [
      'Chia tải mô hình 70B+ không thể vừa 1 GPU (cần ~1.1 TB bộ nhớ cho weights + grads + AdamW states!) lên 1,024 GPU.',
      'Tự động phát hiện GPU lỗi / chậm (Straggler), thay bằng Hot-Spare và khôi phục trong < 2 phút!',
    ],
    nonFunctionalReqs: [
      'Đạt MFU (Model FLOPs Utilization) > 45–55% bằng cách chồng lấn tính toán và truyền thông mạng (Overlap Comm & Compute).',
      'Checkpoint đồng bộ không được làm dừng GPU tính toán hàng chục phút!',
    ],
    signals: [
      { trigger: '1 GPU có 80GB HBM nhưng train 70B cần >1,120 GB + băng thông NVLink nội bộ node (900 GB/s) nhanh gấp 10× InfiniBand giữa các node!', meaning: 'Đặt **Tensor Parallelism (TP=8)** (giao tiếp siêu dày All-Reduce mỗi tầng) BÊN TRONG 1 node 8-GPU NVLink; đặt **FSDP/ZeRO & Pipeline Parallelism** đi qua mạng InfiniBand giữa các node!', leadsTo: '3D Parallelism Topology Mapping + Async Checkpointing + Elastic Hot-Spare Recovery' },
    ],
    nodes: [
      { id: 'tr-data', label: 'Streaming Data Loader (S3/Lustre)', shortRole: 'Deterministic Shuffled Shards', tier: 'storage', x: 10, y: 48, color: 'cyan', whatIsUsed: 'Đọc dữ liệu đã pre-tokenize (`.bin` / WebDataset) theo shard song song kèm **Deterministic Seed & Offset**, đảm bảo khi resume từ checkpoint không bao giờ lặp lại dữ liệu cũ!', methodApplied: 'Resumable Deterministic Data Streaming + Prefetching.', dataStructureInside: 'Memory-Mapped Token Shards + Global Step Cursor.', whyHere: 'Tránh GPU 40,000 USD ngồi đợi đọc đĩa cứng (I/O Starvation)!', tradeOffs: 'Cần hệ thống file song song hiệu năng cao (Lustre / GPFS / S3 Express).', failureMitigation: 'Local NVMe cache trên từng node.' },
      { id: 'tr-tp', label: 'Intra-Node Tensor Parallel (8× GPU)', shortRole: 'NVLink 900 GB/s (All-Reduce)', tier: 'service', x: 40, y: 24, color: 'emerald', whatIsUsed: 'Cắt dọc từng ma trận Attention & MLP ra 8 GPU **trong CÙNG 1 máy chủ vật lý** nối nhau bằng NVLink/NVSwitch 900 GB/s!', methodApplied: 'Megatron-LM Tensor Parallelism (`TP = 8`) + Sequence Parallelism.', dataStructureInside: 'Column-Parallel & Row-Parallel Linear Shards.', whyHere: 'TP cần đồng bộ `All-Reduce` **2 lần ở MỖI tầng Transformer** -> chỉ chịu nổi khi chạy trên NVLink nội bộ node, tuyệt đối không kéo TP sang node khác!', tradeOffs: 'Chỉ scale được tối đa bằng số GPU trong 1 node (8 GPU).', failureMitigation: 'Cả 1 node 8-GPU là 1 đơn vị thay thế khi có lỗi phần cứng.' },
      { id: 'tr-fsdp', label: 'Inter-Node FSDP / Pipeline (InfiniBand)', shortRole: 'ZeRO-3 Sharded AdamW + RDMA', tier: 'cache', x: 42, y: 70, color: 'amber', whatIsUsed: 'Phân mảnh **Weights + Gradients + AdamW Optimizer States (`m, v` bài #66!)** ra 128 node qua mạng **InfiniBand 400Gbps RDMA**; gọi `All-Gather` trọng số từng tầng ngay trước lúc tính rồi giải phóng ngay sau khi dùng!', methodApplied: 'FSDP / ZeRO-3 + Compute-Communication Overlapping + Activation Checkpointing.', dataStructureInside: 'Sharded Parameter & Optimizer Partitions.', whyHere: 'Cắt giảm bộ nhớ AdamW `16B/param` xuống `16B / N_DP` -> mở rộng mượt lên hàng nghìn GPU!', tradeOffs: 'Tăng lưu lượng mạng RDMA -> dùng **1F1B Pipeline Parallelism** nếu cần quy mô 10,000+ GPU.', failureMitigation: 'NCCL Watchdog timeout + Flight Recorder truy vết chính xác rank bị treo.' },
      { id: 'tr-ckpt', label: 'Async Checkpointer & Elastic Controller', shortRole: 'CPU RAM Copy → S3 + Hot Spares', tier: 'async', x: 82, y: 48, color: 'rose', whatIsUsed: 'Khi tới mốc lưu checkpoint: copy nhanh snapshot từ GPU HBM ra **Host CPU RAM trong ~2 giây**, rồi GPU **lập tức train tiếp** trong khi luồng nền bất đồng bộ đẩy hàng trăm GB từ CPU RAM lên S3! Khi phát hiện 1 GPU lỗi -> Controller rút node hỏng, lắp **Hot-Spare Node** và resume!', methodApplied: 'Non-Blocking Asynchronous Checkpointing + Elastic Fault Recovery.', dataStructureInside: 'Distributed Sharded Checkpoint (DCP) + Health Heartbeat.', whyHere: 'Giảm thời gian dừng cụm do checkpoint từ 15 phút xuống còn **2 giây** (tăng Goodput thêm 15–20%)!', tradeOffs: 'Tốn thêm Host CPU RAM để giữ bản đệm checkpoint đang ghi nền.', failureMitigation: 'Atomic commit marker (`_SUCCESS`) chống ghi dở dang checkpoint hỏng.' },
    ],
    edges: [
      { from: 'tr-data', to: 'tr-tp', label: 'Prefetch Batches' },
      { from: 'tr-tp', to: 'tr-fsdp', label: 'All-Gather / Reduce-Scatter' },
      { from: 'tr-fsdp', to: 'tr-ckpt', label: 'Async 2s RAM Snap', async: true },
      { from: 'tr-ckpt', to: 'tr-tp', label: 'Hot-Spare Resume', async: true },
    ],
    capacity: { dauMillions: 1, writesPerUserPerDay: 100, readWriteRatio: 1, payloadBytes: 4096, retentionYears: 1, notes: 'Quy tắc bộ nhớ Mixed-Precision AdamW: 70B params × 16 Bytes (BF16 weight+grad + FP32 master+m+v) = **1.12 TB** chỉ riêng trạng thái mô hình (chưa tính Activations) -> bắt buộc FSDP + Activation Checkpointing!' },
    scenarios: [
      {
        id: 'aisd96-q1',
        question: 'Khi huấn luyện trên 16 node (mỗi node 8× H100 nối NVLink 900 GB/s, liên kết giữa các node bằng InfiniBand 400 Gbps), tại sao luôn đặt **Tensor Parallelism (TP=8) bên trong từng node** và **Data/FSDP hoặc Pipeline Parallelism giữa các node**?',
        context: 'Câu hỏi Hardware-Topology Matching kinh điển cho ML Systems Engineer.',
        options: [
          { id: 'a', label: 'Vì Tensor Parallelism đòi hỏi đồng bộ `All-Reduce` độ trễ cực thấp trên toàn bộ activation ở MỖI tầng Transformer -> phải chạy trên NVLink 900 GB/s trong cùng node; còn Pipeline/FSDP giao tiếp thưa hơn hoặc chồng lấn được với tính toán nên phù hợp mạng liên node InfiniBand!', isBest: true, critique: 'CHUẨN PHỎNG VẤN DEEP-TECH! Khớp chính xác cường độ giao tiếp của từng kiểu song song với băng thông vật lý NVLink vs InfiniBand là bí quyết đạt MFU > 50%!' },
          { id: 'b', label: 'Vì PyTorch không hỗ trợ Data Parallel bên trong 1 máy chủ.', isBest: false, critique: 'DDP/FSDP chạy được cả trong 1 máy; lý do nằm ở nút thắt băng thông giao tiếp của Tensor Parallelism.' },
        ],
      },
    ],
    deepDiveChecklist: [
      { topic: 'Tính toán VRAM huấn luyện (16B/param)', whatToMention: 'BF16 weights/grads (4B) + FP32 master/AdamW m,v (12B) + Activations -> Activation Checkpointing đánh đổi ~30% compute để giảm 5× Activation RAM.', pattern: 'Memory Accounting' },
      { topic: 'Bản đồ 3D Parallelism theo phần cứng', whatToMention: 'TP=8 trong node (NVLink) + FSDP/ZeRO & PP liên node (InfiniBand RDMA).', pattern: 'Topology-Aware 3D Parallelism' },
      { topic: 'Chịu lỗi trên cụm 1,024+ GPU', whatToMention: 'Async Checkpointing ra Host RAM (2s) + Hot-Spare Node + Deterministic Data Loader.', pattern: 'High-Goodput Fault Tolerance' },
    ],
  },
  {
    id: 'ai-sd-two-tower-recsys',
    number: 97,
    track: 'ai-system-design',
    topic: 'RecSys & Ranking',
    title: 'Real-Time Two-Tower Recommendation System (TikTok / YouTube)',
    subtitle: 'Phễu gợi ý 4 tầng (Candidate Gen → Ranking → Reranking) chọn 10 video tốt nhất từ 100 triệu trong < 100ms',
    difficulty: 'Hard',
    companies: ['TikTok', 'YouTube (Google)', 'Meta', 'Pinterest'],
    primaryPattern: 'Multi-Stage Funnel (Two-Tower ANN Recall → Multi-Task Deep Ranking → Diversity Re-Ranking)',
    techniques: ['Two-Tower Dual Encoder', 'ANN MIPS Retrieval (100M → 500)', 'Multi-Task Ranking (Click/Watch/Share)', 'Real-Time Session Features', 'Exploration (Epsilon-Greedy/Bandit)'],
    estimatedMinutes: 45,
    scaleTarget: '500M DAU • 100M Items • 500K QPS • End-to-End < 100ms',
    description:
      'Không thể chạy một mô hình Deep Learning khổng lồ chấm điểm **100 triệu video** cho từng người dùng trong 100ms! Hãy thiết kế **Phễu Gợi ý Đa tầng (Multi-Stage Recommendation Funnel)** cập nhật sở thích người dùng chỉ sau vài giây lướt xem (Real-Time Feedback Loop)!',
    functionalReqs: [
      'Gợi ý cá nhân hóa tức thời phản ánh sở thích mới của user chỉ sau 1–2 video vừa xem/lướt qua!',
      'Giải quyết bài toán Cold-Start cho video mới đăng lên chưa có lượt xem.',
    ],
    nonFunctionalReqs: [
      'Độ trễ toàn phễu p99 < 100ms.',
      'Chống hiện tượng Bong bóng lọc (Filter Bubble) bằng khám phá (Exploration) & đa dạng hóa chủ đề.',
    ],
    signals: [
      { trigger: 'Lọc từ 100 triệu ứng viên xuống Top-10 siêu chính xác trong `< 100ms`', meaning: 'Bắt buộc dùng **Kiến trúc Phễu giảm dần số lượng & tăng dần độ phức tạp mô hình**: `100M --(Two-Tower ANN 15ms)--> 500 --(Heavy Deep Ranker 45ms)--> 50 --(MMR/Business Rules 10ms)--> 10`!', leadsTo: 'Online Feature Store -> Two-Tower ANN -> Multi-Task Ranker -> Re-Ranker + Real-Time Kafka Feedback' },
    ],
    nodes: [
      { id: 'rec-fs', label: 'Online Feature Store (Redis)', shortRole: 'User History + Real-Time Clicks', tier: 'cache', x: 12, y: 24, color: 'cyan', whatIsUsed: 'Lưu đặc trưng người dùng cập nhật theo giây từ Flink (50 video vừa xem/bỏ qua, thời gian dừng mắt) + đặc trưng thống kê của video!', methodApplied: 'Dual-Speed Feature Store (Batch Daily + Streaming Flink Seconds).', dataStructureInside: 'Redis Hash / RocksDB Key-Value (<5ms batch read).', whyHere: 'Giúp feed TikTok "đọc vị" sở thích mới chỉ sau 10 giây lướt video!', tradeOffs: 'Cần đảm bảo **Online/Offline Feature Parity** (cùng logic tính feature lúc train và lúc serve) tránh Training-Serving Skew.', failureMitigation: 'Fallback về đặc trưng hồ sơ dài hạn hoặc Top Trending theo vùng nếu Redis miss.' },
      { id: 'rec-cand', label: 'Stage 1: Two-Tower ANN Recall', shortRole: '100M → 500 Candidates (<15ms)', tier: 'service', x: 14, y: 66, color: 'emerald', whatIsUsed: '**Item Tower** tính sẵn embedding của 100M video ở offline và nạp vào HNSW/ScaNN! Lúc online, chỉ chạy **User Tower đúng 1 lần** ra `u_vec` rồi tra ANN MIPS lấy 500 ứng viên từ nhiều nguồn (Two-Tower + Following + Trending + Cold-Start Exploration)!', methodApplied: 'Decoupled Two-Tower Architecture + Multi-Source Candidate Generation.', dataStructureInside: 'Sharded ScaNN / FAISS IVF-PQ Index + Bloom Filter (lọc video user ĐÃ XEM!).', whyHere: 'Vì tách riêng 2 tháp (không tương tác chéo ở tầng 1), độ phức tạp truy vấn giảm từ `O(100M)` xuống **`O(log 100M)`**!', tradeOffs: 'Mất tương tác tinh giữa User & Item ở tầng 1 -> bù lại hoàn toàn ở tầng 2 Ranking!', failureMitigation: 'Mỗi nguồn recall chạy song song độc lập với timeout cứng 20ms.' },
      { id: 'rec-rank', label: 'Stage 2: Multi-Task Deep Ranker', shortRole: '500 → 50 (P(Click), E[WatchTime])', tier: 'service', x: 52, y: 48, color: 'amber', whatIsUsed: 'Chấm điểm đồng thời **nhiều mục tiêu (Multi-Task MMoE / DLRM)** cho 500 ứng viên: `P(Click)`, `P(Finish)`, `E[WatchTime]`, `P(Like/Share)`, `P(NotInterested)` rồi tổng hợp điểm `Score = w1·Watch + w2·Share - w3·Hide`!', methodApplied: 'Multi-Task Learning (MMoE) + Feature Crosses (DCN-v2).', dataStructureInside: 'Batched GPU/TensorRT Inference (chấm cả 500 ứng viên trong 1 batch ~40ms).', whyHere: 'Tối ưu duy nhất `Click` sẽ dẫn tới toàn video câu view rác (clickbait) -> kết hợp WatchTime & Share + phạt Hide tối ưu giá trị dài hạn!', tradeOffs: 'Rất tốn tính toán nếu chạy > 1,000 ứng viên -> phụ thuộc vào độ chính xác của tầng Recall #1.', failureMitigation: 'Chế độ hạ cấp nhẹ (Light Ranker) khi GPU tải cao.' },
      { id: 'rec-rerank', label: 'Stage 3: Diversity Re-Ranker & Explorer', shortRole: '50 → Top-10 (MMR + Rules + Cold-Start)', tier: 'edge', x: 86, y: 28, color: 'violet', whatIsUsed: 'Áp dụng **MMR (#74)** tránh xếp 5 video cùng 1 tác giả/chủ đề sát nhau, lọc vi phạm chính sách, và chèn **5–10% slot Khám phá (Multi-Armed Bandit / Thompson Sampling)** cho video mới (Cold-Start)!', methodApplied: 'Listwise Re-Ranking + Explore-Exploit Balancing.', dataStructureInside: 'Sliding Window Diversity Constraints + Bandit Score.', whyHere: 'Nếu không cấp traffic khám phá cho video mới, chỉ các creator cũ mới có lượt xem và hệ thống sẽ dần chết mòn!', tradeOffs: 'Đánh đổi 1–2% engagement ngắn hạn lấy sức khỏe hệ sinh thái & độ mới mẻ dài hạn.', failureMitigation: 'Chèn hard rules (không lặp tác giả trong 5 video liên tiếp).' },
      { id: 'rec-fb', label: 'Real-Time Feedback Loop (Kafka+Flink)', shortRole: 'Impressions → Watch → Online Train', tier: 'async', x: 86, y: 74, color: 'rose', whatIsUsed: 'Ghi nhận log `Impression + WatchTime` vào Kafka -> Flink vừa cập nhật Feature Store theo giây vừa tạo tập mẫu **Streaming Online Training** cập nhật tham số embedding liên tục!', methodApplied: 'Closed-Loop Online Learning + Exposure Join.', dataStructureInside: 'Kafka Topics + Flink Windowed Join (Impression ⋈ Engagement).', whyHere: 'Tạo lợi thế cạnh tranh tuyệt đối của TikTok (Monolith): mô hình bắt trend mới chỉ trong vài phút thay vì đợi retrain ngày hôm sau!', tradeOffs: 'Cần cẩn thận chống Feedback Loop Bias & bot click giả.', failureMitigation: 'Checkpoint model trước mỗi đợt cập nhật online để rollback ngay nếu metrics sụt.' },
    ],
    edges: [
      { from: 'rec-fs', to: 'rec-cand', label: 'User Realtime Features' },
      { from: 'rec-cand', to: 'rec-rank', label: '500 Candidates' },
      { from: 'rec-fs', to: 'rec-rank', label: 'Item+Cross Features' },
      { from: 'rec-rank', to: 'rec-rerank', label: 'Top-50 Scored' },
      { from: 'rec-rerank', to: 'rec-fb', label: 'User Watch Events', async: true },
      { from: 'rec-fb', to: 'rec-fs', label: 'Update in <5s', async: true },
    ],
    capacity: { dauMillions: 500, writesPerUserPerDay: 50, readWriteRatio: 2, payloadBytes: 512, retentionYears: 1, notes: 'Với 500M DAU: tầng 1 ANN loại 99.9995% kho video trong 15ms; tầng 2 Ranker chỉ phải chấm 500 video trên GPU TensorRT trong 40ms!' },
    scenarios: [
      {
        id: 'aisd97-q1',
        question: 'Tại sao hệ thống gợi ý khổng lồ dùng **Two-Tower Model** ở Tầng 1 (Candidate Generation) nhưng lại dùng **Cross-Network / DLRM** ở Tầng 2 (Ranking)?',
        context: 'Câu hỏi nền tảng bắt buộc tại TikTok, Meta, YouTube và Shopee.',
        options: [
          { id: 'a', label: 'Two-Tower tách biệt User và Item nên toàn bộ 100M Item Embedding được tính sẵn Offline và tra cứu bằng ANN trong O(log N), nhưng không học được tương tác chéo sâu — nên tầng 2 chạy mạng Cross nặng trên đúng 500 ứng viên để đạt độ chính xác tối đa!', isBest: true, critique: 'CHÍNH XÁC 100%! Đây chính là lý do tồn tại của Kiến trúc Phễu Đa tầng trong mọi hệ thống RecSys & Ads!' },
          { id: 'b', label: 'Vì Two-Tower chính xác hơn DLRM nhưng chậm hơn.', isBest: false, critique: 'Ngược lại! Two-Tower NHANH hơn (nhờ index sẵn ANN) nhưng độ chính xác tương tác thấp hơn mô hình Cross-Feature ở tầng Ranking.' },
        ],
      },
    ],
    deepDiveChecklist: [
      { topic: 'Kiến trúc Phễu 3 tầng', whatToMention: 'Two-Tower ANN Recall (100M→500) → Multi-Task Ranker (500→50) → Diversity/Bandit Re-Ranker (50→10).', pattern: 'Multi-Stage Funnel' },
      { topic: 'Chống hiện thị lại video đã xem', whatToMention: 'Bloom Filter / Roaring Bitmap lịch sử xem của user ngay tại tầng Recall.', pattern: 'Seen-Item Filtering' },
      { topic: 'Giải quyết Cold-Start & Filter Bubble', whatToMention: 'Content-based embeddings + Epsilon-Greedy / Thompson Sampling exploration slots.', pattern: 'Explore-Exploit' },
    ],
  },
  {
    id: 'ai-sd-fraud-detection-ml',
    number: 98,
    track: 'ai-system-design',
    topic: 'Real-Time ML Systems',
    title: 'Real-Time Fraud Detection ML Platform (< 30ms p99)',
    subtitle: 'Chấm điểm gian lận thanh toán thời gian thực, chống Training-Serving Skew & Phát hiện Data Drift',
    difficulty: 'Hard',
    companies: ['Stripe (Radar)', 'PayPal', 'Grab', 'ShopeePay'],
    primaryPattern: 'Streaming Velocity Features (Flink+Redis) + Fast GBDT/NN Ensemble + Point-in-Time Feature Store',
    techniques: ['Sliding-Window Velocity Features', 'Point-in-Time Correct Joins', 'Zero Training-Serving Skew', 'Shadow Deployment', 'PSI Drift Monitoring'],
    estimatedMinutes: 45,
    scaleTarget: '100K TPS • p99 < 30ms • 0.1% Fraud Imbalance • Zero Data Leakage',
    description:
      'Thiết kế hệ thống ML chấm điểm rủi ro gian lận (như Stripe Radar) cho mọi giao dịch thẻ tín dụng trong **`< 30ms`** trước khi duyệt thanh toán! Ba cái bẫy chết người của hệ thống ML thực chiến: (1) **Data Leakage** khi join feature lúc train dùng nhầm thông tin tương lai; (2) **Training-Serving Skew** (code tính feature lúc train khác code lúc chạy thật); (3) **Concept Drift** (kẻ gian đổi thủ đoạn mỗi tuần khiến mô hình cũ mất tác dụng)!',
    functionalReqs: [
      'Trả điểm rủi ro `[0..1]` và quyết định `ALLOW / STEP_UP_OTP / BLOCK` trong `< 30ms`.',
      'Kết hợp Rule cứng (Denylist, Velocity) với mô hình ML (XGBoost/LightGBM + Neural Net).',
    ],
    nonFunctionalReqs: [
      'p99 < 30ms (nằm ngay trên Critical Path thanh toán — chậm là mất đơn hàng!).',
      'Nhãn gian lận thật (Chargeback) thường đến **trễ 30–90 ngày** -> xử lý chuẩn Delayed Feedback!',
    ],
    signals: [
      { trigger: 'Độ trễ siêu chặt `< 30ms`, tín hiệu mạnh nhất là **tần suất hành vi gần đây** (`số giao dịch của thẻ này trong 5 phút qua`), và chống Skew', meaning: 'Tính sẵn Velocity Features bằng **Kafka + Flink -> Redis**; dùng chung 1 định nghĩa Feature Store (Feast/Tecton) cho cả Offline Point-in-Time Join lẫn Online Serving; và dùng **GBDT (LightGBM/XGBoost)** siêu nhanh (<3ms trên CPU) làm lõi!', leadsTo: 'Payment GW -> Feature Store (Flink+Redis) -> Rules + GBDT Model (<10ms) -> Shadow/Drift Monitor' },
    ],
    nodes: [
      { id: 'fr-api', label: 'Risk Decision Engine (<30ms)', shortRole: 'Rules + GBDT + Threshold Policy', tier: 'edge', x: 14, y: 48, color: 'cyan', whatIsUsed: 'Nhận payload thanh toán -> lấy đồng thời **Velocity Features** từ Redis (`<5ms`) -> chạy tầng **Hard Rules** (thẻ bị báo mất) -> chạy mô hình **XGBoost/LightGBM (ONNX/Treelite < 3ms trên CPU)** -> ra quyết định `ALLOW / 3DS-OTP / BLOCK`!', methodApplied: 'Hybrid Rules + Fast Tabular ML Ensemble.', dataStructureInside: 'Compiled Decision Tree Forest (C++/ONNX) + Feature Vector.', whyHere: 'Với dữ liệu dạng bảng (tabular) và ràng buộc `< 30ms`, GBDT (LightGBM/XGBoost) vừa chính xác hàng đầu vừa nhanh gấp 10× mô hình sâu nặng!', tradeOffs: 'Ngưỡng `BLOCK` quá thấp gây False Positive (khóa oan khách VIP -> mất doanh thu còn nặng hơn gian lận!) -> chèn tầng trung gian `STEP_UP_OTP`!', failureMitigation: 'Nếu ML Service timeout > 25ms -> Fallback về tập Hard Velocity Rules an toàn (không làm sập cổng thanh toán)!' },
      { id: 'fr-flink', label: 'Flink Velocity Feature Pipeline', shortRole: '1m / 5m / 24h Sliding Aggregations', tier: 'async', x: 48, y: 20, color: 'amber', whatIsUsed: 'Tiêu thụ luồng giao dịch từ Kafka, duy trì cửa sổ trượt (`tx_count_5m_per_card`, `distinct_devices_1h`, `amount_vs_user_avg`) và đẩy liên tục vào Online Redis Feature Store!', methodApplied: 'Stateful Stream Processing (Sliding Window Aggregations).', dataStructureInside: 'Flink RocksDB State + Redis Online Store.', whyHere: 'Tín hiệu gian lận mạnh nhất là tốc độ bất thường (card testing: 15 giao dịch `$1` trong 2 phút trên 10 IP khác nhau)!', tradeOffs: 'Phải dùng **cùng một định nghĩa logic feature** cho Offline Spark Backfill để triệt tiêu Training-Serving Skew!', failureMitigation: 'Flink Exactly-Once Checkpointing tránh đếm đúp giao dịch.' },
      { id: 'fr-fs', label: 'Unified Feature Store (Offline+Online)', shortRole: 'Point-in-Time Joins (No Leakage!)', tier: 'storage', x: 48, y: 72, color: 'violet', whatIsUsed: 'Lưu lịch sử feature theo timestamp (`entity_id, feature_val, event_ts`). Khi tạo tập train, thực hiện **Point-in-Time (`ASOF`) Join** — chỉ lấy giá trị feature tại ĐÚNG giây xảy ra giao dịch (tuyệt đối không lấy giá trị từ tương lai)!', methodApplied: 'Temporal Point-in-Time Feature Retrieval (giống bài LLD #41 MVCC TimeMap!).', dataStructureInside: 'Parquet/Iceberg Offline Lake + Redis Online Store.', whyHere: 'Nếu lỡ join lấy `user_chargeback_count` của hiện tại cho giao dịch từ 3 tháng trước -> **Target Leakage** (offline AUC = 0.999, lên production sập còn 0.55)!', tradeOffs: 'Chi phí lưu trữ lịch sử feature lớn hơn nhưng là bảo hiểm chống bug ML đắt giá nhất.', failureMitigation: 'Automated Parity Tests so sánh giá trị Online vs Offline mỗi đêm.' },
      { id: 'fr-mon', label: 'Shadow Deploy & Drift Monitor', shortRole: 'PR-AUC + PSI Drift + Delayed Labels', tier: 'service', x: 84, y: 48, color: 'rose', whatIsUsed: 'Triển khai mô hình mới ở chế độ **Shadow Mode** (chạy song song trên 100% traffic thật nhưng KHÔNG khóa khách, chỉ ghi log so sánh với mô hình hiện tại), theo dõi **PSI (Population Stability Index)** phát hiện phân phối đầu vào dịch chuyển và tích hợp nhãn Chargeback đến trễ!', methodApplied: 'Shadow Deployment + Distribution Drift Detection + Delayed-Label Pipeline.', dataStructureInside: 'Feature Distribution Histograms + Chargeback Reconciliation Join.', whyHere: 'Kẻ gian liên tục thay đổi kịch bản -> phát hiện Feature/Concept Drift sớm giúp retrain trước khi thiệt hại tài chính leo thang!', tradeOffs: 'Shadow mode tốn gấp đôi CPU inference trong 1–2 tuần kiểm chứng nhưng an toàn tuyệt đối.', failureMitigation: 'Auto-rollback về phiên bản model ổn định nếu tỷ lệ `BLOCK` đột biến vượt ngưỡng!' },
    ],
    edges: [
      { from: 'fr-api', to: 'fr-flink', label: 'Tx Event (Kafka)', async: true },
      { from: 'fr-flink', to: 'fr-fs', label: 'Write Online & Log' },
      { from: 'fr-fs', to: 'fr-api', label: 'Fetch Features (<5ms)' },
      { from: 'fr-api', to: 'fr-mon', label: 'Log Scores + Shadow', async: true },
    ],
    capacity: { dauMillions: 50, writesPerUserPerDay: 3, readWriteRatio: 1, payloadBytes: 1024, retentionYears: 5, notes: 'Ngân sách 30ms p99: Network (4ms) + Redis Batch Feature Fetch (5ms) + Hard Rules (1ms) + Compiled LightGBM/XGBoost (3ms) + Logging Async (0ms) = **~13ms p99** dư sức dưới 30ms!' },
    scenarios: [
      {
        id: 'aisd98-q1',
        question: 'Bạn huấn luyện mô hình Fraud trên dữ liệu 6 tháng trước đạt PR-AUC 0.97 rất đẹp, nhưng đẩy lên Production thì bắt trượt hàng loạt! Khi điều tra phát hiện lúc tạo dataset đã JOIN bảng `users.total_chargebacks` hiện tại vào các giao dịch cũ. Lỗi này gọi là gì và sửa bằng cách nào?',
        context: 'Lỗi thực chiến tốn kém nhất trong Machine Learning Engineering.',
        options: [
          { id: 'a', label: 'Lỗi **Target / Temporal Data Leakage** (dùng thông tin tương lai để dự đoán quá khứ)! Phải sửa bằng **Point-in-Time (`ASOF`) Join** trong Feature Store, chỉ lấy đúng giá trị tính tới thời điểm `tx.timestamp`!', isBest: true, critique: 'CHUẨN SENIOR ML ENGINEER! Mọi feature lịch sử khi train BẮT BUỘC phải là Point-in-Time Snapshot đúng thời điểm dự đoán!' },
          { id: 'b', label: 'Lỗi Overfitting do quá nhiều cây -> chỉ cần giảm `max_depth` của XGBoost.', isBest: false, critique: 'Giảm `max_depth` không sửa được dữ liệu bị rò rỉ tương lai!' },
        ],
      },
    ],
    deepDiveChecklist: [
      { topic: 'Chống Data Leakage & Training-Serving Skew', whatToMention: 'Unified Feature Store + Point-in-Time (`ASOF`) Join + chung định nghĩa feature Online/Offline.', pattern: 'Point-in-Time Feature Store' },
      { topic: 'Xử lý mất cân bằng lớp 0.1%', whatToMention: 'Đo bằng **PR-AUC** & **F1** (bài #70), dùng phân tầng `ALLOW / STEP_UP_OTP / BLOCK` thay vì nhị phân cứng.', pattern: 'Cost-Sensitive Thresholding' },
      { topic: 'Triển khai an toàn & Chống Drift', whatToMention: 'Shadow Deployment + PSI Drift Alerts + Xử lý nhãn Chargeback đến trễ 30–90 ngày.', pattern: 'MLOps Production Safety' },
    ],
  },
  {
    id: 'ai-sd-multimodal-diffusion',
    number: 99,
    track: 'ai-system-design',
    topic: 'Generative Media Systems',
    title: 'Multimodal AI Image & Video Generation (Midjourney / Sora)',
    subtitle: 'Điều phối hàng đợi GPU sinh ảnh/video bất đồng bộ với Priority Queue, Spot GPU Pool & Safety Classifier',
    difficulty: 'Medium',
    companies: ['Midjourney', 'OpenAI (Sora)', 'Runway', 'Stability AI'],
    primaryPattern: 'Async Priority Job Queue + Auto-Scaled GPU Spot/On-Demand Pool + Multi-Stage Safety Filter',
    techniques: ['Async Ticket + WebSocket/SSE Progress', 'Priority Tier Queue (Pro vs Free)', 'Model Weight Pre-Warming', 'Pre + Post NSFW Safety Classifier', 'CDN Signed Asset Delivery'],
    estimatedMinutes: 40,
    scaleTarget: '10M Generations/day • 5–60s GPU Job • Cost-Optimized Auto-Scaling',
    description:
      'Sinh 1 ảnh độ phân giải cao mất **4–10 giây** trên GPU, còn sinh 1 clip video Diffusion mất **30–120 giây** — hoàn toàn **KHÔNG THỂ giữ request HTTP đồng bộ**! Hãy thiết kế hệ thống chịu được traffic tăng vọt 10× buổi tối, ưu tiên người dùng trả phí (Pro), tối ưu hóa chi phí thuê GPU bằng Spot Instances, và lọc an toàn (NSFW / Copyright)!',
    functionalReqs: [
      'Gửi prompt tạo ảnh/video -> nhận ngay `job_id` + xem tiến độ bước denoising (`step 12/30` + preview mờ) theo thời gian thực!',
      'Hỗ trợ gói Pro (Fast Queue ưu tiên) và gói Free (Relaxed Queue giá rẻ dùng Spot GPU).',
    ],
    nonFunctionalReqs: [
      'Không mất credit hay treo job nếu Spot GPU bị AWS/GCP thu hồi đột ngột sau 2 phút báo trước!',
      'Chặn nội dung độc hại ở CẢ đầu vào (Prompt Text) LẪN đầu ra (Generated Image/Frames)!',
    ],
    signals: [
      { trigger: 'Tác vụ GPU nặng 5–90 giây + chi phí GPU đắt đỏ + phân hạng tốc độ Free vs Pro', meaning: 'Bắt buộc tách **Async Job Submission + Priority Queue**; chạy gói Pro trên On-Demand GPU ấm sẵn trọng số, chạy gói Free trên **Spot GPU rẻ hơn 65%** với tự động requeue khi bị thu hồi!', leadsTo: 'API + Prompt Guard -> Priority Queues -> Warm GPU Workers (Diffusion) -> Image Safety + S3/CDN' },
    ],
    nodes: [
      { id: 'mm-api', label: 'Generation API & Prompt Safety', shortRole: 'Credit Hold + Text Safety Filter', tier: 'edge', x: 11, y: 48, color: 'cyan', whatIsUsed: 'Kiểm tra prompt text bằng bộ lọc an toàn (<10ms), trừ/giữ trước Credit nguyên tử, tạo `job_id` và đẩy vào hàng đợi ưu tiên (trả HTTP `202 Accepted` ngay trong 30ms)!', methodApplied: 'Async 202 Request-Reply + Pre-Generation Text Guardrail.', dataStructureInside: 'Idempotent Job Record + User Credit Ledger.', whyHere: 'Chặn prompt độc hại NGAY từ đầu để không đốt tiền GPU vô ích cho một ảnh đằng nào cũng bị xóa!', tradeOffs: 'Cần cơ chế hoàn credit tự động nếu job lỗi hoặc bị bộ lọc hậu kỳ chặn.', failureMitigation: 'Rate limit số job đồng thời mỗi user tránh 1 user làm tắc hàng đợi.' },
      { id: 'mm-q', label: 'Priority Job Queues (Pro / Free)', shortRole: 'Weighted Fair Queue + Progress Bus', tier: 'async', x: 38, y: 48, color: 'amber', whatIsUsed: 'Tách hàng đợi `high_priority` (Pro/Fast) và `low_priority` (Free/Relaxed) kèm Redis Pub/Sub bắn sự kiện phần trăm tiến độ (`20% → 60% → 100%`) về WebSocket/SSE của client!', methodApplied: 'Multi-Tier Priority Queuing + Real-Time Progress Streaming.', dataStructureInside: 'Priority Queue (SQS/RabbitMQ/Redis Streams) + Pub/Sub Channel.', whyHere: 'Giúp người dùng Pro luôn nhận ảnh trong 5s kể cả giờ cao điểm, đồng thời lấp đầy GPU rảnh bằng job Free!', tradeOffs: 'Cần cơ chế chống đói (anti-starvation) cho hàng đợi ưu tiên thấp.', failureMitigation: 'Visibility Timeout: nếu Spot GPU bị thu hồi giữa chừng, message tự quay lại queue cho worker khác chạy lại!' },
      { id: 'mm-gpu', label: 'Pre-Warmed Diffusion GPU Fleet', shortRole: 'On-Demand (Pro) + Spot Pool (Free)', tier: 'service', x: 66, y: 26, color: 'emerald', whatIsUsed: 'Các GPU Worker nạp sẵn trọng số mô hình (Flux / SDXL / DiT) vào VRAM từ Local NVMe cache (tránh tải 20GB từ S3 mỗi lần scale!) và chạy **TensorRT / FP8 + Dynamic Batching** (gom 4 ảnh cùng kích thước)!', methodApplied: 'Pre-Warmed Weight Caching + Spot/On-Demand Hybrid Fleet.', dataStructureInside: 'GPU VRAM Resident Weights + Latent Denoising Loop.', whyHere: 'Giảm thời gian cold-start GPU từ 3 phút xuống 10 giây và tiết kiệm **60%+ hóa đơn hạ tầng GPU** nhờ dùng Spot Pool cho tầng Relaxed!', tradeOffs: 'Phải bắt tín hiệu Spot Interruption (2-min notice) để hoàn thành nốt ảnh đang vẽ rồi thoát gọn.', failureMitigation: 'Auto-scaler dựa trên độ dài queue (`queue_depth / jobs_per_gpu`) thay vì CPU%!' },
      { id: 'mm-out', label: 'Post-Safety Classifier & S3/CDN', shortRole: 'NSFW Vision Check + Signed URL', tier: 'storage', x: 76, y: 72, color: 'rose', whatIsUsed: 'Chạy bộ phân loại ảnh an toàn (CLIP/Vision Safety) + gắn **Watermark ẩn (SynthID / C2PA)** -> upload lên S3 và trả link CDN ngắn hạn về cho người dùng!', methodApplied: 'Dual-Gate Safety (Pre-Text + Post-Vision) + Content Provenance.', dataStructureInside: 'Vision Safety Classifier (<20ms) + Object Storage + Edge CDN.', whyHere: 'Prompt văn bản trông vô hại vẫn có thể vô tình sinh ra ảnh nhạy cảm -> bắt buộc kiểm tra cả đầu ra hình ảnh trước khi hiển thị!', tradeOffs: 'Bị chặn hậu kỳ gây hụt hẫng cho user -> nên tự động retry với seed khác 1 lần trước khi báo lỗi.', failureMitigation: 'CDN Cache ảnh vĩnh viễn theo content-hash, giảm 100% tải đọc về Origin.' },
    ],
    edges: [
      { from: 'mm-api', to: 'mm-q', label: '202 Enqueue Job', async: true },
      { from: 'mm-q', to: 'mm-gpu', label: 'Pull by Priority' },
      { from: 'mm-gpu', to: 'mm-out', label: 'Safety + Upload S3' },
      { from: 'mm-gpu', to: 'mm-q', label: 'Progress % Events', async: true },
    ],
    capacity: { dauMillions: 5, writesPerUserPerDay: 2, readWriteRatio: 10, payloadBytes: 2048, retentionYears: 3, notes: '10M ảnh/ngày ≈ 115 ảnh/giây (Peak ~350 ảnh/giây). Nếu 1 GPU H100 (FP8 batch=4) sinh 1 ảnh mỗi 1.5s -> Peak cần ~525 GPU (kết hợp On-Demand nền + Spot Auto-Scaling cắt giảm 55% chi phí)!' },
    scenarios: [
      {
        id: 'aisd99-q1',
        question: 'Khi mở rộng thêm 50 máy GPU mới lúc giờ cao điểm, tại sao hệ thống bị treo 4 phút trước khi các máy mới xử lý được ảnh đầu tiên — và bạn tối ưu thế nào?',
        context: 'Bài toán GPU Cold-Start kinh điển trong Generative AI Infra.',
        options: [
          { id: 'a', label: 'Vì mỗi Container Image AI nặng 15GB + Trọng số model nặng 25GB tải tuần tự từ Registry/S3! Giải pháp: Dùng **Custom Baked AMI / Snapshot NVMe**, tách trọng số model lên ổ mạng tốc độ cao (FSx Lustre / Streaming OCI) và duy trì **Buffer Warm Pool**!', isBest: true, critique: 'CHUẨN INFRA ENGINEER! Tách Container nhỏ + Local NVMe Snapshot + Warm Pool cắt GPU Cold-Start từ 4 phút xuống dưới 15 giây!' },
          { id: 'b', label: 'Tăng số lượng CPU của Load Balancer lên gấp đôi.', isBest: false, critique: 'Nút thắt nằm ở thời gian pull container & nạp trọng số 25GB vào GPU VRAM, không phải ở Load Balancer.' },
        ],
      },
    ],
    deepDiveChecklist: [
      { topic: 'Kiến trúc bất đồng bộ cho job dài', whatToMention: 'HTTP 202 + Priority Queue (Pro/Free) + WebSocket/SSE Progress + Visibility Timeout Requeue.', pattern: 'Async Priority Pipeline' },
      { topic: 'Tối ưu chi phí GPU 60%', whatToMention: 'On-Demand nền + Spot GPU Pool cho hàng đợi Free + Queue-Depth Auto-Scaling + Fast NVMe Weight Loading.', pattern: 'FinOps GPU Elasticity' },
      { topic: 'An toàn đa tầng (Dual Safety)', whatToMention: 'Text Safety Pre-Filter + Vision Safety Post-Filter + Watermark C2PA.', pattern: 'Defense-in-Depth GenAI' },
    ],
  },
  {
    id: 'ai-sd-llmops-gateway',
    number: 100,
    track: 'ai-system-design',
    topic: 'LLMOps & Governance',
    title: 'LLMOps Observability, Online Evals & Safety Gateway',
    subtitle: 'Xây dựng cổng trung tâm kiểm soát toàn bộ ứng dụng AI: Tracing Span Tree, Online LLM-as-a-Judge & Canary Rollback',
    difficulty: 'Hard',
    companies: ['OpenAI', 'Datadog', 'LangSmith', 'Braintrust'],
    primaryPattern: 'Unified AI Gateway Proxy + Async Telemetry Pipeline (OTel Spans → ClickHouse) + Online Judge Evals',
    techniques: ['Zero-Latency Async Tracing', 'Hierarchical Agent Span Trees', 'Online Sampling LLM-as-a-Judge', 'Prompt Registry + A/B Canary', 'Cost & PII Governance'],
    estimatedMinutes: 45,
    scaleTarget: '200K LLM Calls/sec • < 5ms Proxy Overhead • 100% Cost & Trace Visibility',
    description:
      'Một tập đoàn có 40 team cùng xây tính năng AI gọi OpenAI, Anthropic, Gemini và mô hình nội bộ — kết quả: hóa đơn token tăng mất kiểm soát, không biết ai lộ PII, sửa prompt làm tụt chất lượng mà không ai hay! Hãy thiết kế **Cổng LLMOps & Observability tập trung** (kiểu LangSmith + LiteLLM + Braintrust) không làm chậm Critical Path quá 5ms!',
    functionalReqs: [
      'Ghi lại trọn vẹn cây vết thực thi phân cấp (**Trace → Retrieval Span → Tool Span → LLM Generation Span**) kèm token, chi phí, độ trễ TTFT.',
      'Chấm điểm chất lượng tự động liên tục trên lưu lượng thật (Online Evals: Hallucination, Faithfulness, Toxicity) và báo động khi suy giảm!',
    ],
    nonFunctionalReqs: [
      'Proxy Overhead < 5ms ở p99 — toàn bộ việc ghi Trace & chấm LLM-as-a-Judge PHẢI chạy bất đồng bộ ngoài luồng chính!',
      'Khả năng lưu trữ và truy vấn phân tích hàng tỷ Span/tháng (OLAP theo tenant, model, prompt_version).',
    ],
    signals: [
      { trigger: 'Cần giám sát chi phí, bảo mật PII, chấm điểm chất lượng tự động và A/B Prompt trên 40 team nhưng KHÔNG làm chậm ứng dụng', meaning: 'Đặt 1 **Thin AI Gateway (<5ms)** ở Data Plane (Auth, PII Mask, RPM/TPM Limit, Model Router, Prompt Fetch) -> bắn toàn bộ Trace bất đồng bộ qua **Kafka → ClickHouse OLAP + Async Online Judge Workers**!', leadsTo: 'Unified AI Gateway -> Kafka Telemetry -> ClickHouse Analytics + Sampled LLM-as-a-Judge + Regression Alerts' },
    ],
    nodes: [
      { id: 'op-gw', label: 'Unified AI Gateway (<5ms)', shortRole: 'PII Vault + RPM/TPM + Router + A/B', tier: 'edge', x: 14, y: 48, color: 'cyan', whatIsUsed: 'Kết hợp toàn bộ linh kiện bạn đã tự tay code: **Guardrail PII Vault (#86)** + **Dual RPM/TPM Limiter (#81)** + **Multi-LLM Router (#82)** + **A/B Prompt Router (#90)**! Phát sinh `trace_id` (OpenTelemetry) và đẩy log bất đồng bộ không chặn phản hồi!', methodApplied: 'Centralized AI Control & Governance Proxy.', dataStructureInside: 'In-Memory Prompt Config Cache + Ring Buffer Async Telemetry Emitter.', whyHere: 'Một chốt chặn duy nhất cho cả tập đoàn: đổi model, chặn PII, đặt ngân sách theo phòng ban chỉ trong 10 giây mà không cần sửa code 40 team!', tradeOffs: 'Trở thành thành phần quan trọng trên Critical Path -> phải viết bằng Rust/Go siêu nhẹ, Multi-AZ và hỗ trợ chế độ Direct-Bypass khi khẩn cấp.', failureMitigation: 'Tách hoàn toàn bộ phát log bất đồng bộ (drop log nếu hàng đợi đầy chứ KHÔNG BAO GIỜ chặn request LLM của khách!).' },
      { id: 'op-reg', label: 'Prompt & Model Registry', shortRole: 'Versioned Prompts + Canary Flags', tier: 'cache', x: 14, y: 16, color: 'violet', whatIsUsed: 'Quản lý System Prompt như code có phiên bản (`v12`, `v13-canary`), gắn chặt với kết quả Eval CI (#89) và cho phép **Rollback Prompt trong 1 giây** không cần deploy lại ứng dụng!', methodApplied: 'Decoupled Prompt Lifecycle & Progressive Rollout.', dataStructureInside: 'Git-backed Versioned Prompt Store + Edge Config Push.', whyHere: 'Tách vòng đời sửa Prompt khỏi chu kỳ deploy Backend giúp đội AI cải tiến và rollback tức thì!', tradeOffs: 'Mọi thay đổi Prompt vẫn phải gắn `prompt_version` vào Trace để so sánh chính xác A/B.', failureMitigation: 'Gateway cache bản prompt ổn định nhất trong RAM.' },
      { id: 'op-kafka', label: 'Telemetry Bus (Kafka + OTel)', shortRole: 'Fire-and-Forget Span Ingestion', tier: 'async', x: 48, y: 48, color: 'amber', whatIsUsed: 'Thu nhận hàng trăm nghìn **OpenTelemetry AI Spans/giây** (`trace_id, parent_span_id, prompt, chunks, tool_calls, output, tokens, cost_usd, ttft_ms`) rồi rẽ nhánh sang Kho phân tích & Bộ chấm điểm Online!', methodApplied: 'Event-Driven Observability Fan-Out.', dataStructureInside: 'Partitioned OTel Span Topics (nén Zstd giảm 5× dung lượng prompt dài!).', whyHere: 'Tách biệt hoàn toàn tốc độ ghi log khổng lồ khỏi tốc độ đáp ứng người dùng cuối!', tradeOffs: 'Chi phí lưu trữ prompt dài -> tách payload text lớn (>64KB) sang Object Storage S3 và chỉ lưu con trỏ + metadata trong ClickHouse!', failureMitigation: 'Backpressure buffering; lưu retention 7 ngày.' },
      { id: 'op-ch', label: 'ClickHouse OLAP Trace Store', shortRole: 'Billions of Spans + Cost Dashboard', tier: 'storage', x: 82, y: 24, color: 'emerald', whatIsUsed: 'Cơ sở dữ liệu dạng cột **ClickHouse** truy vấn tức thì chi phí theo phòng ban, p95 TTFT theo từng model, và lọc ra ngay các phiên Agent bị lỗi hoặc `Pass@K` tụt giảm!', methodApplied: 'Columnar OLAP Aggregation (`ORDER BY (tenant_id, prompt_version, timestamp)`).', dataStructureInside: 'MergeTree Columnar Parts + Inverted Bloom Index trên `trace_id`.', whyHere: 'Postgres sẽ nghẽn cứng ở hàng tỷ dòng trace; ClickHouse cộng dồn 100 triệu dòng token cost chỉ trong **50ms**!', tradeOffs: 'Không tối ưu cho cập nhật dòng lẻ -> dùng append-only + MergeTree cho điểm Eval cập nhật sau.', failureMitigation: 'TTL tự động đẩy trace cũ hơn 30 ngày sang S3 Cold Archive.' },
      { id: 'op-judge', label: 'Online Eval & Alerting Workers', shortRole: 'Sampled LLM-as-a-Judge + Auto-Rollback', tier: 'service', x: 82, y: 72, color: 'rose', whatIsUsed: 'Lấy mẫu **5–10% lưu lượng thật** (và 100% các phiên Canary mới!) chạy bộ chấm điểm bất đồng bộ (**Faithfulness, Hallucination, Tool Accuracy**) bằng Judge Model -> nếu `prompt_v13-canary` giảm >3% Faithfulness -> **tự động báo động & hạ tỷ lệ Canary về 0%**!', methodApplied: 'Continuous Online Evaluation + Closed-Loop Regression Guard.', dataStructureInside: 'Rubric Judge Prompts + Statistical Drift & SRM Detector.', whyHere: 'Offline Eval 200 câu không bao giờ phủ hết câu hỏi quái chiêu ngoài đời thật -> Online Eval khép kín vòng lặp biến lỗi Production thành **Golden Dataset** cho vòng Eval tiếp theo!', tradeOffs: 'Chi phí chạy Judge Model -> chỉ chạy trên 5% mẫu ngẫu nhiên (hoặc 100% với các luồng quan trọng/bị user bấm Dislike 👎)!', failureMitigation: 'Định kỳ hiệu chuẩn Judge Model bằng 100 mẫu do chuyên gia con người chấm (Human-Judge Alignment / Cohen’s Kappa > 0.8)!' },
    ],
    edges: [
      { from: 'op-reg', to: 'op-gw', label: 'Push Prompt Versions', async: true },
      { from: 'op-gw', to: 'op-kafka', label: 'Async OTel Spans', async: true },
      { from: 'op-kafka', to: 'op-ch', label: 'Batch Insert OLAP', async: true },
      { from: 'op-kafka', to: 'op-judge', label: 'Sample 5% + 100% Canary', async: true },
      { from: 'op-judge', to: 'op-ch', label: 'Write Eval Scores', async: true },
      { from: 'op-judge', to: 'op-reg', label: 'Auto-Rollback Alert', async: true },
    ],
    capacity: { dauMillions: 10, writesPerUserPerDay: 20, readWriteRatio: 1, payloadBytes: 8192, retentionYears: 1, notes: '200M spans/ngày × 8KB raw ≈ 1.6 TB/ngày; sau khi nén Zstd (5×) còn ~320 GB/ngày -> lưu nóng 30 ngày trên ClickHouse (~10 TB NVMe) và đẩy lịch sử cũ hơn sang S3!' },
    scenarios: [
      {
        id: 'aisd100-q1',
        question: 'Bạn dùng GPT-4 làm **LLM-as-a-Judge** chấm so sánh câu trả lời A (Prompt cũ) vs B (Prompt mới) trên 1,000 câu hỏi thật, nhưng phát hiện Judge luôn chấm vị trí đứng đầu thắng 65% dù 2 câu giống hệt nhau! Hiện tượng này là gì và cách khử?',
        context: 'Bẫy đánh giá nổi tiếng nhất trong LLMOps & Online Evals.',
        options: [
          { id: 'a', label: '**Position Bias** (thiên vị thứ tự) & **Verbosity Bias** (thiên vị câu dài)! Khử bằng **Position Swapping** (chạy 2 lượt đảo `(A, B)` và `(B, A)`, chỉ tính thắng nếu nhất quán cả 2 chiều) + yêu cầu chấm theo Rubric tiêu chí cụ thể và hiệu chuẩn định kỳ với nhãn con người!', isBest: true, critique: 'HOÀN HẢO! Nắm vững Position Bias, Verbosity Bias, Self-Preference Bias và Human Alignment (Cohen’s Kappa) chính là dấu ấn của một Staff AI Engineer thực thụ!' },
          { id: 'b', label: 'Tăng Temperature của Judge Model lên 1.5 cho ngẫu nhiên hơn.', isBest: false, critique: 'Tăng Temperature chỉ làm điểm chấm nhiễu loạn mất tái lập (Judge nên đặt `temperature = 0`) chứ không khử được thiên vị vị trí!' },
        ],
      },
    ],
    deepDiveChecklist: [
      { topic: 'Observability không làm chậm AI', whatToMention: 'Thin Proxy (<5ms) + Fire-and-Forget OTel Spans -> Kafka -> ClickHouse OLAP.', pattern: 'Zero-Overhead Tracing' },
      { topic: 'Khép kín vòng lặp chất lượng (Data Flywheel)', whatToMention: 'Sampled Online LLM-as-a-Judge + gom các case fail/thumbs-down vào Golden Eval Dataset cho CI.', pattern: 'Online Eval Flywheel' },
      { topic: 'Khử sai lệch của LLM-as-a-Judge', whatToMention: 'Position Swapping + Rubric Scoring + Human Alignment calibration (Cohen’s Kappa).', pattern: 'Unbiased Evaluation' },
    ],
  },
];
