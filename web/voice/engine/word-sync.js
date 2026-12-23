// Timings are [startMs, endMs, stable reading token indices], relative to a clip.
export function spokenAt(words,time){
  if(time==null)return null;
  let low=0,high=words.length-1;
  while(low<=high){
    const mid=(low+high)>>1,word=words[mid];
    if(time<word[0])high=mid-1;
    else if(time>=word[1])low=mid+1;
    else return word;
  }
  return null;
}
export function startForToken(words,token){
  return words.find(word=>word[2].some(index=>index>=token))?.[0]??null;
}
