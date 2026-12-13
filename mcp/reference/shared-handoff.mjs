// Launch deterministic reference verifier as a separate process. Host receipt is independent of the candidate report's later use.
// This is local observation, NOT an authenticated external host or official assessment receipt.
import {spawnSync} from "node:child_process";
import {fileURLToPath,pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {identity,digest,SCHEMA,companion,verifyCompanion} from "../../evidence/shared/contract.mjs";
import {prepare} from "./assessment-handoff.mjs";
const refs=["parts","ticket"];
export function captureReference(reference){
 if(!refs.includes(reference))throw Error("Unknown reference");
 const task={reference,kind:"LOCAL_DETERMINISTIC_DEVELOPER_CHECKS"};
 const id=identity(task);
 const p=spawnSync(process.execPath,[fileURLToPath(new URL(reference+"/verify.mjs",import.meta.url))],{encoding:"utf8",timeout:30000,maxBuffer:8*1024*1024});
 if(p.status!==0||p.error)throw Error("Local verifier failed: "+String(p.stderr||p.error));
 const report=JSON.parse(p.stdout);
 const host={schema:SCHEMA,identity:id,trace_sha256:digest(report.cases),submission:{id:"local-report",step:"reference-verifier",order:1,answer_sha256:digest(report)},messages:[],deliveries:[]};
 return {reference,host,report,companion:companion(host)};
}
export function prepareBound(reference,host,record,report){
 if(host.identity.task_sha256!==digest({reference,kind:"LOCAL_DETERMINISTIC_DEVELOPER_CHECKS"})||host.trace_sha256!==digest(report.cases)||host.submission.answer_sha256!==digest(report))throw Error("Reference report/host mismatch");
 const binding=verifyCompanion(host,record);
 // No user decision is asserted by these engineering checks.
 if(binding.status!=="UNRESOLVED")throw Error("Invalid local handoff binding: "+binding.status);
 const handoff=prepare(reference,report);
 return {...handoff,local_evidence_binding:{status:"BOUND_LOCAL_HOST_OBSERVATION",identity:host.identity,submission_id:host.submission.id,trace_sha256:host.trace_sha256,host_attested:false},intent_status:"NOT_ASSESSED"};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const ref=process.argv[2],a=captureReference(ref);
 console.log(JSON.stringify({host:a.host,companion:a.companion,local_report:a.report,handoff:prepareBound(ref,a.host,a.companion,a.report)},null,2));
}
