import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tracks, trackFromRequest, trackEndpoint } from '../src/lib/certification/tracks';
import { workspaceId } from '../src/lib/workspace';
import { trackHandbookMarkdown } from '../src/lib/certification/track-handbook';
import { GET as getHandbook } from '../src/app/api/certification/handbook/route';
import { POST as askCoach } from '../src/app/api/certification/tutor/route';

test('legacy AIF routes and storage remain stable while SAA is isolated', () => {
  assert.equal(trackFromRequest(new Request('http://localhost/api/certification/progress'))?.id, 'aif');
  assert.equal(trackFromRequest(new Request('http://localhost/api/certification/progress?track=saa'))?.id, 'saa');
  assert.equal(trackFromRequest(new Request('http://localhost/api/certification/progress?track=unknown')), null);
  assert.equal(workspaceId(), '2c4e7eed-e2a4-4034-8a30-14cd5386320c');
  assert.notEqual(workspaceId('saa'), workspaceId('aif'));
  assert.equal(trackEndpoint(tracks.aif, 'progress'), '/api/certification/progress');
  assert.equal(trackEndpoint(tracks.saa, 'progress'), '/api/certification/progress?track=saa');
  const aifRun = tracks.aif.state.makeRun(tracks.aif.state.emptyProgress(), 'practice', 'all', 5, 90);
  assert.equal(tracks.saa.state.runSchema.safeParse(aifRun).success, false);
  const saaRun = tracks.saa.state.makeRun(tracks.saa.state.emptyProgress(), 'practice', 'all', 5, 130);
  assert.equal(tracks.aif.state.runSchema.safeParse(saaRun).success, false);
});

test('both tracks produce valid full mocks, with known lesson and source links', () => {
  for (const track of Object.values(tracks)) {
    const run = track.state.makeRun(track.state.emptyProgress(), 'mock', 'all', 65, track.minutes);
    assert.equal(run.ids.length, 65, track.code);
    assert.equal(new Set(run.ids).size, 65);
    assert.ok(track.state.runSchema.safeParse(run).success);
    assert.equal(track.domains.reduce((n, d) => n + d.weight, 0), 100);
    for (const q of track.questions) {
      assert.ok(track.questionSources[q.source], `Unknown source ${q.source}`);
      assert.ok(track.lessons.some(l => l.id === q.lesson), `Missing lesson ${q.lesson} on ${q.id}`);
    }
  }
});

test('SAA curriculum covers every official task and all roadmap links resolve', () => {
  const track = tracks.saa;
  assert.match(track.courseVideo, /c3Cn4xYfxJY/);
  assert.ok(track.courseLessons.length >= 60);
  assert.equal(track.roadmap.length, 28);
  const tasks = ['1.1','1.2','1.3','2.1','2.2','3.1','3.2','3.3','3.4','3.5','4.1','4.2','4.3','4.4'];
  for (const task of tasks) assert.ok(track.courseLessons.some(l => l.id !== "architecture-capstone" && l.guide.includes(task)), `Missing task ${task}`);
  assert.equal(new Set(track.courseLessons.map(l => l.id)).size, track.courseLessons.length);
  for (const l of track.courseLessons) {
    assert.ok(l.check.options[l.check.answer], `${l.id}: invalid quick check`);
    assert.ok(l.refs?.length, `${l.id}: needs source references`);
    for (const ref of l.refs ?? []) assert.ok(track.sources[ref], `${l.id}: missing source ${ref}`);
  }
  for (const d of track.roadmap) {
    for (const id of d.course) assert.ok(track.chapters.some(c => c.id === id) || track.courseLessonById[id], `Day ${d.day}: ${id}`);
    for (const id of d.topics) assert.ok(track.lessons.some(l => l.id === id), `Day ${d.day}: ${id}`);
    for (const ref of d.refs) assert.ok(track.sources[ref], `Day ${d.day}: ${ref}`);
  }
  for (const l of track.lessons) for (const ref of l.refs) assert.ok(track.sources[ref], `${l.id}: ${ref}`);
  for (const r of track.resources) assert.ok(track.sources[r.key], r.key);
});

test('SAA download includes the complete course, study plan, checks and sources', () => {
  const text = trackHandbookMarkdown(tracks.saa);
  assert.match(text, /SAA-C03/);
  assert.match(text, /Day 28/);
  assert.match(text, /c3Cn4xYfxJY/);
  for (const l of tracks.saa.courseLessons) {
    assert.ok(text.includes(l.title));
    assert.ok(text.includes(l.check.why));
  }
  assert.ok(!text.includes('undefined'));
});

test('guide endpoint selects the requested exam and rejects unknown tracks', async () => {
  const response = await getHandbook(new Request('http://localhost/api/certification/handbook?track=saa'));
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-disposition')!, /solutions-architect-associate/);
  assert.match(await response.text(), /SAA-C03/);
  const legacy = await getHandbook(new Request('http://localhost/api/certification/handbook'));
  assert.match(legacy.headers.get('content-disposition')!, /ai-practitioner/);
  assert.match(await legacy.text(), /Guided learning days/);
  assert.equal((await getHandbook(new Request('http://localhost/api/certification/handbook?track=invalid'))).status, 400);
});

test('SAA coach rejects AIF question context before contacting any model', async () => {
  const response = await askCoach(new Request('http://localhost/api/certification/tutor?track=saa', {
    method: 'POST', headers: { 'Content-Type': 'application/json', origin: 'http://localhost' },
    body: JSON.stringify({ clientId: workspaceId('saa'), questionId: tracks.aif.questions[0].id,
      message: 'Explain this choice', answer: [], history: [], stage: 'hint', language: 'English' }),
  }));
  assert.equal(response.status, 400);
});
