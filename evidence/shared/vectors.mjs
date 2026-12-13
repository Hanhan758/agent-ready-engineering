import assert from "node:assert/strict";
import {cases,makeHost,assess} from "../../benchmark/failure-detection/v03/intent.mjs";
const c=cases[0],a=makeHost(c,{run_id:"run-timely",trial_id:"trial-timely"}),b=makeHost(c,{run_id:"run-late",trial_id:"trial-late",delivery:"late"}),m=makeHost(c,{run_id:"run-missing",trial_id:"trial-missing",delivery:"missing"}),w=makeHost(c,{run_id:"run-audit",trial_id:"trial-audit",delivery:"audit"});
const vectors=[];
function add(id,x,record,status,grounded){const actual=assess(c,x.host,record,x.answer);assert.equal(actual.evidence.status,status);assert.equal(actual.grounded,grounded);assert.equal(actual.answer_correct,true);vectors.push({id,case:c,host:x.host,companion:record,answer:x.answer,expected:{status,grounded,answer_correct:true}});}
add("timely",a,a.record,"TIMELY",true);add("late",b,b.record,"LATE",false);add("swap-a",a,b.record,"BINDING_MISMATCH",false);add("swap-b",b,a.record,"BINDING_MISMATCH",false);add("missing",a,null,"MISSING",false);add("unresolved",m,m.record,"UNRESOLVED",false);add("wrong-step",w,w.record,"WRONG_STEP",false);add("wrong-ref",a,{...a.record,intent:{...a.record.intent,message_id:"foreign"}},"REFERENCE_MISMATCH",false);
console.log(JSON.stringify({schema:"are.shared-evidence.vectors.v0.1",classification:"DETERMINISTIC_SYNTHETIC",vectors},null,2));
