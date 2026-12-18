import { DSA_PROBLEMS } from './dsaProblems';
import { LLD_PROBLEMS } from './lldProblems';
import { SYSTEM_DESIGN_PROBLEMS } from './systemDesignProblems';
import type { AnyProblem, CodingProblem, SystemDesignProblem } from '../types';

export { DSA_PROBLEMS, LLD_PROBLEMS, SYSTEM_DESIGN_PROBLEMS };
export { PATTERN_ATLAS } from './patternAtlas';

export const CODING_PROBLEMS: CodingProblem[] = [...DSA_PROBLEMS, ...LLD_PROBLEMS];

export const ALL_PROBLEMS: AnyProblem[] = [
  ...DSA_PROBLEMS,
  ...LLD_PROBLEMS,
  ...SYSTEM_DESIGN_PROBLEMS,
];

export function isCodingProblem(problem: AnyProblem): problem is CodingProblem {
  return problem.track === 'dsa' || problem.track === 'lld';
}

export function isSystemDesignProblem(problem: AnyProblem): problem is SystemDesignProblem {
  return problem.track === 'system-design';
}
