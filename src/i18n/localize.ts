import type {
  AnyProblem,
  CodeXRayAnnotation,
  CodingProblem,
  PatternAtlasEntry,
  SystemDesignProblem,
} from '../types';
import type { Lang } from './LanguageContext';
import { EN_ATLAS } from './enAtlas';
import { EN_CODING_PROBLEMS } from './enCodingProblems';
import { EN_SYSTEM_DESIGN_PROBLEMS } from './enSystemDesignProblems';

export interface CodingEnOverlay {
  subtitle: string;
  description: string;
  realContext?: string;
  constraints?: string[];
  signals?: { trigger: string; meaning: string; leadsTo: string }[];
  thinkingProgression?: {
    stage: string;
    approach: string;
    bottleneckOrWin: string;
  }[];
  xraySteps?: Record<
    string,
    {
      title: string;
      mustUnderstand: string;
      dryRunTrace?: string;
      whatIsUsed: string;
      methodApplied: string;
      whyHere: string;
      pitfall: string;
    }
  >;
  followUps?: { question: string; direction: string }[];
}

export interface SystemDesignEnOverlay {
  subtitle: string;
  description: string;
  functionalReqs?: string[];
  nonFunctionalReqs?: string[];
  capacityNotes?: string;
  signals?: { trigger: string; meaning: string; leadsTo: string }[];
  nodes?: Record<
    string,
    {
      shortRole?: string;
      whatIsUsed: string;
      methodApplied: string;
      dataStructureInside: string;
      whyHere: string;
      tradeOffs: string;
      failureMitigation: string;
    }
  >;
  scenarios?: Record<
    string,
    {
      question: string;
      context: string;
      options: Record<string, { label: string; critique: string }>;
    }
  >;
  deepDiveChecklist?: { topic: string; whatToMention: string }[];
}

const PATTERN_EN_MAP: Record<string, string> = {
  'Monotonic Decreasing Stack (Ngăn xếp đơn điệu giảm)': 'Monotonic Decreasing Stack',
  'Converging Two Pointers (Tối ưu Space từ O(N) xuống O(1))':
    'Converging Two Pointers (O(N) → O(1) Space)',
  'Hybrid Fan-Out (Push cho User thường + Pull cho Celebrity) + Redis Sorted Set':
    'Hybrid Fan-Out (Push for Normal Users + Pull for Celebrities) + Redis Sorted Set',
  'Geometric Wavelength Sinusoidal Embedding (`sin` chẵn / `cos` lẻ)':
    'Geometric Wavelength Sinusoidal Embedding (Even `sin` / Odd `cos`)',
};

function localizePatternLabel(pattern: string): string {
  return PATTERN_EN_MAP[pattern] ?? pattern;
}

function hasVietnameseText(s?: string): boolean {
  if (!s) return false;
  return /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i.test(
    s
  );
}

export function localizeAtlasEntry(
  entry: PatternAtlasEntry,
  lang: Lang
): PatternAtlasEntry {
  if (lang === 'vi') return entry;
  const ov = EN_ATLAS[entry.id];
  return ov ? { ...entry, ...ov } : entry;
}

export function localizeCodingProblem(
  problem: CodingProblem,
  lang: Lang
): CodingProblem {
  if (lang === 'vi') return problem;
  const ov = EN_CODING_PROBLEMS[problem.id];
  const primaryPattern = localizePatternLabel(problem.primaryPattern);
  if (!ov) return { ...problem, primaryPattern };

  const xrayAnnotations: CodeXRayAnnotation[] = problem.xrayAnnotations.map(
    (ann) => {
      const stepOv = ov.xraySteps?.[ann.id];
      const cleanLocalComplexity = hasVietnameseText(ann.localComplexity)
        ? `${problem.timeComplexity} time • ${problem.spaceComplexity} space`
        : ann.localComplexity;
      if (!stepOv) {
        return {
          ...ann,
          title: ann.badge,
          localComplexity: cleanLocalComplexity,
          mustUnderstand: `Core pattern at lines ${ann.startLine}–${ann.endLine}: master **${ann.badge}** within **${primaryPattern}** (${problem.timeComplexity} time, ${problem.spaceComplexity} space).`,
          whatIsUsed: `Key construct (${ann.badge}) — inspect lines ${ann.startLine}–${ann.endLine}.`,
          methodApplied: primaryPattern,
          whyHere: `Guarantees optimal ${problem.timeComplexity} complexity and maintains the core invariant for ${problem.title}.`,
          pitfall: `Verify edge cases and boundary conditions carefully at lines ${ann.startLine}–${ann.endLine} when hand-coding without AI.`,
        };
      }
      return {
        ...ann,
        title: stepOv.title,
        localComplexity: cleanLocalComplexity,
        mustUnderstand: stepOv.mustUnderstand,
        dryRunTrace: stepOv.dryRunTrace ?? ann.dryRunTrace,
        whatIsUsed: stepOv.whatIsUsed,
        methodApplied: stepOv.methodApplied,
        whyHere: stepOv.whyHere,
        pitfall: stepOv.pitfall,
      };
    }
  );

  const thinkingProgression = ov.thinkingProgression
    ? problem.thinkingProgression.map((tp, idx) => ({
        ...tp,
        ...(ov.thinkingProgression![idx] ?? {}),
        timeComplexity: hasVietnameseText(tp.timeComplexity)
          ? idx === problem.thinkingProgression.length - 1
            ? problem.timeComplexity
            : 'Sub-optimal'
          : tp.timeComplexity,
        spaceComplexity: hasVietnameseText(tp.spaceComplexity)
          ? problem.spaceComplexity
          : tp.spaceComplexity,
      }))
    : problem.thinkingProgression.map((tp, idx) =>
        hasVietnameseText(tp.stage) || hasVietnameseText(tp.approach)
          ? {
              ...tp,
              stage:
                idx === 0
                  ? 'Step 1 — Naive / Baseline Approach'
                  : `Step ${idx + 1} — Optimal ${primaryPattern}`,
              approach:
                idx === 0
                  ? `Direct brute-force implementation of ${problem.title} without structural optimization.`
                  : `Apply **${primaryPattern}** using ${problem.techniques.join(', ') || 'optimal invariants'} to eliminate redundant work.`,
              timeComplexity: hasVietnameseText(tp.timeComplexity)
                ? idx === 0
                  ? 'Sub-optimal'
                  : problem.timeComplexity
                : tp.timeComplexity,
              spaceComplexity: hasVietnameseText(tp.spaceComplexity)
                ? problem.spaceComplexity
                : tp.spaceComplexity,
              bottleneckOrWin:
                idx === 0
                  ? 'Fails strict latency/memory budgets under Big Tech interview scale constraints.'
                  : `Achieves target ${problem.timeComplexity} time and ${problem.spaceComplexity} space cleanly.`,
            }
          : tp
      );

  const signals =
    ov.signals ??
    problem.signals.map((sig) =>
      hasVietnameseText(sig.trigger) || hasVietnameseText(sig.meaning)
        ? {
            trigger: `Key constraint / signal in ${problem.title}`,
            meaning: `Points directly away from brute force toward **${primaryPattern}** (${problem.timeComplexity}).`,
            leadsTo: primaryPattern,
          }
        : sig
    );

  const followUps =
    ov.followUps ??
    problem.followUps.map((f, idx) =>
      hasVietnameseText(f.question)
        ? {
            question: `Production Follow-up #${idx + 1}: How would you scale or harden ${problem.title} under high concurrency / huge inputs?`,
            direction: `Discuss memory bounds (${problem.spaceComplexity}), streaming/batching trade-offs, and numerical/edge-case stability around **${primaryPattern}**.`,
          }
        : f
    );

  const examples = problem.examples.map((ex) => ({
    ...ex,
    explanation: hasVietnameseText(ex.explanation)
      ? `Follow the **${primaryPattern}** invariant step-by-step from input to output.`
      : ex.explanation,
  }));

  return {
    ...problem,
    primaryPattern,
    subtitle: ov.subtitle,
    description: ov.description,
    realContext: ov.realContext ?? (hasVietnameseText(problem.realContext) ? ov.description : problem.realContext),
    constraints:
      ov.constraints ??
      problem.constraints.filter((c) => !hasVietnameseText(c)),
    examples,
    signals,
    thinkingProgression,
    xrayAnnotations,
    followUps,
  };
}

export function localizeSystemDesignProblem(
  problem: SystemDesignProblem,
  lang: Lang
): SystemDesignProblem {
  if (lang === 'vi') return problem;
  const ov = EN_SYSTEM_DESIGN_PROBLEMS[problem.id];
  const primaryPattern = localizePatternLabel(problem.primaryPattern);
  if (!ov) return { ...problem, primaryPattern };

  return {
    ...problem,
    primaryPattern,
    subtitle: ov.subtitle,
    description: ov.description,
    functionalReqs: ov.functionalReqs ?? problem.functionalReqs,
    nonFunctionalReqs: ov.nonFunctionalReqs ?? problem.nonFunctionalReqs,
    signals:
      ov.signals ??
      problem.signals.map((sig) =>
        hasVietnameseText(sig.trigger) || hasVietnameseText(sig.meaning)
          ? {
              trigger: `${problem.scaleTarget} — Architectural Signal`,
              meaning: `Requires decoupling hot paths, bounding tail latency (p99), and avoiding single points of failure via **${sig.leadsTo}**.`,
              leadsTo: sig.leadsTo,
            }
          : sig
      ),
    capacity: ov.capacityNotes
      ? { ...problem.capacity, notes: ov.capacityNotes }
      : hasVietnameseText(problem.capacity.notes)
      ? {
          ...problem.capacity,
          notes: `Baseline target: ${problem.capacity.dauMillions}M DAU, ${problem.capacity.writesPerUserPerDay} writes/user/day, ${problem.capacity.readWriteRatio}:1 read:write ratio, ${problem.capacity.payloadBytes}B payload (${problem.capacity.retentionYears}-year retention).`,
        }
      : problem.capacity,
    nodes: problem.nodes.map((n) => {
      const nov = ov.nodes?.[n.id];
      if (nov) return { ...n, ...nov };
      if (hasVietnameseText(n.whatIsUsed) || hasVietnameseText(n.whyHere)) {
        return {
          ...n,
          shortRole: hasVietnameseText(n.shortRole)
            ? `${n.tier.toUpperCase()} Tier — ${n.label}`
            : n.shortRole,
          whatIsUsed: `Production **${n.label}** layer (${n.tier.toUpperCase()} tier) within **${problem.title}**.`,
          methodApplied: `Applied inside **${primaryPattern}** for predictable horizontal scaling and low p99 latency.`,
          dataStructureInside: `Optimized in-memory / partitioned storage structures tailored to the **${n.tier}** tier.`,
          whyHere: `Essential to isolate bottlenecks, absorb peak traffic (${problem.scaleTarget}), and keep downstream systems resilient.`,
          tradeOffs: `Balances latency, consistency guarantees, operational complexity, and infrastructure cost.`,
          failureMitigation: `Multi-AZ failover, health checks, circuit breakers, and bounded retries with exponential backoff.`,
        };
      }
      return n;
    }),
    scenarios: problem.scenarios.map((sc) => {
      const sov = ov.scenarios?.[sc.id];
      if (!sov) return sc;
      return {
        ...sc,
        question: sov.question,
        context: sov.context,
        options: sc.options.map((opt) => {
          const oov = sov.options[opt.id];
          return oov ? { ...opt, ...oov } : opt;
        }),
      };
    }),
    deepDiveChecklist: ov.deepDiveChecklist
      ? problem.deepDiveChecklist.map((c, idx) => ({
          ...c,
          ...(ov.deepDiveChecklist![idx] ?? {}),
        }))
      : problem.deepDiveChecklist.map((c) =>
          hasVietnameseText(c.topic) || hasVietnameseText(c.whatToMention)
            ? {
                ...c,
                topic: c.pattern,
                whatToMention: `Explain how **${c.pattern}** resolves scale bottlenecks, failure modes, and latency/consistency trade-offs in **${problem.title}**.`,
              }
            : c
        ),
  };
}

export function localizeProblemCard(problem: AnyProblem, lang: Lang): AnyProblem {
  if (lang === 'vi') return problem;
  const primaryPattern = localizePatternLabel(problem.primaryPattern);
  if (problem.track === 'system-design' || problem.track === 'ai-system-design') {
    const ov = EN_SYSTEM_DESIGN_PROBLEMS[problem.id];
    return ov ? { ...problem, primaryPattern, subtitle: ov.subtitle } : { ...problem, primaryPattern };
  }
  const ov = EN_CODING_PROBLEMS[problem.id];
  return ov ? { ...problem, primaryPattern, subtitle: ov.subtitle } : { ...problem, primaryPattern };
}
