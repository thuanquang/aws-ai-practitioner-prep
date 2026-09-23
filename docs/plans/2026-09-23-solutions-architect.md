# Solutions Architect Associate Implementation Plan

**Goal:** Add a complete SAA-C03 preparation track alongside AIF-C01, preserving the existing learning experience and saved data.

**Architecture:** A certification registry and React context supply exam-specific content to shared components. A state factory creates isolated validation and practice engines for each bank; API requests select an allowlisted track and separate database key. The existing AIF route and storage key remain compatible.

**Tech Stack:** Next.js, React, TypeScript, Zod, PostgreSQL; Node tests and browser smoke checks.

## 1. Verify and author content
- Verify the official SAA-C03 blueprint, timing, scoring and objectives from AWS.
- Add `src/lib/certification/saa/content.ts` and `course.ts`: comprehensive lessons, quick checks, objective mapping, reference library, practical exercises and a realistic study plan.
- Research reusable questions from the same reputable providers used by AIF; preserve licenses and provenance for any imports. Add original scenarios where needed, with documentation references and distractor explanations.

## 2. Share the app across certifications
- Add `types.ts`, `tracks.ts`, and `CertificationContext.tsx`.
- Refactor `state.ts` into a per-track factory, retaining AIF exports for compatibility. Test weighted mocks, four-domain balancing, cross-track rejection and progress retention.
- Update all Certification components to read their track's data and engine. Add certification navigation and `/certification/saa`.
- Make timing, labels, plans, references and handbook links track-specific.

## 3. Isolate saved work and coaching
- Extend progress, tutor and handbook API routes with validated track selection. Preserve the existing AIF database identity; use a deterministic independent SAA identity.
- Scope browser backup keys by endpoint and verify switching cannot mix progress.
- Ground SAA coaching in SAA questions and lessons; retain English/Vietnamese modes and mock restrictions.

## 4. Review and verify
- Validate unique question IDs, answer bounds, source URLs, objective coverage, lesson links and sufficient questions per mock domain.
- Run type checking, automated tests and production build.
- Exercise both tracks in a browser: navigation, course checks, practice, mock timer, bookmarks, save/reload and guide download.
- Update README with exact content counts, sources, access limits and how to switch tracks. Review content and integration independently before completion.

No Git repository exists in this extracted workspace, so changes are made in place without commits or worktrees.
