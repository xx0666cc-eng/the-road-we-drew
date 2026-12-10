import {browser} from './browser.mjs';
import fs from 'node:fs';import {pathToFileURL} from 'node:url';import path from 'node:path';
const {p,b}=await browser();const mode=process.argv[2]||'sheet',name=process.argv[3]||'Road.html',width=+(process.env.WIDTH||960),out=process.env.REVIEW||'../checks';fs.mkdirSync(out,{recursive:true});let net=[],errs=[];
await p.context().setOffline(true);p.on('request',r=>{if(/^https?:/i.test(r.url()))net.push(r.url())});p.on('pageerror',e=>errs.push(e.toString()));
try{await p.goto(pathToFileURL(path.resolve(name)).href+(['run','controls','seek'].includes(mode)?'':'?width='+width+'&render=1'),{waitUntil:'load'});await p.waitForFunction(()=>window.loaded,null,{timeout:120000});
const info=await p.evaluate(()=>{let gl=app.renderer.getContext();return [gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),gl.getParameter(gl.SAMPLES),document.fonts.check('40px Book','鹈鹕'),document.querySelector('audio').duration]});console.log('loaded',info);
if(mode==='run'){
 await p.screenshot({path:path.join(out,'cover.png')});
 await p.click('#go');let v=await p.evaluate(async()=>{let begin=performance.now(),old=-1,n=0,maxStep=0,stages=[],gaps=[],fps=[],ticks=0;let trace=window.__timelines.road;return await new Promise((resolve,reject)=>{function check(){let t=trace.time();if(t<old-.03)return reject('backwards');if(t>old){n++;if(old>0){maxStep=Math.max(maxStep,t-old);if(t-old>.1)gaps.push([+old.toFixed(3),+t.toFixed(3)])}old=t}if(t>=ticks*5){stages.push(+t.toFixed(3));fps.push(n);n=0;ticks++;console.log('play',t.toFixed(3),fps.at(-1))}if(t>=134.999&&(!document.getElementById('sound').hasAttribute('src')||document.getElementById('sound').ended))return resolve({stages,fps,maxStep,gaps,elapsed:(performance.now()-begin)/1000,ended:document.getElementById('sound').ended});if(performance.now()-begin>178000)return reject('play timeout');requestAnimationFrame(check)}check()})});
 console.log(JSON.stringify(v));fs.writeFileSync(path.join(out,'run.json'),JSON.stringify({v,info,net,errs},null,2));
}else if(mode==='controls'){
 await p.click('#go');await p.waitForTimeout(1300);await p.click('#play');let a=await p.evaluate(()=>[sound.currentTime,window.__timelines.road.time(),sound.paused]);await p.waitForTimeout(350);let b=await p.evaluate(()=>[sound.currentTime,window.__timelines.road.time(),sound.paused]);await p.click('#mute');await p.locator('#progress').evaluate(el=>{el.value=93.125;el.dispatchEvent(new Event('input'))});let v=await p.evaluate(()=>[sound.currentTime,window.__timelines.road.time(),sound.muted]);await p.click('#play');await p.waitForTimeout(650);let w=await p.evaluate(()=>[sound.currentTime,window.__timelines.road.time(),sound.paused]);await p.click('#restart');await p.waitForTimeout(600);let q=await p.evaluate(()=>[sound.currentTime,window.__timelines.road.time(),sound.paused]);let outData={info,net,errs,a,b,v,w,q};console.log(JSON.stringify(outData));fs.writeFileSync(path.join(out,'controls.json'),JSON.stringify(outData,null,2));
}else if(mode==='seek'){
 const pairs=await p.evaluate(async()=>{
    const c=document.querySelector('canvas'),gl=c.getContext('webgl2');
    const capture=t=>{frame(t);const rgba=new Uint8Array(c.width*c.height*4);
      gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
      if(gl.getError()!==gl.NO_ERROR)throw Error('GL readback failed');
      return rgba};
    const digest=async rgba=>{let h=await crypto.subtle.digest('SHA-256',rgba);return [...new Uint8Array(h)].map(n=>n.toString(16).padStart(2,'0')).join('')};
    let times=[3,9.75,16.91,20.25,28.6,45.8,58.5,62.5,75.8,83.85,85.3,93.5,96.3,100.42,102.85,104.18,107.58,110.19,122.4,126.35,131.6,134.95],rows=[];
    const initial=new Map();
    for(let t of times){const px=capture(t);initial.set(t,px);rows.push({t,sha256:await digest(px)})}
    for(let r of [...rows].reverse()){
      frame(17.22);frame(106.543);const a=initial.get(r.t),b=capture(r.t);r.matches=(await digest(b))===r.sha256;
      let changed=0,peak=0,ss=0;
      if(!r.matches)for(let i=0;i<a.length;i+=4){
        let h=0;for(let j=i;j<i+3;j++){let delta=Math.abs(a[j]-b[j]);ss+=delta*delta;h=Math.max(h,delta)}
        if(h)changed++;peak=Math.max(h,peak)
      }
      Object.assign(r,{changed,peak,rmse:Math.sqrt(ss/(c.width*c.height*3))})
    }return rows
 });
 fs.writeFileSync(path.join(out,'seek.json'),JSON.stringify({pairs,net,errs},null,2));console.log(pairs.map(x=>[x.t,x.matches,x.changed,x.peak,x.rmse]),net,errs);
 if(pairs.some(x=>!x.matches)||errs.length||net.length)process.exitCode=1;
}else if(mode==='bench'){
 for(let t of [1,21,43,59,68,83,93,104,121,130]){const v=await p.evaluate(t=>{frame(t);let s=performance.now();let gl=app.renderer.getContext();let pix=new Uint8Array(4);for(let i=0;i<30;i++)frame(t+i/60);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pix);return [t,Math.round(performance.now()-s),app.renderer.info.render.calls,app.renderer.info.render.triangles,gl.getError()]},t);console.log(v)}
}else{
let ts=process.argv.slice(4).map(Number);if(!ts.length)ts=[0,5,9.8,11.9,14.9,17.9,20,23.76,26.9,28.5,30.2,34.8,35.6,38.1,42,43.6,44.48,45.69,47.1,50.25,52.77,54.6,55.46,56.8,57.56,58.52,59.67,60.85,61.72,62.78,64.28,65.8,67.56,68.8,69.44,71.67,73.61,75.89,77.44,80,82.38,83.83,85.37,88,90.65,91.54,92.66,93.6,94.7,95.67,97.42,99.47,101.6,104.28,107.34,110,112.8,114.4,116.7,117.67,119.68,122.52,126.5,129.64,131.38,132.8,134.4];
let times=[];
for(let t of ts){let st=Date.now();let url=await p.evaluate(({t,png})=>{frame(t);return document.querySelector('canvas').toDataURL(png?'image/png':'image/jpeg',.929)},{t,png:mode==='png'});fs.writeFileSync(path.join(out,t.toFixed(3)+(mode==='png'?'.png':'.jpg')),Buffer.from(url.split(',')[1],'base64'));times.push(Date.now()-st)}
 console.log('frames',ts.length,'elapsed ms',times.reduce((a,b)=>a+b,0),'errors',errs,'network',net)}
}finally{await b.close()}
