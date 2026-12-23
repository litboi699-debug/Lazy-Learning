// The player owns audio and playback time, never reading DOM or styling.
export function createPlayer({onTime,onState,onError}){
  const audio=document.createElement('audio');
  audio.hidden=true;
  audio.preload='none';
  document.body.append(audio);
  let active=false,frame=0,serial=0,source='';
  function stop(){
    serial++;active=false;cancelAnimationFrame(frame);audio.pause();
    onTime(null);onState(false);
  }
  function tick(){
    if(!active)return;
    onTime(!audio.paused&&!audio.seeking&&audio.readyState>=2?audio.currentTime*1000:null);
    frame=requestAnimationFrame(tick);
  }
  function play(url,startMs){
    stop();const request=serial;
    if(source!==url){source=url;audio.src=url;}
    active=true;
    try{
      // Setting currentTime before metadata sets the initial playback position.
      audio.currentTime=startMs/1000;
      onState(true);tick();
      audio.play().catch(error=>{
        if(request===serial){stop();onError(error);}
      });
    }catch(error){stop();onError(error);}
  }
  audio.addEventListener('ended',stop);
  audio.addEventListener('error',()=>{if(active){stop();onError(audio.error);}});
  return {play,stop,isActive:()=>active};
}
