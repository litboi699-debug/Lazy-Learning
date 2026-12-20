const normalize=v=>String(v??'').trim().toLowerCase();
function correctAt(a,n){
  const value=normalize(a[n]),other=pairOf[n];
  if(!value)return false;
  if(other){
    if(other<Number(n)&&value===normalize(a[other]))return false;
    return [KEYS[n],KEYS[other]].map(normalize).includes(value);
  }
  return [KEYS[n]].flat().map(normalize).includes(value);
}
function displayKey(a,n){
  const other=pairOf[n];
  if(!other)return [KEYS[n]].flat().join(' / ');
  if(correctAt(a,n))return a[n];
  return normalize(a[other])===normalize(KEYS[n])?KEYS[other]:KEYS[n];
}
function score(a){return Object.keys(KEYS).filter(n=>correctAt(a,n)).length}
