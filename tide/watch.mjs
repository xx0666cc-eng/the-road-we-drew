// Offline tests using actual transport controls, decoded timestamps and both cuts.
import fs from 'node:fs';import {pathToFileURL} from 'node:url';import path from 'node:path';import assert from 'node:assert/strict';
import {browser} from '../coast/browser.mjs';
const [src,mode='controls',out='qa']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const {p,b}=await browser();p.setDefaultTimeout(90000);let errs=[],net=[],rows=[];
try{
 await p.context().setOffline(true);p.on('request',r=>{if(/^https?:/i.test(r.url()))net.push(r.url())});
 p.on('pageerror',e=>errs.push(String(e)));
 await p.goto(pathToFileURL(path.resolve(src)).href,{waitUntil:'load',timeout:180000});await p.waitForFunction(()=>window.loaded,null,{timeout:180000});
 let info=await p.evaluate(()=>({native:window.hasCycles,width:passage.videoWidth,height:passage.videoHeight,duration:passage.duration,sound:sound.duration,clock:window.__timelines.road.duration(),canvas:film.width,cover:getComputedStyle(cover).display}));
 console.log('CUE',info);assert(info.native&&Math.abs(info.duration-3427/60)<.03&&Math.abs(info.sound-135)<.01);
 async function record(key){
  const row=await p.evaluate(key=>({key,at:window.__timelines.road.time(),audio:sound.currentTime,paused:sound.paused,mute:sound.muted,video:passage.currentTime,freeze:passage.paused,seeking:passage.seeking,show:!passage.hidden,ready:passage.readyState,rate:passage.playbackRate,ended:sound.ended,gl:app.renderer.getContext().getError()}),key);
  rows.push(row);return row
 }
 if(mode==='run'){
  await p.screenshot({path:path.join(out,'cover.png')});await p.click('#go');
  let tick0=Date.now(),last=-.4;
  while(Date.now()-tick0<210000){
   await p.waitForTimeout(550);let r=await record('run');assert(r.at>=last-.02);last=r.at;
   if(r.ended&&r.at===135)break;
  }
  assert(rows.at(-1).ended);assert(rows.at(-1).at===135);
  let drift=rows.filter(r=>r.show&&r.at>72.5&&r.at<128.95).map(r=>Math.abs(r.video+72-r.audio)).sort((a,b)=>a-b);
  info.percentile95=drift[Math.floor(.95*drift.length)];info.maxDrift=drift.at(-1);info.elapsed=(Date.now()-tick0)/1000;
  console.log('Playback',info);
  assert(drift.length>64&&info.percentile95<.19)
 }else{
  await p.click('#go');await p.waitForTimeout(940);await p.click('#play');
  let a=await record('pause');await p.waitForTimeout(365);let q=await record('hold');assert(a.paused&&Math.abs(a.audio-q.audio)<.025);
  await p.click('#mute');
  async function seekTo(t){
   await p.locator('#progress').evaluate((e,t)=>{e.value=t;e.dispatchEvent(new Event('input'))},t);
   await p.waitForFunction(t=>Math.abs(sound.currentTime-t)<.028&&(t<72||t>=7747/60||(!passage.seeking&&passage.readyState>=2&&Math.abs(passage.currentTime+72-t)<.032)),t);
   let r=await record('seek');assert(r.paused&&r.mute&&r.show===(t>=72&&t<7747/60)&&Math.abs(r.at-t)<.005);
  }
  for(let t of [18,55.2,71.82,72,74.2,85.2,93.5,100.45,102.367,104.55,108.13,121.616,126.9,128.65,129.14,132.5,93.125])await seekTo(t);
  await p.click('#play');await p.waitForTimeout(1120);let w=await record('both moving');assert(!w.paused&&!w.freeze&&w.audio>93.3&&Math.abs(w.audio-72-w.video)<.206);
  await p.click('#play');await p.waitForTimeout(340);let h=await record('hold-both');assert(h.freeze&&h.paused);
  await seekTo(71.65);await p.click('#play');await p.waitForTimeout(1540);let i=await record('enter');assert(i.show&&!i.freeze&&i.audio>72&&Math.abs(i.audio-72-i.video)<.254);await p.click('#play');
  await seekTo(128.63);await p.click('#play');await p.waitForTimeout(1620);let j=await record('exit');assert(!j.show&&j.freeze&&j.audio>129.11);
  await p.click('#restart');await p.waitForTimeout(680);let k=await record('restart');assert(!k.show&&!k.paused&&k.audio<2&&k.at<2);
 }
 assert(!errs.length&&!net.length&&rows.every(r=>!r.gl));console.log(mode,'OK',rows.length,'checks');
 fs.writeFileSync(path.join(out,mode+'.json'),JSON.stringify({info,net,errs,rows},null,2));
}finally{await b.close()}

