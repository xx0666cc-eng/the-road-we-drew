import fs from 'node:fs';import {build} from 'esbuild';import path from 'node:path';
const replace=(txt,list)=>{for(let [a,b]of list){if(typeof a==='string'&&!txt.includes(a))throw Error('Missing '+a);txt=txt.replace(a,b)}return txt};
const read=f=>fs.readFileSync('../coast/'+f,'utf8');
for(let f of fs.readdirSync('../coast').filter(f=>f.endsWith('.js'))){
 let s=read(f);
 if(f==='actors.js')s="import {mount,tickWind} from './stage.js';\n"+replace(s,[
  ['if(!low)mantle(torso,i);',"if(!low){mount(torso,'G'+i+' thorax');mount(bike,'G'+i+' cycle')}"],
  ['if(!low)flight(feathers,i,s);',"if(!low)mount(feathers,'G'+i+' covert '+s);"],
  ['vanes(feathers,fingers,s);',''],
  ['clock.value=t;air.value=gust(t);','clock.value=t;air.value=gust(t);tickWind(t,air.value);']
 ]);
 if(f==='anatomy.js')s="import {mount} from './stage.js';\n"+replace(s,[
  ['function skinMat(i,lower){',`function skinMat(i,lower){
 if(i===4){
  if(lower)return new T.MeshStandardMaterial({color:0xf1a34b,roughness:.614,side:T.DoubleSide});
  let paint=new T.MeshStandardMaterial({map:maps.profile,roughness:.547,side:T.DoubleSide});
  paint.onBeforeCompile=f=>{f.fragmentShader=f.fragmentShader.replace('#include <map_fragment>','vec3 clay=mix(vec3(.97,.891,.79),texture2D(map,vMapUv).rgb,.32);vec3 top=mix(vec3(.913,.393,.068),vec3(1.,.537,.103),smoothstep(.36,.752,vMapUv.x));diffuseColor.rgb*=mix(clay,top,smoothstep(.299,.38,vMapUv.x));')};return paint;
 }`],
  ['f=foot(o,s,i),pedal=group(o)','f=group(o),pedal=group(o)'],
  [/ limb\(thigh,\[\[[\s\S]*?batch\(ankle,true\);batch\(pedal,true\);/,` const joint=group(o),patella=group(o);joint.scale.set(.035,.042,.037);patella.scale.set(.048,.051,.051);
 for(let [kind,node]of Object.entries({f,thigh,shank,ankle,joint,patella}))mount(node,'G'+i+' '+kind+' '+s,footMat);
 batch(pedal,true);`],
  ['color:0xb8815d','color:0xa66b51']
 ]);
 if(f==='headlands.js')s="import {mount} from './stage.js';\n"+replace(s,[
  [/export const stacks=\[.*?\];/,'export const stacks=[[198.37,-31.79,8.31],[194.3,-29.45,6.92],[204.37,-31.84,6.29],[186.65,-31.45,5.17],[155.1,-33,8.71],[148.76,-33.26,10.15],[162.15,-12,2.06],[171.18,-19.14,1.86],[175.77,-15.31,3.01],[178.08,-14.29,1.49],[206.32,-14.05,2.28],[213.39,-12.38,1.88],[219.54,-19.23,2.14],[226.36,-49.31,13.9]];'],
  [/ for\(let i=0;i<stacks\.length;i\+\+\)\{[\s\S]*?(?= for\(let sign of)/," let escarpment=group(scene);mount(escarpment,'Coast');\n"],
  [/ \/\/ Four broken silhouettes[\s\S]*?return \(t,d\)=>\{for\(let obj of zones\)/," return (t,d)=>{escarpment.visible=t>84.33;for(let obj of zones)"]
 ]);
 if(f==='botany.js')s=replace(s,[['n<38;n++','n<61;n++'],['.037+.041*hash(n*113+tag*5)','.018+.028*hash(n*113+tag*5)'],['v*.268,u+1.561','v*.19,u+1.561']]);
 if(f==='ocean.js')s=replace(s,[
  ['height=-.58-2.989*u','height=-.58-2.606*u'],
  ['.238-.095*S(84,121,t),.112-.049*S(92,126,t)','.298-.065*S(84,121,t),.116-.026*S(92,126,t)'],
  ['.831,.197*k','1.073,.149*k'],['1.214,.106*k','1.521,.091*k'],
  ['wave(p,grad,vec2(.437,-1.),2.632,.034*k,3.33);','wave(p,grad,vec2(.437,-1.),2.632,.034*k,3.33);wave(p,grad,vec2(-.516,.46),4.14,.022*k,3.3);wave(p,grad,vec2(.627,.4),5.22,.014*k,4.1);'],
  ['vec3(.812,.821,.786)','vec3(.764,.793,.769)'],['.382+.477*m+.242*l','.306+.462*m+.211*l'],['.056+.076*h+.635','.054+.043*h+.579'],
  ['.631,.55,.448','.773,.587,.445']
 ]);
 if(f==='lens.js')s=s.replace('samples:4','samples:2');
 if(f==='player.js')s=s.replace('if(!query.has(\'render\'))','if(!query.has(\'render\'))');
 fs.writeFileSync('fast/'+f,s)
}
const b64=f=>fs.readFileSync(f).toString('base64');
const bundle=await build({entryPoints:['fast/player.js'],bundle:true,format:'iife',minify:true,write:false,legalComments:'inline',target:'es2022'});
const maps=Object.fromEntries(['estuary','plume','wood','stone','profile','basalt','cirrus','wing'].map(n=>[n,'data:image/png;base64,'+b64(n==='wing'?'materials/wing.png':'../coast/assets/'+n+'.png')]));
const html=read('index.html').replace('{{maps}}',()=>JSON.stringify(maps)+';window.roadGeometry='+fs.readFileSync('fast/geometry.json','utf8')+';window.roadPayload="'+b64('fast/geometry.bin')+'"').replace('{{cjk}}',b64('../coast/chinese-simplified.woff2')).replace('{{latin}}',b64('../coast/latin.woff2')).replace('{{music}}','src="data:audio/mp4;base64,'+b64('../coast/mix.m4a')+'"').replace('{{js}}',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'));
fs.writeFileSync('fast/Road.html',html);
let encoder=replace(read('direct.mjs'),[["from './browser.mjs'","from '../../coast/browser.mjs'"],[/3840/g,'1920'],[/2160/g,'1080'],['avc1.640034','avc1.64002a'],['63500000','27800000'],['let a=new Uint8Array(chunk.byteLength);','let a=new Uint8Array(chunk.byteLength);'],['fs.writeSync(out,buf);let f=count+++first;',"if(count+first===4620)fs.writeFileSync(dst+'.split',String(fs.fstatSync(out).size));fs.writeSync(out,buf);let f=count+++first;"],['f===first||f%120===0','f===first||f===4620||f%120===0'],['f%300===0','f%60===0'],["await p.waitForFunction(()=>window.loaded);","await p.waitForFunction(()=>window.loaded,null,{timeout:120000});"]]);
fs.writeFileSync('fast/draw.mjs',encoder);
fs.writeFileSync('fast/uhd.mjs',encoder.replaceAll('1920','3840').replaceAll('1080','2160').replaceAll('avc1.64002a','avc1.640034').replaceAll('27800000','64000000'));
console.log('Independent player',html.length)

