import assert from 'node:assert/strict';
import {listen} from './server.mjs';
const key='fixture-only-0123456789abcdef0123456789abcdef';
const server=await listen({GLOSSA_API_ENABLED:'true',GLOSSA_API_KEY:key},{port:0});
try{
 const base='http://127.0.0.1:'+server.address().port,path=base+'/v1/localization/check',body=JSON.stringify({source:'Hello {name}',translation:'Hola {name}'});
 assert.equal((await fetch(base+'/healthz')).status,200);
 assert.equal((await fetch(path,{method:'POST',headers:{'content-type':'application/json'},body})).status,401);
 const r=await fetch(path,{method:'POST',headers:{'content-type':'application/json','x-api-key':key},body});
 assert.equal(r.status,200);assert.equal((await r.json()).results[0].code,'STRUCTURE_MATCH');
 console.log(JSON.stringify({actual_loopback_http:3}));
}finally{await new Promise(ok=>server.close(ok))}
