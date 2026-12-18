export type RoleId = 'swe' | 'ai';

export type TrackId =
  | 'dsa'
  | 'lld'
  | 'system-design'
  | 'ai-core'
  | 'ai-lld'
  | 'ai-system-design';

export type CodingTrackId = 'dsa' | 'lld' | 'ai-core' | 'ai-lld';
export type SystemDesignTrackId = 'system-design' | 'ai-system-design';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type HighlightColor = 'cyan' | 'amber' | 'emerald' | 'violet' | 'rose';

export interface PatternSignal {
  trigger: string;
  meaning: string;
  leadsTo: string;
}

export interface ThinkingStep {
  stage: string;
  approach: string;
  timeComplexity: string;
  spaceComplexity: string;
  bottleneckOrWin: string;
  isOptimal?: boolean;
}

export interface CodeXRayAnnotation {
  id: string;
  startLine: number;
  endLine: number;
  title: string;
  badge: string;
  color: HighlightColor;
  /** Bước này cần hiểu bản chất gì? (Optional override; falls back gracefully to whyHere + methodApplied) */
  mustUnderstand?: string;
  /** Chạy tay minh họa trạng thái ở bước này */
  dryRunTrace?: string;
  whatIsUsed: string;
  methodApplied: string;
  whyHere: string;
  pitfall: string;
  localComplexity: string;
}

export interface RealWorldMapping {
  system: string;
  whereUsed: string;
  detail: string;
}

export interface FollowUpQuestion {
  question: string;
  direction: string;
}

export interface CodingTestCase {
  id: string;
  name: string;
  inputLabel: string;
  expectedLabel: string;
  hidden?: boolean;
  /**
   * JS expression/body executed with user's defined symbols in scope.
   * Must return `{ pass: boolean, actual: string, expected: string }`
   */
  verifyScript: string;
}

export interface CodingProblem {
  id: string;
  number: number;
  track: CodingTrackId;
  topic?: string;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  companies: string[];
  /** Dạng bài chính */
  primaryPattern: string;
  /** Phương pháp & cấu trúc áp dụng */
  techniques: string[];
  timeComplexity: string;
  spaceComplexity: string;
  estimatedMinutes: number;
  interviewFrequency: 'Rất cao' | 'Cao' | 'Chuyên sâu';
  description: string;
  realContext: string;
  constraints: string[];
  examples: {
    input: string;
    output: string;
    explanation: string;
  }[];
  signals: PatternSignal[];
  thinkingProgression: ThinkingStep[];
  starterCode: string;
  referenceSolution: string;
  xrayAnnotations: CodeXRayAnnotation[];
  realWorldMappings: RealWorldMapping[];
  followUps: FollowUpQuestion[];
  testCases: CodingTestCase[];
}

export interface ArchitectureNode {
  id: string;
  label: string;
  shortRole: string;
  tier: 'client' | 'edge' | 'service' | 'cache' | 'async' | 'storage';
  /** Percentage position inside diagram canvas (0..100) */
  x: number;
  y: number;
  color: HighlightColor;
  whatIsUsed: string;
  methodApplied: string;
  dataStructureInside: string;
  whyHere: string;
  tradeOffs: string;
  failureMitigation: string;
}

export interface ArchitectureEdge {
  from: string;
  to: string;
  label: string;
  async?: boolean;
}

export interface SystemDesignScenario {
  id: string;
  question: string;
  context: string;
  options: {
    id: string;
    label: string;
    isBest: boolean;
    critique: string;
  }[];
}

export interface CapacityEstimatorConfig {
  dauMillions: number;
  writesPerUserPerDay: number;
  readWriteRatio: number;
  payloadBytes: number;
  retentionYears: number;
  notes: string;
}

export interface SystemDesignWalkthroughStep {
  stepTitle: string;
  goal: string;
  mustUnderstand: string;
  whatToSay: string;
  relatedNodeIds?: string[];
}

export interface SystemDesignProblem {
  id: string;
  number: number;
  track: SystemDesignTrackId;
  topic?: string;
  title: string;
  subtitle: string;
  difficulty: Difficulty;
  companies: string[];
  primaryPattern: string;
  techniques: string[];
  estimatedMinutes: number;
  scaleTarget: string;
  description: string;
  functionalReqs: string[];
  nonFunctionalReqs: string[];
  signals: PatternSignal[];
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  capacity: CapacityEstimatorConfig;
  scenarios: SystemDesignScenario[];
  walkthroughSteps?: SystemDesignWalkthroughStep[];
  deepDiveChecklist: {
    topic: string;
    whatToMention: string;
    pattern: string;
  }[];
}

export type AnyProblem = CodingProblem | SystemDesignProblem;

export interface PatternAtlasEntry {
  id: string;
  name: string;
  category:
    | 'DSA Core'
    | 'Code Architecture (LLD)'
    | 'System Design (HLD)'
    | 'AI / ML Core'
    | 'LLM & Agent Engineering'
    | 'AI System Design';
  color: HighlightColor;
  whenToUse: string[];
  coreTools: string[];
  mentalModel: string;
  complexity: string;
  commonTraps: string;
  relatedProblemIds: string[];
}

export interface TestCaseResult {
  id: string;
  name: string;
  inputLabel: string;
  expectedLabel: string;
  hidden?: boolean;
  pass: boolean;
  actual: string;
  expected: string;
  error?: string;
  durationMs: number;
}

export interface RunExecutionResult {
  status: 'passed' | 'failed' | 'error' | 'timeout';
  results: TestCaseResult[];
  logs: string[];
  errorMessage?: string;
  totalDurationMs: number;
}
