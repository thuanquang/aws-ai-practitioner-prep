import type { CurriculumPackage, CurriculumUnit, DailyPacing, QuestionPlacement } from '../curriculum-types';
import allocationData from './curriculum-session-bank.json';
import { aifApplicationCases } from './curriculum-application-cases';
import { aifContinuationCases } from './curriculum-continuation-cases';
export type AifSessionAllocation={id:string;questionIds:string[];sectionIds:string[];teaching:number;bank:number};
const allocations=allocationData as Record<string,AifSessionAllocation[]>;
const pacing=(teaching:number,bank:number):DailyPacing=>({recall:5,teaching,workedExample:10,reasoning:55-teaching-bank,bank,reflection:5});
const schedule=(p:DailyPacing)=>({id:'session-pacing',title:'Your 75-minute reasoning session',paragraphs:[
  `Spend ${p.recall} minutes recalling earlier ideas without looking, ${p.teaching} minutes studying the mechanisms, ${p.workedExample} minutes predicting each worked step, ${p.reasoning} minutes defending the changed scenarios, ${p.bank} minutes on this complete required assignment, and ${p.reflection} minutes repairing your reasoning. These are workload estimates; save and resume when a careful answer takes longer.`,
  'Before opening an explanation, write the decisive constraint, what your design does, and why the closest competing design fails. Then change the requirement and predict which decision changes. Repair every mistake, including an answer that was correct for the wrong reason. Recognition and retries improve completion but do not establish independent readiness.',
]});
/** Membership is read from a materialized full-bank partition, never selected by tags or a runtime sample. */
export function paceAifCurriculum(base:CurriculumPackage):CurriculumPackage{
 const units:CurriculumUnit[]=[];const placements=base.placements.map(p=>({...p,sections:[...p.sections]}));const family=new Map<string,string[]>();
 for(const unit of base.units){
  const plans=allocations[unit.id];if(!plans){units.push(unit);continue;}
  const authored=aifApplicationCases(unit.id.slice(4));family.set(unit.id,plans.map(p=>p.id));
  plans.forEach((plan,index)=>{
   const p=pacing(plan.teaching,plan.bank);if(p.reasoning<10)throw Error('AIF workload leaves too little independent reasoning: '+plan.id);
   const originalSections=index===0?unit.tutorial.sections:unit.tutorial.sections.filter(s=>plan.sectionIds.includes(s.id??''));
   const ids=new Set(plan.questionIds);
   for(const row of placements)if(ids.has(row.id)){
    row.primaryDayId=plan.id;
    if(index>0)row.sections.push(...row.sections.filter(r=>r.lessonId===unit.id&&plan.sectionIds.includes(r.sectionId)).map(r=>({...r,lessonId:plan.id})));
   }
   const variation=index===0?undefined:aifContinuationCases[unit.id.slice(4)]?.[index-1];
   if(index>0&&!variation)throw Error('Missing distinct continuation scenario: '+plan.id);
   const practice=index===0?authored.practice:authored.transfer;
   const transfer=index===0?authored.transfer:authored.practice;
   units.push({...unit,id:plan.id,sessionRole:index===0?'teaching':'application',pacing:p,teachingMinutes:75-p.bank,
    title:index===0?unit.title:unit.title+' — '+(placements.find(r=>ids.has(r.id))?.testedConcepts[0]?.replace(/^aif-/,'').replaceAll('-',' ')??'applied reasoning'),
    concepts:[...new Set([...unit.concepts,plan.id,...placements.filter(r=>ids.has(r.id)).flatMap(r=>r.testedConcepts)])],
    prerequisites:index===0?unit.prerequisites:[unit.id],
    prerequisiteSummary:index===0?unit.prerequisiteSummary:`Recall the earlier ${unit.title.toLowerCase()} lesson. ${unit.prerequisiteSummary}`,
    tutorial:{...unit.tutorial,practice,transfer,sections:[schedule(p),...(index>0?[{id:'prerequisite-bridge',title:'Mechanism recap for browsing ahead',paragraphs:[unit.prerequisiteSummary]}]:[]),...originalSections,
      {id:'independent-design-defense',title:'Make the comparison before looking at the choices',paragraphs:[
       ...(variation?[`This session's new constraint: ${variation}`]:[]),
       `Case: ${practice.q} Write two plausible designs and trace their effects. Identify which fact would have to change for the rejected design to become appropriate.`,
       `Changed case: ${transfer.q} Explain which mechanism from the first case still applies and which constraint now controls the choice. A correct letter without that distinction is incomplete reasoning.`,
       index>0?'These teaching cases intentionally revisit the earlier lesson. Treat them as retrieval practice, not unseen readiness evidence. The complete bank assignment below continues with its own explicit IDs; all mistakes remain part of review.':'The bank is split into saved 75-minute assignments when the topic needs more practice. Every approved related item remains required, and later application days identify the mechanism being exercised.',
      ]}],
      example:index===0?unit.tutorial.example:{title:'Trace a changed requirement through the mechanism',steps:[`Write the decision before checking the recap: ${variation}`,`Mechanism to test against that decision: ${originalSections.find(s=>s.id!=='prerequisite-bridge')?.paragraphs[0]??unit.prerequisiteSummary}`,`Trace one successful case and one failure. Name the control or evidence the rejected design lacks, then state the smallest requirement change that would make it appropriate.`],result:'A causal defense under this session’s distinct constraint, followed by correction of mistaken assumptions. The short multiple-choice cases intentionally reinforce earlier teaching and are not unseen readiness evidence.'},
    }});
  });
 }
 return {...base,units,placements,coverage:base.coverage.map(c=>({...c,unitIds:[...new Set(c.unitIds.flatMap(id=>family.get(id)??[id]))]}))};
}
