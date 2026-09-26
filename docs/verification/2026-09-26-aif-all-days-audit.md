# AI Practitioner: all-day teaching and question-pairing audit

Date: 2026-09-26. Baseline: `b9c4581`. Scope: all 33 current teaching days, all 76 tutorial section bodies, current generated day membership, and representative question prompts and answer options from the shared bank pools. This is an editorial fit and prerequisite audit, **not an independent certification of all 960 existing answer keys**. No production content or question keys were changed by this audit.

## Finding

The course contains useful explanations, but its daily assessment boundaries do not follow those explanations. The mismatch is not limited to adjacent days. Introductory pages receive advanced service and metric questions; narrowly focused service pages inherit entire broad domains; appropriate questions are also missing from the days that actually teach them.

`buildDailyCurriculum()` groups chapter lessons in threes, then assigns every non-guided question whose single `lesson` tag appears in `dailyTopics`. Those tags are broad and sometimes classify a scenario by incidental wording rather than the capability needed to solve it. The precise `dailyQuestions` choices in `aif/daily.ts` no longer define the end bank: explained tutorials generate their own checks, while the end bank still expands the broad tags.

### Measured extent

- Existing bank: **960 questions**: 419 CloudCertPrep, 528 community mock, 13 original gap-fill questions.
- Tutorial checks: **228**, three for each of 76 lessons. Total track questions: 1,188.
- Across the 33 teaching days: **3,733 required question assignments**, including **3,505 assignments of those 960 existing-bank questions**. That is 3.65 assignments per existing-bank question on average, before retries or scheduled recall.
- Each teaching day is labelled 75 minutes. Its bank contains between **32 and 263 questions**. The lesson time cannot describe the full required workload.
- All 76 immediate tutorial checks offer three choices. The existing bank includes 114 multiple-answer, 29 ordering, and five matching questions. These formats need guided practice before the final bank begins.
- Current Day 8 and Day 9 share exactly the same **236 existing-bank questions**. Days 7 and 10 share 131; Days 3 and 17 share 181; Days 12 and 22 share 86; Days 29 and 33 share 80. Their generated tutorial checks differ, so these are identical existing-bank pools, not literally identical entire question-ID lists.

Counts below use `total / existing`: total required bank assignments, followed by the portion that is not a generated tutorial check. Existing includes the 13 original gap-fill items; it does not mean every item is externally sourced. Question IDs refer to the current bank, not official AWS exam questions.

## Audit of every teaching day

### 1. `intro-1` — orientation — 167 / 161

**Teaching:** defining an AI decision, reading requirements, using sources and the practice loop.

**Mismatch:** the `ml` tag adds 158 questions to three relevant orientation originals. `cloudcertprep:aif-q103` asks the learner to distinguish k-nearest neighbors, k-means, linear regression, and ARIMA; `cloudcertprep:aif-q170` asks which metric reduces false fraud alerts. Neither decision is taught here.

**Change:** make orientation an onboarding step or pair it only with its three originals. If it remains a full day, teach a substantive first objective. Do not use a comprehensive domain quiz as the first lesson's assessment.

### 2. `fundamentals-1` — AI families, suitability, language and vision — 167 / 158

**Teaching:** rules versus learned patterns, generation versus action, simple baseline, NLP/vision transformations and core service examples.

**Mismatch:** `cloudcertprep:aif-q027` requires selecting SageMaker Serverless Inference; `cloudcertprep:aif-q170` requires precision. These are in the same `ml` pool as appropriate suitability items such as `cloudcertprep:aif-q014` (exact probability calculation).

**Depth/change:** retain input/output and error-cost reasoning. Add realistic comparisons where two choices both use AI, but only one satisfies the constraint. Assign only AI-family, task-suitability and the actually taught language/vision questions; route deployment and metrics to their own later days.

### 3. `fundamentals-2` — prediction tasks, learning modes, neural learning — 190 / 181

**Teaching:** regression/classification/clustering, supervised/unsupervised/self-supervised/reinforcement learning, weights, loss, gradients, epochs and inference.

**Mismatch:** all 158 `ml` questions from Day 2 recur, plus 23 lifecycle questions. `cloudcertprep:aif-q103` needs algorithm-family discrimination that the abstract task definitions do not supply; `cloudcertprep:aif-q281` requires autoencoders for unlabeled anomaly detection, absent from these tutorials.

**Depth/change:** split task/learning selection from how training works if necessary. Teach an algorithm-to-task map with contrasting examples, including when k-NN versus k-means is appropriate. Give held-out exercises where labels, desired outputs or feedback change. Move later service and lifecycle questions to the point their prerequisites are taught.

### 4. `fundamentals-3` — activations, vocabulary, responsible-AI introduction — 263 / 254

**Teaching:** nonlinear activations; feature/label/parameter terminology; a first overview of responsible-AI dimensions.

**Mismatch:** this combines the whole 158-question ML pool and 96-question responsible pool. `cloudcertprep:aif-q001` asks about partial dependence plots, which the tutorials never name. `cloudcertprep:aif-q067` asks for a Guardrails-plus-CloudWatch control design, not merely a responsible-AI dimension.

**Depth/change:** put feature/model/training vocabulary before the lessons using it. Place activation detail with the neural-network explanation, with depth proportional to exam objectives. Teach responsibility as a bounded introduction here; defer explanation techniques and AWS control selection to fully taught days. Do not require the entire responsible bank after an overview.

### 5. `data-1` — preparation, roles and data types — 32 / 23

**Teaching:** EDA, wrangling, labels, features, data roles, structured/unstructured data, time series and modalities.

**Mismatch:** `community-mock:1.3-011` asks the difference between data drift and concept drift; `community-mock:3.4-013` asks which metric computes exact match. The `lifecycle` pool also contains `aif-day-glue-1`, a Glue Data Catalog question that is not taught here.

**Depth/change:** organize a messy dataset example: identify the target, inspect missing values, choose a transformation, and justify label quality. Pair data representation/preparation/role questions explicitly. Teach concept drift later and move the exact-match and Glue questions to their true objectives.

### 6. `data-2` — splits, fitting and leakage — 64 / 61

**Teaching:** train/validation/test roles, overfitting versus underfitting, leakage and time-respecting evaluation.

**Mismatch:** `cloudcertprep:aif-q142` asks F1; `cloudcertprep:aif-q380` asks cross-session agent memory; `cloudcertprep:aif-q164` asks RAG versus fine-tuning for changing inventory. All arrive through the `metrics` tag and are not prerequisites of data splitting.

**Depth/change:** keep the strong leakage examples and add several train/validation score patterns with plausible remedies. Pair split, leakage and generalization items from across the bank. Give metrics their own prerequisite-complete lesson, and reassign the memory and RAG items.

### 7. `genai-1` — foundation models, transformers and tokens — 140 / 131

**Teaching:** pretraining, broad task adaptation, transformer attention/architecture, context windows and token cost.

**Mismatch:** `community-mock:2.3-027` requires the AWS Neuron SDK; `community-mock:2.3-025` requires Trainium; `cloudcertprep:aif-q050` asks how a customized Bedrock model is served. Foundation-model vocabulary is insufficient for those product/deployment questions.

**Depth/change:** retain mechanistic token and attention explanations. Add a concrete context-budget exercise with input, evidence and reserved output. Introduce model classes required by the bank, with a generative-image mechanism where necessary. Place hardware, customization and serving items in the relevant AWS lessons instead of inheriting all `fm` and `cost` questions.

### 8. `genai-2` — embeddings, adaptation and model lifecycle — 245 / 236

**Teaching:** embedding compatibility, retrieval versus generation, prompting/RAG/fine-tuning/continued pretraining/distillation, curation and held-out evaluation.

**Mismatch:** `cloudcertprep:aif-q174` requires a Bedrock throughput-purchase decision; `cloudcertprep:aif-q085` requires knowing where the validation dataset is stored. The 97 `fm` plus 139 `customize` questions also introduce unrelated service selection.

**Depth/change:** this material is a useful foundation but spans multiple substantial decisions. Separate retrieval, adaptation choice, and training data/lifecycle. For each, teach one full mechanism and close alternatives, then assign every question testing that decision. Add examples where current facts require RAG while persistent output behavior may justify tuning; include cases needing both.

### 9. `genai-3` — managed versus hosted models and model selection — 242 / 236

**Teaching:** APIs versus open weights, license/control/operations tradeoffs, modality and location gates, representative evaluations.

**Mismatch:** exactly the same 236 existing-bank questions as Day 8. `cloudcertprep:aif-q019` asks prompt/completion fine-tuning data format, although today's actual decision is obtaining and selecting a model. Previously taught material can support recall, but repeating the whole pool does not establish a distinct daily goal.

**Depth/change:** use a candidate table with workload quality, latency, price, modality, license and operating responsibility. Require rejecting a tempting high-benchmark model for a hard constraint. Assign selection/hosting/license questions; schedule a small, visibly labelled review of adaptation separately.

### 10. `bedrock-1` — managed invocation, pricing and inference controls — 140 / 131

**Teaching:** Bedrock request flow, Converse versus model-specific requests, on-demand/batch/provisioned/routing tradeoffs, temperature/top-k/top-p/output limits.

**Mismatch:** repeats the complete Day 7 existing-bank pool. Meanwhile `community-mock:3.1-018` (top-p) is tagged `prompt` and is absent from the day that explicitly teaches sampling controls. `community-mock:2.3-027` (Neuron) remains present without instruction.

**Depth/change:** pair invocation/interface, commercial execution-mode, and sampling questions by actual concept. Add probability-candidate and pricing-workload examples, then similar-looking distractors that change one constraint. Put training/inference hardware in an explicit comparison lesson if retained as core exam coverage.

### 11. `bedrock-2` — prompting, injection and Knowledge Bases — 154 / 145

**Teaching:** prompt components and examples, output validation, untrusted input, chunk/embed/retrieve/generate, freshness and authorization.

**Mismatch:** `cloudcertprep:aif-q097` asks Stable Diffusion classifier-free guidance, unrelated to RAG despite its tag. `cloudcertprep:aif-q119` requires an action-taking agent, taught next day. `community-mock:3.2-034` distinguishes an output indicator from a stop sequence; the tutorial does not define the former term.

**Depth/change:** split prompt construction/security from the RAG pipeline. Teach prompt vocabulary used in the bank with an annotated prompt and show why prompting alone does not grant authority. For RAG, diagnose wrong chunk, stale index, unauthorized evidence and unsupported generation separately. Reassign image guidance and agent execution.

### 12. `bedrock-3` — agents, context, memory and orchestration — 95 / 86

**Teaching:** tool loop, authorization and approvals, AgentCore roles, context/memory, multi-agent patterns and MCP.

**Mismatch:** `agents` contains only three existing questions, one being the developer-tools original. Most of this day's existing bank is 83 `prompt` questions. The directly relevant `cloudcertprep:aif-q380` (memory, tagged `metrics`), `cloudcertprep:aif-q379` (multi-agent systems, `governance`), and `cloudcertprep:aif-q382` (managed agent runtime, `fm`) are all absent.

**Depth/change:** restore those exact agent questions to this lesson's sequence. Use a complete tool trace, with a wrong ID, denied permission, retry and stopping condition. Contrast workflow, agent, MCP and memory with realistic alternatives. This is meaningful core material; do not discard it merely because older broad tags undercount it.

### 13. `bedrock-4` — Flows, custom models and image generation — 151 / 142

**Teaching:** prompt/flow versioning, branching and rollback; customization/import; image editing and generation controls.

**Mismatch:** three unrelated learning jobs were grouped because they share a chapter. `community-mock:3.1-036`, the direct Bedrock Flows selection question, is tagged `prompt` and absent. `cloudcertprep:aif-q097`, the image-guidance question, is tagged `rag` and absent. Conversely, broad customization and generic agent questions dominate.

**Depth/change:** give workflow orchestration, model adaptation and image operations separate coherent homes. Add a mask/edit boundary example and a model-adaptation decision with explicit data/serving costs. Include all corresponding questions regardless of their current legacy tag.

### 14. `bedrock-5` — Guardrails, logs and evaluation — 44 / 35

**Teaching:** content/PII/grounding/rule checks, invocation logs versus CloudTrail versus CloudWatch, representative evaluations and judges.

**Mismatch:** `community-mock:3.4-003` asks BERTScore versus overlap metrics, taught only on Day 20. The logging question `cloudcertprep:aif-q061` is tagged `security` and absent; `cloudcertprep:aif-q124` is tagged `rag` and also absent.

**Depth/change:** separate evaluation from protection/operations, or move metric prerequisites earlier. Build a table of what each logging/control mechanism sees and cannot establish. Add a combined failure scenario: permission denied, harmful output, missing request content, or high latency require different controls. The logging item involving a storage class needs that prerequisite taught or its scope reviewed.

### 15. `vectors-1` — vector retrieval and datastore choice — 68 / 62

**Teaching:** compatible embeddings, exact/approximate neighbors, retrieval recall, keyword/semantic/hybrid search, filters and AWS store tradeoffs.

**Mismatch:** all 62 `rag` questions recur, including `cloudcertprep:aif-q097` (image guidance) and `cloudcertprep:aif-q124` (API audit retention). They do not test vector-store selection. Some true retrieval items first appeared before today's store-selection instruction.

**Depth/change:** place this alongside the RAG sequence. Add a small query-result set with relevance, exact IDs, permissions and a freshness change. Require explaining a store choice from existing data/query/operating constraints. Reassign unrelated tagged questions rather than treating them as retrieval prerequisites.

### 16. `partyrock-1` — no-code prototype — 183 / 180

**Teaching:** widgets, prompt chaining, prototype limitations and safe sample data.

**Mismatch:** one short tutorial receives all 83 `prompt` plus 97 `fm` questions. `community-mock:2.3-027` asks Neuron; `cloudcertprep:aif-q050` asks custom-model serving. Three original PartyRock questions are well matched, but they do not justify the remaining broad pool.

**Depth/change:** make PartyRock an embedded worked prototype or focused applied exercise in prompting. Pair its genuine platform/chaining/prototype-boundary questions. Do not create an apparent 183-question day around a small no-code demonstration.

### 17. `sagemaker-1` — ML workflow, features and no-code choices — 190 / 181

**Teaching:** prepare/train/evaluate/deploy/monitor; Ground Truth, Data Wrangler/Processing/Feature Store; Canvas versus JumpStart versus notebook environments.

**Mismatch:** identical existing-bank pool to Day 3. `community-mock:1.3-003`, which directly tests Feature Store for training-serving skew, is tagged `inference` and absent. `cloudcertprep:aif-q253` (Canvas) is tagged `services` and absent too.

**Depth/change:** pair the concrete SageMaker capabilities just taught, not all ML definitions. Include a pipeline diagram with feature values available at historical decision time and a product-selection task requiring one or two services. Move the basic task questions into explicit recall only.

### 18. `sagemaker-2` — training, inference and model operations — 41 / 32

**Teaching:** jobs/containers/artifacts, parameters versus hyperparameters, tuning budget, four inference modes, pipelines/registry/cards/monitoring.

**Mismatch:** inference questions are partly appropriate, but `cloudcertprep:aif-q006` (asynchronous inference) and `cloudcertprep:aif-q062` (batch transform) are tagged `services` and absent. `cloudcertprep:aif-q091` (Model Cards) is tagged `governance` and absent. The small count is not proof of good pairing.

**Depth/change:** separate training/tuning from serving/operations where workload warrants. Add payload, response-time, traffic-shape and idle-time constraints to inference cases. Pair every applicable inference question across `services`, `ml`, `cost` and `inference`, after the necessary distinctions are taught.

### 19. `sagemaker-3` — MLOps — 92 / 89

**Teaching:** reproducibility, experiment tracking, release gates, rollback, monitoring and retraining.

**Mismatch:** its 80 governance questions include `cloudcertprep:aif-q379` (multi-agent architecture) and `community-mock:5.2-003` (Lake Formation). The relevant `cloudcertprep:aif-q177` (infrastructure as code) is in `ml` and absent; IaC is also not explicitly taught in this tutorial.

**Depth/change:** teach code/data/model/configuration lineage with a reproducible run, CI/CD and IaC at the needed conceptual level. Use a broken-release diagnosis and rollback decision. Pair MLOps items, leaving organization-wide governance and lake permissions to their own objectives.

### 20. `metrics-1` — classification, regression and language metrics — 47 / 38

**Teaching:** actual numerical precision/recall/F1 and MAE/RMSE examples, AUC, IoU, ranking, BLEU/ROUGE/BERTScore/perplexity and judge caveats. These explanations already have more substance than a bare glossary and should be retained.

**Mismatch:** `cloudcertprep:aif-q380` (memory) and `cloudcertprep:aif-q176` (agent few-shot prompting) are included through `metrics`. Basic classification accuracy `cloudcertprep:aif-q004` is tagged `ml` and absent. BERTScore question `community-mock:3.4-003` is tagged `evaluate` and absent.

**Depth/change:** split classical model evaluation from generative evaluation if all genuinely relevant items create excessive work. Require calculating and interpreting outcomes, selecting a metric from harm costs, and explaining why the nearest competing metric is insufficient. Assign questions by evaluation target rather than occurrence of “accuracy” in their wording.

### 21. `metrics-2` — application evaluation and business value — 52 / 46

**Teaching:** retrieval versus generation failure, agent traces, representative tests, business versus technical outcomes, cost per resolved task and ROI.

**Mismatch:** repeats all 38 `metrics` questions plus eight `evaluate` questions, most already applicable to language scoring. `cloudcertprep:aif-q450` directly tests ROI but is tagged `fm` and absent. `cloudcertprep:aif-q282` tests conversion impact and is absent for the same reason.

**Depth/change:** pair business outcomes and whole-application diagnosis. Add a case where quality improves but correction effort eliminates savings, and a retrieval trace where the failure happens before generation. Keep repeated language metric questions visibly separate as review, with new application questions as today's required material.

### 22. `devtools-1` — developer and workplace assistants — 89 / 86

**Teaching:** development assistance, agentic coding, workplace information, modernization and review responsibilities.

**Mismatch:** identical existing-bank pool to the agents day, while `cloudcertprep:aif-q012` explicitly tests Q Developer code/reference/license tracking and is excluded because its tag is `services`. The 83 prompt questions are not a focused assessment of the tools taught here.

**Depth/change:** pair developer, workplace and modernization questions across all tags. Teach the capabilities named in eligible distractors, then require choosing by user's job, data source and required output. This can be a focused comparison section in a broader managed-AI day if its true bank is small.

### 23. `aiservices-1` — language, speech and vision services — 59 / 50

**Teaching:** Comprehend/Translate, Transcribe/Polly/Lex, Rekognition/Textract and multi-step input/output reasoning.

**Mismatch:** `services` starts with `cloudcertprep:aif-q006` and `cloudcertprep:aif-q062`, both SageMaker deployment-mode questions. It also contains the three Athena originals. Many directly relevant questions, such as `cloudcertprep:aif-q182` (Transcribe) and `cloudcertprep:aif-q068` (Textract), are instead in `ml` and absent.

**Depth/change:** retain the meaningful input/output explanation. Add realistic pipelines and adjacent-service distractors, including text already transcribed versus audio still needing transcription. Remap managed-service questions by specific capability; place SageMaker/Athena items elsewhere.

### 24. `aiservices-2` — recommendations, forecasting, search and service selection — 68 / 59

**Teaching:** recommendations and forecasting, fraud costs, enterprise search, code review versus profiling, broader input/output service choice.

**Mismatch:** repeats all 50 `services` questions from Day 23 and adds nine `inference` questions. `cloudcertprep:aif-q286` (Personalize) is tagged `ml` and absent; the bank's original Athena partitioning item is required although it does not test this day's service choice.

**Depth/change:** use a managed-service comparison lesson with multiple constraints and chained tasks, or split prediction/recommendations from enterprise/developer tools. Add recommendations versus forecasting versus search examples. Product availability notes should remain distinctions, not be treated as permission to omit required historical bank knowledge without review.

### 25. `responsible-1` — fair data, bias and legal risks — 105 / 96

**Teaching:** representation, subgroup error rates, statistical versus harmful bias, label audits, IP risks and meaningful human review.

**Mismatch:** the entire 96-question responsible pool includes `cloudcertprep:aif-q001` (partial dependence plots) and `community-mock:4.1-024` (AWS AI Service Cards), neither explained by these tutorials. The taxonomy question `cloudcertprep:aif-q057` asks sampling versus measurement/confirmation/observer bias, a sharper distinction than the current generic unequal-outcome example supplies.

**Depth/change:** retain subgroup arithmetic. Teach bias mechanisms with evidence sufficient to distinguish them, and show a before/after mitigation with limits. Separate fair-data decisions, explanation techniques, and transparency documentation. Add the named tools/terms only where they solve the stated learning objective; do not infer a bias cause solely from a disparity.

### 26. `responsible-2` — interpretability and explanations — 107 / 104

**Teaching:** interpretable structure versus feature attribution, audience-specific explanations, Model Cards and explanation/performance tradeoffs.

**Mismatch:** repeats all 96 responsible questions and adds eight evaluation questions, including translation metric `community-mock:3.4-002`. `cloudcertprep:aif-q001` is genuinely related here, but partial dependence plots are still never introduced. The broad transparency discussion does not distinguish Model Cards from AWS AI Service Cards.

**Depth/change:** teach a small explanation artifact: global feature relationship, local attribution, model-level documentation and managed-service documentation. Contrast what each can and cannot establish. Include human-centered explanation/appeal/undo scenarios already represented in the bank. Move generic translation scoring and bias-data items to their actual teaching days or labelled recall.

### 27. `security-1` — frameworks, ownership and injection — 59 / 50

**Teaching:** NIST/ISO and regulatory roles, Artifact, the security scoping matrix, prompt injection and permission boundaries.

**Mismatch:** `cloudcertprep:aif-q013` requires PrivateLink/VPC route knowledge taught only on Day 28; `cloudcertprep:aif-q104` requires KMS. Those are not established by naming shared responsibility. Conversely, some scoping/governance questions are in other pools.

**Depth/change:** teach identity, storage, encryption and network basics before AWS control-selection questions, especially for the learner without Cloud Practitioner. Pair standards/scoping items here and move tool-specific security until that foundation exists. Use attacker entry point → consequence → enforceable control exercises.

### 28. `security-2` — AWS controls, data protection and hallucination — 86 / 77

**Teaching:** IAM/KMS, private service access, audit/operations/discovery services, masking/pseudonymization/lineage, grounding and validation.

**Mismatch:** repeats the 50 security questions and 27 guardrail questions taught in several previous places. `cloudcertprep:aif-q179` requires federated learning, not covered anywhere in the tutorial bodies. `cloudcertprep:aif-q009` mentions SSE-S3 but offers a role/key-decrypt remedy; that premise warrants an independent factual review before making it a compulsory mastery gate.

**Depth/change:** split access/network/encryption from model-output protection if necessary. Teach a complete request/data path, define the AWS nouns inline, and distinguish identity permission, encryption, network route and content policy. For federated-learning/privacy items, add appropriate instruction or document why the source item is ineligible; do not silently force the learner to discover it through a wrong answer.

### 29. `security-3` — data and organizational governance — 83 / 80

**Teaching:** retention/residency, policy ownership/enforcement, review triggers and incident responsibilities.

**Mismatch:** the pool also includes `community-mock:2.1-009` (stop sequences), `cloudcertprep:aif-q379` (multi-agent systems), and `community-mock:5.2-003` (Lake Formation). Genuinely relevant items such as `community-mock:5.2-029` require distinguishing Config from Audit Manager; Audit Manager is not taught in the tutorial bodies. DataZone and data-mesh questions likewise need their concepts introduced if kept required.

**Depth/change:** separate organization/model governance from data-catalog/access governance. Teach evidence-producing service differences with a compliance-request scenario, not just a list of tools. Keep legal/standard descriptions scoped to recognition and responsibility, with current source checks when authoring.

### 30. `athena-1` — SQL over S3 — 53 / 50

**Teaching:** S3 objects, SQL/schema/catalog roles, partitioning and columnar scans, metadata versus stored rows, permissions.

**Mismatch:** exactly the same 50 existing `services` questions as Day 23. Only three original questions explicitly target Athena. `cloudcertprep:aif-q012` (Q Developer) and `cloudcertprep:aif-q205` (classification accuracy) illustrate the unrelated inherited pool.

**Depth/change:** merge Athena into a coherent data platform lesson with S3/Glue and the appropriate catalog prerequisites. Use a small file-layout/query example. Assign its three originals and every genuinely applicable existing question; do not inflate a narrow service lesson with generic AI-service questions.

### 31. `glue-1` — metadata, ETL and data quality — 109 / 103

**Teaching:** Catalog versus source records, crawlers and schema changes, ETL, visual recipes, data-quality checks and downstream meaning.

**Mismatch:** all lifecycle and governance questions bring `community-mock:3.4-013` (exact-match metric), `cloudcertprep:aif-q379` (multi-agent), and many non-data-platform objectives. `cloudcertprep:aif-q099`, a directly relevant question about assistance for Glue integration jobs, is tagged `fm` and excluded.

**Depth/change:** place alongside Athena and governed S3 access, with the sequence catalogue → prepare → validate → query. Include an example of a crawler's inferred schema being wrong and a quality gate rejecting valid-looking but unusable data. Explicitly map Glue/catalog/ETL items, rather than inheriting organizational governance.

### 32. `opensearch-1` — text/vector/hybrid search — 65 / 62

**Teaching:** index/document boundaries, full-text versus vector retrieval, embedding compatibility, hybrid search and access/freshness.

**Mismatch:** repeats the entire 62-question retrieval pool already used on Days 11 and 15, including unrelated image-guidance and audit-retention questions. The core vector content substantially overlaps Day 15's teaching as well.

**Depth/change:** consolidate into the retrieval sequence, or turn this into a distinct applied retrieval-diagnosis exercise using the earlier foundations. Give it only newly justified objectives and their questions. A separate page needs a new decision to learn, not just a different service heading over the same bank.

### 33. `lakeformation-1` — governed data lake access — 83 / 80

**Teaching:** storage/catalog/query separation, row/column permissions, bypass paths, tags and testing as the actual user.

**Mismatch:** exactly the same 80 existing governance questions as Day 29. `community-mock:5.2-003` and the two original Lake Formation questions fit; `community-mock:2.1-009` (stop sequence) and `cloudcertprep:aif-q377` (context engineering) do not. Late placement also means these data-access questions were required earlier without the focused explanation.

**Depth/change:** pair Lake Formation with the data-platform/control sequence before questions require it. Teach an example query showing row/column restrictions plus direct-S3 bypass. Move unrelated model-governance and context questions; retain all real data-lake/access items.

## Required redesign contract

1. **Start from the question's decision, not its existing broad tag.** Record each eligible question's tested concept, prerequisite concepts and intended teaching day. Audit options as well as the stem: knowing why the nearest alternative fails is part of the objective.
2. **All genuinely related questions remain required.** This audit does not recommend a 10–15-question cap. If a valid day's complete pool exceeds a reasonable sitting, split coherent learning objectives into more days or save resumable batches. Show the real remaining workload; do not call the complete session 75 minutes by counting teaching alone.
3. **Teach the whole eligible pool before assessing it.** Every required question needs a reachable explanation of its deciding fact, mechanism and necessary vocabulary. A question mentioning “AI,” “accuracy,” or “governance” is not automatically related to every day carrying that word.
4. **Distinguish new mastery from review.** Use one explicit first-teaching assignment per question and separately model intentional cumulative/retrieval practice. Some cross-topic questions should be owned by a later synthesis day after all prerequisites exist. Do not make neighboring days repeat the same large pool by accident.
5. **Increase practice difficulty through reasoning.** Preserve simple introductions, then add a worked example, a partially completed decision, and an independent scenario with plausible alternatives. Include multiple-answer, ordering and matching before the bank. Avoid making success depend on rejecting options like “remove the source policy” or “assume every response is correct.”
6. **Prove coverage and fit separately.** A mechanically complete mapping of all IDs is not evidence that lessons teach them. For every day, require a coverage map from each tested concept to lesson section/worked example; separately validate no required item has untaught prerequisites and no eligible question is orphaned.
7. **Keep source-quality exceptions explicit.** Imported questions are not official exam evidence. Review doubtful items such as `cloudcertprep:aif-q009` independently against current AWS sources; repair with provenance or mark ineligible with a reason. This audit has not established a corrected key. Do not teach a questionable source premise solely to make a quiz passable.

## Acceptance evidence for the rewritten AIF course

- A readable ordered day plan whose titles name the decision learned, not just “part 2 of 3.”
- Every eligible existing-bank question has a reviewed concept/prerequisite/owner assignment; guided checks remain distinguishable from bank coverage.
- Per-day reports expose full required counts, new versus intentional review counts, and overlap with adjacent days.
- The agent-memory, Q Developer, Feature Store, logging, F1/accuracy, business-value, Flows and image-guidance examples above land with the corresponding instruction.
- Metrics and other multi-step concepts include guided reasoning at comparable difficulty to their final questions.
- Wrong answers explain the deciding constraint and competing options, and link back to the exact teaching section.
- Final readiness is demonstrated through timed mixed-domain attempts and review of persistent concept weaknesses, rather than completion percentage alone. Repeated bank exposure should not be presented as an independent estimate of performance on unseen official questions.

## Inspected implementation sources

- `src/lib/certification/daily.ts`: generated days and topic-based bank matching.
- `src/lib/certification/aif/daily.ts`: legacy topics, curated checks and 13 original questions.
- `src/lib/certification/explained-course.ts`: tutorial-generated checks and replacement of daily check IDs.
- `src/lib/certification/aif/tutorials-foundations.ts` and `tutorials-applied.ts`: all 76 lesson section bodies.
- Runtime `tracks.aif.questions` and `questionById`: source counts, question kinds, per-day memberships, prompts and answer-option evidence.
- `src/lib/certification/daily-progress.ts` and `daily-bank.ts`: all assigned bank questions remain completion requirements and are presented in resumable batches.

This report establishes why an all-day redesign is needed and supplies concrete evidence for it. It is not the finished question-to-day manifest or a claim that the course is already exam-ready.
