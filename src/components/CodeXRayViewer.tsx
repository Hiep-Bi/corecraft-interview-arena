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
              Hướng dẫn giải từng bước &amp; Giải phẫu Code X-Ray
            </div>
            <div className="xray-banner-sub">
              Dạng bài: <strong>{primaryPattern}</strong> • Đi qua từng bước để hiểu bản chất trước khi tự code tay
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
              <Footprints size={12} /> Từng bước
            </button>
            <button
              type="button"
              className={guideMode === 'full-xray' ? 'is-active' : ''}
              onClick={() => setGuideMode('full-xray')}
            >
              <Microscope size={12} /> Toàn bộ X-Ray
            </button>
          </div>
          {onCopyToEditor && (
            <button
              type="button"
              className="btn-ghost-sm"
              onClick={() => onCopyToEditor(code)}
              title="Chép code chuẩn sang editor bên phải để chạy thử"
            >
              <Sparkles size={14} />
              Chạy thử code chuẩn
            </button>
          )}
        </div>
      </div>

      {/* Step-by-Step Progress Roadmap */}
      {guideMode === 'step-by-step' && (
        <div className="step-roadmap-card">
          <div className="step-roadmap-top">
            <span className="step-roadmap-label">
              Lộ trình hiểu lời giải ({understoodIds.size}/{annotations.length} bước đã nắm vững)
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
                    <strong>Bước {idx + 1}: {ann.badge}</strong>
                    <small>
                      Dòng {ann.startLine}
                      {ann.endLine !== ann.startLine ? `–${ann.endLine}` : ''}
                    </small>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Full X-Ray pill bar when in full-xray mode */}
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
                <span className="xray-pill-num">Bước {idx + 1}</span>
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

      {/* Deep Inspection Card for Active Step — placed right above/synced with code in step-by-step mode */}
      {activeAnnotation && (
        <div className={`xray-inspector ${COLOR_LABELS[activeAnnotation.color]}`}>
          <div className="xray-inspector-head">
            <div className="xray-inspector-title-row">
              <span className={`xray-badge-solid ${COLOR_LABELS[activeAnnotation.color]}`}>
                Bước {activeIndex + 1}/{annotations.length} • Dòng {activeAnnotation.startLine}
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

          {/* Core "Must Understand" highlight box */}
          <div className="must-understand-box">
            <div className="mu-label">
              <Brain size={15} />
              Ở bước {activeIndex + 1} này bạn CẦN HIỂU bản chất gì?
            </div>
            <p>
              <RichText
                text={
                  activeAnnotation.mustUnderstand ??
                  `${activeAnnotation.whyHere} Nắm chắc kỹ thuật **${activeAnnotation.methodApplied}** để không phải học vẹt code.`
                }
              />
            </p>
            {activeAnnotation.dryRunTrace && (
              <div className="mu-trace">
                <strong>Minh họa chạy tay:</strong>{' '}
                <RichText text={activeAnnotation.dryRunTrace} />
              </div>
            )}
          </div>

          <div className="xray-grid">
            <div className="xray-cell">
              <div className="xray-cell-label">
                <Wrench size={14} />
                Chỗ này dùng gì? (Cấu trúc / Công cụ)
              </div>
              <p>
                <RichText text={activeAnnotation.whatIsUsed} />
              </p>
            </div>

            <div className="xray-cell">
              <div className="xray-cell-label">
                <Layers size={14} />
                Phương pháp / Mẫu thiết kế áp dụng
              </div>
              <p>
                <RichText text={activeAnnotation.methodApplied} />
              </p>
            </div>

            <div className="xray-cell">
              <div className="xray-cell-label">
                <Lightbulb size={14} />
                Tại sao viết đúng ở vị trí này?
              </div>
              <p>
                <RichText text={activeAnnotation.whyHere} />
              </p>
            </div>

            <div className="xray-cell xray-cell-pitfall">
              <div className="xray-cell-label">
                <AlertTriangle size={14} />
                Cạm bẫy nếu hiểu sai ở bước này
              </div>
              <p>
                <RichText text={activeAnnotation.pitfall} />
              </p>
            </div>
          </div>

          {/* Step navigation footer */}
          <div className="xray-step-footer">
            <button
              type="button"
              className="btn-ghost-sm"
              onClick={() => handleStep(-1)}
            >
              <ChevronLeft size={14} /> Bước trước
            </button>

            <button
              type="button"
              className="btn-confirm-step"
              onClick={handleConfirmStepAndNext}
            >
              <CheckCircle2 size={14} />
              {activeIndex < annotations.length - 1
                ? `Đã hiểu bước ${activeIndex + 1} → Sang bước ${activeIndex + 2}`
                : 'Đánh dấu đã hiểu trọn vẹn lời giải'}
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
              ? `• Đang soi Bước ${activeIndex + 1} (Dòng ${activeAnnotation.startLine}–${activeAnnotation.endLine})`
              : ''}
          </span>
          <div className="xray-stepper">
            <button type="button" onClick={() => handleStep(-1)} aria-label="Bước trước">
              <ChevronLeft size={14} />
            </button>
            <span>
              Bước {activeIndex + 1}/{annotations.length}
            </span>
            <button type="button" onClick={() => handleStep(1)} aria-label="Bước tiếp theo">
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
                    B{annotations.findIndex((x) => x.id === ann.id) + 1}: {ann.badge}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Thinking progression summary inside solution tab too */}
      {thinkingProgression && thinkingProgression.length > 0 && (
        <div className="section-card">
          <h3>Bức tranh tổng thể: Từ Brute Force → Tối ưu</h3>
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
