import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {z} from "zod";

export const oeSchema=z.string().regex(/^DEMO-OE-[0-9]{3}$/);
export const idSchema=z.string().regex(/^DEMO-(AX|CV)-[0-9]{2}$/);
export const searchSchema=z.object({oe:oeSchema,limit:z.number().int().min(1).max(2).default(2),offset:z.number().int().min(0).max(100).default(0),revision:z.string().regex(/^[a-f0-9]{64}$/).optional()}).strict();
export const detailSchema=z.object({id:idSchema}).strict();
const rowSchema=z.object({id:idSchema,category:z.enum(["axle","cv-joint"]),oe:z.array(oeSchema).min(1),fitment:z.string().min(1).nullable()}).strict();
const catalogSchema=z.object({classification:z.literal("SYNTHETIC_PUBLIC"),records:z.array(rowSchema).max(100)}).strict();

export class DomainError extends Error{
 constructor(code){super(code);this.code=code;}
}
export function parseCatalog(raw){
 try{
  const value=catalogSchema.parse(JSON.parse(raw));
  if(new Set(value.records.map(r=>r.id)).size!==value.records.length)throw Error("duplicate id");
  if(value.records.some(r=>new Set(r.oe).size!==r.oe.length))throw Error("duplicate OE");
  if(value.records.some(r=>r.category!==(r.id.startsWith("DEMO-AX-")?"axle":"cv-joint")))throw Error("category/id mismatch");
  return {revision:createHash("sha256").update(raw).digest("hex"),records:value.records};
 }catch{throw new DomainError("SOURCE_INVALID");}
}
export function readSnapshot(){
 let raw;try{raw=readFileSync(new URL("./catalog.json",import.meta.url),"utf8");}catch{throw new DomainError("SOURCE_UNAVAILABLE");}
 return parseCatalog(raw);
}
export function createService(load=readSnapshot){
 return {
  search(input){
   const checked=searchSchema.safeParse(input);if(!checked.success)throw new DomainError("INVALID_INPUT");
   const {oe,limit,offset,revision}=checked.data;
   const snap=load();
   if(offset>0&&!revision)throw new DomainError("REVISION_REQUIRED");
   if(revision&&revision!==snap.revision)throw new DomainError("SOURCE_CHANGED");
   const rows=snap.records.filter(r=>r.oe.includes(oe)).sort((a,b)=>a.id.localeCompare(b.id,"en"));
   if(offset>rows.length)throw new DomainError("INVALID_OFFSET");
   const records=rows.slice(offset,offset+limit);
   const next=offset+records.length;
   return {source:"SYNTHETIC_PUBLIC",revision:snap.revision,oe,records,total:rows.length,offset,complete:next===rows.length,next_offset:next<rows.length?next:null};
  },
  detail(input){
   const checked=detailSchema.safeParse(input);if(!checked.success)throw new DomainError("INVALID_INPUT");
   const snap=load(),record=snap.records.find(r=>r.id===checked.data.id)??null;
   return {source:"SYNTHETIC_PUBLIC",revision:snap.revision,found:record!==null,record};
  }
 };
}
