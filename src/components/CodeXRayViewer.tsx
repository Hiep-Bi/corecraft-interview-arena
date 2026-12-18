import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Layers,
  Lightbulb,
  Microscope,
  Sparkles,
  Wrench,
} from 'lucide-react';
import type { CodeXRayAnnotation, HighlightColor } from '../types';
import { tokenizeJsLine } from '../utils/syntaxHighlight';
import { RichText } from './RichText';

interface CodeXRayViewerProps {
  code: string;
  annotations: CodeXRayAnnotation[];
  primaryPattern: string;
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
  onCopyToEditor,
}) => {
  const [selectedId, setSelectedId] = useState<string>(annotations[0]?.id ?? '');

  const lines = useMemo(() => code.split('\n'), [code]);

  const activeAnnotation =
    annotations.find((a) => a.id === selectedId) ?? annotations[0] ?? null;

  const activeIndex = annotations.findIndex((a) => a.id === activeAnnotation?.id);

  const getAnnotationForLine = (lineNumber: number): CodeXRayAnnotation | undefined => {
    // Prefer active annotation if overlapping, otherwise first match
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

  return (
    <div className="xray-container">
      <div className="xray-banner">
        <div className="xray-banner-left">
          <Microscope size={18} className="text-cyan" />
          <div>
            <div className="xray-banner-title">
              Giải phẫu Code — Chỉ rõ từng vùng dùng cấu trúc &amp; phương pháp gì
            </div>
            <div className="xray-banner-sub">
              Dạng bài: <strong>{primaryPattern}</strong> • Bấm vào vùng màu trong code hoặc thẻ bên dưới để soi chi tiết
            </div>
          </div>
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

      {/* Block selector pills */}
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
              <span className="xray-pill-num">#{idx + 1}</span>
              <span>{ann.badge}</span>
              <span className="xray-pill-lines">
                L{ann.startLine}
                {ann.endLine !== ann.startLine ? `–${ann.endLine}` : ''}
              </span>
            </button>
          );
        })}
      </div>

      {/* Annotated Code Block */}
      <div className="xray-code-box">
        <div className="xray-code-header">
          <span>reference_solution.js</span>
          <div className="xray-stepper">
            <button type="button" onClick={() => handleStep(-1)} aria-label="Vùng trước">
              <ChevronLeft size={14} />
            </button>
            <span>
              Vùng {activeIndex + 1}/{annotations.length}
            </span>
            <button type="button" onClick={() => handleStep(1)} aria-label="Vùng tiếp theo">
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
            const tokens = tokenizeJsLine(lineText);

            return (
              <div
                key={lineNum}
                onClick={() => ann && setSelectedId(ann.id)}
                className={`xray-line ${
                  ann ? `has-ann ${COLOR_LABELS[ann.color]}` : ''
                } ${isActive ? 'is-focused' : ''}`}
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
                    {ann.badge}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Deep Inspection Card for Active Block */}
      {activeAnnotation && (
        <div className={`xray-inspector ${COLOR_LABELS[activeAnnotation.color]}`}>
          <div className="xray-inspector-head">
            <div className="xray-inspector-title-row">
              <span className={`xray-badge-solid ${COLOR_LABELS[activeAnnotation.color]}`}>
                Dòng {activeAnnotation.startLine}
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

          <div className="xray-grid">
            <div className="xray-cell">
              <div className="xray-cell-label">
                <Wrench size={14} />
                Chỗ này dùng gì? (Cấu trúc / Công cụ)
              </div>
              <p><RichText text={activeAnnotation.whatIsUsed} /></p>
            </div>

            <div className="xray-cell">
              <div className="xray-cell-label">
                <Layers size={14} />
                Phương pháp / Mẫu thiết kế áp dụng
              </div>
              <p><RichText text={activeAnnotation.methodApplied} /></p>
            </div>

            <div className="xray-cell">
              <div className="xray-cell-label">
                <Lightbulb size={14} />
                Tại sao dùng chính xác ở dòng này?
              </div>
              <p><RichText text={activeAnnotation.whyHere} /></p>
            </div>

            <div className="xray-cell xray-cell-pitfall">
              <div className="xray-cell-label">
                <AlertTriangle size={14} />
                Cạm bẫy khi code tay (Big Tech Interview Trap)
              </div>
              <p><RichText text={activeAnnotation.pitfall} /></p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
