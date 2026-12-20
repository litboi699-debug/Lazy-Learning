// Questions use ordinary native form controls; answer state is independent of reading transformations.
const qState=new Map(),qInputs=new Map(),qNav=new Map(),revealed=new Set(),numbers=Object.keys(CONTENT.answers).map(Number);
$('question-range').textContent=numbers[0]+'–'+numbers.at(-1);
function makeSection(title,instructions){const section=make('section','question-section');section.append(make('h3','q-section-heading',title),make('p','instructions',instructions.join('\n')));$('questions').append(section);return section}
function numberChip(n){return make('span','question-number',String(n))}
function bindInput(n,input){
  if(input.type!=='radio'){input.id='q-'+n;input.classList.add('answer-input');input.setAttribute('aria-label','Answer to question '+n)}
  if(!qInputs.has(n))qInputs.set(n,input);
  input.addEventListener('input',()=>{
    qInputs.set(n,input);qState.set(n,input.value);revealed.delete(n);updateProgress(n);requestSave();
  });
}
function questionText(text,allowFold=false){
  const p=textState([text],paragraphs.length);p.allowFold=allowFold;
  p.reading=make('span','reading-text completion-text');p.reading.tabIndex=0;
  p.reading.dataset.paragraph=p.index;
  paragraphs.push(p);renderText(p);return p.reading;
}
function sectionFor(i){return makeSection(CONTENT.headings[i],CONTENT.instructions[i])}
function optionList(section,bank,cls){
  const list=make('ul','headings-list '+cls);
  for(const [letter,text] of Object.entries(bank)){
    const li=make('li');li.append(make('span','heading-number',letter+'.'),questionText(text,true));list.append(li);
  }
  section.append(list);
}
function dropdown(n,bank){
  const select=make('select','answer-input');select.id='q-'+n;
  select.setAttribute('aria-label','Answer to question '+n);
  select.append(new Option('Select',''));
  for(const letter of Object.keys(bank))select.append(new Option(letter,letter));
  bindInput(n,select);return select;
}

const pairs=[];
function statementsFor(statements,CONTENT){
const guide=make('dl','choice-guide');
for(const [choice,meaning] of CONTENT.options)guide.append(make('dt',null,choice),make('dd',null,meaning));
statements.append(guide);
for(const [id,text] of Object.entries(CONTENT.statements)){
  const n=Number(id),row=make('div','statement'),prompt=make('div','statement-prompt');
  row.id='question-'+n;prompt.id='prompt-'+n;
  prompt.append(numberChip(n),questionText(text,true));
  const choices=make('div','choices');choices.setAttribute('role','radiogroup');
  choices.setAttribute('aria-labelledby',prompt.id);
  for(const [value] of CONTENT.options){
    const label=make('label'),input=make('input');
    input.type='radio';input.name='q-'+n;input.value=value;input.autocomplete='off';
    bindInput(n,input);label.append(input,value);choices.append(label);
  }
  row.append(prompt,choices);statements.append(row);
}

}
function mcFor(mcSection,CONTENT){
for(const [id,item] of Object.entries(CONTENT.mc)){
  const n=Number(id),row=make('div','statement'),prompt=make('div','statement-prompt');
  row.id='question-'+id;prompt.id='prompt-'+id;prompt.append(numberChip(n),questionText(item.prompt,true));
  const group=make('div','choices');group.setAttribute('role','radiogroup');group.setAttribute('aria-labelledby',prompt.id);
  for(const [letter,text] of Object.entries(item.options)){
    const line=make('div','option-line'),label=make('label'),input=make('input');
    input.type='radio';input.name='q-'+n;input.value=letter;input.autocomplete='off';
    const wording=questionText(text,true);wording.id='option-'+id+letter;
    const letterEl=make('span',null,letter+'.');letterEl.id='letter-'+id+letter;
    input.setAttribute('aria-labelledby',letterEl.id+' '+wording.id);
    bindInput(n,input);label.append(input,letterEl);line.append(label,wording);group.append(line);
  }
  row.append(prompt,group);mcSection.append(row);
}

}
function matchFor(matchSection,matches,bank){
for(const [id,text] of Object.entries(matches)){
  const n=Number(id),row=make('div','question-row');row.id='question-'+id;
  row.append(numberChip(n),questionText(text,true),dropdown(n,bank));matchSection.append(row);
}

}
function renderQuestions(){
 if(CONTENT.groups){for(const g of CONTENT.groups)renderGroup(g);return}
 // Preserve the original Test 3 rendering order for saved word annotations.
if(PASSAGE===1){
const statements=makeSection(CONTENT.statementHeading,CONTENT.statementInstructions);
statementsFor(statements,CONTENT);
const notes=makeSection(CONTENT.notesHeading,CONTENT.notesInstructions);
notes.append(make('h4','notes-title',CONTENT.notesTitle));
for(const [period,lines] of Object.entries(CONTENT.notes)){
  const list=make('ul','note-list');
  notes.append(make('h5','completion-note',period),list);
  for(const line of lines){
    const item=make('li','completion-line');
    for(const piece of line){
      if(typeof piece==='string'){item.append(questionText(piece));continue}
      const wrap=make('span','inline-answer'),input=make('input','answer-input');
      item.id='question-'+piece;input.id='q-'+piece;input.type='text';
      input.setAttribute('aria-label','Answer to question '+piece);input.autocomplete='off';
      input.spellcheck=false;input.maxLength=100;input.placeholder='Answer '+piece;
      bindInput(piece,input);wrap.append(numberChip(piece),input);item.append(' ',wrap,' ');
    }
    list.append(item);
  }
}

}else if(PASSAGE===2){
const headingSection=makeSection('Questions 14–20',CONTENT.headingInstructions);
headingSection.append(make('p','completion-note','List of headings'));
const list=make('ul','headings-list');
for(const [num,heading] of CONTENT.headings){
  const li=make('li'),p=textState([heading],paragraphs.length);
  p.reading=make('span','reading-text heading-text');p.reading.tabIndex=0;p.reading.dataset.paragraph=p.index;
  p.reading.setAttribute('aria-label','Heading '+num+'. Use arrows to select a word and Shift plus arrows to extend. Press Enter for actions.');
  paragraphs.push(p);li.append(make('span','heading-number',num+'.'),p.reading);list.append(li);renderText(p);
}
headingSection.append(list);
for(let n=14;n<=20;n++){
  const row=make('div','question-row');row.id='question-'+n;
  const label=make('label',null,'Section '+String.fromCharCode(65+n-14));label.htmlFor='q-'+n;
  const select=make('select');const empty=make('option',null,'Select');empty.value='';select.append(empty);
  for(const [num] of CONTENT.headings){const opt=make('option',null,num);opt.value=num;select.append(opt)}bindInput(n,select);
  row.append(numberChip(n),label,select);headingSection.append(row);
}
const summarySection=makeSection('Questions 21–26',CONTENT.summaryInstructions);summarySection.append(make('p','completion-note',CONTENT.summaryTitle));
const completion=make('div','completion-line');
for(const piece of CONTENT.summary){
  if(typeof piece==='string'){
    const p=textState([piece],paragraphs.length);p.allowFold=false;
    p.reading=make('span','reading-text completion-text');p.reading.tabIndex=0;p.reading.dataset.paragraph=p.index;
    p.reading.setAttribute('aria-label','Completion question text. Use arrows to select and Shift plus arrows to extend.');
    paragraphs.push(p);completion.append(p.reading);renderText(p);
  }else{
    const wrap=make('span','inline-answer');wrap.id='question-'+piece;const input=make('input');input.type='text';input.spellcheck=false;input.autocomplete='off';input.maxLength=100;input.placeholder='Answer '+piece;bindInput(piece,input);input.style.width='100%';wrap.append(input);completion.append(document.createTextNode(' '),wrap,document.createTextNode(' '));
  }
}summarySection.append(completion);

}else{
const matchSection=sectionFor(0);
optionList(matchSection,CONTENT.endings,'endings');
matchFor(matchSection,CONTENT.matches,CONTENT.endings);
const summarySection=sectionFor(1);
optionList(summarySection,CONTENT.words,'word-bank');
const summary=make('p','completion-line');
summarySection.append(make('h4','summary-title',CONTENT.summaryTitle),summary);
for(const piece of CONTENT.summary){
  if(typeof piece==='string')summary.append(questionText(piece));
  else{
    const wrap=make('span','inline-answer');wrap.id='question-'+piece;
    wrap.append(numberChip(piece),dropdown(piece,CONTENT.words));summary.append(wrap);
  }
}
const mcSection=sectionFor(2);
mcFor(mcSection,CONTENT);
}
}
function completion(container,pieces){
  for(const piece of pieces){
    if(typeof piece==='string'){container.append(questionText(piece));continue}
    const wrap=make('span','inline-answer'),input=make('input');
    wrap.id='question-'+piece;
    input.type='text';input.placeholder='Answer '+piece;input.autocomplete='off';
    input.spellcheck=false;input.maxLength=100;bindInput(piece,input);
    wrap.append(numberChip(piece),input);container.append(' ',wrap,' ');
  }
}
function renderGroup(g){
  const section=makeSection(g.title,g.instructions);
  if(g.label)section.append(make('h4','notes-title',g.label));
  switch(g.type){
    case 'statements':return statementsFor(section,g);
    case 'mc':return mcFor(section,g);
    case 'match':
      if(g.label)optionList(section,g.bank,'endings');
      return matchFor(section,g.matches,g.bank);
    case 'word-bank':{
      optionList(section,g.bank,'word-bank');
      section.append(make('h4','summary-title',g.summaryTitle));
      for(const line of g.lines){
        const part=make('p','completion-line');
        for(const piece of line){
          if(typeof piece==='string')part.append(questionText(piece));
          else{
            const wrap=make('span','inline-answer');wrap.id='question-'+piece;
            wrap.append(numberChip(piece),dropdown(piece,g.bank));part.append(wrap);
          }
        }
        section.append(part);
      }
      return;
    }
    case 'pair':return twoChoices(section,g);
    case 'table':{
      const table=make('table','timeline');
      for(const [period,lines] of g.rows){
        const row=table.insertRow(),heading=make('th',null,period);
        heading.scope='row';row.append(heading);
        const cell=row.insertCell();
        for(const line of lines){
          const part=make('div','completion-line');completion(part,line);cell.append(part);
        }
      }
      section.append(table);break;
    }
    default:{
      const notes=g.type==='notes',list=make(notes?'ul':'div',notes?'note-list':'summary-lines');
      for(const line of g.lines){
        const part=make(notes?'li':'p','completion-line');completion(part,line);list.append(part);
      }
      section.append(list);
    }
  }
}
function twoChoices(section,g){
  const n=g.start,row=make('div','statement'),prompt=make('div','statement-prompt');
  row.id='question-'+n;prompt.id='question-'+(n+1);
  prompt.append(numberChip(n+'-'+(n+1)),questionText(g.prompt,true));
  const list=make('div','choices paired'),inputs=[];
  function sync(restore=false){
    if(restore)for(const input of inputs)input.checked=[qState.get(n),qState.get(n+1)].includes(input.value);
    const chosen=inputs.filter(i=>i.checked);
    for(const input of inputs)input.disabled=!input.checked&&chosen.length>=2;
    for(let j=0;j<2;j++){
      qInputs.set(n+j,chosen[j]||inputs.find(i=>!i.disabled));
      if(chosen[j])qState.set(n+j,chosen[j].value);else qState.delete(n+j);
      updateProgress(n+j);
    }
    if(!restore)requestSave();
  }
  for(const [letter,text] of Object.entries(g.options)){
    const line=make('div','option-line'),label=make('label'),input=make('input');
    input.type='checkbox';input.value=letter;input.setAttribute('aria-label',letter+'. '+text);
    inputs.push(input);input.onchange=()=>sync();
    label.append(input,letter+'.');line.append(label,questionText(text,true));list.append(line);
  }
  qInputs.set(n,inputs[0]);qInputs.set(n+1,inputs[0]);pairs.push(sync);
  row.append(prompt,list);section.append(row);
}
