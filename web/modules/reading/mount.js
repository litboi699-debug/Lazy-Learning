$('autosave').hidden = false;
$('autosave').textContent = 'Autosave on';
$('autosave').onclick = () => {
  if (autosave) { capture(); flush(); autosave=false; status('Autosave paused'); }
  else { autosave=true; schedule(); }
  $('autosave').textContent = autosave ? 'Autosave on' : 'Autosave off';
};
function showMenu(which) {
  const isBook = which === 'book';
  page = which;
  $('context').textContent = isBook ? 'Reading / Cambridge '+book : 'Reading';
  const wrap = el('div','menu-wrap');
  const back = el('button','back','Back');
  back.onclick = () => isBook ? showMenu('reading') : home();
  const cards = el('div','cards');
  wrap.append(back);
  readingMenu(which,wrap,cards);
  wrap.append(cards);
  $('menu').replaceChildren(wrap);
}
function persist() { capture(); return flush(); }
window.addEventListener('pagehide',persist,{signal});
document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()},{signal});
signal.addEventListener('abort',()=>{
  clearTimeout(timer);
  $('autosave').onclick=null;
  for(const key of ['getPassage','readContent','savePassage','passageReady','readTestId']) delete window[key];
});
showMenu('reading');
return async () => {
  if(!autosave && dirty && !confirm('Leave and discard unsaved changes?')) return false;
  await persist();
  if(dirty && autosave){status('Save failed. Retry before leaving.');return false}
  return true;
};
