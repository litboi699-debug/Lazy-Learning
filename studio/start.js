export function mount({menu,host,signal}) {
  menu.hidden=true;
  host.hidden=false;
  host.innerHTML=`
    <style>
      .lab {display:flex;align-items:center;flex-wrap:wrap;gap:14px;padding:12px 20px;background:var(--panel)}
      .lab label {display:grid;gap:4px;font-size:13px}
      .lab select {padding:8px;color:inherit;background:var(--bg);border-radius:6px}
      .lab input {accent-color:var(--blue);padding:0;width:115px}
      .lab output {color:var(--blue)}
      .lab small {flex-basis:100%;color:var(--blue)}
    </style>
    <div class="lab">
      <label>Sample passage<select id="sample"></select></label>
      <label>Layout<select id="layout"><option value="split">Original split</option><option value="equal">Equal panes</option><option value="stacked">Stacked</option></select></label>
      <label><span>Fold <output></output></span><input id="fold" type="range" min="100" max="1500" step="50"></label>
      <label><span>Delete <output></output></span><input id="remove" type="range" min="100" max="1500" step="50"></label>
      <label><span>Voice <output></output></span><input id="rate" type="range" min="0.5" max="1.5" step="0.05"></label>
      <button id="listen">Listen to sample</button>
      <button id="apply" disabled>Approve defaults</button>
      <small role="status"></small>
    </div>
    <iframe title="Temporary passage preview"></iframe>`;
  const find=s=>host.querySelector(s);
  const sample=find('#sample'),layout=find('#layout'),fold=find('#fold'),remove=find('#remove'),rate=find('#rate');
  const frame=find('iframe'),apply=find('#apply'),status=find('small'),listen=find('#listen');
  for(const [book,tests] of Object.entries(books)) for(const test of tests) for(const n of [1,2,3]){
    sample.add(new Option('Cam '+book+' · Test '+test+' · P'+n,[book,test,n].join('/')));
  }
  const defaults=readerSettings('','');
  let data, draft, version=0, memory=null, fetchId=0;
  const speech=window.speechSynthesis;
  listen.disabled=!speech;
  const values=()=>({layout:layout.value,fold:+fold.value,deleteMs:+remove.value,rate:+rate.value});
  function labels(){
    for(const input of [fold,remove,rate])input.closest('label').querySelector('output').value=input.value+(input===rate?'×':' ms');
  }
  function render(){
    if(!data)return;
    speech?.cancel();
    const form=values();
    draft={...defaults,layout:form.layout,timing:{...defaults.timing,fold:form.fold,delete:form.deleteMs},voice:{...defaults.voice,rate:form.rate}};
    apply.disabled=true;
    status.textContent='Loading one sample…';
    frame.src='/passage.html?p='+sample.value.split('/')[2]+'&view='+ ++version;
  }
  window.previewSettings=()=>draft;
  window.readContent=()=>data;
  window.readTestId=()=>sample.value.split('/').slice(0,2).join('/');
  window.getPassage=()=>memory;
  window.savePassage=(p,s,id)=>{if(+id===version)memory=s};
  window.passageReady=(p,id)=>{
    if(+id!==version)return;
    apply.disabled=false;
    status.textContent='Preview only · Practice changes stay in memory. Voice uses your browser. Approval updates local defaults only.';
  };
  async function load(){
    const request=++fetchId;
    version++; speech?.cancel(); data=null; memory=null; apply.disabled=true; frame.removeAttribute('src');
    const [b,t,p]=sample.value.split('/');
    try {
      const res=await fetch('/modules/reading/cambridge/book-'+b.padStart(2,'0')+'/test-'+t.padStart(2,'0')+'/passage-0'+p+'.json',{signal});
      if(!res.ok)throw Error();
      const result=await res.json();
      if(request!==fetchId||signal.aborted)return;
      data=result;render();
    } catch {if(!signal.aborted && request===fetchId)status.textContent='Sample unavailable. Choose another passage.'}
  }
  layout.value=defaults.layout;fold.value=defaults.timing.fold;remove.value=defaults.timing.delete;rate.value=defaults.voice.rate;
  labels();
  for(const input of [layout,fold,remove,rate]){
    input.oninput=()=>{labels();apply.disabled=true};
    input.onchange=render;
  }
  sample.onchange=load;
  listen.onclick=()=>{
    if(!data||!speech)return;
    speech.cancel();
    const cue=new SpeechSynthesisUtterance(data.paragraphs[0][0]);
    cue.lang='en-GB';cue.rate=+rate.value;
    cue.onerror=event=>{if(!['canceled','interrupted'].includes(event.error))status.textContent='No compatible browser voice available.'};
    speech.speak(cue);
  };
  apply.onclick=async()=>{
    if(!confirm('Apply these settings as local defaults for all readers? Explicit overrides stay in place. No deployment.'))return;
    apply.disabled=true;
    try{
      const res=await fetch('/studio/approve',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...values(),confirm:'apply-local-defaults'})});
      if(!res.ok)throw Error();
      Object.assign(approvedSettings,{layout:draft.layout,timing:draft.timing,voice:draft.voice});
      status.textContent='Approved locally. Reopen an activity to use the new defaults.';
    }catch{status.textContent='Could not save defaults.';apply.disabled=false}
  };
  signal.addEventListener('abort',()=>{
    speech?.cancel();
    for(const k of ['previewSettings','readContent','readTestId','getPassage','savePassage','passageReady'])delete window[k];
  });
  load();
}
