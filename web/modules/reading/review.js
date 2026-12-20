function renderAnswerRows(a,first,last,review=false){
 $('rows').replaceChildren();
 for(let n=first;n<=last;n++){
  const v=normalize(a[n]),ok=!!v&&correctAt(a,n),tr=el('tr',v?(ok?'correct':'wrong'):'unanswered'),key=el('td'),mine=el('td','',v?a[n]:'—');
  if(review&&v){const mark=el('span','review-mark',ok?'✓':'×');mark.setAttribute('aria-hidden','true');mine.append(mark);mine.setAttribute('aria-label',a[n]+(ok?', correct':', incorrect'))}
  tr.append(el('td','',n),mine,key);
  if(ok)key.textContent=displayKey(a,n);
  else{const span=el('span'),b=el('button');b.type='button';function paint(){const on=state.revealed.includes(n);span.textContent=on?displayKey(a,n):'';b.textContent=on?'Hide':'Reveal';b.setAttribute('aria-label',(on?'Hide':'Reveal')+' answer '+n);b.setAttribute('aria-expanded',String(on))}b.onclick=()=>{state.revealed=state.revealed.includes(n)?state.revealed.filter(x=>x!==n):[...state.revealed,n];paint();schedule()};paint();key.append(span,b)}
  $('rows').append(tr)
 }
}
function showReview(){
 capture();const a=answers(),[first,last]=ranges[active-1];let answered=0,correct=0;
 for(let n=first;n<=last;n++){const v=normalize(a[n]);if(v){answered++;if(correctAt(a,n))correct++}}
 $('result').classList.add('passage-review');$('result-title').textContent='Answer review';$('score').textContent=answered+' of '+(last-first+1)+' answered · '+correct+' correct';$('breakdown').textContent='';renderAnswerRows(a,first,last,true);$('result').showModal();
}
function showResult(){const a=state.submitted.answers,correct=score(a),attempted=Object.values(a).filter(v=>normalize(v)).length;$('result').classList.remove('passage-review');$('result-title').textContent='Test result';$('score').textContent=correct+' / 40';$('breakdown').textContent=correct+' correct · '+(attempted-correct)+' incorrect · '+(40-attempted)+' unanswered • '+ranges.map(([l,h],i)=>'P'+(i+1)+' '+Array.from({length:h-l+1},(_,j)=>l+j).filter(n=>correctAt(a,n)).length+'/'+(h-l+1)).join(' · ');renderAnswerRows(a,1,40);$('result').showModal()}
$('submit').onclick=()=>{capture();const a=answers();state.submitted={answers:a,score:score(a),at:Date.now()};state.firstScore??=state.submitted.score;schedule();paintNav();showResult();flush()};$('review').onclick=showReview;$('close-result').onclick=$('return-reading').onclick=()=>$('result').close();
