// Usage: node render.mjs Road.html picture.mp4 [firstFrame] [exclusiveEndFrame]
// Lossless frame delivery to the encoder. A WebGL pass packs BT.709 NV12,
// 4 luma samples (or two interleaved chroma pairs) in each readback pixel.
import {browser} from './browser.mjs';
import {WebSocketServer} from 'ws';
import {spawn,execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';import path from 'node:path';import fs from 'node:fs';import crypto from 'node:crypto';
const [file='Road.html',dst='picture.mp4',start='0',end='8100']=process.argv.slice(2);
const first=+start,last=+end,ff=process.env.FFMPEG||'ffmpeg',frames=last-first;
const {p,b}=await browser();let problems=[];p.on('pageerror',e=>problems.push(e.message));
const secret=crypto.randomUUID(),wss=new WebSocketServer({host:'127.0.0.1',port:0,path:'/'+secret,perMessageDeflate:false,maxPayload:13400000});
const vp=process.env.CPU?['-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p']:['-c:v','h264_nvenc','-preset','p6','-tune','hq','-rc','vbr','-cq','15','-b:v','48M','-maxrate','100M','-bufsize','150M','-spatial-aq','1','-aq-strength','8','-rc-lookahead','20','-bf','3','-g','120','-profile:v','high','-level','5.2'];
let ffargs=['-nostdin','-v','error','-n','-f','rawvideo','-pixel_format','nv12','-video_size','3840x2160','-framerate','60','-i','pipe:0',...vp,'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-video_track_timescale','60000',dst];
if(fs.existsSync(dst)){console.error('Output exists',dst);process.exit(1)}
let proc=spawn(ff,ffargs,{stdio:['pipe','ignore','inherit'],windowsHide:true});let encoder=new Promise(res=>proc.on('close',res));proc.stdin.on('error',e=>{problems.push(e.message);b.close()});proc.on('error',e=>{console.error(e);b.close()});
let count=0,begin=Date.now();let records=[];
wss.on('connection',s=>{
 s.on('message',(buf,binary)=>{if(!binary||buf.length!==12441600)throw new Error('Unexpected packet of '+buf.length);let f=first+count++;if(f%300===0||f===last-1){let dt=(Date.now()-begin)/1000;let text=[f,last,dt.toFixed(1)+'s',(count/dt).toFixed(2)+' fps',Math.round((frames-count)*dt/count)+'s remaining'];records.push(text);console.log(text.join('  '));fs.writeFileSync(dst+'.json',JSON.stringify({ffargs,first,last,count,records,problems},null,2))}
 proc.stdin.write(buf,()=>s.send('A'))
 });
});
try{
await p.goto(pathToFileURL(path.resolve(file)).href+'?width=3840&render=1');await p.waitForFunction(()=>window.loaded);let url='ws://127.0.0.1:'+wss.address().port+'/'+secret;
await p.evaluate(async({first,last,url})=>{
 const socket=new WebSocket(url);await new Promise((r,j)=>{socket.onopen=r;socket.onerror=j});
 let renderer=app.renderer,g=renderer.getContext(),H=2160,W=3840;
 if(g.drawingBufferWidth!==W||g.drawingBufferHeight!==H)throw new Error('Raster mismatch');
 const prog=g.createProgram();
 function shader(type,src){let sh=g.createShader(type);g.shaderSource(sh,src);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(sh));g.attachShader(prog,sh)}
 shader(g.VERTEX_SHADER,`#version 300 es
 void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`);
 shader(g.FRAGMENT_SHADER,`#version 300 es
 precision highp float;precision highp int;uniform sampler2D source;out vec4 bytes;
 float Y(int x,int y){return (16.+219.*dot(texelFetch(source,ivec2(x,y),0).rgb,vec3(.2126,.7152,.0722)))/255.;}
 vec2 UV(int x,int y){
 vec3 q=texture(source,vec2(float(x+1)/3840.,float(y+1)/2160.)).rgb;
 return (vec2(128.)+224.*vec2(dot(q,vec3(-.114572,-.385428,.5)),dot(q,vec3(.5,-.454153,-.045847))))/255.;}
 void main(){int x=int(gl_FragCoord.x)*4;int y=int(gl_FragCoord.y);if(y<2160){y=2159-y;bytes=vec4(Y(x,y),Y(x+1,y),Y(x+2,y),Y(x+3,y));}
 else{y=2158-2*(y-2160);bytes=vec4(UV(x,y),UV(x+2,y));}}`);
 g.linkProgram(prog);if(!g.getProgramParameter(prog,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(prog));
 const make=(w,h)=>{let q=g.createTexture();g.bindTexture(g.TEXTURE_2D,q);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,w,h);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);return q};
 let src=make(W,H),packed=make(W/4,H*1.5),fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,packed,0);if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw new Error('No packing framebuffer');g.bindFramebuffer(g.FRAMEBUFFER,null);renderer.resetState();
 let waiting=0,wake=null;socket.onmessage=()=>{waiting--;if(wake){wake();wake=null}};
 let bytes=new Uint8Array(W*H*1.5);
 for(let f=first;f<last;f++){
  while(waiting>=4)await new Promise(r=>wake=r);
  window.frame(f/60);
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindVertexArray(null);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,src);g.copyTexSubImage2D(g.TEXTURE_2D,0,0,0,0,0,W,H);
  g.bindFramebuffer(g.FRAMEBUFFER,fb);g.disable(g.DEPTH_TEST);g.disable(g.CULL_FACE);g.disable(g.BLEND);g.disable(g.DITHER);g.colorMask(true,true,true,true);g.viewport(0,0,W/4,H*1.5);
  g.useProgram(prog);g.drawArrays(g.TRIANGLES,0,3);g.readPixels(0,0,W/4,H*1.5,g.RGBA,g.UNSIGNED_BYTE,bytes);g.bindFramebuffer(g.FRAMEBUFFER,null);g.enable(g.DITHER);renderer.resetState();g.viewport(0,0,W,H);
  if(f%60===0){let err=g.getError();if(err||g.isContextLost())throw new Error('GL error at frame '+f+' '+err)}
  socket.send(bytes);waiting++
 }
 while(waiting>0)await new Promise(r=>wake=r);socket.close();
},{first,last,url});if(count!==frames||problems.length>0)throw new Error('Frame tally / browser error '+count+' '+problems.join(' '));
}finally{proc.stdin.end();await b.close();wss.close()}
let exit=await encoder;if(exit!==0)throw new Error('Encoding failed '+exit);console.log('OK',count,Date.now()-begin);

