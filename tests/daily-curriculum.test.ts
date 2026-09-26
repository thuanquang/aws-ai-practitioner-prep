import assert from 'node:assert/strict';
import test from 'node:test';
import { tracks } from '../src/lib/certification/tracks';
import { buildDailyCurriculum } from '../src/lib/certification/daily';

for (const track of Object.values(tracks)) {
  test(`${track.code} daily course covers every lesson in coherent sessions`, () => {
    const days = buildDailyCurriculum(track);
    const ordinary = days.filter(day => day.kind === 'learn');
    assert.equal(ordinary.length, track.curriculum!.units.length);
    assert.equal(new Set(days.map(day => day.id)).size, days.length);
    assert.deepEqual(Object.keys(track.dailyQuestions).sort(), ordinary.map(day => day.id).sort());
    assert.equal(new Set(track.questions.map(question => question.id)).size, track.questions.length);
    assert.deepEqual(
      ordinary.flatMap(day => day.lessonIds).sort(),
      track.courseLessons.map(lesson => lesson.id).sort(),
    );
    for (const day of ordinary) {
      assert.equal(day.minutes, 75, `${day.id}: total daily workload`);
      assert.ok(day.pacing, `${day.id}: an explicit activity budget is required`);
      assert.equal(Object.values(day.pacing!).reduce((sum, minutes) => sum + minutes, 0), 75);
      assert.ok(day.lessonIds.length >= 1 && day.lessonIds.length <= 3, day.id);
      assert.ok(day.objective.length >= 20, day.id);
      assert.ok(day.example.length >= 30, day.id);
      assert.ok(day.topicIds.length > 0 && day.topicIds.every(id => track.curriculum!.units.some(unit => unit.concepts.includes(id))), day.id);
      assert.ok(day.questions.length >= 2, day.id);
      assert.equal(day.questions.length, day.lessonIds.length + 1, `${day.id}: one end check per taught lesson plus design`);
      assert.equal(day.warmupQuestions?.length, 2, `${day.id}: two starting questions`);
      assert.ok(day.questions.every(id => Boolean(track.questionById[id])), day.id);
      assert.equal(new Set(day.questions).size, day.questions.length, day.id);
      assert.ok(day.questions.every(id => ['single', 'multiple'].includes(track.questionById[id].kind)), day.id);
      for (const id of day.questions) {
        const question = track.questionById[id];
        assert.ok(question.prompt.length >= 25 && question.explanation.length >= 20, `${day.id}: ${id}`);
        assert.ok(question.correct.length > 0 && question.correct.every(index => index >= 0 && index < question.options.length), `${day.id}: ${id}`);
        assert.ok(track.questionSources[question.source], `${day.id}: ${id} source`);
        assert.ok(day.lessonIds.includes(question.conceptId!), `${day.id}: ${id} assesses an untaught lesson`);
        if (question.retryId) {
          const retry = track.questionById[question.retryId];
          assert.ok(retry && retry.id !== question.id && retry.retryFor === question.id && retry.conceptId === question.conceptId, `${day.id}: retry changes concept`);
        }
      }
      assert.ok(day.lessonIds.every(id => track.courseLessonById[id].check.q && track.courseLessonById[id].check.why), day.id);
      assert.ok(day.resources.every(id => Boolean(track.sources[id])), day.id);
      const progress = track.state.emptyProgress();
      const run = track.state.makePracticeRunForIds(progress, day.questions);
      assert.ok(track.state.progressSchema.safeParse({ ...progress, active: run }).success, `${day.id}: new checks cannot be saved`);
    }
    assert.equal(days.filter(day => day.kind === 'mock').length, 2);
    assert.deepEqual(days.filter(day => day.kind === 'mock').map(day => day.mockId), ['mock-a', 'mock-b']);
    assert.equal(days.find(day => day.kind === 'mock')?.minutes, track.minutes);
    assert.equal(days.at(-1)?.kind, 'ongoing');
  });
}
