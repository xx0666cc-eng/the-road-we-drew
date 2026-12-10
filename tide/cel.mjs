// Three early-generation animated paper cels on one transparent film strip.
import fs from 'node:fs';import {build} from 'esbuild';import {browser} from '../coast/browser.mjs';
const {p,b}=await browser();const size=768;
try{
 fs.mkdirSync('ink',{recursive:true});
 const {outputFiles}=await build({stdin:{contents:"import {bird2} from '../coast/paper.js';window.ink=bird2",resolveDir:process.cwd()},bundle:true,write:false});
 await p.context().setOffline(true);await p.addScriptTag({content:outputFiles[0].text});
 await p.evaluate(s=>{const c=document.createElement('canvas');c.width=s*3;c.height=s;let a=c.getContext('2d');
 window.cel=n=>{a.resetTransform();a.clearRect(0,0,c.width,c.height);
 let k=s/3.45;for(let i=0;i<3;i++){a.save();a.beginPath();a.rect(i*s,0,s,s);a.clip();a.setTransform(k,0,0,-k,s*(i+.5)-.19*k,s*.5+1.536*k);window.ink(a,i,n/60,true);a.restore()}
 return c.toDataURL().split(',')[1]};},size);
 for(let n=6607;n<=7673;n++){
   const dst='ink/Paper_'+String(n).padStart(5,'0')+'.png';if(!fs.existsSync(dst))fs.writeFileSync(dst,Buffer.from(await p.evaluate(n=>window.cel(n),n),'base64'));if(n%180===0)console.log('cel',n)
 }
}finally{await b.close()}
