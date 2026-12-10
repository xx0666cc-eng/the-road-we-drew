import * as T from 'three';
import {V,group,mesh,mat,lit,box,ball,rod,cyl,stretch,tor,loft,tube,halo,glass,stain,batch} from './geo.js';
import {pi,tau,sin,cos,abs,min,max,clamp,S,W,bell,hash,mix,curve,rig,X,ride,keys,enter,prompt,director} from './time.js';
import {paper,paint} from './paper.js';
const ink='#283039',screen='#f7f6f1';
export function study(renderer,ratio){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,16/9,.02,90),desk=group(scene);
 scene.background=new T.Color(0x141921);scene.add(new T.HemisphereLight(0xb4ceec,0x825941,.316));
 let key=new T.PointLight(0xffab64,10,8,1.87);scene.add(key);key.position.set(-4.963,1.785,.732);
 let fill=new T.PointLight(0xa2dfff,9.37,6,1.79);fill.position.set(.3,-.51,.671);scene.add(fill);
 const black=mat(0x1a222d,false,.48,.34);
 box(desk,0x242935,0,0,-3.42,39,20,.15);box(desk,0x704831,0,-2.482,.71,29,.18,10.63);
 for(let k=0;k<33;k++)box(desk,k%2?0x302735:0x564239,-7.2+k*.121,.3,-1.63,.073,9,.163);
 box(desk,black,0,-2.327,-.223,2.44,.122,1.547);box(desk,0x485364,0,-1.81,-.27,.438,1.16,.173);
 box(desk,black,0,-.04,-.149,6.689,3.923,.257);box(desk,0x0d1319,0,0,-.024,6.527,3.754,.072);
 ball(desk,lit(0x8df2d3),3.121,-1.922,.003,.021,.006,.007);
 let kb=group(desk,.061,-2.34,1.88);kb.rotation.x=.075;
 box(kb,0x222932,0,0,0,3.986,.093,1.249);
 for(let i=0;i<5;i++)for(let j=0;j<16;j++){if(i===4&&j>=4&&j<10)continue;box(kb,j===15&&i===2?0xd79763:0x536270,(j-7.5)*.235,.083,(i-2)*.232,.21,.104,.206);if(i<4)box(kb,0xa5aaad,(j-7.5)*.235,.136,(i-2)*.232,.059,.004,.019)}
 box(kb,0x63707b,-.2,.083,.464,1.373,.109,.206);
 let mug=group(desk,3.971,-2.375,.862);cyl(mug,0xadbbae,0,.457,0,.426,.894,32,.458);cyl(mug,0x462f29,0,.905,0,.424,.012,32);tor(mug,0x93a7a1,.456,.495,0,.265,.064,24,8);
 for(let j=0;j<3;j++){let a=group(desk,-4.297,-2.269+j*.159,.5);a.rotation.y=-.17+j*.19;box(a,[0x9f5d3c,0xb09b62,0x226466][j],0,0,0,1.48,.162,1.2);box(a,0xdabf91,.039,0,.004,1.411,.12,1.209)}
 let plant=group(desk,4.467,-2.39,-.567);cyl(plant,0xd08752,0,.467,0,.438,.928,18,.604);
 for(let j=0;j<15;j++){let x=hash(j)*1.8-.9,y=1.78+hash(j+6)*1.39,z=hash(j+32)-.5;rod(plant,0x364532,[0,.87,0],[x,y,z],.021,6);ball(plant,0x396549,x,y,z,.18,.635,.099,14).rotation.z=-x*.966}
 let lamp=group(desk,-4.372,-1.844,.14);cyl(lamp,0x795c36,0,1.13,0,.035,2.26);cyl(lamp,0x44392d,0,.033,0,.438,.057,28);cyl(lamp,0xb26c32,0,2.335,0,.729,.766,32,.362);cyl(lamp,lit(0xffc177),0,1.967,0,.722,.026,32);ball(lamp,lit(0xffdd8a),0,1.976,0,.189,.188,.191);halo(scene,0xff9747,-4.37,.016,.298,2.92,.46);
 batch(desk);
 const c=document.createElement('canvas');c.width=Math.round(1920*ratio);c.height=Math.round(1080*ratio);
 let ctx=c.getContext('2d',{alpha:false}),tex=new T.CanvasTexture(c);tex.premultiplyAlpha=true;tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
 let plane=mesh(scene,new T.PlaneGeometry(6.4,3.6),new T.MeshBasicMaterial({map:tex}),0,0,.016);plane.castShadow=false;plane.material.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace("#include <colorspace_fragment>","");
 function rect(x,y,w,h,r,col,edge,line=2){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(col){ctx.fillStyle=col;ctx.fill()}if(edge){ctx.strokeStyle=edge;ctx.lineWidth=line;ctx.stroke()}}
 function txt(str,x,y,size,col=ink,align='left'){ctx.font=size+'px Book, sans-serif';ctx.textAlign=align;ctx.fillStyle=col;ctx.fillText(str,x,y)}
 function icon(x,y,col){ctx.lineCap='round';for(let k=0;k<10;k++){ctx.save();ctx.translate(x,y);ctx.rotate(k*tau/10);ctx.beginPath();ctx.moveTo(8,0);ctx.lineTo(k%2?19:23,0);ctx.lineWidth=5;ctx.strokeStyle=col;ctx.stroke();ctx.restore()}}
 const pre=document.createElement('canvas');pre.width=c.width;pre.height=c.height;let pc=pre.getContext('2d',{alpha:false});
 return t=>{
 let push=S(13.27,16.999,t),send=S(10.59,11.19,t),load=S(12.96,13.65,t);
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=screen;ctx.fillRect(0,0,c.width,c.height);ctx.setTransform(ratio,0,0,ratio,0,0);
 rect(0,0,1920,88,0,'#eeede8');for(let k=0;k<3;k++)rect(36+k*29,34,16,16,8,['#cd775e','#d5b25e','#7b9a8e'][k]);
 rect(164,28,42,31,6,null,'#747d80',3);rect(178,31,3,26,1,'#747d80');txt('新对话',252,55,26);txt('···',1833,59,47);
 let y=mix(394,141,send)-409*S(13.31,14.94,t),x=354+send*133,width=1212-send*141;
 if(send<1){ctx.save();ctx.globalAlpha=1-send;icon(961,y-83,'#bd593b');ctx.restore()}
 ctx.save();ctx.shadowColor='#34332714';ctx.shadowOffsetY=6*ratio;ctx.shadowBlur=28*ratio;rect(x,y,width,293-101*send,38,send>.5?'#e9ebe6':'#fffefb',send>.5?'#e9ebe6':'#d4d4cd',1.9);ctx.restore();
 let count=keys.filter(k=>k<=t).length,part=prompt.slice(0,count),s=43-8*send,xx=x+52,yy=y+83-8*send;
 const split=prompt.indexOf('，')+1;
 for(let str of [part.slice(0,split),part.slice(split)]){if(str||!count){txt(str,xx,yy,s);if(str===part.slice(split)&&count>split||count<=split){let dx=ctx.measureText(str).width;if(send<.1&&(t>4&&t<9.5||sin(8.4*t)>.027)){rect(xx+dx+3,yy-s*.859,3.3,s*1.093,2,'#202f38')}break}yy+=s*1.44}}
 if(send<.999){ctx.save();ctx.globalAlpha=1-send;rect(x+39,y+201,56,56,28,null,'#c9ccca');txt('+',x+67,y+244,43,'#526060','center');let hit=W(10.524,10.604,10.674,10.811,t);ctx.translate(x+width-74,y+224+hit*5);ctx.scale(1-.17*hit,1-.17*hit);rect(-38,-38,76,76,38,count?hit>.6?'#b85336':'#25373a':'#d0d4cf');ctx.strokeStyle='white';ctx.lineWidth=4.9;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(14,-13);ctx.lineTo(14,6);ctx.lineTo(-15,6);ctx.lineTo(-4,-5);ctx.moveTo(-15,6);ctx.lineTo(-4,17);ctx.stroke();ctx.restore()}
 if(t>=10.92){ctx.save();ctx.globalAlpha=S(10.92,11.16,t)*(1-load);icon(407,479,'#bd593b');txt('思考中',461,494,39,'#526264');for(let j=0;j<3;j++){let u=sin((t-11)*6.5-j*1.13);rect(593+j*18,486-3*u,9,9,5,'rgba(82,98,100,'+(.606+.325*u)+')')}ctx.restore()}
 if(load>0){let w=954+966*push,h=w*9/16,Y=mix(395,0,push),X=(1920-w)/2;ctx.save();ctx.globalAlpha=load;rect(X-2,Y-2,w+4,h+4,8,'#c7c6bd');paint(pc,pre.width,pre.height,t,director(t),true);ctx.drawImage(pre,X,Y,w,h);ctx.restore()}
 ctx.save();ctx.globalAlpha=.047*(1-push);const grad=ctx.createLinearGradient(70,0,1720,840);grad.addColorStop(0,'#c9f0ff');grad.addColorStop(.48,'#faebd6');grad.addColorStop(.485,'#465568');grad.addColorStop(1,'#dce1ea');ctx.fillStyle=grad;ctx.fillRect(0,0,1920,1080);ctx.restore();tex.needsUpdate=true;
 const turn=S(0,9.8,t),dist=curve(t,[[0,9.04],[3.91,6.772],[6.94,4.795],[10.56,4.615],[11.79,5.622],[13.34,5.7],[16.999,5.886]]),cx=-(1-turn)*3.253,cy=curve(t,[[0,.719],[4,.381],[9,0],[12,.241],[13.31,-.068],[17,0]]);cam.position.set(cx,cy,dist+.016);cam.lookAt(0,curve(t,[[0,-.282],[4,-.116],[8,-.048],[10.6,-.048],[11.6,.608],[13.1,.17],[14,-.227],[17,0]]),.016);cam.fov=34;cam.updateProjectionMatrix();renderer.render(scene,cam)
 }
}

