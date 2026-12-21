import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Brain,
  Building2,
  Calculator,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Database,
  Footprints,
  HelpCircle,
  Layers,
  Link2,
  Microscope,
  Radar,
  Scale,
  Server,
  ShieldCheck,
  Wrench,
  XCircle,
  Zap,
} from 'lucide-react';
import type { ArchitectureNode, SystemDesignProblem, SystemDesignWalkthroughStep } from '../types';
import { RichText } from './RichText';
import { useLang } from '../i18n/LanguageContext';
import { localizeSystemDesignProblem } from '../i18n/localize';

interface SystemDesignWorkspaceProps {
  problem: SystemDesignProblem;
  isSolved: boolean;
  onSolved: (problemId: string) => void;
  onBack: () => void;
  onOpenLab?: () => void;
  onPrevProblem?: () => void;
  onNextProblem?: () => void;
}

export const SystemDesignWorkspace: React.FC<SystemDesignWorkspaceProps> = ({
  problem: rawProblem,
  isSolved,
  onSolved,
  onBack,
  onOpenLab,
  onPrevProblem,
  onNextProblem,
}) => {
  const { lang, pick } = useLang();
  const [copiedLink, setCopiedLink] = useState(false);
  const problem = React.useMemo(
    () => localizeSystemDesignProblem(rawProblem, lang),
    [rawProblem, lang]
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string>(problem.nodes[0]?.id ?? '');
  const [activeSubTab, setActiveSubTab] = useState<'walkthrough' | 'blueprint' | 'capacity' | 'scenarios'>('blueprint');
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [nodePositions, setNodePositions] = useState<Record<string, { x: number; y: number }>>(() =>
    Object.fromEntries(problem.nodes.map((n) => [n.id, { x: n.x, y: n.y }]))
  );
  const archCanvasRef = useRef<HTMLDivElement>(null);
  const draggingNodeRef = useRef<string | null>(null);

  // Capacity calculator interactive sliders
  const [dauM, setDauM] = useState(problem.capacity.dauMillions);
  const [writesPerUser, setWritesPerUser] = useState(problem.capacity.writesPerUserPerDay);
  const [rwRatio, setRwRatio] = useState(problem.capacity.readWriteRatio);
  const [payloadBytes, setPayloadBytes] = useState(problem.capacity.payloadBytes);

  // Interactive scenario answers
  const [answers, setAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    setSelectedNodeId(problem.nodes[0]?.id ?? '');
    setActiveSubTab('blueprint');
    setActiveStepIdx(0);
    setNodePositions(
      Object.fromEntries(problem.nodes.map((n) => [n.id, { x: n.x, y: n.y }]))
    );
    setDauM(problem.capacity.dauMillions);
    setWritesPerUser(problem.capacity.writesPerUserPerDay);
    setRwRatio(problem.capacity.readWriteRatio);
    setPayloadBytes(problem.capacity.payloadBytes);
    setAnswers({});
  }, [problem.id]);

  const activeNode: ArchitectureNode | undefined =
    problem.nodes.find((n) => n.id === selectedNodeId) ?? problem.nodes[0];

  // Live capacity math
  const dailyWrites = dauM * 1_000_000 * writesPerUser;
  const avgWriteQps = dailyWrites / 86400;
  const avgReadQps = avgWriteQps * rwRatio;
  const peakReadQps = avgReadQps * 3;
  const writeBandwidthMBs = (avgWriteQps * payloadBytes) / (1024 * 1024);
  const readBandwidthMBs = (avgReadQps * payloadBytes) / (1024 * 1024);
  const storage5YrTB =
    (dailyWrites * 365 * problem.capacity.retentionYears * payloadBytes) /
    1_000_000_000_000;

  const formatNum = (n: number) => {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return n.toFixed(1);
  };

  const walkthroughSteps: SystemDesignWalkthroughStep[] =
    problem.walkthroughSteps && problem.walkthroughSteps.length > 0
      ? problem.walkthroughSteps
      : lang === 'en'
      ? [
          {
            stepTitle: 'Step 1 — Scope Requirements & Scale Signals (5 min)',
            goal: 'Never start drawing boxes immediately! Lock down Functional & Non-Functional Requirements with your interviewer first.',
            mustUnderstand: `Understand this problem’s core pattern is **${problem.primaryPattern}** at **${problem.scaleTarget}**. Clarify early whether the system is Read-heavy vs Write-heavy and Consistency (CP) vs Availability (AP).`,
            whatToSay: `Call out the #1 non-functional constraint upfront: ${problem.nonFunctionalReqs[0] ?? 'Low latency and high availability'}.`,
          },
          {
            stepTitle: 'Step 2 — Back-of-the-Envelope Estimation (5 min)',
            goal: 'Use QPS, bandwidth, and 5-year storage math to PROVE why caching, queues, and sharding are necessary.',
            mustUnderstand: `Convert DAU (${problem.capacity.dauMillions}M) → Average QPS → Peak QPS (×3) and ${problem.capacity.retentionYears}-year Storage. Numbers exceeding 10K QPS/node justify your Cache & Sharding layers.`,
            whatToSay: problem.capacity.notes,
          },
          {
            stepTitle: 'Step 3 — High-Level Data Flow & Layer Separation (15 min)',
            goal: 'Walk end-to-end: Client → Edge/LB → Services → Cache/Queue → Storage along the critical request path.',
            mustUnderstand: `Know the role and internal data structure of every component: ${problem.nodes.map((n) => `**${n.label}**`).join(' → ')}.`,
            whatToSay: 'Separate the synchronous low-latency hot path from heavy async work offloaded to Message Queues.',
            relatedNodeIds: problem.nodes.slice(0, 3).map((n) => n.id),
          },
          {
            stepTitle: 'Step 4 — Deep-Dive Bottlenecks & Data Structures (15 min)',
            goal: 'Proactively tackle the 2–3 hardest Senior/Staff engineering bottlenecks.',
            mustUnderstand: problem.deepDiveChecklist
              .map((c) => `**${c.topic}** (${c.pattern}): ${c.whatToMention}`)
              .join(' • '),
            whatToSay: 'Call out hot keys, race conditions, or unbounded partitions BEFORE the interviewer prompts you!',
            relatedNodeIds: problem.nodes.slice(3).map((n) => n.id),
          },
          {
            stepTitle: 'Step 5 — Failure Modes, Trade-offs & Observability (5 min)',
            goal: 'Demonstrate production maturity: how does the system survive a Cache, DB, or AZ outage?',
            mustUnderstand: 'Every design choice is a **Trade-off** (Consistency vs Latency, RAM vs Disk IOPS, Complexity vs Availability). Cover Circuit Breakers, Fail-Open/Fail-Closed, Multi-AZ Replication, and p99 alerting.',
            whatToSay: 'Wrap up by naming the biggest remaining bottleneck in your design and how it evolves at 10× traffic.',
          },
        ]
      : [
          {
            stepTitle: 'Bước 1 — Chốt Phạm vi & Đọc Tín hiệu Scale (5 phút đầu)',
            goal: 'Không vẽ kiến trúc ngay! Phải chốt rõ Functional & Non-Functional Requirements trước mặt Interviewer.',
            mustUnderstand: `Hiểu bản chất bài toán này là **${problem.primaryPattern}** ở quy mô **${problem.scaleTarget}**. Quyết định sớm hệ thống thiên về Read-heavy hay Write-heavy, ưu tiên Consistency (CP) hay Availability (AP).`,
            whatToSay: `Hãy nhắc rõ 3 yêu cầu cốt lõi: ${problem.nonFunctionalReqs[0] ?? 'Độ trễ thấp & chịu tải cao'}.`,
          },
          {
            stepTitle: 'Bước 2 — Back-of-the-Envelope Estimation (5 phút)',
            goal: 'Dùng con số QPS, băng thông và dung lượng 5 năm để CHỨNG MINH vì sao cần Cache, Queue và Sharding.',
            mustUnderstand: `Biết chuyển từ DAU (${problem.capacity.dauMillions}M) → Average QPS → Peak QPS (×3) và Storage (${problem.capacity.retentionYears} năm). Con số > 10K QPS/node chính là bằng chứng thuyết phục để thêm tầng Cache & Sharding.`,
            whatToSay: problem.capacity.notes,
          },
          {
            stepTitle: 'Bước 3 — Vẽ High-Level Data Flow & Tách Tầng (15 phút)',
            goal: 'Đi từ Client → Edge/LB → Stateless/Stateful Service → Cache/Async Queue → Storage theo đúng luồng Request.',
            mustUnderstand: `Hiểu vai trò và cấu trúc dữ liệu bên trong của từng thành phần: ${problem.nodes.map((n) => `**${n.label}**`).join(' → ')}.`,
            whatToSay: `Tách rõ đường dẫn nóng (Critical Path đồng bộ, p99 thấp) khỏi các tác vụ phụ chạy bất đồng bộ qua Message Queue.`,
            relatedNodeIds: problem.nodes.slice(0, 3).map((n) => n.id),
          },
          {
            stepTitle: 'Bước 4 — Deep-Dive Nút thắt Cổ chai & Cấu trúc Dữ liệu (15 phút)',
            goal: 'Đi thẳng vào 2–3 điểm khó nhất mà Senior/Staff bắt buộc phải giải được.',
            mustUnderstand: problem.deepDiveChecklist
              .map((c) => `**${c.topic}** (${c.pattern}): ${c.whatToMention}`)
              .join(' • '),
            whatToSay: 'Chủ động chỉ ra điểm nghẽn (Hot Key, Race Condition, Unbounded Partition) trước khi interviewer kịp hỏi vặn!',
            relatedNodeIds: problem.nodes.slice(3).map((n) => n.id),
          },
          {
            stepTitle: 'Bước 5 — Failure Modes, Trade-offs & Quan sát hệ thống (5 phút)',
            goal: 'Chứng minh tư duy Production: khi Cache, DB hoặc 1 AZ sập thì hệ thống sống sót thế nào?',
            mustUnderstand: 'Mọi lựa chọn kiến trúc đều là **Trade-off** (đánh đổi Consistency vs Latency, RAM cost vs Disk IOPS, Complexity vs Availability). Biết đặt Circuit Breaker, Fail-Open/Fail-Closed, Multi-AZ Replication và Monitoring p99.',
            whatToSay: 'Kết thúc bằng việc tự phân tích 1 điểm yếu lớn nhất trong thiết kế hiện tại và cách tiến hóa khi traffic tăng thêm 10x.',
          },
        ];

  const allScenariosCorrect =
    problem.scenarios.length > 0 &&
    problem.scenarios.every((sc) => {
      const picked = answers[sc.id];
      return sc.options.find((o) => o.id === picked)?.isBest;
    });

  return (
    <div className="workspace-shell">
      {/* Topbar */}
      <div className="workspace-topbar">
        <div className="workspace-topbar-left">
          <button type="button" className="btn-back" onClick={onBack}>
            <ArrowLeft size={15} />
            {pick('Kho bài tập', 'Problem Bank')}
          </button>
          <div className="workspace-title-group">
            <span className="problem-num">#{problem.number}</span>
            <h2>{problem.title}</h2>
            <span className={`diff-badge diff-${problem.difficulty.toLowerCase()}`}>
              {problem.difficulty}
            </span>
            <span className={`track-badge track-${problem.track}`}>
              {problem.track === 'ai-system-design' ? 'AI System Design' : 'System Design HLD'}
            </span>
            {isSolved && (
              <span className="solved-pill">
                <CheckCircle2 size={13} /> {pick('Đã làm chủ', 'Mastered')}
              </span>
            )}
          </div>
        </div>

        <div className="workspace-topbar-right" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {onPrevProblem && onNextProblem && (
            <div className="problem-nav-group">
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={onPrevProblem}
                title={pick('Bài trước', 'Previous problem')}
                aria-label={pick('Bài trước', 'Previous problem')}
              >
                <ChevronLeft size={14} />
              </button>
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={onNextProblem}
                title={pick('Bài tiếp theo', 'Next problem')}
                aria-label={pick('Bài tiếp theo', 'Next problem')}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
          <button
            type="button"
            className="btn-ghost-sm"
            onClick={() => {
              if (typeof window !== 'undefined') {
                navigator.clipboard?.writeText(window.location.href).catch(() => {});
              }
              setCopiedLink(true);
              window.setTimeout(() => setCopiedLink(false), 1800);
            }}
            title={pick('Sao chép link trực tiếp bài này', 'Copy direct link to this problem')}
          >
            {copiedLink ? <Check size={13} className="text-emerald" /> : <Link2 size={13} />}
            {copiedLink ? pick('Đã chép', 'Copied') : 'Link'}
          </button>
          {onOpenLab && (
            <button
              type="button"
              className="btn-lab-cta"
              onClick={onOpenLab}
            >
              <Zap size={14} />
              {pick('Thử kéo thả & mô phỏng Traffic', 'Try Drag & Drop Traffic Lab')}
            </button>
          )}
          <button
            type="button"
            className="btn-run-primary"
            onClick={() => onSolved(problem.id)}
          >
            <CheckCircle2 size={14} />
            {isSolved
              ? pick('Đã đánh dấu hoàn thành', 'Marked Complete')
              : pick('Hoàn thành bài System Design', 'Complete System Design')}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="sd-layout">
        {/* Left column: Requirements & Pattern Signals */}
        <div className="sd-left-col">
          <div className="sd-scale-banner">
            <Activity size={15} className="text-cyan" />
            <span>{problem.scaleTarget}</span>
          </div>

          <div className="section-card">
            <h3>{pick('Bài toán Kiến trúc Hệ thống', 'System Architecture Problem')}</h3>
            <p className="prose-para"><RichText text={problem.description} /></p>
            <div className="meta-strip" style={{ marginTop: 12 }}>
              <div className="meta-chip">
                <Building2 size={13} />
                <span>{problem.companies.join(' • ')}</span>
              </div>
            </div>
          </div>

          <div className="section-card">
            <h3>{pick('Yêu cầu Chức năng & Phi chức năng', 'Functional & Non-Functional Requirements')}</h3>
            <div className="req-group">
              <div className="req-label">Functional Requirements</div>
              <ul className="bullet-list">
                {problem.functionalReqs.map((r, i) => (
                  <li key={i}><RichText text={r} /></li>
                ))}
              </ul>
            </div>
            <div className="req-group">
              <div className="req-label">Non-Functional Requirements (Scale / SLA)</div>
              <ul className="bullet-list">
                {problem.nonFunctionalReqs.map((r, i) => (
                  <li key={i}><RichText text={r} /></li>
                ))}
              </ul>
            </div>
          </div>

          <div className="section-card">
            <div className="title-with-icon">
              <Radar size={16} className="text-cyan" />
              <h3>
                {pick(
                  'Tín hiệu chọn Kiến trúc (Tại sao thiết kế như vậy?)',
                  'Architecture Signals (Why This Design?)'
                )}
              </h3>
            </div>
            <div className="signals-list" style={{ marginTop: 12 }}>
              {problem.signals.map((sig, i) => (
                <div key={i} className="signal-item">
                  <div className="signal-trigger">{sig.trigger}</div>
                  <div className="signal-meaning">{sig.meaning}</div>
                  <div className="signal-arrow">
                    <Server size={13} />
                    <span>
                      {pick('Giải pháp:', 'Solution:')} <strong>{sig.leadsTo}</strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="section-card">
            <h3>{pick('Checklist ăn điểm Senior Deep-Dive', 'Senior Deep-Dive Checklist')}</h3>
            <div className="checklist-stack">
              {problem.deepDiveChecklist.map((item, idx) => (
                <div key={idx} className="check-item">
                  <div className="check-head">
                    <strong>{item.topic}</strong>
                    <span className="tech-pill">{item.pattern}</span>
                  </div>
                  <p>{item.whatToMention}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Interactive Diagram X-Ray + Capacity + Scenarios */}
        <div className="sd-right-col">
          <div className="pane-tabs">
            <button
              type="button"
              className={activeSubTab === 'blueprint' ? 'is-active' : ''}
              onClick={() => setActiveSubTab('blueprint')}
            >
              <Microscope size={14} />
              {pick(`Sơ đồ Kiến trúc X-Ray (${problem.nodes.length})`, `Architecture X-Ray (${problem.nodes.length})`)}
            </button>
            <button
              type="button"
              className={activeSubTab === 'walkthrough' ? 'is-active' : ''}
              onClick={() => setActiveSubTab('walkthrough')}
            >
              <Footprints size={14} />
              {pick(`Hướng dẫn giải ${walkthroughSteps.length} bước`, `${walkthroughSteps.length}-Step Guide`)}
            </button>
            <button
              type="button"
              className={activeSubTab === 'capacity' ? 'is-active' : ''}
              onClick={() => setActiveSubTab('capacity')}
            >
              <Calculator size={14} />
              {pick('Ước lượng Tải', 'Capacity Estimator')}
            </button>
            <button
              type="button"
              className={activeSubTab === 'scenarios' ? 'is-active' : ''}
              onClick={() => setActiveSubTab('scenarios')}
            >
              <HelpCircle size={14} />
              Trade-off ({problem.scenarios.length})
            </button>
          </div>

          <div className="sd-right-scroll">
            {activeSubTab === 'walkthrough' && (
              <div className="sd-walkthrough-wrap">
                <div className="step-timeline">
                  {walkthroughSteps.map((st, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveStepIdx(idx)}
                      className={`step-node-btn xray-cyan ${activeStepIdx === idx ? 'is-active' : ''}`}
                    >
                      <span className="step-circle">{idx + 1}</span>
                      <span className="step-node-text">
                        <strong>{pick(`Bước ${idx + 1}`, `Step ${idx + 1}`)}</strong>
                        <small>
                          {st.stepTitle.replace(/^(?:Bước|Step) \d+\s*—\s*/, '').slice(0, 26)}...
                        </small>
                      </span>
                    </button>
                  ))}
                </div>

                {walkthroughSteps[activeStepIdx] && (
                  <div className="xray-inspector xray-cyan">
                    <div className="xray-inspector-head">
                      <div className="xray-inspector-title-row">
                        <span className="xray-badge-solid xray-cyan">
                          {pick(
                            `Bước ${activeStepIdx + 1}/${walkthroughSteps.length}`,
                            `Step ${activeStepIdx + 1}/${walkthroughSteps.length}`
                          )}
                        </span>
                        <h4>{walkthroughSteps[activeStepIdx].stepTitle}</h4>
                      </div>
                    </div>

                    <div className="must-understand-box">
                      <div className="mu-label">
                        <Brain size={15} />
                        {pick(
                          'Ở bước này bạn CẦN HIỂU bản chất gì?',
                          'What core principle MUST you understand at this step?'
                        )}
                      </div>
                      <p>
                        <RichText text={walkthroughSteps[activeStepIdx].mustUnderstand} />
                      </p>
                    </div>

                    <div className="xray-grid">
                      <div className="xray-cell">
                        <div className="xray-cell-label">
                          <Layers size={14} /> {pick('Mục tiêu bước này', 'Step Goal')}
                        </div>
                        <p>
                          <RichText text={walkthroughSteps[activeStepIdx].goal} />
                        </p>
                      </div>
                      <div className="xray-cell">
                        <div className="xray-cell-label">
                          <ShieldCheck size={14} />{' '}
                          {pick('Điểm ăn tiền khi trình bày', 'High-Signal Talking Points')}
                        </div>
                        <p>
                          <RichText text={walkthroughSteps[activeStepIdx].whatToSay} />
                        </p>
                      </div>
                    </div>

                    {walkthroughSteps[activeStepIdx].relatedNodeIds && (
                      <div className="sd-jump-nodes">
                        <span>
                          {pick(
                            'Soi nhanh thành phần liên quan trên Sơ đồ X-Ray:',
                            'Jump to related components in Architecture X-Ray:'
                          )}
                        </span>
                        <div className="atlas-link-btns">
                          {walkthroughSteps[activeStepIdx].relatedNodeIds!.map((nid) => {
                            const node = problem.nodes.find((n) => n.id === nid);
                            if (!node) return null;
                            return (
                              <button
                                key={nid}
                                type="button"
                                className="atlas-prob-btn"
                                onClick={() => {
                                  setSelectedNodeId(nid);
                                  setActiveSubTab('blueprint');
                                }}
                              >
                                {node.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="xray-step-footer">
                      <button
                        type="button"
                        className="btn-ghost-sm"
                        onClick={() =>
                          setActiveStepIdx(
                            (activeStepIdx - 1 + walkthroughSteps.length) % walkthroughSteps.length
                          )
                        }
                      >
                        {pick('← Bước trước', '← Previous Step')}
                      </button>
                      <button
                        type="button"
                        className="btn-confirm-step"
                        onClick={() =>
                          setActiveStepIdx((activeStepIdx + 1) % walkthroughSteps.length)
                        }
                      >
                        {pick('Bước tiếp theo →', 'Next Step →')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeSubTab === 'blueprint' && (
              <div className="sd-blueprint-wrap">
                <div className="sd-diagram-hint">
                  {pick(
                    <><strong>Kéo thả tự do các node</strong> để sắp xếp sơ đồ hoặc <strong>bấm vào bất kỳ thành phần nào</strong> để soi chi tiết: Dùng gì? Phương pháp nào? Cấu trúc dữ liệu bên trong? Trade-offs?</>,
                    <><strong>Drag any node freely</strong> to rearrange the diagram, or <strong>click any component</strong> to X-Ray: What tech is used? What pattern? Internal data structure? Trade-offs &amp; Failure Modes?</>
                  )}
                </div>

                {/* Interactive Draggable Architecture Canvas */}
                <div className="arch-canvas" ref={archCanvasRef}>
                  <svg className="arch-edges-svg" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <defs>
                      <marker
                        id="arrow-solid"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="4.5"
                        markerHeight="4.5"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
                      </marker>
                      <marker
                        id="arrow-async"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="4.5"
                        markerHeight="4.5"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
                      </marker>
                    </defs>
                    {problem.edges.map((edge, idx) => {
                      const fromNode = problem.nodes.find((n) => n.id === edge.from);
                      const toNode = problem.nodes.find((n) => n.id === edge.to);
                      if (!fromNode || !toNode) return null;
                      const fp = nodePositions[fromNode.id] ?? { x: fromNode.x, y: fromNode.y };
                      const tp = nodePositions[toNode.id] ?? { x: toNode.x, y: toNode.y };
                      const isConnected =
                        activeNode?.id === fromNode.id || activeNode?.id === toNode.id;

                      return (
                        <g key={idx}>
                          <line
                            x1={fp.x}
                            y1={fp.y}
                            x2={tp.x}
                            y2={tp.y}
                            stroke={
                              edge.async
                                ? '#f59e0b'
                                : isConnected
                                ? '#22d3ee'
                                : '#334155'
                            }
                            strokeWidth={isConnected ? '0.65' : '0.45'}
                            strokeDasharray={edge.async ? '1.6 1.2' : undefined}
                            markerEnd={edge.async ? 'url(#arrow-async)' : 'url(#arrow-solid)'}
                          />
                        </g>
                      );
                    })}
                  </svg>

                  {/* Edge Labels */}
                  {problem.edges.map((edge, idx) => {
                    const fromNode = problem.nodes.find((n) => n.id === edge.from);
                    const toNode = problem.nodes.find((n) => n.id === edge.to);
                    if (!fromNode || !toNode) return null;
                    const fp = nodePositions[fromNode.id] ?? { x: fromNode.x, y: fromNode.y };
                    const tp = nodePositions[toNode.id] ?? { x: toNode.x, y: toNode.y };
                    const mx = (fp.x + tp.x) / 2;
                    const my = (fp.y + tp.y) / 2;
                    return (
                      <div
                        key={`lbl-${idx}`}
                        className={`arch-edge-label ${edge.async ? 'is-async' : ''}`}
                        style={{ left: `${mx}%`, top: `${my}%` }}
                      >
                        {edge.label}
                      </div>
                    );
                  })}

                  {/* Draggable Nodes */}
                  {problem.nodes.map((node) => {
                    const isSelected = node.id === activeNode?.id;
                    const pos = nodePositions[node.id] ?? { x: node.x, y: node.y };
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedNodeId(node.id)}
                        onPointerDown={(e) => {
                          setSelectedNodeId(node.id);
                          draggingNodeRef.current = node.id;
                          e.currentTarget.setPointerCapture(e.pointerId);
                        }}
                        onPointerMove={(e) => {
                          if (draggingNodeRef.current !== node.id || !archCanvasRef.current) return;
                          const rect = archCanvasRef.current.getBoundingClientRect();
                          const nx = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
                          const ny = Math.max(12, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
                          setNodePositions((prev) => ({ ...prev, [node.id]: { x: nx, y: ny } }));
                        }}
                        onPointerUp={() => {
                          draggingNodeRef.current = null;
                        }}
                        className={`arch-node xray-${node.color} ${isSelected ? 'is-selected' : ''}`}
                        style={{ left: `${pos.x}%`, top: `${pos.y}%`, cursor: 'grab' }}
                      >
                        <span className="arch-node-tier">{node.tier.toUpperCase()}</span>
                        <span className="arch-node-title">{node.label}</span>
                        <span className="arch-node-sub">{node.shortRole}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Selected Component X-Ray Inspector */}
                {activeNode && (
                  <div className={`xray-inspector xray-${activeNode.color}`}>
                    <div className="xray-inspector-head">
                      <div className="xray-inspector-title-row">
                        <span className={`xray-badge-solid xray-${activeNode.color}`}>
                          {activeNode.tier.toUpperCase()}
                        </span>
                        <h4>
                          {activeNode.label} — <span className="muted-inline">{activeNode.shortRole}</span>
                        </h4>
                      </div>
                    </div>

                    <div className="xray-grid">
                      <div className="xray-cell">
                        <div className="xray-cell-label">
                          <Wrench size={14} /> {pick('Chỗ này dùng công nghệ gì?', 'What technology is used here?')}
                        </div>
                        <p><RichText text={activeNode.whatIsUsed} /></p>
                      </div>

                      <div className="xray-cell">
                        <div className="xray-cell-label">
                          <Layers size={14} /> {pick('Phương pháp & Pattern áp dụng', 'Method & Pattern Applied')}
                        </div>
                        <p><RichText text={activeNode.methodApplied} /></p>
                      </div>

                      <div className="xray-cell">
                        <div className="xray-cell-label">
                          <Database size={14} /> {pick('Cấu trúc dữ liệu bên trong (Under the Hood)', 'Internal Data Structure (Under the Hood)')}
                        </div>
                        <p><RichText text={activeNode.dataStructureInside} /></p>
                      </div>

                      <div className="xray-cell">
                        <div className="xray-cell-label">
                          <Cpu size={14} /> {pick('Tại sao bắt buộc có thành phần này?', 'Why is this component essential?')}
                        </div>
                        <p><RichText text={activeNode.whyHere} /></p>
                      </div>

                      <div className="xray-cell">
                        <div className="xray-cell-label">
                          <Scale size={14} /> {pick('Đánh đổi (Engineering Trade-offs)', 'Engineering Trade-offs')}
                        </div>
                        <p><RichText text={activeNode.tradeOffs} /></p>
                      </div>

                      <div className="xray-cell xray-cell-pitfall">
                        <div className="xray-cell-label">
                          <ShieldCheck size={14} /> {pick('Khi thành phần này chết (Failure Mitigation)', 'Failure Mode & Mitigation')}
                        </div>
                        <p><RichText text={activeNode.failureMitigation} /></p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeSubTab === 'capacity' && (
              <div className="capacity-wrap">
                <div className="section-card">
                  <h3>
                    {pick(
                      'Mô phỏng Back-of-the-Envelope Estimation (Đổi thông số để xem hệ thống chịu tải)',
                      'Back-of-the-Envelope Capacity Estimator (Tune sliders to model load)'
                    )}
                  </h3>
                  <p className="prose-para">{problem.capacity.notes}</p>

                  <div className="slider-grid">
                    <label className="slider-item">
                      <div className="slider-top">
                        <span>{pick('DAU (Triệu người dùng/ngày)', 'DAU (Million users/day)')}</span>
                        <strong>{dauM}M</strong>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={500}
                        value={dauM}
                        onChange={(e) => setDauM(Number(e.target.value))}
                      />
                    </label>

                    <label className="slider-item">
                      <div className="slider-top">
                        <span>{pick('Số lần Ghi / User / Ngày', 'Writes / User / Day')}</span>
                        <strong>{writesPerUser}</strong>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={100}
                        value={writesPerUser}
                        onChange={(e) => setWritesPerUser(Number(e.target.value))}
                      />
                    </label>

                    <label className="slider-item">
                      <div className="slider-top">
                        <span>{pick('Tỷ lệ Đọc : Ghi (Read:Write Ratio)', 'Read : Write Ratio')}</span>
                        <strong>{rwRatio}:1</strong>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={200}
                        value={rwRatio}
                        onChange={(e) => setRwRatio(Number(e.target.value))}
                      />
                    </label>

                    <label className="slider-item">
                      <div className="slider-top">
                        <span>{pick('Kích thước 1 bản ghi (Bytes)', 'Record Payload Size (Bytes)')}</span>
                        <strong>{payloadBytes} B</strong>
                      </div>
                      <input
                        type="range"
                        min={64}
                        max={4096}
                        step={64}
                        value={payloadBytes}
                        onChange={(e) => setPayloadBytes(Number(e.target.value))}
                      />
                    </label>
                  </div>

                  <div className="kpi-grid">
                    <div className="kpi-card">
                      <div className="kpi-label">{pick('Write QPS (Trung bình)', 'Write QPS (Avg)')}</div>
                      <div className="kpi-value text-cyan">{formatNum(avgWriteQps)} req/s</div>
                      <div className="kpi-sub">Peak (3x): {formatNum(avgWriteQps * 3)} req/s</div>
                    </div>

                    <div className="kpi-card">
                      <div className="kpi-label">{pick('Read QPS (Trung bình)', 'Read QPS (Avg)')}</div>
                      <div className="kpi-value text-emerald">{formatNum(avgReadQps)} req/s</div>
                      <div className="kpi-sub">Peak (3x): {formatNum(peakReadQps)} req/s</div>
                    </div>

                    <div className="kpi-card">
                      <div className="kpi-label">{pick('Băng thông Đọc / Ghi', 'Read / Write Bandwidth')}</div>
                      <div className="kpi-value text-amber">{readBandwidthMBs.toFixed(1)} MB/s</div>
                      <div className="kpi-sub">Write Ingress: {writeBandwidthMBs.toFixed(2)} MB/s</div>
                    </div>

                    <div className="kpi-card">
                      <div className="kpi-label">
                        {pick(
                          `Lưu trữ ${problem.capacity.retentionYears} năm (Raw)`,
                          `${problem.capacity.retentionYears}-Year Storage (Raw)`
                        )}
                      </div>
                      <div className="kpi-value text-violet">{storage5YrTB.toFixed(2)} TB</div>
                      <div className="kpi-sub">
                        {pick('Với Replication x3:', 'With 3x Replication:')}{' '}
                        {(storage5YrTB * 3).toFixed(2)} TB
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeSubTab === 'scenarios' && (
              <div className="scenarios-wrap">
                {problem.scenarios.map((sc, sIdx) => {
                  const chosenId = answers[sc.id];
                  return (
                    <div key={sc.id} className="section-card scenario-card">
                      <div className="scenario-ctx">
                        <AlertTriangle size={14} className="text-amber" />
                        <span>{sc.context}</span>
                      </div>
                      <h4>
                        {pick(`Tình huống #${sIdx + 1}:`, `Scenario #${sIdx + 1}:`)}{' '}
                        <RichText text={sc.question} />
                      </h4>

                      <div className="scenario-options">
                        {sc.options.map((opt) => {
                          const isPicked = chosenId === opt.id;
                          const showState = Boolean(chosenId);
                          let cls = 'scenario-opt';
                          if (isPicked) {
                            cls += opt.isBest ? ' is-correct' : ' is-wrong';
                          } else if (showState && opt.isBest) {
                            cls += ' is-best-reveal';
                          }

                          return (
                            <button
                              key={opt.id}
                              type="button"
                              className={cls}
                              onClick={() =>
                                setAnswers((prev) => ({ ...prev, [sc.id]: opt.id }))
                              }
                            >
                              <div className="opt-top">
                                <span className="opt-letter">{opt.id.toUpperCase()}</span>
                                <span className="opt-label"><RichText text={opt.label} /></span>
                              </div>
                              {isPicked && (
                                <div className="opt-critique">
                                  {opt.isBest ? (
                                    <CheckCircle2 size={14} className="text-emerald" />
                                  ) : (
                                    <XCircle size={14} className="text-rose" />
                                  )}
                                  <span><RichText text={opt.critique} /></span>
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {allScenariosCorrect && (
                  <div className="sd-complete-banner">
                    <CheckCircle2 size={18} className="text-emerald" />
                    <span>
                      {pick(
                        'Tuyệt vời! Bạn đã xử lý chính xác toàn bộ tình huống Trade-off của bài System Design này.',
                        'Excellent! You solved every architecture trade-off scenario in this System Design problem.'
                      )}
                    </span>
                    {!isSolved && (
                      <button
                        type="button"
                        className="btn-run-primary"
                        onClick={() => onSolved(problem.id)}
                      >
                        {pick('Lưu hoàn thành', 'Save Completion')}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
