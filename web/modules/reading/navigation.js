let viewCount=0;
const books={15:[1,2,3]};
function readingMenu(which,wrap,cards){
  if(which==='reading'){
    wrap.append(el('h1','','Reading'));
    for(const [id,available] of Object.entries(books)){
      cards.append(tile('Cambridge '+id,'Academic Reading · '+available.length+' of 4 tests available',()=>{book=id;showMenu('book')},true,id));
    }
    return;
  }
  wrap.append(el('h1','','Cambridge '+book),el('p','','Choose your reading test.'));
  for(let n=1;n<=4;n++){
    const enabled=books[book].includes(n),id=book+'/'+n;
    const resume=Object.keys(sessions[id]?.passages||{}).length?'Resume · ':'';
    cards.append(tile('Test '+n,enabled?resume+'3 passages · 40 questions':'Coming later',()=>openTest(n),enabled));
  }
}
async function openTest(n){
  const name=username,id=book+'/'+n,menu=$('menu').firstChild;
  await flush();
  if(dirty&&autosave){status('Save failed. Retry before switching.');return}
  try{
    const base='/modules/reading/cambridge/book-'+String(book).padStart(2,'0')+'/test-'+String(n).padStart(2,'0');
    async function read(url){const response=await fetch(url);if(!response.ok)throw Error();return response.json()}
    const pages=await Promise.all([1,2,3].map(i=>read(base+'/passage-0'+i+'.json')));
    const saved=sessions[id]||(await read('/api/progress?username='+encodeURIComponent(name)+'&test='+encodeURIComponent(id))).state||blank();
    if(name!==username||page!=='book'||menu!==$('menu').firstChild)return;
    testId=id;content=pages;state=sessions[id]=saved;state.revealed??=[];
    ranges=pages.map(p=>{const ns=Object.keys(p.answers).map(Number);return [ns[0],ns.at(-1)]});
    KEYS=Object.assign({},...pages.map(p=>p.answers));pairOf={};
    for(const p of pages)for(const g of p.groups||[])if(g.type==='pair'){
      pairOf[g.start]=g.start+1;pairOf[g.start+1]=g.start;
    }
    enterTest();
  }catch(e){status('Could not load test. Please retry.');console.error(e)}
}
function enterTest(){buildNav();page='test';$('context').textContent='Cambridge '+testId.replace('/',' Test ');$('menu').hidden=true;$('reader').hidden=false;active=Number(state.last)||1;selected=ranges[active-1][0];openPassage(active,null);paintNav()}
function openPassage(p,q){if(page==='test')capture();flush();viewId=String(++viewCount);active=p;selected=q||ranges[p-1][0];state.last=p;pendingQuestion=q;ready=false;$('frame').src='/passage.html?p='+p+'&view='+viewId;paintNav();schedule()}
function go(n){const p=ranges.findIndex(([l,h])=>n>=l&&n<=h)+1;selected=n;if(p!==active)openPassage(p,n);else if(ready)$('frame').contentWindow.goQuestion(n);else pendingQuestion=n;paintNav()}
const pnav=$('passage-nav'),qnav=$('questions-nav');
function buildNav(){pnav.replaceChildren();qnav.replaceChildren();
for(let p=1;p<=3;p++){const b=el('button','',p);b.title='Passage '+p;b.setAttribute('aria-label',b.title);b.onclick=()=>{if(p!==active)openPassage(p,null)};pnav.append(b);const g=el('div','qgroup');for(let n=ranges[p-1][0];n<=ranges[p-1][1];n++){const q=el('button','',n);q.onclick=()=>go(n);q.setAttribute('aria-label','Question '+n);g.append(q)}qnav.append(g)}
}
function paintNav(){if(!state)return;const a=answers(),sub=state.submitted?.answers||{};let total=0;for(let p=1;p<=3;p++){pnav.children[p-1].classList.toggle('active',p===active);const g=qnav.children[p-1];g.classList.toggle('active',p===active);for(const b of g.children){const n=Number(b.textContent),v=normalize(a[n]),submitted=state.submitted&&v&&v===normalize(sub[n]);if(v)total++;b.className=(v?(submitted?(correctAt(a,n)?'correct':'wrong'):'answered'):'')+(n===selected?' current':'');b.setAttribute('aria-label','Question '+n+(v?(submitted?(correctAt(a,n)?', correct':', incorrect'):', answered'):', unanswered'))}}$('progress').textContent=total+' / 40 answered';$('submit').textContent=state.submitted?'Resubmit answers':'Submit answers'}
