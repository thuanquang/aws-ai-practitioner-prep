import { z } from 'zod';
import { TOTAL_STUDY_DAYS, planUnits, taskById, unitById } from './plan';
import { checkpoints, delfSessions, mockById } from './assessment';
import { frenchLessons } from './lessons';
import type { DelfSession, PlanUnit } from './types';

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

export const frenchProgressSchema = z.object({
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

export const emptyFrenchProgress = (): FrenchProgress => ({ checked: [], log: [], cando: {}, mocks: [], feedback: {} });

const statementIds = new Set(checkpoints.flatMap(checkpoint => checkpoint.statements.map(statement => statement.id)));
const markable = (key: string) => unitById.has(key) || key in frenchLessons;
const valid = <T>(schema: z.ZodType<T>) => (value: unknown): value is T => schema.safeParse(value).success;

/**
 * Keeps every well-formed piece of saved progress that still refers to existing content,
 * so editing the plan never makes old progress unloadable.
 */
export function cleanFrenchProgress(raw: unknown): FrenchProgress {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const list = (value: unknown) => Array.isArray(value) ? value : [];
  const record = (value: unknown) => Object.entries(value && typeof value === 'object' && !Array.isArray(value) ? value : {});
  const start = isoDate.safeParse(input.startDate);
  return {
    ...(start.success && { startDate: start.data }),
    checked: [...new Set(list(input.checked).filter((value): value is string => typeof value === 'string' && taskById.has(value)))].sort(),
    log: list(input.log).filter(valid(logEntrySchema)).slice(-1500),
    cando: Object.fromEntries(record(input.cando).filter(([key, value]) => statementIds.has(key) && canDoRatingSchema.safeParse(value).success)),
    mocks: list(input.mocks).filter(valid(mockResultSchema)).filter(result => mockById.has(result.mockId)).slice(-60),
    feedback: Object.fromEntries(record(input.feedback).filter(([key, value]) => markable(key) && markSchema.safeParse(value).success)),
  };
}

/** Whole study days a unit has earned: a day counts when every task is ticked; a week earns its share, rounded down. */
export function unitDaysDone(unit: PlanUnit, checked: ReadonlySet<string>): number {
  const done = unit.tasks.filter(task => checked.has(task.id)).length;
  if (unit.kind === 'day') return done === unit.tasks.length ? 1 : 0;
  return Math.floor(unit.length * done / unit.tasks.length);
}

export const studyDaysDone = (checked: ReadonlySet<string>) => planUnits.reduce((sum, unit) => sum + unitDaysDone(unit, checked), 0);
export const isUnitDone = (unit: PlanUnit, checked: ReadonlySet<string>) => unit.tasks.every(task => checked.has(task.id));
export const nextUnit = (checked: ReadonlySet<string>) => planUnits.find(unit => !isUnitDone(unit, checked));
export const loggedMinutes = (log: readonly LogEntry[]) => log.reduce((sum, entry) => sum + entry.minutes, 0);

const DAY_MS = 86_400_000;
const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
export const daysBetween = (from: string, to: string) => Math.round((utc(to) - utc(from)) / DAY_MS);
export const addDays = (iso: string, days: number) => new Date(utc(iso) + days * DAY_MS).toISOString().slice(0, 10);
/** Today's date where the learner is, as YYYY-MM-DD. */
export const localToday = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

export type Pace = {
  /** Which calendar day of the plan today is, counting the start date as day 1. */
  calendarDay: number;
  /** Study days behind (positive) the one-study-day-per-calendar-day pace, not counting today. */
  behind: number;
  /** Study days completed beyond today's. */
  ahead: number;
  todayDone: boolean;
  plannedFinish: string;
  /** The last study day's date if one study day is done every calendar day from today. */
  projectedFinish: string;
  remaining: number;
};

export function pace(startDate: string, today: string, daysDone: number): Pace {
  const calendarDay = Math.max(daysBetween(startDate, today) + 1, 1);
  const remaining = Math.max(TOTAL_STUDY_DAYS - daysDone, 0);
  return {
    calendarDay,
    behind: Math.max(calendarDay - 1 - daysDone, 0),
    ahead: Math.max(daysDone - calendarDay, 0),
    todayDone: daysDone >= calendarDay,
    plannedFinish: addDays(startDate, TOTAL_STUDY_DAYS - 1),
    projectedFinish: daysDone >= calendarDay ? addDays(today, remaining) : addDays(today, Math.max(remaining - 1, 0)),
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
