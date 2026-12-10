// Direct H.264 path. Rejects gaps, reordered timestamps and frame loss.
import {browser} from '../../coast/browser.mjs';import {WebSocketServer} from 'ws';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';import path from 'node:path';import fs from 'node:fs';import crypto from 'node:crypto';
const [file='Road.html',dst='picture.h264',start='0',end='8100']=process.argv.slice(2);
const first=+start,last=+end,frames=last-first;
const {p,b}=await browser();let problems=[];p.on('pageerror',e=>problems.push(e.message));
const secret=crypto.randomUUID(),wss=new WebSocketServer({host:'127.0.0.1',port:0,path:'/'+secret,perMessageDeflate:false});
let out=fs.openSync(dst,'wx'),count=0,begin=Date.now(),records=[];
wss.on('connection',s=>s.on('message',buf=>{if(count+first===4620)fs.writeFileSync(dst+'.split',String(fs.fstatSync(out).size));fs.writeSync(out,buf);let f=count+++first;if(f%60===0||f===last-1){let dt=(Date.now()-begin)/1000;let text=[f,last,dt.toFixed(1)+'s',(count/dt).toFixed(2)+' fps',Math.round((frames-count)*dt/count)+'s remaining'];records.push(text);console.log(text.join('  '));fs.writeFileSync(dst+'.json',JSON.stringify({first,last,count,records,problems},null,2))}if(count===frames)s.send('done')}));
try{await p.goto(pathToFileURL(path.resolve(file)).href+'?width=1920&render=1');await p.waitForFunction(()=>window.loaded,null,{timeout:120000});let url='ws://127.0.0.1:'+wss.address().port+'/'+secret;
await p.evaluate(async({first,last,url})=>{
 const socket=new WebSocket(url);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j});const done=new Promise(r=>socket.onmessage=r);
 let c=document.getElementById('film');let g=c.getContext('webgl2');if(c.width!==1920||c.height!==1080)throw Error('Raster mismatch');
 let next=first,error;let encoder=new VideoEncoder({output(chunk,metadata){if(chunk.timestamp!==Math.round((next-first)*1e6/60))error='Bad output timestamp '+next+' '+chunk.timestamp;let a=new Uint8Array(chunk.byteLength);chunk.copyTo(a);socket.send(a);next++},error:e=>error=e.message});
 let conf={codec:'avc1.64002a',width:1920,height:1080,framerate:60,bitrate:27800000,bitrateMode:'variable',hardwareAcceleration:'no-preference',latencyMode:'quality',avc:{format:'annexb'}};console.log(JSON.stringify(await VideoEncoder.isConfigSupported(conf)));encoder.configure(conf);
 for(let f=first;f<last;f++){while((encoder.encodeQueueSize>5||socket.bufferedAmount>16777216)&&!error)await new Promise(r=>setTimeout(r,2));if(error)throw Error(error);window.frame(f/60);
 let frame=new VideoFrame(c,{timestamp:Math.round((f-first)*1e6/60),duration:Math.round((f-first+1)*1e6/60)-Math.round((f-first)*1e6/60)});encoder.encode(frame,{keyFrame:f===first||f===4620||f%120===0});frame.close();
 if(f%60===0&&(g.getError()||g.isContextLost()))throw Error('GL '+f)}
 await encoder.flush();encoder.close();if(next!==last||error)throw Error(error||'dropped frame');await done;socket.close()
},{first,last,url});if(count!==frames||problems.length>0)throw new Error('Frame tally / browser error '+count+' '+problems.join(' '));
}finally{fs.closeSync(out);await b.close();wss.close()}
console.log('OK',count,Date.now()-begin);
