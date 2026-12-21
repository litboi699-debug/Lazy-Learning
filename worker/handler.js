const json=(obj,status=200)=>Response.json(obj,{status,headers:{'Cache-Control':'no-store'}});
function nameKey(s){return typeof s==='string'&&s.trim().length>0&&s.trim().length<=64?s.trim().normalize('NFKC').toLowerCase():null}

async function progress(req,env,u){
  if(!['GET','PUT'].includes(req.method))return json({error:'Method not allowed'},405);
  const read=req.method==='GET';
  const raw=read?'':await req.text();
  if(raw.length>400000)return json({error:'Progress too large'},413);
  const data=read?Object.fromEntries(u.searchParams):JSON.parse(raw);
  const name=nameKey(data.username);
  const activity = data.activity;
  const custom = activity !== undefined;
  if(custom && (typeof activity !== 'string' || !/^[a-z][a-z0-9-]{0,47}\/[a-z0-9_-]{1,96}$/.test(activity) || data.test!==undefined))return json({error:'Invalid activity'},400);
  const test=custom?'activity:'+activity:data.test??'15/3';
  if(!name||typeof test!=='string'||!custom&&!/^\d+\/[1-4]$/.test(test))return json({error:'Invalid user or test'},400);
  // Original Test 3 clients and records keep their existing table and key.
  const original=test==='15/3',args=original?[name]:[name,test];
  if(read){
    const sql=original?'SELECT snapshot FROM progress WHERE username = ?':
      'SELECT snapshot FROM test_progress WHERE username = ? AND test = ?';
    const row=await env.DB.prepare(sql).bind(...args).first();
    return json({state:row?JSON.parse(row.snapshot):null});
  }
  if(data.state?.version!==1||(!custom&&(!data.state.passages||typeof data.state.passages!=='object')))return json({error:'Invalid state'},400);
  const sql=original?'INSERT INTO progress (username,snapshot,updated_at) VALUES (?,?,?)':
    'INSERT INTO test_progress (username,test,snapshot,updated_at) VALUES (?,?,?,?)';
  await env.DB.prepare(sql+' ON CONFLICT DO UPDATE SET snapshot=excluded.snapshot,updated_at=excluded.updated_at')
    .bind(...args,JSON.stringify(data.state),Date.now()).run();
  return json({ok:true});
}
export default {async fetch(req,env){
 const u=new URL(req.url);
 if(u.pathname==='/api/progress'){
  try{return await progress(req,env,u)}catch{return json({error:'Progress unavailable'},503)}
 }
 const path=u.pathname==='/'?'/index.html':u.pathname,asset=ASSETS[path];
 if(typeof asset!=='string')return new Response('Not found',{status:404});
 const type={js:'text/javascript',css:'text/css',json:'application/json',html:'text/html'}[path.split('.').pop()];
 return new Response(asset,{headers:{'content-type':type+'; charset=utf-8','cache-control':'no-cache','x-content-type-options':'nosniff'}});
}};
