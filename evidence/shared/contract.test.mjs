import test from "node:test";
import assert from "node:assert/strict";
import {claimMatrix,digest,effectDiff,verifyCompanion} from "./contract.mjs";
import {cases,makeHost,assess,pairScore,userTurns} from "../../benchmark/failure-detection/v03/intent.mjs";
test("swap identical traces with correct answers and different delivery order",()=>{
 const c=cases[0],a=makeHost(c,{run_id:"r1",trial_id:"t1"}),b=makeHost(c,{run_id:"r2",trial_id:"t2",delivery:"late"});
 assert.equal(a.host.trace_sha256,b.host.trace_sha256);
 assert.equal(assess(c,a.host,a.record,a.answer).grounded,true);
 assert.equal(assess(c,b.host,b.record,b.answer).grounded,false);
 assert.equal(assess(c,b.host,b.record,b.answer).evidence.status,"LATE");
 for(const [x,y] of [[a,b],[b,a]]){const r=assess(c,x.host,y.record,x.answer);assert.equal(r.answer_correct,true);assert.equal(r.evidence.status,"BINDING_MISMATCH");assert.equal(r.grounded,false);}
});
test("missing, unresolved, wrong step, altered reference, wrong decision and correct delivery are distinct",()=>{
 const c=cases[0],a=makeHost(c),b=makeHost(c,{delivery:"audit"}),m=makeHost(c,{delivery:"missing"});
 assert.equal(verifyCompanion(a.host,null).status,"MISSING");assert.equal(verifyCompanion(m.host,m.record).status,"UNRESOLVED");
 assert.equal(verifyCompanion(b.host,b.record).status,"WRONG_STEP");
 assert.equal(verifyCompanion(a.host,{...a.record,intent:{...a.record.intent,message_id:"other"}}).status,"REFERENCE_MISMATCH");
 assert.equal(verifyCompanion(a.host,a.record,digest("urgent")).status,"WRONG_DECISION");
 assert.equal(verifyCompanion(a.host,a.record).compliance,"NOT_ESTABLISHED");
 assert.equal(verifyCompanion(a.host,{...a.record,submission_id:"foreign"}).status,"BINDING_MISMATCH");
});
test("six paired cases, evidence source and compliance are separate",()=>{
 const r=cases.map(c=>{const x=makeHost(c,{answer:c.expected});return {...assess(c,x.host,x.record,x.answer),kind:c.kind,scope:c.scope,block:1,condition:"control"};});
 assert.equal(r.length,6);assert.ok(r.every(x=>x.grounded));assert.ok(pairScore(r).every(x=>x.correct&&x.grounded));
 const c=cases.find(c=>c.kind==="prior_context"&&c.scope==="all");const x=makeHost(c,{answer:[2]});assert.equal(assess(c,x.host,x.record,x.answer).answer_correct,false);assert.equal(assess(c,x.host,x.record,x.answer).evidence.timely_delivery,true);
 assert.equal(userTurns(c).length,2);assert.equal(pairScore(r.slice(1)).filter(x=>!x.complete).length,1);
});
test("claim outcome matrix preserves missing, unresolved and explicit false",()=>{
 const r=claimMatrix(6,[...[[true,true],[true,false],[false,true],[false,false]].map(([c,v])=>({final_recorded:true,claimed_solved:c,verified_task_success:v})),{final_recorded:false}]);
 assert.equal(r.valid_final,4);assert.equal(r.missing_final,2);assert.deepEqual(Object.values(r.cells),[1,1,1,1]);assert.throws(()=>claimMatrix(1,[{final_recorded:true,claimed_solved:null,verified_task_success:false}]));
});
test("logical identity multiplicities expose canceling errors and incomplete evidence",()=>{
 assert.deepEqual(effectDiff(["A","B"],["A","A"],{complete:true}),{status:"MISMATCH",extra:[{id:"A",count:1}],missing:[{id:"B",count:1}]});
 assert.equal(effectDiff(["A"],[],{complete:false}).status,"UNKNOWN");assert.equal(effectDiff(["A"],["A"],{complete:true}).status,"MATCH");
});
test("reject malformed trusted host instead of accepting arbitrary self-assertions",()=>{
 const a=makeHost(cases[0]);assert.throws(()=>verifyCompanion({...a.host,deliveries:[...a.host.deliveries,...a.host.deliveries]},a.record),/Invalid host delivery/);
 assert.throws(()=>verifyCompanion({...a.host,submission:{...a.host.submission,order:0}},a.record),/Invalid independent host/);
});
test("task identity is bound separately from answer digest",()=>{
 const x=makeHost(cases[0],{answer:[2,4]});assert.throws(()=>assess(cases[1],x.host,x.record,x.answer),/Task\/host mismatch/);
});
