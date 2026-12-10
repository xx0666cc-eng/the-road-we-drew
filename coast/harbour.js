import * as T from 'three';
import {V,group,mesh,mat,lit,box,ball,rod,cyl,stretch,tor,loft,tube,halo,stain,batch} from './geo.js';
import {pi,tau,sin,cos,abs,min,max,clamp,S,W,bell,hash,mix,curve,gust} from './time.js';
import {Stonework,paint,standard,plaster} from './sculpt.js';
import {maps} from './surfaces.js';
const wall=[0xd5c6a7,0xbd8962,0xc8b29b,0xd3aa8b,0xe0c7ae,0xc2b199,0xc98b68,0xe4dbca,0xc3b9a5,0xce9f78];
const tile=[0x865943,0x8b4e36,0x784835,0xab694a,0x995840,0x686560];
const sash=[0x30463f,0x3d4f4d,0x403731,0x485756,0x293432,0x4a5156];
const metal=0x343434,lintel=0xd1c4ab,stone=0x9e927b;
function house(a,g,x,y,z,w,depth,floors,seed,yaw,near){
 let rand=k=>hash(seed*372.1+k*59.123);
 let H=floors*1.72+.53,base=wall[Math.floor(rand(4)*wall.length)],tiles=tile[Math.floor(rand(8)*tile.length)],sh=sash[Math.floor(rand(19)*sash.length)];
 a.base(x,y,z,yaw);g.base(x,y,z,yaw);
 a.block(0,H*.5,-depth*.5,w,H,depth,base,true);a.block(0,.178,.012,w+.08,.36,.14,stone);
 for(let i=0;i<3;i++)a.block(0,H-.134+.059*i,.01,w+.12+.08*i,.063,.158+i*.078,lintel,true);
 const slope=.42+.51*rand(3),ridge=H+slope,edge=w*.5+.24,L=depth+.18;
 a.quad([-edge,H,.19],[edge,H,.19],[edge*.67,ridge,-depth*.522],[-edge*.67,ridge,-depth*.522],tiles,.8,.848,1,1);
 a.quad([-edge,H,-L],[-edge*.67,ridge,-depth*.522],[edge*.67,ridge,-depth*.522],[edge,H,-L],tiles);
 for(let s of [-1,1]){
   a.tri([s*edge,H,.19],[s*edge,H,-L],[s*edge*.67,ridge,-depth*.522],tiles,.96,.69,.821);
   a.pole([s*edge,H+.018,.19],[s*edge*.67,ridge+.018,-depth*.522],.041,.045,tiles,5);
   let d=w/2*s;
   a.block(d,H*.5,.011,.106,H,.103,lintel);
   if(near)a.pole([d-.12*s,.15,.085],[d-.12*s,H-.024,.081],.032,.034,0x5c5542,5);
   for(let j=0;j<floors;j++)for(let k=0;k<2;k++){
    const u=-.85-k*1.46,h=.997+1.71*j;
    a.block(d,h,u,.052,1.037,.602,lintel);
    a.block(d+s*.04,h,u,.055,.942,.49,0x3d413e);
    a.block(d+s*.073,h,u,.036,.859,.037,stone)
   }
 }
 a.block(0,ridge+.044,-depth*.524,1.352*edge,.091,.121,tiles,true);
 if(near)for(let j=0;j<19;j++){let u=(j+.5)/19;
   a.pole([(2*u-1)*edge,H+.017,.19],[(2*u-1)*edge*.67,ridge+.014,-depth*.522],.017,.012,paint(tiles,.86+.37*rand(30+j)),4)}
 for(let j=0;j<(seed%3?1:2);j++){
   let e=(rand(53+j)-.5)*w*.69; a.block(e,H+.814,-.42*depth,.302,1.2,.273,base,true);a.block(e,H+1.431,-.42*depth,.396,.102,.367,tiles,true)
 }
 const count=Math.max(2,Math.floor(w/1.36));
 for(let f=0;f<floors;f++){
  let h=f*1.72+1.0;
  if(f>0)a.block(0,h-.773,.043,w+.074,.073,.153,lintel,true);
  for(let k=0;k<count;k++){
    let u=w*((k+.5)/count-.5),id=f*19+k+130;
    let shop=!f&&k===0,veranda=f&&rand(id+341)>.638,hh=shop?1.45:veranda?1.135:.918,ww=shop?.69:.546,cy=shop?.739:h;
    if(veranda)cy-=.101;
    a.block(u,cy,.019,ww+.151,hh+.148,.072,lintel);a.block(u,cy,.054,ww+.048,hh+.023,.059,0x383736);
    let bright=rand(id)>.773;
    (bright?g:a).block(u,cy,.093,ww-.049,hh-.047,.021,bright?(rand(id+5)>.4?0xffd18b:0xffbe71):(shop?0x4e3528:0x3c5056));
    a.block(u,cy,.112,.031,hh,.036,sh);a.block(u,cy+.123,.114,ww,.033,.037,sh);
    a.block(u,cy-hh*.5-.042,.112,ww+.171,.065,.232,lintel,true);
    if(!shop&&rand(id+20)>.175){
     for(let s of [-1,1]){
      let sx=u+(ww*.5+.151)*s;
      a.block(sx,cy,.06,.211,hh+.046,.103,sh);
      if(near)for(let l=0;l<6;l++)a.block(sx,cy+(l-2.5)*.133,.123,.162,.033,.036,paint(sh,1.59))
     }
    }
    if(veranda||near&&f&&k%3===0){
      let yh=cy-hh*.5-.109;
      a.block(u,yh,.239,.973,.074,.548,stone,true);
      for(let j=0;j<7;j++)a.block(u+(j-3)*.145,yh+.235,.483,.015,.465,.015,metal);
      a.block(u,yh+.463,.488,.937,.026,.026,metal);
      for(let s of [-1,1])a.block(u+s*.445,yh+.456,.278,.024,.024,.421,metal);
      a.block(u-.235,yh+.111,.363,.26,.196,.165,0x844d39);a.block(u-.235,yh+.221,.363,.31,.083,.206,0x455536)
    }
    if(near&&!f&&rand(id+121)>.542){
     let c=seed%2?0x6a887c:0x8b5441;
     for(let j=0;j<7;j++){
      let l=u+(j-3)*.151;
      a.quad([l-.076,1.607,.021],[l+.076,1.607,.021],[l+.076,1.357,.764],[l-.076,1.357,.764],j%2?c:lintel);
      a.block(l,1.302,.763,.153,.114,.029,j%2?c:lintel)
     }
    }
  }
 }
}
function belfry(a,g,x,y,z,s){
 a.base(x,y,z,-.12);g.base(x,y,z,-.12);
 const w=s*1.73,st=0xd2bc9d;let H=s*7.92;
 a.block(0,H*.5,0,w,H,w,st,true);
 for(let j=0;j<3;j++){
   a.block(0,H-.24+j*.123,0,w+.27+j*.074,.122,w+.27+j*.074,lintel,true);
   a.block(0,H-2.37+j*.94,.886*s,.32,.596,.111,0x534336)
 }
 for(let i=0;i<4;i++){
  a.base(x,y,z,i*pi/2-.12);
  for(let f of [-1,1]){
    a.block(.668*s*f,H+.908,0,.406*s,1.68*s,1.294*s,st,true);
    a.block(.679*s*f,H+.147,0,.534*s,.186,1.469*s,lintel,true);
    a.block(.681*s*f,H+1.58,0,.568*s,.184,1.472*s,lintel,true)
  }
  for(let k=0;k<15;k++){let l=pi*k/15,r=l+pi/15;
   a.quad([.53*s*cos(l),H+1.11*s+.53*s*sin(l),.779*s],[.53*s*cos(r),H+1.11*s+.53*s*sin(r),.779*s],[.68*s*cos(r),H+1.11*s+.68*s*sin(r),.779*s],[.68*s*cos(l),H+1.11*s+.68*s*sin(l),.779*s],lintel)}
  a.block(0,H+1.819*s,0,w+.19,.264,w+.19,st,true)
 }
 a.pole([0,H+2*s,0],[0,H+4.407*s,0],1.243*s,.044,0x45544e,8);
 a.pole([0,H+4.27*s,0],[0,H+5.01*s,0],.029,.021,0x443b35);a.block(0,H+4.825*s,0,.387,.03,.045,metal);
 a.pole([0,H+1.142*s,0],[0,H+.58*s,0],.178,.336,0x735238,10);
}
export function harbour(scene){
 const blocks=[],lanterns=[],windows=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,color:0xffdeab}),washed=plaster(maps.basalt);
 for(let district=0;district<6;district++){
  let X=68+district*13.7,a=new Stonework(),g=new Stonework(),root=group(scene);
  let edge=-13.7-3.778*sin(district*.88)-district*1.769;
  for(let r=0;r<3;r++){
    let n=r===0?3:4;
    for(let k=0;k<n;k++){
     let id=district*97+r*27+k+41,random=u=>hash(id*17+u),x=X+(k+.5)*13.7/n-6.84+(random(1)-.5)*.625,z=edge-r*6.89-random(9)*3.6;
     if(x>141-2.21*r||r===0&&(x>106&&x<115||x>124&&x<130)||r===1&&x>103&&x<108)continue;
     let h0=r*(2.41+1.96*random(49))+.247+.31*sin(district*1.23);
     let width=(13.7/n)*(.81+.23*random(24)),D=3.25+random(7)*1.525;
     a.base(x,h0,z,0);a.block(0,-(h0+4.91)*.5,-3,width+.78,h0+4.91,7.41,0x8f8678,true);
     house(a,g,x,h0,z,width,D,(r?2:2)+Math.floor(2.47*random(61)),id,.411*(random(99)-.5),r===0);
    }
  }
  if(district===2)belfry(a,g,103.370,3.12,-23.73,1.085);
  if(district===4)belfry(a,g,126.64,.03,-24.46,.832);
  a.base(X,0,edge+.94,0);a.block(0,-2.29,-14,14.42,4.949,29.02,0x807c70,true);
  for(let j=0;j<23;j++){
   let u=(j-11)*.606;
   a.block(u,.193,.521,.602,.103,.484,0xb9ae95,true);
   if(j%3===0){a.block(u,.464,.408,.134,.794,.166,stone);a.block(u,.837,.438,.192,.089,.22,lintel)}
  }
  a.block(0,.691,.423,14.13,.043,.066,metal);
  a.flush(root,washed,false);if(g.p.length)g.flush(root,windows,false);
  blocks.push({root,x:X,r:60})
 }
 // A near villa with a deep colonnade and two open pergolas.
 for(let [k,X] of [88.416,100.2,122.35,139.16].entries()){
  let root=group(scene),a=new Stonework(),g=new Stonework(),z=k===1?-7.64:k===2?-9.8:-6.76;
  a.base(X,0,z,0);a.block(0,-2.51,-1.575,7.07,4.85,7.169,0x8f8473,true);
  a.block(0,-.078,-1.435,6.94,.174,7.17,0xbfb398,true);
  house(a,g,X,.005,z,4.83,3.42,2,k*793+57,[.18,-.09,.316,-.255][k],true);
  a.base(X,0,z,0);for(let j=0;j<4;j++){let p=-2.13+j*1.39;
   a.pole([p,.027,1.42],[p,1.938,1.42],.059,.05,stone,9);a.block(p,1.879,1.42,.206,.115,.174,lintel)}
  for(let j=0;j<17;j++)a.block(-2.27+j*.287,1.99,.84,.084,.103,1.759,0x5b4134,true);
  a.block(0,1.938,1.449,4.76,.063,.109,0x533a2e);
  a.flush(root,washed,true);if(g.p.length)g.flush(root,windows,false);blocks.push({root,x:X,r:29})
 }
 // Standing rigging, furled sails and double-ended hulls.
 const boats=[];
 for(let k=0;k<10;k++){
  let x=85+5.48*k+hash(k)*2,z=-6.86-4.856*hash(54+k),a=group(scene,x,-.479,z),size=.69+.574*hash(k+31);a.scale.setScalar(size);a.rotation.y=(hash(k+86)-.5)*1.584;
  const stations=Array.from({length:18},(_,j)=>{let u=j/17,f=sin(u*pi)**.674;return [(u-.5)*2.761,.052+.126*(2*u-1)**2,0,.124*f+.011,.371*f+.009]});
  loft(a,mat(k%4?0xbfb8a1:0x45535c),stations,14);let staff=0xb1a78e;
  for(let s of [-1,1]){
   tube(a,0x513b31,stations.map(([u,y,v,h,r])=>[u,y+.061,r*.88*s]),.013);
   rod(a,0x544d48,[-1.28*s,.226,0],[.031,3.215,0],.004,4);
   if(k%2===0)rod(a,0x554639,[.28,.174,s*.309],[.033,2.713,0],.0044,4)
  }
  box(a,0xddd5bf,-.124,.269,0,.917,.168,.47);box(a,0x524d42,-.135,.305,.241,.706,.056,.021);
  cyl(a,staff,.032,1.745,0,.0186,3.27,9,.01);rod(a,0xe5d4b3,[.031,.741,0],[-1.128,.721,0],.0349,7);
  for(let j=0;j<6;j++)box(a,0x9d8068,-.181*j,.721,0,.016,.071,.076);
  batch(a);boats.push({a,x,z})
 }
 const tower=group(scene,198.25,1.33,-31.56);let stonebase=mat(0xd5ccaf),oxide=mat(0x864832),rail=mat(0x383d3e,false,.356,.32);
 cyl(tower,stonebase,0,2.42,0,1.267,5.418,40,.776);
 cyl(tower,oxide,0,3.053,0,1.013,.558,40,.962);
 for(let k=0;k<4;k++){let z=1.173-.091*k;box(tower,rail,0,.811+1.033*k,z,.177,.445,.048)}
 cyl(tower,rail,0,5.146,0,.823,.31,36,1.049);cyl(tower,rail,0,5.321,0,1.157,.073,40);
 for(let k=0;k<16;k++){
  let h=k*tau/16;rod(tower,rail,[1.055*cos(h),5.353,1.055*sin(h)],[1.055*cos(h),5.878,1.055*sin(h)],.015,5);
  if(k%2===0)rod(tower,rail,[.609*cos(h),5.359,.609*sin(h)],[.609*cos(h),6.391,.609*sin(h)],.035,6)
 }
 tor(tower,rail,0,5.866,0,1.059,.024).rotation.x=pi/2;
 cyl(tower,windows,0,5.876,0,.523,.912,24);cyl(tower,oxide,0,6.594,0,.807,.657,32,.121);cyl(tower,rail,0,7.232,0,.019,.787,6);
 let beam=halo(tower,0xffbd6c,0,5.939,.649,4.65,.581);batch(tower);
 return (t,d)=>{
   for(let {root,x,r}of blocks)root.visible=abs(x-d.x)<r&&t<105;
   for(let [i,{a,x,z}] of boats.entries()){a.visible=abs(x-d.x)<23;if(!a.visible)continue;
   a.position.y=-.574+.039*sin(2*t+x)+.017*sin(t*3.41-z);a.rotation.z=.036*sin(1.775*t+i);a.rotation.x=.055*sin(2.73*t+x)}
   tower.visible=t>93;beam.material.opacity=.239+.528*max(0,cos(1.24*t))**11
 }
}

