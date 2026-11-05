import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAY_LIMIT_MINUTES, DAY_SLACK_MINUTES, WARMUP_MINUTES, interviewItemIds, interviewItems, interviewModules, interviewPlan, interviewProgressSchema } from '../src/lib/interview/opswat';
import { interviewLessons, interviewPractice, itemMinutes } from '../src/lib/interview/lessons';
import { VISUAL_WIDTH, visuals } from '../src/lib/interview/visuals';
import { PUT } from '../src/app/api/interview/progress/route';
import { interviewWorkspaceId, workspaceId } from '../src/lib/workspace';

test('every interview item has a unique id that the progress schema accepts', () => {
  assert.equal(new Set(interviewItemIds).size, interviewItemIds.length);
  assert.ok(interviewProgressSchema.safeParse({ checked: interviewItemIds }).success);
  assert.notEqual(interviewWorkspaceId, workspaceId('aif'));
  assert.notEqual(interviewWorkspaceId, workspaceId('saa'));
});

test('every lesson item is taught, and no lesson is orphaned', () => {
  const lessonIds = interviewItems.filter(item => item.kind === 'lesson').map(item => item.id);
  assert.deepEqual(Object.keys(interviewLessons).sort(), [...lessonIds].sort());
});

test('lessons follow the teaching contract', () => {
  for (const [id, lesson] of Object.entries(interviewLessons)) {
    assert.ok(lesson.minutes >= 10 && lesson.minutes <= 90, `${id} minutes`);
    assert.ok(lesson.problem.trim().length > 80, `${id} problem`);
    assert.ok(lesson.sections.length >= 2 && lesson.sections.length <= 4, `${id} sections`);
    assert.ok(lesson.example.steps.length >= 3, `${id} example steps`);
    assert.ok(lesson.recap.length >= 2 && lesson.recap.length <= 4, `${id} recap`);
    assert.deepEqual(lesson.checks.map(check => check.kind), ['quick', 'scenario', 'transfer'], `${id} checks`);
    for (const check of lesson.checks) assert.ok(check.question.trim() && check.answer.trim().length > 40, `${id} check answer`);
    assert.ok(lesson.sources.length >= 1 && lesson.sources.length <= 3, `${id} sources`);
    for (const source of lesson.sources) assert.match(source.url, /^https:\/\//u, `${id} source url`);
  }
});

test('every coding pattern lesson has warm-up-first practice with full solutions', () => {
  const patterns = ['coding-hashing', 'coding-pointers', 'coding-stack', 'coding-lists', 'coding-trees', 'coding-search'];
  for (const id of Object.keys(interviewPractice)) assert.ok(interviewLessons[id] && id.startsWith('coding-'), `${id} practice belongs to a coding lesson`);
  for (const id of patterns) {
    const problems = interviewPractice[id] ?? [];
    assert.ok(problems.length >= 3, `${id} has at least three practice problems`);
    assert.equal(problems[0].level, 'warm-up', `${id} starts with a warm-up`);
    for (const p of problems) {
      assert.match(p.url, /^https:\/\//u, `${id} ${p.title} url`);
      assert.ok(p.prompt.trim() && p.hint.trim(), `${id} ${p.title} prompt and hint`);
      assert.match(p.solution, /```cpp\n[\s\S]+```/u, `${id} ${p.title} has a C++ solution`);
      assert.match(p.complexity, /O\(/u, `${id} ${p.title} complexity`);
    }
  }
});

test('every referenced diagram exists and stays on its canvas', () => {
  for (const item of interviewItems) if (item.visual) assert.ok(visuals[item.visual], `${item.id} visual`);
  for (const [id, visual] of Object.entries(visuals)) {
    assert.ok(visual.steps.length >= 2, `${id} steps`);
    for (const step of visual.steps) {
      assert.ok(step.caption.trim(), `${id} caption`);
      for (const b of step.boxes) assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= VISUAL_WIDTH && b.y + b.h <= visual.height, `${id} box ${b.label}`);
      for (const a of step.arrows ?? []) for (const [x, y] of [[a.x1, a.y1], [a.x2, a.y2]]) assert.ok(x >= 0 && x <= VISUAL_WIDTH && y >= 0 && y <= visual.height, `${id} arrow`);
    }
  }
});

test('diagram labels fit their boxes and sibling boxes never overlap', () => {
  // Conservative glyph widths for the 13px bold label and 11px subtitle.
  const fits = (value: string, px: number, width: number) => value.length * px <= width - 8;
  for (const [id, visual] of Object.entries(visuals)) visual.steps.forEach((step, n) => {
    const where = `${id} step ${n + 1}`;
    step.boxes.forEach((b, i) => {
      assert.ok(fits(b.label, 7.2, b.w), `${where}: "${b.label}" is wider than its box`);
      if (b.sub) assert.ok(fits(b.sub, 5.9, b.w) && (b.top || b.h >= 40), `${where}: subtitle "${b.sub}" does not fit`);
      const inside = (p: typeof b, q: typeof b) => p.x >= q.x && p.y >= q.y && p.x + p.w <= q.x + q.w && p.y + p.h <= q.y + q.h;
      for (const c of step.boxes.slice(i + 1)) {
        if (inside(b, c) || inside(c, b)) continue;
        assert.ok(!(b.x < c.x + c.w && c.x < b.x + b.w && b.y < c.y + c.h && c.y < b.y + b.h), `${where}: "${b.label}" overlaps "${c.label}"`);
      }
    });
  });
});

test('the day plan schedules every item exactly once, in module order within each module', () => {
  const planned = interviewPlan.flatMap(day => day.itemIds);
  assert.deepEqual([...planned].sort(), [...interviewItemIds].sort());
  assert.equal(new Set(planned).size, planned.length);
  for (const module of interviewModules) {
    const order = module.items.map(item => planned.indexOf(item.id));
    assert.deepEqual(order, [...order].sort((a, b) => a - b), `${module.id} order`);
  }
});

test('no lesson is scheduled before a lesson it builds on', () => {
  // Found by reading the lessons in plan order: each pair is [needed first, lesson that uses it].
  const prerequisites = [
    ['foundations-syntax', 'coding-basics'], ['coding-basics', 'coding-containers'], ['coding-containers', 'coding-hashing'],
    ['memory-lifetime', 'memory-references'], ['memory-raii', 'language-virtual'],
    ['language-virtual', 'testing-gtest'], ['language-virtual', 'testing-mocks'],
    ['language-stl', 'concurrency-mutex'], ['concurrency-mutex', 'testing-flaky'],
    ['memory-references', 'memory-move'], ['coding-basics', 'language-stl'],
    ['stories-method', 'stories-lumist'], ['stories-method', 'stories-deep-dive'], ['concurrency-mutex', 'stories-method'],
    ['memory-lifetime', 'coding-containers'],
    ['testing-flaky', 'stories-flaky'], ['memory-11152', 'stories-deep-dive'], ['agentic-harness', 'stories-deep-dive'],
  ];
  const position = (id: string) => interviewPlan.flatMap(day => day.itemIds).indexOf(id);
  for (const [first, then] of prerequisites) {
    assert.ok(position(first) >= 0 && position(first) < position(then), `${first} comes before ${then}`);
  }
});

test('every study day fits in two hours with room to run long, warm-up included', () => {
  const byId = new Map(interviewItems.map(item => [item.id, item]));
  interviewPlan.forEach((day, n) => {
    assert.equal(day.day, n + 1, 'days are numbered in order');
    const minutes = day.itemIds.reduce((sum, id) => sum + itemMinutes(byId.get(id)!), 0) + (n ? WARMUP_MINUTES : 0);
    assert.ok(minutes <= DAY_LIMIT_MINUTES - DAY_SLACK_MINUTES, `day ${day.day} takes ${minutes} min`);
  });
});

test('the interview-ready core comes first, covers every area, and ends with a mock interview', () => {
  const phases = interviewPlan.map(day => day.phase);
  const core = interviewPlan.filter(day => day.phase === 'core');
  assert.deepEqual(phases, [...core.map(() => 'core'), ...phases.slice(core.length).map(() => 'depth')]);
  assert.equal(core.at(-1)!.itemIds.at(-1), 'stories-mock');
  assert.deepEqual(interviewPlan.at(-1)!.itemIds, ['stories-mock-2']);

  const coreIds = new Set(core.flatMap(day => day.itemIds));
  for (const module of interviewModules) assert.ok(module.items.some(item => coreIds.has(item.id)), `${module.id} has nothing in the core`);
  // The short answers and the CV are ready before any technical story.
  for (const id of ['stories-cv', 'stories-intro', 'stories-no-cpp', 'stories-why']) {
    assert.ok(interviewPlan.findIndex(day => day.itemIds.includes(id)) < 3, `${id} is in the first three days`);
  }
});

test('lesson feedback marks are optional, small and well-formed', () => {
  const ok = (progress: unknown) => interviewProgressSchema.safeParse(progress).success;
  assert.ok(ok({ checked: ['memory-ub'] }), 'progress saved before marks existed still loads');
  assert.ok(ok({ checked: [], feedback: { 'memory-ub': { lost: true, note: 'Lost me at the -O2 assembly.' }, 'coding-hashing': { longer: true } } }));
  assert.ok(!ok({ checked: [], feedback: { 'memory-ub': { lost: true, note: 'x'.repeat(281) } } }), 'notes stay short');
  assert.ok(!ok({ checked: [], feedback: { 'memory-ub': { lost: 'yes' } } }), 'marks are booleans');
  assert.ok(!ok({ checked: [], feedback: { 'memory-ub': { lost: true, extra: 1 } } }), 'no unknown fields');
  assert.ok(!ok({ checked: [], feedback: { 'Not An Id': { lost: true } } }), 'keys are item ids');
});

test('checklist saves reject other origins and malformed progress before touching the database', async () => {
  const put = (body: unknown, origin = 'http://localhost') => PUT(new Request('http://localhost/api/interview/progress', {
    method: 'PUT', headers: { 'Content-Type': 'application/json', origin }, body: JSON.stringify(body),
  }));
  assert.equal((await put({ revision: 0, progress: { checked: [] } }, 'https://example.com')).status, 403);
  assert.equal((await put({ revision: 0, progress: { checked: ['Not An Id'] } })).status, 400);
  assert.equal((await put({ revision: -1, progress: { checked: [] } })).status, 400);
});
