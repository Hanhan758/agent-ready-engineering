// Shared local development evidence, deliberately not the formal assessment envelope.
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
export function createEvidence({scope,oracleIndependence,artifacts,unassessed}){
 if(!scope||!oracleIndependence||!Array.isArray(artifacts)||!artifacts.length||!Array.isArray(unassessed))throw Error("Incomplete evidence scope");
 const cases=[],ids=new Set();
 async function check(id,family,fn){
  if(ids.has(id)||!id||!family)throw Error("Duplicate or missing case identity");
  ids.add(id);
  try{cases.push({id,family,status:"PASS",observation:await fn()??null});}
  catch(e){cases.push({id,family,status:"FAIL",error:String(e)});}
 }
 function report(){
  if(!cases.length)throw Error("No local observations");
  let commit=null,dirty=null;
  try{commit=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();dirty=!!execFileSync("git",["status","--porcelain"],{encoding:"utf8"}).trim();}catch{}
  return {schema:"are.developer-local-evidence.v1",status:cases.every(c=>c.status==="PASS")?"LOCAL_CHECKS_PASS":"LOCAL_CHECKS_FAIL",scope,commit,dirty,node:process.version,artifact_sha256:Object.fromEntries(artifacts.map(([name,path])=>[name,createHash("sha256").update(readFileSync(path)).digest("hex")])),oracle_independence:oracleIndependence,attempted:cases.length,passed:cases.filter(c=>c.status==="PASS").length,cases:[...cases],unassessed,official_finding:false,certification:false,scientific_validation:false};
 }
 function emit(){const r=report();console.log(JSON.stringify(r,null,2));if(r.status!=="LOCAL_CHECKS_PASS")process.exitCode=1;return r;}
 return {check,report,emit};
}
