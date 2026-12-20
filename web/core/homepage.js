function tile(label,sub,click,available=true,symbol=''){const b=el('button','tile'+(available?' available':''));b.disabled=!available;if(symbol)b.append(el('span','symbol',symbol));b.append(el('strong','',label),el('small','',sub));if(available)b.onclick=click;return b}
function showMenu(which){capture();flush();ready=false;viewId='';$('frame').removeAttribute('src');$('reader').hidden=true;$('menu').hidden=false;page=which;$('menu').replaceChildren();$('context').textContent=which==='login'?'':which==='home'?'Home':which==='reading'?'Reading':'Reading / Cambridge '+book;
 const wrap=el('div',which==='login'?'login':'menu-wrap');$('menu').append(wrap);
 if(which==='login')return login(wrap);
 if(which!=='home'){const back=el('button','back','Back');back.onclick=()=>showMenu(which==='reading'?'home':'reading');wrap.append(back)}
 const cards=el('div','cards');
 if(which==='home'){wrap.append(el('h1','','Welcome, '+username+'.'),el('p','','What would you like to practise today?'));for(const m of modules)cards.append(tile(m.name,m.open?'Start practising':'Coming later',m.open,!!m.open,m.icon))}
 else if(which==='reading'||which==='book')readingMenu(which,wrap,cards);
 else modules.find(m=>m.name===which)?.render(wrap,cards);
 wrap.append(cards);
}
showMenu('login');
