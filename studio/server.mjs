import fs from 'node:fs';
const file='web/config/approved.json';
const limits = {fold:[100,1500],delete:[100,1500],rate:[0.5,1.5]};
const inRange=(key,value)=>Number.isFinite(value)&&value>=limits[key][0]&&value<=limits[key][1];
export function studio(request, body, port) {
  const url=request.url;
  if(request.headers.host!=='127.0.0.1:'+port) return new Response('Use the local Studio URL',{status:403});
  if(/^\/modules\/reading\/cambridge\/book-\d+\/test-\d+\/passage-0[123]\.json$/.test(url)){
    if(!fs.existsSync('web'+url))return new Response(null,{status:404});
    return new Response(fs.readFileSync('web'+url),{headers:{'content-type':'application/json','cache-control':'no-store'}});
  }
  if(url==='/studio/start.js')return new Response(fs.readFileSync('studio/start.js'),{headers:{'content-type':'text/javascript'}});
  if(url==='/config/approved.js')return new Response('const approvedSettings = '+JSON.stringify(JSON.parse(fs.readFileSync(file)))+';',{headers:{'content-type':'text/javascript','cache-control':'no-store'}});
  if(url!=='/studio/approve')return;
  if(request.method!=='POST'||request.headers.origin!=='http://127.0.0.1:'+port||request.headers['content-type']!=='application/json')return new Response(null,{status:403});
  try{
    const {confirm,layout,fold,deleteMs,rate}=JSON.parse(body);
    if(confirm!=='apply-local-defaults'||!['split','equal','stacked'].includes(layout)||!inRange('fold',fold)||!inRange('delete',deleteMs)||!inRange('rate',rate))return new Response(null,{status:400});
    const current=JSON.parse(fs.readFileSync(file));
    const next={...current,layout,timing:{...current.timing,fold,delete:deleteMs},voice:{...current.voice,rate}};
    fs.writeFileSync(file+'.tmp',JSON.stringify(next,null,2));
    fs.renameSync(file+'.tmp',file);
    return Response.json({ok:true});
  }catch{return new Response(null,{status:400})}
}
