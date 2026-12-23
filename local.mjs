import './build.mjs';
import {DatabaseSync} from 'node:sqlite';
import {createServer} from 'node:http';
import fs from 'node:fs';
const worker=(await import('./dist/server/index.js')).default;
export function database(file){
  const db=new DatabaseSync(file);
  if(!db.prepare("SELECT name FROM sqlite_master WHERE name='progress'").get())db.exec(fs.readFileSync('drizzle/0000_progress.sql','utf8'));
  db.exec(fs.readFileSync('drizzle/0001_tests.sql','utf8'));
  return {prepare(sql){
    const statement=db.prepare(sql);
    return {bind:(...args)=>({first:()=>statement.get(...args),run:()=>statement.run(...args)})};
  }};
}
if(import.meta.main){
  const env={DB:database('progress.sqlite')};
  createServer(async(req,res)=>{
    const path=new URL(req.url,'http://localhost').pathname;
    if(/^\/voice\/cambridge\/book-\d+\/test-\d+\/passage-\d+\/paragraph-\d+\.mp3$/.test(path)){
      const file='dist/voice-assets'+path;
      if(!fs.existsSync(file)){res.writeHead(404);res.end();return;}
      const size=fs.statSync(file).size,range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
      const start=range?Number(range[1]):0,end=range&&range[2]?Math.min(Number(range[2]),size-1):size-1;
      if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return;}
      const headers={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':end-start+1};
      if(range)headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
      res.writeHead(range?206:200,headers);
      if(req.method==='HEAD')res.end();else fs.createReadStream(file,{start,end}).pipe(res);
      return;
    }
    const chunks=[];
    for await(const chunk of req)chunks.push(chunk);
    const response=await worker.fetch(new Request('http://localhost'+req.url,{method:req.method,body:chunks.length?Buffer.concat(chunks):undefined}),env);
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  }).listen(Number(process.env.PORT||3000),'127.0.0.1',()=>console.log('Lazy Learning at http://127.0.0.1:'+(process.env.PORT||3000)));
}
