import type { CurriculumUnit, DailyPacing, QuestionPlacement } from '../curriculum-types';
import allocations from './curriculum-session-bank.json';
import { saaApplicationCase } from './curriculum-application-cases';

type Allocation={teaching:string[];application:string[];teachingBankMinutes:number;applicationBankMinutes:number};
const bank=allocations as Record<string,Allocation>;

function schedule(pacing:DailyPacing){
 return {id:'session-pacing',title:'A 75-minute session',paragraphs:[
  `Target: ${pacing.recall} minutes retrieving prior ideas, ${pacing.teaching} minutes learning mechanisms, ${pacing.workedExample} minutes predicting and tracing the worked case, ${pacing.reasoning} minutes defending the changed scenarios, ${pacing.bank} minutes on the complete required question set, and ${pacing.reflection} minutes recording and repairing mistakes. These are workload estimates, not a countdown or a completion gate. Save and resume if a careful solution needs longer.`,
  'Before revealing a solution, write the decisive requirement, the proposed mechanism, and why the closest plausible alternative fails. After feedback, explain the error without copying the answer. Change one requirement and say whether your choice changes. Retry completion and fresh reasoning evidence are tracked separately; a familiar correct answer is not independent evidence of readiness.',
 ]};
}

/** Consume the authored full-bank partition. No tags, sampling or runtime quotas determine membership. */
export function paceSaaCurriculum(units:CurriculumUnit[],placements:QuestionPlacement[]){
 const result:CurriculumUnit[]=[];
 const next=placements.map(row=>({...row,sections:[...row.sections]}));
 for(const unit of units){
  const allocation=bank[unit.id];
  if(!allocation)throw Error('Missing complete session allocation: '+unit.id);
  const readingWords=unit.tutorial.sections.flatMap(s=>s.paragraphs).join(' ').split(/\s+/).length;
  const teaching=Math.min(18,Math.max(10,Math.ceil(readingWords/150)));
  const remaining=65-allocation.teachingBankMinutes-teaching;
  const workedExample=Math.floor(remaining*0.45*2)/2;
  const pacing:DailyPacing={recall:5,teaching,workedExample,reasoning:remaining-workedExample,bank:allocation.teachingBankMinutes,reflection:5};
  result.push({...unit,editorialReviewed:true,sessionRole:'teaching',pacing,teachingMinutes:75-pacing.bank,tutorial:{...unit.tutorial,sections:[schedule(pacing),...unit.tutorial.sections,{id:'independent-defense',title:'Defend the architecture before checking the answer',paragraphs:[
   `Use the worked example as a prediction exercise: cover its next step, write the action you expect and its consequence, then compare. For the independent case, start with: ${unit.tutorial.practice.q}`,
   `Draw the request or data path, name where authorization and failure handling occur, and compare the strongest two proposals. Then change the constraint: ${unit.tutorial.transfer.q} State which part of your first design survives and which part must change. An answer letter alone does not complete this reasoning exercise.`,
  ]}]}});
  if(!allocation.application.length)continue;
  const id=unit.id+'-application';
  const cases=saaApplicationCase(unit.id.replace(/^saa-/,''));
  const appPacing:DailyPacing={recall:8,teaching:0,workedExample:10,reasoning:50-allocation.applicationBankMinutes,bank:allocation.applicationBankMinutes,reflection:7};
  const appIds=new Set(allocation.application);
  for(const row of next){if(appIds.has(row.id)){row.primaryDayId=id;row.sections.push({lessonId:id,sectionId:'decision-boundaries'});}}
  const decisions=unit.tutorial.sections.find(s=>s.id==='decision-boundaries');
  if(!decisions)throw Error('Application requires a self-contained decision recap: '+id);
  result.push({...unit,id,title:unit.title+' — changed requirements',objective:'Independently defend the decisions, solve every remaining related question, and repair the reasoning behind mistakes.',editorialReviewed:true,sessionRole:'application',pacing:appPacing,teachingMinutes:75-appPacing.bank,
   prerequisites:[unit.id],prerequisiteSummary:`Recall ${unit.title.toLowerCase()}. The mechanism recap below makes this session usable when browsing ahead; the earlier lesson remains available for the longer worked explanation.`,
   tutorial:{...unit.tutorial,...cases,sections:[schedule(appPacing),{id:'application-brief',title:'Retrieve, predict, then change the requirement',paragraphs:[
    `Without the recap, explain the mechanism needed in this case: ${cases.check.q} Include what the system does on failure and the limit of the proposed control. Then check your explanation against the mechanism recap.`,
    `For the design case, write two plausible architectures: ${cases.practice.q} Trace an ordinary request and one failing request through both. Specify which constraint eliminates the weaker design. Use the transfer case to test your rule under changed requirements: ${cases.transfer.q}`,
   ]},{...decisions,paragraphs:[...decisions.paragraphs]}],
   example:{title:'A worked defense, followed by a changed constraint',steps:[
    `Predict before reading: ${cases.check.q}`,
    `The deciding mechanism is: ${cases.check.why}`,
    `Now apply that mechanism independently: ${cases.practice.q} Write the rejected alternative and the consequence it would produce before revealing feedback.`,
   ],result:'The useful result is a causal explanation that survives the changed case, followed by correction of every mistaken assumption.'},
   misconception:{claim:'Recognizing an answer from the earlier lesson demonstrates exam readiness.',correction:'Familiarity can improve completion while concealing a weak causal model. Write a prediction before the options, defend against the closest alternative, and revisit missed distinctions later without the explanation visible.'},
   recap:['Explain the deciding requirement and mechanism without looking.','Reject the closest alternative with a concrete failure or cost consequence.','Finish the complete assigned bank across as many saved sittings as needed and repair every mistake.'],
  },
  });
 }
 return {units:result,placements:next};
}
