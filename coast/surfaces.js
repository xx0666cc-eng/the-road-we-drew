import * as T from 'three';
import {V,group,mesh,mat,lit,box,ball,rod,cyl,stretch,tor,loft,tube,halo,glass,stain,batch} from './geo.js';
import {pi,tau,sin,cos,abs,min,max,clamp,S,W,bell,hash,mix,curve,rig,X,ride,gust,board,boardDrop} from './time.js';
export const maps={};
export async function prepare(){
 await Promise.all(Object.entries(window.atlas).map(async([name,url])=>{
  let src=new Image();src.src=url;await src.decode();let map=new T.Texture(src);
  map.colorSpace=['estuary','plume'].includes(name)?T.NoColorSpace:T.SRGBColorSpace;
  if(['wood','stone','plume','estuary','basalt','cirrus'].includes(name))map.wrapS=map.wrapT=T.MirroredRepeatWrapping;
  map.anisotropy=name==='estuary'?2:8;map.needsUpdate=true;maps[name]=map
 }));delete window.atlas
}
export function rockSurface(){
 let m=new T.MeshStandardMaterial({map:maps.stone,roughness:.81,color:0xf8e4cc,bumpMap:maps.stone,bumpScale:.062});return m
}
let planks={};
export function decking(i){
 const id=i%10;if(!planks[id]){let map=maps.wood.clone();map.repeat.set(.091,.968);map.offset.set(id*.1+.0045,.017);map.needsUpdate=true;
 let m=new T.MeshStandardMaterial({map,roughness:.61,bumpMap:map,bumpScale:.033,color:[0xffebe0,0xfcf3ed,0xfaf5e5,0xebd3c6,0xffe5c3][id%5]});planks[id]=m}return planks[id]
}
export function quayside(o,x,z,w,d,h=.001,j=0){
 const g=new T.PlaneGeometry(w,d,1,1);let uv=g.attributes.uv;
 for(let k=0;k<uv.count;k++)uv.setXY(k,((uv.getX(k)-.5)*w+x)*.326+1.47,((uv.getY(k)-.5)*d-z)*.324+.27);
 let m=rockSurface();m.color.set(j?0xd4bb99:0xf8e9db);
 let p=mesh(o,g,m,x,h,z);p.rotation.x=-pi/2;p.castShadow=false;return p
}
