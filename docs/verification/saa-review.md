# SAA-C03 content and integration review

Reviewed on 2026-09-23.

## Course and scope

- The selected Andrew Brown/freeCodeCamp video is `c3Cn4xYfxJY`, duration 181,758 seconds. Its published chapter metadata is retained in `src/lib/certification/saa/video-source.json`.
- 65 original lessons follow 26 grouped sections. All 14 current exam tasks have a mapped teaching lesson independently of the final capstone.
- 26 reference topics, 28 study sessions and 95 source-library entries accompany the course.
- Publisher timestamps for DocumentDB and Keyspaces are out of sequence; these timestamps are not used as chapter links. The app does not claim to reproduce a verified transcript or every demonstration.
- Current-service notes distinguish the older recording from current AWS documentation, including Free Tier terms and service retirement or new-customer restrictions.

## Practice content

- 130 original questions: security 40, resilience 34, performance 30, cost 26.
- 20 MIT-licensed CloudCertPrep questions, with pinned upstream revision, original license, file hashes and documented editorial corrections. See the public SAA source notice and the repeatable import script.
- Correct keys, multiple-response cardinality, per-option rationales, unique IDs, lesson mappings and source references are checked automatically.
- Independent review replaced weak or unrelated distractors with plausible neighboring designs. Ambiguity fixes specify lowest-cost endpoint requirements, suitable thumbnail storage cost, adding rather than relocating NAT gateways, and coordinated refresh for a single hot cache key.
- Original practice is not AWS-authored, psychometrically calibrated or represented as live exam content. Use an unseen external official set for a final readiness check.

## Verification

- 16 automated checks pass, including an opt-in PostgreSQL integration test in a disposable local database. No learner progress is changed by that test.
- 3 browser checks pass: track switching with pending saves; course checks and day-28 completion; guide download; practice answers, notes and bookmarks; mock timing across refresh; hidden coaching during mocks; small-bank protection; and mobile navigation.
- Production build and TypeScript compilation pass.
- HTTP source availability is recorded separately in `saa-source-links.json`. A successful HTTP response is not a factual audit; original answer keys were also reviewed against AWS references.
- Existing AIF bank remains 947 questions. Its legacy endpoint and database key are retained. SAA uses its own database identity, validation and browser-draft key.
- Live AI responses were not tested because no OpenAI API key is configured locally; track selection and cross-track context rejection are tested. The optional coach retains the existing configuration flow.
