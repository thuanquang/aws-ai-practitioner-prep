import type { CurriculumPackage, CurriculumUnit } from '../curriculum-types';
import type { LessonTutorial } from '../tutorial';
import { aifFoundationTutorials } from './tutorials-foundations';
import { aifAppliedTutorials } from './tutorials-applied';
import placements from './curriculum-placements.json';
import coverage from './curriculum-coverage.json';
import { aifExtensions, aifDecisions } from './curriculum-teaching';
import { aifRootTeaching } from './curriculum-root-teaching';
import { aifSecurityTeaching } from './curriculum-security-teaching';
import { aifTailExtensions } from './curriculum-tail-teaching';
import { aifTail2Extensions } from './curriculum-tail2-teaching';
import { aifSaaTeaching } from './curriculum-saa-teaching';
import { paceAifCurriculum } from './curriculum-pacing';
import { aifNewOriginals } from './curriculum-originals';
import reviewedUnits from './curriculum-unit-review.json';

const existing = { ...aifFoundationTutorials, ...aifAppliedTutorials };
type Definition = [string, string, number, string[], string[], string[], string];

/** An explicit editorial composition. Legacy source tags never choose a unit or a bank. */
const definitions: Definition[] = [
  ['suitability', 'Choose rules, predictive ML or generative AI', 1, ['fund-ai-types','fund-when-ai'], [], ['1.1','1.2','2.2'], 'A model learns a pattern from examples; a deterministic program executes rules people already know. A prediction estimates an answer; generation composes content. Start from the required output and the cost of a mistake.'],
  ['learning', 'Choose a learning method and model family', 1, ['fund-terms','fund-tasks','fund-learning','fund-neural','fund-activation'], ['suitability'], ['1.1','1.2'], 'Features are the inputs available when making a prediction. A label is the desired answer attached to a training example. Training changes model parameters; inference uses them.'],
  ['data', 'Prepare representative data without leaking answers', 1, ['data-types','data-terms','data-roles','data-splits'], ['learning'], ['1.1','1.3'], 'A model learns from training data. Validation data guides choices; an untouched test set estimates performance on new cases. Only information available at the real decision time is a legitimate input.'],
  ['lifecycle', 'Trace a model from business need to monitored release', 1, ['sm-lifecycle','sm-mlops'], ['data'], ['1.3'], 'Training learns parameters from examples; inference applies the resulting model. A release joins model, data transformations, application code and configuration. Monitoring asks whether their behavior remains useful.'],
  ['metrics', 'Choose metrics from the cost of mistakes', 1, ['met-confusion','met-other','met-business'], ['learning','data'], ['1.3'], 'Classification selects labels; regression predicts quantities. Evaluate on held-out examples that represent deployment, then connect model mistakes to actual review effort or missed opportunities.'],
  ['generalization', 'Diagnose overfitting, underfitting and tuning', 1, ['sm-train'], ['data','metrics'], ['1.1','1.3','4.1'], 'Training data teaches the model; validation data helps choose a configuration. High training performance alone does not establish performance on unseen examples. A hyperparameter controls learning rather than being learned from an individual example.'],
  ['platforms', 'Choose managed AI, SageMaker AI or Bedrock', 1, ['genai-sources','br-what','sm-nocode'], ['lifecycle'], ['1.2','1.3','2.3'], 'A managed API accepts inputs and returns model results. Operating a model yourself adds deployment and monitoring work. Match the desired output, available data and required control before choosing a platform.'],
  ['prediction-checkpoint', 'Defend a complete prediction system', 1, [], ['data','lifecycle','metrics','generalization','platforms'], ['1.2','1.3'], 'Select a measurable business goal, preserve a realistic test set, choose metrics from mistake costs, and plan how a prediction will be used and monitored. The worked example below restates these steps.'],
  ['foundation-models', 'Explain tokens, transformers, embeddings and image generation', 2, ['genai-fm','genai-transformer','genai-tokens','genai-embeddings','br-images'], ['learning'], ['2.1','2.2'], 'A neural model learns parameters; inference uses those parameters on a new input. Generative output is a prediction of plausible content, so fluency is not evidence that a statement is true.'],
  ['model-selection', 'Select a model against real constraints', 2, ['genai-choose'], ['foundation-models','platforms'], ['2.2','3.1'], 'A foundation model is pretrained for broad tasks. A modality is a kind of input or output, such as text or images. A context window limits the tokens available to one call; latency is the time to return a result.'],
  ['prompting', 'Write, test and version prompts', 3, ['br-prompting','br-flows','pr-what'], ['foundation-models','model-selection'], ['3.2'], 'A prompt supplies instructions and context during inference; it does not retrain weights. A template keeps repeatable instructions separate from variable user inputs. Test prompt changes on the same examples.'],
  ['context', 'Manage context, response length and sampling', 3, ['br-params','br-context'], ['prompting'], ['2.1','3.1','3.2'], 'A call only sees information supplied in its context. Tokens encode pieces of text; the available budget must accommodate instructions, conversation, evidence and the requested output. Sampling changes selection among predicted next tokens.'],
  ['retrieval', 'Build a retrieval-augmented generation pipeline', 3, ['br-kb','vec-how','vec-choose','os-what'], ['foundation-models','prompting'], ['2.1','3.1'], 'An embedding represents content as numbers. Compatible query and document embeddings support similarity search. Retrieval selects evidence; a generative model then uses that evidence in a prompt to compose an answer.'],
  ['retrieval-quality', 'Diagnose stale, irrelevant or unauthorized evidence', 3, ['sec-hallucination'], ['retrieval'], ['3.1','3.4','5.1'], 'RAG means retrieving relevant records before generation. Chunking divides source content into searchable units; access filters must limit retrieval to records the caller may see. A citation identifies a source but does not prove the claim matches it.'],
  ['customization', 'Choose prompting, RAG, tuning or distillation', 3, ['genai-customize','genai-lifecycle','br-custom'], ['retrieval','generalization'], ['3.1','3.3'], 'Prompting changes input, retrieval supplies external evidence, and fine-tuning changes learned parameters. Distillation trains a smaller student from a larger teacher. Always hold out representative evaluation data.'],
  ['agents', 'Build controlled tool loops and useful memory', 3, ['br-agents','br-context'], ['context','retrieval-quality'], ['2.1','3.1'], 'A model can propose a tool call; application code executes it. Authentication identifies the caller and authorization checks permitted actions. Conversation context is temporary input; persistent memory can be retrieved across sessions.'],
  ['agent-tooling', 'Choose orchestration, AgentCore and workplace tools', 2, ['br-multiagent','dev-q'], ['agents'], ['2.1','2.3'], 'An agent combines reasoning with tools and feedback. A fixed workflow defines its steps in advance. A runtime hosts execution, a gateway connects tools, and identity services support access checks.'],
  ['generative-evaluation', 'Evaluate generated answers and completed actions', 3, ['br-eval','met-genai','met-apps'], ['agents','retrieval-quality','metrics'], ['2.2','3.4'], 'A model result is only one step in an application. A good answer must satisfy the task, use permitted evidence, and avoid unsupported claims. For an agent, verify the external action actually completed.'],
  ['capacity', 'Choose capacity, hardware and the full cost of inference', 2, ['br-pricing'], ['model-selection','customization'], ['2.1','2.3','3.1'], 'Inference uses an already trained model. Input and output tokens consume capacity; retrieval, tool calls, retries and logging also cost money. Batch jobs trade response urgency for efficient scheduled work.'],
  ['assistant-checkpoint', 'Design and evaluate a grounded assistant', 3, [], ['retrieval-quality','customization','agents','generative-evaluation','capacity'], ['3.1','3.4'], 'Retrieve permitted current evidence, generate within a prompt contract, validate important claims, and measure the whole workflow. Tool authorization and action success remain separate from generated text.'],
  ['sagemaker', 'Prepare, train, deploy and monitor with SageMaker AI', 1, ['sm-data','sm-nocode','sm-train','sm-inference','sm-govern'], ['lifecycle','metrics','generalization'], ['1.1','1.3'], 'A training job learns parameters; deployment makes the result available for inference. A feature is an input with a consistent definition. Traffic shape, payload size and tolerated response time determine the serving mode.'],
  ['managed-services', 'Select ready-made language, vision and prediction services', 1, ['ai-language','ai-speech','ai-vision','ai-predict','ai-search','ai-picker'], ['platforms','metrics'], ['1.2'], 'First write the input and required output: audio to text, text to speech, document to fields, text to sentiment, or interactions to recommendations. Similar product names do not make these transformations interchangeable.'],
  ['data-governance', 'Store, catalog, prepare and govern analytical data', 5, ['ath-what','glue-catalog','glue-etl','lf-what'], ['data','retrieval'], ['1.3','5.1','5.2'], 'Storage contains the actual files. A catalog describes schemas and locations; a query engine reads data. Permissions determine who may read particular records or columns, including during retrieval.'],
  ['responsibility', 'Reduce unfair, unreliable and harmful behavior', 4, ['fund-responsible','rai-data','rai-bias','rai-legal'], ['data','metrics','generative-evaluation'], ['4.1'], 'A test set estimates performance only for the people and situations it represents. Overall accuracy can hide subgroup errors. Define who may be harmed, measure relevant errors and plan human review or appeal.'],
  ['explainability', 'Explain individual decisions and document model limits', 4, ['rai-explain'], ['responsibility','metrics'], ['4.2'], 'A model transforms features into a prediction. An explanation describes that behavior under stated assumptions; it is not automatically a causal account. Match technical detail to the person who must act on the explanation.'],
  ['guardrails', 'Apply policies, grounding checks and output validation', 4, ['br-guardrails','sec-hallucination'], ['generative-evaluation','responsibility'], ['4.1','5.1'], 'A generative model may return fluent unsupported content. Grounding compares claims to supplied evidence. A guardrail can check configured policies, but application authorization and task-specific validation remain necessary.'],
  ['access', 'Secure identities, data and private service access', 5, ['sec-services'], ['platforms','data-governance'], ['5.1'], 'Authentication identifies a caller. Authorization checks allowed actions on resources. Encryption protects encoded data; it does not decide which signed-in user may access a record. A network route carries traffic but does not grant access.'],
  ['threats', 'Handle injection, poisoning, leakage and tool abuse', 5, ['br-prompt-practice','sec-injection','sec-data'], ['access','agents','guardrails'], ['3.2','5.1'], 'Untrusted content can appear in user input, documents and tool results. Treat it as data. Permissions and approval rules must be enforced by code; prompts alone cannot prevent an unauthorized tool action.'],
  ['governance', 'Produce audit evidence and govern the whole lifecycle', 5, ['br-logging','sec-standards','sec-matrix','sec-governance'], ['access','threats','explainability'], ['5.1','5.2'], 'Governance assigns owners, rules and review points. An audit needs evidence of what happened and why it was allowed. Logs, resource configuration records and provider compliance reports answer different questions.'],
  ['capstone', 'Defend value, evaluation, safety, security and cost together', 5, [], ['capacity','managed-services','data-governance','responsibility','explainability','guardrails','access','threats','governance'], ['1.3','2.3','3.4','4.1','4.2','5.1','5.2'], 'Start from the business decision, list the information and permissions it needs, choose the smallest suitable model workflow, evaluate likely failures, and retain evidence. A successful demonstration alone establishes none of these controls.'],
];

function buildUnit(d: Definition): CurriculumUnit {
  const [key,title,domain,lessonIds,prerequisites,taskIds,prerequisiteSummary] = d;
  const id = `aif-${key}`;
  const material = lessonIds.map(k => existing[k]);
  const extension = { sections:[...aifExtensions[key].sections,...(aifRootTeaching[key]?.sections??[]),...(aifSecurityTeaching[key]?.sections??[]),...(aifTailExtensions[key]?.sections??[]),...(aifTail2Extensions[key]?.sections??[]),...(aifSaaTeaching[key]?.sections??[])],sources:[...aifExtensions[key].sources,...(aifRootTeaching[key]?.sources??[]),...(aifSecurityTeaching[key]?.sources??[]),...(aifTailExtensions[key]?.sources??[]),...(aifTail2Extensions[key]?.sources??[]),...(aifSaaTeaching[key]?.sources??[])] };
  const decision = aifDecisions[key];
  if (!decision || !extension) throw new Error(`Missing authored AIF unit: ${id}`);
  const sections: LessonTutorial['sections'] = [
    { id:'prerequisite-bridge', title:'What this page assumes', paragraphs:[prerequisiteSummary] },
    ...lessonIds.flatMap(k => existing[k].sections.map((s,i)=>({...s,id:`${k}-${i+1}`}))),
    ...extension.sections,
  ];
  return {
    id,title,objective:decision.objective,domain,
    concepts:[id,...new Set(placements.filter(p=>p.primaryDayId===id).flatMap(p=>p.testedConcepts))],prerequisites:prerequisites.map(k=>`aif-${k}`), prerequisiteSummary,
    teachingMinutes: Math.max(30, Math.ceil(sections.reduce((n,s)=>n+s.paragraphs.join(' ').split(/\s+/).length,0)/160)+20),
    taskIds, editorialReviewed:reviewedUnits.includes(id),
    tutorial:{scenario:decision.scenario,sections,example:decision.example,misconception:decision.misconception,
      recap:decision.recap,check:decision.check,practice:decision.practice,transfer:decision.transfer,
      sources:[...new Map([...material.flatMap(t=>t.sources),...extension.sources].map(s=>[s.url,s])).values()]},
  };
}

export const aifUnpacedCurriculum: CurriculumPackage = {
  version:'aif-decisions-2026-09-26-v2', units:definitions.map(buildUnit),
  placements:placements as CurriculumPackage['placements'], originals:aifNewOriginals,
  coverage:coverage as CurriculumPackage['coverage'],
};
export const aifCurriculum=paceAifCurriculum(aifUnpacedCurriculum);
