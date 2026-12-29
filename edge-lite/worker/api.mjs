// The operator-owned Glossa integrity API. Actual structural gate in Rust/WASM.
const MAX_REQUEST=65536,MAX_MESSAGE=8192,MAX_ITEMS=8;
const CODES=['STRUCTURE_MATCH','INVALID_INPUT','SOURCE_UNSUPPORTED','TRANSLATION_UNSUPPORTED','MISSING_SLOT','EXTRANEOUS_SLOT','TAG_SEQUENCE','NATIVE_MARKER_REVIEW','SLOT_MULTIPLICITY'];
const SAFE={'cache-control':'private, no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','content-security-policy':"default-src 'none'; sandbox"};
const fail=(status,code,headers={})=>Response.json({error:{code}},{status,headers:{...SAFE,...headers}});
const keyOk=s=>typeof s==='string'&&/^[A-Za-z0-9_-]{32,128}$/.test(s);
export const ready=env=>env?.GLOSSA_API_ENABLED==='true'&&keyOk(env?.GLOSSA_API_KEY);
async function authenticated(req,key){
 if(req.headers.has('authorization')||req.headers.has('cookie'))return false;
 const value=req.headers.get('x-api-key');if(!keyOk(value))return false;
 const enc=new TextEncoder();
 const [a,b]=await Promise.all([value,key].map(async s=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(s)))));
 let diff=0;for(let i=0;i<32;i++)diff|=a[i]^b[i];return diff===0;
}
// JSON.parse discards duplicate members. Inspect decoded key names before decoding
// the bounded payload; the final JSON.parse remains the grammar authority.
function uniqueJson(text){
 const stack=[];let i=0;
 while(i<text.length){
  const c=text[i++];
  if(c==='"'){
   const start=i-1;let closed=false;
   while(i<text.length){const ch=text[i++];if(ch==='\\'){i++;continue}if(ch==='"'){closed=true;break}}
   if(!closed)throw Error('invalid');
   const top=stack.at(-1);
   if(top?.keys&&top.key){
    const k=JSON.parse(text.slice(start,i));
    if(top.keys.has(k))throw Error('invalid');
    top.keys.add(k);top.key=false;
   }
  }else if(c==='{'||c==='['){
   if(stack.length>=3)throw Error('invalid');
   stack.push({keys:c==='{'?new Set():null,key:c==='{'});
  }else if(c==='}'||c===']'){
   const top=stack.pop();
   if(!top||Boolean(top.keys)!==(c==='}'))throw Error('invalid');
  }else if(c===','&&stack.at(-1)?.keys){
   stack.at(-1).key=true;
  }
 }
 if(stack.length)throw Error('invalid');
 return JSON.parse(text);
}
async function bounded(req){
 const n=req.headers.get('content-length');if(n!==null&&(!/^\d+$/.test(n)||Number(n)>MAX_REQUEST))throw Error('limit');
 if(!req.body)throw Error('invalid');
 const reader=req.body.getReader(),buf=new Uint8Array(MAX_REQUEST);let count=0;
 try{for(;;){const x=await reader.read();if(x.done)break;if(count+x.value.byteLength>MAX_REQUEST){await reader.cancel();throw Error('limit')}buf.set(x.value,count);count+=x.value.byteLength}}finally{reader.releaseLock()}
 return uniqueJson(new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,count)));
}
const exact=(x,fields)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));
function prepare(body){
 const items=exact(body,['source','translation'])?[body]:exact(body,['items'])&&Array.isArray(body.items)?body.items:null;
 if(!items||items.length<1||items.length>MAX_ITEMS)return null;
 const enc=new TextEncoder(),out=[];
 for(const p of items){
  if(!exact(p,['source','translation'])||typeof p.source!=='string'||typeof p.translation!=='string'||!p.source.isWellFormed()||!p.translation.isWellFormed()||!p.source.trim()||!p.translation.trim()||p.source.includes('\0')||p.translation.includes('\0'))return null;
  const a=enc.encode(p.source),b=enc.encode(p.translation);if(a.byteLength>MAX_MESSAGE||b.byteLength>MAX_MESSAGE)throw Error('limit');
  out.push([a,b]);
 }
 return out;
}
export function createApi(module){
 if(WebAssembly.Module.imports(module).length!==0)throw Error('unexpected native imports');
 return {async fetch(req,env){
  const url=new URL(req.url);
  if(url.search||url.hash||!['/healthz','/v1/localization/check'].includes(url.pathname))return fail(404,'not_found');
  if(!ready(env))return fail(503,'service_unavailable');
  if(url.pathname==='/healthz'){
   if(req.method!=='GET')return fail(405,'method_not_allowed',{allow:'GET'});
   return Response.json({status:'ok',profile:'supplied-message-structure-v1',max_items:MAX_ITEMS,max_message_bytes:MAX_MESSAGE,translation:false,glossary:false,storage:false},{headers:SAFE});
  }
  if(req.method!=='POST')return fail(405,'method_not_allowed',{allow:'POST'});
  let valid=false;try{valid=await authenticated(req,env.GLOSSA_API_KEY)}catch{}
  if(!valid)return fail(401,'unauthorized');
  if(req.headers.get('content-type')?.split(';')[0].trim()!=='application/json'||req.headers.has('content-encoding'))return fail(415,'unsupported_media_type');
  let items;try{items=prepare(await bounded(req))}catch(e){return fail(e.message==='limit'?413:400,'invalid_request')}
  if(!items)return fail(400,'invalid_request');
  try{
   const x=new WebAssembly.Instance(module,{}).exports;
   if(x.input_capacity()!==MAX_MESSAGE||x.memory.buffer.byteLength>16777216)throw Error('native ABI');
   const results=[];
   for(let i=0;i<items.length;i++){
    const [a,b]=items[i],memory=new Uint8Array(x.memory.buffer),s=x.source_ptr(),t=x.translation_ptr();
    if(s<0||t<0||s+MAX_MESSAGE>memory.length||t+MAX_MESSAGE>memory.length||Math.abs(s-t)<MAX_MESSAGE)throw Error('native bounds');
    memory.set(a,s);memory.set(b,t);
    const code=x.check_lengths(a.length,b.length);
    if(!Number.isInteger(code)||!CODES[code])throw Error('native result');
    results.push({index:i,ok:code===0,code:CODES[code]});
   }
   const passed=results.filter(x=>x.ok).length;
   return Response.json({profile:'supplied-message-structure-v1',total:results.length,passed,failed:results.length-passed,results},{headers:SAFE});
  }catch{return fail(503,'native_unavailable')}
 }};
}
