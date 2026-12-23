// A visual line is resolved only at click time; it can reflow at any viewport width.
export function lineStart(nodes,clicked,y){
  const selected=Array.from(clicked.getClientRects()).find(r=>y>=r.top&&y<=r.bottom)
    ||clicked.getBoundingClientRect();
  const center=(selected.top+selected.bottom)/2;
  for(let i=0;i<nodes.length;i++){
    if(nodes[i]&&Array.from(nodes[i].getClientRects()).some(r=>center>=r.top&&center<=r.bottom)){
      return i;
    }
  }
  return Number(clicked.dataset.start);
}
