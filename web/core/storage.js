// New activities get their own keys. Existing Cambridge records keep their original keys.
export function records(username, moduleId) {
  async function request(id, state) {
    const key = {username, activity:moduleId+'/'+id};
    const read = state === undefined;
    const response = await fetch('/api/progress'+(read?'?'+new URLSearchParams(key):''),read?{}:{
      method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({...key,state})
    });
    if(!response.ok) throw new Error('Progress unavailable');
    return (await response.json()).state;
  }
  return {load:id=>request(id), save:(id,state)=>request(id,state)};
}
