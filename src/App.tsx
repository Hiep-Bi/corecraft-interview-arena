import React, { useEffect, useState } from 'react';
import { Compass, Cpu, Globe, LayoutGrid, Trophy, Zap } from 'lucide-react';
import { ALL_PROBLEMS, isCodingProblem, isSystemDesignProblem } from './data';
import { DashboardView } from './components/DashboardView';
import { CodingWorkspace } from './components/CodingWorkspace';
import { SystemDesignWorkspace } from './components/SystemDesignWorkspace';
import { PatternAtlasView } from './components/PatternAtlasView';
import { ArchitectureLabView } from './components/ArchitectureLabView';
import { useLang } from './i18n/LanguageContext';

const STORAGE_KEY = 'corecraft_solved_ids_v1';

type ViewMode =
  | { type: 'dashboard' }
  | { type: 'lab' }
  | { type: 'atlas' }
  | { type: 'problem'; problemId: string };

function parseHashToView(hash: string): ViewMode {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean) return { type: 'dashboard' };
  if (clean === 'lab') return { type: 'lab' };
  if (clean === 'atlas') return { type: 'atlas' };
  if (clean.startsWith('problem/')) {
    const id = decodeURIComponent(clean.slice('problem/'.length));
    if (ALL_PROBLEMS.some((p) => p.id === id)) {
      return { type: 'problem', problemId: id };
    }
  }
  return { type: 'dashboard' };
}

function viewToHash(v: ViewMode): string {
  if (v.type === 'lab') return '#/lab';
  if (v.type === 'atlas') return '#/atlas';
  if (v.type === 'problem') return `#/problem/${encodeURIComponent(v.problemId)}`;
  return '#/';
}

export const App: React.FC = () => {
  const { lang, setLang, pick } = useLang();
  const [view, setViewState] = useState<ViewMode>(() =>
    parseHashToView(typeof window !== 'undefined' ? window.location.hash : '')
  );

  const setView = (next: ViewMode) => {
    setViewState(next);
    if (typeof window !== 'undefined') {
      const targetHash = viewToHash(next);
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  useEffect(() => {
    const onHashChange = () => {
      setViewState(parseHashToView(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);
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

  const activeProblemIndex =
    view.type === 'problem'
      ? ALL_PROBLEMS.findIndex((p) => p.id === view.problemId)
      : -1;
  const activeProblem =
    view.type === 'problem'
      ? ALL_PROBLEMS[activeProblemIndex >= 0 ? activeProblemIndex : 0]
      : null;

  const goRelativeProblem = (delta: -1 | 1) => {
    if (activeProblemIndex < 0) return;
    const nextIdx =
      (activeProblemIndex + delta + ALL_PROBLEMS.length) % ALL_PROBLEMS.length;
    setView({ type: 'problem', problemId: ALL_PROBLEMS[nextIdx].id });
  };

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
            {pick(`Kho bài tập (${ALL_PROBLEMS.length})`, `Problem Bank (${ALL_PROBLEMS.length})`)}
          </button>
          <button
            type="button"
            className={view.type === 'lab' ? 'is-active' : ''}
            onClick={() => setView({ type: 'lab' })}
          >
            <Zap size={15} />
            {pick('Lab Kéo Thả & Traffic', 'Drag & Drop Traffic Lab')}
          </button>
          <button
            type="button"
            className={view.type === 'atlas' ? 'is-active' : ''}
            onClick={() => setView({ type: 'atlas' })}
          >
            <Compass size={15} />
            {pick('Bản đồ Dạng bài', 'Pattern Atlas')}
          </button>
        </nav>

        <div className="top-nav-right">
          {/* Bilingual VI / EN Switcher */}
          <div className="lang-switcher" role="group" aria-label="Language switch">
            <Globe size={13} className="lang-globe" />
            <button
              type="button"
              className={lang === 'vi' ? 'is-active' : ''}
              onClick={() => setLang('vi')}
            >
              VI
            </button>
            <button
              type="button"
              className={lang === 'en' ? 'is-active' : ''}
              onClick={() => setLang('en')}
            >
              EN
            </button>
          </div>

          <div
            className="score-pill"
            title={pick('Số bài đã chinh phục', 'Problems solved')}
          >
            <Trophy size={14} className="text-amber" />
            <span>
              <strong>{solvedIds.size}</strong>/{ALL_PROBLEMS.length}{' '}
              {pick('đã xong', 'solved')}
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
            onPrevProblem={() => goRelativeProblem(-1)}
            onNextProblem={() => goRelativeProblem(1)}
          />
        )}

        {view.type === 'problem' && activeProblem && isSystemDesignProblem(activeProblem) && (
          <SystemDesignWorkspace
            problem={activeProblem}
            isSolved={solvedIds.has(activeProblem.id)}
            onSolved={markSolved}
            onBack={() => setView({ type: 'dashboard' })}
            onOpenLab={() => setView({ type: 'lab' })}
            onPrevProblem={() => goRelativeProblem(-1)}
            onNextProblem={() => goRelativeProblem(1)}
          />
        )}
      </main>
    </div>
  );
};

export default App;
