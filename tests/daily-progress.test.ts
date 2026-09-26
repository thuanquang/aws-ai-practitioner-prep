import assert from 'node:assert/strict';
import test from 'node:test';
import { tracks } from '../src/lib/certification/tracks';
import { buildDailyCurriculum, dayDecisionKey } from '../src/lib/certification/daily';
import { completeDailySession, dailyPracticeQuestions, nextDailySession, recallQuestion, recordDecision, recordQuizAnswer, recordWarmupAnswer, saveDailyStep } from '../src/lib/certification/daily-progress';
import { recordRecallResult } from '../src/lib/certification/assessment';

test('old study data survives parsing and gains empty guided-day progress', () => {
  const state = tracks.saa.state;
  const old = state.emptyProgress();
  old.days = [1, 2];
  old.course['exam-blueprint'] = 0;
  const question = tracks.saa.questions[0];
  old.records[question.id] = { ...state.emptyRecord(), bookmarked: true, note: 'Remember the boundary' };
  delete (old as {daily?: unknown}).daily;
  const parsed = state.progressSchema.parse(old);
  assert.deepEqual(parsed.days, [1, 2]);
  assert.equal(parsed.course['exam-blueprint'], 0);
  assert.equal(parsed.records[question.id].note, 'Remember the boundary');
  assert.deepEqual(parsed.daily, {});
});

test('later warm-ups recall weak material and ongoing practice mixes weak, old, and new', () => {
  const track = tracks.saa;
  const days = buildDailyCurriculum(track).map(day => ({...day, contentReady: true}));
  const first = days[0];
  let progress = track.state.emptyProgress();
  progress = recordWarmupAnswer(progress, first.id, first.questions[1], []);
  for (const id of first.lessonIds) progress = recordDecision(progress, first.id, dayDecisionKey(first, id), true);
  for (const id of first.questions) progress = recordQuizAnswer(progress, first.id, id, true);
  progress.daily[first.id].bankPassed = [...first.bankQuestions!];
  progress = completeDailySession(progress, first);
  progress = recordRecallResult(progress, first.questions[1], false, {at: Date.now() - 2 * 86_400_000, conceptId:track.questionById[first.questions[1]].conceptId});
  assert.equal(recallQuestion(days, days[1], progress, track.questionById), first.questions[1]);
  const selected = dailyPracticeQuestions(days, progress, [...track.state.bankQuestions('all'), ...first.questions.map(id => track.questionById[id])], track.questionById, 'ongoing');
  assert.equal(selected.length, 10);
  assert.equal(new Set(selected).size, selected.length);
  assert.ok(selected.includes(first.questions[1]));
  assert.equal(selected.filter(id => first.questions.includes(id)).length, 1, 'one due concept should not crowd out other concepts');
  assert.ok(selected.some(id => !first.questions.includes(id)));
  assert.ok(track.state.progressSchema.safeParse({ ...progress, active: track.state.makePracticeRunForIds(progress, selected) }).success);
});

test('a day resumes, explains misses, and completes only after all checks pass', () => {
  const track = tracks.saa;
  const day = {...buildDailyCurriculum(track)[0], contentReady: true};
  let progress = track.state.emptyProgress();
  progress.days = [1]; // Legacy completion remains visible but does not invent new answers.
  progress = saveDailyStep(progress, day.id, 2);
  assert.equal(progress.daily[day.id].step, 2);
  assert.equal(nextDailySession(buildDailyCurriculum(track), progress).id, day.id);
  for (const id of day.questions.slice(0, 2)) progress = recordWarmupAnswer(progress, day.id, id, [0]);
  assert.equal(Object.keys(progress.daily[day.id].warmupAnswers).length, 2);
  for (const lessonId of day.lessonIds) progress = recordDecision(progress, day.id, dayDecisionKey(day, lessonId), true);
  progress = recordQuizAnswer(progress, day.id, day.questions[0], false);
  assert.equal(progress.daily[day.id].quizAttempts[day.questions[0]], 1);
  assert.equal(completeDailySession(progress, day).daily[day.id].completedAt, null);
  for (const id of day.questions) progress = recordQuizAnswer(progress, day.id, id, true);
  assert.equal(completeDailySession(progress, day).daily[day.id].completedAt, null);
  progress.daily[day.id].bankPassed = [...day.bankQuestions!];
  progress = completeDailySession(progress, day);
  assert.ok(progress.daily[day.id].completedAt);
  assert.equal(nextDailySession(buildDailyCurriculum(track), progress).id, buildDailyCurriculum(track)[1].id);
  assert.deepEqual(progress.days, [1]);
});

test('retrying remains possible after the saved attempt counter reaches its limit', () => {
  const track = tracks.saa;
  const question = track.questions[0];
  let progress = recordQuizAnswer(track.state.emptyProgress(), 'intro-1', question.id, false);
  progress.daily['intro-1'].quizAttempts[question.id] = 1000;
  progress = recordQuizAnswer(progress, 'intro-1', question.id, true);
  assert.ok(progress.daily['intro-1'].quizPassed.includes(question.id));
  assert.ok(track.state.progressSchema.safeParse(progress).success);
});
