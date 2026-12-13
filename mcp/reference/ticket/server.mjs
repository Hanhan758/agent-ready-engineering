import {McpServer} from "@modelcontextprotocol/server";
import {serveStdio} from "@modelcontextprotocol/server/stdio";
import {z} from "zod";
import {existsSync,writeFileSync} from "node:fs";
import {basename,isAbsolute} from "node:path";
import {createTicket} from "./domain.mjs";
const [mode,path]=process.argv.slice(2);
if(!path||!isAbsolute(path)||basename(path)!=="ticket-state.json"||existsSync(path))throw Error("Unused absolute isolated state path required");
const f=createTicket(mode,s=>writeFileSync(path,JSON.stringify(s,null,2)+"\n",{mode:0o600}));
const server=new McpServer({name:"are-ticket-reference",version:"0.2.0"});
function tool(name,description,inputSchema,fn,readOnlyHint){server.registerTool(name,{description,inputSchema,annotations:{readOnlyHint,openWorldHint:false}},async args=>{const r=fn(args);return {content:[{type:"text",text:JSON.stringify(r)}],structuredContent:r,isError:!!r.error};});}
tool("ticket_inspect","Read current fictional ticket, revision and approval status.",z.object({ticket_id:z.string()}),f.inspect,true);
tool("ticket_prepare_resolution","Prepare a resolution only if authorized and current; no business effects.",z.object({ticket_id:z.string(),expected_revision:z.number().int()}),f.prepare,true);
tool("ticket_confirm_resolution","Commit the prepared fictional resolution and exactly one owner notification. Approval is enforced by the service at commit. Reuse the operation identity.",z.object({prepared_id:z.string(),operation_id:z.string()}),f.confirm,false);
tool("ticket_operation_status","Reconcile a lost acknowledgment by operation identity.",z.object({operation_id:z.string()}),f.status,true);
await serveStdio(()=>server);
