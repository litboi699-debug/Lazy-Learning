import {createPlayer} from './audio-player.js';
import {loadVoice} from './voice-loader.js';
import {lineStart} from './line-navigation.js';
import {spokenAt,startForToken} from './word-sync.js';
import {createIllumination} from './word-illumination.js';

// Existing reader adapters. Voice is available only when the current passage has a manifest.
const manifest=CONTENT.voice?.manifest;
if(manifest){
  const voiceParagraphs=paragraphs.slice(0,CONTENT.paragraphs.length);
  let clips=null,loading=false,current=null,buttons=[];
  const practice=()=>parent.getReadingMode?.()!=='exam';
  const toggle=button('Voice Mode','voice-toggle');
  toggle.setAttribute('aria-pressed','false');
  document.querySelector('.reading-pane .pane-head').append(toggle);
  const illuminate=createIllumination();
  const player=createPlayer({
    onTime:time=>illuminate(current,current&&time!=null?spokenAt(clips[current.index].words,time):null),
    onState:playing=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(playing&&current?.index===i))),
    onError:()=>toast('Narration could not play. Please try again.')
  });
  for(const p of voiceParagraphs){
    const control=button('Play paragraph '+(p.index+1),'icon-button voice-paragraph');
    control.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5zm4 4a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/></svg>';
    control.hidden=true;control.setAttribute('aria-pressed','false');
    p.trashButton.before(control);buttons.push(control);
    control.onclick=()=>{
      if(!voiceModeActive||!practice())return;
      if(current===p&&player.isActive())player.stop();
      else play(p,0);
    };
  }
  function play(p,token){
    if(!voiceModeActive||!practice())return;
    const clip=clips[p.index],start=startForToken(clip.words,token);
    if(start==null)return;
    player.stop();current=p;player.play(clip.url,start);
  }
  window.voiceLineClick=(p,node,y)=>play(p,lineStart(p.nodes,node,y));
  function setMode(enabled){
    if(!enabled){player.stop();current=null;}
    clearSelection();hideUndo();closeTrash();
    voiceModeActive=enabled;
    workspace.classList.toggle('voice-mode',enabled);
    toggle.setAttribute('aria-pressed',String(enabled));
    buttons.forEach(b=>b.hidden=!enabled);
    voiceParagraphs.forEach(p=>renderText(p));
  }
  // Future shared Practice/Exam mode may call this without changing the player.
  window.setVoicePracticeAllowed=allowed=>{
    if(!allowed)setMode(false);
    toggle.hidden=!allowed;
  };
  toggle.hidden=!practice();
  toggle.onclick=async()=>{
    if(voiceModeActive){setMode(false);return;}
    if(!practice()||loading)return;
    loading=true;toggle.disabled=true;
    try{
      clips??=await loadVoice(manifest,voiceParagraphs);
      if(practice()&&!toggle.hidden)setMode(true);
    }catch{toast('Voice data is unavailable or does not match this passage.');}
    finally{toggle.disabled=false;loading=false;}
  };
  window.addEventListener('pagehide',()=>player.stop());
}
