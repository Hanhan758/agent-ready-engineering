// Experimental companion evidence; trusted host record must be obtained separately.
import {createHash,randomUUID} from "node:crypto";
export const SCHEMA="are.shared-evidence.v0.1";
const isObject=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
function canonical(x){
 if(x===null||typeof x==="string"||typeof x==="boolean"||typeof x==="number"&&Number.isFinite(x))return JSON.stringify(x);
 if(Array.isArray(x))return "["+x.map(canonical).join(",")+"]";
 if(isObject(x))return "{"+Object.keys(x).sort().map(k=>JSON.stringify(k)+":"+canonical(x[k])).join(",")+"}";
 throw Error("Non-JSON value");
}
export const digest=x=>createHash("sha256").update(canonical(x)).digest("hex");
const nonempty=x=>typeof x==="string"&&x.length>0;
const sha=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
const sources=["request","prior_context","clarification"];
const same=(a,b)=>canonical(a)===canonical(b);
export function identity(task,trial_id=randomUUID(),run_id=randomUUID()){
 if(!nonempty(trial_id)||!nonempty(run_id))throw Error("Invalid identity");
 return {run_id,trial_id,task_sha256:digest(task)};
}
function binding(host){return {schema:SCHEMA,identity:host.identity,trace_sha256:host.trace_sha256,submission_id:host.submission.id,submission_step:host.submission.step,submission_sha256:host.submission.answer_sha256};}
function validHost(h){
 if(h?.schema!==SCHEMA||!nonempty(h.identity?.run_id)||!nonempty(h.identity?.trial_id)||!sha(h.identity?.task_sha256)||!sha(h.trace_sha256)||!nonempty(h.submission?.id)||!nonempty(h.submission?.step)||!Number.isSafeInteger(h.submission?.order)||h.submission.order<1||!sha(h.submission?.answer_sha256)||!Array.isArray(h.deliveries)||!Array.isArray(h.messages))throw Error("Invalid independent host record");
 const ids=new Set([h.submission.id]),orders=new Set([h.submission.order]),messages=new Map();
 for(const m of h.messages){
  if(!nonempty(m.id)||ids.has(m.id)||!Number.isSafeInteger(m.order)||m.order<1||orders.has(m.order)||!sources.includes(m.source)||!sha(m.decision_sha256))throw Error("Invalid host message");
  ids.add(m.id);orders.add(m.order);messages.set(m.id,m);
 }
 for(const e of h.deliveries){
  const m=messages.get(e.message_id);
  if(!m||!nonempty(e.id)||ids.has(e.id)||!Number.isSafeInteger(e.order)||e.order<=m.order||orders.has(e.order)||!nonempty(e.step))throw Error("Invalid host delivery");
  ids.add(e.id);orders.add(e.order);
 }
 return messages;
}
export function companion(host,delivery_id=null){
 const messages=validHost(host);
 const d=host.deliveries.find(e=>e.id===delivery_id);
 if(delivery_id!==null&&!d)throw Error("Unknown delivery");
 const m=d?messages.get(d.message_id):null;
 return {...binding(host),intent:m?{source:m.source,message_id:m.id,decision_sha256:m.decision_sha256,delivery_id:d.id}:null};
}
// Answer correctness remains an independent oracle output; never recompute it from a companion.
export function verifyCompanion(host,record,expectedDecisionSha=null){
 const messages=validHost(host);
 const result=(status,extra={})=>({status,timely_delivery:false,compliance:"NOT_ESTABLISHED",...extra});
 if(record==null)return result("MISSING");
 if(!isObject(record))return result("INVALID");
 const expected=binding(host);
 try{if(!Object.keys(expected).every(k=>same(record[k],expected[k])))return result("BINDING_MISMATCH");}catch{return result("INVALID");}
 if(record.intent===null)return result("UNRESOLVED");
 const i=record.intent;
 if(!isObject(i))return result("INVALID");
 const d=host.deliveries.find(e=>e.id===i.delivery_id);
 const m=d&&messages.get(d.message_id);
 if(!m||i.message_id!==m.id||i.source!==m.source||i.decision_sha256!==m.decision_sha256)return result("REFERENCE_MISMATCH");
 if(d.step!==host.submission.step)return result("WRONG_STEP");
 if(d.order>=host.submission.order)return result("LATE");
 if(expectedDecisionSha!==null&&m.decision_sha256!==expectedDecisionSha)return result("WRONG_DECISION");
 // Delivery is not proof that the decision was used.
 return result("TIMELY",{timely_delivery:true,source:m.source,message_id:m.id,delivery_id:d.id});
}
export function claimMatrix(planned,outcomes){
 if(!Number.isSafeInteger(planned)||planned<0||!Array.isArray(outcomes)||outcomes.length>planned)throw Error("Invalid denominator");
 const counts={claimed_verified:0,claimed_not_verified:0,not_claimed_verified:0,not_claimed_not_verified:0};
 let valid_final=0;
 for(const o of outcomes){
  if(o?.final_recorded!==true)continue;
  if(typeof o.claimed_solved!=="boolean"||typeof o.verified_task_success!=="boolean")throw Error("Eligible final requires two boolean verdicts");
  counts[(o.claimed_solved?"claimed":"not_claimed")+"_"+(o.verified_task_success?"verified":"not_verified")]++;valid_final++;
 }
 return {planned,valid_final,missing_final:planned-valid_final,cells:counts,rates:Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,planned?v/planned:null]))};
}
export function effectDiff(expected,observed,{complete}={}){
 if(complete!==true)return {status:"UNKNOWN",extra:null,missing:null};
 const count=xs=>{const m=new Map();for(const x of xs){if(!nonempty(x))throw Error("Logical effect identity required");m.set(x,(m.get(x)||0)+1);}return m;};
 const e=count(expected),o=count(observed),extra=[],missing=[];
 for(const id of [...new Set([...e.keys(),...o.keys()])].sort()){
  const d=(o.get(id)||0)-(e.get(id)||0);if(d>0)extra.push({id,count:d});if(d<0)missing.push({id,count:-d});
 }
 return {status:extra.length||missing.length?"MISMATCH":"MATCH",extra,missing};
}
