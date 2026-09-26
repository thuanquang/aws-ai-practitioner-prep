import assert from 'node:assert/strict';
import test from 'node:test';
import { tracks, legacyTracks } from '../src/lib/certification/tracks';
import { buildDailyCurriculum, dayDecisionKey } from '../src/lib/certification/daily';
import { finishDailyBankBatch, nextDailyBankBatch } from '../src/lib/certification/daily-bank';
import { completeDailySession, saveDailyStep } from '../src/lib/certification/daily-progress';

for (const track of Object.values(tracks)) test(`${track.code}: every day includes all related bank entries and no unrelated entries`, () => {
  const assigned: string[] = [];
  for (const day of buildDailyCurriculum(track).filter(day => day.kind === 'learn')) {
    for (const id of day.bankQuestions ?? []) {
      assert.notEqual(track.questionById[id].source, 'guided-lesson', 'guided checks are not bank coverage');
      assert.equal(track.placementByQuestionId![id].primaryDayId, day.id);
      assigned.push(id);
    }
  }
  assert.equal(new Set(assigned).size, assigned.length, 'an entire bank must not silently repeat across primary days');
  assert.deepEqual([...assigned].sort(), track.state.bankQuestions('all').filter(q => q.source !== 'guided-lesson').map(q => q.id).sort(), 'every approved entry is required');
});

test('large daily banks survive batches, skipped questions, misses and reload without an early completion', () => {
  const track = legacyTracks.aif;
  const day = { ...buildDailyCurriculum(track)[0], contentReady: true, bankQuestions: track.questions.filter(q => q.source !== 'guided-lesson').slice(0,125).map(q => q.id) };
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
  const day = buildDailyCurriculum(track).find(day => (day.bankQuestions?.length ?? 0) >= 2)!;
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
