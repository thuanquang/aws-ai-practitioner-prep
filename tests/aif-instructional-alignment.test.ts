import test from 'node:test';
import assert from 'node:assert/strict';
import { aifUnpacedCurriculum as curriculum } from '../src/lib/certification/aif/curriculum-v2';
import imported from '../src/lib/certification/imported.json';

// Handpicked after reading the complete stem/options/key and exact cited prose.
// These expectations are editorial decisions, not source-tag or matcher output.
const fixtures:[string,string,number[],RegExp[]][]=[
 ['suitability','cloudcertprep:aif-q014',[3],[/exact formula/,/learned approximation/]],
 ['learning','cloudcertprep:aif-q103',[1],[/k-nearest neighbors/,/k-means/,/numeric output/,/ARIMA/]],
 ['data','community-mock:1.3-031',[1,3,2,4,0],[/training data only/,/held-out/,/mean computed over the full dataset/]],
 ['lifecycle','cloudcertprep:aif-q116',[2],[/constraints when framing/,/throughout the lifecycle/]],
 ['metrics','cloudcertprep:aif-q170',[1],[/TP\/\(TP\+FP\)/,/TP\/\(TP\+FN\)/,/false positives/,/recall/]],
 ['generalization','cloudcertprep:aif-q044',[1],[/representative training/,/More epochs can make overfitting worse/,/leakage/]],
 ['platforms','cloudcertprep:aif-q033',[2],[/endpoint is the running inference destination/,/not a catalog/,/VPC/]],
 ['foundation-models','cloudcertprep:aif-q018',[1],[/text and images/,/similarity space/,/generation model creates output/]],
 ['model-selection','cloudcertprep:aif-q348',[1],[/memory/i,/offline/i,/compact|small|fit/i]],
 ['prompting','cloudcertprep:aif-q005',[2],[/instruction/i,/temperature/i,/top.?k/i]],
 ['context','cloudcertprep:aif-q137',[2],[/conversation turns/,/Logging messages does not automatically/]],
 ['retrieval','cloudcertprep:aif-q459',[2,0,3,1],[/stores the vectors/,/At query time/,/re-synchronize/]],
 ['retrieval-quality','cloudcertprep:aif-q164',[1],[/synchronize the source and index/,/Authorization is applied before/,/citations/]],
 ['customization','cloudcertprep:aif-q050',[3],[/eligible custom models/,/on-demand/,/Registering a model in SageMaker/]],
 ['agents','cloudcertprep:aif-q241',[2],[/Ground Truth labels data/,/StartHumanLoop/,/closed to new customers/]],
 ['agent-tooling','cloudcertprep:aif-q382',[0],[/Runtime hosts execution/,/Memory retains/,/not the same as hosting/]],
 ['generative-evaluation','cloudcertprep:aif-q102',[1],[/summarization evaluation supports BERTScore/,/semantic comparison/]],
 ['capacity','community-mock:2.3-026',[2],[/Trainium.*inference/,/Inferentia is designed for inference/,/chip name alone does not guarantee/]],
 ['sagemaker','cloudcertprep:aif-q006',[3],[/up to 1 GB/,/up to one hour/,/result is delivered later/,/Batch transform/]],
 ['managed-services','cloudcertprep:aif-q130',[3],[/Transcribe converts speech to text/,/Polly synthesizes speech/,/recognizer alone does not produce spoken replies/]],
 ['data-governance','cloudcertprep:aif-q179',[2],[/without|rather than centrally copying/,/updates can leak/,/does not automatically establish compliance/]],
 ['responsibility','cloudcertprep:aif-q057',[1],[/disparity alone does not prove/,/Sampling bias/,/measurement bias/]],
 ['explainability','cloudcertprep:aif-q003',[1],[/decision tree exposes its rules/,/not a causal effect/,/local explanation/]],
 ['guardrails','cloudcertprep:aif-q067',[1],[/missed detections/,/CloudWatch/,/Macie/,/S3/]],
 ['access','cloudcertprep:aif-q009',[2],[/SSE-S3/,/do not acquire a customer KMS/,/SSE-KMS/,/GetObject/]],
 ['threats','cloudcertprep:aif-q078',[2],[/retire that artifact/,/masking.*does not remove learned influence/,/cannot prove/]],
 ['governance','cloudcertprep:aif-q124',[1,2],[/Storage class determines/,/128 KB/,/retention/i]],
];

function placement(id:string){const row=curriculum.placements.find(row=>row.id===id);assert.ok(row,id);return row;}
function question(id:string){const source=imported.find(q=>q.id===id);assert.ok(source,id);return {...source,...placement(id).correction};}
function citedProse(id:string){return placement(id).sections.flatMap(ref=>{
 const unit=curriculum.units.find(unit=>unit.id===ref.lessonId);assert.ok(unit,ref.lessonId);
 const section=unit.tutorial.sections.find(section=>section.id===ref.sectionId);assert.ok(section,`${id}: ${ref.sectionId}`);
 return section.paragraphs;
}).join('\n');}

for(const [unit,id,key,distinctions] of fixtures)test(`${unit}: a prepared learner can distinguish the reviewed ${id} alternatives`,()=>{
 assert.equal(placement(id).primaryDayId,`aif-${unit}`);
 assert.deepEqual(question(id).correct,key,id);
 for(const distinction of distinctions)assert.match(citedProse(id),distinction,`${id}: missing decisive teaching ${distinction}`);
});

test('three bankless checkpoints require substantive integration and changed constraints',()=>{
 const cases:[string,string[],RegExp[]][]=[
  ['prediction-checkpoint',['prediction-case','prediction-counterfactual','prediction-design-studio'],[/60\/120/,/85\/100/,/leaked field/,/staff capacity/,/opt out/]],
  ['assistant-checkpoint',['assistant-case','assistant-counterfactual','assistant-design-studio'],[/authoritative request state/,/idempotent/,/unauthorized retrieval/,/confirmation/,/memory ownership/]],
  ['capstone',['capstone-case','capstone-decision-record','capstone-design-studio'],[/\$1\.50/,/\$1\.70/,/wrongful denials/,/retrieve every claimant/,/third-party tool calls/,/appeal path/]],
 ];
 for(const [key,sectionIds,distinctions] of cases){
  const unit=curriculum.units.find(unit=>unit.id===`aif-${key}`);assert.ok(unit);
  const content=sectionIds.map(id=>{const section=unit.tutorial.sections.find(section=>section.id===id);assert.ok(section,id);return section.paragraphs.join(' ');}).join(' ');
  for(const expected of distinctions)assert.match(content,expected,key);
  assert.ok(content.split(/\s+/).length>400,key);
  assert.notEqual(unit.tutorial.practice.q,unit.tutorial.transfer.q);
 }
 assert.equal(new Set([...fixtures.map(row=>row[0]),...cases.map(row=>row[0])]).size,30);
});

test('repairs preserve capability nuance rather than teaching a false distractor rule',()=>{
 const custom=question('cloudcertprep:aif-q050');assert.match(custom.options[3],/on-demand/);assert.match(custom.options[3],/Provisioned/);
 const hardware=question('community-mock:2.3-040');assert.deepEqual(hardware.correct,[2,4]);assert.match(hardware.explanation,/Trainium-family hardware can support inference/);assert.match(hardware.explanation,/lowest-cost guarantee/);
 const confidential=question('cloudcertprep:aif-q078');assert.doesNotMatch(confidential.prompt,/must guarantee.*never/i);assert.match(confidential.explanation,/No retraining step proves zero leakage/);
 const privacy=question('cloudcertprep:aif-q067');assert.match(privacy.prompt,/missed detections/);assert.doesNotMatch(privacy.prompt,/must never/);
 const encryption=question('cloudcertprep:aif-q009');assert.match(encryption.prompt,/SSE-KMS/);assert.match(encryption.prompt,/already has.*GetObject/);
 const fairness=question('cloudcertprep:aif-q057');assert.match(fairness.prompt,/Investigation establishes/);assert.match(fairness.explanation,/alone do not identify a cause/);
});

test('statistical and operational requirements cannot be satisfied by an unrelated score',()=>{
 const q=question('community-mock:1.3-031');
 assert.ok(q.correct.indexOf(2)<q.correct.indexOf(4),'reserve splits before fitting imputation');
 assert.ok(q.correct.indexOf(4)<q.correct.indexOf(0),'apply learned transformations after fitting training only');
 assert.match(q.options[4],/training records only/);
 assert.match(question('cloudcertprep:aif-q170').prompt,/recall/i);
 assert.match(question('cloudcertprep:aif-q170').explanation,/absolute|volume|number/i);
 assert.match(question('cloudcertprep:aif-q241').prompt,/existing|already/i);
 assert.match(question('cloudcertprep:aif-q241').explanation,/application.*threshold|application.*criteria/i);
});
