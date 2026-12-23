import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {spokenAt,startForToken} from './web/voice/engine/word-sync.js';
import {lineStart} from './web/voice/engine/line-navigation.js';
import {createPlayer} from './web/voice/engine/audio-player.js';
import {createIllumination} from './web/voice/engine/word-illumination.js';
const dir='web/voice/cambridge/book-15/test-01/passage-01/';
const read=path=>JSON.parse(fs.readFileSync(path));
const data=read('web/modules/reading/cambridge/book-15/test-01/passage-01.json');
const manifest=read(dir+'manifest.json'),timings=read(dir+'timings.json');
assert.equal(manifest.paragraphs.length,7);
assert.equal(timings.length,7);
let total=0;
for(const [i,clip] of manifest.paragraphs.entries()){
  const text=data.paragraphs[i].join('');
  const tokens=[...text.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’\-][\p{L}\p{M}\p{N}]+)*|[^\s]/gu)];
  assert.equal(clip.textSha256,createHash('sha256').update(text).digest('hex'));
  assert.equal(clip.tokenCount,tokens.length);
  assert.ok(fs.statSync(dir+clip.audio).size>0);
  assert.deepEqual(fs.readFileSync(dir+clip.audio),fs.readFileSync('dist/voice-assets/voice/cambridge/book-15/test-01/passage-01/'+clip.audio));
  const expected=tokens.flatMap((t,k)=>/[\p{L}\p{N}]/u.test(t[0])?[k]:[]);
  const words=timings[i];total+=words.length;
  assert.deepEqual(words.flatMap(w=>w[2]),expected);
  let previous=0;
  for(const word of words){
    const [start,end,ids]=word;
    assert.ok(start>=previous&&end>start&&end<=clip.durationMs);
    assert.equal(spokenAt(words,start),word);
    assert.equal(spokenAt(words,(start+end)/2),word);
    assert.equal(startForToken(words,ids[0]),start);
    previous=end;
  }
  assert.equal(spokenAt(words,clip.durationMs),null);
}
assert.equal(total,878);
const rect=(top,bottom)=>({top,bottom});
const node=(index,...rects)=>({dataset:{start:index},getClientRects:()=>rects,getBoundingClientRect:()=>rects[0]});
const nodes=[node(0,rect(0,20)),node(1,rect(0,20)),node(2,rect(30,50)),node(3,rect(30,50)),node(4,rect(60,80))];
assert.equal(lineStart(nodes,nodes[3],40),2);
assert.equal(lineStart(nodes,nodes[4],70),4);
// A wrapped word and a viewport reflow should not leave cached line numbers.
nodes[3]=node(3,rect(30,50),rect(60,80));
assert.equal(lineStart(nodes,nodes[4],70),3);
const flags=()=>{const set=new Set();return {classList:{add:v=>set.add(v),remove:v=>set.delete(v)},set}};
const words=[flags(),flags(),flags()],illuminate=createIllumination();
illuminate({nodes:words},[0,10,[0]]);
assert.ok(words[0].set.has('voice-spoken'));
illuminate({nodes:words},[10,20,[1,2]]);
assert.ok(!words[0].set.size&&words[1].set.size&&words[2].set.size);
illuminate(null,null);assert.ok(words.every(w=>!w.set.size));
// Test the player's seek and lifecycle independently of browser DOM and media decoding.
let audio,scheduled,events={};
globalThis.document={createElement:()=>audio={currentTime:0,paused:true,seeking:false,readyState:4,
  play(){this.paused=false;return Promise.resolve()},pause(){this.paused=true},
  addEventListener(name,handler){events[name]=handler}
},body:{append(){}}};
globalThis.requestAnimationFrame=callback=>(scheduled=callback,1);
globalThis.cancelAnimationFrame=()=>{scheduled=null};
const samples=[],states=[],player=createPlayer({onTime:t=>samples.push(t),onState:s=>states.push(s),onError:e=>{throw e}});
player.play('paragraph-01.mp3',2000);
assert.equal(audio.currentTime,2);assert.equal(audio.paused,false);
audio.currentTime=3.1;scheduled();assert.equal(samples.at(-1),3100);
player.play('paragraph-01.mp3',2000);assert.equal(audio.currentTime,2);
player.play('paragraph-01.mp3',35000);assert.equal(audio.currentTime,35);
player.play('paragraph-02.mp3',1500);assert.equal(audio.src,'paragraph-02.mp3');assert.equal(audio.currentTime,1.5);
events.ended();assert.equal(audio.paused,true);assert.equal(samples.at(-1),null);assert.equal(states.at(-1),false);
delete globalThis.document;delete globalThis.requestAnimationFrame;delete globalThis.cancelAnimationFrame;
console.log('Voice tests passed: 7 files, 878 aligned word groups, source hashes, token coverage, time lookup, seek/restart, reflow and illumination lifecycle.');
