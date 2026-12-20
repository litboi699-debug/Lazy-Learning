import fs from 'node:fs';
const assets={};
for(const f of fs.readdirSync('web',{recursive:true})){
  if(/\.(js|json|html|css)$/.test(f))assets['/'+f.replaceAll('\\','/')]=fs.readFileSync('web/'+f,'utf8');
}
fs.mkdirSync('dist/server',{recursive:true});
fs.writeFileSync('dist/server/index.js','const ASSETS = '+JSON.stringify(assets)+';\n'+fs.readFileSync('worker/handler.js','utf8'));
