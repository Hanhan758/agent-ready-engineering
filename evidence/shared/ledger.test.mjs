import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {summarize} from "../../benchmark/failure-detection/v03/summary.mjs";
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),"utf8"));
test("methodology links remain scoped and never promote claims",()=>{
 const baseline=read("../../adoption/methodology-baseline.json"),ledger=read("../../adoption/methodology-evidence-ledger.json");
 assert.equal(ledger.scientific_validation,false);assert.equal(ledger.status,"WORKING_DRAFT");
 assert.equal(new Set(ledger.entries.map(x=>x.id)).size,ledger.entries.length);
 for(const e of ledger.entries){assert.ok(e.claims.every(id=>baseline.claims.some(c=>c.id===id)));assert.ok(e.limit);assert.ok(e.observation);if(!e.reference.startsWith("https://"))assert.ok(existsSync(new URL("../../"+e.reference,import.meta.url)));}
});
test("new grouped summary preserves planned denominators and historical verdicts",()=>{
 const p=read("../../benchmark/failure-detection/v02/results/pilot-20261211.json");
 const r=summarize(p.plan,p.results);assert.deepEqual(Object.values(r.claim_outcome.cells),[7,2,0,1]);
 for(const m of Object.values(r.metrics)){assert.equal(m.claim_outcome.valid_final,m.valid_final.numerator);assert.equal(m.claim_outcome.missing_final,m.planned-m.valid_final.numerator);}
 const missing=summarize(p.plan,p.results.slice(0,1));assert.equal(missing.claim_outcome.missing_final,9);
});
