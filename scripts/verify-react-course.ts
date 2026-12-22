/**
 * Proves the React course's code in a real project, built from the same commands and files the learner copies.
 * Every exercise solution passes its test and every listed mistake fails it. Every planted bug makes its own
 * proof fail, and the repaired code passes them all. The React predictions print what the course says.
 *
 *   npx tsx scripts/verify-react-course.ts [folder]
 *
 * The folder keeps the project, so a second run is faster. Without one, a temporary folder is used.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { exercises, withExports, wrongVersion } from '../src/lib/react/exercises';
import { predictions } from '../src/lib/react/predictions';
import { reviewRounds } from '../src/lib/react/rounds';
import { starterCommands, starterFiles } from '../src/lib/react/starter';
import { roundProofs } from '../tests/fixtures/react-round-proofs';

const parent = process.argv[2] ? resolve(process.argv[2]) : mkdtempSync(join(tmpdir(), 'react-course-'));
const app = join(parent, 'app');
const problems: string[] = [];
const run = (command: string, cwd: string) => execFileSync(command, { cwd, shell: true, stdio: 'inherit' });
const attempt = (command: string) => { const result = spawnSync(command, { cwd: app, shell: true, encoding: 'utf8' }); return `${result.stdout}\n${result.stderr}`; };
const write = (path: string, code: string) => { const file = join(app, path); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, code); };

mkdirSync(parent, { recursive: true });
if (!existsSync(join(app, 'node_modules', 'vitest'))) {
  run(starterCommands.create[0], parent);
  for (const command of [starterCommands.create[2], ...starterCommands.testing]) run(command, app);
}
for (const file of starterFiles) write(file.path, file.code);
rmSync(join(app, 'src', 'check'), { recursive: true, force: true });

/** Folder of each case, and what must happen to the tests in it. */
const expectations = new Map<string, 'pass' | 'some fail' | 'all fail'>();
const place = (folder: string, expected: 'pass' | 'some fail' | 'all fail', files: Record<string, string>) => {
  expectations.set(folder, expected);
  for (const [name, code] of Object.entries(files)) write(`src/check/${folder}/${name}`, code);
};
for (const exercise of exercises) {
  if (exercise.test) {
    const { test } = exercise;
    place(`${exercise.id}-solution`, 'pass', { [exercise.file]: withExports(exercise, exercise.solution), [test.file]: test.code });
    exercise.wrong.forEach((_, index) => place(`${exercise.id}-wrong-${index + 1}`, 'some fail',
      { [exercise.file]: withExports(exercise, wrongVersion(exercise, index)), [test.file]: test.code }));
  } else {
    const given = exercise.given!;
    place(`${exercise.id}-solution`, 'pass', { [exercise.file]: exercise.solution, [given.file]: given.code });
    exercise.wrong.forEach((_, index) => place(`${exercise.id}-wrong-${index + 1}`, 'some fail',
      { [exercise.file]: exercise.solution, [given.file]: wrongVersion(exercise, index) }));
  }
}
for (const round of reviewRounds) {
  const subject = (code: string) => round.language === 'js'
    ? `${code}\nexport { ${[...code.matchAll(/^(?:async )?function (\w+)/gmu)].map(match => match[1]).join(', ')} };\n` : code;
  const proof = { [`proof.test.${round.language === 'tsx' ? 'tsx' : round.language === 'ts' ? 'ts' : 'js'}`]: roundProofs[round.id] };
  place(`${round.id}-planted`, 'all fail', { [`subject.${round.language}`]: subject(round.code), ...proof });
  place(`${round.id}-fixed`, 'pass', { [`subject.${round.language}`]: subject(round.fixed), ...proof });
}
for (const prediction of predictions.filter(item => item.language === 'tsx')) place(`${prediction.id}-prediction`, 'pass', {
  'subject.tsx': prediction.code,
  'proof.test.tsx': `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import App from "./subject";
test("output", async () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  const { container } = render(<App />);
  for (let click = 0; click < ${prediction.clicks ?? 0}; click++) await userEvent.click(screen.getByRole("button"));
  const shown = ${prediction.shown === 'page' ? '[...container.querySelectorAll("p")].map((line) => line.textContent)' : 'log.mock.calls.map((line) => line.join(" "))'};
  void container;
  log.mockRestore();
  expect(shown).toEqual(${JSON.stringify(prediction.output)});
});
`,
});

type Report = { testResults: { name: string; message: string; assertionResults: { title: string; status: string }[] }[] };
attempt('npx vitest run src/check --reporter=json --outputFile=report.json');
const report = JSON.parse(readFileSync(join(app, 'report.json'), 'utf8')) as Report;
const typeErrors = attempt('npx tsc -b').split('\n').filter(line => /^src[\\/]/u.test(line)).map(line => line.replaceAll('\\', '/'));

const counts = { pass: 0, 'some fail': 0, 'all fail': 0 };
for (const [folder, expected] of expectations) {
  const suite = report.testResults.find(result => result.name.replaceAll('\\', '/').includes(`/src/check/${folder}/`));
  const errors = typeErrors.filter(line => line.startsWith(`src/check/${folder}/`) && !/\/proof\.test\./u.test(line));
  if (!suite || !suite.assertionResults.length) { problems.push(`${folder}: no tests ran. ${suite?.message ?? ''}`); continue; }
  const failed = suite.assertionResults.filter(result => result.status !== 'passed').map(result => result.title);
  if (expected === 'pass' && (failed.length || errors.length)) problems.push(`${folder}: should pass. ${failed.join(', ')} ${errors.join('\n')}\n${suite.message}`);
  if (expected === 'some fail' && !failed.length && !errors.length) problems.push(`${folder}: this mistake is not caught`);
  if (expected === 'all fail') {
    const passed = suite.assertionResults.filter(result => result.status === 'passed').map(result => result.title);
    if (passed.length) problems.push(`${folder}: planted bugs that are not real: ${passed.join(', ')}`);
    // The point of round 4 and the others: the type checker is happy with the planted code.
    if (errors.length) problems.push(`${folder}: does not compile\n${errors.join('\n')}`);
    const round = reviewRounds.find(item => `${item.id}-planted` === folder)!;
    const titles = suite.assertionResults.map(result => result.title).sort().join();
    if (titles !== round.bugs.map(bug => bug.id).sort().join()) problems.push(`${folder}: proofs ${titles} do not match the bugs`);
  }
  counts[expected]++;
}
const lint = attempt('npx oxlint src/check');
if (!/exhaustive-deps/u.test(lint)) problems.push('The linter does not report the missing dependency in round 8.');

console.log(`\nChecked in ${app}`);
console.log(`${counts.pass} right versions, ${counts['some fail']} mistakes and ${counts['all fail']} review rounds.`);
if (problems.length) { console.error(`\n${problems.length} problems:\n\n${problems.join('\n\n')}`); process.exit(1); }
console.log('Everything behaves as the course says.');
