import fs from 'node:fs';
import bank from '../../src/lib/certification/imported.json';
import {aifUnpacedCurriculum as c} from '../../src/lib/certification/aif/curriculum-v2';
import type {AifSessionAllocation} from '../../src/lib/certification/aif/curriculum-pacing';
const kind=new Map(bank.map(q=>[q.id,q.kind]));
const minutes=(id:string)=>kind.get(id)==='multiple'?3.5:['ordering','matching'].includes(kind.get(id)??'')?4:2.5;
const out:Record<string,AifSessionAllocation[]>={};
for(const u of c.units){
 const assigned=c.placements.filter(p=>p.primaryDayId===u.id&&['approved','corrected'].includes(p.status));
 const reading=(sections:typeof u.tutorial.sections)=>Math.max(3,Math.ceil(sections.flatMap(s=>s.paragraphs).join(' ').split(/\s+/).length/110));
 const first:AifSessionAllocation={id:u.id,questionIds:[],sectionIds:u.tutorial.sections.map(s=>s.id!),teaching:reading(u.tutorial.sections),bank:0};
 if(first.teaching>35)throw Error('Split teaching boundary before allocating: '+u.id);
 const plans=[first];
 for(const row of assigned){
  let p=plans.at(-1)!;const refs=row.sections.filter(r=>r.lessonId===u.id).map(r=>r.sectionId);
  let sectionIds=[...new Set([...p.sectionIds,...refs])];let teaching=plans.length===1?first.teaching:reading(u.tutorial.sections.filter(s=>sectionIds.includes(s.id!)));
  if(teaching+p.bank+minutes(row.id)>45){
   const suffix=row.id.replace(/^cloudcertprep:aif-q/,'q').replace(/^community-mock:/,'').replace(/[^a-zA-Z0-9-]/g,'-');
   p={id:`${u.id}-apply-${suffix}`,questionIds:[],sectionIds:refs,teaching:reading(u.tutorial.sections.filter(s=>refs.includes(s.id!))),bank:0};plans.push(p);sectionIds=refs;teaching=p.teaching;
  }
  p.questionIds.push(row.id);p.sectionIds=sectionIds;p.teaching=teaching;p.bank+=minutes(row.id);
 }
 out[u.id]=plans;
}
fs.writeFileSync('src/lib/certification/aif/curriculum-session-bank.json',JSON.stringify(out,null,2)+'\n');
console.log(JSON.stringify({units:Object.keys(out).length,sessions:Object.values(out).flat().length,assigned:Object.values(out).flat().reduce((n,p)=>n+p.questionIds.length,0)}));
