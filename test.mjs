import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {database} from './local.mjs';
const worker=(await import('./dist/server/index.js')).default;
const env={DB:database(':memory:')};
async function call(path,data){
  const res=await worker.fetch(new Request('http://localhost'+path,data?{method:'PUT',body:JSON.stringify(data)}:{}),env);
  assert.equal(res.status,200,path);
  return res;
}
for(const html of ['/','/passage.html']){
  const text=await (await call(html)).text();
  for(const [,path] of text.matchAll(/(?:href|src)="(\/[^"]+)"/g))await call(path);
}
for(const t of [1,2,3]){
  const KEYS={},pairOf={};
  for(const p of [1,2,3]){
    const data=await (await call('/modules/reading/cambridge/book-15/test-0'+t+'/passage-0'+p+'.json')).json();
    assert.ok(data.paragraphs.length);
    Object.assign(KEYS,data.answers);
    for(const g of data.groups||[])if(g.type==='pair'){
      pairOf[g.start]=g.start+1;pairOf[g.start+1]=g.start;
    }
  }
  assert.deepEqual(Object.keys(KEYS).map(Number),Array.from({length:40},(_,i)=>i+1));
  const score=vm.runInNewContext(fs.readFileSync('web/modules/reading/scoring.js','utf8')+'\nscore',{KEYS,pairOf});
  const perfect=Object.fromEntries(Object.entries(KEYS).map(([n,v])=>[n,[v].flat()[0]]));
  assert.equal(score({}),0);assert.equal(score(perfect),40);
  assert.equal(score({...perfect,1:'wrong'}),39);
  if(t===1){
    assert.equal(score({...perfect,20:'car-sharing',23:'D',24:'C',25:'E',26:'A',38:'unique expeditions',39:'isolated',40:'land surface'}),40);
    assert.equal(score({23:'C',24:'C'}),1);
    assert.equal(score({23:'D',24:'A'}),1);
  }
  if(t===2){
    assert.equal(score({...perfect,21:'insulating fat',22:'carbon emissions'}),40);
    assert.equal(score({...perfect,38:'TRUE',39:'FALSE'}),38);
  }
  console.log('Test',t,'passed scoring and content checks');
}
const api='/api/progress';
for(const username of ['alpha','beta'])for(const test of ['15/3','15/1','15/2']){
  const state={version:1,passages:{1:{answers:[[1,username+test]],sections:[{summary:'note'}]},2:{answers:[[14,'A']]}}};
  await call(api,{username,test,state});
}
for(const username of ['alpha','beta'])for(const test of ['15/3','15/1','15/2']){
  const {state}=await (await call(api+'?username='+username.toUpperCase()+(test==='15/3'?'':'&test='+test))).json();
  assert.equal(state.passages[1].answers[0][1],username+test);
  assert.equal(state.passages[1].sections[0].summary,'note');
  assert.equal(state.passages[2].answers[0][0],14);
}
console.log('Passed independent users, tests, passages and legacy lookup');

await import('./voice-test.mjs');
