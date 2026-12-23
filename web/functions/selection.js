'use strict';
function hit(node){
  const cell=node?.closest?.('[data-start]'),reading=cell?.closest('.reading-text');
  if(!cell||!reading)return null;return {p:paragraphs[Number(reading.dataset.paragraph)],a:Number(cell.dataset.start),b:Number(cell.dataset.end),node:cell};
}
function atPoint(x,y){
  const direct=hit(document.elementFromPoint(x,y));if(direct)return direct;
  const base=document.elementFromPoint(x,y)?.closest('.reading-text');if(!base)return null;
  // Whitespace is associated with a nearby glyph only; never jump from an empty margin.
  for(let dx=2;dx<=12;dx+=2)for(const dy of [0,-5,5,-9,9]){
    const candidate=hit(document.elementFromPoint(x+dx,y+dy));if(candidate&&candidate.p.reading===base)return candidate;
  }
  for(let dx=2;dx<=7;dx+=2){const candidate=hit(document.elementFromPoint(x-dx,y));if(candidate&&candidate.p.reading===base)return candidate}
  return null;
}
function setSelection(p,a,b){
  const next={p,a:Math.min(a,b),b:Math.max(a,b)},nodes=new Set();
  for(let i=next.a;i<=next.b;i++)if(p.nodes[i])nodes.add(p.nodes[i]);
  for(const node of selectedNodes)if(!nodes.has(node))node.classList.remove('selected');
  for(const node of nodes)if(!selectedNodes.has(node))node.classList.add('selected');
  selectedNodes=nodes;selection=next;
}
function hideUndo(){clearTimeout(undoTimer);undoPop.hidden=true;undoTarget=null}
function selectionRange(){
  const nodes=[...selectedNodes].filter(n=>n.isConnected);
  if(!nodes.length)return null;
  const range=document.createRange();range.setStartBefore(nodes[0]);range.setEndAfter(nodes.at(-1));return range;
}
function syncNativeSelection(){
  const range=selectionRange(),native=window.getSelection();
  if(range&&native){native.removeAllRanges();native.addRange(range);nativeRange=range}
}
function clearSelection(){
  const native=window.getSelection();if(nativeRange&&native?.rangeCount&&native.getRangeAt(0)===nativeRange)native.removeAllRanges();
  nativeRange=null;for(const n of selectedNodes)n.classList.remove('selected');selectedNodes.clear();selection=null;editTarget=null;toolbar.hidden=true;foldForm.hidden=true;
}
document.addEventListener('copy',e=>{
  if(!selection||e.target.closest?.('input,textarea,[contenteditable="true"]'))return;
  const text=selectionRange()?.toString();if(text&&e.clipboardData){e.clipboardData.setData('text/plain',text);e.preventDefault()}
});
async function copySelected(){
  const text=selectionRange()?.toString();if(!text)return;
  try{await navigator.clipboard.writeText(text);toast('Copied')}catch{syncNativeSelection();if(document.execCommand('copy'))toast('Copied');else toast('Press Ctrl+C or Cmd+C to copy.')}
}
function closeTrash(){trashPop.hidden=true;trashTarget=null}
function position(el,rect,above=false){
  el.hidden=false;
  const w=el.offsetWidth,h=el.offsetHeight;
  const x=Math.max(8,Math.min(innerWidth-w-8,rect.left+(rect.width-w)/2));
  let y=above?rect.top-h-7:rect.bottom+7;
  if(y+h>innerHeight-8)y=rect.top-h-7;
  if(y<8)y=rect.bottom+7;
  el.style.left=x+'px';el.style.top=Math.min(innerHeight-h-8,Math.max(8,y))+'px';
}
function selectionRect(){
  const list=[...selectedNodes].filter(n=>n.isConnected);if(!list.length)return null;
  const rects=list.flatMap(n=>[...n.getClientRects()]);if(!rects.length)return null;
  const last=rects[rects.length-1];return last;
}
function showToolbar(){const rect=selectionRect();if(rect&&selection){
  toolbar.classList.toggle('voice-actions',voiceModeActive&&!!selection.p.trashButton);
  foldForm.hidden=true;hideUndo();toolbar.querySelector('[data-action="delete"]').hidden=!selection.p.trashButton;
  toolbar.querySelector('[data-action="fold"]').hidden=!selection.p.allowFold;syncNativeSelection();position(toolbar,rect)
}}
function fromDrag(end){if(!drag||!end||end.p!==drag.p)return;const a=Math.min(drag.a,end.a),b=Math.max(drag.b,end.b);setSelection(drag.p,a,b)}
workspace.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  const h=atPoint(e.clientX,e.clientY);
  if(!h)return;
  closeTrash();hideUndo();toolbar.hidden=true;foldForm.hidden=true;editTarget=null;
  if(e.pointerType==='touch'){
    drag={...h,touch:true,x:e.clientX,y:e.clientY,moved:false};return;
  }
  e.preventDefault();drag={...h,touch:false,x:e.clientX,y:e.clientY};setSelection(h.p,h.a,h.b);
});
document.addEventListener('pointermove',e=>{
  if(!drag)return;
  if(drag.touch){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9)drag.moved=true;return}
  pendingPoint={x:e.clientX,y:e.clientY};
  if(!pointerFrame)pointerFrame=requestAnimationFrame(()=>{pointerFrame=0;if(drag&&pendingPoint)fromDrag(atPoint(pendingPoint.x,pendingPoint.y))});
},{passive:true});
document.addEventListener('pointerup',e=>{
  if(!drag)return;const d=drag;if(pointerFrame)cancelAnimationFrame(pointerFrame);pointerFrame=0;
  const h=atPoint(e.clientX,e.clientY);
  if(voiceModeActive&&d.p.trashButton&&h?.p===d.p&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<=5&&!d.moved){
    drag=null;clearSelection();window.voiceLineClick?.(h.p,h.node,e.clientY);return;
  }
  if(d.touch){
    if(d.moved){drag=null;clearSelection();return}
    if(h?.p===d.p){
      const foldEl=h.node.closest('[data-fold]');
      if(foldEl&&lastTap?.p===h.p&&lastTap.id===foldEl.dataset.fold&&Date.now()-lastTap.time<420){toggleFold(h.p,Number(foldEl.dataset.fold));lastTap=null;drag=null;return}
      lastTap=foldEl?{p:h.p,id:foldEl.dataset.fold,time:Date.now()}:null;
      if(selection&&selection.p===h.p&&!(h.a>=selection.a&&h.b<=selection.b))setSelection(h.p,Math.min(selection.a,h.a),Math.max(selection.b,h.b));else setSelection(h.p,h.a,h.b);
    }
  }else fromDrag(h);
  drag=null;showToolbar();
  if(d.touch&&h){const el=h.node.closest('[data-fold]');if(el){undoTarget={p:h.p,id:Number(el.dataset.fold),node:el};position(undoPop,el.getBoundingClientRect(),true)}}
});
document.addEventListener('pointercancel',()=>{drag=null;clearSelection()});
function toast(text){clearTimeout(toastTimer);$('toast').textContent=text;$('toast').hidden=false;toastTimer=setTimeout(()=>{$('toast').hidden=true},3200)}
function rangeText(p,a,b){return p.tokens.slice(a,b+1).map((t,i)=>(i?t.gap:'')+t.text).join('')}
function animateGhost(text,start,target,duration){
  if(!motion()||!start||!target)return;
  const ghost=make('div','fly-text',text);ghost.style.left=start.left+'px';ghost.style.top=start.top+'px';document.body.append(ghost);
  const gr=ghost.getBoundingClientRect();
  const a=ghost.animate([
    {transform:'translate(0,0) scale(1)',opacity:.95},
    {transform:'translate('+(target.left-gr.left)+'px,'+(target.top-gr.top)+'px) scale(.13)',opacity:0}
  ],{duration,easing:'cubic-bezier(.22,.75,.25,1)',fill:'forwards'});
  a.onfinish=()=>ghost.remove();a.oncancel=()=>ghost.remove();
}
function expandGhost(label,start,target){
  if(!motion()||!start||!target)return;
  const ghost=make('div','fly-text',label);ghost.style.left=start.left+'px';ghost.style.top=start.top+'px';ghost.style.background='var(--fold)';ghost.style.color='var(--fold-ink)';document.body.append(ghost);
  const r=ghost.getBoundingClientRect(),scale=Math.min(5,Math.max(1,target.width/r.width));
  const animation=ghost.animate([{opacity:1,transform:'translate(0,0) scaleX(1)'},{opacity:0,transform:'translate('+(target.left-r.left)+'px,'+(target.top-r.top)+'px) scaleX('+scale+')'}],{duration:FOLD_MS,easing:'ease-out',fill:'forwards'});
  animation.onfinish=()=>ghost.remove();animation.oncancel=()=>ghost.remove();
}
function revealNode(node){if(node&&motion())node.animate([{opacity:0},{opacity:.35,offset:.45},{opacity:1}],{duration:FOLD_MS,easing:'ease-out'})}
function overlapping(p,a,b){return [...p.folds.values()].filter(f=>f.a<=b&&f.b>=a)}
function atomicRange(s){let {p,a,b}=s;for(const f of overlapping(p,a,b)){a=Math.min(a,f.a);b=Math.max(b,f.b)}return {p,a,b}}
toolbar.addEventListener('click',e=>{
  const action=e.target.closest('[data-action]')?.dataset.action;if(!action||!selection)return;
  const {p,a,b}=selection;
  if(action==='copy'){copySelected();return}
  if(action==='highlight'||action==='clear'){
    for(let i=a;i<=b;i++)if((voiceModeActive&&p.trashButton)||!p.deleted.has(i)){if(action==='highlight')p.marks.add(i);else p.marks.delete(i);p.nodes[i]?.classList.toggle('mark',action==='highlight'&&p.nodes[i]?.classList.contains('token'))}
    clearSelection();requestSave();return;
  }
  if(action==='fold'&&p.allowFold){
    if(p.tokens.slice(a,b+1).filter(t=>/[\p{L}\p{N}]/u.test(t.text)).length<2){toast('Select at least two words.');return}
    if(overlapping(p,a,b).length){toast('Undo an existing fold before creating another in the same range.');return}
    const rect=selectionRect();toolbar.hidden=true;editTarget=null;if(rect){$('fold-label-caption').textContent='Your umbrella word';$('fold-submit').textContent='Fold';position(foldForm,rect);$('fold-label').value='';$('fold-label').focus()}return;
  }
  if(action==='delete'&&p.trashButton){removeRange(atomicRange(selection))}
});
pane.addEventListener('click',e=>{
  const trash=e.target.closest('[data-trash]'),summary=e.target.closest('[data-summary]');
  if(trash){clearSelection();hideUndo();const p=paragraphs[Number(trash.dataset.trash)];if(trashTarget===p&&!trashPop.hidden){closeTrash();return}trashTarget=p;renderTrash(p)}
  if(summary){clearSelection();editSummary(paragraphs[Number(summary.dataset.summary)])}
});
workspace.addEventListener('keydown',e=>{
  const el=e.target.closest('.reading-text');if(!el)return;const p=paragraphs[Number(el.dataset.paragraph)];
  const f=e.target.closest('[data-fold]');
  if(f&&(e.key==='Enter'||e.key===' ')){e.preventDefault();toggleFold(p,Number(f.dataset.fold));return}
  if(f&&e.key==='Delete'){e.preventDefault();undoTarget={p,id:Number(f.dataset.fold),node:f};position(undoPop,f.getBoundingClientRect(),true);$('fold-undo').focus();return}
  if(e.key==='Enter'&&selection?.p===p){e.preventDefault();showToolbar();toolbar.querySelector('button').focus();return}
  if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
  e.preventDefault();let i=selection?.p===p?(e.key==='ArrowRight'?selection.b+1:selection.a-1):(e.key==='ArrowRight'?0:p.tokens.length-1);
  while(i>=0&&i<p.tokens.length&&!p.nodes[i])i+=e.key==='ArrowRight'?1:-1;
  if(i<0||i>=p.tokens.length)return;
  const h=hit(p.nodes[i]);if(!h)return;
  if(e.shiftKey&&selection?.p===p)setSelection(p,Math.min(selection.a,h.a),Math.max(selection.b,h.b));else setSelection(p,h.a,h.b);
  showToolbar();
});
document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('.reading-text,.floating,[data-trash],[data-summary],.summary-edit')){clearSelection();hideUndo();closeTrash()}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){clearSelection();hideUndo();closeTrash()}});
function dismissOnScroll(){if(drag||!foldForm.hidden)return;clearSelection();hideUndo();closeTrash()}
$('reading-scroll').addEventListener('scroll',dismissOnScroll,{passive:true});
$('questions').addEventListener('scroll',dismissOnScroll,{passive:true});
window.addEventListener('resize',dismissOnScroll,{passive:true});
window.addEventListener('scroll',dismissOnScroll,{passive:true});
