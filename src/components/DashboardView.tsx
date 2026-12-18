import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Blocks,
  CheckCircle2,
  Code2,
  Compass,
  Microscope,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ALL_PROBLEMS, DSA_PROBLEMS, LLD_PROBLEMS, SYSTEM_DESIGN_PROBLEMS } from '../data';
import type { AnyProblem, Difficulty, TrackId } from '../types';

interface DashboardViewProps {
  solvedIds: Set<string>;
  onSelectProblem: (problemId: string) => void;
  onOpenAtlas: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  solvedIds,
  onSelectProblem,
  onOpenAtlas,
}) => {
  const [trackFilter, setTrackFilter] = useState<'all' | TrackId>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | Difficulty>('all');
  const [query, setQuery] = useState('');

  const filteredProblems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_PROBLEMS.filter((p) => {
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
  }, [trackFilter, diffFilter, query]);

  const countSolved = (list: AnyProblem[]) =>
    list.filter((p) => solvedIds.has(p.id)).length;

  const totalSolved = countSolved(ALL_PROBLEMS);
  const readinessPct = Math.round((totalSolved / ALL_PROBLEMS.length) * 100);

  return (
    <div className="dashboard-page">
      {/* Hero Section */}
      <section className="hero-panel">
        <div className="hero-left">
          <div className="eyebrow">
            <ShieldCheck size={14} /> BIG TECH INTERVIEW ENGINEERING ARENA
          </div>
          <h1>
            Thoát khỏi bẫy <span className="grad-text">Vibe-Code</span> — Làm chủ Code Tay, Kiến trúc &amp; System Design
          </h1>
          <p className="hero-desc">
            Mỗi bài tập tại <strong>CoreCraft</strong> không chỉ chạy test như LeetCode mà còn tích hợp{' '}
            <strong>Giải phẫu Code X-Ray</strong>: chỉ rõ <em>dòng nào dùng cấu trúc dữ liệu gì, áp dụng phương pháp nào, thuộc dạng gì</em> và vì sao Big Tech hỏi nó.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn-run-primary btn-lg"
              onClick={() => onSelectProblem(ALL_PROBLEMS[0].id)}
            >
              <Code2 size={16} />
              Bắt đầu bài #1 ngay
            </button>
            <button
              type="button"
              className="btn-secondary btn-lg"
              onClick={onOpenAtlas}
            >
              <Compass size={16} />
              Xem Bản đồ Dạng bài &amp; Phương pháp
            </button>
          </div>
        </div>

        <div className="hero-stats-card">
          <div className="hero-stats-head">
            <span>Độ sẵn sàng Phỏng vấn Big Tech</span>
            <strong className="text-cyan">{readinessPct}%</strong>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${readinessPct}%` }} />
          </div>

          <div className="track-progress-list">
            <div className="tp-row">
              <div className="tp-name">
                <Code2 size={14} className="text-cyan" />
                <span>Track 1: DSA &amp; Code Tay</span>
              </div>
              <strong>
                {countSolved(DSA_PROBLEMS)}/{DSA_PROBLEMS.length}
              </strong>
            </div>

            <div className="tp-row">
              <div className="tp-name">
                <Blocks size={14} className="text-amber" />
                <span>Track 2: Kiến trúc Code (LLD)</span>
              </div>
              <strong>
                {countSolved(LLD_PROBLEMS)}/{LLD_PROBLEMS.length}
              </strong>
            </div>

            <div className="tp-row">
              <div className="tp-name">
                <Server size={14} className="text-violet" />
                <span>Track 3: System Design (HLD)</span>
              </div>
              <strong>
                {countSolved(SYSTEM_DESIGN_PROBLEMS)}/{SYSTEM_DESIGN_PROBLEMS.length}
              </strong>
            </div>
          </div>

          <div className="hero-pillars">
            <span>
              <Microscope size={13} /> Code X-Ray từng dòng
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
            Tất cả ({ALL_PROBLEMS.length})
          </button>
          <button
            type="button"
            className={trackFilter === 'dsa' ? 'is-active' : ''}
            onClick={() => setTrackFilter('dsa')}
          >
            <Code2 size={14} /> DSA &amp; Code Tay ({DSA_PROBLEMS.length})
          </button>
          <button
            type="button"
            className={trackFilter === 'lld' ? 'is-active' : ''}
            onClick={() => setTrackFilter('lld')}
          >
            <Blocks size={14} /> Kiến trúc Code LLD ({LLD_PROBLEMS.length})
          </button>
          <button
            type="button"
            className={trackFilter === 'system-design' ? 'is-active' : ''}
            onClick={() => setTrackFilter('system-design')}
          >
            <Server size={14} /> System Design HLD ({SYSTEM_DESIGN_PROBLEMS.length})
          </button>
        </div>

        <div className="filter-right">
          <div className="search-box">
            <Search size={14} />
            <input
              type="text"
              placeholder="Tìm bài, dạng (Sliding Window, LRU, Redis...)"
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
                    {prob.track === 'dsa'
                      ? 'DSA Code Tay'
                      : prob.track === 'lld'
                      ? 'Kiến trúc LLD'
                      : 'System Design'}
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
                  {prob.track === 'system-design' ? 'Mở Sơ đồ X-Ray' : 'Code & Soi X-Ray'} →
                </span>
              </div>
            </article>
          );
        })}

        {filteredProblems.length === 0 && (
          <div className="empty-state-card">
            Không tìm thấy bài tập nào khớp bộ lọc "{query}". Hãy thử từ khóa khác như{' '}
            <code>Sliding Window</code>, <code>LRU</code>, <code>Heap</code>, hoặc <code>Redis</code>.
          </div>
        )}
      </section>
    </div>
  );
};
