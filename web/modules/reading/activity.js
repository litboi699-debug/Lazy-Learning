$('reading-heading').textContent=CONTENT.title;$('passage-index').textContent=PASSAGE;
pane.append(make('p','instructions passage-instruction',CONTENT.passageInstruction));if(CONTENT.subtitle)pane.append(make('p','subtitle',CONTENT.subtitle));
for(const p of paragraphs){
  const article=make('article','paragraph');article.dataset.paragraph=p.index;
  const tools=make('div','paragraph-tools'),trash=button('Trash','icon-button trash-button','trash');trash.dataset.trash=p.index;if(toolEnabled(settings,'delete'))p.trashButton=trash;if(CONTENT.paragraphLabels||CONTENT.labels?.[p.index])tools.append(make('span','para-label',paragraphNumber(p)));if(p.trashButton)tools.append(trash);
  p.reading=make('p','reading-text');p.reading.tabIndex=0;p.reading.dataset.paragraph=p.index;p.reading.setAttribute('aria-label','Paragraph '+paragraphNumber(p)+'. Use arrows to select a word and Shift plus arrows to extend. Press Enter for actions.');
  article.append(tools,p.reading);
  if(toolEnabled(settings,'summary')){
    p.summaryEl=make('div','summary-area');
    article.append(p.summaryEl);
    renderSummary(p);
  }
  pane.append(article);
  renderText(p);
}
if(CONTENT.glossary)pane.append(make('h3','q-section-heading','Glossary'),make('p','instructions',CONTENT.glossary));
renderQuestions();
const clearAnswers=$('clear-answers'),clearDialog=$('clear-dialog');
clearAnswers.addEventListener('click',()=>clearDialog.showModal());
$('cancel-clear').addEventListener('click',()=>clearDialog.close());
$('confirm-clear').addEventListener('click',()=>{
  for(const input of $('questions').querySelectorAll('select,input')){
    if(['radio','checkbox'].includes(input.type))input.checked=false;else input.value='';
  }
  pairs.forEach(sync=>sync());qState.clear();revealed.clear();
  for(const n of numbers){
    const first=document.getElementsByName('q-'+n)[0];if(first)qInputs.set(n,first);
    updateProgress(n);
  }
  requestSave();clearDialog.close();
});
for(const n of numbers){const b=button(String(n));b.setAttribute('aria-label','Go to question '+n);b.addEventListener('click',()=>{const target=$('question-'+n);target.scrollIntoView({block:'center',behavior:motion()?'smooth':'auto'});qInputs.get(n).focus({preventScroll:true})});$('question-nav').append(b);qNav.set(n,b)}
function updateProgress(n){clearAnswers.disabled=!qState.size&&!revealed.size;if(n){const b=qNav.get(n);if(b)b.classList.toggle('answered',!!qState.get(n)?.trim())}$('progress').textContent=[...qState.values()].filter(v=>v.trim()).length+' / '+numbers.length+' answered'}
updateProgress();
let saveReady=false;
function snapshot(){return {sections:paragraphs.map(p=>({marks:[...p.marks],folds:[...p.folds],trash:[...p.trash],deleted:[...p.deleted],summary:p.summary})),answers:[...qState],revealed:[...revealed],scroll:[$('reading-scroll').scrollTop,$('questions').scrollTop,window.scrollY]}}
function requestSave(){if(saveReady)parent.savePassage(PASSAGE,snapshot(),view)}
function loadActivity(saved){
 if(!saved)return;
 for(const [i,p] of paragraphs.entries()){
  const state=saved.sections?.[i];if(!state)continue;
  p.marks=new Set(state.marks||[]);p.folds=new Map(state.folds||[]);p.trash=new Map(state.trash||[]);p.deleted=new Set(state.deleted||[]);p.summary=typeof state.summary==='string'?state.summary:'';
  for(const id of p.folds.keys())foldId=Math.max(foldId,id);for(const id of p.trash.keys())deleteId=Math.max(deleteId,id);
  renderText(p);if(p.summaryEl)renderSummary(p);
 }
 for(const [n,v] of saved.answers||[]){
  const input=qInputs.get(n);if(!input||typeof v!=='string')continue;
  if(input.type==='checkbox'){qState.set(n,v);continue}
  if(input.type==='radio'){const chosen=[...document.getElementsByName(input.name)].find(el=>el.value===v);if(!chosen)continue;chosen.checked=true;qInputs.set(n,chosen)}else input.value=v;
  qState.set(n,v);updateProgress(n);
 }
 for(const n of saved.revealed||[])if(numbers.includes(n))revealed.add(n);
 if(Array.isArray(saved.scroll)){$('reading-scroll').scrollTop=saved.scroll[0]||0;$('questions').scrollTop=saved.scroll[1]||0}
}
window.capture=snapshot;
window.goQuestion=n=>{const target=$('question-'+n);if(target){target.scrollIntoView({block:'center',behavior:'auto'});qInputs.get(n)?.focus({preventScroll:true})}};
loadActivity(parent.getPassage(PASSAGE,view));pairs.forEach(sync=>sync(true));updateProgress();saveReady=true;
let scrollTimer;
for(const id of ['reading-scroll','questions'])$(id).addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(requestSave,150)},{passive:true});
parent.passageReady(PASSAGE,view);
