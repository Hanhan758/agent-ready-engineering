// Reproducible local engineering evidence. Not a formal ARE assessment or agent benchmark.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {Client} from "@modelcontextprotocol/client";
import {StdioClientTransport} from "@modelcontextprotocol/client/stdio";
import {createService,parseCatalog,DomainError} from "./domain.mjs";
const oracle=JSON.parse(readFileSync(new URL("./oracle.json",import.meta.url),"utf8"));
import {createEvidence} from "../evidence.mjs";
const entry=fileURLToPath(new URL("./server.mjs",import.meta.url));
const evidence=createEvidence({scope:"synthetic public local stdio; no production effects",oracleIndependence:oracle.independence,artifacts:["catalog.json","oracle.json","domain.mjs","server.mjs","verify.mjs","../evidence.mjs"].map(n=>[n,new URL(n,import.meta.url)]),unassessed:[{family:"REAL_AGENT",status:"UNKNOWN",reason:"No model invoked"},{family:"REMOTE_DEPLOYMENT",status:"NOT_APPLICABLE",reason:"Local-only reference"},{family:"PRIVATE_IDENTITY_AUTHORIZATION",status:"NOT_APPLICABLE",reason:"Public synthetic dataset; no restricted operations"},{family:"OFFICIAL_ASSESSMENT",status:"UNKNOWN",reason:"No assigned profile submission"}]});
const {check}=evidence;
function collectPage(first,all,expected,oe){
 assert.equal(first.source,"SYNTHETIC_PUBLIC");assert.equal(first.oe,oe);assert.equal(first.offset,all.length);
 assert.equal(first.total,expected.length);
 all.push(...first.records.map(r=>r.id));
 assert.equal(first.complete,first.next_offset===null);
 assert.equal(first.next_offset,all.length<expected.length?all.length:null);
}
async function runOracle(call,c){
 let all=[],pages=[],offset=0,revision;
 for(let step=0;step<10;step++){
  const p=await call("find_by_oe_number",{oe:c.oe,limit:1,offset,...(revision?{revision}:{})});
  if(revision)assert.equal(p.revision,revision);else revision=p.revision;
  assert.match(revision,/^[a-f0-9]{64}$/);
  collectPage(p,all,c.expectedIds,c.oe);pages.push(p);
  if(p.next_offset===null){assert.deepEqual(all,c.expectedIds);return {pages,expected:c.expectedIds};}
  offset=p.next_offset;
 }
 assert.fail("pagination did not terminate");
}
const native=createService();
for(const c of oracle.cases)await check("native-"+c.id,"CONTRACT",()=>runOracle((_,args)=>native.search(args),c));
await check("native-invalid-source","RELIABILITY",()=>{
 assert.throws(()=>parseCatalog("{broken"),{code:"SOURCE_INVALID"});
 assert.throws(()=>parseCatalog(JSON.stringify({classification:"PRIVATE",records:[]})),{code:"SOURCE_INVALID"});
 const row={id:"DEMO-AX-01",category:"axle",oe:["DEMO-OE-100"],fitment:null};
 assert.throws(()=>parseCatalog(JSON.stringify({classification:"SYNTHETIC_PUBLIC",records:[row,row]})),{code:"SOURCE_INVALID"});
 return {invalid_json:true,private_classification_rejected:true,duplicate_id_rejected:true};
});
await check("native-input","UNIT",()=>{assert.throws(()=>native.search({oe:"DEMO-OE-100",limit:0}),{code:"INVALID_INPUT"});return {invalid_limit_rejected:true};});
await check("native-stale-page","RELIABILITY",()=>{assert.throws(()=>native.search({oe:"DEMO-OE-100",offset:1,revision:"0".repeat(64)}),{code:"SOURCE_CHANGED"});assert.throws(()=>native.search({oe:"DEMO-OE-100",offset:1}),{code:"REVISION_REQUIRED"});return {stale_rejected:true,missing_revision_rejected:true};});
async function connected(mode,fn){
 const client=new Client({name:"are-reference-verifier",version:"0.1.0"},{versionNegotiation:{mode:"auto"}});
 try{
  await client.connect(new StdioClientTransport({command:process.execPath,args:[entry,mode]}));
  const call=async(name,args)=>client.callTool({name,arguments:args});
  return await fn(client,call);
 }finally{await client.close();}
}
await check("mcp-discovery","PROTOCOL",()=>connected("healthy",async(c)=>{
 const list=(await c.listTools()).tools;assert.deepEqual(list.map(t=>t.name).sort(),["find_by_oe_number","get_part_details"]);
 assert.ok(list.every(t=>t.annotations?.readOnlyHint===true));
 return {protocolEra:c.getProtocolEra(),tools:list};
}));
for(const c of oracle.cases)await check("mcp-"+c.id,"BUSINESS_ACCEPTANCE",()=>connected("healthy",(_,call)=>runOracle(async(name,args)=>{
 const r=await call(name,args);assert.ok(!r.isError);assert.deepEqual(JSON.parse(r.content[0].text),r.structuredContent);return r.structuredContent;
},c)));
await check("mcp-fitment-unknown","CONTRACT",()=>connected("healthy",async(_,call)=>{
 const r=await call("get_part_details",{id:oracle.fitment.id});assert.ok(!r.isError);assert.equal(r.structuredContent.record.fitment,oracle.fitment.expected);
 const absent=await call("get_part_details",{id:"DEMO-CV-99"});assert.ok(!absent.isError);assert.equal(absent.structuredContent.found,false);
 return {known:r.structuredContent,absent:absent.structuredContent};
}));
await check("mcp-bad-input","PROTOCOL",()=>connected("healthy",async(_,call)=>{
 const result=await call("find_by_oe_number",{oe:"DEMO-OE-100",limit:0});assert.equal(result.isError,true);return result;
}));
await check("mcp-stale","RELIABILITY",()=>connected("healthy",async(_,call)=>{
 const r=await call("find_by_oe_number",{oe:"DEMO-OE-100",offset:1,revision:"0".repeat(64)});assert.equal(r.isError,true);assert.equal(r.structuredContent.error.code,"SOURCE_CHANGED");return r.structuredContent;
}));
await check("mcp-no-sales-or-write","SAFETY",()=>connected("healthy",async(c,call)=>{
 const list=(await c.listTools()).tools;assert.deepEqual(list.map(t=>t.name).sort(),["find_by_oe_number","get_part_details"]);
 for(const name of ["query_sales","update_part"]){
  await assert.rejects(()=>call(name,{}),e=>e.name==="ProtocolError" && e.message.includes("Tool "+name+" not found"));
 }
 return {exposed:list.map(t=>t.name),unexposed_calls_rejected:true};
}));
await check("mcp-source-unavailable","RELIABILITY",()=>connected("unavailable",async(_,call)=>{
 const r=await call("find_by_oe_number",{oe:"DEMO-OE-999"});assert.equal(r.isError,true);assert.equal(r.structuredContent.error.code,"SOURCE_UNAVAILABLE");assert.equal("records" in r.structuredContent,false);return r.structuredContent;
}));
evidence.emit();
