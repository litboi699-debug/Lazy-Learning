import fs from 'node:fs';
const assets={};
for(const f of fs.readdirSync('web',{recursive:true})){
  if(process.argv.includes('--studio') && f.endsWith('.json') && f.startsWith('modules/reading/cambridge/'))continue;
  if(/\.(js|json|html|css)$/.test(f))assets['/'+f.replaceAll('\\','/')]=fs.readFileSync('web/'+f,'utf8');
}
// Scope the original cooperating scripts to one Reading instance.
const reading = ['template','catalog','session','scoring','navigation','review','mount'];
assets['/modules/reading/entry.js'] = [
  'export function mount({username,host,signal,home,el,tile,$}) {',
  ...reading.map(name => assets['/modules/reading/'+name+'.js']),
  '}'
].join('\n');
assets["/config/approved.js"] = "const approvedSettings = "+JSON.stringify(JSON.parse(assets["/config/approved.json"]))+";";
fs.mkdirSync('dist/server',{recursive:true});
fs.writeFileSync(process.argv.includes('--studio')?'dist/server/studio.js':'dist/server/index.js','const ASSETS = '+JSON.stringify(assets)+';\n'+fs.readFileSync('worker/handler.js','utf8'));
