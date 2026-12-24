import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Box,
  Check,
  CheckCircle2,
  Cpu,
  DollarSign,
  Gauge,
  GripVertical,
  Layers,
  Lightbulb,
  Link2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Share2,
  ShieldAlert,
  Sliders,
  Sparkles,
  Trash2,
  Trophy,
  Wand2,
  Zap,
} from 'lucide-react';
import {
  COMPONENT_CATALOG,
  LAB_MISSIONS,
  simulateArchitecture,
  type ComponentCatalogItem,
  type LabEdge,
  type LabMission,
  type LabNode,
  type LabNodeType,
  type LoadBalanceAlgo,
  type TrafficProfile,
} from '../utils/trafficSimulator';
import { RichText } from './RichText';
import { useLang } from '../i18n/LanguageContext';
import {
  PROFILE_LABELS_I18N,
  localizeCatalogItem,
  localizeMission,
  localizeSimSummary,
} from '../i18n/labI18n';

const CANVAS_W = 860;
const CANVAS_H = 440;
const LAB_PASSED_KEY = 'corecraft_lab_passed_v1';

const TrafficLab3D = lazy(() =>
  import('./TrafficLab3D').then((m) => ({ default: m.TrafficLab3D }))
);

const NODE_COLORS: Record<LabNodeType, string> = {
  users: 'cyan',
  cdn: 'emerald',
  waf: 'rose',
  lb: 'amber',
  app: 'cyan',
  cache: 'emerald',
  queue: 'violet',
  db: 'amber',
  'shard-db': 'violet',
  gpu: 'rose',
};

let nodeCounter = 100;

export const ArchitectureLabView: React.FC = () => {
  const { lang, pick } = useLang();
  const [activeMissionId, setActiveMissionId] = useState<string>(LAB_MISSIONS[0].id);
  const [nodes, setNodes] = useState<LabNode[]>(() =>
    LAB_MISSIONS[0].initialNodes.map((n) => ({ ...n }))
  );
  const [edges, setEdges] = useState<LabEdge[]>(() =>
    LAB_MISSIONS[0].initialEdges.map((e) => ({ ...e }))
  );
  const [incomingQps, setIncomingQps] = useState<number>(LAB_MISSIONS[0].trafficUsersQps);
  const [profile, setProfile] = useState<TrafficProfile>(LAB_MISSIONS[0].profile);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    LAB_MISSIONS[0].initialNodes[1]?.id ?? null
  );
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [connectMode, setConnectMode] = useState<boolean>(false);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState<boolean>(true);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [copiedScore, setCopiedScore] = useState<boolean>(false);
  const [passedMissions, setPassedMissions] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(LAB_PASSED_KEY);
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      // ignore storage errors
    }
    return new Set();
  });

  // Dragging an existing node on canvas
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    nodeId: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const rawActiveMission: LabMission | null =
    LAB_MISSIONS.find((m) => m.id === activeMissionId) ?? null;
  const activeMission: LabMission | null = rawActiveMission
    ? localizeMission(rawActiveMission, lang)
    : null;

  const localizedCatalog = useMemo(
    () => COMPONENT_CATALOG.map((item) => localizeCatalogItem(item, lang)),
    [lang]
  );

  const rawSim = useMemo(
    () => simulateArchitecture(nodes, edges, incomingQps, profile),
    [nodes, edges, incomingQps, profile]
  );

  const sim = useMemo(
    () => localizeSimSummary(rawSim, nodes, profile, incomingQps, lang),
    [rawSim, nodes, profile, incomingQps, lang]
  );

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;

  const missionPassed =
    activeMission !== null &&
    sim.hasReachableBackend &&
    sim.successRatePct >= activeMission.targetSuccessPct &&
    sim.p99LatencyMs <= activeMission.targetMaxLatencyMs &&
    sim.monthlyCostUsd <= activeMission.targetMaxCostUsd;

  useEffect(() => {
    if (missionPassed && activeMission) {
      setPassedMissions((prev) => {
        if (prev.has(activeMission.id)) return prev;
        const next = new Set(prev);
        next.add(activeMission.id);
        try {
          localStorage.setItem(LAB_PASSED_KEY, JSON.stringify(Array.from(next)));
        } catch {
          // ignore
        }
        return next;
      });
    }
  }, [missionPassed, activeMission?.id]);

  const loadReferenceSolution = () => {
    if (!rawActiveMission) return;
    setNodes(rawActiveMission.solutionNodes.map((n) => ({ ...n })));
    setEdges(rawActiveMission.solutionEdges.map((e) => ({ ...e })));
    setIncomingQps(rawActiveMission.trafficUsersQps);
    setProfile(rawActiveMission.profile);
    setSelectedNodeId(rawActiveMission.solutionNodes[1]?.id ?? null);
    setConnectMode(false);
    setConnectFromId(null);
  };

  const handleCopyScore = () => {
    const title = activeMission
      ? activeMission.title
      : pick('CoreCraft Traffic Sandbox', 'CoreCraft Traffic Sandbox');
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}#/lab`
        : 'https://hiep-bi.github.io/corecraft-interview-arena/#/lab';
    const text = pick(
      `⚡ CoreCraft Traffic Lab — ${title}\n✅ Kết quả: ${sim.successRatePct}% Success · p99 ${sim.p99LatencyMs}ms · $${sim.monthlyCostUsd}/mo (${incomingQps.toLocaleString()} QPS)\n👉 Thử sức miễn phí: ${url}`,
      `⚡ CoreCraft Traffic Lab — ${title}\n✅ Result: ${sim.successRatePct}% Success · p99 ${sim.p99LatencyMs}ms · $${sim.monthlyCostUsd}/mo (${incomingQps.toLocaleString()} QPS)\n👉 Try it free: ${url}`
    );
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedScore(true);
    window.setTimeout(() => setCopiedScore(false), 2000);
  };

  const loadMission = (mission: LabMission) => {
    setActiveMissionId(mission.id);
    setNodes(mission.initialNodes.map((n) => ({ ...n })));
    setEdges(mission.initialEdges.map((e) => ({ ...e })));
    setIncomingQps(mission.trafficUsersQps);
    setProfile(mission.profile);
    setSelectedNodeId(mission.initialNodes[1]?.id ?? mission.initialNodes[0]?.id ?? null);
    setConnectMode(false);
    setConnectFromId(null);
    setShowHint(false);
  };

  const loadFreeSandbox = () => {
    setActiveMissionId('free-sandbox');
    setNodes([
      { id: 'free-u', type: 'users', label: 'Users Traffic', x: 80, y: 210, replicas: 1, capacityPerUnit: 999999, baseLatencyMs: 8, costPerUnitUsd: 0 },
      { id: 'free-lb', type: 'lb', label: 'L7 Load Balancer', x: 280, y: 210, replicas: 2, capacityPerUnit: 120000, baseLatencyMs: 4, costPerUnitUsd: 120, lbAlgorithm: 'least-conn' },
      { id: 'free-app', type: 'app', label: 'App Servers', x: 490, y: 210, replicas: 4, capacityPerUnit: 3500, baseLatencyMs: 18, costPerUnitUsd: 90 },
      { id: 'free-db', type: 'db', label: 'Primary SQL DB', x: 720, y: 210, replicas: 1, capacityPerUnit: 4000, baseLatencyMs: 24, costPerUnitUsd: 260 },
    ]);
    setEdges([
      { id: 'fe1', from: 'free-u', to: 'free-lb' },
      { id: 'fe2', from: 'free-lb', to: 'free-app' },
      { id: 'fe3', from: 'free-app', to: 'free-db' },
    ]);
    setIncomingQps(12000);
    setProfile('steady');
    setSelectedNodeId('free-lb');
    setConnectMode(false);
    setConnectFromId(null);
    setShowHint(false);
  };

  const createNodeFromCatalog = (item: ComponentCatalogItem, x: number, y: number) => {
    nodeCounter++;
    const clampedX = Math.max(70, Math.min(CANVAS_W - 70, Math.round(x / 10) * 10));
    const clampedY = Math.max(55, Math.min(CANVAS_H - 55, Math.round(y / 10) * 10));
    const newNode: LabNode = {
      id: `node-${nodeCounter}`,
      type: item.type,
      label: item.label,
      x: clampedX,
      y: clampedY,
      replicas: item.defaults.replicas ?? 1,
      capacityPerUnit: item.defaultCapacity,
      baseLatencyMs: item.baseLatencyMs,
      costPerUnitUsd: item.costPerUnitUsd,
      cacheHitRate: item.defaults.cacheHitRate,
      lbAlgorithm: item.defaults.lbAlgorithm,
      blockBotPct: item.defaults.blockBotPct,
      rateLimitCap: item.defaults.rateLimitCap,
      smoothingFactor: item.defaults.smoothingFactor,
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(newNode.id);
  };

  // Drag from toolbox -> drop on canvas
  const handlePaletteDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    type: LabNodeType
  ) => {
    e.dataTransfer.setData('application/x-corecraft-node', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleCanvasDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleCanvasDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/x-corecraft-node') as LabNodeType;
    const item = localizedCatalog.find((c) => c.type === type);
    if (!item || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const dropX = (e.clientX - rect.left) * scaleX;
    const dropY = (e.clientY - rect.top) * scaleY;
    createNodeFromCatalog(item, dropX, dropY);
  };

  const handleConnectNodeClick = (nodeId: string) => {
    if (!connectFromId) {
      setConnectFromId(nodeId);
    } else if (connectFromId === nodeId) {
      setConnectFromId(null);
    } else {
      const exists = edges.some((ed) => ed.from === connectFromId && ed.to === nodeId);
      if (!exists) {
        setEdges((prev) => [
          ...prev,
          { id: `edge-${Date.now()}-${Math.random()}`, from: connectFromId, to: nodeId },
        ]);
      }
      setConnectFromId(null);
    }
  };

  const handleMoveNode = (nodeId: string, x: number, y: number) => {
    setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, x, y } : n)));
  };

  const handleDropCatalogType = (type: LabNodeType, x: number, y: number) => {
    const item = localizedCatalog.find((c) => c.type === type);
    if (!item) return;
    createNodeFromCatalog(item, x, y);
  };

  // Pointer drag for moving nodes smoothly on canvas
  const handleNodePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    node: LabNode
  ) => {
    e.stopPropagation();

    if (connectMode) {
      handleConnectNodeClick(node.id);
      return;
    }

    setSelectedNodeId(node.id);
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const pointerX = (e.clientX - rect.left) * scaleX;
    const pointerY = (e.clientY - rect.top) * scaleY;

    dragStateRef.current = {
      nodeId: node.id,
      offsetX: pointerX - node.x,
      offsetY: pointerY - node.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleNodePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ds = dragStateRef.current;
    if (!ds || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const scaleY = CANVAS_H / rect.height;
    const rawX = (e.clientX - rect.left) * scaleX - ds.offsetX;
    const rawY = (e.clientY - rect.top) * scaleY - ds.offsetY;

    const nx = Math.max(68, Math.min(CANVAS_W - 68, Math.round(rawX / 10) * 10));
    const ny = Math.max(52, Math.min(CANVAS_H - 52, Math.round(rawY / 10) * 10));

    setNodes((prev) =>
      prev.map((n) => (n.id === ds.nodeId ? { ...n, x: nx, y: ny } : n))
    );
  };

  const handleNodePointerUp = () => {
    dragStateRef.current = null;
  };

  const updateSelectedNode = (patch: Partial<LabNode>) => {
    if (!selectedNodeId) return;
    setNodes((prev) =>
      prev.map((n) => (n.id === selectedNodeId ? { ...n, ...patch } : n))
    );
  };

  const deleteNode = (id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    setEdges((prev) => prev.filter((e) => e.from !== id && e.to !== id));
    if (selectedNodeId === id) setSelectedNodeId(null);
    if (connectFromId === id) setConnectFromId(null);
  };

  const deleteEdge = (edgeId: string) => {
    setEdges((prev) => prev.filter((e) => e.id !== edgeId));
  };

  const formatQps = (n: number) => {
    if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
    return String(n);
  };

  return (
    <div className="lab-page">
      {/* Top Mission & Traffic Control Strip */}
      <div className="lab-header-panel">
        <div className="lab-missions-row">
          <div className="lab-title-badge">
            <Zap size={16} className="text-amber" />
            <strong>
              {pick(
                'Phòng Lab Kéo Thả & Mô phỏng Traffic',
                'Interactive Drag & Drop Traffic Lab'
              )}
            </strong>
            <span className="lab-progress-chip">
              <Trophy size={12} className="text-emerald" />
              {passedMissions.size}/{LAB_MISSIONS.length}
            </span>
          </div>

          <div className="mission-pills">
            {LAB_MISSIONS.map((rawM, idx) => {
              const m = localizeMission(rawM, lang);
              const isCleared = passedMissions.has(m.id);
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`${activeMissionId === m.id ? 'is-active' : ''} ${
                    isCleared ? 'is-cleared' : ''
                  }`}
                  onClick={() => loadMission(rawM)}
                >
                  <span className="m-idx">
                    {isCleared ? '✓' : `#${idx + 1}`}
                  </span>
                  <span>{m.badge}</span>
                </button>
              );
            })}
            <button
              type="button"
              className={activeMissionId === 'free-sandbox' ? 'is-active' : ''}
              onClick={loadFreeSandbox}
            >
              <Sparkles size={13} /> {pick('Tự do (Sandbox)', 'Free Sandbox')}
            </button>
          </div>
        </div>

        {/* Mission Brief + Goals */}
        {activeMission && (
          <div className={`mission-brief ${missionPassed ? 'is-passed' : ''}`}>
            <div className="mission-brief-left">
              <div className="mission-brief-title">
                {missionPassed ? (
                  <Trophy size={17} className="text-emerald" />
                ) : (
                  <Gauge size={17} className="text-cyan" />
                )}
                <strong>{activeMission.title}</strong>
                {missionPassed && (
                  <span className="mission-pass-chip">
                    <CheckCircle2 size={13} />{' '}
                    {pick('ĐẠT CHUẨN PRODUCTION!', 'PRODUCTION READY!')}
                  </span>
                )}
              </div>
              <p>
                <RichText text={activeMission.description} />
              </p>
              {showHint && (
                <div className="mission-hint-box">
                  <Lightbulb size={14} className="text-amber" />
                  <span>
                    <strong>{pick('Gợi ý kiến trúc:', 'Architecture Hint:')}</strong>{' '}
                    {activeMission.hint}
                  </span>
                </div>
              )}
            </div>

            <div className="mission-targets">
              <div
                className={`mt-pill ${
                  sim.successRatePct >= activeMission.targetSuccessPct ? 'is-ok' : 'is-fail'
                }`}
              >
                <span>Success ≥ {activeMission.targetSuccessPct}%</span>
                <strong>{sim.successRatePct}%</strong>
              </div>
              <div
                className={`mt-pill ${
                  sim.p99LatencyMs <= activeMission.targetMaxLatencyMs && sim.hasReachableBackend
                    ? 'is-ok'
                    : 'is-fail'
                }`}
              >
                <span>p99 ≤ {activeMission.targetMaxLatencyMs}ms</span>
                <strong>{sim.p99LatencyMs}ms</strong>
              </div>
              <div
                className={`mt-pill ${
                  sim.monthlyCostUsd <= activeMission.targetMaxCostUsd ? 'is-ok' : 'is-fail'
                }`}
              >
                <span>
                  {pick('Chi phí', 'Cost')} ≤ ${activeMission.targetMaxCostUsd}
                </span>
                <strong>${sim.monthlyCostUsd}/mo</strong>
              </div>
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={() => setShowHint((v) => !v)}
              >
                <Lightbulb size={13} />{' '}
                {showHint
                  ? pick('Ẩn gợi ý', 'Hide Hint')
                  : pick('Xem gợi ý', 'Show Hint')}
              </button>
              <button
                type="button"
                className="btn-ref-solution"
                onClick={loadReferenceSolution}
                title={pick(
                  'Tải kiến trúc chuẩn Senior để xem cách vượt qua thử thách này',
                  'Load Senior reference architecture to see how to pass this mission'
                )}
              >
                <Wand2 size={13} />{' '}
                {pick('Kiến trúc mẫu', 'Reference Solution')}
              </button>
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={handleCopyScore}
                title={pick(
                  'Sao chép kết quả & link Phòng Lab để chia sẻ',
                  'Copy your architecture score & Lab link to share'
                )}
              >
                {copiedScore ? (
                  <Check size={13} className="text-emerald" />
                ) : (
                  <Share2 size={13} />
                )}{' '}
                {copiedScore
                  ? pick('Đã chép!', 'Copied!')
                  : pick('Khoe kết quả', 'Share Score')}
              </button>
            </div>
          </div>
        )}

        {/* Live Traffic Controls + Global KPIs */}
        <div className="lab-controls-bar">
          <div className="lab-slider-ctrl">
            <div className="lab-ctrl-label">
              <Activity size={14} className="text-cyan" />
              <span>{pick('Lưu lượng Traffic:', 'Incoming Traffic:')}</span>
              <strong className="text-cyan">{incomingQps.toLocaleString()} QPS</strong>
            </div>
            <input
              type="range"
              min={500}
              max={150000}
              step={500}
              value={incomingQps}
              onChange={(e) => setIncomingQps(Number(e.target.value))}
            />
          </div>

          <select
            className="diff-select"
            value={profile}
            onChange={(e) => setProfile(e.target.value as TrafficProfile)}
            aria-label={pick('Kịch bản lưu lượng', 'Traffic workload profile')}
          >
            {(Object.keys(PROFILE_LABELS_I18N) as TrafficProfile[]).map((k) => (
              <option key={k} value={k}>
                {PROFILE_LABELS_I18N[k][lang]}
              </option>
            ))}
          </select>

          <div className="lab-action-btns">
            <div
              className="view-mode-toggle"
              role="group"
              aria-label={pick('Chế độ hiển thị 3D / 2D', '3D / 2D View Mode')}
            >
              <button
                type="button"
                className={viewMode === '3d' ? 'is-active' : ''}
                onClick={() => setViewMode('3d')}
              >
                <Box size={13} /> 3D
              </button>
              <button
                type="button"
                className={viewMode === '2d' ? 'is-active' : ''}
                onClick={() => setViewMode('2d')}
              >
                <Layers size={13} /> 2D
              </button>
            </div>

            <button
              type="button"
              className={`btn-connect-toggle ${connectMode ? 'is-active' : ''}`}
              onClick={() => {
                setConnectMode((v) => !v);
                setConnectFromId(null);
              }}
            >
              <Link2 size={14} />
              {connectMode
                ? connectFromId
                  ? pick('Đang nối... Chọn node đích!', 'Connecting... Pick target node!')
                  : pick(
                      'Chế độ Nối dây (Bấm nguồn → đích)',
                      'Connect Mode (Click source → target)'
                    )
                : pick('Nối dây giữa 2 Node', 'Connect Nodes')}
            </button>

            <button
              type="button"
              className="btn-ghost-sm"
              onClick={() => setIsAnimating((v) => !v)}
            >
              {isAnimating ? <Pause size={13} /> : <Play size={13} />}
              {isAnimating
                ? pick('Dừng luồng', 'Pause Flow')
                : pick('Chạy luồng', 'Resume Flow')}
            </button>

            <button
              type="button"
              className="btn-ghost-sm"
              onClick={() =>
                rawActiveMission ? loadMission(rawActiveMission) : loadFreeSandbox()
              }
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>
        </div>
      </div>

      {/* Main 3-Column Interactive Lab Workspace */}
      <div className="lab-workspace">
        {/* Column 1: Draggable Component Palette */}
        <aside className="lab-palette">
          <div className="lab-panel-title">
            <Plus size={14} className="text-cyan" />
            <span>{pick('Kéo thả linh kiện vào Sơ đồ', 'Drag Components onto Canvas')}</span>
          </div>
          <div className="palette-list">
            {localizedCatalog.map((item) => (
              <div
                key={item.type}
                draggable
                onDragStart={(e) => handlePaletteDragStart(e, item.type)}
                className={`palette-item xray-${item.color}`}
                title={pick(
                  'Kéo thả vào vùng sơ đồ bên phải, hoặc bấm nút + để thêm nhanh',
                  'Drag onto the canvas on the right, or click + to add quickly'
                )}
              >
                <GripVertical size={14} className="palette-grip" />
                <div className="palette-info">
                  <strong>{item.label}</strong>
                  <small>{item.shortDesc}</small>
                </div>
                <button
                  type="button"
                  className="palette-add-btn"
                  onClick={() =>
                    createNodeFromCatalog(
                      item,
                      220 + ((nodes.length * 75) % 420),
                      100 + ((nodes.length * 55) % 240)
                    )
                  }
                  aria-label={pick(`Thêm ${item.label}`, `Add ${item.label}`)}
                >
                  <Plus size={13} />
                </button>
              </div>
            ))}
          </div>
        </aside>

        {/* Column 2: Interactive Drag-and-Drop Canvas + Live Telemetry */}
        <div className="lab-center">
          {/* Live KPI Ribbon */}
          <div className="lab-kpi-ribbon">
            <div className="rkpi">
              <span>{pick('Success Rate (User thật)', 'Success Rate (Real Users)')}</span>
              <strong
                className={
                  sim.successRatePct >= 99
                    ? 'text-emerald'
                    : sim.successRatePct >= 85
                    ? 'text-amber'
                    : 'text-rose'
                }
              >
                {sim.successRatePct}%
              </strong>
            </div>
            <div className="rkpi">
              <span>p99 Latency</span>
              <strong
                className={
                  sim.p99LatencyMs <= 120
                    ? 'text-emerald'
                    : sim.p99LatencyMs <= 350
                    ? 'text-amber'
                    : 'text-rose'
                }
              >
                {sim.p99LatencyMs} ms
              </strong>
            </div>
            <div className="rkpi">
              <span>{pick('Đã xử lý / Bị rớt', 'Handled / Dropped')}</span>
              <strong>
                <span className="text-emerald">{formatQps(sim.handledLegitQps)}</span> /{' '}
                <span className={sim.droppedLegitQps > 0 ? 'text-rose' : 'text-muted'}>
                  {formatQps(sim.droppedLegitQps)}
                </span>
              </strong>
            </div>
            {sim.botQps > 0 && (
              <div className="rkpi">
                <span>{pick('Bot DDoS đã chặn', 'DDoS Bots Blocked')}</span>
                <strong className="text-cyan">
                  {formatQps(sim.blockedBotQps)} / {formatQps(sim.botQps)}
                </strong>
              </div>
            )}
            <div className="rkpi">
              <span>{pick('Chi phí ước tính', 'Est. Monthly Cost')}</span>
              <strong className="text-violet">
                <DollarSign size={13} style={{ display: 'inline', verticalAlign: '-2px' }} />
                {sim.monthlyCostUsd}/mo
              </strong>
            </div>
          </div>

          {/* Interactive 3D Datacenter OR 2D Blueprint Canvas */}
          {viewMode === '3d' ? (
            <Suspense
              fallback={
                <div className="lab-3d-loading">
                  <Box size={20} className="text-cyan" />
                  <span>
                    {pick(
                      'Đang khởi tạo Phòng Lab 3D WebGL...',
                      'Initializing 3D WebGL Datacenter...'
                    )}
                  </span>
                </div>
              }
            >
              <TrafficLab3D
                nodes={nodes}
                edges={edges}
                sim={sim}
                selectedNodeId={selectedNodeId}
                connectMode={connectMode}
                connectFromId={connectFromId}
                isAnimating={isAnimating}
                onSelectNode={setSelectedNodeId}
                onConnectClick={handleConnectNodeClick}
                onMoveNode={handleMoveNode}
                onDeleteEdge={deleteEdge}
                onDropCatalogItem={handleDropCatalogType}
                onWebGLUnavailable={() => setViewMode('2d')}
              />
            </Suspense>
          ) : (
            <div
              ref={canvasRef}
              className={`lab-canvas ${connectMode ? 'is-connect-mode' : ''}`}
              onDragOver={handleCanvasDragOver}
              onDrop={handleCanvasDrop}
              onClick={() => {
                if (!connectMode) setSelectedNodeId(null);
              }}
            >
            <div className="canvas-guide-pill">
              {connectMode
                ? connectFromId
                  ? pick(
                      '🔗 Bấm vào Node ĐÍCH để hoàn tất đường nối (bấm lại nguồn để hủy)',
                      '🔗 Click the TARGET node to connect (click source again to cancel)'
                    )
                  : pick(
                      '🔗 Chế độ Nối dây: Bấm Node NGUỒN rồi bấm Node ĐÍCH • Bấm vào nhãn dây để xóa dây',
                      '🔗 Connect Mode: Click SOURCE then TARGET node • Click an edge badge to disconnect'
                    )
                : pick(
                    '✋ Kéo Node để sắp xếp • Kéo linh kiện từ cột trái thả vào đây • Bấm vào nhãn dây giữa 2 node để ngắt kết nối',
                    '✋ Drag nodes to rearrange • Drag components from the left panel • Click any edge badge to cut a link'
                  )}
            </div>

            {/* SVG Edges with Animated Flow */}
            <svg
              className="lab-svg-layer"
              viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
              preserveAspectRatio="none"
            >
              <defs>
                <marker
                  id="lab-arrow"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
                </marker>
                <marker
                  id="lab-arrow-hot"
                  viewBox="0 0 10 10"
                  refX="9"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#fb7185" />
                </marker>
              </defs>

              {edges.map((edge) => {
                const fromNode = nodes.find((n) => n.id === edge.from);
                const toNode = nodes.find((n) => n.id === edge.to);
                if (!fromNode || !toNode) return null;

                const flow = sim.edgeFlows[edge.id] ?? 0;
                const toStatus = sim.nodeMetrics[toNode.id]?.status;
                const isHot = toStatus === 'overloaded';
                const strokeColor = isHot
                  ? '#fb7185'
                  : flow > 0
                  ? '#38bdf8'
                  : '#334155';

                return (
                  <g key={edge.id}>
                    <line
                      x1={fromNode.x}
                      y1={fromNode.y}
                      x2={toNode.x}
                      y2={toNode.y}
                      stroke={strokeColor}
                      strokeOpacity={flow > 0 ? 0.35 : 0.6}
                      strokeWidth={flow > 20000 ? 4 : flow > 5000 ? 3 : 2}
                    />
                    {flow > 0 && (
                      <line
                        x1={fromNode.x}
                        y1={fromNode.y}
                        x2={toNode.x}
                        y2={toNode.y}
                        stroke={strokeColor}
                        strokeWidth={2.5}
                        strokeDasharray="8 8"
                        className={isAnimating ? 'flow-dash-anim' : ''}
                        markerEnd={isHot ? 'url(#lab-arrow-hot)' : 'url(#lab-arrow)'}
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Clickable Edge QPS Labels (Click to Disconnect Edge!) */}
            {edges.map((edge) => {
              const fromNode = nodes.find((n) => n.id === edge.from);
              const toNode = nodes.find((n) => n.id === edge.to);
              if (!fromNode || !toNode) return null;
              const mx = ((fromNode.x + toNode.x) / 2 / CANVAS_W) * 100;
              const my = ((fromNode.y + toNode.y) / 2 / CANVAS_H) * 100;
              const flow = sim.edgeFlows[edge.id] ?? 0;

              return (
                <button
                  key={`el-${edge.id}`}
                  type="button"
                  className="lab-edge-pill"
                  style={{ left: `${mx}%`, top: `${my}%` }}
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteEdge(edge.id);
                  }}
                  title={pick(
                    'Bấm để ngắt đường nối này (để chèn Load Balancer / Cache / Queue vào giữa)',
                    'Click to disconnect this edge (so you can insert a Load Balancer / Cache / Queue in between)'
                  )}
                >
                  <span>{formatQps(flow)}/s</span>
                  <span className="edge-del-x">×</span>
                </button>
              );
            })}

            {/* Draggable Live Architecture Nodes */}
            {nodes.map((node) => {
              const metric = sim.nodeMetrics[node.id];
              const util = metric?.utilizationPct ?? 0;
              const status = metric?.status ?? 'idle';
              const isSelected = node.id === selectedNodeId;
              const isConnectSrc = node.id === connectFromId;
              const leftPct = (node.x / CANVAS_W) * 100;
              const topPct = (node.y / CANVAS_H) * 100;

              return (
                <div
                  key={node.id}
                  onClick={(e) => e.stopPropagation()}
                  onPointerDown={(e) => handleNodePointerDown(e, node)}
                  onPointerMove={handleNodePointerMove}
                  onPointerUp={handleNodePointerUp}
                  className={`lab-node status-${status} xray-${NODE_COLORS[node.type]} ${
                    isSelected ? 'is-selected' : ''
                  } ${isConnectSrc ? 'is-connect-src' : ''}`}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                >
                  <div className="lab-node-head">
                    <span className="lab-node-type">{node.type.toUpperCase()}</span>
                    {node.type !== 'users' && (
                      <span className="lab-replica-chip">×{node.replicas}</span>
                    )}
                  </div>
                  <div className="lab-node-title">{node.label}</div>

                  {node.type !== 'users' ? (
                    <>
                      <div className="lab-meter-track">
                        <div
                          className={`lab-meter-fill fill-${status}`}
                          style={{ width: `${Math.min(100, util)}%` }}
                        />
                      </div>
                      <div className="lab-node-stats">
                        <span>{formatQps(metric?.incomingQps ?? 0)} QPS</span>
                        <strong className={`stat-${status}`}>{util}%</strong>
                      </div>
                    </>
                  ) : (
                    <div className="lab-node-stats">
                      <span className="text-cyan">
                        {pick('Phát', 'Emit')} {formatQps(metric?.incomingQps ?? 0)} QPS
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
            </div>
          )}

          {/* Real-Time Bottleneck Diagnostics */}
          <div className="lab-diagnostics">
            {sim.bottlenecks.length > 0 ? (
              <div className="diag-alert is-danger">
                <AlertTriangle size={16} />
                <div>
                  <strong>
                    {pick('Phát hiện nút thắt quá tải:', 'Overloaded Bottlenecks Detected:')}
                  </strong>{' '}
                  {sim.bottlenecks.join(' • ')}
                </div>
              </div>
            ) : sim.hasReachableBackend ? (
              <div className="diag-alert is-ok">
                <CheckCircle2 size={16} />
                <div>
                  <strong>
                    {pick(
                      'Hệ thống đang chịu tải khỏe mạnh!',
                      'Architecture is healthy under load!'
                    )}
                  </strong>{' '}
                  {pick(
                    'Toàn bộ các tầng đều dưới ngưỡng quá tải.',
                    'All tiers are operating safely below saturation.'
                  )}
                </div>
              </div>
            ) : null}

            {sim.architectureTips.length > 0 && (
              <div className="diag-tips">
                {sim.architectureTips.map((tip, i) => (
                  <div key={i} className="diag-tip-row">
                    <ShieldAlert size={14} className="text-amber" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Column 3: Node Inspector & Parameter Tuner */}
        <aside className="lab-inspector">
          <div className="lab-panel-title">
            <Sliders size={14} className="text-cyan" />
            <span>{pick('Tinh chỉnh thông số Node', 'Node Inspector & Tuner')}</span>
          </div>

          {!selectedNode ? (
            <div className="inspector-empty">
              {pick(
                'Bấm vào bất kỳ thành phần nào trên sơ đồ để tinh chỉnh số Replicas / Shards, Cache Hit Rate, Thuật toán Load Balancing, hoặc xóa node.',
                'Click any component on the canvas to tune Replicas / Shards, Cache Hit Rate, Load Balancing Algorithm, or delete the node.'
              )}
            </div>
          ) : (
            <div className="inspector-body">
              <div className="insp-head">
                <div>
                  <span className={`xray-badge-solid xray-${NODE_COLORS[selectedNode.type]}`}>
                    {selectedNode.type.toUpperCase()}
                  </span>
                  <h4>{selectedNode.label}</h4>
                </div>
                {selectedNode.type !== 'users' && (
                  <button
                    type="button"
                    className="btn-danger-sm"
                    onClick={() => deleteNode(selectedNode.id)}
                    title={pick('Xóa thành phần này', 'Delete this component')}
                  >
                    <Trash2 size={13} /> {pick('Xóa', 'Delete')}
                  </button>
                )}
              </div>

              <p className="insp-desc">
                {localizedCatalog.find((c) => c.type === selectedNode.type)?.whatItDoes}
              </p>

              {/* Node live telemetry */}
              {sim.nodeMetrics[selectedNode.id] && selectedNode.type !== 'users' && (
                <div className="insp-metrics-box">
                  <div>
                    <span>{pick('Tải vào:', 'Incoming Load:')}</span>{' '}
                    <strong>
                      {sim.nodeMetrics[selectedNode.id].incomingQps.toLocaleString()} QPS
                    </strong>
                  </div>
                  <div>
                    <span>{pick('Công suất tối đa:', 'Max Capacity:')}</span>{' '}
                    <strong>
                      {sim.nodeMetrics[selectedNode.id].totalCapacity.toLocaleString()} QPS
                    </strong>
                  </div>
                  <div>
                    <span>{pick('Mức sử dụng:', 'Utilization:')}</span>{' '}
                    <strong className={`stat-${sim.nodeMetrics[selectedNode.id].status}`}>
                      {sim.nodeMetrics[selectedNode.id].utilizationPct}%
                    </strong>
                  </div>
                  <div>
                    <span>{pick('Độ trễ tầng này:', 'Tier Latency:')}</span>{' '}
                    <strong>{sim.nodeMetrics[selectedNode.id].latencyMs} ms</strong>
                  </div>
                  {sim.nodeMetrics[selectedNode.id].absorbedQps > 0 && (
                    <div>
                      <span>{pick('Đã hấp thụ / chặn:', 'Absorbed / Blocked:')}</span>{' '}
                      <strong className="text-emerald">
                        {sim.nodeMetrics[selectedNode.id].absorbedQps.toLocaleString()} QPS
                      </strong>
                    </div>
                  )}
                  {sim.nodeMetrics[selectedNode.id].diagnosis && (
                    <div className="insp-diag-msg">
                      {sim.nodeMetrics[selectedNode.id].diagnosis}
                    </div>
                  )}
                </div>
              )}

              {/* Tunable sliders */}
              {selectedNode.type !== 'users' && (
                <div className="insp-controls">
                  <label className="insp-slider">
                    <div className="slider-top">
                      <span>
                        {selectedNode.type === 'shard-db'
                          ? pick('Số Shards / Read Replicas', 'Shards / Read Replicas')
                          : pick('Số Replicas / Instances', 'Replicas / Instances')}
                      </span>
                      <strong>
                        ×{selectedNode.replicas} ($
                        {selectedNode.replicas * selectedNode.costPerUnitUsd}/mo)
                      </strong>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={16}
                      value={selectedNode.replicas}
                      onChange={(e) =>
                        updateSelectedNode({ replicas: Number(e.target.value) })
                      }
                    />
                  </label>

                  {(selectedNode.type === 'cache' || selectedNode.type === 'cdn') && (
                    <label className="insp-slider">
                      <div className="slider-top">
                        <span>Cache Hit Rate</span>
                        <strong>{Math.round((selectedNode.cacheHitRate ?? 0.8) * 100)}%</strong>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={95}
                        step={5}
                        value={Math.round((selectedNode.cacheHitRate ?? 0.8) * 100)}
                        onChange={(e) =>
                          updateSelectedNode({
                            cacheHitRate: Number(e.target.value) / 100,
                          })
                        }
                      />
                    </label>
                  )}

                  {selectedNode.type === 'lb' && (
                    <label className="insp-slider">
                      <div className="slider-top">
                        <span>
                          {pick('Thuật toán Load Balancing', 'Load Balancing Algorithm')}
                        </span>
                      </div>
                      <select
                        className="diff-select"
                        value={selectedNode.lbAlgorithm ?? 'round-robin'}
                        onChange={(e) =>
                          updateSelectedNode({
                            lbAlgorithm: e.target.value as LoadBalanceAlgo,
                          })
                        }
                      >
                        <option value="round-robin">
                          {pick(
                            'Round Robin (Chia đều nhánh)',
                            'Round Robin (Equal Split)'
                          )}
                        </option>
                        <option value="least-conn">
                          {pick(
                            'Weighted Least-Conn (Chia theo công suất)',
                            'Weighted Least-Conn (Capacity-Aware)'
                          )}
                        </option>
                        <option value="consistent-hash">
                          {pick(
                            'Consistent Hash / Prefix-Aware (Tối ưu Cache/AI)',
                            'Consistent Hash / Prefix-Aware (Cache & AI Affinity)'
                          )}
                        </option>
                      </select>
                    </label>
                  )}

                  {selectedNode.type === 'waf' && (
                    <>
                      <label className="insp-slider">
                        <div className="slider-top">
                          <span>{pick('Tỷ lệ lọc Bot DDoS', 'DDoS Bot Filter Rate')}</span>
                          <strong>{Math.round((selectedNode.blockBotPct ?? 0.95) * 100)}%</strong>
                        </div>
                        <input
                          type="range"
                          min={50}
                          max={98}
                          value={Math.round((selectedNode.blockBotPct ?? 0.95) * 100)}
                          onChange={(e) =>
                            updateSelectedNode({
                              blockBotPct: Number(e.target.value) / 100,
                            })
                          }
                        />
                      </label>
                      <label className="insp-slider">
                        <div className="slider-top">
                          <span>Rate Limit Cap (QPS)</span>
                          <strong>
                            {(selectedNode.rateLimitCap ?? 80000).toLocaleString()}
                          </strong>
                        </div>
                        <input
                          type="range"
                          min={5000}
                          max={150000}
                          step={5000}
                          value={selectedNode.rateLimitCap ?? 80000}
                          onChange={(e) =>
                            updateSelectedNode({ rateLimitCap: Number(e.target.value) })
                          }
                        />
                      </label>
                    </>
                  )}

                  {selectedNode.type === 'queue' && (
                    <label className="insp-slider">
                      <div className="slider-top">
                        <span>
                          {pick(
                            'Khả năng san phẳng Spike (Load Leveling)',
                            'Spike Smoothing (Load Leveling)'
                          )}
                        </span>
                        <strong>
                          {Math.round((selectedNode.smoothingFactor ?? 0.72) * 100)}%
                        </strong>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={85}
                        step={5}
                        value={Math.round((selectedNode.smoothingFactor ?? 0.72) * 100)}
                        onChange={(e) =>
                          updateSelectedNode({
                            smoothingFactor: Number(e.target.value) / 100,
                          })
                        }
                      />
                    </label>
                  )}
                </div>
              )}

              <button
                type="button"
                className="btn-cta-xray"
                style={{ marginTop: 10 }}
                onClick={() => {
                  setConnectMode(true);
                  setConnectFromId(selectedNode.id);
                }}
              >
                <Link2 size={14} />{' '}
                {pick(
                  `Nối dây từ "${selectedNode.label}" sang node khác`,
                  `Connect "${selectedNode.label}" to another node`
                )}
              </button>
            </div>
          )}

          {/* Quick How-To */}
          <div className="insp-howto">
            <div className="mu-label">
              <Cpu size={13} /> {pick('Cách dùng nhanh (3 bước)', 'Quick Start (3 Steps)')}
            </div>
            <ol>
              <li>
                {pick(
                  <><strong>Kéo linh kiện</strong> từ cột trái thả vào sơ đồ (hoặc bấm <code>+</code>).</>,
                  <><strong>Drag components</strong> from the left panel onto the canvas (or click <code>+</code>).</>
                )}
              </li>
              <li>
                {pick(
                  <>Bấm vào <strong>nhãn dây <code>×</code></strong> để cắt dây cũ, rồi bấm <strong>Nối dây</strong> để chèn Load Balancer / Cache / Queue vào giữa!</>,
                  <>Click an <strong>edge badge <code>×</code></strong> to cut an existing link, then use <strong>Connect Nodes</strong> to insert a Load Balancer / Cache / Queue!</>
                )}
              </li>
              <li>
                {pick(
                  <>Bấm từng node để tăng <strong>Replicas / Hit Rate</strong> và nhìn tải giảm xanh ngay lập tức!</>,
                  <>Click any node to scale <strong>Replicas / Hit Rate</strong> and watch overloaded tiers turn green live!</>
                )}
              </li>
            </ol>
          </div>
        </aside>
      </div>
    </div>
  );
};
