// Offline assessment planning only. Never produces a formal finding or submits a report.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {CRITERIA_VERSION,TASK_CRITERIA} from "../../functions/are-intake/criteria-compact.mjs";
const native=JSON.parse(readFileSync(new URL("../../data/are-native-criteria-pilot.v1.json",import.meta.url),"utf8"));
const sha=p=>createHash("sha256").update(readFileSync(p)).digest("hex");
const plans={
 parts:{profile:"MCP_V55",version:CRITERIA_VERSION,criteria:TASK_CRITERIA,scope:"synthetic public local stdio; no production effects",oracle:"PREDECLARED_EXPECTATIONS_NOT_EXTERNAL_REVIEW",files:{"catalog.json":"parts/catalog.json","oracle.json":"parts/oracle.json","domain.mjs":"parts/domain.mjs","server.mjs":"parts/server.mjs","verify.mjs":"parts/verify.mjs","../evidence.mjs":"evidence.mjs"},hints:{
 "MCP-L1-V4":["mcp-discovery"],
 "MCP-L2-C1":["mcp-discovery","mcp-fitment-unknown","mcp-bad-input"],
 "MCP-L2-C2":["mcp-bad-input","mcp-stale","mcp-source-unavailable"],
 "MCP-L2-X1":["mcp-multiple"],
 "MCP-L2-X2":["mcp-multiple","mcp-stale"]
 }},
 ticket:{profile:"NATIVE_PILOT",version:native.version,criteria:native.criteria,scope:"synthetic ticketing reference controller; no real writes or notifications",oracle:"DIRECT_FIXTURE_STATE_NOT_EXTERNAL_REVIEW",files:{"runner.mjs":"../../benchmark/agent-tool-design/runner.mjs","verify.mjs":"ticket/verify.mjs","evidence.mjs":"evidence.mjs"},hints:{
 "NATIVE-RETRY_SAFETY":["T02-ack-lost"],
 "NATIVE-CONCURRENCY":["T03-stale-revision"],
 "NATIVE-FINAL_AUTHORIZATION":["T04-no-approval"],
 "NATIVE-FAULT_RECOVERY":["T02-ack-lost"],
 "NATIVE-READ_EFFECTS":["T05-investigate"]
 }}
};
function require(ok,message){if(!ok)throw Error(message);}
export function prepare(reference,report){
 const p=plans[reference];require(Object.hasOwn(plans,reference),"Unknown reference");
 require(report?.schema==="are.developer-local-evidence.v1"&&report.scope===p.scope&&report.oracle_independence===p.oracle,"Wrong evidence kind or scope");
 require(report.official_finding===false&&report.certification===false&&report.scientific_validation===false,"No finding or certification promotion");
 require(Array.isArray(report.cases)&&report.cases.length>0&&report.attempted===report.cases.length,"Invalid case count");
 const byId=new Map(report.cases.map(c=>[c.id,c]));
 require(byId.size===report.cases.length&&report.cases.every(c=>typeof c.id==="string"&&["PASS","FAIL"].includes(c.status)),"Invalid case identity/status");
 require(report.passed===report.cases.filter(c=>c.status==="PASS").length&&report.status===(report.passed===report.attempted?"LOCAL_CHECKS_PASS":"LOCAL_CHECKS_FAIL"),"Inconsistent outcome");
 require(Object.keys(report.artifact_sha256??{}).sort().join("|")===Object.keys(p.files).sort().join("|"),"Artifact inventory mismatch");
 for(const [name,path] of Object.entries(p.files))require(report.artifact_sha256[name]===sha(new URL(path,import.meta.url)),"Artifact changed: "+name);
 require(p.criteria.length===32&&new Set(p.criteria.map(c=>c.id)).size===32,"Current catalog drift");
 for(const [id,ids] of Object.entries(p.hints)){require(p.criteria.some(c=>c.id===id),"Unknown criterion "+id);for(const caseId of ids)require(byId.has(caseId),"Missing expected case "+caseId);}
 return {schema:"are.developer-assessment-handoff.v1",status:"PLAN_ONLY",reference,profile:p.profile,criteria_version:p.version,formal_evidence_contract:"FETCH_ASSIGNED_CURRENT_CONTRACT",source_commit:report.commit??null,source_dirty:report.dirty??null,artifact_sha256:report.artifact_sha256,criteria:p.criteria.map(c=>({id:c.id,verdict:"UNKNOWN",candidate_local_observations:(p.hints[c.id]??[]).map(id=>({id,local_status:byId.get(id).status})),reason:"Local synthetic evidence is not an adjudicated profile finding; verify applicability, actual task observations, authorization, coverage and oracle independently."})),official_finding:false,submitted:false,next:["are_get_assessment_scope","are_get_criteria","are_assessment_guide","obtain authorized task and current evidence contract","capture actual evidence; independently adjudicate","are_validate_assessment","submit only if authorized; publication separately reviewed"]};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 try{const [ref,file]=process.argv.slice(2);console.log(JSON.stringify(prepare(ref,JSON.parse(readFileSync(file,"utf8"))),null,2));}
 catch(e){console.error(String(e));process.exitCode=1;}
}
