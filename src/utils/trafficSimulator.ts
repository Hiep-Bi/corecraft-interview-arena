export type LabNodeType =
  | 'users'
  | 'cdn'
  | 'waf'
  | 'lb'
  | 'app'
  | 'cache'
  | 'queue'
  | 'db'
  | 'shard-db'
  | 'gpu';

export type LoadBalanceAlgo = 'round-robin' | 'least-conn' | 'consistent-hash';

export type TrafficProfile =
  | 'steady'
  | 'read-heavy'
  | 'flash-sale'
  | 'ddos-bot'
  | 'ai-inference';

export interface LabNode {
  id: string;
  type: LabNodeType;
  label: string;
  /** Position in px inside the canvas (e.g., 0..900 x 0..520) */
  x: number;
  y: number;
  /** Tunable engineering parameters */
  replicas: number; // 1..16 (instances or shards)
  capacityPerUnit: number; // max QPS per instance
  baseLatencyMs: number;
  costPerUnitUsd: number;
  /** Optional specialized settings */
  cacheHitRate?: number; // 0..0.95 (for cdn / cache)
  lbAlgorithm?: LoadBalanceAlgo; // for lb
  blockBotPct?: number; // 0..0.98 (for waf/rate-limiter)
  rateLimitCap?: number; // max allowed QPS through waf
  smoothingFactor?: number; // 0..0.85 spike absorption for queue
}

export interface LabEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
}

export interface NodeSimMetrics {
  nodeId: string;
  incomingQps: number;
  effectiveQps: number;
  totalCapacity: number;
  utilizationPct: number; // 0..300+
  latencyMs: number;
  droppedQps: number;
  absorbedQps: number; // served by cache/cdn or blocked bots
  status: 'idle' | 'healthy' | 'warning' | 'overloaded';
  diagnosis?: string;
}

export interface SimulationSummary {
  totalIncomingQps: number;
  legitimateQps: number;
  botQps: number;
  handledLegitQps: number;
  droppedLegitQps: number;
  blockedBotQps: number;
  successRatePct: number;
  p99LatencyMs: number;
  monthlyCostUsd: number;
  nodeMetrics: Record<string, NodeSimMetrics>;
  edgeFlows: Record<string, number>;
  bottlenecks: string[];
  architectureTips: string[];
  hasReachableBackend: boolean;
}

export interface LabMission {
  id: string;
  title: string;
  badge: string;
  description: string;
  trafficUsersQps: number;
  profile: TrafficProfile;
  targetSuccessPct: number;
  targetMaxLatencyMs: number;
  targetMaxCostUsd: number;
  hint: string;
  initialNodes: LabNode[];
  initialEdges: LabEdge[];
  solutionNodes: LabNode[];
  solutionEdges: LabEdge[];
}

export interface ComponentCatalogItem {
  type: LabNodeType;
  label: string;
  shortDesc: string;
  color: 'cyan' | 'amber' | 'emerald' | 'violet' | 'rose';
  defaultCapacity: number;
  baseLatencyMs: number;
  costPerUnitUsd: number;
  whatItDoes: string;
  defaults: Partial<LabNode>;
}

export const COMPONENT_CATALOG: ComponentCatalogItem[] = [
  {
    type: 'users',
    label: 'Traffic / Users',
    shortDesc: 'Nguồn người dùng gửi request',
    color: 'cyan',
    defaultCapacity: 999999,
    baseLatencyMs: 8,
    costPerUnitUsd: 0,
    whatItDoes: 'Phát lưu lượng QPS theo kịch bản (Steady, Read-Heavy, Flash Sale, DDoS Bot, AI).',
    defaults: { replicas: 1 },
  },
  {
    type: 'cdn',
    label: 'CDN Edge Cache',
    shortDesc: 'Hấp thụ 40–70% lưu lượng đọc tĩnh ở biên',
    color: 'emerald',
    defaultCapacity: 180000,
    baseLatencyMs: 6,
    costPerUnitUsd: 180,
    whatItDoes: 'Phục vụ nội dung tĩnh / hot read ngay tại Edge PoP gần user (6ms), giảm mạnh tải về Origin.',
    defaults: { replicas: 1, cacheHitRate: 0.55 },
  },
  {
    type: 'waf',
    label: 'WAF / Rate Limiter',
    shortDesc: 'Chặn Bot DDoS & cắt bão Traffic (Token Bucket)',
    color: 'rose',
    defaultCapacity: 150000,
    baseLatencyMs: 3,
    costPerUnitUsd: 140,
    whatItDoes: 'Lọc bỏ tới 95% Bot DDoS và giới hạn lưu lượng cực đại tránh sập dây chuyền backend.',
    defaults: { replicas: 1, blockBotPct: 0.95, rateLimitCap: 80000 },
  },
  {
    type: 'lb',
    label: 'L7 Load Balancer',
    shortDesc: 'Chia đều tải sang nhiều cụm Server (RR / Least-Conn)',
    color: 'amber',
    defaultCapacity: 120000,
    baseLatencyMs: 4,
    costPerUnitUsd: 120,
    whatItDoes: 'Phân phối tải thông minh sang các nhánh App/GPU Server phía sau và loại bỏ Single Point of Failure.',
    defaults: { replicas: 2, lbAlgorithm: 'least-conn' },
  },
  {
    type: 'app',
    label: 'Stateless App Server',
    shortDesc: 'Xử lý logic API (Scale ngang 1x–16x)',
    color: 'cyan',
    defaultCapacity: 3500,
    baseLatencyMs: 18,
    costPerUnitUsd: 90,
    whatItDoes: 'Chạy API nghiệp vụ không trạng thái. Tăng Replicas sau Load Balancer để nhân công suất tuyến tính.',
    defaults: { replicas: 1 },
  },
  {
    type: 'cache',
    label: 'Redis / Semantic Cache',
    shortDesc: 'Hấp thụ 70–92% Read/Prompt trong 2ms',
    color: 'emerald',
    defaultCapacity: 65000,
    baseLatencyMs: 2,
    costPerUnitUsd: 160,
    whatItDoes: 'Cache-Aside (hoặc Semantic Cache cho LLM): trả kết quả trong 2ms, chỉ đẩy Cache Miss xuống tầng sau!',
    defaults: { replicas: 1, cacheHitRate: 0.82 },
  },
  {
    type: 'queue',
    label: 'Kafka / Async Queue',
    shortDesc: 'San phẳng bão Write Spike (Load Leveling)',
    color: 'violet',
    defaultCapacity: 100000,
    baseLatencyMs: 10,
    costPerUnitUsd: 150,
    whatItDoes: 'Hấp thụ đợt sóng ghi đột biến (Flash Sale) thành dòng chảy đều cho Database/Worker phía sau.',
    defaults: { replicas: 1, smoothingFactor: 0.72 },
  },
  {
    type: 'db',
    label: 'Primary SQL DB',
    shortDesc: 'Lưu trữ ACID (Nghẽn nếu > 4K QPS)',
    color: 'amber',
    defaultCapacity: 4000,
    baseLatencyMs: 24,
    costPerUnitUsd: 260,
    whatItDoes: 'Cơ sở dữ liệu quan hệ chuẩn ACID. Rất mạnh nhất quán nhưng dễ nghẽn nếu bị Read/Write đập thẳng!',
    defaults: { replicas: 1 },
  },
  {
    type: 'shard-db',
    label: 'Sharded NoSQL / Read Replicas',
    shortDesc: 'Mở rộng ngang theo Shard (Consistent Hash)',
    color: 'violet',
    defaultCapacity: 12000,
    baseLatencyMs: 14,
    costPerUnitUsd: 220,
    whatItDoes: 'Phân mảnh dữ liệu theo Shard Key hoặc cụm Read Replicas chịu hàng chục nghìn QPS.',
    defaults: { replicas: 2 },
  },
  {
    type: 'gpu',
    label: 'GPU LLM Inference Pool',
    shortDesc: 'Cụm vLLM (Continuous Batching + PagedKV)',
    color: 'rose',
    defaultCapacity: 1800,
    baseLatencyMs: 190,
    costPerUnitUsd: 480,
    whatItDoes: 'Chạy suy luận LLM trên GPU H100. Chi phí cao nên cần đặt sau Semantic Cache & Prefix-Aware LB!',
    defaults: { replicas: 2 },
  },
];

export const LAB_MISSIONS: LabMission[] = [
  {
    id: 'mission-5k-lb',
    title: 'Thử thách 1: 10,000 QPS Đổ Bộ — Cứu Single Server',
    badge: 'Load Balancing',
    description:
      'Startup của bạn vừa lên trang nhất: 10,000 req/s đổ thẳng vào 1 App Server duy nhất (chịu tối đa 3,500 QPS) khiến server cháy đỏ 285% và rớt 65% request! Hãy kéo **L7 Load Balancer** + tăng **Replicas** App Server và thêm **Redis Cache** bảo vệ DB.',
    trafficUsersQps: 10000,
    profile: 'read-heavy',
    targetSuccessPct: 99,
    targetMaxLatencyMs: 120,
    targetMaxCostUsd: 1600,
    hint: 'Kéo thả L7 Load Balancer vào giữa Users và App Server -> tăng App Server lên 3–4 Replicas -> kéo Redis Cache vào giữa App và SQL DB!',
    initialNodes: [
      { id: 'n-users', type: 'users', label: '10K Users', x: 90, y: 210, replicas: 1, capacityPerUnit: 999999, baseLatencyMs: 8, costPerUnitUsd: 0 },
      { id: 'n-app', type: 'app', label: 'App Server', x: 380, y: 210, replicas: 1, capacityPerUnit: 3500, baseLatencyMs: 18, costPerUnitUsd: 90 },
      { id: 'n-db', type: 'db', label: 'Primary SQL DB', x: 690, y: 210, replicas: 1, capacityPerUnit: 4000, baseLatencyMs: 24, costPerUnitUsd: 260 },
    ],
    initialEdges: [
      { id: 'e1', from: 'n-users', to: 'n-app' },
      { id: 'e2', from: 'n-app', to: 'n-db' },
    ],
    solutionNodes: [
      { id: 's1-u', type: 'users', label: '10K Users', x: 80, y: 210, replicas: 1, capacityPerUnit: 999999, baseLatencyMs: 8, costPerUnitUsd: 0 },
      { id: 's1-lb', type: 'lb', label: 'L7 Load Balancer', x: 255, y: 210, replicas: 1, capacityPerUnit: 120000, baseLatencyMs: 4, costPerUnitUsd: 120, lbAlgorithm: 'least-conn' },
      { id: 's1-app', type: 'app', label: 'App Server', x: 430, y: 210, replicas: 4, capacityPerUnit: 3500, baseLatencyMs: 18, costPerUnitUsd: 90 },
      { id: 's1-cache', type: 'cache', label: 'Redis Cache', x: 605, y: 210, replicas: 1, capacityPerUnit: 65000, baseLatencyMs: 2, costPerUnitUsd: 160, cacheHitRate: 0.85 },
      { id: 's1-db', type: 'db', label: 'Primary SQL DB', x: 775, y: 210, replicas: 1, capacityPerUnit: 4000, baseLatencyMs: 24, costPerUnitUsd: 260 },
    ],
    solutionEdges: [
      { id: 'se1-1', from: 's1-u', to: 's1-lb' },
      { id: 'se1-2', from: 's1-lb', to: 's1-app' },
      { id: 'se1-3', from: 's1-app', to: 's1-cache' },
      { id: 'se1-4', from: 's1-cache', to: 's1-db' },
    ],
  },
  {
    id: 'mission-35k-cache',
    title: 'Thử thách 2: Bão Đọc 35,000 QPS — Giải Cứu Database',
    badge: 'Caching & CDN',
    description:
      'Ứng dụng tin tức/URL Shortener có 95% là lệnh Đọc (35,000 QPS). Cụm App Server đủ khỏe nhưng SQL DB đang chết ngạt! Hãy dùng **CDN Edge** + **Redis Cache** (tinh chỉnh Cache Hit Rate) hoặc **Sharded/Read Replicas** để đạt p99 < 80ms!',
    trafficUsersQps: 35000,
    profile: 'read-heavy',
    targetSuccessPct: 99.5,
    targetMaxLatencyMs: 80,
    targetMaxCostUsd: 2600,
    hint: 'Đặt CDN Edge ngay sau Users (hấp thụ ~55% tải biên) -> nối vào Load Balancer -> App (5+ replicas) -> Redis Cache (85% hit rate) -> SQL DB!',
    initialNodes: [
      { id: 'n-users', type: 'users', label: '35K Readers', x: 80, y: 210, replicas: 1, capacityPerUnit: 999999, baseLatencyMs: 8, costPerUnitUsd: 0 },
      { id: 'n-lb', type: 'lb', label: 'L7 Load Balancer', x: 280, y: 210, replicas: 2, capacityPerUnit: 120000, baseLatencyMs: 4, costPerUnitUsd: 120, lbAlgorithm: 'round-robin' },
      { id: 'n-app', type: 'app', label: 'App Fleet', x: 500, y: 210, replicas: 10, capacityPerUnit: 3500, baseLatencyMs: 18, costPerUnitUsd: 90 },
      { id: 'n-db', type: 'db', label: 'Primary SQL DB', x: 740, y: 210, replicas: 1, capacityPerUnit: 4000, baseLatencyMs: 24, costPerUnitUsd: 260 },
    ],
    initialEdges: [
      { id: 'e1', from: 'n-users', to: 'n-lb' },
      { id: 'e2', from: 'n-lb', to: 'n-app' },
      { id: 'e3', from: 'n-app', to: 'n-db' },
    ],
    solutionNodes: [
      { id: 's2-u', type: 'users', label: '35K Readers', x: 75, y: 210, replicas: 1, capacityPerUnit: 999999, baseLatencyMs: 8, costPerUnitUsd: 0 },
      { id: 's2-cdn', type: 'cdn', label: 'CDN Edge Cache', x: 220, y: 210, replicas: 1, capacityPerUnit: 180000, baseLatencyMs: 6, costPerUnitUsd: 180, cacheHitRate: 0.65 },
      { id: 's2-lb', type: 'lb', label: 'L7 Load Balancer', x: 365, y: 210, replicas: 1, capacityPerUnit: 120000, baseLatencyMs: 4, costPerUnitUsd: 120, lbAlgorithm: 'least-conn' },
      { id: 's2-app', type: 'app', label: 'App Fleet', x: 510, y: 210, replicas: 8, capacityPerUnit: 3500, baseLatencyMs: 18, costPerUnitUsd: 90 },
      { id: 's2-cache', type: 'cache', label: 'Redis Cache', x: 655, y: 210, replicas: 1, capacityPerUnit: 65000, baseLatencyMs: 2, costPerUnitUsd: 160, cacheHitRate: 0.88 },
      { id: 's2-db', type: 'shard-db', label: 'Read Replicas DB', x: 785, y: 210, replicas: 1, capacityPerUnit: 12000, baseLatencyMs: 14, costPerUnitUsd: 220 },
    ],
    solutionEdges: [
      { id: 'se2-1', from: 's2-u', to: 's2-cdn' },
      { id: 'se2-2', from: 's2-cdn', to: 's2-lb' },
      { id: 'se2-3', from: 's2-lb', to: 's2-app' },
      { id: 'se2-4', from: 's2-app', to: 's2-cache' },
      { id: 'se2-5', from: 's2-cache', to: 's2-db' },
    ],
  },
  {
    id: 'mission-flash-sale',
    title: 'Thử thách 3: Flash Sale Spike 60,000 Write QPS',
    badge: 'Queue & Sharding',
    description:
      'Đúng 00:00 Flash Sale, lưu lượng Ghi đơn hàng tăng đột biến lên 60,000 QPS! Cache không hấp thụ được lệnh Ghi (Write-Heavy). Hãy dùng **Kafka Async Queue (Load Leveling)** kết hợp **Sharded DB** & **Load Balanced App Fleet** để xử lý mượt!',
    trafficUsersQps: 60000,
    profile: 'flash-sale',
    targetSuccessPct: 99,
    targetMaxLatencyMs: 140,
    targetMaxCostUsd: 3800,
    hint: 'Nối Users -> LB -> App Fleet (scale replicas hoặc 2 cụm App song song) -> Kafka Queue (làm phẳng 75% spike!) -> Sharded NoSQL DB (2–3 shards)!',
    initialNodes: [
      { id: 'n-users', type: 'users', label: '60K Buyers', x: 80, y: 210, replicas: 1, capacityPerUnit: 999999, baseLatencyMs: 8, costPerUnitUsd: 0 },
      { id: 'n-lb', type: 'lb', label: 'L7 Load Balancer', x: 280, y: 210, replicas: 2, capacityPerUnit: 120000, baseLatencyMs: 4, costPerUnitUsd: 120, lbAlgorithm: 'least-conn' },
      { id: 'n-app', type: 'app', label: 'Order APIs', x: 500, y: 210, replicas: 6, capacityPerUnit: 3500, baseLatencyMs: 18, costPerUnitUsd: 90 },
      { id: 'n-db', type: 'db', label: 'Order SQL DB', x: 740, y: 210, replicas: 1, capacityPerUnit: 4000, baseLatencyMs: 24, costPerUnitUsd: 260 },
    ],
    initialEdges: [
      { id: 'e1', from: 'n-users', to: 'n-lb' },
      { id: 'e2', from: 'n-lb', to: 'n-app' },
      { id: 'e3', from: 'n-app', to: 'n-db' },
    ],
    solutionNodes: [
      { id: 's3-u', type: 'users', label: '60K Buyers', x: 75, y: 220, replicas: 1, capacityPerUnit: 999999, baseLatencyMs: 8, costPerUnitUsd: 0 },
      { id: 's3-lb', type: 'lb', label: 'L7 Load Balancer', x: 240, y: 220, replicas: 2, capacityPerUnit: 120000, baseLatencyMs: 4, costPerUnitUsd: 120, lbAlgorithm: 'least-conn' },
      { id: 's3-app1', type: 'app', label: 'Order API Cluster A', x: 430, y: 135, replicas: 12, capacityPerUnit: 3500, baseLatencyMs: 18, costPerUnitUsd: 90 },
      { id: 's3-app2', type: 'app', label: 'Order API Cluster B', x: 430, y: 305, replicas: 12, capacityPerUnit: 3500, baseLatencyMs: 18, costPerUnitUsd: 90 },
      { id: 's3-q', type: 'queue', label: 'Kafka Async Queue', x: 615, y: 220, replicas: 1, capacityPerUnit: 100000, baseLatencyMs: 10, costPerUnitUsd: 150, smoothingFactor: 0.78 },
      { id: 's3-db', type: 'shard-db', label: 'Sharded Order DB', x: 775, y: 220, replicas: 3, capacityPerUnit: 12000, baseLatencyMs: 14, costPerUnitUsd: 220 },
    ],
    solutionEdges: [
      { id: 'se3-1', from: 's3-u', to: 's3-lb' },
      { id: 'se3-2', from: 's3-lb', to: 's3-app1' },
      { id: 'se3-3', from: 's3-lb', to: 's3-app2' },
      { id: 'se3-4', from: 's3-app1', to: 's3-q' },
      { id: 'se3-5', from: 's3-app2', to: 's3-q' },
      { id: 'se3-6', from: 's3-q', to: 's3-db' },
    ],
  },
  {
    id: 'mission-ddos-bot',
    title: 'Thử thách 4: Chặn Bão Bot DDoS 100,000 QPS',
    badge: 'Security & WAF',
    description:
      '100,000 QPS đang dội vào hệ thống, trong đó **75% là Bot DDoS độc hại** và chỉ 25,000 QPS là khách hàng thật! Toàn bộ backend đang sập. Hãy kéo **WAF / Rate Limiter** lên ngay tuyến đầu để lọc sạch 95% Bot mà không làm ảnh hưởng khách hàng thật!',
    trafficUsersQps: 100000,
    profile: 'ddos-bot',
    targetSuccessPct: 99,
    targetMaxLatencyMs: 110,
    targetMaxCostUsd: 2400,
    hint: 'Kéo WAF / Rate Limiter đặt giữa Users và Load Balancer, giữ Rate Limit Cap >= 35,000 QPS -> thêm Redis Cache trước DB!',
    initialNodes: [
      { id: 'n-users', type: 'users', label: '100K (75% Bot)', x: 80, y: 210, replicas: 1, capacityPerUnit: 999999, baseLatencyMs: 8, costPerUnitUsd: 0 },
      { id: 'n-lb', type: 'lb', label: 'L7 Load Balancer', x: 300, y: 210, replicas: 2, capacityPerUnit: 120000, baseLatencyMs: 4, costPerUnitUsd: 120, lbAlgorithm: 'least-conn' },
      { id: 'n-app', type: 'app', label: 'App Fleet', x: 520, y: 210, replicas: 8, capacityPerUnit: 3500, baseLatencyMs: 18, costPerUnitUsd: 90 },
      { id: 'n-db', type: 'db', label: 'Primary SQL DB', x: 740, y: 210, replicas: 1, capacityPerUnit: 4000, baseLatencyMs: 24, costPerUnitUsd: 260 },
    ],
    initialEdges: [
      { id: 'e1', from: 'n-users', to: 'n-lb' },
      { id: 'e2', from: 'n-lb', to: 'n-app' },
      { id: 'e3', from: 'n-app', to: 'n-db' },
    ],
    solutionNodes: [
      { id: 's4-u', type: 'users', label: '100K (75% Bot)', x: 75, y: 210, replicas: 1, capacityPerUnit: 999999, baseLatencyMs: 8, costPerUnitUsd: 0 },
      { id: 's4-waf', type: 'waf', label: 'WAF / Rate Limiter', x: 220, y: 210, replicas: 1, capacityPerUnit: 150000, baseLatencyMs: 3, costPerUnitUsd: 140, blockBotPct: 0.96, rateLimitCap: 45000 },
      { id: 's4-lb', type: 'lb', label: 'L7 Load Balancer', x: 365, y: 210, replicas: 1, capacityPerUnit: 120000, baseLatencyMs: 4, costPerUnitUsd: 120, lbAlgorithm: 'least-conn' },
      { id: 's4-app', type: 'app', label: 'App Fleet', x: 510, y: 210, replicas: 9, capacityPerUnit: 3500, baseLatencyMs: 18, costPerUnitUsd: 90 },
      { id: 's4-cache', type: 'cache', label: 'Redis Cache', x: 655, y: 210, replicas: 1, capacityPerUnit: 65000, baseLatencyMs: 2, costPerUnitUsd: 160, cacheHitRate: 0.85 },
      { id: 's4-db', type: 'shard-db', label: 'Sharded DB', x: 785, y: 210, replicas: 1, capacityPerUnit: 12000, baseLatencyMs: 14, costPerUnitUsd: 220 },
    ],
    solutionEdges: [
      { id: 'se4-1', from: 's4-u', to: 's4-waf' },
      { id: 'se4-2', from: 's4-waf', to: 's4-lb' },
      { id: 'se4-3', from: 's4-lb', to: 's4-app' },
      { id: 'se4-4', from: 's4-app', to: 's4-cache' },
      { id: 'se4-5', from: 's4-cache', to: 's4-db' },
    ],
  },
  {
    id: 'mission-ai-gpu',
    title: 'Thử thách 5: Phục vụ AI LLM 15,000 QPS Tối ưu Chi phí GPU',
    badge: 'AI Infra & FinOps',
    description:
      '15,000 QPS hỏi chatbot AI (nhiều câu hỏi lặp nghĩa). Nếu đẩy thẳng 15K QPS vào GPU Inference Pool sẽ cần tới 9 cụm GPU siêu đắt ($4,320/tháng)! Hãy kéo **Redis / Semantic Cache** đứng trước **GPU Pool** + dùng **Load Balancer (Consistent Hash)** để giảm mạnh chi phí xuống dưới $2,500 mà vẫn đạt 99.5% Success!',
    trafficUsersQps: 15000,
    profile: 'ai-inference',
    targetSuccessPct: 99.5,
    targetMaxLatencyMs: 320,
    targetMaxCostUsd: 2500,
    hint: 'Users -> L7 Load Balancer (đổi sang Consistent Hash!) -> Redis / Semantic Cache (Hit Rate ~75–80%) -> GPU Inference Pool (chỉ cần 2–3 cụm GPU!)',
    initialNodes: [
      { id: 'n-users', type: 'users', label: '15K AI Prompts', x: 90, y: 210, replicas: 1, capacityPerUnit: 999999, baseLatencyMs: 8, costPerUnitUsd: 0 },
      { id: 'n-lb', type: 'lb', label: 'AI Gateway LB', x: 340, y: 210, replicas: 1, capacityPerUnit: 120000, baseLatencyMs: 4, costPerUnitUsd: 120, lbAlgorithm: 'round-robin' },
      { id: 'n-gpu', type: 'gpu', label: 'GPU LLM Pool', x: 650, y: 210, replicas: 2, capacityPerUnit: 1800, baseLatencyMs: 190, costPerUnitUsd: 480 },
    ],
    initialEdges: [
      { id: 'e1', from: 'n-users', to: 'n-lb' },
      { id: 'e2', from: 'n-lb', to: 'n-gpu' },
    ],
    solutionNodes: [
      { id: 's5-u', type: 'users', label: '15K AI Prompts', x: 90, y: 210, replicas: 1, capacityPerUnit: 999999, baseLatencyMs: 8, costPerUnitUsd: 0 },
      { id: 's5-lb', type: 'lb', label: 'AI Gateway LB', x: 300, y: 210, replicas: 1, capacityPerUnit: 120000, baseLatencyMs: 4, costPerUnitUsd: 120, lbAlgorithm: 'consistent-hash' },
      { id: 's5-cache', type: 'cache', label: 'Semantic Cache', x: 520, y: 210, replicas: 1, capacityPerUnit: 65000, baseLatencyMs: 2, costPerUnitUsd: 160, cacheHitRate: 0.85 },
      { id: 's5-gpu', type: 'gpu', label: 'GPU LLM Pool', x: 745, y: 210, replicas: 3, capacityPerUnit: 1800, baseLatencyMs: 190, costPerUnitUsd: 480 },
    ],
    solutionEdges: [
      { id: 'se5-1', from: 's5-u', to: 's5-lb' },
      { id: 'se5-2', from: 's5-lb', to: 's5-cache' },
      { id: 'se5-3', from: 's5-cache', to: 's5-gpu' },
    ],
  },
];

export function simulateArchitecture(
  nodes: LabNode[],
  edges: LabEdge[],
  incomingQps: number,
  profile: TrafficProfile
): SimulationSummary {
  const nodeMap = new Map<string, LabNode>(nodes.map((n) => [n.id, n]));
  const adj = new Map<string, LabEdge[]>();
  const inDeg = new Map<string, number>();

  for (const n of nodes) {
    adj.set(n.id, []);
    inDeg.set(n.id, 0);
  }
  for (const e of edges) {
    if (nodeMap.has(e.from) && nodeMap.has(e.to) && e.from !== e.to) {
      adj.get(e.from)!.push(e);
      inDeg.set(e.to, (inDeg.get(e.to) ?? 0) + 1);
    }
  }

  // Profile traffic characteristics
  const botRatio = profile === 'ddos-bot' ? 0.75 : 0;
  const readRatio =
    profile === 'read-heavy'
      ? 0.92
      : profile === 'flash-sale'
      ? 0.25
      : profile === 'ai-inference'
      ? 0.85
      : 0.75;
  const spikeMultiplier = profile === 'flash-sale' ? 1.35 : 1.0;

  const botQps = incomingQps * botRatio;
  const legitimateQps = incomingQps - botQps;

  // Track legit & bot flows entering each node
  const inLegit = new Map<string, number>();
  const inBot = new Map<string, number>();
  const inLatency = new Map<string, number>();

  const userNodes = nodes.filter((n) => n.type === 'users');
  const perUserLegit = userNodes.length > 0 ? legitimateQps / userNodes.length : 0;
  const perUserBot = userNodes.length > 0 ? botQps / userNodes.length : 0;

  for (const u of userNodes) {
    inLegit.set(u.id, perUserLegit);
    inBot.set(u.id, perUserBot);
    inLatency.set(u.id, 0);
  }

  // Topological order (Kahn's BFS) with fallback for cycles
  const queue: string[] = [];
  for (const [id, deg] of inDeg.entries()) {
    if (deg === 0) queue.push(id);
  }
  const order: string[] = [];
  const visited = new Set<string>();
  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    order.push(curr);
    visited.add(curr);
    for (const e of adj.get(curr) ?? []) {
      const next = (inDeg.get(e.to) ?? 1) - 1;
      inDeg.set(e.to, next);
      if (next === 0) queue.push(e.to);
    }
  }
  for (const n of nodes) {
    if (!visited.has(n.id)) order.push(n.id);
  }

  const nodeMetrics: Record<string, NodeSimMetrics> = {};
  const edgeFlows: Record<string, number> = {};
  const bottlenecks: string[] = [];
  const architectureTips: string[] = [];

  let totalDroppedLegit = 0;
  let totalBlockedBot = 0;
  let maxPathLatency = 0;
  let monthlyCostUsd = 0;
  let hasReachableBackend = false;

  for (const id of order) {
    const node = nodeMap.get(id)!;
    monthlyCostUsd += node.replicas * node.costPerUnitUsd;

    const legit = inLegit.get(id) ?? 0;
    const bot = inBot.get(id) ?? 0;
    const rawIn = legit + bot;

    if (
      rawIn > 0 &&
      (node.type === 'app' || node.type === 'db' || node.type === 'shard-db' || node.type === 'gpu')
    ) {
      hasReachableBackend = true;
    }

    const totalCapacity = node.replicas * node.capacityPerUnit;
    let outLegit = legit;
    let outBot = bot;
    let absorbed = 0;
    let effectiveLoad = rawIn;
    let localLatency = node.baseLatencyMs;
    let droppedLegit = 0;
    let droppedBot = 0;
    let diagnosis: string | undefined;

    if (node.type === 'users') {
      effectiveLoad = rawIn;
    } else if (node.type === 'cdn') {
      const hitRate = Math.min(0.85, (node.cacheHitRate ?? 0.55) * readRatio);
      absorbed = rawIn * hitRate;
      outLegit = legit * (1 - hitRate);
      outBot = bot * (1 - hitRate * 0.4);
      effectiveLoad = rawIn;
    } else if (node.type === 'waf') {
      const blockRate = node.blockBotPct ?? 0.95;
      const blockedBots = bot * blockRate;
      totalBlockedBot += blockedBots;
      absorbed += blockedBots;
      outBot = bot - blockedBots;

      const cap = node.rateLimitCap ?? totalCapacity;
      const afterBot = outLegit + outBot;
      if (afterBot > cap) {
        const keepRatio = cap / afterBot;
        const capDropLegit = outLegit * (1 - keepRatio);
        droppedLegit += capDropLegit;
        outLegit *= keepRatio;
        outBot *= keepRatio;
        diagnosis = `Rate Limit Cap (${cap.toLocaleString()} QPS) đang cắt bớt traffic hợp lệ — hãy tăng Rate Limit Cap nếu muốn cho thêm user thật qua!`;
      }
      effectiveLoad = rawIn;
    } else if (node.type === 'cache') {
      const effectiveHit =
        profile === 'flash-sale'
          ? (node.cacheHitRate ?? 0.8) * 0.25
          : (node.cacheHitRate ?? 0.82) * readRatio;
      absorbed = rawIn * effectiveHit;
      outLegit = legit * (1 - effectiveHit);
      outBot = bot * (1 - effectiveHit);
      effectiveLoad = rawIn;
    } else if (node.type === 'queue') {
      const smooth = node.smoothingFactor ?? 0.72;
      const smoothedRatio = Math.max(0.22, 1 - smooth * (profile === 'flash-sale' ? 0.95 : 0.45));
      absorbed = rawIn * (1 - smoothedRatio);
      outLegit = legit * smoothedRatio;
      outBot = bot * smoothedRatio;
      effectiveLoad = rawIn;
    } else if (node.type === 'lb') {
      // Consistent hash gives KV-cache / prefix bonus on AI workloads
      if (node.lbAlgorithm === 'consistent-hash' && profile === 'ai-inference') {
        localLatency = Math.max(2, node.baseLatencyMs - 1);
      }
      effectiveLoad = rawIn;
    } else {
      // Compute / Storage / GPU backend
      effectiveLoad = rawIn * (node.type === 'db' || node.type === 'shard-db' ? spikeMultiplier : 1);
    }

    const utilPct = totalCapacity > 0 ? (effectiveLoad / totalCapacity) * 100 : 0;

    if (node.type !== 'users' && effectiveLoad > totalCapacity) {
      const passRatio = totalCapacity / effectiveLoad;
      const ovDropLegit = outLegit * (1 - passRatio);
      const ovDropBot = outBot * (1 - passRatio);
      droppedLegit += ovDropLegit;
      droppedBot += ovDropBot;
      outLegit *= passRatio;
      outBot *= passRatio;

      // Queueing theory latency explosion when utilization > 100%
      localLatency = node.baseLatencyMs * (1 + Math.min(25, Math.pow(utilPct / 100, 2.4) * 4));
      diagnosis = `QUÁ TẢI ${Math.round(utilPct)}% (${Math.round(effectiveLoad).toLocaleString()} / ${totalCapacity.toLocaleString()} QPS)! Đang rớt ${Math.round(ovDropLegit + ovDropBot).toLocaleString()} req/s.`;
    } else if (utilPct > 75 && node.type !== 'users') {
      localLatency = node.baseLatencyMs * (1 + ((utilPct - 70) / 30) * 1.8);
      diagnosis = `Sắp chạm ngưỡng (${Math.round(utilPct)}%) — độ trễ đang tăng theo đường cong hàng đợi (Queueing Latency).`;
    }

    totalDroppedLegit += droppedLegit;

    const status: NodeSimMetrics['status'] =
      rawIn === 0
        ? 'idle'
        : node.type === 'users'
        ? 'healthy'
        : utilPct > 100
        ? 'overloaded'
        : utilPct > 75
        ? 'warning'
        : 'healthy';

    if (status === 'overloaded') {
      bottlenecks.push(`${node.label} quá tải ${Math.round(utilPct)}%`);
    }

    nodeMetrics[id] = {
      nodeId: id,
      incomingQps: Math.round(rawIn),
      effectiveQps: Math.round(effectiveLoad),
      totalCapacity,
      utilizationPct: Math.round(utilPct),
      latencyMs: Math.round(localLatency),
      droppedQps: Math.round(droppedLegit + droppedBot),
      absorbedQps: Math.round(absorbed),
      status,
      diagnosis,
    };

    const cumLatency = (inLatency.get(id) ?? 0) + (rawIn > 0 ? localLatency : 0);
    if (rawIn > 0 && cumLatency > maxPathLatency) {
      maxPathLatency = cumLatency;
    }

    // Propagate downstream along outgoing edges
    const outEdges = adj.get(id) ?? [];
    if (outEdges.length > 0 && outLegit + outBot > 0) {
      // Load Balancer splits traffic cleanly across downstream targets!
      if (node.type === 'lb') {
        const algo = node.lbAlgorithm ?? 'round-robin';
        const weights = outEdges.map((e) => {
          const target = nodeMap.get(e.to);
          if (!target) return 1;
          if (algo === 'least-conn') return Math.max(1, target.replicas * target.capacityPerUnit);
          return 1;
        });
        const wSum = weights.reduce((a, b) => a + b, 0) || 1;
        outEdges.forEach((e, idx) => {
          const share = weights[idx] / wSum;
          const fLegit = outLegit * share;
          const fBot = outBot * share;
          edgeFlows[e.id] = Math.round(fLegit + fBot);
          inLegit.set(e.to, (inLegit.get(e.to) ?? 0) + fLegit);
          inBot.set(e.to, (inBot.get(e.to) ?? 0) + fBot);
          inLatency.set(e.to, Math.max(inLatency.get(e.to) ?? 0, cumLatency));
        });
      } else {
        // Non-LB node splits equally if fanned out (e.g. App -> Cache + Queue or Read Replicas)
        const share = 1 / outEdges.length;
        for (const e of outEdges) {
          const fLegit = outLegit * share;
          const fBot = outBot * share;
          edgeFlows[e.id] = Math.round(fLegit + fBot);
          inLegit.set(e.to, (inLegit.get(e.to) ?? 0) + fLegit);
          inBot.set(e.to, (inBot.get(e.to) ?? 0) + fBot);
          inLatency.set(e.to, Math.max(inLatency.get(e.to) ?? 0, cumLatency));
        }
      }
    }
  }

  // Architectural tips based on observed bottlenecks
  const hasWaf = nodes.some((n) => n.type === 'waf');
  const hasCache = nodes.some((n) => n.type === 'cache' || n.type === 'cdn');
  const hasQueue = nodes.some((n) => n.type === 'queue');
  const hasLb = nodes.some((n) => n.type === 'lb');

  if (!hasReachableBackend) {
    architectureTips.push('Chưa có đường nối từ Users tới App/DB/GPU! Hãy dùng nút "Nối dây" để kết nối các thành phần.');
  }
  if (profile === 'ddos-bot' && !hasWaf) {
    architectureTips.push('75% traffic là Bot DDoS! Hãy kéo thêm "WAF / Rate Limiter" đặt ngay sau Users để chặn bot trước khi vào Load Balancer.');
  }
  if ((profile === 'read-heavy' || profile === 'ai-inference') && !hasCache) {
    architectureTips.push('Lưu lượng thiên về Đọc/Prompt lặp — kéo thêm "CDN Edge" hoặc "Redis / Semantic Cache" để giảm 70–85% tải xuống tầng cuối!');
  }
  if (profile === 'flash-sale' && !hasQueue) {
    architectureTips.push('Flash Sale Write Spike đang đập thẳng vào DB — kéo thêm "Kafka / Async Queue" để san phẳng tải (Load Leveling)!');
  }
  if (incomingQps >= 7000 && !hasLb) {
    architectureTips.push('Lưu lượng lớn mà chưa có "L7 Load Balancer" — kéo Load Balancer vào để chia tải đều sang nhiều Server/Replicas!');
  }

  const handledLegitQps = hasReachableBackend
    ? Math.max(0, legitimateQps - totalDroppedLegit)
    : 0;
  const successRatePct =
    legitimateQps > 0 ? Math.min(100, (handledLegitQps / legitimateQps) * 100) : 100;

  return {
    totalIncomingQps: Math.round(incomingQps),
    legitimateQps: Math.round(legitimateQps),
    botQps: Math.round(botQps),
    handledLegitQps: Math.round(handledLegitQps),
    droppedLegitQps: Math.round(hasReachableBackend ? totalDroppedLegit : legitimateQps),
    blockedBotQps: Math.round(totalBlockedBot),
    successRatePct: Number(successRatePct.toFixed(1)),
    p99LatencyMs: Math.round(maxPathLatency),
    monthlyCostUsd: Math.round(monthlyCostUsd),
    nodeMetrics,
    edgeFlows,
    bottlenecks,
    architectureTips,
    hasReachableBackend,
  };
}
