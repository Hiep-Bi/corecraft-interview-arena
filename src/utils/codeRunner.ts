import type { CodingTestCase, RunExecutionResult, TestCaseResult } from '../types';

const WORKER_TIMEOUT_MS = 3500;

function buildWorkerSource(): string {
  return `
    self.onmessage = async (event) => {
      const { userCode, testCases } = event.data;
      const logs = [];

      const safeStringify = (val) => {
        if (typeof val === 'string') return val;
        try {
          return JSON.stringify(val);
        } catch {
          return String(val);
        }
      };

      const originalConsole = {
        log: console.log,
        warn: console.warn,
        error: console.error,
      };

      console.log = (...args) => logs.push(args.map(safeStringify).join(' '));
      console.warn = (...args) => logs.push('[warn] ' + args.map(safeStringify).join(' '));
      console.error = (...args) => logs.push('[err] ' + args.map(safeStringify).join(' '));

      const results = [];
      const totalStart = performance.now();

      try {
        // Validate syntax upfront
        new Function(userCode);
      } catch (syntaxErr) {
        self.postMessage({
          status: 'error',
          results: [],
          logs,
          errorMessage: 'Lỗi cú pháp (SyntaxError): ' + syntaxErr.message,
          totalDurationMs: +(performance.now() - totalStart).toFixed(2),
        });
        return;
      }

      for (const tc of testCases) {
        const tcStart = performance.now();
        try {
          const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
          const runner = new AsyncFunction(
            userCode + '\\n;\\nreturn (async () => {\\n' + tc.verifyScript + '\\n})();'
          );
          const out = await runner();
          const durationMs = +(performance.now() - tcStart).toFixed(2);
          results.push({
            id: tc.id,
            name: tc.name,
            inputLabel: tc.inputLabel,
            expectedLabel: tc.expectedLabel,
            hidden: tc.hidden,
            pass: Boolean(out && out.pass),
            actual: out ? String(out.actual) : 'undefined',
            expected: out ? String(out.expected) : tc.expectedLabel,
            durationMs,
          });
        } catch (err) {
          const durationMs = +(performance.now() - tcStart).toFixed(2);
          results.push({
            id: tc.id,
            name: tc.name,
            inputLabel: tc.inputLabel,
            expectedLabel: tc.expectedLabel,
            hidden: tc.hidden,
            pass: false,
            actual: 'Runtime Error',
            expected: tc.expectedLabel,
            error: err && err.message ? err.message : String(err),
            durationMs,
          });
        }
      }

      console.log = originalConsole.log;
      console.warn = originalConsole.warn;
      console.error = originalConsole.error;

      const allPassed = results.length > 0 && results.every((r) => r.pass);
      self.postMessage({
        status: allPassed ? 'passed' : 'failed',
        results,
        logs,
        totalDurationMs: +(performance.now() - totalStart).toFixed(2),
      });
    };
  `;
}

export function runCodeTests(
  userCode: string,
  testCases: CodingTestCase[]
): Promise<RunExecutionResult> {
  return new Promise((resolve) => {
    const blob = new Blob([buildWorkerSource()], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);

    let settled = false;

    const cleanup = () => {
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        status: 'timeout',
        results: [] as TestCaseResult[],
        logs: [],
        errorMessage:
          'Time Limit Exceeded (> 3.5s): Có thể code của bạn đang rơi vào vòng lặp vô hạn hoặc Promise không bao giờ resolve.',
        totalDurationMs: WORKER_TIMEOUT_MS,
      });
    }, WORKER_TIMEOUT_MS);

    worker.onmessage = (event) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve(event.data as RunExecutionResult);
    };

    worker.onerror = (err) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve({
        status: 'error',
        results: [],
        logs: [],
        errorMessage: 'Lỗi thực thi: ' + (err.message || 'Unknown worker error'),
        totalDurationMs: 0,
      });
    };

    worker.postMessage({ userCode, testCases });
  });
}
