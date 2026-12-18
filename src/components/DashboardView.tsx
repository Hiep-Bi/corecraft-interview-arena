import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Blocks,
  Bot,
  Brain,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  Microscope,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  AI_CORE_PROBLEMS,
  AI_LLD_PROBLEMS,
  AI_PROBLEMS,
  AI_SYSTEM_DESIGN_PROBLEMS,
  ALL_PROBLEMS,
  DSA_PROBLEMS,
  LLD_PROBLEMS,
  SWE_PROBLEMS,
  SYSTEM_DESIGN_PROBLEMS,
} from '../data';
import type { AnyProblem, Difficulty, RoleId, TrackId } from '../types';

interface DashboardViewProps {
  solvedIds: Set<string>;
  onSelectProblem: (problemId: string) => void;
  onOpenAtlas: () => void;
  onOpenLab: () => void;
}

const TRACK_LABELS: Record<TrackId, string> = {
  dsa: 'DSA Code Tay',
  lld: 'Kiến trúc LLD',
  'system-design': 'System Design',
  'ai-core': 'AI/ML Core',
  'ai-lld': 'LLM & Agent LLD',
  'ai-system-design': 'AI System Design',
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  solvedIds,
  onSelectProblem,
  onOpenAtlas,
  onOpenLab,
}) => {
  const [roleFilter, setRoleFilter] = useState<'all' | RoleId>('all');
  const [trackFilter, setTrackFilter] = useState<'all' | TrackId>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | Difficulty>('all');
  const [query, setQuery] = useState('');

  const handleChangeRole = (nextRole: 'all' | RoleId) => {
    setRoleFilter(nextRole);
    setTrackFilter('all');
  };

  const rolePool = useMemo(() => {
    if (roleFilter === 'swe') return SWE_PROBLEMS;
    if (roleFilter === 'ai') return AI_PROBLEMS;
    return ALL_PROBLEMS;
  }, [roleFilter]);

  const filteredProblems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rolePool.filter((p) => {
      if (trackFilter !== 'all' && p.track !== trackFilter) return false;
      if (diffFilter !== 'all' && p.difficulty !== diffFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        (p.topic && p.topic.toLowerCase().includes(q)) ||
        p.primaryPattern.toLowerCase().includes(q) ||
        p.techniques.some((t) => t.toLowerCase().includes(q)) ||
        p.companies.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [rolePool, trackFilter, diffFilter, query]);

  const countSolved = (list: AnyProblem[]) =>
    list.filter((p) => solvedIds.has(p.id)).length;

  const poolSolved = countSolved(rolePool);
  const readinessPct =
    rolePool.length > 0 ? Math.round((poolSolved / rolePool.length) * 100) : 0;

  return (
    <div className="dashboard-page">
      {/* Hero Section */}
      <section className="hero-panel">
        <div className="hero-left">
          <div className="eyebrow">
            <ShieldCheck size={14} /> BIG TECH ENGINEERING ARENA • 100 BÀI THỰC CHIẾN
          </div>
          <h1>
            Thoát khỏi bẫy <span className="grad-text">Vibe-Code</span> — Làm chủ Software Engineer &amp; AI Engineer
          </h1>
          <p className="hero-desc">
            <strong>{SWE_PROBLEMS.length} câu Software Engineer</strong> (DSA, LLD, System Design) +{' '}
            <strong>{AI_PROBLEMS.length} câu AI Engineer</strong> (Code tay Attention, BPE, LoRA, BM25, PagedAttention, ReAct Agent &amp; AI System Design) — mỗi bài đều có{' '}
            <strong>Hướng dẫn giải từng bước</strong> chỉ rõ <em>bước nào cần hiểu bản chất gì</em>.
          </p>

          {/* Role Switcher Pills */}
          <div className="role-switcher">
            <button
              type="button"
              className={roleFilter === 'all' ? 'is-active' : ''}
              onClick={() => handleChangeRole('all')}
            >
              <Sparkles size={14} />
              Tất cả ({ALL_PROBLEMS.length})
            </button>
            <button
              type="button"
              className={roleFilter === 'swe' ? 'is-active is-swe' : ''}
              onClick={() => handleChangeRole('swe')}
            >
              <Code2 size={14} />
              Software Engineer ({SWE_PROBLEMS.length})
            </button>
            <button
              type="button"
              className={roleFilter === 'ai' ? 'is-active is-ai' : ''}
              onClick={() => handleChangeRole('ai')}
            >
              <Brain size={14} />
              AI Engineer ({AI_PROBLEMS.length})
            </button>
          </div>

          <div className="hero-actions">
            <button
              type="button"
              className="btn-run-primary btn-lg"
              onClick={() =>
                onSelectProblem(
                  roleFilter === 'ai' ? AI_PROBLEMS[0].id : ALL_PROBLEMS[0].id
                )
              }
            >
              {roleFilter === 'ai' ? <Brain size={16} /> : <Code2 size={16} />}
              {roleFilter === 'ai'
                ? 'Bắt đầu AI Engineer #51 ngay'
                : 'Bắt đầu bài #1 ngay'}
            </button>
            <button
              type="button"
              className="btn-lab-cta btn-lg"
              onClick={onOpenLab}
            >
              <Zap size={16} />
              Mở Lab Kéo Thả &amp; Mô phỏng 100K QPS
            </button>
            <button
              type="button"
              className="btn-secondary btn-lg"
              onClick={onOpenAtlas}
            >
              <Compass size={16} />
              Bản đồ Dạng bài
            </button>
          </div>
        </div>

        <div className="hero-stats-card">
          <div className="hero-stats-head">
            <span>
              Tiến độ {roleFilter === 'ai' ? 'AI Engineer' : roleFilter === 'swe' ? 'Software Engineer' : 'Toàn bộ 100 bài'}
            </span>
            <strong className="text-cyan">{readinessPct}%</strong>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${readinessPct}%` }} />
          </div>

          <div className="track-progress-list">
            {(roleFilter === 'all' || roleFilter === 'swe') && (
              <>
                <div className="tp-row">
                  <div className="tp-name">
                    <Code2 size={14} className="text-cyan" />
                    <span>SWE • DSA &amp; Code Tay</span>
                  </div>
                  <strong>
                    {countSolved(DSA_PROBLEMS)}/{DSA_PROBLEMS.length}
                  </strong>
                </div>
                <div className="tp-row">
                  <div className="tp-name">
                    <Blocks size={14} className="text-amber" />
                    <span>SWE • Kiến trúc Code (LLD)</span>
                  </div>
                  <strong>
                    {countSolved(LLD_PROBLEMS)}/{LLD_PROBLEMS.length}
                  </strong>
                </div>
                <div className="tp-row">
                  <div className="tp-name">
                    <Server size={14} className="text-violet" />
                    <span>SWE • System Design (HLD)</span>
                  </div>
                  <strong>
                    {countSolved(SYSTEM_DESIGN_PROBLEMS)}/{SYSTEM_DESIGN_PROBLEMS.length}
                  </strong>
                </div>
              </>
            )}

            {(roleFilter === 'all' || roleFilter === 'ai') && (
              <>
                <div className="tp-row">
                  <div className="tp-name">
                    <Brain size={14} className="text-emerald" />
                    <span>AI • ML/DL Core Code Tay</span>
                  </div>
                  <strong>
                    {countSolved(AI_CORE_PROBLEMS)}/{AI_CORE_PROBLEMS.length}
                  </strong>
                </div>
                <div className="tp-row">
                  <div className="tp-name">
                    <Bot size={14} className="text-cyan" />
                    <span>AI • LLM &amp; Agent LLD</span>
                  </div>
                  <strong>
                    {countSolved(AI_LLD_PROBLEMS)}/{AI_LLD_PROBLEMS.length}
                  </strong>
                </div>
                <div className="tp-row">
                  <div className="tp-name">
                    <Cpu size={14} className="text-rose" />
                    <span>AI • AI System Design (HLD)</span>
                  </div>
                  <strong>
                    {countSolved(AI_SYSTEM_DESIGN_PROBLEMS)}/{AI_SYSTEM_DESIGN_PROBLEMS.length}
                  </strong>
                </div>
              </>
            )}
          </div>

          <div className="hero-pillars">
            <span>
              <Microscope size={13} /> Giải từng bước &amp; X-Ray
            </span>
            <span>
              <Sparkles size={13} /> Chạy Test trực tiếp
            </span>
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="filter-bar">
        <div className="track-tabs">
          <button
            type="button"
            className={trackFilter === 'all' ? 'is-active' : ''}
            onClick={() => setTrackFilter('all')}
          >
            Tất cả ({rolePool.length})
          </button>

          {(roleFilter === 'all' || roleFilter === 'swe') && (
            <>
              <button
                type="button"
                className={trackFilter === 'dsa' ? 'is-active' : ''}
                onClick={() => setTrackFilter('dsa')}
              >
                <Code2 size={14} /> DSA ({DSA_PROBLEMS.length})
              </button>
              <button
                type="button"
                className={trackFilter === 'lld' ? 'is-active' : ''}
                onClick={() => setTrackFilter('lld')}
              >
                <Blocks size={14} /> SWE LLD ({LLD_PROBLEMS.length})
              </button>
              <button
                type="button"
                className={trackFilter === 'system-design' ? 'is-active' : ''}
                onClick={() => setTrackFilter('system-design')}
              >
                <Server size={14} /> SWE HLD ({SYSTEM_DESIGN_PROBLEMS.length})
              </button>
            </>
          )}

          {(roleFilter === 'all' || roleFilter === 'ai') && (
            <>
              <button
                type="button"
                className={trackFilter === 'ai-core' ? 'is-active' : ''}
                onClick={() => setTrackFilter('ai-core')}
              >
                <Brain size={14} /> AI/ML Core ({AI_CORE_PROBLEMS.length})
              </button>
              <button
                type="button"
                className={trackFilter === 'ai-lld' ? 'is-active' : ''}
                onClick={() => setTrackFilter('ai-lld')}
              >
                <Bot size={14} /> LLM &amp; Agent ({AI_LLD_PROBLEMS.length})
              </button>
              <button
                type="button"
                className={trackFilter === 'ai-system-design' ? 'is-active' : ''}
                onClick={() => setTrackFilter('ai-system-design')}
              >
                <Cpu size={14} /> AI System Design ({AI_SYSTEM_DESIGN_PROBLEMS.length})
              </button>
            </>
          )}
        </div>

        <div className="filter-right">
          <div className="search-box">
            <Search size={14} />
            <input
              type="text"
              placeholder="Tìm bài, dạng (Attention, RAG, LoRA, LRU, DP...)"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            className="diff-select"
            value={diffFilter}
            onChange={(e) => setDiffFilter(e.target.value as 'all' | Difficulty)}
            aria-label="Lọc theo độ khó"
          >
            <option value="all">Mọi độ khó</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </section>

      {/* Problem Cards Grid */}
      <section className="problem-grid">
        {filteredProblems.map((prob) => {
          const solved = solvedIds.has(prob.id);
          const isSD =
            prob.track === 'system-design' || prob.track === 'ai-system-design';
          return (
            <article
              key={prob.id}
              className={`problem-card ${solved ? 'is-solved' : ''}`}
              onClick={() => onSelectProblem(prob.id)}
            >
              <div className="pc-top">
                <div className="pc-badges">
                  <span className="problem-num">#{prob.number}</span>
                  <span className={`track-badge track-${prob.track}`}>
                    {TRACK_LABELS[prob.track]}
                  </span>
                  <span className={`diff-badge diff-${prob.difficulty.toLowerCase()}`}>
                    {prob.difficulty}
                  </span>
                </div>
                {solved ? (
                  <CheckCircle2 size={18} className="text-emerald" />
                ) : (
                  <ArrowUpRight size={17} className="pc-arrow" />
                )}
              </div>

              <h3 className="pc-title">{prob.title}</h3>
              <p className="pc-sub">{prob.subtitle}</p>

              {/* Highlighted Pattern Box: Dạng gì & Dùng gì */}
              <div className="pc-pattern-box">
                <div className="pc-pattern-row">
                  <span className="pc-pattern-label">Dạng bài:</span>
                  <strong>{prob.primaryPattern}</strong>
                </div>
                <div className="tech-tag-wrap">
                  {prob.techniques.slice(0, 4).map((tech) => (
                    <span key={tech} className="tech-pill">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pc-footer">
                <span className="pc-companies">{prob.companies.slice(0, 3).join(' • ')}</span>
                <span className="pc-cta">
                  {isSD ? 'Mở Sơ đồ & 5 Bước' : 'Code & Giải từng bước'} →
                </span>
              </div>
            </article>
          );
        })}

        {filteredProblems.length === 0 && (
          <div className="empty-state-card">
            Không tìm thấy bài tập nào khớp bộ lọc "{query}". Hãy thử từ khóa như{' '}
            <code>Attention</code>, <code>RAG</code>, <code>LoRA</code>, <code>BPE</code>, <code>LRU</code> hoặc <code>Redis</code>.
          </div>
        )}
      </section>
    </div>
  );
};
