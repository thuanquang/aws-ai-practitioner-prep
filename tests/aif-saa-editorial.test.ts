import test from 'node:test';
import assert from 'node:assert/strict';
import imported from '../src/lib/certification/imported.json';
import rows from '../docs/verification/aif-v2-review-batch-20.json';
import corrections from '../docs/verification/aif-v2-corrections-saa.json';
import { aifSaaTeaching } from '../src/lib/certification/aif/curriculum-saa-teaching';

test('the final AIF batch explicitly covers all 99 assigned unreviewed identities',()=>{
 const expected=imported.slice(740,840).map(q=>q.id).filter(id=>id!=='community-mock:3.4-003');
 assert.equal(rows.length,99);assert.equal(new Set(rows.map(row=>row[0])).size,99);
 assert.deepEqual(new Set(rows.map(row=>row[0])),new Set(expected));
 for(const row of rows)assert.ok(row[4].length>80,row[0]);
});

test('current service constraints and comparison assumptions are repaired explicitly',()=>{
 assert.match(corrections['community-mock:3.3-011'].options[2],/on-demand or provisioned/);
 assert.match(corrections['community-mock:3.3-025'].prompt,/selected a supported Provisioned Throughput/);
 assert.match(corrections['community-mock:3.4-029'].prompt,/same tokenizer/);
 assert.match(corrections['community-mock:4.1-005'].prompt,/existing SageMaker Clarify/i);
 assert.match(corrections['community-mock:4.1-009'].prompt,/already uses Amazon A2I/);
 assert.match(corrections['community-mock:4.1-025'].options[0],/minimization/);
 assert.match(corrections['community-mock:4.1-030'].explanation,/Masking specific identifiers/);
});

test('new teaching exposes the decisive boundaries instead of simply naming answers',()=>{
 const prose=(key:string)=>aifSaaTeaching[key].sections.flatMap(s=>s.paragraphs).join(' ');
 assert.match(prose('customization'),/Evaluation may itself need temporary inference/);
 assert.match(prose('generative-evaluation'),/tokenization/);
 assert.match(prose('generative-evaluation'),/lower measured change/);
 assert.match(prose('sagemaker'),/application must implement its own confidence threshold/);
 assert.match(prose('guardrails'),/detect mode/);
 assert.match(prose('guardrails'),/tool-call arguments, tool results/);
 assert.match(prose('responsibility'),/does not explain an individual prediction/);
 assert.match(prose('metrics'),/interest or confusion/);
});
