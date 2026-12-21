# CoreCraft — Big Tech Engineering & Interview Arena

> **Beyond Vibe-Coding:** Master hand-coding, algorithmic invariants, distributed System Design, and production AI Engineering — 100% free, zero login, fully bilingual (**Vietnamese / English**).

**[Live Demo (GitHub Pages)](https://hiep-bi.github.io/corecraft-interview-arena/)** · **[Interactive Drag & Drop Traffic Lab](https://hiep-bi.github.io/corecraft-interview-arena/#/lab)** · **[Pattern Atlas](https://hiep-bi.github.io/corecraft-interview-arena/#/atlas)**

![CoreCraft Interactive Traffic & Load Balancing Lab](docs/preview-lab.png)

---

## Why CoreCraft?

In the era of AI coding assistants, generating working prototypes takes minutes—but passing Big Tech interviews and keeping high-traffic production systems alive under 10K–100K QPS requires deep mastery of **data structures, code architecture, distributed systems, and AI infrastructure**.

CoreCraft is a browser-native engineering arena built to train genuine engineering judgment rather than rote memorization:

- **100 Curated Problems (`50 Software Engineer + 50 AI Engineer`)** backed by **182 automated in-browser unit tests**:
  - **Software Engineer (50):** 30 DSA Hand-Coding + 12 Low-Level Design (LRU/LFU Cache, Token Bucket Rate Limiter, Promise Pool, Circuit Breaker, Event Bus...) + 8 System Design HLD Blueprints.
  - **AI Engineer (50):** 20 AI/ML Core (Scaled Dot-Product Attention, Numerically Stable Softmax, LoRA, KV Cache, BPE Tokenizer, RoPE...) + 20 LLM/Agent/RAG LLD (Hybrid RRF, MMR Reranker, ReAct Loop, Guardrails, Semantic Cache...) + 10 AI System Design HLD Blueprints.
- **Interactive Code X-Ray & Step-by-Step Guided Walkthroughs:** Click any block of code to inspect *what structure is used, which pattern applies, what core invariant you must understand at that step, dry-run trace, and classic Big Tech interview pitfalls*.
- **Interactive Drag & Drop Traffic & Load Balancing Lab (`10K – 100K QPS`):**
  - Drag, wire, and live-tune **10 real infrastructure components** (`CDN Edge`, `WAF / Rate Limiter`, `L7 Load Balancer`, `Stateless App Server`, `Redis / Semantic Cache`, `Kafka Async Queue`, `Primary SQL DB`, `Sharded NoSQL`, `GPU LLM Inference Pool`).
  - **5 Graded Production Rescue Missions** (*10K QPS Surge*, *35K Read Storm*, *60K Flash Sale Spike*, *100K Bot DDoS*, *15K AI LLM GPU FinOps*) + **One-Click Senior Reference Solutions** + **Free Sandbox**.
- **Anti-Vibe Hand-Code Editor:** In-browser Web Worker JS test runner with infinite-loop protection, autosaved drafts (`localStorage`), countdown timer, and **Strict Interview Mode** (hides pattern hints & warns on large code pastes).
- **Instant Bilingual (`VI | EN`) & 18-Pattern Atlas:** One-click Vietnamese/English switching across all 100 problems, X-Ray walkthroughs, System Design blueprints, and live Traffic Lab diagnostics.

---

## Technical Architecture

```mermaid
flowchart LR
  UI["React 19 + TypeScript + Hash Router"] --> I18N["Bilingual Overlay Engine (VI / EN)"]
  UI --> Editor["HandCodeEditor + Autosave"]
  Editor --> Worker["Isolated Web Worker JS Runner (Timeout Guard)"]
  UI --> Lab["Drag & Drop Canvas (Pointer Events + SVG Flow)"]
  Lab --> Sim["DAG Traffic & Queueing Latency Simulator"]
  UI --> XRay["Line-Range Code X-Ray + 5-Step HLD Walkthrough"]
```

- **Zero Backend / Zero Login:** Everything runs client-side with zero external API keys; progress, solved problems, cleared Lab missions, language preference, and code drafts persist cleanly in `localStorage`.
- **Sandboxed Execution:** User code executes inside ephemeral Blob Web Workers (`src/utils/codeRunner.ts`) with strict execution timeouts to guard against infinite loops.
- **Real-Time DAG Traffic Engine:** `src/utils/trafficSimulator.ts` computes topological traffic propagation across arbitrary user-wired graphs, modeling read/write ratios, DDoS bot filtering, cache/CDN hit absorption, Kafka spike leveling, load-balancer routing algorithms (`Round Robin`, `Weighted Least-Conn`, `Consistent Hash`), queueing tail latency (p99), and monthly cloud FinOps cost.
- **Code-Split Production Build:** Vite `manualChunks` splits vendor, SWE dataset, AI dataset, and EN localization overlays cleanly for fast initial load.

---

## Local Development

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build    # TypeScript check + production Vite bundle
```

---

## Tech Stack

- **Frontend:** React 19, TypeScript 5.8, Vite 6, Lucide Icons
- **Execution & Simulation:** Web Workers API, Custom DAG Traffic Simulator, Pointer-Event Drag-and-Drop SVG Canvas
- **Deployment:** Static GitHub Pages (`dist/` on `gh-pages` branch)

---

Built with care by **Hiệp Phạm** — [LinkedIn](https://www.linkedin.com/in/hieppham0601/) · [GitHub](https://github.com/Hiep-Bi)
