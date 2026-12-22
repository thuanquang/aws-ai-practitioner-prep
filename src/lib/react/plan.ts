import type { Phase, PhaseId, PlanBreak, PlanUnit, ReactTask } from './types';
import { concepts, type ConceptId } from './syllabus';
import { trialUnits } from './plan-trial';
import { coreUnits } from './plan-core';
import { laterUnits } from './plan-later';
import { catchUpUnit } from './plan-catch-up';

export const TOTAL_STUDY_DAYS = 168;
/** One after every seven study days, except after the last one. */
export const CATCH_UP_DAYS = TOTAL_STUDY_DAYS / 7 - 1;
export const CATCH_UP_MINUTES = 40;

/** Tết 2027, 4 to 10 February. Nothing is planned, and the pace line skips it. */
export const planBreaks: PlanBreak[] = [{ name: 'Tết', from: '2027-02-04', to: '2027-02-10' }];

export const phases: Phase[] = [
  { id: 'trial', title: 'Trial', dailyMinutes: 60, summary: 'Two weeks at one hour a day: JavaScript from zero, written by hand and predicted before you run it. Day 14 shows what stuck, and whether French plus this course fits your life.' },
  { id: 'core', title: 'React core', dailyMinutes: 90, summary: 'Forms, requests and TypeScript, then React itself. Your app starts on day 15. The agent writes, and you plan, predict, review and explain. Ends with checkpoint 2.' },
  { id: 'app', title: 'Version 1', dailyMinutes: 90, summary: 'Tests, pages, data from a server, accessibility and code review. Version 1 goes online, and checkpoint 3 decides whether you start applying.' },
  { id: 'api', title: 'C# and the API', dailyMinutes: 90, summary: 'The same app gets a real API, a database, sign-in and a change history. If the French-speaking teams turn out to use Java, this part changes language.' },
  { id: 'job', title: 'Ship it and interview', dailyMinutes: 90, summary: 'Browser tests, checks on every push and version 2 online. Then the README, live coding and mock interviews, partly in French.' },
];
export const phaseById = Object.fromEntries(phases.map(phase => [phase.id, phase])) as Record<PhaseId, Phase>;

export const planUnits: PlanUnit[] = [...trialUnits, ...coreUnits, ...laterUnits].flatMap(unit => {
  const last = unit.startDay + unit.length - 1;
  return last % 7 === 0 && last < TOTAL_STUDY_DAYS ? [unit, catchUpUnit(last / 7, unit.phase)] : [unit];
});
export const planTasks: ReactTask[] = planUnits.flatMap(unit => unit.tasks);
export const taskById = new Map(planTasks.map(task => [task.id, task]));
export const unitById = new Map(planUnits.map(unit => [unit.id, unit]));
export const unitOfTask = new Map(planUnits.flatMap(unit => unit.tasks.map(task => [task.id, unit] as const)));

export const unitMinutes = (unit: PlanUnit) => unit.tasks.reduce((sum, task) => sum + task.minutes, 0);
export const plannedMinutesTotal = planUnits.reduce((sum, unit) => sum + unitMinutes(unit), 0);
export const unitLabel = (unit: PlanUnit) => unit.kind === 'day' ? `Day ${unit.startDay}`
  : unit.kind === 'catchup' ? `Catch-up day ${unit.startDay / 7}`
    : `Week ${Math.ceil(unit.startDay / 7)} · days ${unit.startDay} to ${unit.startDay + unit.length - 1}`;
export const shortLabel = (unit: PlanUnit) => unitLabel(unit).split(' · ')[0];

/** Planned minutes for the first `planDays` days of the plan, catch-up days included. */
export function plannedMinutesThrough(planDays: number): number {
  let total = 0, before = 0;
  for (const unit of planUnits) {
    total += unitMinutes(unit) * Math.min(Math.max(planDays - before, 0), unit.length) / unit.length;
    before += unit.length;
  }
  return Math.round(total);
}

/** The unit where each concept is first taught. */
export const firstTaughtIn = new Map<ConceptId, PlanUnit>();
for (const unit of planUnits) for (const task of unit.tasks) for (const id of task.teaches ?? []) if (!firstTaughtIn.has(id)) firstTaughtIn.set(id, unit);
export const conceptLabel = (id: ConceptId) => concepts[id];

/** What a unit introduces, and what it relies on from earlier units, oldest first. Things known before day 1 are left out. */
export function unitLedger(unit: PlanUnit): { introduces: ConceptId[]; buildsOn: { id: ConceptId; unit: PlanUnit }[] } {
  const introduces = [...new Set(unit.tasks.flatMap(task => task.teaches ?? []))].filter(id => firstTaughtIn.get(id) === unit);
  const buildsOn = [...new Set(unit.tasks.flatMap(task => task.uses ?? []))]
    .flatMap(id => { const from = firstTaughtIn.get(id); return from && from !== unit ? [{ id, unit: from }] : []; })
    .sort((a, b) => a.unit.startDay - b.unit.startDay);
  return { introduces, buildsOn };
}
