import './build.mjs';
import {DatabaseSync} from 'node:sqlite';
import {createServer} from 'node:http';
import fs from 'node:fs';
const worker=(await import(process.argv.includes('--studio')?'./dist/server/studio.js':'./dist/server/index.js')).default;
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
  const port=Number(process.env.PORT||3000);
  const preview=process.argv.includes('--studio')?(await import('./studio/server.mjs')).studio:null;
  const env={DB:database('progress.sqlite')};
  createServer(async(req,res)=>{
    const chunks=[];
    for await(const chunk of req)chunks.push(chunk);
    let response=preview?.(req,Buffer.concat(chunks),port);
    if(!response && preview && ['/', '/index.html'].includes(req.url)){
      const html=fs.readFileSync('web/index.html','utf8').replace('<body>','<body data-studio><script src="/config/approved.js"></script><script src="/config/reader.js"></script><script src="/modules/reading/catalog.js"></script>');
      response=new Response(html,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store'}});
    }
    response ??= await worker.fetch(new Request('http://localhost'+req.url,{method:req.method,body:chunks.length?Buffer.concat(chunks):undefined}),env);
    res.writeHead(response.status,Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  }).listen(Number(process.env.PORT||3000),'127.0.0.1',()=>console.log('Lazy Learning at http://127.0.0.1:'+(process.env.PORT||3000)));
}
