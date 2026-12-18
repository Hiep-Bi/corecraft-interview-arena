import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Footprints,
  Layers,
  Lightbulb,
  Microscope,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { CodeXRayAnnotation, HighlightColor, ThinkingStep } from '../types';
import { tokenizeJsLine } from '../utils/syntaxHighlight';
import { RichText } from './RichText';
import { useLang } from '../i18n/LanguageContext';

interface CodeXRayViewerProps {
  code: string;
  annotations: CodeXRayAnnotation[];
  primaryPattern: string;
  thinkingProgression?: ThinkingStep[];
  onCopyToEditor?: (code: string) => void;
}

const COLOR_LABELS: Record<HighlightColor, string> = {
  cyan: 'xray-cyan',
  amber: 'xray-amber',
  emerald: 'xray-emerald',
  violet: 'xray-violet',
  rose: 'xray-rose',
};

export const CodeXRayViewer: React.FC<CodeXRayViewerProps> = ({
  code,
  annotations,
  primaryPattern,
  thinkingProgression,
  onCopyToEditor,
}) => {
  const { pick } = useLang();
  const [selectedId, setSelectedId] = useState<string>(annotations[0]?.id ?? '');
  const [guideMode, setGuideMode] = useState<'step-by-step' | 'full-xray'>('step-by-step');
  const [understoodIds, setUnderstoodIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setSelectedId(annotations[0]?.id ?? '');
    setUnderstoodIds(new Set());
  }, [code, annotations]);

  const lines = useMemo(() => code.split('\n'), [code]);

  const activeAnnotation =
    annotations.find((a) => a.id === selectedId) ?? annotations[0] ?? null;

  const activeIndex = Math.max(
    0,
    annotations.findIndex((a) => a.id === activeAnnotation?.id)
  );

  const getAnnotationForLine = (lineNumber: number): CodeXRayAnnotation | undefined => {
    if (
      activeAnnotation &&
      lineNumber >= activeAnnotation.startLine &&
      lineNumber <= activeAnnotation.endLine
    ) {
      return activeAnnotation;
    }
    return annotations.find(
      (a) => lineNumber >= a.startLine && lineNumber <= a.endLine
    );
  };

  const handleStep = (delta: number) => {
    if (annotations.length === 0) return;
    const nextIdx = (activeIndex + delta + annotations.length) % annotations.length;
    setSelectedId(annotations[nextIdx].id);
  };

  const handleConfirmStepAndNext = () => {
    if (!activeAnnotation) return;
    setUnderstoodIds((prev) => {
      const next = new Set(prev);
      next.add(activeAnnotation.id);
      return next;
    });
    if (activeIndex < annotations.length - 1) {
      setSelectedId(annotations[activeIndex + 1].id);
    }
  };

  const understoodPct =
    annotations.length > 0
      ? Math.round((understoodIds.size / annotations.length) * 100)
      : 0;

  return (
    <div className="xray-container">
      {/* Header Banner */}
      <div className="xray-banner">
        <div className="xray-banner-left">
          <Footprints size={18} className="text-cyan" />
          <div>
            <div className="xray-banner-title">
              {pick(
                'Hướng dẫn giải từng bước & Giải phẫu Code X-Ray',
                'Step-by-Step Solution Guide & Interactive Code X-Ray'
              )}
            </div>
            <div className="xray-banner-sub">
              {pick('Dạng bài:', 'Pattern:')} <strong>{primaryPattern}</strong> •{' '}
              {pick(
                'Đi qua từng bước để hiểu bản chất trước khi tự code tay',
                'Walk step by step to master the core invariants before hand-coding'
              )}
            </div>
          </div>
        </div>
        <div className="xray-banner-actions">
          <div className="xray-mode-switch">
            <button
              type="button"
              className={guideMode === 'step-by-step' ? 'is-active' : ''}
              onClick={() => setGuideMode('step-by-step')}
            >
              <Footprints size={12} /> {pick('Từng bước', 'Step-by-Step')}
            </button>
            <button
              type="button"
              className={guideMode === 'full-xray' ? 'is-active' : ''}
              onClick={() => setGuideMode('full-xray')}
            >
              <Microscope size={12} /> {pick('Toàn bộ X-Ray', 'Full X-Ray')}
            </button>
          </div>
          {onCopyToEditor && (
            <button
              type="button"
              className="btn-ghost-sm"
              onClick={() => onCopyToEditor(code)}
              title={pick(
                'Chép code chuẩn sang editor bên phải để chạy thử',
                'Load reference solution into editor to run tests'
              )}
            >
              <Sparkles size={14} />
              {pick('Chạy thử code chuẩn', 'Load Reference Solution')}
            </button>
          )}
        </div>
      </div>

      {/* Step-by-Step Progress Roadmap */}
      {guideMode === 'step-by-step' && (
        <div className="step-roadmap-card">
          <div className="step-roadmap-top">
            <span className="step-roadmap-label">
              {pick(
                `Lộ trình hiểu lời giải (${understoodIds.size}/${annotations.length} bước đã nắm vững)`,
                `Solution Mastery Roadmap (${understoodIds.size}/${annotations.length} steps mastered)`
              )}
            </span>
            <span className="step-roadmap-pct">{understoodPct}%</span>
          </div>
          <div className="progress-track" style={{ height: 6 }}>
            <div className="progress-fill" style={{ width: `${understoodPct}%` }} />
          </div>
          <div className="step-timeline">
            {annotations.map((ann, idx) => {
              const isActive = ann.id === activeAnnotation?.id;
              const isDone = understoodIds.has(ann.id);
              return (
                <button
                  key={ann.id}
                  type="button"
                  onClick={() => setSelectedId(ann.id)}
                  className={`step-node-btn ${COLOR_LABELS[ann.color]} ${
                    isActive ? 'is-active' : ''
                  } ${isDone ? 'is-done' : ''}`}
                >
                  <span className="step-circle">
                    {isDone ? <CheckCircle2 size={13} /> : idx + 1}
                  </span>
                  <span className="step-node-text">
                    <strong>
                      {pick('Bước', 'Step')} {idx + 1}: {ann.badge}
                    </strong>
                    <small>
                      {pick('Dòng', 'Lines')} {ann.startLine}
                      {ann.endLine !== ann.startLine ? `–${ann.endLine}` : ''}
                    </small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Full X-Ray pill bar */}
      {guideMode === 'full-xray' && (
        <div className="xray-pill-bar">
          {annotations.map((ann, idx) => {
            const isActive = ann.id === activeAnnotation?.id;
            return (
              <button
                key={ann.id}
                type="button"
                onClick={() => setSelectedId(ann.id)}
                className={`xray-pill ${COLOR_LABELS[ann.color]} ${isActive ? 'is-active' : ''}`}
              >
                <span className="xray-pill-num">
                  {pick('Bước', 'Step')} {idx + 1}
                </span>
                <span>{ann.badge}</span>
                <span className="xray-pill-lines">
                  L{ann.startLine}
                  {ann.endLine !== ann.startLine ? `–${ann.endLine}` : ''}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Deep Inspection Card for Active Step */}
      {activeAnnotation && (
        <div className={`xray-inspector ${COLOR_LABELS[activeAnnotation.color]}`}>
          <div className="xray-inspector-head">
            <div className="xray-inspector-title-row">
              <span className={`xray-badge-solid ${COLOR_LABELS[activeAnnotation.color]}`}>
                {pick('Bước', 'Step')} {activeIndex + 1}/{annotations.length} •{' '}
                {pick('Dòng', 'Lines')} {activeAnnotation.startLine}
                {activeAnnotation.endLine !== activeAnnotation.startLine
                  ? `–${activeAnnotation.endLine}`
                  : ''}
              </span>
              <h4>{activeAnnotation.title}</h4>
            </div>
            <span className="xray-cost-chip">
              <Cpu size={13} />
              {activeAnnotation.localComplexity}
            </span>
          </div>

          <div className="must-understand-box">
            <div className="mu-label">
              <Brain size={15} />
              {pick(
                `Ở bước ${activeIndex + 1} này bạn CẦN HIỂU bản chất gì?`,
                `What MUST you truly understand at Step ${activeIndex + 1}?`
              )}
            </div>
            <p>
              <RichText
                text={
                  activeAnnotation.mustUnderstand ??
                  pick(
                    `${activeAnnotation.whyHere} Nắm chắc kỹ thuật **${activeAnnotation.methodApplied}** để không phải học vẹt code.`,
                    `${activeAnnotation.whyHere} Master **${activeAnnotation.methodApplied}** so you derive this naturally instead of memorizing syntax.`
                  )
                }
              />
            </p>
            {activeAnnotation.dryRunTrace && (
              <div className="mu-trace">
                <strong>{pick('Minh họa chạy tay:', 'Dry-Run Trace:')}</strong>{' '}
                <RichText text={activeAnnotation.dryRunTrace} />
              </div>
            )}
          </div>

          <div className="xray-grid">
            <div className="xray-cell">
              <div className="xray-cell-label">
                <Wrench size={14} />
                {pick('Chỗ này dùng gì? (Cấu trúc / Công cụ)', 'What is used here? (Structure / Construct)')}
              </div>
              <p>
                <RichText text={activeAnnotation.whatIsUsed} />
              </p>
            </div>

            <div className="xray-cell">
              <div className="xray-cell-label">
                <Layers size={14} />
                {pick('Phương pháp / Mẫu thiết kế áp dụng', 'Method / Pattern Applied')}
              </div>
              <p>
                <RichText text={activeAnnotation.methodApplied} />
              </p>
            </div>

            <div className="xray-cell">
              <div className="xray-cell-label">
                <Lightbulb size={14} />
                {pick('Tại sao viết đúng ở vị trí này?', 'Why write this exact logic here?')}
              </div>
              <p>
                <RichText text={activeAnnotation.whyHere} />
              </p>
            </div>

            <div className="xray-cell xray-cell-pitfall">
              <div className="xray-cell-label">
                <AlertTriangle size={14} />
                {pick('Cạm bẫy nếu hiểu sai ở bước này', 'Big Tech Interview Pitfall')}
              </div>
              <p>
                <RichText text={activeAnnotation.pitfall} />
              </p>
            </div>
          </div>

          <div className="xray-step-footer">
            <button
              type="button"
              className="btn-ghost-sm"
              onClick={() => handleStep(-1)}
            >
              <ChevronLeft size={14} /> {pick('Bước trước', 'Previous Step')}
            </button>

            <button
              type="button"
              className="btn-confirm-step"
              onClick={handleConfirmStepAndNext}
            >
              <CheckCircle2 size={14} />
              {activeIndex < annotations.length - 1
                ? pick(
                    `Đã hiểu bước ${activeIndex + 1} → Sang bước ${activeIndex + 2}`,
                    `Got Step ${activeIndex + 1} → Next: Step ${activeIndex + 2}`
                  )
                : pick(
                    'Đánh dấu đã hiểu trọn vẹn lời giải',
                    'Mark Full Walkthrough Mastered'
                  )}
            </button>
          </div>
        </div>
      )}

      {/* Annotated Code Block */}
      <div className="xray-code-box">
        <div className="xray-code-header">
          <span>
            reference_solution.js{' '}
            {guideMode === 'step-by-step' && activeAnnotation
              ? pick(
                  `• Đang soi Bước ${activeIndex + 1} (Dòng ${activeAnnotation.startLine}–${activeAnnotation.endLine})`,
                  `• Focusing Step ${activeIndex + 1} (Lines ${activeAnnotation.startLine}–${activeAnnotation.endLine})`
                )
              : ''}
          </span>
          <div className="xray-stepper">
            <button type="button" onClick={() => handleStep(-1)} aria-label="Previous">
              <ChevronLeft size={14} />
            </button>
            <span>
              {pick('Bước', 'Step')} {activeIndex + 1}/{annotations.length}
            </span>
            <button type="button" onClick={() => handleStep(1)} aria-label="Next">
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
        <div className="xray-code-scroll">
          {lines.map((lineText, idx) => {
            const lineNum = idx + 1;
            const ann = getAnnotationForLine(lineNum);
            const isActive = ann && ann.id === activeAnnotation?.id;
            const isStart = ann && lineNum === ann.startLine;
            const isDimmed = guideMode === 'step-by-step' && !isActive;
            const tokens = tokenizeJsLine(lineText);

            return (
              <div
                key={lineNum}
                onClick={() => ann && setSelectedId(ann.id)}
                className={`xray-line ${
                  ann ? `has-ann ${COLOR_LABELS[ann.color]}` : ''
                } ${isActive ? 'is-focused' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
              >
                <span className="xray-line-num">{lineNum}</span>
                <span className="xray-line-code">
                  {tokens.length === 0 ? '\u00A0' : null}
                  {tokens.map((tok, tIdx) => (
                    <span key={tIdx} className={`tok-${tok.type}`}>
                      {tok.value}
                    </span>
                  ))}
                </span>
                {isStart && ann && (
                  <span className={`xray-inline-tag ${COLOR_LABELS[ann.color]}`}>
                    S{annotations.findIndex((x) => x.id === ann.id) + 1}: {ann.badge}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Thinking progression summary */}
      {thinkingProgression && thinkingProgression.length > 0 && (
        <div className="section-card">
          <h3>
            {pick(
              'Bức tranh tổng thể: Từ Brute Force → Tối ưu',
              'Big Picture: From Brute Force → Optimal'
            )}
          </h3>
          <div className="progression-list">
            {thinkingProgression.map((step, idx) => (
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
                <p className="prog-approach">
                  <RichText text={step.approach} />
                </p>
                <p className="prog-note">
                  <RichText text={step.bottleneckOrWin} />
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
