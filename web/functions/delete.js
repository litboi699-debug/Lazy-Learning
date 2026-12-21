'use strict';
function updateTrash(p){
  if(!p.trashButton)return;
  const ready=[...p.trash.keys()].some(id=>!p.pendingDeletes.has(id));
  p.trashButton.classList.toggle('filled',ready);
  p.trashButton.setAttribute('aria-label',p.trash.size?'Deleted items ('+p.trash.size+') in paragraph '+paragraphNumber(p):'Trash for paragraph '+paragraphNumber(p)+' is empty');
}
function removeRange({p,a,b}){
  const start=selectionRect(),ids=[];let label='';
  for(let i=a;i<=b;i++)if(!p.deleted.has(i)){ids.push(i);label+=(label?p.tokens[i].gap:'')+p.tokens[i].text;p.deleted.add(i)}
  if(!ids.length){clearSelection();return}
  const id=++deleteId;p.trash.set(id,{ids,label});p.pendingDeletes.add(id);clearSelection();renderText(p);requestSave();
  const target=p.trashButton.getBoundingClientRect();animateGhost(label,start,target,DELETE_MS);
  setTimeout(()=>{p.pendingDeletes.delete(id);updateTrash(p);if(trashTarget===p)renderTrash(p)},motion()?DELETE_MS:1);
}
function restore(p,ids){
  const restored=new Set();
  for(const id of ids){const item=p.trash.get(id);if(!item)continue;for(const i of item.ids){p.deleted.delete(i);restored.add(i)}p.trash.delete(id);p.pendingDeletes.delete(id)}
  clearSelection();renderText(p,restored);requestSave();if(trashTarget===p)renderTrash(p);
}
function renderTrash(p){
  trashPop.replaceChildren(make('h3',null,'Deleted from this paragraph'));
  if(!p.trash.size)trashPop.append(make('p',null,'No deleted information.'));
  for(const [id,item] of p.trash){const b=button(item.label,'trash-item');b.title='Restore this text';b.dataset.restore=id;trashPop.append(b)}
  const all=button('Restore all','restore-all');all.disabled=!p.trash.size;all.dataset.restoreAll='true';trashPop.append(all);position(trashPop,p.trashButton.getBoundingClientRect());
}
trashPop.addEventListener('click',e=>{if(!trashTarget)return;const b=e.target.closest('button');if(!b)return;if(b.dataset.restoreAll)restore(trashTarget,[...trashTarget.trash.keys()]);else if(b.dataset.restore)restore(trashTarget,[Number(b.dataset.restore)])});
function atomicRange(s){let {p,a,b}=s;for(const f of overlapping(p,a,b)){a=Math.min(a,f.a);b=Math.max(b,f.b)}return {p,a,b}}
registerAction('delete', range => removeRange(atomicRange(range)), p => !!p.trashButton);
