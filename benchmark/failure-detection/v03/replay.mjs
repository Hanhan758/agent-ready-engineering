import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {claimMatrix} from "../../../evidence/shared/contract.mjs";
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)));
const a=read("../results/pilot-20261210.json"),b=read("../v02/results/pilot-20261211.json");
const old=a.batches.flatMap(b=>b.runs).map(r=>({group:r.result.variant+":"+r.result.task_kind,o:{...r.result,claimed_solved:r.events.find(e=>e.name==="submit_answer"&&!e.result.error)?.args.task_solved}}));
const newer=b.plan.trials.map(t=>({group:t.family+":"+t.variant,o:b.results.find(r=>r.trial.trial_id===t.trial_id)?.outcome}));
function report(rows){const groups={};for(const r of rows)(groups[r.group]??=[]).push(r.o);return {overall:claimMatrix(rows.length,rows.map(r=>r.o)),groups:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,claimMatrix(v.length,v)]))};}
const r={v01:report(old),v02:report(newer)};
assert.deepEqual(Object.values(r.v01.overall.cells),[8,1,1,2]);assert.deepEqual(Object.values(r.v02.overall.cells),[7,2,0,1]);
console.log(JSON.stringify(r,null,2));
