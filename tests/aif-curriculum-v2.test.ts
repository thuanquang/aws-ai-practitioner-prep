import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import test from 'node:test';

test('AIF has an explicit decision curriculum rather than broad-tag repeated pools', async () => {
  assert.ok(existsSync('src/lib/certification/aif/curriculum-v2.ts'), 'explicit AIF curriculum is missing');
  const { aifUnpacedCurriculum: c } = await import('../src/lib/certification/aif/curriculum-v2');
  const fixtures: Record<string, string> = {
    'cloudcertprep:aif-q380': 'aif-agents',
    'cloudcertprep:aif-q379': 'aif-agent-tooling',
    'cloudcertprep:aif-q382': 'aif-agent-tooling',
    'cloudcertprep:aif-q004': 'aif-metrics',
    'cloudcertprep:aif-q170': 'aif-metrics',
    'cloudcertprep:aif-q006': 'aif-sagemaker',
    'cloudcertprep:aif-q062': 'aif-sagemaker',
    'cloudcertprep:aif-q001': 'aif-explainability',
    'cloudcertprep:aif-q097': 'aif-foundation-models',
    'community-mock:3.1-018': 'aif-context',
    'community-mock:3.4-003': 'aif-generative-evaluation',
  };
  for (const [id, unit] of Object.entries(fixtures)) assert.equal(c.placements.find(p => p.id === id)?.primaryDayId, unit, id);
  assert.equal(new Set(c.placements.map(p=>p.id)).size, c.placements.length);
  for (const p of c.placements.filter(p=>p.status==='approved'||p.status==='corrected')) {
    assert.ok(p.placementReviewed && p.answerReviewed && p.teachingReviewed, p.id);
    assert.ok(p.sections.length && p.distractorDistinctions.length > 30, p.id);
    for (const ref of p.sections) assert.ok(c.units.find(u=>u.id===ref.lessonId)?.tutorial.sections.some(s=>s.id===ref.sectionId), `${p.id}: ${ref.sectionId}`);
  }
});

test('AIF complete bank and 75-minute continuations preserve every reviewed identity', async()=>{
 const {aifCurriculum:c}=await import('../src/lib/certification/aif/curriculum-v2');
 const {default:source}=await import('../src/lib/certification/imported.json');
 const {dailyOriginalQuestions}=await import('../src/lib/certification/aif/daily');
 const legacy=[...source,...dailyOriginalQuestions];
 assert.equal(legacy.length,960);
 for(const q of legacy)assert.equal(c.placements.filter(p=>p.id===q.id).length,1,q.id);
 assert.equal(c.originals.length,4);
 assert.deepEqual(c.placements.filter(p=>p.status==='out-of-scope').map(p=>p.id).sort(),['aif-day-intro-1','aif-day-intro-2','aif-day-intro-3']);
 assert.equal(c.placements.filter(p=>p.status==='pending').length,0);
 const order=new Map(c.units.map((u,i)=>[u.id,i]));
 for(const u of c.units){
  assert.ok(u.editorialReviewed,u.id);
  assert.equal(Object.values(u.pacing!).reduce((a,b)=>a+b,0),75,u.id);
  assert.ok(u.pacing!.reasoning>=10,u.id);
  const required=c.placements.filter(p=>p.primaryDayId===u.id&&['approved','corrected'].includes(p.status));
  assert.ok(required.every(p=>p.sections.every(s=>(order.get(s.lessonId)??Infinity)<=order.get(u.id)!)),u.id+' references later teaching');
  if(u.sessionRole==='application')assert.ok(u.tutorial.sections.some(s=>s.paragraphs.some(p=>p.startsWith("This session's new constraint:"))),u.id);
 }
 assert.equal(c.coverage.length,69);
 assert.ok(c.coverage.every(o=>o.reviewed&&o.questionIds.length>0));
});

test('AIF corrected questions repair specific false mechanisms without changing historical source',async()=>{
 const {aifCurriculum:c}=await import('../src/lib/certification/aif/curriculum-v2');
 const {default:source}=await import('../src/lib/certification/imported.json');
 const fixed=(id:string)=>c.placements.find(p=>p.id===id)!;
 assert.match(fixed('community-mock:4.2-005').correction!.prompt!,/one AWS account/);
 assert.match(source.find(q=>q.id==='community-mock:4.2-005')!.prompt,/several accounts/);
 assert.match(fixed('community-mock:5.1-019').correction!.options![0],/aws:SourceVpce/);
 assert.deepEqual(fixed('community-mock:1.3-031').correction!.correct,[1,3,2,4,0]);
 assert.match(fixed('community-mock:1.3-010').correction!.prompt!,/cold-start/);
 assert.match(fixed('cloudcertprep:aif-q241').correction!.explanation!,/StartHumanLoop/);
});
