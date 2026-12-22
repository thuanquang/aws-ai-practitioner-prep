# React track, agent-first: implementation plan

Spec: [2026-12-22-react-agent-first-design.md](2026-12-22-react-agent-first-design.md). Built in one session, inline. Commits happen when the learner asks.

**Goal:** a `/react` page that runs a 168-day agent-first React course: plan, by-hand exercises, review rounds, lessons, checkpoints, prompts and saved progress.

**Architecture:** course content is typed data in `src/lib/react/`, tested without a browser. One client component renders it and reuses the saved-progress hook, lesson view and styles of the other tracks. Progress sits in its own row of the existing table.

**Stack:** Next.js 16, React 19, TypeScript, zod, `tsx --test`, Playwright. Course code is checked against React 19.3, TypeScript 7.1, Vite 8.4, Vitest 5.1, Testing Library 16.3 and jest-dom 8.

## Files

| File | Job |
|---|---|
| `src/lib/react/types.ts` | Shapes of tasks, units, exercises, rounds, predictions, checkpoints |
| `src/lib/react/syllabus.ts` | Every concept, and the four the learner already knows |
| `src/lib/react/resources.ts` | Links used, links not used and why |
| `src/lib/react/plan-trial.ts`, `plan-core.ts`, `plan-later.ts`, `plan-catch-up.ts` | Days 1 to 14, days 15 to 56, weeks 9 to 24, catch-up days |
| `src/lib/react/plan.ts` | Joins them, phases, minutes, labels, ledger |
| `src/lib/react/exercises.ts`, `predictions.ts`, `rounds.ts` | Practice content with answers |
| `src/lib/react/lessons/` | Nine lessons in the shared lesson format |
| `src/lib/react/checkpoints.ts`, `prompts.ts`, `starter.ts` | Evidence and decisions, prompts to copy, the project setup |
| `src/lib/react/progress.ts` | Saved shape, cleaning, plan versions, pace, exercise schedule |
| `src/app/react/page.tsx`, `src/app/api/react/progress/route.ts` | Page and API |
| `src/components/React*.tsx`, `ReactCourse.module.css` | The page |
| `scripts/verify-react-course.ts` | Runs the React exercises, rounds and predictions in a throwaway project |
| `tests/react-course.test.ts`, `tests/fixtures/react-round-proofs.ts`, `tests/browser/react.spec.ts` | Tests |

Changed: `src/lib/workspace.ts`, the track selector in `CertificationStudio.tsx`, `InterviewPrep.tsx` and `FrenchCourse.tsx`, the two browser tests that list the selector's options, and `README.md`.

## Steps

- [x] Types, syllabus and resources
- [x] Trial, core, later and catch-up plans. Test: days without gaps, minutes match, nothing used before it is taught
- [x] Exercises, predictions and rounds. Test: solutions pass, wrong versions fail, planted bugs are real, predictions are run
- [x] Lessons, checkpoints, prompts, starter
- [x] Progress and API. Test: exercise schedule, pace, plan change, bad input
- [x] Page and selector. Browser test: tick, log, exercise, round, checkpoint, selector, 375 pixels
- [x] README, all checks, desktop and phone look

## Rules for the content

- A task states what to do, what to skip and when it is done. Minutes come from measured pages (about 120 words a minute for technical text) and video lengths.
- No em or en dashes. Short, plain English. C# comparisons where they help.
- A task's `since` is the plan version that added it. Raise `PLAN_VERSION` and set `since` when adding tasks; finished days then stay finished.
