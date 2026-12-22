import type { FrenchTask, Phase, PhaseId, PlanBreak, PlanUnit } from './types';
import { trialA1Units } from './plan-trial-a1';
import { a2b1Units } from './plan-a2-b1';
import { catchUpUnit } from './plan-catch-up';

/** Six months of study days: 14 trial days at 90 minutes, then 168 days at 120 minutes. */
export const TOTAL_STUDY_DAYS = 182;
/** One catch-up day after every seven study days, except after the last one. */
export const CATCH_UP_DAYS = TOTAL_STUDY_DAYS / 7 - 1;

/** Tết 2027: the public holiday, 4 to 10 February. Nothing is planned, and the pace line skips it. */
export const planBreaks: PlanBreak[] = [{ name: 'Tết', from: '2027-02-04', to: '2027-02-10' }];

export const phases: Phase[] = [
  { id: 'trial', title: 'Trial', level: 'A1', dailyMinutes: 90,
    summary: 'Two weeks at 90 minutes a day. Learn how French sounds before learning much of it, start Anki, and find out whether this pace fits your life. Day 14 is a go/no-go decision.' },
  { id: 'a1', title: 'A1 · Beginner', level: 'A1', dailyMinutes: 120,
    summary: 'Two hours a day. Survival French for daily life and work, said aloud every day: introduce yourself, answer your first interview questions, say what you did. Speaking with people starts in week 6.' },
  { id: 'a2', title: 'A2 · Elementary', level: 'A2', dailyMinutes: 120,
    summary: 'Past and future, pronouns, routines and experiences. All eight interview answers, a short text to read every week, and workplace French. Ends with an official DELF A2 sample.' },
  { id: 'b1', title: 'B1 · Intermediate', level: 'B1', dailyMinutes: 120,
    summary: 'Opinions, explanations and stories, at normal speed. Two official DELF B1 samples under exam conditions, French tech courses, and interview practice in French.' },
];
export const phaseById = Object.fromEntries(phases.map(phase => [phase.id, phase])) as Record<PhaseId, Phase>;

/** Study days and weeks in order, with a catch-up day after every seven study days. */
export const planUnits: PlanUnit[] = [...trialA1Units, ...a2b1Units].flatMap(unit => {
  const last = unit.startDay + unit.length - 1;
  return last % 7 === 0 && last < TOTAL_STUDY_DAYS ? [unit, catchUpUnit(last / 7, unit.phase)] : [unit];
});
export const planTasks: FrenchTask[] = planUnits.flatMap(unit => unit.tasks);
export const taskById = new Map(planTasks.map(task => [task.id, task]));
export const unitById = new Map(planUnits.map(unit => [unit.id, unit]));
export const unitOfTask = new Map(planUnits.flatMap(unit => unit.tasks.map(task => [task.id, unit] as const)));

export const unitMinutes = (unit: PlanUnit) => unit.tasks.reduce((sum, task) => sum + task.minutes, 0);
export const plannedMinutesTotal = planUnits.reduce((sum, unit) => sum + unitMinutes(unit), 0);

export const unitLabel = (unit: PlanUnit) => unit.kind === 'day' ? `Day ${unit.startDay}`
  : unit.kind === 'catchup' ? `Catch-up day ${unit.startDay / 7}`
    : `Week ${Math.ceil(unit.startDay / 7)} · days ${unit.startDay}–${unit.startDay + unit.length - 1}`;

/** Planned minutes for the first `planDays` days of the plan, catch-up days included, spreading a week evenly over its days. */
export function plannedMinutesThrough(planDays: number): number {
  let total = 0, before = 0;
  for (const unit of planUnits) {
    const covered = Math.min(Math.max(planDays - before, 0), unit.length);
    total += unitMinutes(unit) * covered / unit.length;
    before += unit.length;
  }
  return Math.round(total);
}
