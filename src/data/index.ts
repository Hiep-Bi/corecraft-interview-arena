import { DSA_PROBLEMS as DSA_PART1 } from './dsaProblems';
import { DSA_PROBLEMS_PART2 } from './dsaProblemsPart2';
import { DSA_PROBLEMS_PART3 } from './dsaProblemsPart3';
import { LLD_PROBLEMS as LLD_PART1 } from './lldProblems';
import { LLD_PROBLEMS_PART2 } from './lldProblemsPart2';
import { SYSTEM_DESIGN_PROBLEMS as SD_PART1 } from './systemDesignProblems';
import { SYSTEM_DESIGN_PROBLEMS_PART2 } from './systemDesignProblemsPart2';
import { AI_CORE_PART1 } from './aiCorePart1';
import { AI_CORE_PART2 } from './aiCorePart2';
import { AI_LLD_PART1 } from './aiLldPart1';
import { AI_LLD_PART2 } from './aiLldPart2';
import { AI_SYSTEM_DESIGN_PART1 } from './aiSystemDesignPart1';
import { AI_SYSTEM_DESIGN_PART2 } from './aiSystemDesignPart2';
import type { AnyProblem, CodingProblem, SystemDesignProblem } from '../types';

export { PATTERN_ATLAS } from './patternAtlas';

// Software Engineer (50)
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

export const SWE_PROBLEMS: AnyProblem[] = [
  ...DSA_PROBLEMS,
  ...LLD_PROBLEMS,
  ...SYSTEM_DESIGN_PROBLEMS,
];

// AI Engineer (50)
export const AI_CORE_PROBLEMS: CodingProblem[] = [
  ...AI_CORE_PART1,
  ...AI_CORE_PART2,
];

export const AI_LLD_PROBLEMS: CodingProblem[] = [
  ...AI_LLD_PART1,
  ...AI_LLD_PART2,
];

export const AI_SYSTEM_DESIGN_PROBLEMS: SystemDesignProblem[] = [
  ...AI_SYSTEM_DESIGN_PART1,
  ...AI_SYSTEM_DESIGN_PART2,
];

export const AI_PROBLEMS: AnyProblem[] = [
  ...AI_CORE_PROBLEMS,
  ...AI_LLD_PROBLEMS,
  ...AI_SYSTEM_DESIGN_PROBLEMS,
];

export const CODING_PROBLEMS: CodingProblem[] = [
  ...DSA_PROBLEMS,
  ...LLD_PROBLEMS,
  ...AI_CORE_PROBLEMS,
  ...AI_LLD_PROBLEMS,
];

export const ALL_PROBLEMS: AnyProblem[] = [...SWE_PROBLEMS, ...AI_PROBLEMS];

export function isCodingProblem(problem: AnyProblem): problem is CodingProblem {
  return (
    problem.track === 'dsa' ||
    problem.track === 'lld' ||
    problem.track === 'ai-core' ||
    problem.track === 'ai-lld'
  );
}

export function isSystemDesignProblem(problem: AnyProblem): problem is SystemDesignProblem {
  return (
    problem.track === 'system-design' || problem.track === 'ai-system-design'
  );
}
