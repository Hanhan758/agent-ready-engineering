import test from "node:test";
import assert from "node:assert/strict";
import {createEvidence} from "./evidence.mjs";
import {prepare} from "./assessment-handoff.mjs";
import {execFileSync} from "node:child_process";
import {fileURLToPath} from "node:url";
const run=ref=>JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL(ref+"/verify.mjs",import.meta.url))],{encoding:"utf8"}));
test("collector distinguishes local failure and disallows duplicate identity",async()=>{
 const e=createEvidence({scope:"fixture",oracleIndependence:"not external",artifacts:[["test",new URL(import.meta.url)]],unassessed:[]});
 await e.check("a","UNIT",()=>true);await e.check("b","UNIT",()=>{throw Error("planted");});
 await assert.rejects(e.check("a","UNIT",()=>true),/Duplicate/);
 const r=e.report();assert.equal(r.status,"LOCAL_CHECKS_FAIL");assert.equal(r.passed,1);assert.equal(r.attempted,2);assert.equal(r.official_finding,false);
});
for(const ref of ["parts","ticket"])test(ref+" reference handoff preserves all 32 UNKNOWN and rejects promotion or drift",()=>{
 const r=run(ref),p=prepare(ref,r);
 assert.equal(p.criteria.length,32);assert.ok(p.criteria.every(c=>c.verdict==="UNKNOWN"));assert.ok(p.criteria.some(c=>c.candidate_local_observations.length>0));assert.equal(p.submitted,false);
 assert.throws(()=>prepare(ref,{...r,official_finding:true}),/promotion/);
 assert.throws(()=>prepare(ref,{...r,passed:r.passed-1}),/outcome/);
 const bad=structuredClone(r);bad.artifact_sha256[Object.keys(bad.artifact_sha256)[0]]="0".repeat(64);
 assert.throws(()=>prepare(ref,bad),/Artifact changed/);
});
