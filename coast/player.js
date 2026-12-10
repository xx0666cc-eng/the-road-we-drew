import {prepare} from './surfaces.js';
import {buildFilm} from './film.js';
const $=id=>document.getElementById(id),canvas=$('film'),query=new URLSearchParams(location.search),width=Number(query.get('width'))||Math.max(960,Math.min(2560,Math.ceil(innerWidth*devicePixelRatio/32)*32));
const player=$('sound'),cover=$('cover'),ctl=$('controls'),play=$('play'),bar=$('progress'),time=$('tc'),mute=$('mute');let cursor=0,live=false,used=false,anim=0,anchor=0;
const silent=!player.hasAttribute('src'),when=()=>silent?(performance.now()-anchor)*.001:player.currentTime,stamp=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
const running=()=>{play.textContent=live?'暂停':'播放';play.setAttribute('aria-label',live?'暂停':'播放');mute.textContent=player.muted?'开启声音':'静音';mute.setAttribute('aria-pressed',player.muted)};
let app;
function display(t){cursor=Math.max(0,Math.min(135,t));app.render(cursor);bar.value=cursor;bar.style.setProperty('--part',cursor/1.35+'%');time.textContent=stamp(cursor)+' / 02:15'}
function finish(){live=false;cancelAnimationFrame(anim);running();display(135)}
player.onended=finish;
function tick(){
 if(!live)return;
 let t=when();
 if((silent&&t>=135)||(!silent&&player.ended)){finish();return}
 if(Math.floor(t*60)!==Math.floor(cursor*60))display(t);
 anim=requestAnimationFrame(tick)
}
function pause(){live=false;cancelAnimationFrame(anim);if(!silent)player.pause();running()}
function seek(t){if(!used){cover.hidden=true;used=true;ctl.hidden=false}if(!silent)player.currentTime=t;anchor=performance.now()-t*1e3;display(t)}
async function start(t){pause();seek(t);if(!silent)await player.play();anchor=performance.now()-cursor*1e3;live=true;running();tick()}
function toggle(){if(live)pause();else start((!used||cursor>=134.99)?0:cursor)}
play.onclick=toggle;$('go').onclick=()=>start(0);$('restart').onclick=()=>start(0);bar.oninput=()=>seek(+bar.value);mute.onclick=()=>{player.muted=!player.muted;running()};
window.onkeydown=e=>{if(!app||e.altKey||e.ctrlKey||e.metaKey)return;if(e.code==='Space'){e.preventDefault();toggle()}else if(e.code==='KeyM')mute.click();else if(e.code==='KeyR')$('restart').click();else if(used&&e.target!==bar&&['ArrowRight','ArrowLeft'].includes(e.code)){e.preventDefault();seek(Math.min(135,Math.max(0,cursor+(e.code==='ArrowRight'?5:-5))))}};
let ready=Promise.all([prepare(),document.fonts.load('500 40px Book','使用鹈鹕自行车 SVG HTML 思考中'),silent||player.readyState>=3?Promise.resolve():new Promise((res,rej)=>{player.oncanplay=res;player.onerror=rej})]).then(()=>{
 app=buildFilm(canvas,width);window.app=app;window.frame=display;
 window.addEventListener('hf-seek',e=>display(e.detail.time));
 window.__timelines={road:{duration:()=>135,pause,seek:display,time(t){if(t!==undefined)display(t);return cursor}}};
 // Compile each material family before the first audible sample. The offline
 // exporter still visits precisely one requested time per output frame.
 if(!query.has('render')){
   for(const t of [0,3,13.52,16.91,45.8,55.56,61.66,70.25,70.91,72.51,75.82,83.56,85.32,93.47,100.51,105.15,108.55,114.6,121.54,125.35,129.73,131.5,0])app.render(t);
   const gl=app.renderer.getContext();
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 }
 display(query.has('render')?0:102.43);$('go').disabled=false;$('go').textContent='播放短片';running();window.loaded=true;
});
window.__hf={buildReady:{road:ready}};ready.catch(e=>{$('go').textContent='请在支持 WebGL 2 的浏览器打开';console.error(e)});

