import type { FrenchTask, Phase, PhaseId, PlanUnit } from './types';
import { trialA1Units } from './plan-trial-a1';
import { a2b1Units } from './plan-a2-b1';

/** Six months of study days: 14 trial days at 90 minutes, then 168 days at 120 minutes. */
export const TOTAL_STUDY_DAYS = 182;

export const phases: Phase[] = [
  { id: 'trial', title: 'Trial', level: 'A1', dailyMinutes: 90,
    summary: 'Two weeks at 90 minutes a day. Learn how French sounds before learning much of it, start Anki, and find out whether this pace fits your life. Day 14 is a go/no-go decision.' },
  { id: 'a1', title: 'A1 · Beginner', level: 'A1', dailyMinutes: 120,
    summary: 'Two hours a day. Survival French for daily life and work: introduce yourself, ask and answer simple questions, say what you did. Speaking with people starts in week 6.' },
  { id: 'a2', title: 'A2 · Elementary', level: 'A2', dailyMinutes: 120,
    summary: 'Past and future, pronouns, routines and experiences. Workplace French starts, and LinkedIn Learning switches to French near the end. Ends with an official DELF A2 sample.' },
  { id: 'b1', title: 'B1 · Intermediate', level: 'B1', dailyMinutes: 120,
    summary: 'Opinions, explanations and stories, at normal speed. Two official DELF B1 samples under exam conditions, French tech courses, and interview practice in French.' },
];
export const phaseById = Object.fromEntries(phases.map(phase => [phase.id, phase])) as Record<PhaseId, Phase>;

export const planUnits: PlanUnit[] = [...trialA1Units, ...a2b1Units];
export const planTasks: FrenchTask[] = planUnits.flatMap(unit => unit.tasks);
export const taskById = new Map(planTasks.map(task => [task.id, task]));
export const unitById = new Map(planUnits.map(unit => [unit.id, unit]));
export const unitOfTask = new Map(planUnits.flatMap(unit => unit.tasks.map(task => [task.id, unit] as const)));

export const unitMinutes = (unit: PlanUnit) => unit.tasks.reduce((sum, task) => sum + task.minutes, 0);
export const plannedMinutesTotal = planUnits.reduce((sum, unit) => sum + unitMinutes(unit), 0);

export const unitLabel = (unit: PlanUnit) => unit.kind === 'day'
  ? `Day ${unit.startDay}`
  : `Week ${Math.ceil(unit.startDay / 7)} · days ${unit.startDay}–${unit.startDay + unit.length - 1}`;

/** Planned study minutes for study days 1..day, spreading a week's minutes evenly over its days. */
export function plannedMinutesThrough(day: number): number {
  let total = 0;
  for (const unit of planUnits) {
    const covered = Math.min(Math.max(day - unit.startDay + 1, 0), unit.length);
    total += unitMinutes(unit) * covered / unit.length;
  }
  return Math.round(total);
}
