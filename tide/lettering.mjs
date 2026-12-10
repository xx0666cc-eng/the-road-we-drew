// Reuse the same original lettering, at native raster size, with a transparent surround.
import fs from 'node:fs';import {browser} from '../coast/browser.mjs';import {build} from 'esbuild';
const {p,b}=await browser();
try{
 await p.context().setOffline(true);
 const {outputFiles}=await build({stdin:{contents:"import {lettering} from '../coast/title.js';window.logo=lettering(3840).map.image.toDataURL()",resolveDir:process.cwd()},bundle:true,write:false});
 await p.addScriptTag({content:outputFiles[0].text});let data=await p.evaluate(()=>window.logo);
 fs.mkdirSync('cache',{recursive:true});fs.writeFileSync('cache/Title.png',Buffer.from(data.split(',')[1],'base64'));
}finally{await b.close()}
