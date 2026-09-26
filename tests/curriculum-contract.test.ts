import test from 'node:test';
import assert from 'node:assert/strict';
import { legacyTracks as tracks } from '../src/lib/certification/tracks';
import { buildDailyCurriculum } from '../src/lib/certification/daily';
import { applyCurriculum, curriculumIssues, placementQuestionId } from '../src/lib/certification/curriculum';
import type { CurriculumPackage } from '../src/lib/certification/curriculum-types';

function fixture(): CurriculumPackage {
  const tutorial = structuredClone(tracks.saa.courseLessons[0].tutorial!);
  tutorial.sections.forEach((s, i) => { s.id = `section-${i}`; });
  return { version: 'test-v2', originals: [], coverage: [], units: [{
    id: 'object-recovery', title: 'Recover retained versions', objective: 'Trace a delete marker and recover the earlier version.',
    domain: 1, concepts: ['versions'], prerequisites: [], prerequisiteSummary: '', teachingMinutes: 45,
    tutorial, taskIds: ['1.3'], editorialReviewed: true,
  }], placements: [{
    id: 'saa-original-2-015', version: 'v1', status: 'approved', primaryDayId: 'object-recovery',
    testedConcepts: ['versions'], prerequisites: [], sections: [{lessonId: 'object-recovery', sectionId: 'section-0'}],
    rationale: 'An overwrite requires historical object contents, not a storage-tier change.',
    distractorDistinctions: 'Retention constrains deletion; versioning retains earlier contents.',
    sources: [{ url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html', note: 'Versioned overwrite preserves the earlier version.' }],
    placementReviewed: true, answerReviewed: true, teachingReviewed: true,
  }] };
}

test('manifest membership uses explicit decisions: recovery never inherits retrieval and endpoint questions', () => {
  const track = applyCurriculum(tracks.saa, fixture());
  const day = buildDailyCurriculum(track)[0];
  assert.deepEqual(day.bankQuestions, ['saa-original-2-015']);
  assert(!day.bankQuestions!.includes('saa-guide-04-002'));
  assert(!day.bankQuestions!.includes('saa-guide-04-018'));
  assert.equal(day.id, 'object-recovery');
  assert(day.minutes >= 47, 'estimate includes complete bank workload');
  assert.equal(buildDailyCurriculum(track).filter(d => d.kind === 'mock').length, 2);
});

test('release audit detects orphan IDs, duplicate owners, untaught prerequisites and absent section evidence', () => {
  const data = fixture();
  data.placements.push(structuredClone(data.placements[0]));
  data.placements[0].prerequisites = ['private-routing'];
  data.placements[0].sections[0].sectionId = 'does-not-exist';
  const issues = curriculumIssues(tracks.saa, data);
  for (const pattern of [/missing disposition.*saa-guide-04-018/i, /duplicate.*saa-original-2-015/i, /private-routing/, /does-not-exist/]) {
    assert(issues.some(issue => pattern.test(issue)), `${pattern}: ${issues.slice(0,10).join('\n')}`);
  }
});

test('labels and plausible distractor evidence cannot substitute for factual and teaching review', () => {
  const data = fixture();
  data.placements[0].answerReviewed = false;
  data.placements[0].distractorDistinctions = '';
  assert(curriculumIssues(tracks.saa, data).some(i => /answer review/i.test(i)));
  assert(curriculumIssues(tracks.saa, data).some(i => /distractor/i.test(i)));
  assert.deepEqual(buildDailyCurriculum(applyCurriculum(tracks.saa, data))[0].bankQuestions, []);
});

test('corrected semantics receive a new runtime identity while historical key and notes identities survive', () => {
  const data = fixture();
  const original = tracks.saa.questionById[data.placements[0].id];
  data.placements[0] = { ...data.placements[0], version: 'v2', status: 'corrected', correction: { prompt: 'Revised prompt with a different requirement.' } };
  const track = applyCurriculum(tracks.saa, data);
  assert.deepEqual(track.questionById[original.id], original);
  const revisedId = placementQuestionId(data.placements[0]);
  assert.equal(revisedId, `${original.id}@v2`);
  assert.equal(track.questionById[revisedId].prompt, 'Revised prompt with a different requirement.');
  assert.deepEqual(buildDailyCurriculum(track)[0].bankQuestions, [revisedId]);
  assert(track.state.progressSchema.safeParse({ ...track.state.emptyProgress(), records: { [original.id]: {...track.state.emptyRecord(), note: 'My old reasoning', bookmarked: true} } }).success);
});

test('a quarantine cannot hide lack of review and pending work blocks release', () => {
  const data = fixture();
  data.placements[0] = {...data.placements[0], status: 'quarantined', primaryDayId: null, rationale: ''};
  assert(curriculumIssues(tracks.saa, data).some(i => /quarantine.*reason/i.test(i)));
  data.placements[0].rationale='Reviewed source demonstrates the offered answer is false.';
  data.placements[0].answerReviewed=false;
  assert(curriculumIssues(tracks.saa,data).some(i=>/quarantine.*review/i.test(i)));
  data.placements[0].status = 'pending';
  assert(curriculumIssues(tracks.saa, data).some(i => /pending.*saa-original-2-015/i.test(i)));
});

test('bank recall groups question variants by the reviewed primary concept without mutating source records',()=>{
 const data=fixture(),first=data.placements[0];
 const other='saa-guide-04-002';
 data.placements.push({...structuredClone(first),id:other});
 const source=structuredClone(tracks.saa.questionById[first.id]);
 const track=applyCurriculum(tracks.saa,data);
 assert.equal(track.questionById[first.id].conceptId,'saa:versions');
 assert.equal(track.questionById[other].conceptId,track.questionById[first.id].conceptId);
 assert.deepEqual(tracks.saa.questionById[first.id],source);
});
