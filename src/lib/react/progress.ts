// The small version of Zod: this file also runs in the browser, where the full one would add about 60 KB.
import * as z from 'zod/mini';
import { CATCH_UP_DAYS, TOTAL_STUDY_DAYS, planBreaks, planTasks, planUnits, taskById, unitById } from './plan';
import { checkpointItems, checkpoints } from './checkpoints';
import { exerciseById, exercises } from './exercises';
import { roundById } from './rounds';
import type { Checkpoint, Exercise, PlanBreak, PlantedBug, PlanUnit, ReviewRound } from './types';

const id = z.string().check(z.regex(/^[a-z0-9-]{1,64}$/u));
const entryId = z.string().check(z.regex(/^[a-z0-9]{4,24}$/u));
const whole = (from: number, to: number) => z.int().check(z.gte(from), z.lte(to));
const text = (limit: number) => z.optional(z.string().check(z.maxLength(limit)));
const isoDate = z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/u),
  z.refine(value => !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().startsWith(value), 'Not a date'));

export const FEEDBACK_NOTE_LIMIT = 280;
export const LOG_NOTE_LIMIT = 200;

/** How a unit or lesson went, marked by the learner so its time or explanation can be fixed. */
export const markSchema = z.strictObject({
  longer: z.optional(z.boolean()),
  lost: z.optional(z.boolean()),
  note: text(FEEDBACK_NOTE_LIMIT),
});
export const logEntrySchema = z.strictObject({
  id: entryId, date: isoDate, minutes: whole(1, 600), note: text(LOG_NOTE_LIMIT),
});
/** One try at an exercise by hand. `clean` means without AI, notes or the solution. `day` is the study day the learner was on. */
export const attemptSchema = z.strictObject({
  id: entryId, exerciseId: id, date: isoDate, day: whole(1, TOTAL_STUDY_DAYS),
  minutes: whole(1, 180), clean: z.boolean(),
});
/** One try at a review round: the bugs found, by id, and how many notes were about code that is fine. */
export const reviewSchema = z.strictObject({
  id: entryId, roundId: id, date: isoDate, found: z.array(id).check(z.maxLength(12)), falseAlarms: whole(0, 50),
});
export const checkpointResultSchema = z.strictObject({
  id: entryId, itemId: id, date: isoDate, passed: z.boolean(), note: text(LOG_NOTE_LIMIT),
});

/** Raise this when tasks are added, and give them `since`, so finished days stay finished. */
export const PLAN_VERSION = 1;

export const reactProgressSchema = z.object({
  plan: z.optional(whole(1, 99)),
  startDate: z.optional(isoDate),
  checked: z.array(id).check(z.maxLength(1000)),
  log: z.array(logEntrySchema).check(z.maxLength(1500)),
  exercises: z.array(attemptSchema).check(z.maxLength(1500)),
  reviews: z.array(reviewSchema).check(z.maxLength(300)),
  checkpoints: z.array(checkpointResultSchema).check(z.maxLength(200)),
  feedback: z.record(id, markSchema).check(z.refine(entries => Object.keys(entries).length <= 300, 'Too many marks')),
});
export type ReactProgress = z.infer<typeof reactProgressSchema>;
export type Mark = z.infer<typeof markSchema>;
export type LogEntry = z.infer<typeof logEntrySchema>;
export type Attempt = z.infer<typeof attemptSchema>;
export type ReviewResult = z.infer<typeof reviewSchema>;
export type CheckpointResult = z.infer<typeof checkpointResultSchema>;

export const emptyReactProgress = (): ReactProgress =>
  ({ plan: PLAN_VERSION, checked: [], log: [], exercises: [], reviews: [], checkpoints: [], feedback: {} });

const itemIds = new Set(checkpoints.flatMap(checkpoint => checkpointItems(checkpoint).map(item => item.id)));
const lessonIds = new Set(planTasks.flatMap(task => task.lessonId ?? []));
const markable = (key: string) => unitById.has(key) || lessonIds.has(key);
const valid = <T>(schema: z.ZodMiniType<T>) => (value: unknown): value is T => schema.safeParse(value).success;

/**
 * Progress saved under plan `from` must never send the learner back. A day they had finished stays
 * finished, so tasks added later count as done there, and so does a unit made only of new tasks that they
 * are already past. Unfinished days gain the new tasks unticked.
 */
export function carryOver(checked: readonly string[], from: number, units: readonly PlanUnit[] = planUnits): string[] {
  const had = new Set(checked), next = new Set(checked);
  const lastTouched = units.findLastIndex(unit => unit.tasks.some(task => had.has(task.id)));
  units.forEach((unit, index) => {
    const old = unit.tasks.filter(task => (task.since ?? 1) <= from);
    if (old.length ? old.every(task => had.has(task.id)) : index < lastTouched) for (const task of unit.tasks) next.add(task.id);
  });
  return [...next];
}

/** Keeps every well-formed piece of saved progress that still refers to existing content, so a changed plan never makes it unloadable. */
export function cleanReactProgress(raw: unknown): ReactProgress {
  const input = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const list = (value: unknown) => Array.isArray(value) ? value : [];
  const start = isoDate.safeParse(input.startDate);
  const checked = [...new Set(list(input.checked).filter((value): value is string => typeof value === 'string' && taskById.has(value)))];
  const from = typeof input.plan === 'number' ? input.plan : 1;
  const feedback = input.feedback && typeof input.feedback === 'object' && !Array.isArray(input.feedback) ? input.feedback : {};
  return {
    ...(start.success && { startDate: start.data }),
    plan: PLAN_VERSION,
    checked: (from >= PLAN_VERSION ? checked : carryOver(checked, from)).sort(),
    log: list(input.log).filter(valid(logEntrySchema)).slice(-1500),
    exercises: list(input.exercises).filter(valid(attemptSchema)).filter(entry => exerciseById.has(entry.exerciseId)).slice(-1500),
    reviews: list(input.reviews).filter(valid(reviewSchema)).filter(entry => roundById.has(entry.roundId))
      .map(entry => ({ ...entry, found: entry.found.filter(bug => roundById.get(entry.roundId)!.bugs.some(planted => planted.id === bug)) })).slice(-300),
    checkpoints: list(input.checkpoints).filter(valid(checkpointResultSchema)).filter(entry => itemIds.has(entry.itemId)).slice(-200),
    feedback: Object.fromEntries(Object.entries(feedback).filter(([key, value]) => markable(key) && markSchema.safeParse(value).success)),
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
export const addDays = (iso: string, days: number) => new Date(utc(iso) + days * DAY_MS).toISOString().slice(0, 10);
/** Today's date where the learner is, as YYYY-MM-DD. */
export const localToday = (now = new Date()) =>
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
export const newEntryId = () => Math.random().toString(36).slice(2, 10).padEnd(6, '0');

/* ---------- By hand ---------- */

/** Study days until an exercise returns after 1, 2, and 3 or more good tries. After help, it returns the next study day. */
export const EXERCISE_GAPS = [3, 7, 21] as const;
/** Good tries needed, on different days, before an exercise counts as easy. */
export const EASY_AFTER = 3;

/** The study day the learner is on: the one after the last finished day. */
export const currentStudyDay = (checked: ReadonlySet<string>) => Math.min(studyDaysDone(checked) + 1, TOTAL_STUDY_DAYS);

export type ExerciseState = {
  exercise: Exercise;
  /** Its start day has come, or it was already tried. */
  open: boolean;
  due: boolean;
  /** The study day on which it returns. */
  dueDay: number;
  tries: number;
  /** Good tries on different days since help was last needed: alone, and within the target time. */
  good: number;
  easy: boolean;
};

export function exerciseState(exercise: Exercise, attempts: readonly Attempt[], studyDay: number): ExerciseState {
  const own = attempts.filter(entry => entry.exerciseId === exercise.id).sort((a, b) => a.date.localeCompare(b.date));
  const last = own.at(-1);
  if (!last) {
    const open = studyDay >= exercise.startDay;
    return { exercise, open, due: open, dueDay: exercise.startDay, tries: 0, good: 0, easy: false };
  }
  // A clean try on the day of the help is copying from memory, so it does not count yet.
  const lastHelp = own.findLast(entry => !entry.clean)?.date ?? '';
  const alone = own.filter(entry => entry.clean && entry.date > lastHelp);
  const good = new Set(alone.filter(entry => entry.minutes <= exercise.targetMinutes).map(entry => entry.date)).size;
  const dueDay = last.day + (alone.length ? EXERCISE_GAPS[Math.min(Math.max(good, 1), EXERCISE_GAPS.length) - 1] : 1);
  return { exercise, open: true, due: studyDay >= dueDay, dueDay, tries: own.length, good, easy: good >= EASY_AFTER };
}
/** Every exercise in order, and the due ones with the longest wait first. */
export function exerciseStates(attempts: readonly Attempt[], studyDay: number) {
  const all = exercises.map(exercise => exerciseState(exercise, attempts, studyDay));
  const due = all.filter(state => state.due).sort((a, b) => a.dueDay - b.dueDay || a.exercise.n - b.exercise.n);
  return { all, due, easy: all.filter(state => state.easy).length };
}

/* ---------- Review rounds ---------- */

export const latestReview = (reviews: readonly ReviewResult[], roundId: string) => reviews.findLast(entry => entry.roundId === roundId);
export type MissedBug = { round: ReviewRound; bug: PlantedBug; date: string };
/** Bugs missed in the latest try of each round, oldest first. Finding them later takes them off the list. */
export function missedBugs(reviews: readonly ReviewResult[]): MissedBug[] {
  return [...roundById.values()].flatMap(round => {
    const result = latestReview(reviews, round.id);
    return result ? round.bugs.filter(bug => !result.found.includes(bug.id)).map(bug => ({ round, bug, date: result.date })) : [];
  }).sort((a, b) => a.date.localeCompare(b.date));
}

/* ---------- Checkpoints ---------- */

export const latestCheckpointResult = (results: readonly CheckpointResult[], itemId: string) => results.findLast(entry => entry.itemId === itemId);
/** What the results mean, once every item has one. */
export function checkpointOutcome(checkpoint: Checkpoint, results: readonly CheckpointResult[]) {
  const latest = checkpoint.items.map(item => latestCheckpointResult(results, item.id));
  const passed = latest.filter(result => result?.passed).length;
  const load = checkpoint.load && latestCheckpointResult(results, checkpoint.load.item.id);
  const complete = latest.every(Boolean) && (!checkpoint.load || Boolean(load));
  return {
    passed, total: checkpoint.items.length, recorded: latest.filter(Boolean).length + (load ? 1 : 0), complete,
    ...(complete && { decision: checkpoint.decisions.find(entry => passed >= entry.atLeast)!.text, ...(load && !load.passed && { pace: checkpoint.load!.ifNot }) }),
  };
}

/* ---------- Pace ---------- */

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
  today: 'study' | 'catchup' | 'break' | 'before';
  breakName?: string;
  /** Study days behind the planned pace, not counting today. */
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
  const remaining = Math.max(TOTAL_STUDY_DAYS - daysDone, 0);
  const plannedFinish = nthPlanDay(startDate, TOTAL_STUDY_DAYS + CATCH_UP_DAYS, breaks);
  const catchUpsLeft = remaining ? Math.max(CATCH_UP_DAYS - catchUps, 0) : 0;
  // A start date in the future: nothing is planned yet, so nothing is late.
  if (today < startDate) return { planDay: 0, today: 'before', behind: 0, ahead: daysDone, todayDone: false, plannedFinish, remaining,
    projectedFinish: remaining ? nthPlanDay(startDate, remaining + catchUpsLeft, breaks) : today };
  const paused = inBreak(today, breaks);
  let elapsed = 0;
  for (let date = startDate; date < today; date = addDays(date, 1)) if (!inBreak(date, breaks)) elapsed++;
  const planDay = paused ? Math.max(elapsed, 1) : elapsed + 1;
  const kind = paused ? 'break' : planDay % 8 === 0 && planDay < TOTAL_STUDY_DAYS + CATCH_UP_DAYS ? 'catchup' : 'study';
  const dueToday = studyDaysWithin(planDay);
  const todayDone = kind === 'study' && daysDone >= dueToday;
  return {
    planDay, today: kind, ...(paused && { breakName: paused.name }),
    behind: Math.max(studyDaysWithin(elapsed) - daysDone, 0),
    ahead: Math.max(daysDone - dueToday, 0),
    todayDone, plannedFinish, remaining,
    projectedFinish: remaining ? nthPlanDay(todayDone ? addDays(today, 1) : today, remaining + catchUpsLeft, breaks) : today,
  };
}
