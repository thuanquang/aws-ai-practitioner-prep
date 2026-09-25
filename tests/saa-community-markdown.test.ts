import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { ExamQuestion } from '../src/lib/certification/questions';

const questions: ExamQuestion[] = JSON.parse(readFileSync('src/lib/certification/saa/community-questions.json', 'utf8'));

test('restoring community explanations leaves saved question identities and answer keys unchanged', () => {
  // Digest of all non-explanation fields from the pinned bank before restoration.
  const identities = questions.map(({ explanation: _explanation, ...rest }) => rest);
  assert.equal(createHash('sha256').update(JSON.stringify(identities)).digest('hex'),
    '974defdb2c9a58f179e7afd8d1d7a56a51c680b7d697b9b96dd1addf01f4706f');
});

test('the Standard-IA explanation separates its facts and nested retrieval choices', () => {
  const explanation = questions.find(question => question.id === 'saa-guide-04-002')!.explanation;
  assert.match(explanation, /^- \*\*S3 Standard-IA\*\* provides immediate access/);
  assert.match(explanation, /\n- "IA" means Infrequent Access, not slow access\n/);
  assert.match(explanation, /\n\n\*\*S3 Retrieval Times\*\*:\n/);
  assert.match(explanation, /- \*\*Glacier Flexible Retrieval\*\*: *\n  - Expedited: 1-5 minutes\n  - Standard: 3-5 hours/);
});

test('community explanations retain tables, code, list indentation, and comparison text', () => {
  assert.equal(questions.filter(question => /^- /m.test(question.explanation)).length, 280);
  assert.equal(questions.filter(question => /^\|/m.test(question.explanation)).length, 43);
  assert.equal(questions.filter(question => /^```/m.test(question.explanation)).length, 45);
  assert.equal(questions.filter(question => /^  - /m.test(question.explanation)).length, 34);
  for (const question of questions) assert.doesNotMatch(question.explanation, /<\/?(?:details|summary)\b/i);
  const scaling = questions.find(question => question.id === 'saa-guide-03-013')!.explanation;
  assert.match(scaling, /desired < current/);
  assert.match(scaling, /desired > current/);
});
