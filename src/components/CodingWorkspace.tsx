import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Eye,
  EyeOff,
  Link2,
  Lock,
  Microscope,
  Radar,
  Server,
  Shield,
  Sparkles,
  Unlock,
} from 'lucide-react';
import type { CodingProblem } from '../types';
import { CodeXRayViewer } from './CodeXRayViewer';
import { HandCodeEditor } from './HandCodeEditor';
import { RichText } from './RichText';
import { useLang } from '../i18n/LanguageContext';
import { localizeCodingProblem } from '../i18n/localize';

const DRAFT_STORAGE_KEY = 'corecraft_code_drafts_v1';

interface CodingWorkspaceProps {
  problem: CodingProblem;
  isSolved: boolean;
  onSolved: (problemId: string) => void;
  onBack: () => void;
  onPrevProblem?: () => void;
  onNextProblem?: () => void;
}

type LeftTab = 'problem' | 'xray' | 'architecture';

export const CodingWorkspace: React.FC<CodingWorkspaceProps> = ({
  problem: rawProblem,
  isSolved,
  onSolved,
  onBack,
  onPrevProblem,
  onNextProblem,
}) => {
  const { lang, pick } = useLang();
  const problem = useMemo(
    () => localizeCodingProblem(rawProblem, lang),
    [rawProblem, lang]
  );

  const [activeTab, setActiveTab] = useState<LeftTab>('problem');
  const [strictMode, setStrictMode] = useState(false);
  const [hintsUnlocked, setHintsUnlocked] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [codeByProblem, setCodeByProblem] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Record<string, string>;
    } catch {
      // ignore storage errors
    }
    return {};
  });

  const currentCode = codeByProblem[problem.id] ?? problem.starterCode;

  useEffect(() => {
    setActiveTab('problem');
    setHintsUnlocked(!strictMode);
  }, [problem.id]);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(codeByProblem));
    } catch {
      // ignore quota errors
    }
  }, [codeByProblem]);

  const handleToggleStrict = () => {
    const next = !strictMode;
    setStrictMode(next);
    setHintsUnlocked(!next);
    if (next && activeTab === 'xray') {
      setActiveTab('problem');
    }
  };

  const handleUpdateCode = (next: string) => {
    setCodeByProblem((prev) => {
      if (next === problem.starterCode) {
        const copy = { ...prev };
        delete copy[problem.id];
        return copy;
      }
      return { ...prev, [problem.id]: next };
    });
  };

  const handleCopyLink = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  const trackLabel =
    problem.track === 'dsa'
      ? pick('DSA Code Tay', 'DSA Hand-Code')
      : problem.track === 'lld'
      ? pick('Kiến trúc LLD', 'Code Arch LLD')
      : problem.track === 'ai-core'
      ? pick('AI/ML Core Code Tay', 'AI/ML Core')
      : 'LLM & Agent LLD';

  return (
    <div className="workspace-shell">
      {/* Top Subheader */}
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
              {trackLabel}
            </span>
            {isSolved && (
              <span className="solved-pill">
                <CheckCircle2 size={13} /> {pick('Đã vượt qua', 'Solved')}
              </span>
            )}
          </div>
        </div>

        <div className="workspace-topbar-right">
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
            onClick={handleCopyLink}
            title={pick('Sao chép link trực tiếp bài này', 'Copy direct link to this problem')}
          >
            {copiedLink ? <Check size={13} className="text-emerald" /> : <Link2 size={13} />}
            {copiedLink ? pick('Đã chép', 'Copied') : pick('Link', 'Link')}
          </button>
          <button
            type="button"
            className={`mode-toggle-btn ${strictMode ? 'is-strict' : ''}`}
            onClick={handleToggleStrict}
            title={pick(
              'Chế độ Phỏng vấn Thực chiến sẽ ẩn gợi ý dạng bài & cảnh báo dán code AI',
              'Strict Interview Mode hides pattern hints & warns against pasting AI code'
            )}
          >
            <Shield size={14} />
            {strictMode
              ? pick('Đang bật: Phỏng vấn Thực chiến (No-AI)', 'Active: Strict Interview Mode (No-AI)')
              : pick('Chế độ Học & Soi X-Ray', 'Study & X-Ray Mode')}
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="coding-split">
        {/* LEFT PANE */}
        <div className="left-pane">
          <div className="pane-tabs">
            <button
              type="button"
              className={activeTab === 'problem' ? 'is-active' : ''}
              onClick={() => setActiveTab('problem')}
            >
              <BookOpen size={14} />
              {pick('Đề bài & Nhận diện dạng', 'Prompt & Pattern Radar')}
            </button>

            <button
              type="button"
              className={activeTab === 'xray' ? 'is-active' : ''}
              onClick={() => setActiveTab('xray')}
            >
              <Microscope size={14} />
              {pick('Hướng dẫn giải từng bước & X-Ray', 'Step-by-Step Guide & X-Ray')}
              <span className="tab-count">{problem.xrayAnnotations.length}</span>
            </button>

            <button
              type="button"
              className={activeTab === 'architecture' ? 'is-active' : ''}
              onClick={() => setActiveTab('architecture')}
            >
              <Server size={14} />
              {pick('Hệ thống Thực tế & Follow-up', 'Real-World & Follow-ups')}
            </button>
          </div>

          <div className="pane-scroll">
            {activeTab === 'problem' && (
              <div className="problem-content">
                <p className="problem-subtitle">{problem.subtitle}</p>

                {/* Companies & Complexity strip */}
                <div className="meta-strip">
                  <div className="meta-chip">
                    <Cpu size={13} />
                    <span>Time: <strong>{problem.timeComplexity}</strong></span>
                  </div>
                  <div className="meta-chip">
                    <span>Space: <strong>{problem.spaceComplexity}</strong></span>
                  </div>
                  <div className="meta-chip">
                    <Building2 size={13} />
                    <span>{problem.companies.join(' • ')}</span>
                  </div>
                </div>

                {/* Problem Statement */}
                <div className="section-card">
                  <h3>{pick('Mô tả bài toán', 'Problem Description')}</h3>
                  {problem.description.split('\n\n').map((para, idx) => (
                    <p key={idx} className="prose-para">
                      <RichText text={para} />
                    </p>
                  ))}
                </div>

                {/* Examples */}
                <div className="section-card">
                  <h3>{pick('Ví dụ minh họa', 'Examples')}</h3>
                  <div className="examples-stack">
                    {problem.examples.map((ex, i) => (
                      <div key={i} className="example-box">
                        <div>
                          <span className="ex-label">Input:</span> <code>{ex.input}</code>
                        </div>
                        <div>
                          <span className="ex-label">Output:</span> <code className="text-emerald">{ex.output}</code>
                        </div>
                        <div className="ex-explain">{ex.explanation}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Constraints */}
                <div className="section-card">
                  <h3>{pick('Ràng buộc & Yêu cầu phỏng vấn', 'Constraints & Interview Requirements')}</h3>
                  <ul className="bullet-list">
                    {problem.constraints.map((c, i) => (
                      <li key={i}><RichText text={c} /></li>
                    ))}
                  </ul>
                </div>

                {/* Pattern Recognition Radar */}
                <div className="section-card pattern-radar-card">
                  <div className="card-head-between">
                    <div className="title-with-icon">
                      <Radar size={16} className="text-cyan" />
                      <h3>{pick('Radar Nhận diện Dạng bài & Phương pháp', 'Pattern & Method Recognition Radar')}</h3>
                    </div>
                    <button
                      type="button"
                      className="btn-ghost-sm"
                      onClick={() => setHintsUnlocked((v) => !v)}
                    >
                      {hintsUnlocked ? (
                        <>
                          <EyeOff size={13} /> {pick('Ẩn để tự suy luận', 'Hide Hints')}
                        </>
                      ) : (
                        <>
                          <Eye size={13} /> {pick('Mở Radar gợi ý', 'Reveal Pattern Radar')}
                        </>
                      )}
                    </button>
                  </div>

                  {!hintsUnlocked ? (
                    <div className="locked-hint-box">
                      <Lock size={16} />
                      <span>
                        {pick(
                          <>
                            Đang ẩn Dạng bài &amp; Tín hiệu nhận diện (Strict Interview Mode). Hãy tự đọc ràng buộc, đoán cấu trúc dữ liệu trước khi bấm <strong>Mở Radar gợi ý</strong>.
                          </>,
                          <>
                            Pattern &amp; signals are hidden in Strict Interview Mode. Analyze constraints and pick the data structure yourself before clicking <strong>Reveal Pattern Radar</strong>.
                          </>
                        )}
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="pattern-summary-banner">
                        <div>
                          <div className="ps-label">
                            {pick('DẠNG BÀI CHÍNH (PATTERN)', 'PRIMARY PATTERN')}
                          </div>
                          <div className="ps-value">{problem.primaryPattern}</div>
                        </div>
                        <div className="tech-tag-wrap">
                          {problem.techniques.map((t) => (
                            <span key={t} className="tech-pill">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="signals-list">
                        {problem.signals.map((sig, i) => (
                          <div key={i} className="signal-item">
                            <div className="signal-trigger">
                              <span className="signal-k">
                                {pick('Dấu hiệu đề bài:', 'Prompt Signal:')}
                              </span>{' '}
                              <RichText text={sig.trigger} />
                            </div>
                            <div className="signal-meaning"><RichText text={sig.meaning} /></div>
                            <div className="signal-arrow">
                              <Compass size={13} />
                              <span>
                                {pick('Áp dụng ngay:', 'Apply:')}{' '}
                                <strong><RichText text={sig.leadsTo} /></strong>
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Thinking Progression */}
                      <div className="progression-wrap">
                        <h4>
                          {pick(
                            'Lộ trình tư duy trước mặt Interviewer (Naive → Optimal)',
                            'Interview Thinking Progression (Naive → Optimal)'
                          )}
                        </h4>
                        <div className="progression-list">
                          {problem.thinkingProgression.map((step, idx) => (
                            <div
                              key={idx}
                              className={`prog-step ${step.isOptimal ? 'is-optimal' : ''}`}
                            >
                              <div className="prog-head">
                                <strong>{step.stage}</strong>
                                <div className="prog-badges">
                                  <span>Time: {step.timeComplexity}</span>
                                  <span>Space: {step.spaceComplexity}</span>
                                </div>
                              </div>
                              <p className="prog-approach"><RichText text={step.approach} /></p>
                              <p className="prog-note"><RichText text={step.bottleneckOrWin} /></p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        className="btn-cta-xray"
                        onClick={() => setActiveTab('xray')}
                      >
                        <Microscope size={15} />
                        {pick(
                          'Mở Hướng dẫn giải từng bước & X-Ray',
                          'Open Step-by-Step Solution Guide & X-Ray'
                        )}
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'xray' && (
              <>
                {strictMode && !hintsUnlocked ? (
                  <div className="strict-lock-screen">
                    <Lock size={34} className="text-amber" />
                    <h3>{pick('Hướng dẫn giải đang tạm khóa', 'Guided Solution Locked')}</h3>
                    <p>
                      {pick(
                        <>
                          Bạn đang ở <strong>Chế độ Phỏng vấn Thực chiến</strong>. Hãy thử tự code tay ở khung bên phải trước, hoặc bấm mở khóa để học sâu từng bước.
                        </>,
                        <>
                          You are in <strong>Strict Interview Mode</strong>. Try hand-coding in the editor first, or unlock to inspect the step-by-step X-Ray breakdown.
                        </>
                      )}
                    </p>
                    <button
                      type="button"
                      className="btn-run-primary"
                      onClick={() => setHintsUnlocked(true)}
                    >
                      <Unlock size={14} />
                      {pick('Mở khóa Hướng dẫn & X-Ray', 'Unlock Guided Solution & X-Ray')}
                    </button>
                  </div>
                ) : (
                  <CodeXRayViewer
                    code={problem.referenceSolution}
                    annotations={problem.xrayAnnotations}
                    primaryPattern={problem.primaryPattern}
                    thinkingProgression={problem.thinkingProgression}
                    onCopyToEditor={handleUpdateCode}
                  />
                )}
              </>
            )}

            {activeTab === 'architecture' && (
              <div className="arch-tab-content">
                <div className="section-card">
                  <div className="title-with-icon">
                    <Sparkles size={16} className="text-emerald" />
                    <h3>{pick('Bối cảnh thực tế trong Kỹ thuật Phần mềm', 'Real-World Engineering Context')}</h3>
                  </div>
                  <p className="prose-para"><RichText text={problem.realContext} /></p>
                </div>

                <div className="section-card">
                  <h3>
                    {pick(
                      'Hệ thống Big Tech đang dùng thuật toán / kiến trúc này ở đâu?',
                      'Where Big Tech Uses This in Production'
                    )}
                  </h3>
                  <div className="rw-grid">
                    {problem.realWorldMappings.map((rw, idx) => (
                      <div key={idx} className="rw-card">
                        <div className="rw-sys">{rw.system}</div>
                        <div className="rw-where">{rw.whereUsed}</div>
                        <p><RichText text={rw.detail} /></p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="section-card">
                  <h3>{pick('Câu hỏi Follow-up vòng Senior / Staff', 'Senior / Staff Follow-Up Questions')}</h3>
                  <div className="followup-list">
                    {problem.followUps.map((f, idx) => (
                      <div key={idx} className="followup-item">
                        <div className="fu-q">Q{idx + 1}: <RichText text={f.question} /></div>
                        <div className="fu-a">
                          <strong>{pick('Hướng trả lời ăn điểm:', 'Strong Answer Direction:')}</strong>{' '}
                          <RichText text={f.direction} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: Hand-Code Editor & Runner */}
        <HandCodeEditor
          problem={problem}
          code={currentCode}
          onChangeCode={handleUpdateCode}
          strictMode={strictMode}
          onSolved={onSolved}
        />
      </div>
    </div>
  );
};
