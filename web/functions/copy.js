'use strict';
document.addEventListener('copy',e=>{
  if(!toolEnabled(settings,'copy')||!selection||e.target.closest?.('input,textarea,[contenteditable="true"]'))return;
  const text=selectionRange()?.toString();if(text&&e.clipboardData){e.clipboardData.setData('text/plain',text);e.preventDefault()}
});
async function copySelected(){
  const text=selectionRange()?.toString();if(!text)return;
  try{await navigator.clipboard.writeText(text);toast('Copied')}catch{syncNativeSelection();if(document.execCommand('copy'))toast('Copied');else toast('Press Ctrl+C or Cmd+C to copy.')}
}
registerAction('copy', copySelected);
