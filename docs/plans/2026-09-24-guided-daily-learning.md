# Guided Daily Learning Implementation Plan

> For Codex: execute the tasks in order, with a failing behavior test before production changes and a fresh verification run before completion.

**Goal:** Make a self-contained guided day the main learning flow for both certification tracks and the template for future courses.

**Architecture:** A track-neutral daily curriculum model holds stable day and concept IDs, lesson sections, worked examples, decisions, curated checks, and optional resources. The existing course lessons and question bank remain the source of explanations and optional practice. New progress fields save the current step and concept evidence without deleting legacy completion, answers, or notes. A shared React day player replaces the plan as the main home view; existing libraries remain accessible.

**Tech Stack:** Next.js 16, React 19, TypeScript, Zod, CSS modules, Node test runner, Playwright.

---

## Task 1: Curriculum contract and coverage

**Files:** Create `src/lib/certification/daily.ts`; create `tests/daily-curriculum.test.ts`; modify `src/lib/certification/types.ts` and `src/lib/certification/tracks.ts`.

1. Write failing tests asserting each track has stable, unique day IDs; every course lesson is assigned to one core day; ordinary day time estimates fit 60–90 minutes; all lesson and question references resolve; and mock days have the track's correct timer.
2. Run `npm test -- tests/daily-curriculum.test.ts`; confirm failure because the daily model is absent.
3. Implement typed day definitions and builders. Group related lesson sections into small days, then add review and timed mock days. Give each day a title, objective, lesson IDs, reference-topic IDs, optional resources, and assessed concepts. Keep the question source and provenance visible.
4. Run the focused and full unit suites. Adjust grouping based on coverage reports, not by silently dropping lessons.

## Task 2: Daily progress and backward compatibility

**Files:** Modify `src/lib/certification/state.ts`; create `tests/daily-progress.test.ts`; update any API validation affected by the schema.

1. Write failing tests for opening a day, saving the resume step, recording warm-up and decision answers, retrying a missed concept, passing all core concepts, and keeping legacy `days`, course checks, question notes, and bookmarks.
2. Run the focused test and confirm the specific missing behavior.
3. Add a version-tolerant `daily` record keyed by stable day ID, defaulting to empty for old progress. Keep legacy `days` separate and display its prior completion as historical evidence. Compute the next unfinished day from new completion while respecting old marks.
4. Validate progress through the existing API parser and rerun tests.

## Task 3: Guided day player

**Files:** Create `src/components/CertificationDay.tsx` and `CertificationDay.module.css`; modify `CertificationStudio.tsx` and its CSS; create `tests/browser/daily-learning.spec.ts`.

1. Write a browser test for the initial guided day, warm-up, lesson checks, exercise feedback, end check, completion, and reload resume. Confirm it fails on the current practice-first screen.
2. Implement a progress-based home view with one step in focus, accessible step navigation, a progress bar, visible duration and objective, and an `Explore further` section. Reuse the existing explanations and tutor where they fit; show built-in feedback first.
3. Put course, references, question bank, and resources under optional library navigation. Preserve existing standalone practice and mock flows.
4. Check 390px mobile width, keyboard focus, and reload behavior in the browser.

## Task 4: Author and review both daily curricula

**Files:** Create track content in `src/lib/certification/aif/daily.ts` and `src/lib/certification/saa/daily.ts` (or a shared data file where duplication is lower); update README and guide generation as appropriate.

1. Write content tests requiring a worked example, decision feedback, and end-check coverage for every ordinary day. Reject an end check whose question only shares a broad domain label.
2. Regroup the existing 76 AIF and 65 SAA course lessons into coherent 60–90 minute sessions. Author or adapt worked examples and interactive choices for each day. Manually review required question assignments, preferring the original/reviewed SAA source and well-explained AIF items; use alternate scenarios for retries where available.
3. Remove exam-countdown wording. Label full mock days as longer exceptions and place their review in the next session. Add a continuing daily practice session after the core curriculum.
4. Re-run content checks and inspect representative days from the beginning, middle, end, and both tracks in the browser.

## Task 5: Progress display and quality gates

**Files:** Modify `CertificationProgress.tsx`, relevant copy in `CertificationStudio.tsx`, and browser tests.

1. Write tests asserting the home view emphasizes explained concepts, weak areas, and the next practice, and that repeated mock questions and raw-score limitations are visible.
2. Implement those displays without deadline or streak pressure. Old completed days remain visible while new step states show what was not recorded previously.
3. Run `npm test`, `npm run typecheck`, `npm run build`, and `npm run test:browser`; read every failure, fix the root cause, and rerun the affected checks. Review the final diff and confirm no secrets or generated test artifacts are included.
