# Independent AIF instructional alignment review

This second pass inspected an explicit sample across all 30 logical units after the whole-bank authoring pass. It is separate from the per-ID review of the assigned imported positions 740–839, which read 100 complete items and authored 99 new records because one already had a reviewed record. That assigned batch introduced 38 corrections; it did not quarantine unreviewed material.

For the independent pass, the reviewer read each selected question's complete prompt, options, corrected key/explanation and **exact cited teaching section**, then solved the choice and rejected alternatives. The fixtures use both CloudCertPrep and community sources, and the three integration checkpoints received a complete narrative/check/practice/transfer read-through. These checkpoints deliberately use substantial written design studios rather than a new primary bank.

| Logical unit | Independently inspected fixture |
|---|---|
| Suitability | `cloudcertprep:aif-q014`: exact arithmetic versus learned approximation |
| Learning | `cloudcertprep:aif-q103`: labeled neighbor classification versus clustering, numeric regression and time series |
| Data | `community-mock:1.3-031`: reserve splits before fitting learned preprocessing |
| Lifecycle | `cloudcertprep:aif-q116`: establish constraints at framing and review throughout |
| Metrics | `cloudcertprep:aif-q170`: precision, recall constraint and absolute review burden |
| Generalization | `cloudcertprep:aif-q044`: evidence for overfitting before choosing more representative data |
| Platforms | `cloudcertprep:aif-q033`: curated model starting point versus running endpoint |
| Prediction checkpoint | All three checks plus clinic no-show studio, timing leakage, confusion counts and changed intervention costs |
| Foundation models | `cloudcertprep:aif-q018`: multimodal embeddings versus content generation |
| Model selection | `cloudcertprep:aif-q348`: actual memory/connectivity feasibility rather than a universal model-family rule |
| Prompting | `cloudcertprep:aif-q005`: instructions versus temperature/top-k sampling |
| Context | `cloudcertprep:aif-q137`: supplied conversation context versus logging and serving capacity |
| Retrieval | `cloudcertprep:aif-q459`: ingest, embed, store, query and re-synchronize |
| Retrieval quality | `cloudcertprep:aif-q164`: current evidence versus historical training snapshots |
| Customization | `cloudcertprep:aif-q050`: eligible on-demand or provisioned custom serving |
| Agents | `cloudcertprep:aif-q241`: existing-customer A2I, application confidence rules and explicit human-loop start |
| Agent tooling | `cloudcertprep:aif-q382`: execution infrastructure versus memory, search and speech |
| Generative evaluation | `cloudcertprep:aif-q102`: supported BERTScore summary comparison |
| Capacity | `community-mock:2.3-026`: Inferentia purpose without falsely excluding Trainium inference |
| Assistant checkpoint | All checks plus leave-policy studio, entitlement boundaries, confirmation, idempotency and memory freshness |
| SageMaker | `cloudcertprep:aif-q006`: large asynchronous payloads versus synchronous or bulk scoring |
| Managed services | `cloudcertprep:aif-q130`: recognition and synthesis are both needed for spoken interaction |
| Data governance | `cloudcertprep:aif-q179`: federated raw-data placement without a privacy/compliance guarantee |
| Responsibility | `cloudcertprep:aif-q057`: established sampling defect versus inferring a cause from disparities alone |
| Explainability | `cloudcertprep:aif-q003`: an explicit branch-path requirement distinguishes trees from other interpretable models |
| Guardrails | `cloudcertprep:aif-q067`: runtime sensitive filtering/intervention evidence versus S3 discovery and model monitoring |
| Access | `cloudcertprep:aif-q009`: SSE-S3 has no customer KMS grant; the corrected SSE-KMS scenario establishes missing key authorization |
| Threats | `cloudcertprep:aif-q078`: retire contaminated weights and rebuild, without claiming zero leakage |
| Governance | `cloudcertprep:aif-q124`: logging, retention and storage class are separate decisions |
| Capstone | All checks plus insurer release studio: costs per successful outcome, wrongful denials, authorization, location, audit evidence and appeal |

An additional full fixture, `community-mock:2.3-040`, rejects a Trainium option because of its unsupported universal lowest-cost claim rather than falsely teaching that Trainium cannot perform inference.

Current primary-source spot checks support the capability boundaries: [Bedrock custom serving](https://docs.aws.amazon.com/bedrock/latest/userguide/model-customization-use.html), [Trainium inference support](https://docs.aws.amazon.com/dlami/latest/devguide/trainium.html), [SageMaker asynchronous limits](https://docs.aws.amazon.com/sagemaker/latest/dg/async-inference.html), [A2I custom workflow and availability](https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-task-types-custom.html), [Clarify availability](https://docs.aws.amazon.com/sagemaker/latest/dg/clarify-availability-change.html), [sensitive-filter scope](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-sensitive-filters.html), and [Automated Reasoning application actions](https://docs.aws.amazon.com/bedrock/latest/userguide/integrate-automated-reasoning-checks.html). The [scikit-learn primary guidance on leakage](https://scikit-learn.org/stable/common_pitfalls.html) explains the general learned-preprocessing boundary independently of the bank's ordering key.

## Deficits found and communicated to the author

- The offline/memory item cited a general candidate comparison with no local-runtime discussion. Add actual feasibility and compact-model caveats.
- A prompt instruction question required rejecting sampling settings before the later parameter lesson; introduce those distinctions at the cited section.
- The RAG ordering item cited only parsing/chunking/embedding. Cite the full storage/query sequence and remove the explanation that indexing happens only once.
- The privacy-filter item required rejecting Macie and Model Monitor without teaching those contrasts before the later access unit. Add the actual S3/runtime/monitoring boundaries.
- The precision item overstated the relationship between a ratio and absolute false-positive volume. Qualify the objective and retain the recall constraint.
- Existing-customer and application-trigger boundaries must appear in the A2I assessment, not just a later availability note.
- Federated-learning phrasing must describe reduced central raw-data movement without implying a privacy/compliance guarantee.
- Checkpoint case data and arithmetic are substantial; remove joined words/numbers and replace unrelated multiple-choice distractors with plausible competing mechanisms.

## Verification and limits

`tests/aif-instructional-alignment.test.ts` contains 30 independently authored tests: 27 question/cited-section fixtures, the three-unit checkpoint check, a current-capability repair check, and a statistical/operational constraint check. The first run passed 27 and failed three real preparation/constraint gaps; those failures were sent to the author for correction rather than weakening the fixtures.

After the author repaired the cited preparation, assessment constraints and service-availability wording, the independent suite passed **30/30**. The combined run of that suite, `aif-saa-editorial.test.ts` and `saa-curriculum-v2.test.ts` passed **41/41**. TypeScript checking also passed during this review. The reported deficits above are resolved in the assembled content; they are retained here as evidence of what the independent pass actually found.

The suite tests decisive teaching, corrected requirements and distractor distinctions. It does not derive expected placement from tags, nor merely repeat the production matching algorithm. Text assertions preserve necessary semantic boundaries; they do not establish psychometric exam difficulty or guarantee that every learner finishes in 75 minutes. The full-bank disposition checklist remains the evidence for every-item coverage; this independent sample is a second check rather than a second claim to have revalidated the entire AIF bank.
