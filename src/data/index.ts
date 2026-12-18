import { DSA_PROBLEMS as DSA_PART1 } from './dsaProblems';
import { DSA_PROBLEMS_PART2 } from './dsaProblemsPart2';
import { DSA_PROBLEMS_PART3 } from './dsaProblemsPart3';
import { LLD_PROBLEMS as LLD_PART1 } from './lldProblems';
import { LLD_PROBLEMS_PART2 } from './lldProblemsPart2';
import { SYSTEM_DESIGN_PROBLEMS as SD_PART1 } from './systemDesignProblems';
import { SYSTEM_DESIGN_PROBLEMS_PART2 } from './systemDesignProblemsPart2';
import type { AnyProblem, CodingProblem, SystemDesignProblem } from '../types';

export { PATTERN_ATLAS } from './patternAtlas';

export const DSA_PROBLEMS: CodingProblem[] = [
  ...DSA_PART1,
  ...DSA_PROBLEMS_PART2,
  ...DSA_PROBLEMS_PART3,
];

export const LLD_PROBLEMS: CodingProblem[] = [
  ...LLD_PART1,
  ...LLD_PROBLEMS_PART2,
];

export const SYSTEM_DESIGN_PROBLEMS: SystemDesignProblem[] = [
  ...SD_PART1,
  ...SYSTEM_DESIGN_PROBLEMS_PART2,
];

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
