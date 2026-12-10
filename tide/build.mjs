// Assemble the independent browser print. Never request a URL outside the file.
import fs from 'node:fs';import path from 'node:path';import {build} from 'esbuild';import {spawnSync} from 'node:child_process';
const [src,dst]=process.argv.slice(2);
if(!src||!dst||fs.existsSync(dst))throw Error('Use a source movie and a new .html destination');
fs.mkdirSync('cache',{recursive:true});const clip='cache/Channel.mp4';
if(!process.argv.includes('--test')){
 const ret=spawnSync('ffmpeg',['-v','error','-nostdin','-y','-ss','72','-i',src,'-an','-frames:v','3427','-vf','scale=1920:1080:flags=lanczos','-c:v','libx264','-threads','10','-preset','fast','-crf','17.5','-maxrate','20M','-bufsize','32M','-pix_fmt','yuv420p','-g','30','-keyint_min','15','-movflags','+faststart',clip],{stdio:'inherit',windowsHide:true});
 if(ret.status)throw Error('AVC clip failed '+ret.status);
}
const bundle=await build({entryPoints:['player.js'],bundle:true,format:'iife',minify:true,write:false,legalComments:'inline',target:'es2022'});
const b64=n=>fs.readFileSync('../coast/'+n).toString('base64');
const maps=Object.fromEntries(['estuary','plume','wood','stone','profile','basalt','cirrus'].map(name=>[name,'data:image/png;base64,'+b64('assets/'+name+'.png')]));
const html=fs.readFileSync('../coast/index.html','utf8')
.replace('</style>','#passage{pointer-events:none;position:absolute;inset:0;width:100%;height:100%;object-fit:fill}#cover{z-index:2}</style>')
.replace('</canvas>','</canvas><video id="passage" playsinline muted preload="auto" aria-hidden="true" hidden></video>')
.replace('{{maps}}',()=>JSON.stringify(maps)).replace('{{cjk}}',b64('chinese-simplified.woff2')).replace('{{latin}}',b64('latin.woff2'))
.replace('{{music}}','src="data:audio/mp4;base64,'+b64('mix.m4a')+'"').split('<script>{{js}}</script>');
if(html.length!==2)throw new Error('Template invalid');
const f=fs.openSync(dst,'wx');fs.writeSync(f,html[0]);
const bytes=fs.readFileSync(process.argv.includes('--test')?src:clip);
for(let j=0;j<bytes.length;j+=786432){
 fs.writeSync(f,'<script type="application/x-cycles">'+bytes.subarray(j,j+786432).toString('base64')+'</script>');
}
fs.writeSync(f,'<script>'+bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')+'</script>'+html[1]);fs.closeSync(f);
console.log('Single file:',dst,fs.statSync(dst).size,'bytes');

