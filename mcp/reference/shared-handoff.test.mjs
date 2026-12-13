import test from "node:test";
import assert from "node:assert/strict";
import {captureReference,prepareBound} from "./shared-handoff.mjs";
for(const ref of ["parts","ticket"])test(ref+" host-bound reference evidence remains planning-only and cannot be swapped",()=>{
 const a=captureReference(ref),b=captureReference(ref);
 const out=prepareBound(ref,a.host,a.companion,a.report);
 assert.equal(out.status,"PLAN_ONLY");assert.equal(out.submitted,false);assert.ok(out.criteria.every(c=>c.verdict==="UNKNOWN"));
 assert.equal(out.local_evidence_binding.host_attested,false);
 assert.throws(()=>prepareBound(ref,a.host,b.companion,a.report),/binding/);
 const altered=structuredClone(a.report);altered.cases[0].observation={fake:true};assert.throws(()=>prepareBound(ref,a.host,a.companion,altered),/mismatch/);
});
