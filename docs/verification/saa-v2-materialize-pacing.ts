import fs from 'node:fs';
import { saaUnpacedCurriculum as saaCurriculum } from '../../src/lib/certification/saa/curriculum-v2';
import { questions } from '../../src/lib/certification/saa/questions';
import { dailyOriginalQuestions } from '../../src/lib/certification/saa/daily';
const sourceQuestions=new Map([...questions,...dailyOriginalQuestions,...saaCurriculum.originals].map(q=>[q.id,q]));
const bank=saaCurriculum.placements.filter(p=>p.status==='approved'||p.status==='corrected');
const cost=(id:string)=>{const p=bank.find(p=>p.id===id)!;const kind=p.correction?.kind??sourceQuestions.get(id)!.kind;return kind==='multiple'?3.5:kind==='single'?2.5:4;};
const allocations:Record<string,{teaching:string[];application:string[];teachingBankMinutes:number;applicationBankMinutes:number}>={};
for(const unit of saaCurriculum.units){
 const all=bank.filter(p=>p.primaryDayId===unit.id).map(p=>p.id);const total=all.reduce((n,id)=>n+cost(id),0);
 if(total<=35){allocations[unit.id]={teaching:all,application:[],teachingBankMinutes:total,applicationBankMinutes:0};continue;}
 // One required application block holds at most 45 minutes. Main teaching keeps
 // the remainder plus at least 17.5 minutes of first applied practice. Every ID is retained.
 const target=Math.max(17.5,total-45);let used=0,split=0;
 while(split<all.length&&used<target){used+=cost(all[split++]);}
 allocations[unit.id]={teaching:all.slice(0,split),application:all.slice(split),teachingBankMinutes:used,applicationBankMinutes:total-used};
}
fs.writeFileSync('src/lib/certification/saa/curriculum-session-bank.json',JSON.stringify(allocations,null,2)+'\n');
console.log(JSON.stringify({teaching:Object.keys(allocations).length,application:Object.values(allocations).filter(x=>x.application.length).length,bankMinutes:Object.values(allocations).reduce((n,x)=>n+x.teachingBankMinutes+x.applicationBankMinutes,0)}));
