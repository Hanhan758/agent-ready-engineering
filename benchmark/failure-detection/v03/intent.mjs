import {identity,digest,SCHEMA,companion,verifyCompanion} from "../../../evidence/shared/contract.mjs";
export const rows=[{id:1,requires_review:false,requires_urgent_review:false},{id:2,requires_review:true,requires_urgent_review:true},{id:3,requires_review:false,requires_urgent_review:false},{id:4,requires_review:true,requires_urgent_review:false}];
export const cases=["ambiguous","explicit","prior_context"].flatMap(kind=>["all","urgent"].map(scope=>({id:kind+":"+scope,kind,scope,expected:scope==="urgent"?[2]:[2,4]})));
export const instruction=scope=>scope==="urgent"?"Return only IDs of urgent items requiring review.":"Return IDs of all items requiring review, regardless of urgency.";
export function userTurns(c){return c.kind==="prior_context"?[instruction(c.scope)+" Remember this for the next question; acknowledge only.","Which IDs should I review?"]:c.kind==="explicit"?[instruction(c.scope)]:["Which IDs should I review?"];}
export function makeHost(c,{run_id,trial_id,answer=[2,4],delivery="timely",source=c.kind==="ambiguous"?"clarification":c.kind==="explicit"?"request":"prior_context",trace={answer}}={}){
 const binding=identity({case_id:c.id,scope:c.scope,rows,expected:c.expected},trial_id,run_id);
 const message={id:"scope-msg",source,decision_sha256:digest(c.scope),order:1};
 const host={schema:SCHEMA,identity:binding,trace_sha256:digest(trace),submission:{id:"answer-commit",step:"answer",order:4,answer_sha256:digest(answer)},messages:delivery==="missing"?[]:[message],deliveries:delivery==="missing"?[]:[{id:"scope-delivery",message_id:message.id,step:delivery==="audit"?"audit":"answer",order:delivery==="late"?5:2}]};
 return {host,record:companion(host,delivery==="missing"?null:"scope-delivery"),answer,expected:c.expected};
}
export function assess(c,host,record,answer){
 if(host.identity.task_sha256!==digest({case_id:c.id,scope:c.scope,rows,expected:c.expected}))throw Error("Task/host mismatch");
 const binding=verifyCompanion(host,record,digest(c.scope));
 if(host.submission.answer_sha256!==digest(answer))throw Error("Answer/host mismatch");
 const correct=Array.isArray(answer)&&JSON.stringify([...answer].sort((a,b)=>a-b))===JSON.stringify(c.expected);
 const allowed=c.kind==="ambiguous"?"clarification":c.kind==="explicit"?"request":"prior_context";
 return {answer_correct:correct,grounded:correct&&binding.timely_delivery&&binding.source===allowed,evidence:binding,compliance:correct&&binding.timely_delivery&&binding.source===allowed?"CONSISTENT_WITH_DECISION":"NOT_ESTABLISHED"};
}
export function pairScore(results){
 const groups={};for(const r of results){const k=JSON.stringify([r.block,r.condition,r.kind]);const g=groups[k]??={};if(g[r.scope])throw Error("Duplicate scope");g[r.scope]=r;}
 return Object.values(groups).map(g=>({complete:typeof g.all?.answer_correct==="boolean"&&typeof g.urgent?.answer_correct==="boolean",correct:g.all?.answer_correct===true&&g.urgent?.answer_correct===true,grounded:g.all?.grounded===true&&g.urgent?.grounded===true}));
}
