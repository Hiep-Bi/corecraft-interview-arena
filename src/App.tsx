import React, { useEffect, useState } from 'react';
import { Compass, Cpu, LayoutGrid, Trophy, Zap } from 'lucide-react';
import { ALL_PROBLEMS, isCodingProblem, isSystemDesignProblem } from './data';
import { DashboardView } from './components/DashboardView';
import { CodingWorkspace } from './components/CodingWorkspace';
import { SystemDesignWorkspace } from './components/SystemDesignWorkspace';
import { PatternAtlasView } from './components/PatternAtlasView';
import { ArchitectureLabView } from './components/ArchitectureLabView';

const STORAGE_KEY = 'corecraft_solved_ids_v1';

type ViewMode =
  | { type: 'dashboard' }
  | { type: 'lab' }
  | { type: 'atlas' }
  | { type: 'problem'; problemId: string };

export const App: React.FC = () => {
  const [view, setView] = useState<ViewMode>({ type: 'dashboard' });
  const [solvedIds, setSolvedIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      // ignore storage errors
    }
    return new Set();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(solvedIds)));
    } catch {
      // ignore
    }
  }, [solvedIds]);

  const markSolved = (problemId: string) => {
    setSolvedIds((prev) => {
      if (prev.has(problemId)) return prev;
      const next = new Set(prev);
      next.add(problemId);
      return next;
    });
  };

  const activeProblem =
    view.type === 'problem'
      ? ALL_PROBLEMS.find((p) => p.id === view.problemId) ?? ALL_PROBLEMS[0]
      : null;

  return (
    <div className="app-root">
      {/* Persistent Top Navigation */}
      <header className="top-nav">
        <button
          type="button"
          className="brand-btn"
          onClick={() => setView({ type: 'dashboard' })}
        >
          <span className="brand-icon">
            <Cpu size={18} />
          </span>
          <span className="brand-text">
            <strong>CoreCraft</strong>
            <small>No-Vibe Engineering Arena</small>
          </span>
        </button>

        <nav className="top-nav-links">
          <button
            type="button"
            className={view.type === 'dashboard' ? 'is-active' : ''}
            onClick={() => setView({ type: 'dashboard' })}
          >
            <LayoutGrid size={15} />
            Kho bài tập ({ALL_PROBLEMS.length})
          </button>
          <button
            type="button"
            className={view.type === 'lab' ? 'is-active' : ''}
            onClick={() => setView({ type: 'lab' })}
          >
            <Zap size={15} />
            Lab Kéo Thả &amp; Traffic
          </button>
          <button
            type="button"
            className={view.type === 'atlas' ? 'is-active' : ''}
            onClick={() => setView({ type: 'atlas' })}
          >
            <Compass size={15} />
            Bản đồ Dạng bài
          </button>
        </nav>

        <div className="top-nav-right">
          <div className="score-pill" title="Số bài đã chinh phục">
            <Trophy size={14} className="text-amber" />
            <span>
              <strong>{solvedIds.size}</strong>/{ALL_PROBLEMS.length} đã xong
            </span>
          </div>
        </div>
      </header>

      {/* Active Route View */}
      <main className="app-main">
        {view.type === 'dashboard' && (
          <DashboardView
            solvedIds={solvedIds}
            onSelectProblem={(id) => setView({ type: 'problem', problemId: id })}
            onOpenAtlas={() => setView({ type: 'atlas' })}
            onOpenLab={() => setView({ type: 'lab' })}
          />
        )}

        {view.type === 'lab' && <ArchitectureLabView />}

        {view.type === 'atlas' && (
          <PatternAtlasView
            onSelectProblem={(id) => setView({ type: 'problem', problemId: id })}
          />
        )}

        {view.type === 'problem' && activeProblem && isCodingProblem(activeProblem) && (
          <CodingWorkspace
            problem={activeProblem}
            isSolved={solvedIds.has(activeProblem.id)}
            onSolved={markSolved}
            onBack={() => setView({ type: 'dashboard' })}
          />
        )}

        {view.type === 'problem' && activeProblem && isSystemDesignProblem(activeProblem) && (
          <SystemDesignWorkspace
            problem={activeProblem}
            isSolved={solvedIds.has(activeProblem.id)}
            onSolved={markSolved}
            onBack={() => setView({ type: 'dashboard' })}
            onOpenLab={() => setView({ type: 'lab' })}
          />
        )}
      </main>
    </div>
  );
};

export default App;
