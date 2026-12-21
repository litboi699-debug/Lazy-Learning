'use strict';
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
