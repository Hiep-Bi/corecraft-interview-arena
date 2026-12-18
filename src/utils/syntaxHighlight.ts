export interface HighlightToken {
  type: 'plain' | 'keyword' | 'string' | 'number' | 'comment' | 'className' | 'func' | 'operator';
  value: string;
}

const KEYWORDS = new Set([
  'const',
  'let',
  'var',
  'function',
  'return',
  'if',
  'else',
  'for',
  'while',
  'of',
  'in',
  'class',
  'constructor',
  'new',
  'this',
  'true',
  'false',
  'null',
  'undefined',
  'async',
  'await',
  'try',
  'catch',
  'finally',
  'throw',
  'break',
  'continue',
  'typeof',
  'instanceof',
]);

const BUILTINS = new Set([
  'Map',
  'Set',
  'Array',
  'Int32Array',
  'Promise',
  'Math',
  'Number',
  'Boolean',
  'Error',
  'Date',
  'JSON',
  'Object',
  'String',
  'MinHeap',
  'TrieNode',
  'ListNode',
  'LRUCache',
  'AutocompleteTrie',
  'TokenBucketRateLimiter',
  'ConcurrencyPool',
  'EventBus',
]);

const TOKEN_REGEX =
  /(\/\/.*$|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][A-Za-z0-9_$]*\b|===|!==|<=|>=|=>|>>|\+\+|--|&&|\|\|)/g;

export function tokenizeJsLine(line: string): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  let lastIndex = 0;

  for (const match of line.matchAll(TOKEN_REGEX)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      tokens.push({ type: 'plain', value: line.slice(lastIndex, idx) });
    }
    const raw = match[0];

    if (raw.startsWith('//') || raw.startsWith('/*')) {
      tokens.push({ type: 'comment', value: raw });
    } else if (raw.startsWith("'") || raw.startsWith('"') || raw.startsWith('`')) {
      tokens.push({ type: 'string', value: raw });
    } else if (/^\d/.test(raw)) {
      tokens.push({ type: 'number', value: raw });
    } else if (KEYWORDS.has(raw)) {
      tokens.push({ type: 'keyword', value: raw });
    } else if (BUILTINS.has(raw)) {
      tokens.push({ type: 'className', value: raw });
    } else if (/^[A-Za-z_$]/.test(raw)) {
      const nextChar = line[idx + raw.length];
      if (nextChar === '(') {
        tokens.push({ type: 'func', value: raw });
      } else {
        tokens.push({ type: 'plain', value: raw });
      }
    } else {
      tokens.push({ type: 'operator', value: raw });
    }

    lastIndex = idx + raw.length;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: 'plain', value: line.slice(lastIndex) });
  }

  return tokens;
}
