import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {createApi} from '../worker/api.mjs';
const b=readFileSync(resolve(process.env.GLOSSA_WASM??'out/glossa_edge.wasm')),mod=new WebAssembly.Module(b),api=createApi(mod);
const key='fixture-only-0123456789abcdef0123456789abcdef',env={GLOSSA_API_ENABLED:'true',GLOSSA_API_KEY:key},url='https://example.invalid/v1/localization/check';
const pair={source:'Hello {name}',translation:'Hola {name}'};
const req=(body=pair,h={},u=url)=>new Request(u,{method:'POST',headers:{'content-type':'application/json','x-api-key':key,...h},body:JSON.stringify(body)});
let passed=0,parity=0;const status=async(p,n)=>{const r=await p;assert.equal(r.status,n,await r.clone().text());passed++;return r};
await status(api.fetch(req(),{}),503);await status(api.fetch(req(pair,{'x-api-key':'wrong'}),env),401);
await status(api.fetch(req(pair,{'x-api-key':''}),env),401);await status(api.fetch(req(pair,{authorization:'Bearer invalid'}),env),401);
await status(api.fetch(req(pair,{cookie:'auth=x'}),env),401);await status(api.fetch(req(pair,{},url+'?url=x'),env),404);
await status(api.fetch(new Request('https://example.invalid/'),env),404);await status(api.fetch(new Request(url),env),405);
await status(api.fetch(req(pair,{'content-encoding':'gzip'}),env),415);await status(api.fetch(req(pair,{'content-type':'text/plain'}),env),415);
await status(api.fetch(req({...pair,glossary:{x:'y'}}),env),400);await status(api.fetch(req({items:Array(9).fill(pair)}),env),400);
await status(api.fetch(req({source:'x'.repeat(8193),translation:'y'}),env),413);
await status(api.fetch(req({source:'',translation:'x'}),env),400);
await status(api.fetch(new Request('https://example.invalid/healthz'),env),200);
const raw=(body)=>new Request(url,{method:'POST',headers:{'content-type':'application/json','x-api-key':key},body});
for(const body of [
 String.raw`{"source":"x","source":"y","translation":"y"}`,
 String.raw`{"source":"x","sourc\u0065":"y","translation":"y"}`,
 String.raw`{"items":[],"items":[{"source":"x","translation":"x"}]}`,
 String.raw`{"items":[{"source":"x","translation":"x","translatio\u006e":"y"}]}`,
 '{"source":','{"source":{},"translation":"x"}',
 new Uint8Array([123,34,115,111,117,114,99,101,34,58,34,255,34,125])
]) await status(api.fetch(raw(body),env),400);
await status(api.fetch(raw(JSON.stringify({source:'literal "source":, { }',translation:'literal "source":, { }'})),env),200);
const fixtures=[
 ['Hello {name}','Hola {name}'],['{name} {count}','{name}'],['{name}','{name} {extra}'],['{name} {name}','{name}'],
 ['<0>x</0><1>y</1>','<1>x</1><0>y</0>'],['<0>x','<0>y'],['<0>x</0>','<0>y</1>'],['Hello','javascript: text']
];
const codes=['STRUCTURE_MATCH','INVALID_INPUT','SOURCE_UNSUPPORTED','TRANSLATION_UNSUPPORTED','MISSING_SLOT','EXTRANEOUS_SLOT','TAG_SEQUENCE','NATIVE_MARKER_REVIEW','SLOT_MULTIPLICITY'];
const r=await status(api.fetch(req({items:fixtures.map(([source,translation])=>({source,translation}))}),env),200),out=await r.json();
assert.equal(out.total,fixtures.length);
for(let i=0;i<fixtures.length;i++){
 const [s,t]=fixtures[i].map(x=>Buffer.from(x)),x=new WebAssembly.Instance(mod,{}).exports,m=new Uint8Array(x.memory.buffer);
 m.set(s,x.source_ptr());m.set(t,x.translation_ptr());const code=x.check_lengths(s.length,t.length);
 assert.equal(out.results[i].code,codes[code]);assert.equal(out.results[i].ok,code===0);parity++;
}
const a=await status(api.fetch(req(pair),env),200);assert.equal((await a.json()).results[0].code,'STRUCTURE_MATCH');
console.log(JSON.stringify({passed,exact_native_outcome_parity:parity,actual_native_wasm:true,wasm_sha256:createHash('sha256').update(b).digest('hex'),node:process.version}));
