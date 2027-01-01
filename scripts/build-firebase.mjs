import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const out=path.join(root,'firebase-dist');
const github='https://tanjbmath.github.io/home/';
const origin='https://tanjbhome.web.app/';
await fs.rm(out,{recursive:true,force:true});
await fs.mkdir(out,{recursive:true});
for(const name of ['arcade.css','spotlight.js','install.js','sw.js','art','icons']){
 await fs.cp(path.join(root,name),path.join(out,name),{recursive:true});
}
const html=(await fs.readFile(path.join(root,'index.html'),'utf8')).replaceAll(github,origin);
await fs.writeFile(path.join(out,'index.html'),html);
const manifest=JSON.parse(await fs.readFile(path.join(root,'manifest.webmanifest'),'utf8'));
Object.assign(manifest,{id:'/',start_url:'/',scope:'/'});
await fs.writeFile(path.join(out,'manifest.webmanifest'),JSON.stringify(manifest,null,2)+'\n');
await fs.mkdir(path.join(out,'preview'),{recursive:true});
await fs.writeFile(path.join(out,'preview','index.html'),(await fs.readFile(path.join(root,'preview','index.html'),'utf8')).replaceAll(github,origin).replaceAll('/home/','/'));
console.log('Firebase Hosting output:',out);
