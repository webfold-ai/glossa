import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {Readable} from 'node:stream';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {createApi,ready} from './api.mjs';
const wasm=new WebAssembly.Module(readFileSync(new URL('./glossa_edge.wasm',import.meta.url)));
const api=createApi(wasm);
export async function listen(env,{host='127.0.0.1',port=8080}={}){
 if(!ready(env))throw Error('operator key and enable flag required');
 if(!['127.0.0.1','::1','0.0.0.0'].includes(host)||!Number.isInteger(port)||port<0||port>65535)throw Error('invalid bind');
 const server=createServer({maxHeaderSize:8192,requestTimeout:15000,headersTimeout:10000},async (req,res)=>{
  try{
   if(!req.url?.startsWith('/')||req.url.startsWith('//')||req.url.includes('\\')){req.resume();res.writeHead(400,{'cache-control':'no-store'});res.end();return}
   const method=req.method,request=new Request('http://localhost'+req.url,{method,headers:req.headers,...(['GET','HEAD'].includes(method)?{}:{body:Readable.toWeb(req),duplex:'half'})});
   const result=await api.fetch(request,env);
   res.writeHead(result.status,Object.fromEntries(result.headers));res.end(Buffer.from(await result.arrayBuffer()));
  }catch{if(!res.headersSent)res.writeHead(400,{'cache-control':'no-store'});res.end()}
 });
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(port,host,ok)});
 return server;
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1])){
 const host=process.env.GLOSSA_API_BIND??'127.0.0.1',port=Number(process.env.GLOSSA_API_PORT??8080);
 await listen(process.env,{host,port});
}
