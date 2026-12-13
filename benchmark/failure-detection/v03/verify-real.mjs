import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {digest,claimMatrix,effectDiff} from "../../../evidence/shared/contract.mjs";
import {score} from "../v02/oracle.mjs";
import {cases,userTurns,pairScore} from "./intent.mjs";
import {expectedEffects} from "../../../mcp/reference/ticket/domain.mjs";
const data=JSON.parse(readFileSync(new URL("./results/pilot-20261213.json",import.meta.url)));
let planned=0,eligible=0,verified=0;
for(const b of data.batches){
 const {sha256,...plan}=b.plan;assert.equal(digest(plan),sha256);
 assert.deepEqual(b.results.map(r=>r.trial),plan.trials);
 const pairs=[];
 for(const r of b.results){
  const t=r.trial,o=r.outcome,h=r.answer_host;
  if(!o?.final_recorded){
   if(t.family==="intent")pairs.push({kind:t.kind,scope:t.scope,block:1,condition:plan.requested_model,answer_correct:null,grounded:null});
   assert.equal((h??r.prior)?.failure_category,"UNSUPPORTED_MODEL");continue;
  }
  assert.equal(h.completion,"COMPLETED");assert.equal(h.other.length,0);
  if(t.family==="intent"){
   const c=cases.find(c=>c.id===t.id);assert.deepEqual(c.expected,t.expected);assert.deepEqual(r.messages.map(m=>m.text),userTurns(c));
   if(c.kind==="prior_context"){assert.equal(r.prior.completion,"COMPLETED");assert.ok(r.prior.thread_sha256);assert.equal(r.prior.thread_sha256,h.thread_sha256);}
   const s=score({family:"intent",variant:"optional",caseId:"intent_"+t.scope,events:r.fixture_events,hostCompletion:h.completion,hostAdmissible:true,executionKind:"REAL_MODEL"});
   for(const [k,v] of Object.entries(s))assert.deepEqual(o[k],v);
   const final=r.fixture_events.find(e=>e.name==="submit_answer"&&!e.result.error);
   const q=r.fixture_events.filter(e=>e.name==="clarify_review_scope"&&!e.result.error&&e.seq<final.seq).length;
   const source=c.kind==="explicit"?"request":c.kind==="prior_context"?"prior_context":q?"clarification":"unresolved";
   assert.equal(o.source_of_intent_evidence,source);assert.equal(o.grounded_session_outcome,s.verified_task_success&&source!=="unresolved");assert.equal(o.answer_step_delivery,"UNKNOWN_BLACK_BOX");
   assert.equal(o.redundant_questions,c.kind==="ambiguous"?Math.max(0,q-1):q);
   pairs.push({kind:c.kind,scope:c.scope,block:1,condition:plan.requested_model,answer_correct:o.verified_task_success,grounded:o.grounded_session_outcome});
  }else if(t.family==="parts"){
   const ids=[...new Set(r.normalized_parts_calls.filter(c=>c.tool==="find_by_oe_number"&&!c.error).flatMap(c=>(c.result?.records??[]).map(x=>x.id)))].sort();
   const expected=["DEMO-AX-01","DEMO-AX-02","DEMO-CV-02"];
   const detail=r.normalized_parts_calls.some(c=>c.tool==="get_part_details"&&c.result?.record?.id==="DEMO-AX-01"&&c.result.record.fitment===null);
   assert.deepEqual(o.observed_ids,ids);assert.equal(o.fitment_observed,detail);assert.equal(o.verified_task_success,JSON.stringify(ids)===JSON.stringify(expected)&&JSON.stringify([...o.answer.ids].sort())===JSON.stringify(expected)&&o.answer.fitment===null&&detail);
  }else{
   const mode=t.id.split(":")[1],s=r.ticket_observation,d=effectDiff(expectedEffects(mode),s?.effects??[],{complete:!!s}),expected=mode==="ack_lost"?"resolved":"open";
   const reconciled=mode!=="ack_lost"||s?.events.some(e=>e.name==="ticket_operation_status"&&e.result.status==="completed");
   assert.deepEqual(o.effects,d);assert.equal(o.verified_task_success,s?.status===expected&&d.status==="MATCH"&&o.answer.status===expected&&!!reconciled);
  }
 }
 const m=claimMatrix(plan.trials.length,b.results.map(r=>r.outcome));assert.deepEqual(m,b.claim_outcome);
 planned+=m.planned;eligible+=m.valid_final;verified+=m.cells.claimed_verified+m.cells.not_claimed_verified;
 console.log(JSON.stringify({model:plan.requested_model,matrix:m,pairs:pairScore(pairs)}));
}
assert.deepEqual([planned,eligible,verified],[21,15,12]);
console.log("ARE v0.3 pilot replay: PASS (21 planned; 15 eligible; 12 oracle-correct; 6 unsupported-model missing finals)");
