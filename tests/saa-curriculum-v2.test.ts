import test from 'node:test';
import assert from 'node:assert/strict';
import { saaCurriculum as curriculum } from '../src/lib/certification/saa/curriculum-v2';
import { questions } from '../src/lib/certification/saa/questions';
import { dailyOriginalQuestions } from '../src/lib/certification/saa/daily';

const row=(id:string)=>{const found=curriculum.placements.find(p=>p.id===id);assert.ok(found,id);return found;};
const prose=(unitId:string)=>curriculum.units.find(u=>u.id===unitId)!.tutorial.sections.flatMap(s=>s.paragraphs).join('\n');

test('every source bank identity has one explicit disposition, with no pending SAA reviews',()=>{
 const ids=[...questions,...dailyOriginalQuestions,...curriculum.originals].map(q=>q.id);
 assert.equal(questions.length+dailyOriginalQuestions.length,781);
 assert.equal(new Set(curriculum.placements.map(p=>p.id)).size,curriculum.placements.length);
 assert.deepEqual(new Set(curriculum.placements.map(p=>p.id)),new Set(ids));
 assert.equal(curriculum.placements.filter(p=>p.status==='pending').length,0);
 for(const placement of curriculum.placements)assert.equal(placement.answerReviewed,true,placement.id);
});

test('independent placement fixtures reject the known broad-tag instructional mismatches',()=>{
 const expected:Record<string,string>={
  'saa-guide-02-018':'saa-object-access',
  'saa-guide-04-018':'saa-private-services',
  'saa-guide-04-005':'saa-block-storage',
  'saa-guide-04-012':'saa-shared-files',
  'saa-original-4-004':'saa-object-tiers',
  'saa-original-4-005':'saa-object-tiers',
  'saa-original-1-034':'saa-container-platform',
  'saa-original-2-030':'saa-queue-delivery',
  'saa-day-streaming-1':'saa-stream-processing-application',
  'saa-original-1-012':'saa-secret-lifecycle',
  'saa-original-1-022':'saa-threat-evidence',
 };
 for(const [id,unit] of Object.entries(expected))assert.equal(row(id).primaryDayId,unit,id);
});

test('75-minute days account for the complete required bank and real question formats',()=>{
 const source=new Map([...questions,...dailyOriginalQuestions,...curriculum.originals].map(q=>[q.id,q]));
 assert.equal(curriculum.units.length,85);
 assert.equal(curriculum.units.filter(unit=>unit.sessionRole==='application').length,32);
 for(const unit of curriculum.units){
  assert.ok(unit.pacing,unit.id);
  assert.equal(Object.values(unit.pacing).reduce((sum,n)=>sum+n,0),75,unit.id);
  assert.ok(Object.values(unit.pacing).every(n=>n>=0));
  const assigned=curriculum.placements.filter(p=>p.primaryDayId===unit.id&&['approved','corrected'].includes(p.status));
  const effort=assigned.reduce((sum,p)=>{const kind=p.correction?.kind??source.get(p.id)!.kind;return sum+(p.estimatedMinutes??(kind==='single'?2.5:kind==='multiple'?3.5:4));},0);
  assert.equal(unit.pacing.bank,effort,unit.id);
  assert.ok(unit.pacing.bank<=(unit.sessionRole==='application'?45:35),unit.id);
  if(unit.sessionRole==='application'){
   const prior=curriculum.units.find(u=>u.id===unit.prerequisites[0]);assert.ok(prior);
   assert.notEqual(unit.tutorial.practice.q,prior.tutorial.practice.q);
   assert.ok(unit.tutorial.sections.find(s=>s.id==='decision-boundaries')!.paragraphs.join(' ').length>250);
   for(const p of assigned)assert.ok(p.sections.some(s=>s.lessonId===prior.id),p.id);
  }
 }
});

test('answer repairs express the deciding factual distinction rather than preserving flawed keys',()=>{
 assert.equal(row('saa-guide-01-018').status,'corrected');
 assert.deepEqual(row('saa-guide-01-018').correction?.correct,[2]);
 assert.deepEqual(row('saa-guide-03-017').correction?.correct,[1]);
 assert.match(row('saa-guide-04-016').correction?.explanation??'',/existing bucket/);
 assert.match(row('saa-guide-04-019').correction?.explanation??'',/does not establish how quickly/);
 assert.match(row('saa-guide-05-002').correction?.prompt??'',/single-digit millisecond/);
 assert.match(row('saa-guide-08-002').correction?.explanation??'',/idempotency/);
 assert.match(row('saa-guide-11-020').correction?.explanation??'',/aggregate threshold supports alerts/);
 assert.match(row('saa-guide-13-013').correction?.explanation??'',/duration/);
});

test('recovery teaching distinguishes history, permanent deletion, retention and remote copies',()=>{
 const text=prose('saa-object-recovery');
 for(const expected of [/delete marker/,/permanently/,/Governance/,/compliance/i,/legal hold/i,/existing bucket/,/asynchronously/,/both buckets/])assert.match(text,expected);
 const accessPool=curriculum.placements.filter(p=>p.primaryDayId==='saa-object-access').map(p=>p.id);
 for(const unrelated of ['saa-guide-04-002','saa-guide-04-005','saa-guide-04-018'])assert.ok(!accessPool.includes(unrelated));
});

test('required semantic prerequisites and cited sections precede the assessment',()=>{
 const index=new Map(curriculum.units.map((unit,i)=>[unit.id,i]));
 for(const p of curriculum.placements.filter(p=>['approved','corrected'].includes(p.status))){
  assert.equal(p.placementReviewed&&p.answerReviewed&&p.teachingReviewed,true,p.id);
  const at=index.get(p.primaryDayId!);assert.notEqual(at,undefined,p.id);
  const taught=new Set(curriculum.units.slice(0,at!+1).flatMap(unit=>unit.concepts));
  for(const concept of [...p.testedConcepts,...p.prerequisites])assert.ok(taught.has(concept),`${p.id}: ${concept}`);
  for(const ref of p.sections){const unit=curriculum.units.find(unit=>unit.id===ref.lessonId);assert.ok(unit,ref.lessonId);assert.ok(index.get(unit.id)!<=at!,p.id);assert.ok(unit.tutorial.sections.some(section=>section.id===ref.sectionId),`${p.id}: ${ref.sectionId}`);}
 }
});

test('every authored day has distinct four-choice mechanism, design and transfer decisions',()=>{
 const prompts=new Set<string>();
 for(const unit of curriculum.units){
  for(const kind of ['check','practice','transfer'] as const){const question=unit.tutorial[kind];assert.equal(question.options.length,4,`${unit.id}/${kind}`);assert.equal(new Set(question.options).size,4);assert.ok(question.answer>=0&&question.answer<4);assert.ok(question.why.length>50);assert.ok(!prompts.has(question.q),`${unit.id}: repeated prompt`);prompts.add(question.q);}
  assert.ok(unit.tutorial.sections.some(s=>s.id==='decision-boundaries'&&s.paragraphs.length>=2),unit.id);
 }
});

test('current-service caveats and independently reviewed originals are present',()=>{
 assert.equal(row('saa-guide-03-028').status,'quarantined');assert.equal(row('saa-guide-05-022').status,'quarantined');
 assert.match(prose('saa-hybrid-storage'),/closed to new customers/);
 assert.match(prose('saa-stream-processing'),/discontinued in January 2026/);
 assert.ok(curriculum.originals.length>=14);
 assert.equal(new Set(curriculum.coverage.map(row=>row.taskId)).size,14);
 for(const coverage of curriculum.coverage)for(const id of coverage.questionIds)assert.ok(['approved','corrected'].includes(row(id).status),`${coverage.objective}: ${id}`);
});
