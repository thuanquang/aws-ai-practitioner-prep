import test from 'node:test';
import assert from 'node:assert/strict';
import { compactProgress, expandProgress } from '../src/lib/certification/progress-storage';
test('lossless snapshot storage keeps distinct revisions and every session while deduplicating repeats',()=>{
 const original={id:'question',correct:[0],explanation:'Original explanation '.repeat(500)};
 const corrected={...original,correct:[1],explanation:'Revised key'};
 const run=(id:number,q=original)=>({id:String(id),answers:{question:[0]},questionSnapshots:{question:q}});
 const progress={active:run(200,corrected),history:Array.from({length:200},(_,i)=>run(i)),records:{question:{note:'**Keep this**',bookmarked:true}}};
 const packed=compactProgress(progress);
 assert.deepEqual(expandProgress(JSON.parse(JSON.stringify(packed))),progress);
 assert.ok(JSON.stringify(packed).length<JSON.stringify(progress).length/10);
 assert.deepEqual(expandProgress(progress),progress);
});
test('missing frozen snapshot references fail instead of silently using a current key',()=>{
 assert.throws(()=>expandProgress({snapshotPool:[],history:[{snapshotRefs:{q:9}}]}),/snapshot/i);
});
