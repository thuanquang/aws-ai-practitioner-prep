import assert from 'node:assert/strict';
import test from 'node:test';
import { tracks } from '../src/lib/certification/tracks';
import { buildDailyCurriculum, dayDecisionKey } from '../src/lib/certification/daily';
import { finishDailyBankBatch, nextDailyBankBatch } from '../src/lib/certification/daily-bank';
import { completeDailySession, saveDailyStep } from '../src/lib/certification/daily-progress';

for (const track of Object.values(tracks)) test(`${track.code}: every day includes all related bank entries and no unrelated entries`, () => {
  for (const day of buildDailyCurriculum(track).filter(day => day.kind === 'learn')) {
    const expected = track.questions.filter(q => q.conceptId
      ? day.lessonIds.includes(q.conceptId) : day.topicIds.includes(q.lesson)).map(q => q.id);
    assert.deepEqual(day.bankQuestions, expected);
    assert.ok(expected.length > 0);
    assert.equal(new Set(expected).size, expected.length);
  }
});

test('large daily banks survive batches, skipped questions, misses and reload without an early completion', () => {
  const track = tracks.aif;
  const day = buildDailyCurriculum(track).find(day => (day.bankQuestions?.length ?? 0) > 100)!;
  assert.ok(day, 'exercise the pool beyond the run limit');
  let progress = saveDailyStep(track.state.emptyProgress(), day.id, day.lessonIds.length + 4);
  progress.daily[day.id].decisions = Object.fromEntries(day.lessonIds.map(id => [dayDecisionKey(day, id), true]));
  progress.daily[day.id].quizPassed = [...day.questions];
  assert.equal(completeDailySession(progress, day).daily[day.id].completedAt, null);
  const first = nextDailyBankBatch(day, progress);
  assert.equal(first.length, 20);
  let run = track.state.makePracticeRunForIds(progress, first);
  run.answers[first[0]] = [...track.questionById[first[0]].correct];
  run.answers[first[1]] = [-1]; // Unanswered entries do not get credit.
  progress = finishDailyBankBatch(progress, day, run, track.questionById);
  assert.deepEqual(progress.daily[day.id].bankPassed, [first[0]]);
  assert.ok(!nextDailyBankBatch(day, progress).includes(first[0]));
  assert.equal(progress.daily[day.id].completedAt, null);
  let batches = 0;
  while (nextDailyBankBatch(day, progress).length) {
    const ids = nextDailyBankBatch(day, progress);
    run = track.state.makePracticeRunForIds(progress, ids);
    run.answers = Object.fromEntries(ids.map(id => [id, track.questionById[id].correct]));
    progress = track.state.progressSchema.parse(finishDailyBankBatch(progress, day, run, track.questionById));
    assert.ok(++batches < 200);
  }
  assert.equal(progress.daily[day.id].bankPassed?.length, day.bankQuestions!.length);
  assert.ok(progress.daily[day.id].completedAt);
  assert.equal(progress.daily[day.id].step, day.lessonIds.length + 4);
  const oldCompletion = progress.daily[day.id].completedAt;
  assert.equal(completeDailySession(progress, day).daily[day.id].completedAt, oldCompletion);
});

test('missed questions return after unattempted questions; other day progress is not credited', () => {
  const track = tracks.saa;
  const day = buildDailyCurriculum(track)[1];
  let progress = saveDailyStep(track.state.emptyProgress(), day.id, 0);
  const ids = nextDailyBankBatch(day, progress);
  const run = track.state.makePracticeRunForIds(progress, ids);
  run.answers[ids[0]] = [track.questionById[ids[0]].options.length - 1, -1];
  progress = finishDailyBankBatch(progress, day, run, track.questionById);
  assert.ok(progress.daily[day.id].bankAttempted?.includes(ids[0]));
  assert.ok(!progress.daily[day.id].bankPassed?.includes(ids[0]));
  assert.equal(nextDailyBankBatch(day, progress)[0], ids[1]);
  assert.equal(progress.daily['s3-recovery'], undefined);
});
