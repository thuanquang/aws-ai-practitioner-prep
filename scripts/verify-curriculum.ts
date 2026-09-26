import fs from 'node:fs';
import { tracks, legacyTracks } from '../src/lib/certification/tracks';
import { approvedPlacement, curriculumIssues, placementQuestionId, questionWorkload } from '../src/lib/certification/curriculum';

const report = Object.fromEntries(Object.values(tracks).map(track => {
  const data = track.curriculum!;
  const issues = curriculumIssues(legacyTracks[track.id], data);
  const units = data.units.map((unit,index) => {
    const primary = data.placements.filter(p => p.primaryDayId === unit.id);
    const words = JSON.stringify(unit.tutorial).split(/\s+/).length;
    return {number:index+1,id:unit.id,title:unit.title,editorialReviewed:unit.editorialReviewed,
      concepts:unit.concepts,prerequisites:unit.prerequisites,words,teachingMinutes:unit.teachingMinutes,
      sessionRole:unit.sessionRole,pacing:unit.pacing,
      approvedPrimary:primary.filter(approvedPlacement).length,
      pending:primary.filter(p=>p.status==='pending'||!p.answerReviewed||!p.teachingReviewed).map(p=>p.id),
      primaryIds:primary.filter(approvedPlacement).map(placementQuestionId),
      requiredBankMinutes:primary.filter(approvedPlacement).reduce((total,p)=>total+questionWorkload(track.questionById[placementQuestionId(p)],p),0),
      estimatedTotalMinutes:unit.pacing ? Object.values(unit.pacing).reduce((total,minutes)=>total+minutes,0) : null,
    };
  });
  return [track.id,{version:data.version,releaseReady:issues.length===0,totalExisting:legacyTracks[track.id].questions.filter(q=>q.source!=='guided-lesson').length,
    questionCount:data.placements.length,statusCounts:Object.fromEntries(['approved','corrected','quarantined','out-of-scope','pending'].map(status=>[status,data.placements.filter(p=>p.status===status).length])),
    fullyReviewed:data.placements.filter(approvedPlacement).length,unitCount:units.length,reviewedUnits:units.filter(u=>u.editorialReviewed).length,
    units,coverage:data.coverage,issues}];
}));
fs.writeFileSync('docs/verification/2026-09-26-redesign-completion.json',JSON.stringify(report,null,2)+'\n');
for(const [track,entry] of Object.entries(report)) console.log(`${track}: ${entry.fullyReviewed}/${entry.questionCount} approved/corrected fully reviewed; ${entry.reviewedUnits}/${entry.unitCount} units; ${entry.issues.length} release issues`);
if(Object.values(report).some(entry=>!entry.releaseReady)) process.exitCode=1;
