import fs from 'node:fs';import path from 'node:path';import {build} from 'esbuild';
const dest=process.argv[2]||'Road.html',audio=fs.existsSync('mix.m4a')&&!process.argv.includes('--silent');
const b64=p=>fs.readFileSync(p).toString('base64');
const bundle=await build({entryPoints:['player.js'],bundle:true,format:'iife',minify:true,write:false,legalComments:'inline',target:'es2022'});
const maps=Object.fromEntries(['estuary','plume','wood','stone','profile','basalt','cirrus'].map(name=>[name,'data:image/png;base64,'+b64('assets/'+name+'.png')]));
const html=fs.readFileSync('index.html','utf8').replace('{{maps}}',()=>JSON.stringify(maps)).replace('{{cjk}}',b64('chinese-simplified.woff2')).replace('{{latin}}',b64('latin.woff2')).replace('{{music}}',audio?'src="data:audio/mp4;base64,'+b64('mix.m4a')+'"':'').replace('{{js}}',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,html);console.log(dest,fs.statSync(dest).size,'bytes, music',audio);
