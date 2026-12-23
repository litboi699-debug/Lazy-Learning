async function read(url){
  const response=await fetch(url);
  if(!response.ok)throw Error('Voice data unavailable');
  return response.json();
}
async function checksum(text){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes),byte=>byte.toString(16).padStart(2,'0')).join('');
}
// Reject revised content rather than lighting the wrong word after a passage edit.
export async function loadVoice(path,paragraphs){
  const url=new URL(path,location.href),manifest=await read(url);
  if(manifest.version!==1||manifest.paragraphs.length!==paragraphs.length)throw Error('Voice manifest mismatch');
  const timings=await read(new URL(manifest.timings,url));
  if(timings.length!==paragraphs.length)throw Error('Voice timing mismatch');
  return Promise.all(manifest.paragraphs.map(async (clip,i)=>{
    const p=paragraphs[i],words=timings[i];
    if(clip.tokenCount!==p.tokens.length||clip.textSha256!==await checksum(p.text))throw Error('Voice text mismatch');
    let last=0;
    for(const [start,end,indices] of words){
      if(!Number.isFinite(start)||!Number.isFinite(end)||start<last||end<=start||end>clip.durationMs||!indices.length||indices.some(k=>!Number.isInteger(k)||k<0||k>=p.tokens.length))throw Error('Invalid word timings');
      last=end;
    }
    return {url:new URL(clip.audio,url).href,words};
  }));
}
