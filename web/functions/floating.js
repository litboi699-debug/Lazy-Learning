'use strict';
function position(el,rect,above=false){
  const {gap,edge} = settings.popup;
  el.hidden=false;
  const w=el.offsetWidth,h=el.offsetHeight;
  const x=Math.max(edge,Math.min(innerWidth-w-edge,rect.left+(rect.width-w)/2));
  let y=above?rect.top-h-gap:rect.bottom+gap;
  if(y+h>innerHeight-edge)y=rect.top-h-gap;
  if(y<edge)y=rect.bottom+gap;
  el.style.left=x+'px';el.style.top=Math.min(innerHeight-h-edge,Math.max(edge,y))+'px';
}
function selectionRect(){
  const list=[...selectedNodes].filter(n=>n.isConnected);if(!list.length)return null;
  const rects=list.flatMap(n=>[...n.getClientRects()]);if(!rects.length)return null;
  const last=rects[rects.length-1];return last;
}
function showToolbar() {
  const rect = selectionRect();
  if (!rect || !selection) return;
  foldForm.hidden = true;
  hideUndo();
  let visible = false;
  for (const button of toolbar.querySelectorAll('[data-action]')) {
    button.hidden = !canRun(button.dataset.action, selection.p);
    if (!button.hidden) visible = true;
  }
  syncNativeSelection();
  if (visible) position(toolbar, rect);
  else toolbar.hidden = true;
}
