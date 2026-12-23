import fs from 'node:fs';
const assets={};
fs.rmSync("dist/voice-assets",{recursive:true,force:true});
fs.mkdirSync("dist/voice-assets",{recursive:true});
for(const f of fs.readdirSync('web',{recursive:true})){
  if(/^voice[\\/]/.test(f)&&f.endsWith(".mp3")){
    const path="dist/voice-assets/"+f.replaceAll("\\","/");
    fs.mkdirSync(path.slice(0,path.lastIndexOf("/")),{recursive:true});
    fs.copyFileSync("web/"+f,path);
  }
  if(/\.(js|json|html|css)$/.test(f))assets['/'+f.replaceAll('\\','/')]=fs.readFileSync('web/'+f,'utf8');
}
fs.mkdirSync('dist/server',{recursive:true});
fs.writeFileSync('dist/server/index.js','const ASSETS = '+JSON.stringify(assets)+';\n'+fs.readFileSync('worker/handler.js','utf8'));
