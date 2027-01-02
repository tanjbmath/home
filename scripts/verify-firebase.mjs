import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
const base='https://tanjbhome.web.app/';
const files=['index.html','manifest.webmanifest','sw.js','install.js','arcade.css','spotlight.js','art/project-arcade-og-10-2027.jpg','icons/project-arcade-192.png','icons/project-arcade-512.png','icons/project-arcade-maskable-512.png','preview/index.html','art/step-demo-teacher.webp','art/step-demo-review.webp','art/step-demo-student.webp','art/vote-demo-teacher.webp','art/vote-demo-student.webp','art/vote-demo-present.webp','art/arcade-step-demo-2027.webp','art/arcade-vote-demo-2027.webp'];
const hash=b=>createHash('sha256').update(b).digest('hex');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<8;i++){
 const mismatches=[];
 await Promise.all(files.map(async p=>{
   const expected=hash(await fs.readFile(new URL('../firebase-dist/'+p,import.meta.url)));
   try{
     const res=await fetch(base+(p==='index.html'?'':p==='preview/index.html'?'preview/':p)+'?verify='+encodeURIComponent((process.env.GITHUB_SHA||'local')+'-'+i),{signal:AbortSignal.timeout(15000)});
     if(!res.ok||hash(Buffer.from(await res.arrayBuffer()))!==expected)mismatches.push(p+' '+res.status);
   }catch(e){mismatches.push(p+' '+e.message);}
 }));
 if(!mismatches.length){console.log('Verified '+files.length+' exact live Firebase files.');process.exit(0);}
 console.log('Waiting for hosting propagation: '+mismatches.join(', '));
 if(i<7)await wait(7000);
}
throw new Error('Live files did not match the generated output.');
