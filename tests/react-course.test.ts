import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createContext, runInContext } from 'node:vm';
import { format } from 'node:util';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import CourseText from '../src/components/CourseText';
import RichText from '../src/components/RichText';
import {
  CATCH_UP_DAYS, CATCH_UP_MINUTES, TOTAL_STUDY_DAYS, phaseById, phases, planBreaks, planTasks, planUnits, plannedMinutesThrough, plannedMinutesTotal,
  shortLabel, unitById, unitLedger, unitMinutes, unitOfTask,
} from '../src/lib/react/plan';
import { lessonDays, lessonsFor } from '../src/lib/react/plan-catch-up';
import { videoUrl, watched } from '../src/lib/react/plan-helpers';
import { courseVideos, type CourseId } from '../src/lib/react/videos';
import { notUsed, resourceById, resources } from '../src/lib/react/resources';
import { conceptIds, concepts, knownConcepts, type ConceptId } from '../src/lib/react/syllabus';
import { exerciseById, exercises, wrongVersion } from '../src/lib/react/exercises';
import { predictionById, predictions } from '../src/lib/react/predictions';
import { reviewRounds, roundById } from '../src/lib/react/rounds';
import { checkpointById, checkpointItems, checkpoints } from '../src/lib/react/checkpoints';
import { promptById, prompts } from '../src/lib/react/prompts';
import { starterFiles, starterSteps, starterVersions } from '../src/lib/react/starter';
import { reactLessons } from '../src/lib/react/lessons';
import {
  PLAN_VERSION, addDays, carryOver, catchUpsDone, checkpointOutcome, cleanReactProgress, currentStudyDay, emptyReactProgress, exerciseState, exerciseStates,
  isUnitDone, missedBugs, nextUnit, pace, reactProgressSchema, studyDaysDone, unitDaysDone, type Attempt, type ReviewResult,
} from '../src/lib/react/progress';
import { PUT } from '../src/app/api/react/progress/route';
import { frenchWorkspaceId, interviewWorkspaceId, reactWorkspaceId, workspaceId } from '../src/lib/workspace';
import { roundProofs } from './fixtures/react-round-proofs';
import type { Part, PlanUnit, ReactTask } from '../src/lib/react/types';

const ids = (values: string[]) => assert.equal(new Set(values).size, values.length, `duplicates: ${values.filter((v, i) => values.indexOf(v) !== i).join(', ')}`);
const https = (url: string, where: string) => assert.match(url, /^https:\/\/[^\s]+$/u, `${where}: ${url}`);
const studyUnits = planUnits.filter(unit => unit.kind !== 'catchup');
const dayOf = (task: ReactTask) => unitOfTask.get(task.id)!.startDay;

/** Runs plain JavaScript the way `node file.js` does, and gives back the printed lines. */
async function printed(code: string, atLeast: number): Promise<string[]> {
  const lines: string[] = [];
  const log = (...values: unknown[]) => { lines.push(...format(...values).split('\n')); };
  runInContext(code, createContext({ console: { log, error: log }, setTimeout, clearTimeout }));
  // Timers and promises in the code need a moment. Then wait a little longer, to catch a line too many.
  for (let waited = 0; lines.length < atLeast && waited < 3000; waited += 20) await new Promise(done => setTimeout(done, 20));
  await new Promise(done => setTimeout(done, 120));
  return lines;
}

/* ---------- The plan ---------- */

test('ids are unique and the React row is its own workspace', () => {
  ids(planUnits.map(unit => unit.id));
  ids(planTasks.map(task => task.id));
  ids(resources.map(resource => resource.id));
  ids(checkpoints.flatMap(checkpoint => [checkpoint.id, ...checkpointItems(checkpoint).map(item => item.id)]));
  // These share the page as anchors.
  ids([...exercises.map(item => `exercise-${item.id}`), ...reviewRounds.map(item => item.id), ...checkpoints.map(item => item.id), ...prompts.map(item => `prompt-${item.id}`)]);
  ids(predictions.map(item => item.id));
  for (const task of planTasks) assert.match(task.id, /^[a-z0-9-]{1,64}$/u, task.id);
  assert.ok(![workspaceId('aif'), workspaceId('saa'), interviewWorkspaceId, frenchWorkspaceId].includes(reactWorkspaceId));
});

test('study days run from 1 to 168 without gaps: 56 single days, then 16 weeks', () => {
  let day = 1;
  for (const unit of studyUnits) {
    assert.equal(unit.startDay, day, `${unit.id} starts on day ${day}`);
    assert.equal(unit.length, unit.kind === 'day' ? 1 : 7, unit.id);
    assert.equal(unit.id, unit.kind === 'day' ? `d${String(day).padStart(2, '0')}` : `w${String(Math.ceil(day / 7)).padStart(2, '0')}`);
    day += unit.length;
  }
  assert.equal(day - 1, TOTAL_STUDY_DAYS);
  assert.equal(studyUnits.filter(unit => unit.kind === 'day').length, 56);
  assert.equal(studyUnits.filter(unit => unit.kind === 'week').length, 16);
  assert.deepEqual(studyUnits.filter(unit => unit.phase === 'trial').map(unit => unit.startDay), Array.from({ length: 14 }, (_, i) => i + 1));
});

test('a light catch-up day follows every seven study days, except the last', () => {
  const catchUps = planUnits.filter(unit => unit.kind === 'catchup');
  assert.equal(catchUps.length, CATCH_UP_DAYS);
  catchUps.forEach((unit, index) => {
    assert.equal(unit.startDay, (index + 1) * 7);
    assert.equal(unitMinutes(unit), CATCH_UP_MINUTES, unit.id);
    const before = planUnits[planUnits.indexOf(unit) - 1];
    assert.equal(before.startDay + before.length - 1, unit.startDay, `${unit.id} follows the right day`);
    // Old skills come back: exercises, missed bugs, and lesson checks or a recording.
    assert.deepEqual(unit.tasks.map(task => task.kind), ['hand', 'review', (index + 1) % 4 ? 'lesson' : 'explain'], unit.id);
    assert.equal(unitDaysDone(unit, new Set(unit.tasks.map(task => task.id))), 0);
  });
});

test('every day fits its budget: 60 minutes in the trial, then 90, with 20 by hand', () => {
  const minutes = (unit: PlanUnit, part: Part) => unit.tasks.filter(task => task.part === part).reduce((sum, task) => sum + task.minutes, 0) / unit.length;
  for (const unit of studyUnits) {
    assert.equal(unitMinutes(unit) / unit.length, phaseById[unit.phase].dailyMinutes, `${unit.id} total`);
    // The two checkpoint days teach nothing new: all of their time goes into showing what stuck.
    if (unit.kind === 'day' && unit.tasks.some(task => task.checkpointId)) { assert.equal(minutes(unit, 'learn'), 0, unit.id); continue; }
    assert.equal(minutes(unit, 'hand'), 20, `${unit.id} by hand`);
    assert.ok(minutes(unit, 'learn') > 0 && minutes(unit, 'agent') > 0, `${unit.id} has all three parts`);
  }
  assert.equal(plannedMinutesThrough(TOTAL_STUDY_DAYS + CATCH_UP_DAYS), plannedMinutesTotal);
  assert.equal(plannedMinutesThrough(8), 7 * 60 + CATCH_UP_MINUTES);
  for (const phase of phases) assert.ok(planUnits.some(unit => unit.phase === phase.id), phase.id);
});

test('every day leaves something behind', () => {
  for (const unit of planUnits) assert.ok(unit.tasks.some(task => task.leaves), `${unit.id} produces nothing`);
  // From day 15 the learner plans, predicts, reviews, tests or explains every day, and does not only let the agent build.
  for (const unit of studyUnits.filter(unit => unit.startDay >= 15)) assert.ok(unit.tasks.some(task => task.part === 'agent' && task.leaves && task.leaves !== 'code'), `${unit.id} has only code from the agent`);
});

test('every task says what to do, what to skip and when it is done, and points somewhere real', () => {
  for (const task of planTasks) {
    for (const key of ['title', 'scope', 'skip', 'doneWhen'] as const) assert.ok(task[key].trim().length > 3, `${task.id} ${key}`);
    assert.ok(Number.isInteger(task.minutes) && task.minutes > 0, `${task.id} minutes`);
    if (task.resource) assert.ok(resourceById.has(task.resource), `${task.id}: ${task.resource}`);
    if (task.url) https(task.url, task.id);
    if (['watch', 'read'].includes(task.kind)) assert.ok(task.url ?? task.resource, `${task.id} has no link`);
    if (task.lessonId) assert.ok(reactLessons[task.lessonId], task.id);
    if (task.predictionId) assert.ok(predictionById.has(task.predictionId), task.id);
    if (task.roundId) assert.ok(roundById.has(task.roundId), task.id);
    if (task.checkpointId) assert.ok(checkpointById.has(task.checkpointId), task.id);
    for (const id of task.exerciseIds ?? []) assert.ok(exerciseById.has(id), `${task.id}: ${id}`);
    for (const id of task.promptIds ?? []) assert.ok(promptById.has(id), `${task.id}: ${id}`);
  }
  for (const resource of resources) { https(resource.url, resource.id); assert.ok(resource.detail && resource.cost, resource.id); }
  // A resource on the page that no task uses would be a promise nobody keeps.
  const used = new Set(planTasks.flatMap(task => task.resource ?? []));
  assert.deepEqual(resources.filter(resource => !used.has(resource.id)).map(resource => resource.id), []);
  assert.ok(notUsed.length >= 3);
});

test('nothing is used before it is taught, and everything is taught', () => {
  const taught = new Set<ConceptId>(knownConcepts);
  for (const task of planTasks) {
    for (const id of task.uses ?? []) assert.ok(taught.has(id), `${task.id} uses "${id}" before it is taught`);
    for (const id of task.teaches ?? []) taught.add(id);
  }
  assert.deepEqual(conceptIds.filter(id => !taught.has(id)), []);
  // The page shows the same facts.
  for (const unit of planUnits) for (const { id, unit: from } of unitLedger(unit).buildsOn) assert.ok(planUnits.indexOf(from) < planUnits.indexOf(unit), `${unit.id}: ${id}`);
});

test('checkpoints come on their day and ask only for what was taught by then', () => {
  for (const checkpoint of checkpoints) {
    const tasks = planTasks.filter(task => task.checkpointId === checkpoint.id);
    assert.equal(tasks.length, 1, checkpoint.id);
    const unit = unitOfTask.get(tasks[0].id)!;
    assert.equal(unit.startDay + unit.length - 1, checkpoint.day, `${checkpoint.id} is on day ${checkpoint.day}`);
    const taught = new Set<ConceptId>([...knownConcepts, ...planUnits.filter(unit => unit.startDay <= checkpoint.day).flatMap(unit => unit.tasks.flatMap(task => task.teaches ?? []))]);
    for (const item of checkpointItems(checkpoint)) for (const id of item.requires) assert.ok(taught.has(id), `${item.id} needs "${id}"`);
    // Every number of passed items leads to a decision.
    assert.equal(checkpoint.decisions.at(-1)!.atLeast, 0, checkpoint.id);
    assert.equal(checkpoint.decisions[0].atLeast, checkpoint.items.length, checkpoint.id);
    assert.deepEqual(checkpoint.decisions.map(entry => entry.atLeast), checkpoint.decisions.map(entry => entry.atLeast).sort((a, b) => b - a));
  }
});

test('LinkedIn videos: no video twice, and a course watched in full is scheduled in full', () => {
  for (const course of Object.keys(courseVideos) as CourseId[]) {
    const seen = [...watched.values()].filter(item => item.course === course).flatMap(item => item.titles);
    ids(seen);
    if (resourceById.get(course)!.detail.includes('All of it')) assert.deepEqual([...seen].sort(), courseVideos[course].map(video => video[0]).sort(), course);
  }
  // Every watch task that was built from the table is still in the plan.
  for (const id of watched.keys()) assert.ok(planTasks.some(task => task.id === id), id);
});

/* ---------- What the learner works with ---------- */

test('every in-app lesson is scheduled once, fills its minutes and follows the lesson contract', () => {
  const tasks = planTasks.filter(task => task.lessonId);
  assert.deepEqual(tasks.map(task => task.lessonId!).sort(), Object.keys(reactLessons).sort());
  assert.deepEqual(tasks.map(task => [dayOf(task), task.title]), lessonDays);
  for (const task of tasks) {
    const lesson = reactLessons[task.lessonId!];
    assert.equal(lesson.minutes, task.minutes, task.id);
    assert.ok(lesson.sections.length >= 2 && lesson.sections.length <= 4, `${task.id} sections`);
    assert.ok(lesson.example.steps.length >= 3 && lesson.example.result, `${task.id} example`);
    assert.ok(lesson.agentMistake && lesson.verify, `${task.id} says what agents get wrong and how to check`);
    assert.ok(lesson.recap.length >= 2 && lesson.recap.length <= 4, `${task.id} recap`);
    assert.deepEqual(lesson.checks.map(check => check.kind), ['quick', 'scenario', 'transfer'], `${task.id} checks`);
    assert.ok(lesson.sources.length >= 1 && lesson.sources.length <= 3, `${task.id} sources`);
    for (const source of lesson.sources) https(source.url, task.id);
  }
  for (let n = 1; n <= CATCH_UP_DAYS; n++) for (const title of lessonsFor(n)) assert.ok(lessonDays.find(([, name]) => name === title)![0] <= n * 7, `catch-up day ${n} repeats "${title}" too early`);
});

test('the printed results in the JavaScript lessons are right', async () => {
  const code = (id: string) => /```js\n([\s\S]*?)```/u.exec(reactLessons[id].example.steps[0])![1];
  const expected: Record<string, string[]> = {
    'rx-read-code': ['An Nguyen (9)', '12'],
    'rx-copy-or-change': ['65', '80', 'true', 'false'],
    'rx-run-order': ['start', 'saving comment', 'next', 'saving score', 'saved comment', 'saved score', 'done'],
  };
  for (const [id, lines] of Object.entries(expected)) {
    assert.deepEqual(await printed(code(id), lines.length), lines, id);
    let from = 0;
    for (const line of lines) { from = reactLessons[id].example.result.indexOf(`\`${line}\``, from); assert.ok(from >= 0, `${id} result names ${line} in order`); }
  }
});

test('twelve exercises start in order on their day, and each names its mistakes', async () => {
  assert.deepEqual(exercises.map(exercise => exercise.n), Array.from({ length: 12 }, (_, i) => i + 1));
  for (const exercise of exercises) {
    const starts = planTasks.filter(task => task.exerciseIds?.includes(exercise.id));
    assert.deepEqual(starts.map(dayOf), [exercise.startDay], `${exercise.id} starts once`);
    assert.ok(exercise.targetMinutes <= 20, `${exercise.id} fits the 20 minutes`);
    assert.ok(exercise.wrong.length >= 2, exercise.id);
    // Before the React project exists on day 29, an exercise needs a check without test files.
    if (exercise.startDay < 29) assert.ok(exercise.check, exercise.id);
    else assert.ok(exercise.test || exercise.given, exercise.id);
    const base = exercise.test ? exercise.solution : exercise.given!.code;
    exercise.wrong.forEach((item, index) => {
      assert.equal(base.split(item.from).length, 2, `${exercise.id} mistake ${index + 1} replaces one place`);
      assert.notEqual(wrongVersion(exercise, index), base);
    });
  }
  // The checks for week 2 to 4 run with plain Node: all true for the solution, and not for a mistake.
  for (const exercise of exercises.filter(exercise => exercise.language === 'js')) {
    const check = /```js\n([\s\S]*?)```/u.exec(exercise.check!)![1];
    const count = check.match(/console\.log\(/gu)!.length;
    assert.deepEqual(await printed(`${exercise.solution}\n${check}`, count), Array(count).fill('true'), exercise.id);
  }
});

test('every JavaScript prediction prints what the answer says', async () => {
  const used = planTasks.flatMap(task => task.predictionId ?? []);
  assert.deepEqual([...used].sort(), predictions.map(item => item.id).sort());
  for (const item of predictions) assert.equal(item.why.length, item.output.length, `${item.id} explains every line`);
  await Promise.all(predictions.filter(item => item.language === 'js').map(async item => assert.deepEqual(await printed(item.code, item.output.length), item.output, item.id)));
});

test('review rounds are scheduled on their day, with a line and a proof for every bug', () => {
  for (const round of reviewRounds) {
    const tasks = planTasks.filter(task => task.roundId === round.id);
    assert.deepEqual(tasks.map(dayOf), [round.day], round.id);
    const lines = round.code.split('\n');
    assert.ok(!/[«»]/u.test(round.code + round.fixed), `${round.id} has a marker left`);
    ids(round.bugs.map(bug => bug.id));
    for (const bug of round.bugs) {
      assert.ok(bug.lines.length && bug.lines.every(line => lines[line - 1]?.trim()), `${round.id} ${bug.id} lines`);
      assert.ok(bug.what && bug.effect && bug.fix, `${round.id} ${bug.id}`);
    }
    assert.ok(round.fine.length >= 2, `${round.id} settles false alarms`);
    // scripts/verify-react-course.ts runs these against the planted and the repaired code.
    const proofs = [...roundProofs[round.id].matchAll(/^test\("([a-z-]+)"/gmu)].map(match => match[1]);
    assert.deepEqual(proofs.sort(), round.bugs.map(bug => bug.id).sort(), `${round.id} proofs`);
  }
});

test('text the page shows as it is has no Markdown in it', () => {
  const plain = [
    ...planUnits.map(unit => unit.focus), ...phases.flatMap(phase => [phase.title, phase.summary]), ...exercises.map(item => item.title), ...reviewRounds.map(item => item.title),
    ...reviewRounds.flatMap(round => round.bugs.map(bug => bug.kind)), ...prompts.map(item => item.title), ...resources.flatMap(item => [item.title, item.detail, item.cost]),
    ...checkpoints.flatMap(item => [item.title, item.summary, ...checkpointItems(item).map(part => part.title), ...item.decisions.map(entry => entry.text), item.load?.ifNot ?? '']),
    ...notUsed.flatMap(item => [item.title, item.reason]), ...planTasks.filter(task => ['checkpoint', 'setup'].includes(task.kind)).map(task => task.title), starterVersions,
  ];
  assert.deepEqual(plain.filter(text => /[`*]|\]\(/u.test(text)), []);
});

test('the small text renderer shows every course text exactly as the full one does', () => {
  const inline = [...planTasks.map(task => task.title), ...Object.values(concepts), ...starterSteps, ...exercises.flatMap(item => item.csharp ?? []), ...reviewRounds.flatMap(round => round.fine)];
  const block = [
    ...planTasks.flatMap(task => [task.detail ?? '', task.scope, task.skip, task.doneWhen]), ...exercises.flatMap(item => [item.spec, item.check ?? '', ...item.wrong.map(entry => entry.why)]),
    ...predictions.flatMap(item => [item.ask, ...item.why]), ...reviewRounds.flatMap(round => [round.request, ...round.bugs.flatMap(bug => [bug.what, bug.effect, bug.fix])]),
    ...checkpoints.flatMap(item => checkpointItems(item).flatMap(part => [part.how, part.pass])), ...prompts.map(item => item.when), ...starterFiles.map(file => file.note),
  ];
  const html = (component: typeof RichText, children: string, isInline: boolean) => renderToStaticMarkup(createElement(component, { children, inline: isInline }));
  for (const [texts, isInline] of [[inline, true], [block, false]] as const)
    for (const text of new Set(texts)) assert.equal(html(CourseText as typeof RichText, text, isInline), html(RichText, text, isInline), text);
});

test('course text has no long dashes, and prompts and setup are complete', () => {
  const text = { planUnits, phases, resources, notUsed, exercises, predictions, reviewRounds, checkpoints, prompts, reactLessons, starterFiles, starterSteps, starterVersions };
  for (const [name, value] of Object.entries(text)) assert.deepEqual(JSON.stringify(value).match(/.{0,40}[–—].{0,20}/gu) ?? [], [], name);
  for (const prompt of prompts) assert.ok(prompt.text.length > 100 && planTasks.some(task => task.promptIds?.includes(prompt.id)), prompt.id);
  assert.deepEqual(starterFiles.map(file => file.path), ['vite.config.ts', 'src/setup-tests.ts', '.oxlintrc.json']);
  JSON.parse(starterFiles[2].code);
});

test('a video named like its course links to the course, because its own address goes nowhere', () => {
  assert.equal(videoUrl('li-rendering', courseVideos['li-rendering'][0]), resourceById.get('li-rendering')!.url);
  assert.equal(videoUrl('li-rendering', courseVideos['li-rendering'][3]), `${resourceById.get('li-rendering')!.url}/basics-of-rendering-static-data`);
});

/* ---------- Saved progress ---------- */

test('study days: a day counts when complete, a week earns its share', () => {
  const [day] = studyUnits;
  const week = studyUnits.find(unit => unit.kind === 'week')!;
  const some = (unit: PlanUnit, count: number) => new Set(unit.tasks.slice(0, count).map(task => task.id));
  assert.equal(unitDaysDone(day, some(day, day.tasks.length - 1)), 0);
  assert.equal(unitDaysDone(day, some(day, day.tasks.length)), 1);
  assert.equal(unitDaysDone(week, some(week, week.tasks.length)), 7);
  assert.equal(unitDaysDone(week, some(week, 1)), Math.floor(7 / week.tasks.length));
  assert.equal(currentStudyDay(new Set()), 1);
  assert.equal(currentStudyDay(some(day, day.tasks.length)), 2);
  const all = new Set(planTasks.map(task => task.id));
  assert.deepEqual([studyDaysDone(all), currentStudyDay(all), catchUpsDone(all), nextUnit(all)], [TOTAL_STUDY_DAYS, TOTAL_STUDY_DAYS, CATCH_UP_DAYS, undefined]);
});

test('pace follows the plan, rests on catch-up days, and leaves out Tết', () => {
  assert.deepEqual([planBreaks[0].from, planBreaks[0].to], ['2027-02-04', '2027-02-10']);
  // The dates promised in the design: starting on 28 December or 5 January.
  assert.equal(pace('2026-12-28', '2026-12-28', 0).plannedFinish, '2027-07-13');
  assert.equal(pace('2027-01-05', '2027-01-05', 0).plannedFinish, '2027-07-21');
  const without = pace('2026-12-28', '2026-12-28', 0, 0, []);
  assert.equal(without.plannedFinish, addDays('2026-12-28', TOTAL_STUDY_DAYS + CATCH_UP_DAYS - 1));
  assert.equal(pace('2026-12-28', '2026-12-28', 0).plannedFinish, addDays(without.plannedFinish, 7));
  const catchUp = pace('2026-12-28', '2027-01-04', 7);
  assert.deepEqual([catchUp.planDay, catchUp.today, catchUp.behind, catchUp.ahead], [8, 'catchup', 0, 0]);
  const late = pace('2026-12-28', '2027-01-07', 7, 1);
  assert.deepEqual([late.planDay, late.behind], [11, 2]);
  assert.equal(late.projectedFinish, addDays(late.plannedFinish, 2));
  const tet = pace('2026-12-28', '2027-02-06', 34, 4);
  assert.deepEqual([tet.today, tet.breakName, tet.behind], ['break', 'Tết', 0]);
  // A start date next week is not late.
  const before = pace('2026-12-28', '2026-12-22', 0);
  assert.deepEqual([before.today, before.behind, before.planDay, before.projectedFinish], ['before', 0, 0, before.plannedFinish]);
  assert.equal(plannedMinutesThrough(before.planDay), 0);
  // Someone exactly on plan is never behind and always projects the planned finish.
  for (let done = 0, rests = 0, date = '2026-12-28'; done < TOTAL_STUDY_DAYS; date = addDays(date, 1)) {
    const now = pace('2026-12-28', date, done, rests);
    assert.deepEqual([now.behind, now.projectedFinish], [0, now.plannedFinish], date);
    if (now.today === 'study') done++; else if (now.today === 'catchup') rests++;
  }
});

test('exercises return after 3, 7 and 21 study days alone, and the next day after help', () => {
  const [exercise] = exercises;
  const at = (day: number, date: string, clean = true, minutes = 5): Attempt => ({ id: `a${day}${date.replace(/-/gu, '')}`, exerciseId: exercise.id, day, date, clean, minutes });
  const state = (attempts: Attempt[], day: number) => { const { open, due, dueDay, good, easy } = exerciseState(exercise, attempts, day); return { open, due, dueDay, good, easy }; };
  assert.deepEqual(state([], 9), { open: false, due: false, dueDay: 10, good: 0, easy: false });
  assert.deepEqual(state([], 10), { open: true, due: true, dueDay: 10, good: 0, easy: false });
  const first = [at(10, '2027-01-07')];
  assert.deepEqual(state(first, 12), { open: true, due: false, dueDay: 13, good: 1, easy: false });
  assert.equal(state(first, 13).due, true);
  const second = [...first, at(13, '2027-01-10')];
  assert.deepEqual([state(second, 13).dueDay, state(second, 13).good], [20, 2]);
  const third = [...second, at(20, '2027-01-18')];
  assert.deepEqual([state(third, 20).dueDay, state(third, 20).easy], [41, true]);
  // Twice on one day counts once. Slower than the target returns, but is not a good try.
  assert.equal(state([...first, at(10, '2027-01-07')], 10).good, 1);
  assert.deepEqual([state([at(10, '2027-01-07', true, 30)], 10).good, state([at(10, '2027-01-07', true, 30)], 10).dueDay], [0, 13]);
  // Help sends it back to the start, and copying it from memory an hour later does not count yet.
  const helped = [...third, at(41, '2027-02-20', false)];
  assert.deepEqual(state(helped, 41), { open: true, due: false, dueDay: 42, good: 0, easy: false });
  assert.deepEqual([state([...helped, at(41, '2027-02-20')], 41).good, state([...helped, at(41, '2027-02-20')], 41).dueDay], [0, 42]);
  assert.equal(state([...helped, at(42, '2027-02-21')], 42).good, 1);
  // The longest wait comes first.
  const { due, all } = exerciseStates([at(10, '2027-01-07')], 13);
  assert.deepEqual([all.length, due.map(item => item.exercise.n)], [12, [2, 3, 1]]);
});

test('a missed bug stays on the list until a later try finds it', () => {
  const [round] = reviewRounds;
  const all = round.bugs.map(bug => bug.id);
  const result = (id: string, date: string, found: string[]): ReviewResult => ({ id, roundId: round.id, date, found, falseAlarms: 1 });
  const one = result('r0001', '2027-01-03', all.slice(1));
  assert.deepEqual(missedBugs([one]).map(item => item.bug.id), [all[0]]);
  assert.deepEqual(missedBugs([one, result('r0002', '2027-01-04', all)]), []);
  assert.deepEqual(missedBugs([]), []);
});

test('a checkpoint decides only when every part has a result, and time does not count as skill', () => {
  const [checkpoint] = checkpoints;
  const results = (passed: number, load?: boolean) => [
    ...checkpoint.items.map((item, index) => ({ id: `c000${index}`, itemId: item.id, date: '2027-01-11', passed: index < passed })),
    ...(load === undefined ? [] : [{ id: 'cload', itemId: checkpoint.load!.item.id, date: '2027-01-11', passed: load }]),
  ];
  assert.equal(checkpointOutcome(checkpoint, results(4)).decision, undefined);
  assert.equal(checkpointOutcome(checkpoint, results(4, true)).decision, checkpoint.decisions[0].text);
  assert.equal(checkpointOutcome(checkpoint, results(4, true)).pace, undefined);
  const tired = checkpointOutcome(checkpoint, results(3, false));
  assert.deepEqual([tired.passed, tired.decision, tired.pace], [3, checkpoint.decisions[1].text, checkpoint.load!.ifNot]);
  assert.equal(checkpointOutcome(checkpoint, results(0, true)).decision, checkpoint.decisions.at(-1)!.text);
  // A second try replaces the first.
  const again = [...results(3, true), { id: 'cagain', itemId: checkpoint.items[3].id, date: '2027-01-18', passed: true }];
  assert.equal(checkpointOutcome(checkpoint, again).passed, 4);
});

test('a later plan version never reopens a finished day, wherever the learner is', () => {
  assert.ok(planTasks.every(task => (task.since ?? 1) <= PLAN_VERSION));
  // A pretend version 2: every third unit gains a task, and one unit is completely new.
  const added = (id: string): ReactTask => ({ ...planTasks[0], id, since: 2 });
  const next = planUnits.flatMap((unit, index) => [
    index % 3 ? unit : { ...unit, tasks: [...unit.tasks, added(`${unit.id}-new`)] },
    ...(index === 40 ? [{ ...unit, id: 'n01', tasks: [added('n01-new')] }] : []),
  ]);
  for (let done = 0; done <= planUnits.length; done++) for (const extra of [0, 1]) {
    const checked = [...planUnits.slice(0, done).flatMap(unit => unit.tasks.map(task => task.id)), ...(planUnits[done]?.tasks.slice(0, extra).map(task => task.id) ?? [])];
    const set = new Set(carryOver(checked, 1, next));
    for (const id of checked) assert.ok(set.has(id), `${id} was lost`);
    for (const unit of planUnits.slice(0, done)) assert.ok(isUnitDone(next.find(item => item.id === unit.id)!, set), `${unit.id} reopened with ${done} units done`);
    const current = planUnits[done];
    if (extra && current.tasks.length > 1) {
      assert.equal(next.find(unit => !isUnitDone(unit, set))?.id, current.id, `${done} units done`);
      assert.ok(!set.has(`${current.id}-new`), `${current.id} gains its new task unticked`);
    }
    if (done === planUnits.length) break;
  }
  assert.deepEqual(carryOver([], 1, next), []);
});

test('saved progress is validated, and stale ids are dropped instead of breaking the load', () => {
  const [round] = reviewRounds;
  const good = {
    plan: PLAN_VERSION, startDate: '2026-12-28', checked: [planTasks[0].id], log: [{ id: 'abc123', date: '2026-12-28', minutes: 60, note: 'Day 1' }],
    exercises: [{ id: 'e00001', exerciseId: exercises[0].id, date: '2027-01-07', day: 10, minutes: 9, clean: true }],
    reviews: [{ id: 'r00001', roundId: round.id, date: '2027-01-03', found: [round.bugs[0].id], falseAlarms: 2 }],
    checkpoints: [{ id: 'c00001', itemId: checkpoints[0].items[0].id, date: '2027-01-11', passed: true, note: '12 minutes' }],
    feedback: { d01: { longer: true, note: 'Took 80 min' }, 'rx-read-code': { lost: true } },
  };
  assert.ok(reactProgressSchema.safeParse(good).success);
  assert.deepEqual(cleanReactProgress(good), good);
  const bad = (patch: object) => !reactProgressSchema.safeParse({ ...good, ...patch }).success;
  assert.ok(bad({ checked: ['Not An Id'] }));
  assert.ok(bad({ startDate: '2026-02-30' }));
  assert.ok(bad({ log: [{ ...good.log[0], minutes: 0 }] }));
  assert.ok(bad({ exercises: [{ ...good.exercises[0], day: 0 }] }));
  assert.ok(bad({ exercises: [{ ...good.exercises[0], day: TOTAL_STUDY_DAYS + 1 }] }));
  assert.ok(bad({ exercises: [{ ...good.exercises[0], minutes: 2.5 }] }));
  assert.ok(bad({ reviews: [{ ...good.reviews[0], falseAlarms: -1 }] }));
  assert.ok(bad({ checkpoints: [{ ...good.checkpoints[0], passed: 'yes' }] }));
  assert.ok(bad({ feedback: { d01: { lost: true, note: 'x'.repeat(281) } } }));
  const cleaned = cleanReactProgress({
    ...good, checked: [planTasks[0].id, 'gone-task', 7], feedback: { gone: { lost: true } }, exercises: [{ ...good.exercises[0], exerciseId: 'gone' }],
    reviews: [{ ...good.reviews[0], found: [round.bugs[0].id, 'gone'] }, { ...good.reviews[0], roundId: 'gone' }], checkpoints: [{ ...good.checkpoints[0], itemId: 'gone' }],
  });
  assert.deepEqual([cleaned.checked, cleaned.feedback, cleaned.exercises, cleaned.reviews, cleaned.checkpoints], [[planTasks[0].id], {}, [], good.reviews, []]);
  for (const broken of [null, 'text', [], { checked: 'x', log: {}, exercises: 3 }]) assert.deepEqual(cleanReactProgress(broken), emptyReactProgress());
  assert.ok(unitById.has('d01') && shortLabel(unitById.get('w09')!) === 'Week 9');
});

test('progress saves reject other origins, malformed and oversized bodies before touching the database', async () => {
  const put = (body: string, origin = 'http://localhost') => PUT(new Request('http://localhost/api/react/progress', {
    method: 'PUT', headers: { 'Content-Type': 'application/json', origin }, body,
  }));
  const empty = emptyReactProgress();
  assert.equal((await put(JSON.stringify({ revision: 0, progress: empty }), 'https://example.com')).status, 403);
  assert.equal((await put('{not json')).status, 400);
  assert.equal((await put(JSON.stringify({ revision: 0, progress: { ...empty, checked: ['Not An Id'] } }))).status, 400);
  assert.equal((await put(JSON.stringify({ revision: -1, progress: empty }))).status, 400);
  assert.equal((await put('x'.repeat(200_001))).status, 413);
});
