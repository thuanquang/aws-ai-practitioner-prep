import assert from 'node:assert/strict';
import test from 'node:test';
import { tracks } from '../src/lib/certification/tracks';
import { buildDailyCurriculum } from '../src/lib/certification/daily';
import { trackHandbookMarkdown } from '../src/lib/certification/track-handbook';
import type { LessonTutorial } from '../src/lib/certification/tutorial';

for (const track of Object.values(tracks)) {
  test(`${track.code}: every lesson has its own explanation, worked reasoning and aligned assessments`, () => {
    const handbook = trackHandbookMarkdown(track);
    for (const lesson of track.courseLessons) {
      const tutorial = (lesson as typeof lesson & { tutorial?: LessonTutorial }).tutorial;
      assert.ok(tutorial, `${lesson.id}: missing teaching`);
      assert.ok(tutorial.scenario.length > 60, `${lesson.id}: missing concrete problem`);
      assert.ok(tutorial.sections.length >= 3, `${lesson.id}: missing explanation sequence`);
      assert.ok(tutorial.sections.every(section => section.title && section.paragraphs.length && section.paragraphs.every(Boolean)), lesson.id);
      assert.ok(tutorial.example.steps.length >= 3 && tutorial.example.result, `${lesson.id}: missing worked reasoning`);
      assert.ok(tutorial.misconception.claim && tutorial.misconception.correction, lesson.id);
      assert.ok(tutorial.recap.length >= 2, lesson.id);
      assert.ok(tutorial.sources.length && tutorial.sources.every(source => new URL(source.url).protocol === 'https:'), lesson.id);
      for (const check of [tutorial.check, tutorial.practice, tutorial.transfer]) {
        assert.ok(check.hint && check.why && check.q, `${lesson.id}: missing help`);
        assert.ok(check.options.length >= 3 && check.options.length <= 7, lesson.id);
        assert.ok(Number.isInteger(check.answer) && check.answer >= 0 && check.answer < check.options.length, lesson.id);
      }
      assert.equal(new Set([tutorial.check.q, tutorial.practice.q, tutorial.transfer.q]).size, 3, `${lesson.id}: repeat questions`);
      assert.ok(handbook.includes(tutorial.scenario) && handbook.includes(tutorial.example.result), `${lesson.id}: download missing teaching`);
    }
  });
}

test('Day 2 teaches private access before moving recovery into its own session', () => {
  const days = buildDailyCurriculum(tracks.saa);
  assert.deepEqual(days[1].lessonIds, ['s3-model', 's3-access']);
  assert.deepEqual(days[2].lessonIds, ['s3-recovery']);
  assert.equal(days[1].id, 's3-1');
  assert.ok(days.some(day => day.id === 's3-2' && day.lessonIds.includes('s3-tiers')));
});

test('guided questions save independently and do not change the full exam bank', () => {
  for (const track of Object.values(tracks)) {
    assert.equal(track.learningQuestions?.filter(question => !question.retryFor).length, track.courseLessons.length * 3);
    const ids = new Set(track.learningQuestions!.map(question => question.id));
    assert.equal(ids.size, track.learningQuestions!.length);
    assert.ok(track.state.bankQuestions('guided-lesson').every(question => ids.has(question.id)));
    assert.equal(track.state.bankQuestions('guided-lesson').length, ids.size);
    const progress = track.state.emptyProgress();
    for (const lesson of track.courseLessons) progress.course[`${lesson.id}:explained-v1`] = lesson.check.answer;
    const mock = track.state.makeRun(progress, 'mock', 'all', 65, track.minutes);
    assert.ok(mock.ids.every(id => !ids.has(id)));
    assert.throws(() => track.state.makeRun(progress, 'mock', 'all', 65, track.minutes, 'guided-lesson'), /Not enough questions/);
    const learning = track.learningQuestions![0];
    progress.records[learning.id] = { ...track.state.emptyRecord(), note: 'Explain the mechanism again', bookmarked: true };
    const old = track.questions.find(question => !ids.has(question.id))!;
    progress.records[old.id] = { ...track.state.emptyRecord(), note: 'Keep my earlier note' };
    const parsed = track.state.progressSchema.parse(progress);
    assert.equal(parsed.records[old.id].note, 'Keep my earlier note');
    assert.equal(parsed.records[learning.id].note, 'Explain the mechanism again');
  }
});
