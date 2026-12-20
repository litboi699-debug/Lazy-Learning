'use strict';
const $=id=>document.getElementById(id),el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
let username='',state=null,active=1,selected=1,pendingQuestion=null,page='login',autosave=true,ready=false,dirty=false,timer=0,queue=Promise.resolve();
const blank=()=>({version:1,passages:{},last:1,submitted:null,firstScore:null,revealed:[]});
function capture(){if(ready&&page==='test'){const s=$('frame').contentWindow.capture?.();if(s)savePassage(active,s)}}
function answers(){const a={};for(const p of Object.values(state?.passages||{}))for(const [n,v] of p.answers||[])a[n]=v;return a}
function status(s){$('save-status').textContent=s}
function schedule(){dirty=true;if(!autosave){status('Autosave paused');return}status('Saving…');clearTimeout(timer);timer=setTimeout(flush,300)}
function flush(){clearTimeout(timer);if(!username||!state||!dirty||!autosave)return queue;dirty=false;const name=username,payload=JSON.stringify({username:name,state,test:testId});queue=queue.catch(()=>{}).then(async()=>{const r=await fetch('/api/progress',{method:'PUT',headers:{'content-type':'application/json'},body:payload,keepalive:payload.length<60000});if(!r.ok)throw Error('save failed');if(name===username&&!dirty)status('Saved')}).catch(()=>{if(name===username){dirty=true;status('Not saved — retry');}});return queue}
window.getPassage=(p,id)=>id===viewId?state?.passages[p]:null;
window.readContent=(p,id)=>id===viewId?content[p-1]:null;
window.savePassage=(p,s,id)=>{if(id!==viewId||!ready||!state||!username)return;const old=Object.fromEntries(state.passages[p]?.answers||[]),next=Object.fromEntries(s.answers||[]);for(const n of Object.keys({...old,...next}))if(normalize(old[n])!==normalize(next[n]))state.revealed=state.revealed.filter(x=>x!==Number(n));if(JSON.stringify(state.passages[p])===JSON.stringify(s))return;state.passages[p]=s;schedule();paintNav()};
window.passageReady=(p,id)=>{if(id!==viewId||p!==active)return;ready=true;if(pendingQuestion){$('frame').contentWindow.goQuestion(pendingQuestion);pendingQuestion=null}};

let testId='15/3',viewId='',sessions={},content=[],ranges=[],KEYS={},pairOf={},book=15;
