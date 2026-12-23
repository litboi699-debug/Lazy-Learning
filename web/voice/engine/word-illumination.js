// This is the only DOM renderer that owns the spoken-word class.
export function createIllumination(){
  let previous=[];
  return (paragraph,word)=>{
    const next=word?word[2].map(i=>paragraph.nodes[i]).filter(Boolean):[];
    if(next.length===previous.length&&next.every((node,i)=>node===previous[i]))return;
    previous.forEach(node=>node.classList.remove('voice-spoken'));
    next.forEach(node=>node.classList.add('voice-spoken'));
    previous=next;
  };
}
