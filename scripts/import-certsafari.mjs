import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const captureDir = path.join(root, 'scripts');
const questionDir = path.join(root, 'src/lib/certification/saa');
const sourceUrl = 'https://www.certsafari.com/aws/solutions-architect-associate';
const expectedSourceCount = 349;
const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const digest = value => createHash('sha256').update(value).digest('hex');

const captures = (await readdir(captureDir)).filter(name => /^certsafari-.*\.json$/.test(name)).sort();
const captureManifest = [];
const seen = new Map();
for (const file of captures) {
  const raw = await readFile(path.join(captureDir, file), 'utf8');
  const questions = JSON.parse(raw);
  if (!Array.isArray(questions)) throw new Error(`${file} is not a question array`);
  captureManifest.push({ file, sha256: digest(raw), count: questions.length });
  for (const question of questions) {
    if (!question.prompt || !Array.isArray(question.options) || question.options.length < 4 ||
        !Array.isArray(question.correct) || question.correct.length < 1 ||
        question.correct.length >= question.options.length ||
        (question.correct.length > 1 && question.options.length < 5) ||
        !Array.isArray(question.rationales) || question.rationales.length !== question.options.length ||
        question.rationales.some(rationale => !rationale) || !/^Subdomain [1-4]\.\d+:/.test(question.subdomain)) {
      throw new Error(`Incomplete CertSafari capture in ${file}, question ${question.number}`);
    }
    const key = normalize(question.prompt);
    const prior = seen.get(key);
    if (prior && (JSON.stringify([...prior.options].sort()) !== JSON.stringify([...question.options].sort()) ||
        JSON.stringify(prior.correct.map(index => prior.options[index]).sort()) !==
          JSON.stringify(question.correct.map(index => question.options[index]).sort()))) {
      throw new Error(`Conflicting CertSafari captures: ${question.prompt}`);
    }
    if (!prior) seen.set(key, question);
  }
}
if (seen.size !== expectedSourceCount) {
  throw new Error(`CertSafari source coverage is ${seen.size}/${expectedSourceCount}; refusing a partial import`);
}

const existingFiles = ['original-questions.json', 'imported.json', 'community-questions.json'];
const existing = (await Promise.all(existingFiles.map(async file =>
  JSON.parse(await readFile(path.join(questionDir, file), 'utf8'))))).flat();
const existingByPrompt = new Map(existing.map(question => [normalize(question.prompt), question.id]));
const lessonByTask = {
  '1.1': 'iam', '1.2': 'security', '1.3': 'encryption',
  '2.1': 'scaling', '2.2': 'availability',
  '3.1': 'storage', '3.2': 'ec2', '3.3': 'databases', '3.4': 'edge', '3.5': 'analytics',
  '4.1': 'cost', '4.2': 'cost', '4.3': 'cost', '4.4': 'cost',
};
const exclusions = [];
const imported = [];
for (const [key, question] of [...seen].sort((a, b) => a[0].localeCompare(b[0]))) {
  if (existingByPrompt.has(key)) {
    exclusions.push({ sourceId: `sha256:${digest(key)}`, existingId: existingByPrompt.get(key), reason: 'Same normalized prompt' });
    continue;
  }
  const task = question.subdomain.match(/^Subdomain (\d+\.\d+):/)[1];
  const correct = question.correct;
  const hash = digest(key);
  imported.push({
    id: `saa-certsafari-${hash.slice(0, 12)}`,
    domain: Number(task[0]),
    prompt: question.prompt,
    options: question.options,
    correct,
    explanation: correct.map(index => question.rationales[index]).join('\n\n'),
    rationales: question.rationales,
    lesson: lessonByTask[task],
    task,
    kind: correct.length === 1 ? 'single' : 'multiple',
    source: 'saa-certsafari',
    sourceId: `sha256:${hash}`,
    sourceUrl,
    difficulty: 'community',
    shuffleOptions: true,
  });
}

await writeFile(path.join(questionDir, 'certsafari-questions.json'), JSON.stringify(imported, null, 2) + '\n');
const noticePath = path.join(root, 'public/certification/saa-source-notices.json');
const notices = JSON.parse(await readFile(noticePath, 'utf8'));
notices.sources = notices.sources.filter(source => source.id !== 'saa-certsafari');
notices.sources.push({
  id: 'saa-certsafari',
  name: 'CertSafari · SAA-C03 practice bank',
  url: sourceUrl,
  license: 'Owner permission reported by user',
  description: 'Questions and per-option explanations captured from CertSafari quizzes with express reuse permission reported by the user. CertSafari is independent of AWS and this app. The public quiz interface does not expose stable per-question URLs, so source IDs are hashes of normalized prompts.',
  sourceBankCount: expectedSourceCount,
  count: imported.length,
  excluded: exclusions,
  retrieved: '2026-09-23',
  sourceBankUpdated: '2026-09-17',
  captureFiles: captureManifest,
});
await writeFile(noticePath, JSON.stringify(notices, null, 2) + '\n');
console.log(`Imported ${imported.length}/${expectedSourceCount} CertSafari questions; excluded ${exclusions.length} existing prompts.`);
