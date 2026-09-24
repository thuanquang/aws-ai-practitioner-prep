import { CHECKED, domains, examNotes, lessons, resources, roadmap, sources, type SourceKey } from "./content";
/** Archived two-week research handbook. The download route serves the guided track handbook. */
export function handbookMarkdown(){
  const keys=Object.keys(sources) as SourceKey[];
  const cite=(key:SourceKey)=>`[^${keys.indexOf(key)+1}]`;
  const ref=(key:SourceKey)=>`[${sources[key].title}](${sources[key].url})`;
  return `# AWS AI Practitioner: two-week preparation handbook

Research checked ${CHECKED}. Target: **AWS Certified AI Practitioner (AIF-C01)**. This handbook assumes practical software and applied-AI experience, but beginner-level AWS knowledge. It is a learning plan and practice companion, not an AWS publication or a guarantee of passing.

## Recommended approach

Spend roughly **32-36 focused hours over two weeks**, including practice review, rather than rushing through several courses. This is a planning estimate based on the proposed schedule, not an observed pass-rate claim. Your advantage is recognizing real product problems, APIs, data stores, model integration and tool-using agents. Your gap is knowing which AWS service solves each problem, its boundaries, and how governance and evaluation affect a design.

Anchor new ideas in things you already know: a spam or scam classifier for classification, precision/recall and fine-tuning; a chatbot or tool-using assistant for retrieval, context and evaluation; and any product you care about for customer value and cost. Treat AWS service names as topics to learn, not as knowledge you are assumed to have.

### Which AWS certificate?

| Credential | What it validates | Fit for this sprint |
|---|---|---|
| AI Practitioner, AIF-C01 | Foundational AI/ML/GenAI concepts and AWS service selection | Recommended |
| Cloud Practitioner, CLF-C02 | Broad cloud knowledge, much less AI depth | Learn its relevant basics; do not make another exam a prerequisite |
| Solutions Architect Associate, SAA-C03 | Designing distributed AWS solutions | A strong next step for broader AWS architecture; requires a broader plan |
| Machine Learning Engineer Associate | Building and operating ML systems | Not a good two-week beginner AWS target |
| Generative AI Developer Professional, AIP-C01 | Advanced implementation of production GenAI applications | Save for substantial hands-on AWS experience |
| AI Business Strategist, AIB-C01 | Business judgment and AI adoption, rather than AWS service knowledge | A different objective, not the technical AI foundation requested |

AWS identifies these as different certification levels and purposes.${cite("catalog")}${cite("exam")} As of the research date, MLA-C02 beta registration is open, beta delivery starts September 29, 2026, and September 28 is the last day for MLA-C01 in English. That transition makes an impulsive two-week MLA sprint especially unattractive; it is not an AIF-C01 deadline.${cite("mla")}

For the early-career SA application, AIF-C01 can support a credible learning narrative. It does not prove architecture experience or replace networking, Linux, security fundamentals, customer discovery, tradeoffs, communication and behavioral stories. This is a fit judgment, not a claim that AWS recruiters require the credential.

## Exam facts and booking

${examNotes.slice(1,7).map(x=>x+"\n").join("\n")}

Format/scoring: ${ref("guide")}. Price, language, delivery and validity: ${ref("exam")}. Accommodations and appointment rules: ${ref("policies")}. Results and retake rules: ${ref("after")}.

| Domain | Weight of scored exam | Questions in this app's 65-question mock |
|---|---:|---:|
${domains.map(d=>`| ${d.name} | ${d.weight}% | ${d.mock} |`).join("\n")}

The simulated allocation rounds the weights over all 65 practice questions; AWS applies published weights to its scored content. The app scores every practice item, with no artificial unscored pool. It is intentionally a transparent raw score, not a fake 100-1,000 conversion.${cite("guide")}

Book through the link on the official certification page. Check the actual appointment's date, time zone, ID rules and approved accommodation rather than inferring a local HCMC slot is available. No seat availability, voucher entitlement or promotional discount has been verified for your account. If taking the exam remotely, run Pearson VUE's current system check and prepare the approved room/device setup. A testing center can reduce home-network and room uncertainty if a convenient slot exists.

## The learning stack, without resource overload

**Free route:** the current exam guide + Skill Builder's free prep content and official question set + selected chapters from Andrew Brown's free video + the public AWS practice PDF + Tutorials Dojo's free sampler + an unused free ExamPro exam where available. Use this app for daily sourced and original practice with explanations. The older video and public PDF need the 2026 update supplement below.${cite("prep")}${cite("video")}${cite("pdf")}${cite("td")}${cite("ephelp")}

**Best first paid addition:** one month of AWS Skill Builder, currently advertised at USD 29/month, for the official full-length practice exam and guided labs. It renews unless cancelled. Access and pricing can change, so confirm the actual subscription. AWS develops this material, making it the strongest provenance match; no independently measured prediction of your live score is available.${cite("digital")}${cite("prep")}

**Optional extra question bank:** Tutorials Dojo (USD 14.99 listed when checked) OR Maarek/Singh on Udemy (260 questions across four exams; variable regional/promotion price). One extra is sufficient for this sprint. Multiple modes may reuse a vendor's same questions, so do not count modes as independent banks. Treat vendor pass guarantees and claims of being closest to the exam as marketing, not evidence.${cite("tdp")}${cite("udemy")}

Use 45-60 minutes of targeted learning, 30-45 minutes of closed-book questions, and 30-45 minutes of reviewing the reasoning. Spend the remaining time on recall or a small demonstration. A correct guess still belongs on the error list. Record the decisive clue, your mistaken assumption, and the reusable distinction. Revisit errors the next day and a few days later. This schedule is a recommended study method, not an AWS requirement.

## Fourteen days

${roadmap.map(d=>`### Day ${d.day}: ${d.title}\n\nBudget: ${d.minutes} minutes.\n\n${d.tasks.map((t,i)=>`${i+1}. ${t}`).join("\n")}\n\nReadiness check: ${d.check}\n\n${d.topics.length?"Included lessons: "+d.topics.map(id=>lessons.find(l=>l.id===id)?.title).join(", ")+".\n\n":""}Resources: ${d.refs.map(ref).join("; ")}.`).join("\n\n")}

## Concepts, explained from first principles

${lessons.map(l=>`### ${l.title}\n\n${l.body.join("\n\n")}\n\n${l.flow?"```mermaid\nflowchart LR\n"+l.flow.map((step,i)=>`  N${i}["${step.replaceAll('"',"'")}"]`).join("\n")+"\n"+l.flow.slice(1).map((_,i)=>`  N${i} --> N${i+1}`).join("\n")+"\n```\n\n":""}**Example:** ${l.example}\n\n**Common trap:** ${l.trap}\n\nSources: ${l.refs.map(k=>ref(k)+cite(k)).join("; ")}.`).join("\n\n")}

## Small demonstrations that earn their study time

No big AWS rebuild is needed. Use public or synthetic data only. These are learning exercises, not résumé achievements until you actually perform and understand them.

1. **Grounding, 20 minutes.** Create a fictional five-line return policy. Ask a model a question whose answer is missing. Then supply the policy and require an evidence-bound answer with an abstention when unsupported. Compare the outputs against the actual lines. This demonstrates grounding, not a complete vector RAG implementation.
2. **Few-shot vs zero-shot, 20 minutes.** Classify ten invented alerts into three categories. First give definitions only; then add three examples. Keep the test messages unchanged. Compare category accuracy and format consistency. Supplying examples in context is not fine-tuning.
3. **Model evaluation, 30 minutes.** Build ten cases for a report assistant: ordinary, ambiguous, insufficient evidence, unauthorized evidence, malicious instructions, Vietnamese phrasing and malformed tool results. Grade evidence support, task completion and harmful claims separately. More polished prose should not hide unsupported facts.
4. **IAM and service roles, 30 minutes.** Draw an application reading one data source and invoking a model. Write who needs access, which operations are allowed, and which are denied. If using a provided AWS training sandbox, inspect the role and relevant service rather than granting broad administrator rights.
5. **Optional Bedrock lab, 30-45 minutes.** Prefer a guided Skill Builder sandbox. Compare a simple prompt and a grounded prompt on a supported model. Note what service the call reaches, what data leaves the app, how access is authorized and how usage is charged. Stop and clean up the resources after the exercise. Free course access does not imply unlimited free AWS production usage.${cite("bedrock")}${cite("price")}

If you have only **one hour per day**, two weeks is likely too compressed to deeply learn your AWS gaps and review multiple mocks. Keep the same order, drop optional implementation, and extend the exam date based on readiness. If you have more time, invest it in explaining distractors and unfamiliar service boundaries rather than memorizing more leaked-looking material.

## Mock-exam strategy and readiness

${examNotes.slice(7,9).join("\n\n")}

The website includes **947 questions**: 419 from CloudCertPrep and 528 from AWS AI Practitioner Exam Mock, both distributed under MIT licenses. Source links and license notices accompany every question. The combined bank includes single-answer, multiple-response, ordering and matching items; individual sources may not include every format. Mocks contain 65 unique questions per session with approximate exam domain weights. Questions can recur across sessions; previously attempted counts make that visible.${cite("cloudsource")}${cite("mockrepo")}

Start with a five-question sample, then choose a source, domain, unseen questions, missed questions or bookmarks. The question library supports search, saved questions and private notes. **Coverage** counts distinct questions answered and reviewed; **mastery** means at least two consecutive correct attempts in separate sessions, and resets after a mistake; **accuracy** is correct answers divided by all reviewed attempts. Unanswered items do not inflate coverage, but count as wrong in a submitted mock. These are study indicators, not a prediction of your AWS score. Question-level progress is retained independently of the latest 60 session summaries.

Guided practice offers AI hints before you check an answer, then explanations, lessons and a back-and-forth AI coach. Ask it to simplify a concept, compare alternatives, inspect your reasoning or quiz you. English and Vietnamese are supported; the latest 16 messages per question are saved. Timed mocks hide coaching until submission, keep time across refreshes, and treat unanswered or incomplete items as incorrect. The app saves practice state in the existing private prep database; it is not an authenticated multi-user exam service. AI coaching sends the curated guide, your learning context, the current question, answer and recent discussion to OpenAI only when you ask. AI can make mistakes; verify uncertain claims against the linked AWS sources.

For each scenario: identify the business goal; underline the hard constraint; decide whether the problem is data, model, retrieval, security or operations; eliminate choices that solve a different problem; choose the least complex option meeting every constraint. This is a reasoning routine, not a universal keyword trick. On matching/ordering questions, verify the complete set or sequence. A partial match earns no credit under the current guide.${cite("guide")}

Use the 90-minute limit first. One workable pacing target is a first pass around 65-70 minutes and the remaining time for flagged items, but adjust to question mix. Do not spend five minutes defending an uncertain service name. Select the best supported answer, flag it and return. Do not infer that a strange question is unscored; you cannot identify those items.

## Public authentic samples and all useful resource links found

${examNotes[9]}

The **public AWS-hosted PDF** is the clearest no-login official sample found. It is an 88-page 2025 presentation containing an Official Practice Question Set, not 88 exams or a published live exam. The current Skill Builder official question set and full practice exam are separate access paths; content may overlap, so do not assume each is unseen.${cite("pdf")}${cite("prep")}

${resources.map(r=>`### ${sources[r.key].title}\n\n${ref(r.key)}\n\nAccess: ${r.access}. Classification: ${r.group}.\n\n${r.note}`).join("\n\n")}

### Quality checks and limits

- **Digital Cloud Training:** the public sample using a roughly 1 GB payload and up-to-hour processing marks real-time inference, whereas AWS explicitly describes those limits for asynchronous inference. Its exam table also lists older question formats and a raw 70% pass mark. Prefer the AWS documentation when they conflict. This is a specific observed issue, not a judgment that every paid question is wrong.${cite("dct")}${cite("async")}
- **Whizlabs:** the public page gives inconsistent exam/question quantities and an update date before the current guide revision. Its downloadable cheat sheet mentions the old beta. Use samples selectively and verify newer objectives rather than treating counts or freshness claims as settled.${cite("whiz")}
- **Community banks:** the imported counts come from parsing pinned source revisions, with license notices and source-file checksums retained. The 947 questions preserve the publishers' answer keys; they have not been independently audited item by item. An open license is not AWS endorsement or evidence that every answer is correct and current. Other linked banks remain external resources.${cite("cloudsource")}${cite("mockrepo")}
- **Skill Builder:** the official catalogue page is publicly reachable, but the course internals are sign-in/subscription gated. The plan does not claim to have taken the paid practice exam or reviewed its full question bank.
- **Video courses:** chapter/topic coverage was researched, but no claim is made to have watched every hour. Andrew Brown's course is older than the April 2026 changes. Use it for stable fundamentals and fill newer topics from the current guide.
- **Search coverage:** this is a broad curated catalogue, not a claim to enumerate every internet copy, private bank, promotion or local training provider. No live exam or paid question bank was accessed or reproduced. No current exam vouchers or test-center seats were verified.

## Final one-page recall

| Requirement | First distinction |
|---|---|
| Exact published rule | Deterministic code, not a prediction model |
| Labeled category | Classification |
| Numeric amount or forecast | Regression / forecasting |
| Unlabeled groups | Clustering |
| Too many false accusations | Precision |
| Too many missed actual incidents | Recall |
| Current private evidence | Authorized retrieval / RAG |
| Better format without training | Clear prompt + examples |
| Persistent task behavior from approved examples | Fine-tuning, if simpler approaches are insufficient |
| Smaller student from a teacher | Distillation |
| Model with tools and state | Agentic system |
| Standard tool connection protocol | MCP |
| AWS agent SDK vs managed operations | Strands vs AgentCore |
| Speech → text / text → speech | Transcribe / Polly |
| Document forms / language sentiment | Textract / Comprehend |
| Model access vs custom ML lifecycle | Bedrock / SageMaker AI |
| API actions / operating metrics | CloudTrail / CloudWatch |
| Sensitive data discovery / encryption keys | Macie / KMS |
| AWS compliance reports / resource configuration | Artifact / Config |
| Model documentation / runtime content controls | Model Cards / Guardrails |
| Private network path / permitted operation | PrivateLink / IAM and app authorization |

These are memory prompts, not unconditional service-selection rules. Apply the full scenario and verify current support in the source material above.

## Sources and references

All sources accessed or checked during research on ${CHECKED}; publication/update dates are noted above when relevant. AWS and individual vendors publish the linked facts about their own products. Vendor similarity and pass claims are not independently validated. Technical explanations follow primary AWS documentation; learning targets are recommendations.

${keys.map((k,i)=>`[^${i+1}]: ${sources[k].title}. ${sources[k].url}`).join("\n\n")}
`;
}
