# Curriculum redesign execution ledger

Baseline: `b9c4581`. Working branch: `feature/curriculum-redesign`.

The six original planning/audit documents are preserved. This file records implementation evidence, not approval to publish unfinished material.

## Release checklist

- [x] Inspect Git state and preserve the six uncommitted documents.
- [x] Read the redesign proposal, both SAA audits, AIF audit, machine inventories and authoring rules.
- [x] Baseline tests: 39 passing, 1 database integration test skipped.
- [x] Define explicit versioned units and per-question disposition contract.
- [x] Implement explicit assignment adapter, preserved historical question identities, correction revisions, and release audit.
- [x] Regression fixtures reject recovery/retrieval/endpoint conflation, duplicate ownership, missing coverage, untaught prerequisites and missing source/section evidence.
- [x] Editorial review of every SAA unit (see `saa-v2-*` ledger and `saa/curriculum-*` records).
- [x] Editorial review of every AIF unit (see `aif-v2-*` ledger and `aif/curriculum-*` records).
- [x] Every one of 781 existing SAA bank IDs individually reviewed and explicitly disposed.
- [x] Every one of 960 existing AIF bank IDs individually reviewed and explicitly disposed.
- [x] All retained answer keys validated; corrections/quarantines carry official evidence.
- [x] Each required question solved from its cited teaching, including plausible distractors.
- [x] Official task/knowledge/skill coverage complete; genuine gaps filled with reviewed original scenarios.
- [x] Workload measured from teaching and all assigned questions; oversized boundaries reconsidered.
- [x] Stable-identity migration preserves notes, bookmarks, answers, active sessions and historical completion.
- [x] Full banks resumable; completion remains separate from first-attempt evidence.
- [x] Mixed scenarios, two timed mocks, full mistake/flag review and delayed recall verified.
- [x] Local unit tests (122 passing), TypeScript and production build pass.
- [x] Database integration test passes in disposable PostgreSQL CI (local virtualization unavailable).
- [x] Chrome browser flows, interruption, reload, track isolation and Markdown/math verified with isolated progress.
- [x] Independent specification and code review; findings repaired.
- [x] Commit and push completed implementation.
- [x] Vercel production commit matches pushed commit; live Chrome verification records evidence without changing real study answers.

## Integrity rules

A pending item is unfinished work, not a quarantine. Generated inventories, source-tag/keyword guesses, structural checks and passing tests cannot establish editorial sufficiency. `curriculumIssues` must be empty before a curriculum is declared release-ready. Individual unit and question records retain separate factual, placement and teaching review states. Production evidence is recorded below; per-item review records remain the authoritative scope ledger.

## Final implementation evidence

- SAA: all 781 existing bank questions individually reviewed; 14 new original questions; 787 required items and eight specifically quarantined items; 85 ordinary 75-minute learning/application sessions.
- AIF: all 960 existing bank questions individually reviewed; four new originals; 961 required items and three onboarding exclusions; 91 ordinary 75-minute learning/application sessions.
- Both course release gates report zero issues. Per-session totals include the complete assigned bank, mechanisms, independent application, retrieval and reflection. Timings are estimates, with saved progress across sittings; full mocks remain separate at 130/90 minutes.
- Final local test run: 122 passed, zero failed, one database integration test skipped. Final production build and TypeScript compilation passed. Real Google Chrome browser suite: 22 passed, including mobile, Markdown/math, interruption/reload, mixed checkpoint repair, delayed recall, mock deadlines and repeated all-mistake reviews.
- Read-only production migration verification preserved all fetched records and historical sessions through migration and storage round-trip. Only counts were written to `2026-09-26-production-migration.json`; real progress was never PUT during verification.
- GitHub CI runs the API integration test against a disposable PostgreSQL 16 service before deployment approval. Deployment and live verification will use the user's requested Chrome plugin, with no local CLI deployment.
- Independent editorial fixtures covered all 30 logical AIF topics and found/repaired real missing distinctions; that second pass was not another exhaustive review of every item. Readiness targets are internal practice signals, not calibrated pass predictions.

## Production release evidence

- Implementation commit `d1933f699fe1703d8389076dc163b8cf4d453c41` was committed and pushed on `feature/curriculum-redesign`.
- [GitHub CI run 36252450374](https://github.com/thuanquang/aws-ai-practitioner-prep/actions/runs/36252450374) passed all 123 tests with zero skips, including disposable PostgreSQL persistence, track isolation, frozen answer keys, compact storage round-trip and stale-write rejection. The build, curriculum gates and all 22 browser tests passed.
- Using the explicitly requested Chrome plugin, promoted the preview through Vercel's **Promote to Production** UI. Production rebuilt with production environment settings and became Ready at [deployment HCxLAsbhoz2NAr7uAzEC1a4w45j5](https://vercel.com/quangs-projects-ebc0d90a/aws-ai-practitioner-prep/HCxLAsbhoz2NAr7uAzEC1a4w45j5), serving the production domain and the exact implementation SHA. No local deployment command was used.
- Live Chrome verified both course overviews, 75-minute pacing, browsing the last SAA/AIF learning sessions, separate 130/90-minute mock introductions, preserved historical completion, and readiness disclosures distinguishing familiarity from independent evidence.
- Chrome network inspection showed only GET requests to the progress API and successful 200 responses. SAA remained revision 344 with six historical runs and 39 records; AIF remained revision 217 with one historical run and 65 records, matching the pre-release read-only migration inventory. No real study answers or progress were changed.
- Live inspection found two misleading presentation labels: the practice selector counted archived library content, and a standalone integration session said “all 0” bank questions. Both are corrected in the follow-up release. A regression first failed on 1731 versus 961, then passed for both courses and verified zero study writes. Both targeted Chrome tests passed. The follow-up build and full CI/deployment checks are repeated for the resulting release commit.
