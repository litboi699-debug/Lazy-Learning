import {modules} from '/modules/registry.js';
import {login} from './login.js';
import {records} from './storage.js';

const $ = id => document.getElementById(id);
const menu = $('menu'), host = $('activity');
let username = '', current;

function el(tag,cls,text) {
  const node = document.createElement(tag);
  node.className = cls;
  if(text != null) node.textContent = text;
  return node;
}
function tile(label,sub,click,available=true,symbol='') {
  const button=el('button','tile'+(available?' available':''));
  if(symbol) button.append(el('span','symbol',symbol));
  button.append(el('strong','',label),el('small','',sub));
  button.disabled=!available;
  if(available) button.onclick=click;
  return button;
}

async function openModule(item) {
  if(current) return;
  const controller = new AbortController();
  const {signal} = controller;
  current = {controller};
  $('context').textContent=item.name;
  menu.replaceChildren(el('p','','Loading…'));
  try {
    const {mount} = await import(item.entry);
    if(signal.aborted) return;
    const leave = await mount({host,menu,username,home,signal,el,tile,$,records:records(username,item.id)});
    if(!signal.aborted) current.leave=leave;
  } catch(error) {
    if(signal.aborted) return;
    console.error(error);
    await home();
    $('save-status').textContent=item.name+' could not open. Try another activity.';
  }
}

async function home(logout=false) {
  const previous=current;
  if(previous?.leave && await previous.leave() === false) return;
  if(previous !== current) return;
  previous?.controller.abort();
  current=null;
  host.replaceChildren();
  host.hidden=true;
  $('autosave').hidden=true;
  $('save-status').textContent='';
  menu.hidden=false;
  if(logout===true) username='';
  $('student').textContent=username;
  $('logout').hidden=!username;
  $('context').textContent=username?'Home':'';
  if(!username) return login(menu,name=>{username=name;home()});
  const wrap=el('div','menu-wrap'),cards=el('div','cards');
  wrap.append(el('h1','','Welcome, '+username+'.'),el('p','','What would you like to practise today?'),cards);
  for(const item of modules) {
    cards.append(tile(item.name,item.entry?'Start practising':'Coming later',()=>openModule(item),!!item.entry,item.icon));
  }
  if(document.body.hasAttribute('data-studio')) {
    const beta=el('button','studio-link','Studio · Beta Preview');
    beta.onclick=()=>openModule({id:'studio',name:'Beta Preview',entry:'/studio/start.js'});
    wrap.append(beta);
  }
  menu.replaceChildren(wrap);
}
$('home').onclick=()=>home();
$('logout').onclick=()=>home(true);
home();
