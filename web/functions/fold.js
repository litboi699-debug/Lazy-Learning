'use strict';
workspace.addEventListener('dblclick',e=>{
  const el=e.target.closest('[data-fold]');if(!el)return;const p=paragraphs[Number(el.closest('.reading-text').dataset.paragraph)];e.preventDefault();toggleFold(p,Number(el.dataset.fold));
});
workspace.addEventListener('pointerover',e=>{
  if(drag||selection||e.pointerType==='touch')return;
  const el=e.target.closest('[data-fold]');if(!el)return;
  const p=paragraphs[Number(el.closest('.reading-text').dataset.paragraph)];clearTimeout(undoTimer);undoTarget={p,id:Number(el.dataset.fold),node:el};position(undoPop,el.getBoundingClientRect(),true);
});
workspace.addEventListener('pointerout',e=>{if(e.target.closest('[data-fold]')){clearTimeout(undoTimer);undoTimer=setTimeout(hideUndo,settings.timing.hover)}});
undoPop.addEventListener('pointerenter',()=>clearTimeout(undoTimer));
undoPop.addEventListener('pointerleave',()=>{undoTimer=setTimeout(hideUndo,settings.timing.hover)});
$('fold-undo').addEventListener('click',()=>{if(undoTarget){const {p,id}=undoTarget;clearSelection();p.folds.delete(id);hideUndo();renderText(p);requestSave()}});
$('fold-edit').addEventListener('click',()=>{
  if(!undoTarget)return;const {p,id,node}=undoTarget,f=p.folds.get(id);if(!f)return;
  const rect=node.getBoundingClientRect();clearSelection();hideUndo();editTarget={p,id};
  $('fold-label-caption').textContent='Edit umbrella word';$('fold-submit').textContent='Save';
  position(foldForm,rect);$('fold-label').value=f.label;$('fold-label').focus();$('fold-label').select();
});
foldForm.addEventListener('submit',e=>{
  e.preventDefault();const label=$('fold-label').value.trim();if(!label)return;
  if(editTarget){const {p,id}=editTarget,f=p.folds.get(id);if(f){f.label=label;clearSelection();renderText(p);requestSave()}return}
  if(!selection||!selection.p.allowFold)return;
  const {p,a,b}=selection,start=selectionRect(),text=rangeText(p,a,b),id=++foldId;
  p.folds.set(id,{id,a,b,label,expanded:false});clearSelection();renderText(p);requestSave();
  const el=p.nodes[a];animateGhost(text,start,el.getBoundingClientRect(),FOLD_MS);revealNode(el);
});
$('cancel-fold').addEventListener('click',()=>{if(editTarget){clearSelection();return}foldForm.hidden=true;showToolbar()});
function toggleFold(p,id){
  const f=p.folds.get(id);if(!f)return;const previous=p.reading.querySelector('[data-fold="'+id+'"]'),start=previous?.getBoundingClientRect();
  f.expanded=!f.expanded;clearSelection();hideUndo();renderText(p);requestSave();
  const el=p.reading.querySelector('[data-fold="'+id+'"]');if(el){if(!f.expanded)animateGhost(rangeText(p,f.a,f.b),start,el.getBoundingClientRect(),FOLD_MS);else expandGhost(f.label,start,el.getBoundingClientRect());revealNode(el)}
}
function overlapping(p,a,b){return [...p.folds.values()].filter(f=>f.a<=b&&f.b>=a)}
registerAction('fold', ({p,a,b}) => {
    if(p.tokens.slice(a,b+1).filter(t=>/[\p{L}\p{N}]/u.test(t.text)).length<2){toast('Select at least two words.');return}
    if(overlapping(p,a,b).length){toast('Undo an existing fold before creating another in the same range.');return}
    const rect=selectionRect();toolbar.hidden=true;editTarget=null;if(rect){$('fold-label-caption').textContent='Your umbrella word';$('fold-submit').textContent='Fold';position(foldForm,rect);$('fold-label').value='';$('fold-label').focus()}return;
}, p => p.allowFold);
