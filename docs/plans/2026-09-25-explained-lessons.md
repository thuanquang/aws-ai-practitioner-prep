# Explained lessons for both certifications

**Goal:** Replace assumed knowledge and compressed facts in all 141 existing lessons with teaching at the depth approved in the Day 2 example.

**Architecture:** Author lesson-specific tutorials keyed by existing lesson IDs. Share their renderer between Today and the course library, and include the same content in downloads. Keep saved lesson/day identities and previous completion marks. Daily questions explicitly belong to the lesson that teaches their concept; do not substitute a positional, unrelated check on retry.

**Baseline:** The learner has passed AI Practitioner, not Cloud Practitioner. SAA explains AWS infrastructure from first principles; AIF also defines its own concepts for learners using that course. Every lesson starts with a practical problem, explains terms when used, reasons through mechanisms and alternatives, works an example step by step, addresses a misconception, and checks transfer. Outside sources remain optional. Progress means getting better without a deadline.

## Tasks

1. Inventory both courses (65 SAA, 76 AIF lessons). Preserve lesson IDs and existing records. Establish a shared typed tutorial shape and completeness tests.
2. Author independent SAA, AIF foundations/generative AI, and AIF applied/security tutorial files. Use the parallel-agent skill for these non-overlapping content files; verify uncertain AWS facts against primary documentation. No generated generic padding.
3. Add the shared readable lesson renderer, inline sections, worked steps, misconception feedback, lesson-specific hints and optional source links. Use it in both Today and the library.
4. Bind diagnostic, design, end-check and retry questions to explicitly taught lessons. Keep original question-bank records valid. Ensure new daily checks survive save/reload and completion requires every taught concept.
5. Update the downloadable guide and future course authoring standards. Clearly show new checks on previously completed days without removing old completion.
6. Review every content entry for completeness and sample deeper causal explanations across both courses. Run unit tests, typecheck, production build and browser scenarios for Day 2, AIF, retry, reload, previous progress and mobile layout. Request independent spec and code review and fix findings.
7. Inspect and commit the complete scoped diff, fast-forward main, push, and confirm remote CI/deployment.

## Verification boundaries

Automated coverage tests prove that all lessons have tutorials and valid aligned questions; they do not prove good pedagogy. Editorial review must separately check explanations, jargon, reasoning and factual accuracy. Database integration requires its existing configured test database and is reported separately when unavailable.

## Implementation verification

All 65 SAA and 76 AIF lessons have authored tutorials. The app, lesson library and handbook share their teaching; 423 primary learning questions and three reviewed alternate questions keep separate saved identities. Incomplete legacy Day 2 steps and previous completions retain their records while revised checks remain unanswered.

Local verification: 28 unit tests passed, with the optional Postgres integration test skipped because its test database was not configured. All 11 browser scenarios passed, including Day 2 on a phone, aligned retry feedback, save/reload, previous completion and the shortened-day migration. Type checking and the production build passed. Independent specification and integration reviews reported no remaining blocking findings; pedagogical review was sampled, alongside complete structural coverage and author editorial passes.
