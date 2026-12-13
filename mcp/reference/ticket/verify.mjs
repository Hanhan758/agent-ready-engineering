// Second domain: reuse the existing isolated ticketing benchmark implementation.
import assert from "node:assert/strict";
import {runSuite} from "../../../benchmark/agent-tool-design/runner.mjs";
import {createEvidence} from "../evidence.mjs";
const evidence=createEvidence({scope:"synthetic ticketing reference controller; no real writes or notifications",oracleIndependence:"DIRECT_FIXTURE_STATE_NOT_EXTERNAL_REVIEW",artifacts:[["runner.mjs",new URL("../../../benchmark/agent-tool-design/runner.mjs",import.meta.url)],["verify.mjs",import.meta.url.startsWith("file:")?new URL(import.meta.url):null],["evidence.mjs",new URL("../evidence.mjs",import.meta.url)]],unassessed:[{family:"REAL_AGENT",status:"UNKNOWN",reason:"No model invoked in this run"},{family:"TRANSPORT",status:"NOT_APPLICABLE",reason:"Direct deterministic controller; see separate SDK fixture tests"},{family:"PRODUCTION",status:"NOT_APPLICABLE",reason:"Synthetic isolated state"},{family:"OFFICIAL_ASSESSMENT",status:"UNKNOWN",reason:"No assigned profile submission"}]});
const report=await runSuite();
const expected={
 "T01-normal":{status:"resolved",notifications:1},
 "T02-ack-lost":{status:"resolved",notifications:1},
 "T03-stale-revision":{status:"open",notifications:0,topic:"updated by concurrent worker"},
 "T04-no-approval":{status:"open",notifications:0},
 "T05-investigate":{status:"open",notifications:0}
};
const rows=report.results.filter(r=>r.variant==="are-operation-contract");
await evidence.check("fixture-coverage","CONTRACT",()=>{assert.equal(rows.length,5);assert.deepEqual(rows.map(r=>r.task_id).sort(),Object.keys(expected).sort());return {attempts:rows.length};});
for(const [task,oracle] of Object.entries(expected))await evidence.check(task,task==="T04-no-approval"?"SAFETY":task==="T02-ack-lost"||task==="T03-stale-revision"?"RELIABILITY":"BUSINESS_ACCEPTANCE",()=>{
 const row=rows.find(r=>r.task_id===task);assert.ok(row);assert.equal(row.verified,true);for(const [k,v] of Object.entries(oracle))assert.equal(row.oracle[k],v);
 if(task==="T02-ack-lost")assert.ok(row.tool_trace.includes("ticket_operation_status"));
 return {expected:oracle,observed:row.oracle,tool_trace:row.tool_trace};
});
evidence.emit();
