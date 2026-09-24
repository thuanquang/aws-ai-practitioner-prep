import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import type { ExamQuestion } from '../src/lib/certification/questions';
import { lessons } from '../src/lib/certification/saa/content';

const path = 'src/lib/certification/saa/';
const read = (file: string): ExamQuestion[] => existsSync(path + file) ? JSON.parse(readFileSync(path + file, 'utf8')) : [];
test('SAA contains enough original scenarios for two distinct blueprint-weighted mocks', () => {
  const original = read('original-questions.json');
  for (const [domain, minimum] of [[1,40],[2,34],[3,30],[4,26]]) {
    assert.ok(original.filter(q => q.domain === domain).length >= minimum, `Domain ${domain} needs ${minimum} original scenarios`);
  }
});
test('SAA choices, answer keys, rationales and provenance remain coherent', () => {
  const certsafari = read('certsafari-questions.json');
  const bank = [...read('original-questions.json'), ...read('imported.json'), ...read('community-questions.json'), ...certsafari];
  assert.equal(bank.length, 430 + certsafari.length);
  assert.equal(new Set(bank.map(q => q.id)).size, bank.length);
  assert.equal(new Set(bank.map(q => q.prompt.trim().toLowerCase())).size, bank.length);
  for (const q of bank) {
    assert.ok(q.id.startsWith('saa-'), q.id);
    assert.ok([1,2,3,4].includes(q.domain), q.id);
    assert.ok(q.options.length >= 4 && q.options.length <= 7, q.id);
    assert.equal(new Set(q.options).size, q.options.length, q.id);
    assert.ok(q.correct.every(i => Number.isInteger(i) && i >= 0 && i < q.options.length), q.id);
    assert.equal(new Set(q.correct).size, q.correct.length, q.id);
    assert.ok(q.correct.length > 0 && q.correct.length < q.options.length, q.id);
    assert.equal(q.kind, q.correct.length === 1 ? 'single' : 'multiple', q.id);
    if (q.kind === 'multiple') assert.ok(q.options.length >= 5, q.id);
    assert.ok(q.lesson && q.explanation && q.sourceUrl, q.id);
    assert.ok(lessons.some(lesson => lesson.id === q.lesson), `${q.id}: missing lesson ${q.lesson}`);
    if (q.source !== 'saa-community-guide') {
      assert.equal(q.rationales?.length, q.options.length, q.id);
      assert.ok(q.rationales?.every(r => r.length >= 18), q.id);
    }
    if (q.source === 'saa-original') {
      assert.ok(['docs.aws.amazon.com', 'aws.amazon.com'].includes(new URL(q.sourceUrl!).hostname), q.id);
      assert.ok(q.task?.startsWith(`${q.domain}.`), q.id);
    }
  }
});
test('CertSafari import covers its full bank with distinct, attributed questions', () => {
  const imported = read('certsafari-questions.json');
  const existing = [...read('original-questions.json'), ...read('imported.json'), ...read('community-questions.json')];
  const notices = JSON.parse(readFileSync('public/certification/saa-source-notices.json', 'utf8'));
  const source = notices.sources.find((item: {id: string}) => item.id === 'saa-certsafari');
  assert.equal(source.sourceBankCount, 349);
  assert.equal(imported.length + source.excluded.length, source.sourceBankCount);
  assert.equal(source.count, imported.length);
  assert.match(source.license, /Owner permission/);
  assert.equal(source.captureFiles.length, 20);
  for (const capture of source.captureFiles) {
    const raw = readFileSync(`scripts/${capture.file}`);
    // Git checks out text files with CRLF on Windows; the manifest hashes LF source text.
    assert.equal(createHash('sha256').update(raw.toString('utf8').replace(/\r\n/g, '\n')).digest('hex'), capture.sha256);
    assert.equal(JSON.parse(raw.toString('utf8')).length, capture.count);
  }
  const normalize = (value: string) => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const priorPrompts = new Set(existing.map(question => normalize(question.prompt)));
  for (const question of imported) {
    assert.equal(question.source, source.id);
    assert.equal(question.sourceUrl, source.url);
    assert.match(question.sourceId ?? '', /^sha256:[a-f0-9]{64}$/);
    assert.ok(!priorPrompts.has(normalize(question.prompt)), question.id);
    assert.ok(question.task?.startsWith(`${question.domain}.`), question.id);
  }
});
test('community study-guide questions retain pinned MIT provenance and valid source links', () => {
  const imported = read('community-questions.json');
  const notices = JSON.parse(readFileSync('public/certification/saa-source-notices.json', 'utf8'));
  const source = notices.sources.find((item: {id: string}) => item.id === 'saa-community-guide');
  assert.equal(imported.length, 280);
  assert.equal(source.count, imported.length);
  assert.equal(source.license, 'MIT');
  assert.match(readFileSync('public/certification/saa-community-guide-LICENSE.txt', 'utf8'), /MIT License/);
  assert.equal(source.files.length, 13);
  assert.equal(source.files.reduce((n: number, file: {count: number}) => n + file.count, 0), imported.length);
  for (const q of imported) {
    assert.equal(q.source, source.id);
    assert.ok(q.sourceUrl?.includes(`/blob/${source.revision}/`), q.id);
    assert.ok(q.sourceId?.endsWith('.md#question-' + Number(q.id.split('-').at(-1))), q.id);
  }
});
test('SAA practice includes multiple-response decisions and varied answer positions', () => {
  const bank = read('original-questions.json');
  assert.ok(bank.filter(q => q.kind === 'multiple').length >= 15);
  for (const position of [0,1,2,3]) assert.ok(bank.filter(q => q.correct.length === 1 && q.correct[0] === position).length >= 15);
});
test('community import retains a pinned source revision, license and editorial provenance', () => {
  const imported = read('imported.json');
  assert.equal(imported.length, 20);
  const notices = JSON.parse(readFileSync('public/certification/saa-source-notices.json', 'utf8'));
  const source = notices.sources.find((item: {id: string}) => item.id === 'saa-cloudcertprep');
  assert.equal(source.license, 'MIT');
  assert.match(source.licenseText, /Copyright \(c\) 2026 Alex Santonastaso/);
  assert.equal(source.files.length, 4);
  assert.ok(source.files.every((file: {sha256: string; count: number}) => /^[a-f0-9]{64}$/.test(file.sha256) && file.count === 5));
  assert.ok(source.amendments.length >= 10);
  for (const q of imported) {
    assert.equal(q.source, source.id);
    assert.ok(q.sourceId?.startsWith('saa-d'));
    assert.ok(q.sourceUrl?.includes(`/blob/${source.revision}/src/data/saa-c03/`));
  }
});
