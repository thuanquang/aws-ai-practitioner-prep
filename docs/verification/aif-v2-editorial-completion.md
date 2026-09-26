# AIF curriculum v2 editorial completion — 2026-09-26

The AIF curriculum contains 91 sessions targeted at 75 minutes each: 30 teaching/integration topics and 61 application continuations. The allocation includes reading, worked reasoning, independent changed scenarios, recall, the complete assigned bank and reflection. These are workload estimates; saving a careful attempt for another sitting remains appropriate. Full-length timed mocks are separate sessions.

All 960 original nonguided source IDs received an individual disposition after reading their prompts, options, supplied keys and associated explanation material. There are 266 corrected content versions, including ambiguous stems, misleading explanations, unsupported absolutes, service-availability changes and incomplete controls. This count does not mean 266 answer indices were wrong. The original bank remains intact for historical identities; corrected content uses a distinct version.

Three onboarding/study-habit questions are explicitly outside exam assessment. No AIF bank questions were mass-quarantined. The other 957 original questions, plus four reviewed original gap questions, are required: 961 unique primary assignments with no sample quota. The added questions address A2A versus MCP, user-delegated identity, parameter-level tool policy and numerical cost per completed task.

Teaching includes mechanisms and competing designs, 60 newly authored four-choice application/transfer scenarios, distinct written counterfactual briefs for the 61 continuations, and three substantial integration studios. The file contains six additional continuation briefs reserved for future workload adjustments. Continuation short checks intentionally revisit teaching and are labeled accordingly; they are not presented as unseen readiness evidence. No exact primary-bank question was deliberately copied into a worked preview.

The coverage ledger contains 69 granular objective rows derived from the current official AIF task guides. Each has explicit reviewed question evidence and a recorded editorial rationale in `aif-v2-coverage-review.json`. Evidence and sections are linked by stable IDs, not source tags or day numbers. `aif-v2-completion-checklist.json` lists every final session and every question, including section references, concepts, prerequisites, status, versions and sources.

Current AWS documentation was consulted for factual doubts and changed service behavior, including custom-model on-demand support, vector-store capabilities, Agents Classic, Clarify, A2I, Fraud Detector and Q Business availability, Model Dashboard account scope, SageMaker private invocation, Bedrock logging scope, privacy consent, AgentCore roles and guardrail limitations. Conceptual questions were independently reasoned from their full alternatives and teaching. An exam-guide link records scope; it does not assert that AWS publishes or endorses a bank answer key.

Independent editorial review inspected all 30 logical topics using stratified question/teaching fixtures and reviewed the three integration studios. It found further defects in precision interpretation, offline-model feasibility, sampling prerequisites, RAG indexing, federated privacy and A2I custom review. These were corrected. That second pass was not an independent rereview of every source-bank question; the exhaustive per-item pass is distributed across the authored review batches.

Final content validation:

- 964 of 964 disposition records reviewed; zero pending.
- 961 approved/corrected exam items required; three onboarding exclusions.
- 91 of 91 sessions editorially reviewed; all pacing totals equal 75 minutes.
- 69 of 69 objective rows reviewed with question evidence.
- 33 AIF placement, semantic alignment, preservation and workload tests passed.
- TypeScript check passed.
- `npm run verify:curriculum` reported zero AIF release issues.

This records content work and checks. Runtime migration, browser flows, deployment and live verification are recorded by the parent implementation task. The review is not AWS certification, a promise of an error-free bank or a prediction of passing from familiar questions.

To regenerate after an intentional content edit, run `aif-v2-assemble.ts`, then `aif-v2-pace.ts`, then the AIF tests and curriculum release gate, then `aif-v2-final-report.ts`. The final report is generated in a fresh process so it reads the materialized placements and pacing.
