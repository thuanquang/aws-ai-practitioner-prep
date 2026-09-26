import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { tracks } from '../src/lib/certification/tracks';
import { buildDailyCurriculum } from '../src/lib/certification/daily';
import { migrateCurriculumProgress } from '../src/lib/certification/curriculum-progress';
import { expandProgress, compactProgress } from '../src/lib/certification/progress-storage';

// GET only. Never print or persist personal notes, answers, chats or question IDs.
const stable=(value:unknown):unknown=>Array.isArray(value)?value.map(stable):value&&typeof value==='object'?Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,stable(v)])):value;
const digest=(value:unknown)=>createHash('sha256').update(JSON.stringify(stable(value))).digest('hex');
async function main() {
const reports=[];
for(const track of Object.values(tracks)) {
  const response=await fetch(`https://aws-ai-practitioner-prep-henna.vercel.app/api/certification/progress?track=${track.id}`,{cache:'no-store',headers:process.env.VERCEL_AUTOMATION_BYPASS_SECRET ? {'x-vercel-protection-bypass':process.env.VERCEL_AUTOMATION_BYPASS_SECRET}:undefined});
  assert.ok(response.ok,`${track.id}: read-only progress fetch failed`);
  assert.ok(response.headers.get('content-type')?.includes('application/json'),`${track.id}: authenticated automation access is required`);
  const payload=await response.json();
  const before=track.state.progressSchema.parse(expandProgress(payload.progress ?? track.state.emptyProgress()));
  const after=migrateCurriculumProgress(before,buildDailyCurriculum(track),track.questionById,track.curriculum!.version);
  for(const field of ['active','history','records','chats','days','course','startedOn'] as const)
    assert.ok(digest(before[field])===digest(after[field]),`${track.id}: ${field} changed during migration`);
  for(const [id,record] of Object.entries(before.daily)) {
    const unchanged=after.daily[id];
    const archived=after.daily[`${id}@${record.contentVersion ?? 'legacy'}`];
    assert.ok([unchanged,archived].some(candidate=>candidate&&Object.entries(record).every(([key,value])=>digest(value)===digest(candidate[key as keyof typeof candidate]))),`${track.id}: a historical daily record was not preserved`);
  }
  assert.ok(digest(after)===digest(track.state.progressSchema.parse(compactProgress(after))),`${track.id}: compact storage round trip changed data`);
  reports.push({track:track.id,remoteRevision:payload.revision,readOnly:true,writes:0,history:before.history.length,hasActive:Boolean(before.active),records:Object.keys(before.records).length,notes:Object.values(before.records).filter(r=>r.note).length,bookmarks:Object.values(before.records).filter(r=>r.bookmarked).length,oldDailyRecords:Object.keys(before.daily).length,result:'all checked personal study fields and historical records preserved'});
}
const report={checkedAt:new Date().toISOString(),mode:'Production GET and in-memory migration only; no persistence',tracks:reports};
writeFileSync('docs/verification/2026-09-26-production-migration.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report,null,2));
}
void main().catch(error=>{console.error(error instanceof Error ? error.message : 'Read-only verification failed');process.exitCode=1;});
