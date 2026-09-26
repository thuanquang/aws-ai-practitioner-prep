/** Authoring utility: expands handwritten per-ID decisions, never source-tag matching. */
import fs from 'node:fs';
import imported from '../../src/lib/certification/imported.json';
import {dailyOriginalQuestions} from '../../src/lib/certification/aif/daily';
import {aifUnpacedCurriculum as aifCurriculum} from '../../src/lib/certification/aif/curriculum-v2';
import type {QuestionPlacement} from '../../src/lib/certification/curriculum-types';
import {aifNewOriginals} from '../../src/lib/certification/aif/curriculum-originals';
const bank=[...imported,...dailyOriginalQuestions,...aifNewOriginals];
const rows:QuestionPlacement[]=bank.map(q=>({id:q.id,version:'v1',status:'pending',primaryDayId:null,testedConcepts:[],prerequisites:[],sections:[],rationale:'Not yet individually reviewed in the v2 editorial pass. This item remains in the preserved source bank; release review is incomplete.',distractorDistinctions:'Pending prompt/options/key review.',sources:[],placementReviewed:false,answerReviewed:false,teachingReviewed:false}));
const byId=new Map(rows.map(p=>[p.id,p]));
const specialSources:Record<string,string>={
  '006':'https://docs.aws.amazon.com/sagemaker/latest/dg/async-inference.html',
  '027':'https://docs.aws.amazon.com/sagemaker/latest/dg/hosting-faqs.html',
  '062':'https://docs.aws.amazon.com/sagemaker/latest/dg/hosting-faqs.html',
  '135':'https://docs.aws.amazon.com/sagemaker/latest/dg/k-nearest-neighbors.html',
  '103':'https://docs.aws.amazon.com/sagemaker/latest/dg/k-nearest-neighbors.html',
  '241':'https://docs.aws.amazon.com/sagemaker/latest/dg/a2i-create-flow-definition.html',
  '001':'https://docs.aws.amazon.com/sagemaker/latest/dg/clarify-processing-job-analysis-results.html',
  '380':'https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/memory.html',
  '382':'https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html',
  '097':'https://aws.amazon.com/blogs/machine-learning/text-to-image-basics-with-amazon-nova-canvas/',
  '153':'https://docs.aws.amazon.com/comprehend-medical/latest/dev/comprehendmedical-textanalysis.html',
  '366':'https://docs.aws.amazon.com/rekognition/latest/APIReference/API_DetectFaces.html',
  '321':'https://docs.aws.amazon.com/sagemaker/latest/dg/autopilot-model-support-validation.html',
  '050':'https://docs.aws.amazon.com/bedrock/latest/userguide/model-customization-use.html',
  '174':'https://docs.aws.amazon.com/nova/latest/nova2-userguide/nova-model-bedrock-inference.html',
  '303':'https://docs.aws.amazon.com/bedrock/latest/userguide/model-parameters-diffusion-3-5-large.html',
  '298':'https://docs.aws.amazon.com/ai/responsible-ai/nova-micro-lite-pro/overview.html',
  'community-mock:3.1-018':'https://docs.aws.amazon.com/bedrock/latest/userguide/inference-parameters.html',
};
for(const name of fs.readdirSync('docs/verification').filter(p=>/^aif-v2-sources-[\w-]+\.json$/.test(p))) {
  Object.assign(specialSources,JSON.parse(fs.readFileSync(`docs/verification/${name}`,'utf8')));
}
const batches=fs.readdirSync('docs/verification').filter(p=>/^aif-v2-review-batch-\d+\.json$/.test(p));
for(const batch of batches) for(const [short,key,sectionId,concept,distinctions] of JSON.parse(fs.readFileSync(`docs/verification/${batch}`,'utf8')) as string[][]){
  const id=/^\d+$/.test(short)?`cloudcertprep:aif-q${short}`:short;
  const p=byId.get(id); const u=aifCurriculum.units.find(u=>u.id===`aif-${key}`);
  if(!p||!u||!u.tutorial.sections.some(s=>s.id===sectionId))throw new Error(`Bad editorial reference ${id}/${sectionId}`);
  if(p.placementReviewed)throw new Error(`Duplicate review record ${id} in ${batch}`);
  Object.assign(p,{status:'approved',primaryDayId:u.id,testedConcepts:[`aif-${concept}`],prerequisites:u.prerequisites,
    sections:[{lessonId:u.id,sectionId}],rationale:`Read the full prompt, all options and supplied key. Primary decision: ${concept}. ${distinctions}`,
    distractorDistinctions:distinctions,placementReviewed:true,answerReviewed:true,teachingReviewed:true,
    sources:[{url:specialSources[short]??`https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain${bank.find(q=>q.id===id)!.domain}.html`,note:specialSources[short]?'Current AWS capability documentation checked during the editorial pass.':'Official scope checked. The key was independently reasoned from the prompt and the cited self-contained teaching; this scope URL is not a claim that the exam guide publishes the bank answer.'}]});
}
const speech=byId.get('cloudcertprep:aif-q130')!;
speech.status='corrected';speech.version='v2';speech.correction={options:['Build ML models to find patterns in numeric data','Use text summarization alone to produce a written answer','Build custom models for image classification and recognition','Use speech recognition for spoken questions and speech synthesis for spoken replies'],explanation:'Speech recognition converts the spoken question into text; an application forms the response, and speech synthesis converts the response into audio. Recognition alone would not meet the spoken-output requirement. Numeric pattern detection, text summarization alone and image classification do not supply both audio transformations.'};
speech.sources=[{url:'https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01-domain1.html',note:'Official scope distinguishes speech recognition and managed Transcribe/Polly capabilities. Corrected an incomplete option, preserving original key index.'}];
const regression=byId.get('cloudcertprep:aif-q135')!;
regression.status='corrected';regression.version='v2';regression.correction={prompt:'A property company wants a numeric home-price estimate expressed as a learned weighted linear function of floor area and number of bedrooms. Which algorithm directly fits this requirement?',explanation:'Linear regression learns a weighted linear relationship for a numeric target. k-NN can also perform regression, so the original generic price-prediction stem did not uniquely exclude it; the revised stem explicitly requires a learned linear function. Logistic regression predicts class probabilities and k-means discovers groups.'};
for(const name of fs.readdirSync('docs/verification').filter(p=>/^aif-v2-corrections(?:-[\w-]+)?\.json$/.test(p)))
for(const [short,correction] of Object.entries(JSON.parse(fs.readFileSync(`docs/verification/${name}`,'utf8')))){
  const p=byId.get(/^\d+$/.test(short)?`cloudcertprep:aif-q${short}`:short)!;
  if(!p?.answerReviewed)throw new Error(`Unreviewed correction ${short}`);
  Object.assign(p,{status:'corrected',version:'v2',correction});
}
for(const id of ['aif-day-intro-1','aif-day-intro-2','aif-day-intro-3']){
  Object.assign(byId.get(id)!,{status:'out-of-scope',placementReviewed:true,answerReviewed:true,teachingReviewed:true,
    testedConcepts:['study-process'],rationale:'Reviewed all options and key. This is course onboarding/study-method advice, not an AIF exam objective. Preserve it in the historical source bank; do not score it as exam-readiness evidence.',distractorDistinctions:'Requirement-based practice, current scope and progress-based recall are sound course advice. Memorizing logos, ignoring current material and an arbitrary deadline do not establish exam knowledge.',sources:[{url:'https://docs.aws.amazon.com/aws-certification/latest/ai-practitioner-01/ai-practitioner-01.html',note:'Exam role and scope distinguish AI decisions from this course’s onboarding preferences.'}]});
}
fs.writeFileSync('src/lib/certification/aif/curriculum-placements.json',JSON.stringify(rows,null,2)+'\n');
const objectives=JSON.parse(fs.readFileSync('docs/verification/aif-v2-objectives.json','utf8')) as [string,string,string[],string[]][];
const coverageReview=JSON.parse(fs.readFileSync('docs/verification/aif-v2-coverage-review.json','utf8')) as Record<string,string>;
fs.writeFileSync('src/lib/certification/aif/curriculum-coverage.json',JSON.stringify(objectives.map(([taskId,objective,keys,questionIds])=>{
  const evidence=questionIds.map(id=>{const row=byId.get(id);if(!row||!['approved','corrected'].includes(row.status))throw Error('Invalid objective evidence: '+objective+'/'+id);return row;});
  return {taskId,objective,concepts:[...new Set([...keys.map(k=>`aif-${k}`),...evidence.flatMap(p=>p.testedConcepts)])],unitIds:[...new Set([...keys.map(k=>`aif-${k}`),...evidence.flatMap(p=>p.sections.map(s=>s.lessonId))])],questionIds,reviewed:!!coverageReview[objective]&&evidence.every(p=>p.answerReviewed&&p.teachingReviewed)};
}),null,2)+'\n');
const report={generatedAt:'2026-09-26',scope:'All 960 nonguided original AIF source IDs; generated legacy checks excluded',complete:false,total:rows.length,reviewed:rows.filter(p=>p.answerReviewed&&p.teachingReviewed&&p.placementReviewed).length,pending:rows.filter(p=>p.status==='pending').length,days:aifCurriculum.units.map(u=>({id:u.id,title:u.title,teachingDrafted:true,editorialSolveThroughComplete:u.editorialReviewed,primaryIds:rows.filter(p=>p.primaryDayId===u.id).map(p=>p.id)})),questions:rows.map(p=>({id:p.id,status:p.status,placementReviewed:p.placementReviewed,answerReviewed:p.answerReviewed,teachingReviewed:p.teachingReviewed,primaryDayId:p.primaryDayId}))};
fs.writeFileSync('docs/verification/aif-v2-completion-checklist.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({total:report.total,reviewed:report.reviewed,pending:report.pending,units:report.days.length}));
