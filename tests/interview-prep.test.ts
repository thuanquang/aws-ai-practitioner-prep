import { test } from 'node:test';
import assert from 'node:assert/strict';
import { interviewItemIds, interviewItems, interviewModules, interviewPlan, interviewProgressSchema } from '../src/lib/interview/opswat';
import { interviewLessons } from '../src/lib/interview/lessons';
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

test('checklist saves reject other origins and malformed progress before touching the database', async () => {
  const put = (body: unknown, origin = 'http://localhost') => PUT(new Request('http://localhost/api/interview/progress', {
    method: 'PUT', headers: { 'Content-Type': 'application/json', origin }, body: JSON.stringify(body),
  }));
  assert.equal((await put({ revision: 0, progress: { checked: [] } }, 'https://example.com')).status, 403);
  assert.equal((await put({ revision: 0, progress: { checked: ['Not An Id'] } })).status, 400);
  assert.equal((await put({ revision: -1, progress: { checked: [] } })).status, 400);
});
