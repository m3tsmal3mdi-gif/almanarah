import { demoCurrentStageName, demoProgress, demoRole } from "../demo/demo";
import { studentTexts } from "./student-texts";
import type { Plan, PlanStage } from "../plan/plan";

/**
 * The student's progress through the plan: completion of each stage and subject, their current
 * stage and term. The system records none of it yet (attendance and evaluations are not built),
 * so outside the preview's demo it is null and nothing is shown as progress (article 33).
 */
export interface StudentProgress {
  currentStageId: string | null;
  currentTermId: string | null;
  /** Percent, 0 to 100, by stage id. */
  stages: Record<string, number>;
  /** Percent, 0 to 100, by subject id. */
  subjects: Record<string, number>;
}

export function studentProgress(plan: Plan): StudentProgress | null {
  return demoRole() === "student" ? demoProgress(plan) : null;
}

export type StageStatus = "done" | "current" | "upcoming" | "unknown";

export function stageStatus(
  stage: PlanStage,
  index: number,
  plan: Plan,
  progress: StudentProgress | null,
): StageStatus {
  if (progress?.currentStageId == null) return "unknown";
  const current = plan.stages.findIndex((s) => s.id === progress.currentStageId);
  if (stage.id === progress.currentStageId) return "current";
  return index < current ? "done" : "upcoming";
}

/** The terms (in plan order) in which each subject of a stage is offered. */
export function termsBySubject(stage: PlanStage): Map<string, number> {
  const counts = new Map<string, number>();
  for (const term of stage.years.flatMap((year) => year.terms)) {
    for (const offering of term.offerings) {
      counts.set(offering.subjectId, (counts.get(offering.subjectId) ?? 0) + 1);
    }
  }
  return counts;
}

/** «طالب — المرحلة التكوينية» under the name in the menu; «طالب» while the stage is unknown. */
export function studentSubtitle(): string {
  const stage = demoRole() === "student" ? demoCurrentStageName() : null;
  return stage === null ? studentTexts.menu.student : `${studentTexts.menu.student} — ${stage}`;
}
