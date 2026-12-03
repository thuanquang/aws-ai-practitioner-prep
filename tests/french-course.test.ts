import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOTAL_STUDY_DAYS, phaseById, phases, planTasks, planUnits, plannedMinutesThrough, plannedMinutesTotal, unitMinutes, unitOfTask } from '../src/lib/french/plan';
import { notUsed, resourceById, resources } from '../src/lib/french/resources';
import { checkpoints, delfSessions, mockById, mockExams } from '../src/lib/french/assessment';
import { frenchLessons } from '../src/lib/french/lessons';
import { conceptIds, type ConceptId } from '../src/lib/french/syllabus';
import {
  addDays, cleanFrenchProgress, daysBetween, fittingSession, frenchProgressSchema, mockOutcome, nextUnit, pace, studyDaysDone, unitDaysDone,
} from '../src/lib/french/progress';
import { coachInstructions, coachRequestSchema, scenarios, voicePrompts } from '../src/lib/french/coach';
import { PUT } from '../src/app/api/french/progress/route';
import { POST } from '../src/app/api/french/coach/route';
import { frenchWorkspaceId, interviewWorkspaceId, workspaceId } from '../src/lib/workspace';

const ids = (values: string[]) => assert.equal(new Set(values).size, values.length, `duplicate ids: ${values.filter((v, i) => values.indexOf(v) !== i).join(', ')}`);
const https = (url: string, where: string) => assert.match(url, /^https:\/\/[^\s]+$/u, `${where}: ${url}`);

test('ids are unique and the French row is its own workspace', () => {
  ids(planUnits.map(unit => unit.id));
  ids(planTasks.map(task => task.id));
  ids(resources.map(resource => resource.id));
  ids(checkpoints.flatMap(checkpoint => [checkpoint.id, ...checkpoint.statements.map(statement => statement.id)]));
  ids(mockExams.map(mock => mock.id));
  for (const id of planTasks.map(task => task.id)) assert.match(id, /^[a-z0-9-]{1,64}$/u, id);
  assert.ok(![workspaceId('aif'), workspaceId('saa'), interviewWorkspaceId].includes(frenchWorkspaceId));
});

test('listening starts with material built for zero, and no episode or video repeats', () => {
  // Days 1-56 link one episode or video each; the weekly A2-B1 tasks reuse series pages on purpose.
  const listens = planUnits.filter(unit => unit.kind === 'day').flatMap(unit => unit.tasks.filter(task => task.kind === 'listen'));
  const trial = planUnits.filter(unit => unit.phase === 'trial').flatMap(unit => unit.tasks.filter(task => task.kind === 'listen'));
  // The trial uses only videos made for absolute beginners; the RFI story runs at natural speed.
  for (const task of trial) assert.equal(task.resource, 'fci', `${task.id} should be a video made for beginners`);
  // RFI's Parlez-vous Paris? is B1 French (RFI labels its exercises "niveau B1"), so no A1 day uses it.
  assert.ok(!planTasks.some(task => task.resource === 'rfi-parlez-vi' && (unitOfTask.get(task.id)?.startDay ?? 0) < 120));
  const single = listens.filter(task => task.url && !task.url.includes('playlist?list='));
  ids(single.map(task => task.url!.replace(/&list=.*$/u, '')));
  const numbers = (resource: string) => listens.filter(task => task.resource === resource).map(task => Number(task.title.match(/episode (\d+)/u)?.[1]));
  assert.deepEqual(numbers('rfi-voisins'), Array.from({ length: 13 }, (_, i) => i + 1));
  // Natural-speed street interviews come only after two weeks of slowed Easy French episodes.
  for (const task of listens.filter(task => task.title.includes('street interviews'))) assert.ok((unitOfTask.get(task.id)?.startDay ?? 0) >= 44, `${task.id} is a street interview too early`);
  // The weekly Easy French tasks never repeat a video another week or day already uses.
  const easyPicks = planTasks.filter(task => task.title.startsWith('Easy French, A2–B1')).flatMap(task => task.title.replace(/^.*videos /u, '').split(', ').map(Number));
  ids(easyPicks.map(String));
  for (const n of [10, 21, 26, 27]) assert.ok(!easyPicks.includes(n), `A2–B1 playlist video ${n} repeats another task's video`);
  // Shadowing reuses the previous day's beginner video, never an authentic TV clip.
  for (const task of planTasks.filter(task => task.title.startsWith('Shadow and record yourself'))) assert.equal(task.resource, 'fci', task.id);
});

test('study days run from 1 to 182 without gaps: 56 single days, then 18 weeks', () => {
  let day = 1;
  for (const unit of planUnits) {
    assert.equal(unit.startDay, day, `${unit.id} starts on day ${day}`);
    assert.equal(unit.length, unit.kind === 'day' ? 1 : 7, `${unit.id} length`);
    assert.equal(unit.id, unit.kind === 'day' ? `d${String(unit.startDay).padStart(2, '0')}` : `w${String(Math.ceil(unit.startDay / 7)).padStart(2, '0')}`);
    day += unit.length;
  }
  assert.equal(day - 1, TOTAL_STUDY_DAYS);
  assert.deepEqual(planUnits.filter(unit => unit.kind === 'day').map(unit => unit.startDay), Array.from({ length: 56 }, (_, i) => i + 1));
  assert.equal(planUnits.filter(unit => unit.kind === 'week').length, 18);
});

test('phases cover the planned days and every unit uses exactly its phase budget', () => {
  const span = { trial: [1, 14], a1: [15, 56], a2: [57, 119], b1: [120, 182] } as const;
  for (const unit of planUnits) {
    const [first, last] = span[unit.phase];
    assert.ok(unit.startDay >= first && unit.startDay + unit.length - 1 <= last, `${unit.id} is inside ${unit.phase}`);
    assert.equal(unitMinutes(unit), phaseById[unit.phase].dailyMinutes * unit.length, `${unit.id} minutes`);
    assert.ok(unit.focus.trim().length > 20, `${unit.id} focus`);
    assert.ok(unit.tasks.length >= 3, `${unit.id} tasks`);
  }
  assert.deepEqual(phases.map(phase => phase.id), ['trial', 'a1', 'a2', 'b1']);
  assert.equal(plannedMinutesTotal, 14 * 90 + 168 * 120);
  assert.equal(plannedMinutesThrough(14), 14 * 90);
  assert.equal(plannedMinutesThrough(60), 14 * 90 + 46 * 120);
  assert.equal(plannedMinutesThrough(TOTAL_STUDY_DAYS), plannedMinutesTotal);
});

test('every day starts with Anki and has output from week 6 on', () => {
  for (const unit of planUnits) {
    assert.equal(unit.tasks[0].kind, 'anki', `${unit.id} starts with Anki`);
    if (unit.startDay >= 36) assert.ok(unit.tasks.some(task => ['speak', 'write', 'mock', 'checkpoint'].includes(task.kind)), `${unit.id} has output`);
  }
});

test('every task points somewhere real', () => {
  for (const task of planTasks) {
    assert.ok(task.title.trim() && task.minutes > 0, `${task.id} title and minutes`);
    assert.doesNotMatch(task.title, /[:,]\s*$/u, `${task.id} title is not cut off`);
    if (task.resource) assert.ok(resourceById.has(task.resource), `${task.id} resource ${task.resource}`);
    if (task.url) https(task.url, task.id);
    if (['anki', 'course', 'listen'].includes(task.kind)) assert.ok(task.resource, `${task.id} names its resource`);
    if (task.kind === 'lesson') { assert.equal(task.lessonId, task.id, `${task.id} lesson id`); assert.equal(task.minutes, frenchLessons[task.id]?.minutes, `${task.id} minutes match the lesson`); }
    if (task.kind === 'checkpoint') assert.ok(checkpoints.some(checkpoint => checkpoint.id === task.checkpointId), `${task.id} checkpoint`);
    if (task.kind === 'mock') assert.ok(mockById.has(task.mockId!), `${task.id} mock`);
  }
  for (const resource of resources) {
    https(resource.url, resource.id);
    assert.ok(resource.cost.trim() && resource.detail.trim() && resource.levels.length, `${resource.id} details`);
  }
  for (const mock of mockExams) for (const document of mock.documents) https(document.url, mock.id);
  assert.ok(notUsed.length >= 4);
});

test('every in-app lesson is scheduled once and follows the lesson contract', () => {
  const scheduled = planTasks.filter(task => task.kind === 'lesson').map(task => task.id);
  assert.deepEqual([...scheduled].sort(), Object.keys(frenchLessons).sort());
  for (const [id, lesson] of Object.entries(frenchLessons)) {
    assert.ok(lesson.minutes >= 20 && lesson.minutes <= 45, `${id} minutes`);
    assert.ok(lesson.problem.trim().length > 80, `${id} problem`);
    assert.ok(lesson.sections.length >= 2 && lesson.sections.length <= 4, `${id} sections`);
    assert.ok(lesson.example.steps.length >= 3, `${id} example`);
    assert.ok(lesson.recap.length >= 2 && lesson.recap.length <= 4, `${id} recap`);
    assert.deepEqual(lesson.checks.map(check => check.kind), ['quick', 'scenario', 'transfer'], `${id} checks`);
    for (const check of lesson.checks) assert.ok(check.question.trim() && check.answer.trim().length > 40, `${id} check answer`);
    assert.ok(lesson.sources.length >= 1 && lesson.sources.length <= 3, `${id} sources`);
    for (const source of lesson.sources) https(source.url, id);
    assert.ok(!/—/u.test(JSON.stringify(lesson)), `${id} uses no long dashes`);
  }
});

test('the sound lessons come in the trial, and every lesson comes before the checkpoint that tests it', () => {
  const dayOf = (id: string) => planUnits.find(unit => unit.tasks.some(task => task.id === id))!.startDay;
  for (const id of Object.keys(frenchLessons).filter(id => id.startsWith('fr-sounds-'))) assert.ok(dayOf(id) <= 14, `${id} is in the trial`);
  for (const id of Object.keys(frenchLessons)) assert.ok(dayOf(id) < 56, `${id} comes before the A1 checkpoint`);
  assert.ok(dayOf('fr-verbs-system') < dayOf('fr-negation-questions'));
  assert.ok(dayOf('fr-verbs-system') < dayOf('fr-passe-compose'));
  assert.ok(dayOf('fr-negation-questions') < dayOf('fr-self-intro'));
});

test('numbers are taught in the trial: 0–69 on day 3, from 70 up on day 12, before anything relies on them', () => {
  const dayOf = (id: string) => planUnits.find(unit => unit.tasks.some(task => task.id === id))!.startDay;
  assert.equal(dayOf('fr-numbers-small'), 3);
  assert.equal(dayOf('fr-numbers-big'), 12);
  const firstTaught = conceptFirstTaught();
  for (const id of ['numbers-0-69', 'numbers-70-up', 'phone-numbers', 'time'] as const) assert.ok(firstTaught.get(id)! <= 14, `${id} is taught in the trial`);
});

test('every task says how much to do, what to skip, and when it is done', () => {
  for (const task of planTasks) {
    assert.ok(task.doneWhen.trim().length > 10, `${task.id} done-when`);
    if (task.resource || task.url || task.kind === 'lesson') assert.ok(task.scope?.trim(), `${task.id} has a scope`);
    if (['course', 'listen', 'sounds'].includes(task.kind)) assert.ok(task.skip?.trim(), `${task.id} says what to skip`);
    assert.ok(!/—/u.test(JSON.stringify(task)), `${task.id} uses no long dashes`);
    for (const url of `${task.scope ?? ''} ${task.skip ?? ''}`.match(/\]\(([^)]+)\)/gu) ?? []) https(url.slice(2, -1), task.id);
  }
});

/** Each concept's first day, from tasks in plan order. */
function conceptFirstTaught() {
  const first = new Map<ConceptId, number>();
  for (const unit of planUnits) for (const task of unit.tasks) for (const id of task.teaches ?? []) if (!first.has(id)) first.set(id, unit.startDay);
  return first;
}

test('each day builds on the days before: nothing is relied on before it is taught, and everything is taught', () => {
  const taught = new Set<ConceptId>();
  const problems: string[] = [];
  for (const unit of planUnits) for (const task of unit.tasks) {
    for (const id of task.uses ?? []) if (!taught.has(id)) problems.push(`${task.id} uses ${id} before it is taught`);
    for (const id of task.teaches ?? []) taught.add(id);
  }
  assert.deepEqual(problems, []);
  assert.deepEqual(conceptIds.filter(id => !taught.has(id)), [], 'every concept is taught somewhere');
  for (const task of planTasks) for (const id of [...(task.teaches ?? []), ...(task.uses ?? [])]) assert.ok(conceptIds.includes(id), `${task.id}: ${id} is a concept`);
});

test('every checkpoint asks only for what the plan has taught by its day', () => {
  const first = conceptFirstTaught();
  for (const checkpoint of checkpoints) for (const statement of checkpoint.statements) for (const id of statement.requires ?? []) {
    assert.ok(first.has(id) && first.get(id)! <= checkpoint.day, `${statement.id} requires ${id}, taught on day ${first.get(id)}`);
  }
  assert.ok(checkpoints[0].statements.every(statement => statement.skill === 'tools' || statement.requires?.length), 'every trial statement says what it requires');
});

test('each checkpoint and mock is scheduled exactly once, on its day', () => {
  for (const checkpoint of checkpoints) {
    const tasks = planTasks.filter(task => task.checkpointId === checkpoint.id);
    assert.equal(tasks.length, 1, `${checkpoint.id} scheduled once`);
    const unit = planUnits.find(item => item.tasks.includes(tasks[0]))!;
    assert.ok(checkpoint.day >= unit.startDay && checkpoint.day < unit.startDay + unit.length, `${checkpoint.id} on day ${checkpoint.day}`);
  }
  for (const mock of mockExams) assert.equal(planTasks.filter(task => task.mockId === mock.id).length, 1, `${mock.id} scheduled once`);
  assert.deepEqual(delfSessions.map(session => session.exam), [...delfSessions.map(session => session.exam)].sort());
  for (const session of delfSessions) assert.ok(session.registrationOpens < session.registrationCloses && session.registrationCloses < session.exam);
});

test('study days: a day counts when complete, a week earns its share', () => {
  const day = planUnits[0];
  const week = planUnits.find(unit => unit.kind === 'week')!;
  assert.equal(unitDaysDone(day, new Set(day.tasks.slice(1).map(task => task.id))), 0);
  assert.equal(unitDaysDone(day, new Set(day.tasks.map(task => task.id))), 1);
  const half = new Set(week.tasks.slice(0, Math.ceil(week.tasks.length / 2)).map(task => task.id));
  assert.equal(unitDaysDone(week, half), Math.floor(7 * half.size / week.tasks.length));
  assert.equal(unitDaysDone(week, new Set(week.tasks.map(task => task.id))), 7);
  assert.equal(studyDaysDone(new Set(planTasks.map(task => task.id))), TOTAL_STUDY_DAYS);
  assert.equal(nextUnit(new Set(day.tasks.map(task => task.id)))?.id, 'd02');
});

test('pace compares study days with calendar days and projects a finish', () => {
  assert.equal(daysBetween('2026-12-03', '2027-01-02'), 30);
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  const start = pace('2026-12-03', '2026-12-03', 0);
  assert.deepEqual([start.calendarDay, start.behind, start.ahead, start.todayDone], [1, 0, 0, false]);
  assert.equal(start.plannedFinish, addDays('2026-12-03', 181));
  assert.equal(start.projectedFinish, start.plannedFinish);
  const late = pace('2026-12-03', '2026-12-13', 7);
  assert.deepEqual([late.calendarDay, late.behind, late.ahead], [11, 3, 0]);
  assert.equal(late.projectedFinish, addDays('2026-12-13', TOTAL_STUDY_DAYS - 7 - 1));
  const early = pace('2026-12-03', '2026-12-05', 5);
  assert.deepEqual([early.behind, early.ahead, early.todayDone], [0, 2, true]);
  assert.equal(early.projectedFinish, addDays('2026-12-05', TOTAL_STUDY_DAYS - 5));
});

test('the fitting DELF session is the first one after the finish that is still open', () => {
  assert.equal(fittingSession('2027-06-02', '2026-12-03')?.exam, '2027-07-18');
  assert.equal(fittingSession('2027-05-01', '2026-12-03')?.exam, '2027-05-16');
  assert.equal(fittingSession('2027-05-01', '2027-05-01')?.exam, '2027-07-18', 'May registration has closed by then');
  assert.equal(fittingSession('2028-01-10', '2026-12-03'), undefined);
});

test('a mock passes with 50/100 and at least 5 in every skill', () => {
  assert.deepEqual(mockOutcome({ listening: 12.5, reading: 12.5, writing: 12.5, speaking: 12.5 }).passed, true);
  const low = mockOutcome({ listening: 4.5, reading: 20, writing: 15, speaking: 15 });
  assert.equal(low.total, 54.5);
  assert.equal(low.passed, false);
  assert.deepEqual(low.belowMinimum, ['listening']);
  assert.equal(mockOutcome({ listening: 12, reading: 12, writing: 12, speaking: 13.5 }).passed, false);
  assert.equal(mockOutcome({ listening: 20, reading: 10, writing: 15, speaking: 15 }).weakest, 'reading');
});

test('saved progress is validated, and stale ids are dropped instead of breaking the load', () => {
  const firstTask = planTasks[0].id;
  const good = {
    startDate: '2026-12-03', checked: [firstTask], log: [{ id: 'abc123', date: '2026-12-03', minutes: 90, note: 'Day 1' }],
    cando: { 'trial-greet': 'yes' }, mocks: [{ id: 'm00001', mockId: 'mock-a2', date: '2027-03-30', listening: 20, reading: 18.5, writing: 14, speaking: 16 }],
    feedback: { d01: { longer: true, note: 'Sounds took 45 min' } },
  };
  assert.ok(frenchProgressSchema.safeParse(good).success);
  assert.deepEqual(cleanFrenchProgress(good), good);
  const bad = (patch: object) => !frenchProgressSchema.safeParse({ ...good, ...patch }).success;
  assert.ok(bad({ checked: ['Not An Id'] }));
  assert.ok(bad({ startDate: '2026-02-30' }));
  assert.ok(bad({ log: [{ id: 'abc123', date: '2026-12-03', minutes: 0 }] }));
  assert.ok(bad({ mocks: [{ ...good.mocks[0], writing: 26 }] }));
  assert.ok(bad({ mocks: [{ ...good.mocks[0], writing: 12.3 }] }));
  assert.ok(bad({ feedback: { d01: { lost: true, note: 'x'.repeat(281) } } }));
  assert.ok(bad({ cando: { 'trial-greet': 'maybe' } }));
  const cleaned = cleanFrenchProgress({ ...good, checked: [firstTask, 'gone-task'], cando: { gone: 'yes', 'trial-greet': 'yes' }, feedback: { gone: { lost: true } }, mocks: [{ ...good.mocks[0], mockId: 'gone' }] });
  assert.deepEqual([cleaned.checked, cleaned.cando, cleaned.feedback, cleaned.mocks], [[firstTask], { 'trial-greet': 'yes' }, {}, []]);
  assert.deepEqual(cleanFrenchProgress(null), { checked: [], log: [], cando: {}, mocks: [], feedback: {} });
});

test('progress saves reject other origins, malformed and oversized bodies before touching the database', async () => {
  const put = (body: string, origin = 'http://localhost') => PUT(new Request('http://localhost/api/french/progress', {
    method: 'PUT', headers: { 'Content-Type': 'application/json', origin }, body,
  }));
  const empty = { checked: [], log: [], cando: {}, mocks: [], feedback: {} };
  assert.equal((await put(JSON.stringify({ revision: 0, progress: empty }), 'https://example.com')).status, 403);
  assert.equal((await put('{not json')).status, 400);
  assert.equal((await put(JSON.stringify({ revision: 0, progress: { ...empty, checked: ['Not An Id'] } }))).status, 400);
  assert.equal((await put(JSON.stringify({ revision: -1, progress: empty }))).status, 400);
  assert.equal((await put('x'.repeat(200_001))).status, 413);
});

test('the coach validates requests before calling OpenAI', async () => {
  const post = (body: unknown, origin = 'http://localhost') => POST(new Request('http://localhost/api/french/coach', {
    method: 'POST', headers: { 'Content-Type': 'application/json', origin }, body: JSON.stringify(body),
  }));
  const ok = { mode: 'ask', level: 'A1', explainIn: 'English', message: 'What does « bonjour » mean?', history: [] };
  assert.equal((await post(ok, 'https://example.com')).status, 403);
  assert.equal((await post({ ...ok, message: ' ' })).status, 400);
  assert.equal((await post({ ...ok, message: 'x'.repeat(2001) })).status, 400);
  assert.equal((await post({ ...ok, mode: 'roleplay' })).status, 400, 'a role-play needs a scenario');
  assert.equal((await post({ ...ok, level: 'C2' })).status, 400);
  assert.ok(coachRequestSchema.safeParse({ ...ok, mode: 'roleplay', scenario: 'standup' }).success);
});

test('coach instructions match the mode and level', () => {
  const base = { explainIn: 'Vietnamese' as const, message: 'Bonjour', history: [] };
  const roleplay = coachInstructions({ ...base, mode: 'roleplay', level: 'A1', scenario: 'cafe' });
  assert.match(roleplay, /A1/u);
  assert.match(roleplay, /café/u);
  assert.match(roleplay, /Feedback/u);
  assert.match(roleplay, /in Vietnamese/u);
  const correct = coachInstructions({ ...base, mode: 'correct', level: 'B1' });
  assert.match(correct, /DELF B1 estimate/u);
  assert.doesNotMatch(coachInstructions({ ...base, mode: 'correct', level: 'A2' }), /DELF B1 estimate/u);
  for (const scenario of scenarios) assert.ok(['A1', 'A2', 'B1'].includes(scenario.level) && scenario.brief.length > 60, scenario.id);
  for (const level of ['A1', 'A2', 'B1'] as const) for (const prompt of voicePrompts(level)) assert.match(prompt.text, new RegExp(level, 'u'), `${prompt.id} names the level`);
});
