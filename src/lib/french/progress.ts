import { z } from 'zod';
import { CATCH_UP_DAYS, TOTAL_STUDY_DAYS, planBreaks, planUnits, taskById, unitById } from './plan';
import { isNewInPlan2 } from './plan-changes';
import { checkpoints, delfSessions, mockById } from './assessment';
import { frenchLessons } from './lessons';
import type { DelfSession, PlanBreak, PlanUnit } from './types';

const id = z.string().regex(/^[a-z0-9-]{1,64}$/u);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/u)
  .refine(value => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().startsWith(value), 'Not a date');
const score = z.number().min(0).max(25).multipleOf(0.5);

export const FEEDBACK_NOTE_LIMIT = 280;
export const LOG_NOTE_LIMIT = 200;

/** How a unit or lesson went, marked by the learner so its time or explanation can be fixed. */
export const markSchema = z.strictObject({
  longer: z.boolean().optional(),
  lost: z.boolean().optional(),
  note: z.string().max(FEEDBACK_NOTE_LIMIT).optional(),
});
export const logEntrySchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9]{4,24}$/u),
  date: isoDate,
  minutes: z.number().int().min(1).max(600),
  note: z.string().max(LOG_NOTE_LIMIT).optional(),
});
export const mockResultSchema = z.strictObject({
  id: z.string().regex(/^[a-z0-9]{4,24}$/u),
  mockId: id,
  date: isoDate,
  listening: score, reading: score, writing: score, speaking: score,
});
export const canDoRatingSchema = z.enum(['no', 'help', 'yes']);

/** Raised when the plan gains tasks, so progress saved under an older plan is carried over once. */
export const PLAN_VERSION = 2;

export const frenchProgressSchema = z.object({
  plan: z.number().int().min(1).max(99).optional(),
  startDate: isoDate.optional(),
  checked: z.array(id).max(1000),
  log: z.array(logEntrySchema).max(1500),
  cando: z.record(id, canDoRatingSchema).refine(entries => Object.keys(entries).length <= 300, 'Too many ratings'),
  mocks: z.array(mockResultSchema).max(60),
  feedback: z.record(id, markSchema).refine(entries => Object.keys(entries).length <= 300, 'Too many marks'),
});
export type FrenchProgress = z.infer<typeof frenchProgressSchema>;
export type Mark = z.infer<typeof markSchema>;
export type LogEntry = z.infer<typeof logEntrySchema>;
export type MockResult = z.infer<typeof mockResultSchema>;

export const emptyFrenchProgress = (): FrenchProgress => ({ plan: PLAN_VERSION, checked: [], log: [], cando: {}, mocks: [], feedback: {} });

const statementIds = new Set(checkpoints.flatMap(checkpoint => checkpoint.statements.map(statement => statement.id)));
const markable = (key: string) => unitById.has(key) || key in frenchLessons;
const valid = <T>(schema: z.ZodType<T>) => (value: unknown): value is T => schema.safeParse(value).success;

/**
 * Progress saved before plan 2 (catch-up days, daily speaking) must not send the learner back. A day or
 * week they had finished stays finished, so its new tasks count as done, and a catch-up day they are
 * already past counts as taken. Unfinished days gain the new tasks unticked.
 */
export function carryOver(checked: readonly string[]): string[] {
  const had = new Set(checked);
  const next = new Set(checked);
  const lastTouched = planUnits.findLastIndex(unit => unit.tasks.some(task => had.has(task.id)));
  planUnits.forEach((unit, index) => {
    const old = unit.tasks.filter(task => !isNewInPlan2(task.id));
    const finished = old.length ? old.every(task => had.has(task.id)) : index < lastTouched;
    if (finished) for (const task of unit.tasks) next.add(task.id);
  });
  return [...next];
}

/**
 * Keeps every well-formed piece of saved progress that still refers to existing content,
 * so editing the plan never makes old progress unloadable.
 */
export function cleanFrenchProgress(raw: unknown): FrenchProgress {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const list = (value: unknown) => Array.isArray(value) ? value : [];
  const record = (value: unknown) => Object.entries(value && typeof value === 'object' && !Array.isArray(value) ? value : {});
  const start = isoDate.safeParse(input.startDate);
  const checked = [...new Set(list(input.checked).filter((value): value is string => typeof value === 'string' && taskById.has(value)))];
  const current = typeof input.plan === 'number' && input.plan >= PLAN_VERSION;
  return {
    ...(start.success && { startDate: start.data }),
    plan: PLAN_VERSION,
    checked: (current ? checked : carryOver(checked)).sort(),
    log: list(input.log).filter(valid(logEntrySchema)).slice(-1500),
    cando: Object.fromEntries(record(input.cando).filter(([key, value]) => statementIds.has(key) && canDoRatingSchema.safeParse(value).success)),
    mocks: list(input.mocks).filter(valid(mockResultSchema)).filter(result => mockById.has(result.mockId)).slice(-60),
    feedback: Object.fromEntries(record(input.feedback).filter(([key, value]) => markable(key) && markSchema.safeParse(value).success)),
  };
}

/** Whole study days a unit has earned: a day counts when every task is ticked; a week earns its share, rounded down; a catch-up day is not a study day. */
export function unitDaysDone(unit: PlanUnit, checked: ReadonlySet<string>): number {
  if (unit.kind === 'catchup') return 0;
  const done = unit.tasks.filter(task => checked.has(task.id)).length;
  if (unit.kind === 'day') return done === unit.tasks.length ? 1 : 0;
  return Math.floor(unit.length * done / unit.tasks.length);
}

export const studyDaysDone = (checked: ReadonlySet<string>) => planUnits.reduce((sum, unit) => sum + unitDaysDone(unit, checked), 0);
export const isUnitDone = (unit: PlanUnit, checked: ReadonlySet<string>) => unit.tasks.every(task => checked.has(task.id));
export const catchUpsDone = (checked: ReadonlySet<string>) => planUnits.filter(unit => unit.kind === 'catchup' && isUnitDone(unit, checked)).length;
export const nextUnit = (checked: ReadonlySet<string>) => planUnits.find(unit => !isUnitDone(unit, checked));
export const loggedMinutes = (log: readonly LogEntry[]) => log.reduce((sum, entry) => sum + entry.minutes, 0);

const DAY_MS = 86_400_000;
const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
export const daysBetween = (from: string, to: string) => Math.round((utc(to) - utc(from)) / DAY_MS);
export const addDays = (iso: string, days: number) => new Date(utc(iso) + days * DAY_MS).toISOString().slice(0, 10);
/** Today's date where the learner is, as YYYY-MM-DD. */
export const localToday = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

const inBreak = (iso: string, breaks: readonly PlanBreak[]) => breaks.find(item => iso >= item.from && iso <= item.to);
/** The date of the nth plan day (1 = the first) counting from `from`, skipping breaks. */
function nthPlanDay(from: string, n: number, breaks: readonly PlanBreak[]): string {
  let date = from;
  for (let left = n; ; date = addDays(date, 1)) if (!inBreak(date, breaks) && --left <= 0) return date;
}
/** Study days scheduled within the first n plan days: seven, then a catch-up day, and so on. */
const studyDaysWithin = (n: number) => Math.min(Math.floor(n / 8) * 7 + Math.min(n % 8, 7), TOTAL_STUDY_DAYS);

export type Pace = {
  /** Which plan day today is (study days and catch-up days, breaks left out), counting the start date as 1. */
  planDay: number;
  /** What the calendar has for today. */
  today: 'study' | 'catchup' | 'break';
  breakName?: string;
  /** Study days behind (positive) the planned pace, not counting today. */
  behind: number;
  /** Study days completed beyond today's. */
  ahead: number;
  todayDone: boolean;
  plannedFinish: string;
  /** The last study day's date if one plan day is done every calendar day from today, breaks left out. */
  projectedFinish: string;
  remaining: number;
};

export function pace(startDate: string, today: string, daysDone: number, catchUps = 0, breaks: readonly PlanBreak[] = planBreaks): Pace {
  const paused = inBreak(today, breaks);
  let elapsed = 0;
  for (let date = startDate; date < today; date = addDays(date, 1)) if (!inBreak(date, breaks)) elapsed++;
  const planDay = paused ? Math.max(elapsed, 1) : elapsed + 1;
  const kind = paused ? 'break' : planDay % 8 === 0 && planDay < TOTAL_STUDY_DAYS + CATCH_UP_DAYS ? 'catchup' : 'study';
  const due = studyDaysWithin(elapsed), dueToday = studyDaysWithin(planDay);
  const remaining = Math.max(TOTAL_STUDY_DAYS - daysDone, 0);
  const catchUpsLeft = remaining ? Math.max(CATCH_UP_DAYS - catchUps, 0) : 0;
  const todayDone = kind === 'study' && daysDone >= dueToday;
  return {
    planDay, today: kind, ...(paused && { breakName: paused.name }),
    behind: Math.max(due - daysDone, 0),
    ahead: Math.max(daysDone - dueToday, 0),
    todayDone,
    plannedFinish: nthPlanDay(startDate, TOTAL_STUDY_DAYS + CATCH_UP_DAYS, breaks),
    projectedFinish: remaining ? nthPlanDay(todayDone ? addDays(today, 1) : today, remaining + catchUpsLeft, breaks) : today,
    remaining,
  };
}

/** The first DELF session whose exam falls on or after the projected finish and whose registration has not closed. */
export function fittingSession(projectedFinish: string, today: string, sessions: readonly DelfSession[] = delfSessions): DelfSession | undefined {
  return sessions.find(session => session.exam >= projectedFinish && session.registrationCloses >= today);
}

/** DELF pass rule: at least 50 of 100 overall and at least 5 of 25 in every skill. */
export function mockOutcome(result: Pick<MockResult, 'listening' | 'reading' | 'writing' | 'speaking'>) {
  const skills = { listening: result.listening, reading: result.reading, writing: result.writing, speaking: result.speaking };
  const total = Object.values(skills).reduce((sum, value) => sum + value, 0);
  const belowMinimum = Object.entries(skills).filter(([, value]) => value < 5).map(([skill]) => skill);
  const weakest = Object.entries(skills).sort(([, a], [, b]) => a - b)[0][0];
  return { total, passed: total >= 50 && belowMinimum.length === 0, belowMinimum, weakest };
}

/** Short random id for log entries and mock results. */
export const newEntryId = () => Math.random().toString(36).slice(2, 10).padEnd(6, '0');
