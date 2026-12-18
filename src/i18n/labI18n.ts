import type { Lang } from './LanguageContext';
import type {
  ComponentCatalogItem,
  LabMission,
  LabNode,
  LabNodeType,
  SimulationSummary,
  TrafficProfile,
} from '../utils/trafficSimulator';

export const PROFILE_LABELS_I18N: Record<TrafficProfile, { vi: string; en: string }> = {
  steady: {
    vi: 'Ổn định (75% Read / 25% Write)',
    en: 'Steady Load (75% Read / 25% Write)',
  },
  'read-heavy': {
    vi: 'Read-Heavy 92% (Tin tức / URL)',
    en: 'Read-Heavy 92% (News / URL Shortener)',
  },
  'flash-sale': {
    vi: 'Flash Sale Spike (75% Write)',
    en: 'Flash Sale Spike (75% Write Burst)',
  },
  'ddos-bot': {
    vi: 'Tấn công Bot DDoS (75% Bot)',
    en: 'Bot DDoS Attack (75% Malicious Bots)',
  },
  'ai-inference': {
    vi: 'AI LLM Prompts (85% Semantic Cacheable)',
    en: 'AI LLM Prompts (85% Semantic Cacheable)',
  },
};

const CATALOG_EN: Record<
  LabNodeType,
  { label: string; shortDesc: string; whatItDoes: string }
> = {
  users: {
    label: 'Traffic / Users',
    shortDesc: 'Incoming request traffic source',
    whatItDoes:
      'Generates live QPS traffic according to the selected workload profile (Steady, Read-Heavy, Flash Sale, DDoS Bot, AI).',
  },
  cdn: {
    label: 'CDN Edge Cache',
    shortDesc: 'Absorbs 40–70% static/hot read traffic at edge',
    whatItDoes:
      'Serves static assets and hot read responses from Edge PoPs near users (~6ms), dramatically cutting origin load.',
  },
  waf: {
    label: 'WAF / Rate Limiter',
    shortDesc: 'Blocks DDoS bots & caps traffic spikes',
    whatItDoes:
      'Filters up to 95% of malicious DDoS bots and enforces a Token Bucket rate cap to prevent cascading backend failures.',
  },
  lb: {
    label: 'L7 Load Balancer',
    shortDesc: 'Distributes traffic across downstream servers',
    whatItDoes:
      'Intelligently distributes requests across downstream App/GPU clusters (Round Robin, Weighted Least-Conn, Consistent Hash).',
  },
  app: {
    label: 'Stateless App Server',
    shortDesc: 'API business logic (horizontal scale 1x–16x)',
    whatItDoes:
      'Runs stateless API logic. Increase replicas behind a Load Balancer to scale throughput linearly.',
  },
  cache: {
    label: 'Redis / Semantic Cache',
    shortDesc: 'Absorbs 70–92% reads/prompts in 2ms',
    whatItDoes:
      'Cache-Aside (or LLM Semantic Cache): serves hits in ~2ms and forwards only cache misses downstream.',
  },
  queue: {
    label: 'Kafka / Async Queue',
    shortDesc: 'Smooths write spikes (Load Leveling)',
    whatItDoes:
      'Absorbs sudden write bursts (Flash Sales) and drains them at a steady rate to protect Databases/Workers.',
  },
  db: {
    label: 'Primary SQL DB',
    shortDesc: 'ACID storage (bottlenecks > 4K QPS)',
    whatItDoes:
      'Strongly consistent relational DB. Great for ACID transactions, but overloads quickly under direct read/write storms.',
  },
  'shard-db': {
    label: 'Sharded NoSQL / Read Replicas',
    shortDesc: 'Scales horizontally by shard / replica',
    whatItDoes:
      'Partitions data via Consistent Hashing or scales reads across replicas to sustain tens of thousands of QPS.',
  },
  gpu: {
    label: 'GPU LLM Inference Pool',
    shortDesc: 'vLLM cluster (Continuous Batching + PagedKV)',
    whatItDoes:
      'Runs LLM inference on H100 GPUs. High $/unit cost—place behind a Semantic Cache & Prefix-Aware LB for FinOps.',
  },
};

const MISSIONS_EN: Record<
  string,
  { title: string; badge: string; description: string; hint: string }
> = {
  'mission-5k-lb': {
    title: 'Mission 1: 10,000 QPS Surge — Rescue Single Server',
    badge: 'Load Balancing',
    description:
      'Your startup just hit the front page: 10,000 req/s slams straight into a single App Server (max 3,500 QPS), spiking it to 286% overload and dropping 65% of traffic! Drag in an **L7 Load Balancer**, scale **App Replicas**, and add **Redis Cache** to protect the DB.',
    hint: 'Drag L7 Load Balancer between Users and App Server -> scale App Server to 3–4 Replicas -> add Redis Cache between App and Primary SQL DB!',
  },
  'mission-35k-cache': {
    title: 'Mission 2: 35,000 QPS Read Storm — Save the Database',
    badge: 'Caching & CDN',
    description:
      'A news / URL-shortener workload is 92% reads (35,000 QPS). Your App Fleet is healthy, but Primary SQL DB is melting! Drag in **CDN Edge** + **Redis Cache** (tune Hit Rate) or **Sharded/Read Replicas** to achieve p99 < 80ms!',
    hint: 'Insert CDN Edge right after Users (~55% edge hit) -> connect to Load Balancer -> App Fleet (5+ replicas) -> Redis Cache (85% hit rate) -> Primary SQL DB!',
  },
  'mission-flash-sale': {
    title: 'Mission 3: 60,000 QPS Flash Sale Write Spike',
    badge: 'Queue & Sharding',
    description:
      'At 00:00 Flash Sale launch, order writes explode to 60,000 QPS! Caches cannot absorb heavy writes. Combine **Kafka Async Queue (Load Leveling)** with **Sharded DB** & a scaled **App Fleet** to survive without dropping orders!',
    hint: 'Wire Users -> LB -> App Fleet (scale up or add parallel App cluster) -> Kafka Queue (75%+ spike smoothing) -> Sharded NoSQL DB (2–3 shards)!',
  },
  'mission-ddos-bot': {
    title: 'Mission 4: Defend Against 100,000 QPS Bot DDoS',
    badge: 'Security & WAF',
    description:
      '100,000 QPS is hammering your edge—**75% are malicious DDoS bots** and only 25,000 QPS are real customers! Your entire stack is down. Drag a **WAF / Rate Limiter** to the front line to block 95% of bots while keeping real users at 99%+ success!',
    hint: 'Place WAF / Rate Limiter between Users and Load Balancer (keep Rate Limit Cap >= 35,000 QPS) -> add Redis Cache before SQL DB!',
  },
  'mission-ai-gpu': {
    title: 'Mission 5: Serve 15,000 QPS AI Prompts on a GPU Budget',
    badge: 'AI Infra & FinOps',
    description:
      '15,000 QPS of chatbot prompts (many semantically repetitive). Sending all 15K straight to GPUs requires 9 GPU pools ($4,320/mo)! Put **Redis / Semantic Cache** in front of **GPU Pool** + switch LB to **Consistent Hash** to keep cost under $2,500/mo at 99.5% success!',
    hint: 'Users -> AI Gateway LB (switch to Consistent Hash) -> Redis / Semantic Cache (~75–80% Hit Rate) -> GPU LLM Pool (only 2–3 replicas needed!)',
  },
};

export function localizeCatalogItem(
  item: ComponentCatalogItem,
  lang: Lang
): ComponentCatalogItem {
  if (lang === 'vi') return item;
  const en = CATALOG_EN[item.type];
  return en ? { ...item, ...en } : item;
}

export function localizeMission(mission: LabMission, lang: Lang): LabMission {
  if (lang === 'vi') return mission;
  const en = MISSIONS_EN[mission.id];
  return en ? { ...mission, ...en } : mission;
}

export function localizeSimSummary(
  sim: SimulationSummary,
  nodes: LabNode[],
  profile: TrafficProfile,
  incomingQps: number,
  lang: Lang
): SimulationSummary {
  if (lang === 'vi') return sim;

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const nodeMetrics: SimulationSummary['nodeMetrics'] = {};
  const bottlenecks: string[] = [];

  for (const [id, m] of Object.entries(sim.nodeMetrics)) {
    const node = nodeMap.get(id);
    let diagnosis = m.diagnosis;
    if (m.status === 'overloaded') {
      bottlenecks.push(`${node?.label ?? id} overloaded at ${m.utilizationPct}%`);
      diagnosis = `OVERLOADED ${m.utilizationPct}% (${m.effectiveQps.toLocaleString()} / ${m.totalCapacity.toLocaleString()} QPS)! Dropping ${m.droppedQps.toLocaleString()} req/s.`;
    } else if (m.status === 'warning') {
      diagnosis = `Approaching saturation (${m.utilizationPct}%) — queueing latency is rising steeply.`;
    } else if (diagnosis && node?.type === 'waf') {
      diagnosis = `Rate Limit Cap (${(node.rateLimitCap ?? m.totalCapacity).toLocaleString()} QPS) is throttling legitimate traffic — raise the cap to let more real users through!`;
    }
    nodeMetrics[id] = { ...m, diagnosis };
  }

  const architectureTips: string[] = [];
  const hasWaf = nodes.some((n) => n.type === 'waf');
  const hasCache = nodes.some((n) => n.type === 'cache' || n.type === 'cdn');
  const hasQueue = nodes.some((n) => n.type === 'queue');
  const hasLb = nodes.some((n) => n.type === 'lb');

  if (!sim.hasReachableBackend) {
    architectureTips.push(
      'No connected path from Users to App/DB/GPU yet! Use "Connect Nodes" to wire your architecture.'
    );
  }
  if (profile === 'ddos-bot' && !hasWaf) {
    architectureTips.push(
      '75% of incoming traffic is malicious DDoS bots! Drag a "WAF / Rate Limiter" right after Users to filter bots before the Load Balancer.'
    );
  }
  if ((profile === 'read-heavy' || profile === 'ai-inference') && !hasCache) {
    architectureTips.push(
      'Workload is Read / Prompt-heavy — drag in a "CDN Edge" or "Redis / Semantic Cache" to absorb 70–85% of load before the backend!'
    );
  }
  if (profile === 'flash-sale' && !hasQueue) {
    architectureTips.push(
      'Flash Sale write spikes are hammering your DB — drag in a "Kafka / Async Queue" to smooth bursts (Load Leveling)!'
    );
  }
  if (incomingQps >= 7000 && !hasLb) {
    architectureTips.push(
      'High QPS without an "L7 Load Balancer" — add a Load Balancer to distribute load cleanly across servers/replicas!'
    );
  }

  return {
    ...sim,
    nodeMetrics,
    bottlenecks,
    architectureTips,
  };
}
