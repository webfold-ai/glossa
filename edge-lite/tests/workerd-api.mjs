import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {copyFile,mkdtemp,rm} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const {Miniflare,convertV4MiniflareOptions}=await import(process.env.MINIFLARE_MODULE||'miniflare');
const here=dirname(fileURLToPath(import.meta.url)),wasmPath=resolve(process.env.GLOSSA_WASM??'out/glossa_edge.wasm'),root=await mkdtemp(resolve(tmpdir(),'glossa-selfhost-workerd-'));
for(const f of ['worker.mjs','api.mjs'])await copyFile(resolve(here,'../worker',f),resolve(root,f));
await copyFile(wasmPath,resolve(root,'glossa_edge.wasm'));
const b=readFileSync(wasmPath),mod=new WebAssembly.Module(b),key='fixture-only-0123456789abcdef0123456789abcdef';
const mf=new Miniflare({...convertV4MiniflareOptions({host:'127.0.0.1',port:0,telemetry:{enabled:false},cf:false,workers:[{name:'glossa-selfhost',compatibilityDate:'2026-12-17',modulesRoot:root,modules:[...['worker.mjs','api.mjs'].map(f=>({path:resolve(root,f),type:'ESModule'})),{path:resolve(root,'glossa_edge.wasm'),type:'CompiledWasm'}],bindings:{GLOSSA_API_ENABLED:'true',GLOSSA_API_KEY:key}}]})});
const url='http://localhost/v1/localization/check',pair={source:'Hello {name}',translation:'Hola {name}'};
const req=(body=pair,h={},u=url)=>mf.dispatchFetch(u,{method:'POST',headers:{'content-type':'application/json','x-api-key':key,...h},body:JSON.stringify(body)});
let passed=0,parity=0;const status=async(p,n)=>{const r=await p;assert.equal(r.status,n,await r.clone().text());passed++;return r};
try{
await status(req(pair,{'x-api-key':'wrong'}),401);
await status(req(pair,{'x-api-key':''}),401);await status(req(pair,{authorization:'Bearer invalid'}),401);
await status(req(pair,{cookie:'auth=x'}),401);await status(req(pair,{},url+'?url=x'),404);
await status(mf.dispatchFetch('http://localhost/'),404);await status(mf.dispatchFetch(url),405);
await status(req(pair,{'content-encoding':'gzip'}),415);await status(req(pair,{'content-type':'text/plain'}),415);
await status(req({...pair,glossary:{x:'y'}}),400);await status(req({items:Array(9).fill(pair)}),400);
await status(req({source:'x'.repeat(8193),translation:'y'}),413);
await status(req({source:'',translation:'x'}),400);
await status(mf.dispatchFetch('http://localhost/healthz'),200);
const raw=(body)=>mf.dispatchFetch(url,{method:'POST',headers:{'content-type':'application/json','x-api-key':key},body});
for(const body of [
 String.raw`{"source":"x","source":"y","translation":"y"}`,
 String.raw`{"source":"x","sourc\u0065":"y","translation":"y"}`,
 String.raw`{"items":[],"items":[{"source":"x","translation":"x"}]}`,
 String.raw`{"items":[{"source":"x","translation":"x","translatio\u006e":"y"}]}`,
 '{"source":','{"source":{},"translation":"x"}',
 new Uint8Array([123,34,115,111,117,114,99,101,34,58,34,255,34,125])
]) await status(raw(body),400);
await status(raw(JSON.stringify({source:'literal "source":, { }',translation:'literal "source":, { }'})),200);
const fixtures=[
 ['Hello {name}','Hola {name}'],['{name} {count}','{name}'],['{name}','{name} {extra}'],['{name} {name}','{name}'],
 ['<0>x</0><1>y</1>','<1>x</1><0>y</0>'],['<0>x','<0>y'],['<0>x</0>','<0>y</1>'],['Hello','javascript: text']
];
const codes=['STRUCTURE_MATCH','INVALID_INPUT','SOURCE_UNSUPPORTED','TRANSLATION_UNSUPPORTED','MISSING_SLOT','EXTRANEOUS_SLOT','TAG_SEQUENCE','NATIVE_MARKER_REVIEW','SLOT_MULTIPLICITY'];
const r=await status(req({items:fixtures.map(([source,translation])=>({source,translation}))}),200),out=await r.json();
assert.equal(out.total,fixtures.length);
for(let i=0;i<fixtures.length;i++){
 const [s,t]=fixtures[i].map(x=>Buffer.from(x)),x=new WebAssembly.Instance(mod,{}).exports,m=new Uint8Array(x.memory.buffer);
 m.set(s,x.source_ptr());m.set(t,x.translation_ptr());const code=x.check_lengths(s.length,t.length);
 assert.equal(out.results[i].code,codes[code]);assert.equal(out.results[i].ok,code===0);parity++;
}
const a=await status(req(pair),200);assert.equal((await a.json()).results[0].code,'STRUCTURE_MATCH');
console.log(JSON.stringify({actual_workerd:true,passed,exact_native_outcome_parity:parity,actual_native_wasm:true,wasm_sha256:createHash('sha256').update(b).digest('hex'),production:false}));
}finally{await mf.dispose();await rm(root,{recursive:true,force:true})}
