'use strict';
function renderSummary(p){
  p.summaryEl.replaceChildren();
  if(!p.summary.trim()){
    const b=button('Write a summary for paragraph '+paragraphNumber(p),'icon-button','pencil');b.dataset.summary=p.index;p.summaryEl.append(b);return;
  }
  const cell=make('div','summary-saved'),content=make('div','summary-content');content.append(make('span','summary-caption','My summary'),document.createTextNode(p.summary));const b=button('Edit summary','icon-button','pencil');b.dataset.summary=p.index;cell.append(content,b);p.summaryEl.append(cell);
}
function editSummary(p){
  const form=make('form','summary-edit'),area=make('textarea');area.value=p.summary;area.placeholder='Write your understanding…';area.setAttribute('aria-label','My summary for paragraph '+paragraphNumber(p));
  const done=make('button','primary','Done');done.type='submit';
  area.addEventListener('input',()=>{area.style.height='38px';area.style.height=Math.min(76,area.scrollHeight+2)+'px';p.summary=area.value;requestSave()});
  form.addEventListener('submit',e=>{e.preventDefault();p.summary=area.value.trim();renderSummary(p);requestSave()});
  form.append(area,done);p.summaryEl.replaceChildren(form);area.focus();area.dispatchEvent(new Event('input'));
}
