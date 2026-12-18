import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  EyeOff,
  Play,
  RotateCcw,
  ShieldAlert,
  Terminal,
  XCircle,
  Pause,
} from 'lucide-react';
import type { CodingProblem, RunExecutionResult } from '../types';
import { runCodeTests } from '../utils/codeRunner';
import { useLang } from '../i18n/LanguageContext';

interface HandCodeEditorProps {
  problem: CodingProblem;
  code: string;
  onChangeCode: (nextCode: string) => void;
  strictMode: boolean;
  onSolved: (problemId: string) => void;
}

export const HandCodeEditor: React.FC<HandCodeEditorProps> = ({
  problem,
  code,
  onChangeCode,
  strictMode,
  onSolved,
}) => {
  const { pick } = useLang();
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<RunExecutionResult | null>(null);
  const [pasteWarning, setPasteWarning] = useState<string | null>(null);
  const [activeBottomTab, setActiveBottomTab] = useState<'tests' | 'console'>('tests');

  // Interview countdown timer
  const [secondsLeft, setSecondsLeft] = useState(problem.estimatedMinutes * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRunResult(null);
    setPasteWarning(null);
    setSecondsLeft(problem.estimatedMinutes * 60);
    setTimerRunning(strictMode);
  }, [problem.id, problem.estimatedMinutes, strictMode]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const lineCount = useMemo(() => Math.max(16, code.split('\n').length), [code]);

  const handleRun = async () => {
    setRunning(true);
    setActiveBottomTab('tests');
    const result = await runCodeTests(code, problem.testCases);
    setRunResult(result);
    setRunning(false);
    if (result.status === 'passed') {
      onSolved(problem.id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!running) handleRun();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = code.slice(0, start) + '  ' + code.slice(end);
      onChangeCode(next);
      window.requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2;
      });
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    if (!strictMode) return;
    const pasted = e.clipboardData.getData('text');
    if (pasted.length > 80) {
      setPasteWarning(
        pick(
          `Phát hiện dán ${pasted.length} ký tự trong Chế độ Phỏng vấn Thực chiến! Hãy tự gõ tay để luyện tư duy & muscle memory không phụ thuộc AI.`,
          `Detected paste of ${pasted.length} chars in Strict Interview Mode! Type by hand to build real interview muscle memory without AI.`
        )
      );
    }
  };

  const handleScroll = () => {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const passedCount = runResult?.results.filter((r) => r.pass).length ?? 0;

  return (
    <div className="editor-pane">
      {/* Editor Toolbar */}
      <div className="editor-toolbar">
        <div className="editor-toolbar-left">
          <span className="lang-pill">JavaScript (ES2022)</span>
          <div className={`timer-chip ${secondsLeft < 180 ? 'is-urgent' : ''}`}>
            <Clock size={13} />
            <span>{formatTimer(secondsLeft)}</span>
            <button
              type="button"
              className="icon-tiny"
              onClick={() => setTimerRunning((v) => !v)}
              title={
                timerRunning
                  ? pick('Tạm dừng đồng hồ', 'Pause interview timer')
                  : pick('Bắt đầu bấm giờ phỏng vấn', 'Start interview timer')
              }
            >
              {timerRunning ? <Pause size={12} /> : <Play size={12} />}
            </button>
          </div>
        </div>

        <div className="editor-toolbar-right">
          <button
            type="button"
            className="btn-ghost-sm"
            onClick={() => {
              onChangeCode(problem.starterCode);
              setRunResult(null);
            }}
            title={pick('Khôi phục khung code ban đầu', 'Reset starter code')}
          >
            <RotateCcw size={13} />
            Reset
          </button>

          <button
            type="button"
            className="btn-run-primary"
            disabled={running}
            onClick={handleRun}
          >
            <Play size={14} />
            {running
              ? pick('Đang chấm...', 'Running...')
              : pick('Chạy Test (Ctrl+Enter)', 'Run Tests (Ctrl+Enter)')}
          </button>
        </div>
      </div>

      {pasteWarning && (
        <div className="anti-vibe-banner">
          <ShieldAlert size={16} />
          <span>{pasteWarning}</span>
          <button type="button" onClick={() => setPasteWarning(null)}>
            {pick('Đã hiểu', 'Got it')}
          </button>
        </div>
      )}

      {/* Hand-Code Area */}
      <div className="code-surface">
        <div className="code-gutter" ref={gutterRef} aria-hidden="true">
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i} className="gutter-num">
              {i + 1}
            </div>
          ))}
        </div>
        <textarea
          ref={textareaRef}
          className="code-textarea"
          value={code}
          onChange={(e) => onChangeCode(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          onScroll={handleScroll}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          aria-label={pick('Trình soạn thảo code tay', 'Hand-coding editor')}
        />
      </div>

      {/* Test Runner & Console Drawer */}
      <div className="runner-drawer">
        <div className="runner-tabs">
          <button
            type="button"
            className={activeBottomTab === 'tests' ? 'is-active' : ''}
            onClick={() => setActiveBottomTab('tests')}
          >
            Test Suite ({problem.testCases.length})
          </button>
          <button
            type="button"
            className={activeBottomTab === 'console' ? 'is-active' : ''}
            onClick={() => setActiveBottomTab('console')}
          >
            <Terminal size={13} />
            Console {runResult && runResult.logs.length > 0 ? `(${runResult.logs.length})` : ''}
          </button>

          {runResult && (
            <div className={`run-summary-badge status-${runResult.status}`}>
              {runResult.status === 'passed' ? (
                <>
                  <CheckCircle2 size={14} />
                  Accepted ({passedCount}/{runResult.results.length}) • {runResult.totalDurationMs}ms
                </>
              ) : runResult.status === 'failed' ? (
                <>
                  <XCircle size={14} />
                  {pick('Sai kết quả', 'Wrong Answer')} ({passedCount}/{runResult.results.length}) • {runResult.totalDurationMs}ms
                </>
              ) : (
                <>
                  <XCircle size={14} />
                  {runResult.status === 'timeout' ? 'Time Limit Exceeded' : 'Runtime / Syntax Error'}
                </>
              )}
            </div>
          )}
        </div>

        <div className="runner-body">
          {activeBottomTab === 'console' ? (
            <div className="console-box">
              {!runResult || runResult.logs.length === 0 ? (
                <div className="empty-muted">
                  {pick(
                    <>Chưa có output từ <code>console.log(...)</code>. Bạn có thể in biến để debug trực tiếp.</>,
                    <>No <code>console.log(...)</code> output yet. Print variables anytime to debug.</>
                  )}
                </div>
              ) : (
                runResult.logs.map((line, i) => (
                  <div key={i} className="console-line">
                    <span className="console-idx">&gt;</span>
                    <span>{line}</span>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="testcase-list">
              {runResult?.errorMessage && (
                <div className="runner-error-alert">{runResult.errorMessage}</div>
              )}

              {!runResult ? (
                problem.testCases.map((tc, idx) => (
                  <div key={tc.id} className="tc-row tc-idle">
                    <div className="tc-row-head">
                      <span className="tc-title">
                        Case #{idx + 1}: {tc.name}
                      </span>
                      {tc.hidden && (
                        <span className="tc-hidden-chip">
                          <EyeOff size={11} /> {pick('Edge-case ẩn', 'Hidden Edge Case')}
                        </span>
                      )}
                    </div>
                    <div className="tc-io">
                      <span>Input: <code>{tc.inputLabel}</code></span>
                      <span>Expected: <code>{tc.expectedLabel}</code></span>
                    </div>
                  </div>
                ))
              ) : (
                runResult.results.map((res, idx) => (
                  <div
                    key={res.id}
                    className={`tc-row ${res.pass ? 'tc-pass' : 'tc-fail'}`}
                  >
                    <div className="tc-row-head">
                      <span className="tc-title">
                        {res.pass ? (
                          <CheckCircle2 size={14} className="text-emerald" />
                        ) : (
                          <XCircle size={14} className="text-rose" />
                        )}
                        Case #{idx + 1}: {res.name}
                      </span>
                      <div className="tc-meta">
                        {res.hidden && (
                          <span className="tc-hidden-chip">
                            <EyeOff size={11} /> Edge-case
                          </span>
                        )}
                        <span className="tc-time">{res.durationMs}ms</span>
                      </div>
                    </div>
                    <div className="tc-io">
                      <span>Input: <code>{res.inputLabel}</code></span>
                      <span>Expected: <code>{res.expected}</code></span>
                      <span>Actual: <code className={res.pass ? 'text-emerald' : 'text-rose'}>{res.actual}</code></span>
                    </div>
                    {res.error && <div className="tc-err">Error: {res.error}</div>}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
