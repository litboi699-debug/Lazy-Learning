'use strict';
const params=new URLSearchParams(location.search);
const PASSAGE=Number(params.get('p')), view=params.get('view');
const CONTENT=parent.readContent(PASSAGE,view);
const $=id=>document.getElementById(id);
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const icon=name=>({trash:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7"/></svg>',pencil:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 20 4-1 12-12-3-3L5 16l-1 4ZM14 7l3 3"/></svg>'}[name]);
const button=(label,cls,svg)=>{const b=make('button',cls);b.type='button';b.setAttribute('aria-label',label);b.title=label;if(svg)b.innerHTML=icon(svg);else b.textContent=label;return b};
const pane=$('passage'), workspace=document.querySelector('.workspace'), toolbar=$('toolbar'), foldForm=$('fold-form'), undoPop=$('undo-pop'), trashPop=$('trash-pop');
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
const passageKey = parent.readTestId(view) + '/' + PASSAGE;
const settings = parent.previewSettings?.(view) ?? readerSettings(CONTENT.contentType || 'cambridge', passageKey);
workspace.dataset.layout = settings.layout;
workspace.style.setProperty('--restore-time', settings.timing.restore + 'ms');
const FOLD_MS = settings.timing.fold;
const DELETE_MS = settings.timing.delete;
let selection=null, selectedNodes=new Set(), nativeRange=null, editTarget=null, drag=null, pointerFrame=0, pendingPoint=null, foldId=0, deleteId=0, undoTarget=null, trashTarget=null, undoTimer=0, toastTimer=0, lastTap=null;
function textState(sentences,index){
  const text=sentences.join(''), boundaries=[];let sum=0;
  sentences.forEach(s=>{sum+=s.length;boundaries.push(sum)});
  const tokens=[];let previous=0,sentence=0;
  for(const m of text.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’\-][\p{L}\p{M}\p{N}]+)*|[^\s]/gu)){
    while(m.index>=boundaries[sentence])sentence++;
    tokens.push(Object.freeze({id:index+'-'+tokens.length,sentence:index+'-'+sentence,text:m[0],gap:text.slice(previous,m.index)}));
    previous=m.index+m[0].length;
  }
  return {index,text,allowFold:true,tokens:Object.freeze(tokens),trailing:text.slice(previous),marks:new Set(),folds:new Map(),deleted:new Set(),trash:new Map(),summary:'',nodes:[],pendingDeletes:new Set()};
}
const paragraphs=CONTENT.paragraphs.map(textState);
function renderText(p,restored=new Set()){
  const fragment=document.createDocumentFragment();p.nodes=[];let first=true, activeGroup=null;
  const map=new Map();p.folds.forEach(f=>{for(let i=f.a;i<=f.b;i++)map.set(i,f)});
  const appendGap=(t,container)=>{if((!first||t===p.tokens[0])&&t.gap)container.append(document.createTextNode(t.gap));first=false};
  for(let i=0;i<p.tokens.length;i++){
    if(toolEnabled(settings,'delete') && p.deleted.has(i))continue;
    const t=p.tokens[i],f=toolEnabled(settings,'fold') && map.get(i);
    if(f&&!f.expanded){
      if(activeGroup)activeGroup=null;
      appendGap(t,fragment);
      const span=make('span','fold-cell',f.label);span.dataset.start=f.a;span.dataset.end=f.b;span.dataset.fold=f.id;span.tabIndex=0;span.setAttribute('role','button');span.setAttribute('aria-label',f.label+', folded phrase; double click or Enter to expand');
      if(restored.has(i))span.classList.add('restored');
      fragment.append(span);for(let j=f.a;j<=f.b;j++)p.nodes[j]=span;i=f.b;continue;
    }
    let target=fragment;
    if(f){
      if(!activeGroup||activeGroup.dataset.fold!==String(f.id)){
        appendGap(t,fragment);activeGroup=make('span','fold-group');activeGroup.dataset.fold=f.id;activeGroup.tabIndex=0;activeGroup.setAttribute('aria-label','Expanded fold; double click or Enter to refold');fragment.append(activeGroup);
      }else appendGap(t,activeGroup);
      target=activeGroup;
    }else{activeGroup=null;appendGap(t,fragment)}
    const span=make('span','token',t.text);span.dataset.start=i;span.dataset.end=i;span.dataset.token=t.id;span.dataset.sentence=t.sentence;
    if(p.marks.has(i))span.classList.add('mark');if(restored.has(i))span.classList.add('restored');p.nodes[i]=span;target.append(span);
  }
  if(p.trailing)fragment.append(document.createTextNode(p.trailing));
  p.reading.replaceChildren(fragment);updateTrash(p);
}
// Show paragraph letters only for heading matching or information location passages.
const paragraphNumber=p=>CONTENT.labels?.[p.index]||(CONTENT.paragraphLabels?String.fromCharCode(65+p.index):p.index+1);
