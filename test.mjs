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
const books=vm.runInNewContext(fs.readFileSync('web/modules/reading/catalog.js','utf8')+'\nbooks');
for(const [book,tests] of Object.entries(books))for(const t of tests){
  assert.ok(Number.isInteger(t)&&t>=1&&t<=4);
  const KEYS={},pairOf={};
  for(const p of [1,2,3]){
    const data=await (await call('/modules/reading/cambridge/book-'+book.padStart(2,'0')+'/test-0'+t+'/passage-0'+p+'.json')).json();
    assert.ok(data.paragraphs.length);
    const numbers=Object.keys(data.answers).map(Number);
    assert.ok(numbers.length);
    numbers.forEach((n,i)=>assert.equal(n,Object.keys(KEYS).length+i+1));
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
  if(book==='15'&&t===1){
    assert.equal(score({...perfect,20:'car-sharing',23:'D',24:'C',25:'E',26:'A',38:'unique expeditions',39:'isolated',40:'land surface'}),40);
    assert.equal(score({23:'C',24:'C'}),1);
    assert.equal(score({23:'D',24:'A'}),1);
  }
  if(book==='15'&&t===2){
    assert.equal(score({...perfect,21:'insulating fat',22:'carbon emissions'}),40);
    assert.equal(score({...perfect,38:'TRUE',39:'FALSE'}),38);
  }
  console.log('Book',book,'Test',t,'passed scoring and content checks');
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

const load = path => fs.readFileSync('web/'+path+'.js','utf8');
const config = vm.runInNewContext(load('config/reader')+load('config/modes')+
  '\n({readerSettings,toolEnabled,passageOverrides})');
config.passageOverrides['15/1/1'] = {layout:'equal',timing:{fold:400},tools:{fold:false}};
const sample = config.readerSettings('drill','15/1/1');
assert.equal(sample.layout,'equal');
assert.equal(sample.timing.fold,400);
assert.equal(sample.timing.delete,750);
assert.equal(config.toolEnabled(sample,'fold'),false);
assert.equal(config.readerSettings('drill','15/2/1').layout,'stacked');
const defaults = config.readerSettings('cambridge','15/2/1');
assert.equal(defaults.layout,'split');
assert.equal(defaults.timing.fold,550);
assert.equal(config.toolEnabled(defaults,'fold'),true);
const exam = {...defaults, mode:'exam',voice:{enabled:true}};
assert.equal(config.toolEnabled(exam,'delete'),false);
assert.equal(config.toolEnabled(exam,'highlight'),true);
const createPlayer = vm.runInNewContext(load('voice/player')+'\ncreateVoicePlayer');
for (const [book,tests] of Object.entries(books)) for(const t of tests) for(const p of [1,2,3]){
  const key = [book,t,p].join('/');
  const {paragraphs} = JSON.parse(fs.readFileSync('web/modules/reading/cambridge/book-'+book.padStart(2,'0')+'/test-0'+t+'/passage-0'+p+'.json'));
  const calls = [];
  const adapter = {play:cue=>calls.push(cue),stop(){}};
  assert.equal(createPlayer(paragraphs,key,defaults,adapter),null);
  assert.equal(createPlayer(paragraphs,key,exam,adapter),null);
  const player = createPlayer(paragraphs,key,{...defaults,voice:{enabled:true,rate:1}},adapter);
  await player.start(0,1);
  assert.deepEqual(calls.map(c=>c.text),paragraphs[0].slice(1));
  assert.ok(calls.every(c=>c.key===key));
  calls.length=0;
  const pending=player.start(0);
  player.stop();
  await pending;
  assert.equal(calls.length,1);
}
console.log('Passed global, type, passage, mode and simulated voice checks');
// Simulate the viewport and the measured popup without a browser.
const position=vm.runInNewContext(fs.readFileSync('web/functions/floating.js','utf8')+'\nposition',{settings:defaults,innerWidth:800,innerHeight:600});
for(const [left,top,above,x,y] of [[300,200,false,220,227],[0,200,false,8,227],[755,560,false,592,513],[300,5,true,220,32],[300,200,true,220,153]]){
  const popup={hidden:true,offsetWidth:200,offsetHeight:40,style:{}};
  position(popup,{left,top,width:40,bottom:top+20},above);
  assert.equal(popup.hidden,false);
  assert.deepEqual(popup.style,{left:x+'px',top:y+'px'});
}
console.log('Passed five floating control placements');

const generic={version:1,score:7};
await call(api,{username:'alpha',activity:'drill/example',state:generic});
assert.deepEqual((await (await call(api+'?username=alpha&activity=drill/example')).json()).state,generic);
for(const query of ['username=beta&activity=drill/example','username=alpha&activity=other/example']){
  assert.equal((await (await call(api+'?'+query)).json()).state,null);
}
assert.equal((await (await call(api+'?username=alpha')).json()).state.passages[1].answers[0][1],'alpha15/3');
assert.equal((await worker.fetch(new Request('http://localhost/studio/approve'),env)).status,404);
await call('/modules/reading/entry.js');
console.log('Passed drill isolation, legacy compatibility and Studio exclusion');
