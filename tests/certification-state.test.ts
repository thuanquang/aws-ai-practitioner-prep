import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as state from '../src/lib/certification/state';
import type { ExamQuestion } from '../src/lib/certification/questions';

const domains = [
  { id: 1, weight: 30, mock: 20 }, { id: 2, weight: 26, mock: 17 },
  { id: 3, weight: 24, mock: 15 }, { id: 4, weight: 20, mock: 13 },
];
const bank: ExamQuestion[] = domains.flatMap(d => Array.from({length: 50}, (_, i) => ({
  id: `test-saa-${d.id}-${i}`, domain: d.id, prompt: `Scenario ${d.id}/${i}`,
  options: ['A', 'B', 'C', 'D'], correct: [1], explanation: 'Because B meets the requirement.',
  lesson: 'cloud', kind: 'single' as const, source: 'cloudcertprep' as const,
})));
const engine = () => {
  assert.equal(typeof state.createCertificationState, 'function', 'Each track needs its own engine');
  return state.createCertificationState(bank, domains, 28);
};

test('SAA mocks contain 65 unique questions with the four-domain blueprint and 130-minute timer', () => {
  const e = engine();
  const run = e.makeRun(e.emptyProgress(), 'mock', 'all', 65, 130);
  assert.equal(new Set(run.ids).size, 65);
  assert.deepEqual(domains.map(d => run.ids.filter(id => bank.find(q => q.id === id)?.domain === d.id).length), [20,17,15,13]);
  assert.ok(Math.abs(run.endsAt! - run.startedAt - 130 * 60000) < 100);
  assert.ok(e.runSchema.safeParse(run).success);
});
test('equal practice balances across four domains and prioritizes unseen questions', () => {
  const e = engine();
  const p = e.emptyProgress();
  bank.filter(q => q.id.endsWith('-0')).forEach(q => p.records[q.id] = {...e.emptyRecord(), attempts: 1});
  const run = e.makeRun(p, 'practice', 'all', 20, 130, 'all', 'equal');
  assert.deepEqual(domains.map(d => run.ids.filter(id => bank.find(q => q.id === id)?.domain === d.id).length), [5,5,5,5]);
  assert.equal(run.seenBefore, 0);
});
test('SAA progress accepts day 28 while AIF retains its 14-day boundary and rejects SAA questions', () => {
  const e = engine();
  const p = {...e.emptyProgress(), days: [28]};
  assert.ok(e.progressSchema.safeParse(p).success);
  assert.equal(state.progressSchema.safeParse(p).success, false);
  const run = e.makeRun(p, 'practice', 'all', 5, 130);
  assert.equal(state.runSchema.safeParse(run).success, false);
});
test('review records once per run, retains notes/bookmarks, and resets mastery on a miss', () => {
  const e = engine();
  let p = e.emptyProgress();
  const run = e.makeRun(p, 'practice', '1', 1, 130);
  const id = run.ids[0];
  p.records[id] = {...e.emptyRecord(), bookmarked: true, note: 'Review IAM'};
  run.answers[id] = [1];
  p = e.recordResponses(p, run, [id]);
  p = e.recordResponses(p, run, [id]);
  assert.equal(p.records[id].attempts, 1);
  p = e.recordResponses(p, {...run, id: crypto.randomUUID()}, [id]);
  assert.equal(p.records[id].streak, 2);
  p = e.recordResponses(p, {...run, id: crypto.randomUUID(), answers: {[id]: [0]}}, [id]);
  assert.equal(p.records[id].streak, 0);
  assert.equal(p.records[id].note, 'Review IAM');
  assert.equal(p.records[id].bookmarked, true);
});
test('insufficient banks cannot silently produce a short mock', () => {
  const e = engine();
  assert.throws(() => e.makeRun(e.emptyProgress(), 'mock', 'all', 65, 130, 'missing'), /enough|insufficient/i);
});
