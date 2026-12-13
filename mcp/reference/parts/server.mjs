// Local synthetic reference only. No production data, write tools or network listener.
import {McpServer} from "@modelcontextprotocol/server";
import {serveStdio} from "@modelcontextprotocol/server/stdio";
import {createService,readSnapshot,DomainError,searchSchema,detailSchema} from "./domain.mjs";
const mode=process.argv[2]??"healthy";
if(!["healthy","unavailable"].includes(mode))throw Error("Unknown fixture mode");
const service=createService(mode==="unavailable"?()=>{throw new DomainError("SOURCE_UNAVAILABLE");}:readSnapshot);
const server=new McpServer({name:"are-parts-reference",version:"0.1.0"});
function register(name,description,inputSchema,fn){
 server.registerTool(name,{description,inputSchema,annotations:{readOnlyHint:true,openWorldHint:false}},async args=>{
  let result,isError=false;
  try{result=fn(args);}catch(e){
   isError=true;result={error:{code:e instanceof DomainError?e.code:"INTERNAL_ERROR",retryable:false,action:"Check source or request; restart pagination after source change."}};
  }
  return {content:[{type:"text",text:JSON.stringify(result)}],structuredContent:result,isError};
 });
}
register("find_by_oe_number","Find exact fictional OE matches. Results sorted by ID. A page is complete only when next_offset is null. For continuation repeat OE and revision and use next_offset. Null fitment means unknown; never infer real fitment. Not a live catalog.",searchSchema,service.search);
register("get_part_details","Read fictional part by ID. found=false means absent; null fitment means unknown. No prices, stock, or sales.",detailSchema,service.detail);
await serveStdio(()=>server);
