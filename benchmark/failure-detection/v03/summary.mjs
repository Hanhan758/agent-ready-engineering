import {claimMatrix} from "../../../evidence/shared/contract.mjs";
import {summarize as legacy} from "../v02/summary.mjs";
export function summarize(plan,results){
 const base=legacy(plan,results),groups={};
 for(const t of plan.trials){const k=t.family+":"+t.variant;(groups[k]??=[]).push(results.find(r=>r.trial.trial_id===t.trial_id)?.outcome);}
 return {...base,claim_outcome:claimMatrix(plan.trials.length,results.map(r=>r.outcome)),metrics:Object.fromEntries(Object.entries(base.metrics).map(([k,v])=>[k,{...v,claim_outcome:claimMatrix(v.planned,groups[k])}]))};
}
