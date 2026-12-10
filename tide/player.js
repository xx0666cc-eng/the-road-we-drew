import {prepare} from '../coast/surfaces.js';
import {buildFilm} from '../coast/film.js';
const $=id=>document.getElementById(id);
const canvas=$('film'),bar=$('progress'),sound=$('sound'),clip=$('passage'),mute=$('mute'),play=$('play'),start=$('go'),cover=$('cover'),buttons=$('controls'),timecode=$('tc');
const query=new URLSearchParams(location.search),width=Number(query.get('width'))||Math.max(960,Math.min(2560,Math.ceil(innerWidth*devicePixelRatio/32)*32));
const clock=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
const cut=72,exit=7747/60;
let app,used=false,live=false,cursor=0,request=0,entering=true,loading=false,plate=true,uri;
const motion=()=>{play.textContent=live?'暂停':'播放';play.setAttribute('aria-label',play.textContent);mute.textContent=sound.muted?'开启声音':'静音';mute.setAttribute('aria-pressed',String(sound.muted))};
async function loadCycles(){
 const pieces=[];
 for(const el of document.querySelectorAll('script[type="application/x-cycles"]')){
  let v=el.textContent.trim();
  if(typeof Uint8Array.fromBase64==='function')pieces.push(Uint8Array.fromBase64(v));
  else{let bin=atob(v),p=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)p[i]=bin.charCodeAt(i);pieces.push(p)}
  el.remove()
 }
 uri=URL.createObjectURL(new Blob(pieces,{type:'video/mp4'}));clip.muted=true;clip.defaultMuted=true;
 await new Promise((resolve,reject)=>{clip.onloadedmetadata=resolve;clip.onerror=()=>reject(new Error('AVC '+clip.error?.message));clip.src=uri;clip.load()});
 await new Promise(resolve=>{clip.addEventListener('seeked',resolve,{once:true});clip.currentTime=30.366667});
}
function sync(t,jump){
 const show=plate&&t>=cut&&t<exit;
 if(show){
  const wanted=t-cut;
  if(entering||jump||(!clip.seeking&&Math.abs(wanted-clip.currentTime)>.105)){
    clip.currentTime=Math.min(wanted,Math.max(0,clip.duration-.001));
  }
  clip.hidden=false;entering=false;
  if(live&&clip.paused&&!loading){
    loading=true;
    clip.play().catch(err=>{if(err.name!=='AbortError')console.warn(err.message)}).finally(()=>loading=false)
  }
  if(!live&&!clip.paused)clip.pause();
  const lead=clip.currentTime-wanted;
  if(live&&!clip.seeking)clip.playbackRate=Math.abs(lead)>.031?(lead>0?.971:1.029):1;
 }else{
  if(!clip.paused)clip.pause();
  clip.hidden=true;
  if(!entering||t<cut&&t>cut-1.67&&clip.currentTime>1.5){clip.currentTime=0;clip.playbackRate=1}
  entering=true;app.render(t)
 }
}
function display(t,jump=false){
 cursor=Math.max(0,Math.min(135,t));sync(cursor,jump);
 bar.value=cursor;bar.style.setProperty('--part',cursor/1.35+'%');timecode.textContent=clock(cursor)+' / 02:15';
}
function pause(){
 cancelAnimationFrame(request);live=false;sound.pause();clip.pause();motion();
 if(used)display(sound.currentTime,true)
}
function seek(t){
 if(!used){cover.hidden=true;used=true;buttons.hidden=false}
 t=Math.min(135,Math.max(0,t));sound.currentTime=t;display(t,true)
}
function finish(){
 cancelAnimationFrame(request);live=false;clip.pause();display(135,true);motion()
}
sound.onended=finish;
function tick(){
 if(!live)return;
 if(sound.ended)return finish();
 let t=sound.currentTime;if(Math.floor(t*60)!==Math.floor(cursor*60))display(t);
 request=requestAnimationFrame(tick)
}
async function run(t){
 cancelAnimationFrame(request);live=false;clip.pause();seek(t);
 try{await sound.play()}catch(e){if(e.name==='AbortError')return;throw e}
 live=true;motion();display(sound.currentTime,true);tick()
}
const toggle=()=>live?pause():run((!used||cursor>=134.99)?0:cursor);
start.onclick=()=>run(0);play.onclick=toggle;$('restart').onclick=()=>run(0);
bar.oninput=()=>seek(Number(bar.value));mute.onclick=()=>{sound.muted=!sound.muted;motion()};
window.onkeydown=e=>{
 if(!app||start.disabled||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.code==='Space'){e.preventDefault();toggle()}
 else if(e.code==='KeyR')run(0);
 else if(e.code==='KeyM')mute.click();
 else if(used&&e.target!==bar&&['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();seek(cursor+(e.code==='ArrowRight'?5:-5))}
};
const ready=Promise.all([
 prepare(),loadCycles().catch(e=>{plate=false;console.warn('Live preview only',e.message)}),document.fonts.load('500 40px Book','使用鹈鹕自行车 SVG HTML 思考中'),
 sound.readyState>=3?Promise.resolve():new Promise((res,rej)=>{sound.oncanplay=res;sound.onerror=rej})
]).then(()=>{
 app=buildFilm(canvas,width);window.app=app;window.frame=t=>display(t,true);
 window.__timelines={road:{duration:()=>135,pause,seek:t=>seek(t),time(t){if(t!==undefined)seek(t);return cursor}}};
 window.addEventListener('hf-seek',e=>seek(e.detail.time));
 for(let t of [0,3,13.5,17,45.8,55.56,61.66,70.21,71.91,131.5,0])app.render(t);
 const gl=app.renderer.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 display(query.has('render')?0:102.366667,true);start.disabled=false;start.textContent='播放短片';motion();window.loaded=true;window.hasCycles=plate;
});
window.__hf={buildReady:{road:ready}};ready.catch(e=>{start.textContent='请使用支持 WebGL 2 与 AAC 的浏览器';console.error(e)});

