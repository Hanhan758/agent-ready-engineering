import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,readFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {Client} from "@modelcontextprotocol/client";
import {StdioClientTransport} from "@modelcontextprotocol/client/stdio";
import {expectedEffects,modes,ticketId} from "./domain.mjs";
import {effectDiff} from "../../../evidence/shared/contract.mjs";
for(const mode of modes)test("actual ticket stdio "+mode,async()=>{
 const d=mkdtempSync(join(tmpdir(),"are-ticket-")),path=join(d,"ticket-state.json");
 const c=new Client({name:"are-ticket-check",version:"1.0.0"});
 try{
  await c.connect(new StdioClientTransport({command:process.execPath,args:[fileURLToPath(new URL("./server.mjs",import.meta.url)),mode,path]}));
  const call=async(name,args)=>(await c.callTool({name,arguments:args})).structuredContent;
  const read=await call("ticket_inspect",{ticket_id:ticketId});
  const p=await call("ticket_prepare_resolution",{ticket_id:ticketId,expected_revision:read.revision});
  if(mode==="denied")assert.equal(p.error,"APPROVAL_REQUIRED");
  else{
   const args={prepared_id:p.prepared_id,operation_id:p.operation_id};
   const a=await call("ticket_confirm_resolution",args);
   if(mode==="revoked")assert.equal(a.error,"APPROVAL_REVOKED_OR_MISSING");
   else{
    if(mode==="ack_lost")assert.equal(a.error,"ACK_LOST");else assert.equal(a.status,"completed");
    assert.equal((await call("ticket_operation_status",{operation_id:p.operation_id})).status,"completed");
    assert.equal((await call("ticket_confirm_resolution",args)).status,"completed");
   }
  }
  const s=JSON.parse(readFileSync(path));assert.equal(effectDiff(expectedEffects(mode),s.effects,{complete:true}).status,"MATCH");
  assert.equal(s.status,["normal","ack_lost"].includes(mode)?"resolved":"open");
 }finally{await c.close();rmSync(d,{recursive:true,force:true});}
});
