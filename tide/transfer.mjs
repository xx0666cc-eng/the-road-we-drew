// Export the animation controls and the rigid geometry from the source, with no screen captures.
import fs from 'node:fs';import path from 'node:path';import * as T from 'three';
import {maps} from '../coast/surfaces.js';
import {harbour} from '../coast/harbour.js';

import {director,curve,rig,boardDrop,S,W,hash,gust,rock,pool} from '../coast/time.js';
process.chdir(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(.:)/,'$1')));
fs.mkdirSync('cache',{recursive:true});
let stub=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});globalThis.document={createElement:()=>({getContext:()=>stub})};
for(let name of ['profile','plume','stone','wood','cirrus','basalt','estuary']){let m=new T.Texture();m.name=name;maps[name]=m}
function adapt(name,edits){
  let f=fs.readFileSync('../coast/'+name+'.js','utf8').replaceAll("from './","from '../../coast/");
  for(let [a,b] of edits){if(!f.includes(a))throw Error('source '+a);f=f.replace(a,b)}
  fs.writeFileSync('cache/'+name+'.mjs',f)
}
adapt('botany',[['n<38;n++','n<81;n++'],['.037+.041*hash(n*113+tag*5)','.017+.026*hash(n*113+tag*5)'],['v*.268,u+1.561','v*.175,u+1.561'],['v*.189,.057','v*.162,.057'],['r=Math.sqrt(hash(id+5))*.107*h','r=Math.sqrt(hash(id+5))*.121*h'],['.019*h,.011*h','.016*h,.008*h']]);
const {headlandPlants}=await import('./cache/botany.mjs');
adapt('anatomy',[
 ['return (r,by)=>{','(parent.userData.tarsus??=[]).push({s,o,f,pedal,thigh,shank,ankle,joint,patella,crank,stem});return (r,by)=>{'],
 ['let iris=mesh(pivot','let iris=mesh(pivot']
]);
adapt('cycle',[['batch(fixed,true);','batch(fixed,true);o.userData.drive={fixed,train,hubCogs,moving,blades};']]);
adapt('actors',[
 ["from '../../coast/anatomy.js'","from './anatomy.mjs'"],["from '../../coast/cycle.js'","from './cycle.mjs'"],
 ['const a={main,bike,local','const a={main,bike,neck,nape,ribbons,body,torso,collar,legs,wings,head,jaw,actualLegs,wheels,eyes,local'],
 ['neck.deform(neckpts);','a.neckRows=neckpts;neck.deform(neckpts);'],
 ['let ctx=c.getContext(\'2d\');ctx.resetTransform();','continue;let ctx=c.getContext(\'2d\');ctx.resetTransform();'],
 ['clock.value=t;','root.userData.parts={actors,papers,lamp,lightCase};clock.value=t;']
]);
adapt('mechanics', [['return t=>{','scene.userData.small={bird,wings,droplets,rpc,pebble};return t=>{']]);
const {riders}=await import('./cache/actors.mjs');
const {machines}=await import('./cache/mechanics.mjs');
const world=new T.Group(),cast=new T.Group(),fx=new T.Group();
world.add(cast,fx);let act=riders(cast,1920),mach=machines(fx,{}),cycle=t=>{let d=director(t);act(t,d);mach(t);world.updateMatrixWorld(true)};
cycle(93.53);
const {actors,papers,lamp}=cast.userData.parts,{bird,wings:birdWings,pebble}=fx.userData.small;
let records=[],anchors=new Map(),skip=new Set(),ribbons=[],necks=[],special=new Map();
const own=(o,n,mode='node')=>{if(!o||anchors.has(o))throw Error(n);let a={o,n,mode};anchors.set(o,a);records.push(a);return a};
for(let i of [3,4,5]){
 const a=actors[i],key='G'+i+' ';
 own(a.main,key+'track','root');own(a.bike,key+'cycle');own(a.body,key+'thorax');own(a.head,key+'head');own(a.jaw,key+'jaw');own(a.collar,key+'scarf');
 a.wheels.forEach((w,k)=>own(w,key+(k?'front rim':'rear rim')));
 a.ribbons.forEach((o,k)=>{skip.add(o);if(i!==5)ribbons.push({a,o,k,i})});
 skip.add(a.neck);skip.add(a.nape);necks.push({a,i});
 if(i===3){
   a.wings.forEach(({g,reach,fan},k)=>{own(g,key+'wing '+k);own(reach,key+'brace '+k);fan.forEach((f,q)=>own(f,key+'fan '+k+' '+q))});
   a.legs.forEach((leg,k)=>{for(let n of ['thigh','shin','knee','crank','foot'])own(leg[n],key+n+' '+k)});
   a.eyes.forEach((o,k)=>own(o,key+'eye '+k))
 }else{
  skip.add(a.torso);
  for(let {g,s} of a.wings){own(g,key+'covert '+s);for(let child of g.children)skip.add(child)}
  let {train,hubCogs,moving,blades}=a.bike.userData.drive;
  own(train,key+'chainring');own(hubCogs,key+'freehub');moving.forEach((o,k)=>own(o,key+'idler '+k));
  for(let l of a.bike.userData.tarsus){
    for(let n of ['pedal','thigh','shank','ankle','f','joint','patella','crank','stem']){
     let o=l[n];own(o,key+n+' '+l.s);
     if(['thigh','shank','ankle','f','joint','patella'].includes(n)){if(o.isMesh)o.userData.hideSkin=true;for(let c of o.children)skip.add(c)}
    }
  }
  a.head.traverse(o=>{if(o.isMesh&&o.material.map===maps.profile)special.set(o,o.parent===a.head?'skull'+i:'pouch'+i);else if(o.isMesh)skip.add(o)});
  // The original geometry sits on hidden shader controls for the eye and the wing surfaces.
  a.bike.traverse(o=>{if(o.isMesh&&o.geometry.attributes.filament)skip.add(o)})
 }
}
for(let [i,p]of papers.entries()){own(p.pic,'G'+i+' paper','paper');p.pic.userData.hideSkin=true}
own(lamp,'Transfer light','root');own(bird,'Bank kingfisher','root');birdWings.forEach((o,k)=>own(o,'Kingfisher '+k));own(pebble,'Keystone','node');
for(let r of records){
 let par=r.o.parent;while(par&&!anchors.has(par))par=par.parent;
 r.par=par?anchors.get(par):null;
}
const start=4320,last=7752,N=last-start+1;
let camera=new T.PerspectiveCamera(),tmp=new T.Matrix4(),local=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3(),cposes=new Float32Array(N*17),nr=17;
for(let r of records)r.poses=new Float32Array(N*10);
for(let r of necks)r.points=new Float32Array(N*nr*4);
for(let r of ribbons)r.points=new Float32Array(N*12*4);
for(let j=0;j<N;j++){
 let t=(start+j)/60;cycle(t);let d=director(t),fov=d.focal||curve(t,[[54,10],[58,26],[64.3,33.5],[72,31],[81,28],[90,26.8],[97,29.6],[102,37.6],[110,36.7],[117,33.5],[135,34.7]]);
 let dist=d.width*9/32/Math.tan(fov*Math.PI/360);
 camera.position.set(d.x+Math.sin(d.yaw)*Math.cos(d.tilt)*dist,d.y+Math.sin(d.tilt)*dist,Math.cos(d.yaw)*Math.cos(d.tilt)*dist);
 camera.lookAt(d.x,d.y,0);let w=camera.quaternion;
 cposes.set([...camera.position.toArray(),w.w,w.x,w.y,w.z,10.125/Math.tan(fov*Math.PI/360),dist+d.focusBias,d.x,d.y,d.width,gust(t),boardDrop(t),S(124,127.84,t),S(125.35,129.11,t),S(90,100,t)],j*17);
 for(let r of records){
   let o=r.o;local.copy(o.matrixWorld);if(r.par)local.premultiply(tmp.copy(r.par.o.matrixWorld).invert());
   local.decompose(v,q,sc);
   if((r.mode==='root'&&!o.visible)||(r.mode==='paper'&&!o.parent.visible)){v.set(0,-100,150);sc.setScalar(.0001)}
   if(j&&q.w*r.poses[j*10-7]+q.x*r.poses[j*10-6]+q.y*r.poses[j*10-5]+q.z*r.poses[j*10-4]<0)q.set(-q.x,-q.y,-q.z,-q.w);
   r.poses.set([v.x,v.y,v.z,q.w,q.x,q.y,q.z,sc.x,sc.y,sc.z],j*10)
 }
 for(let r of necks){
  let a=r.a.neckRows;if(!a)continue;
  for(let k=0;k<nr;k++){let row=a[Math.round(k*(a.length-1)/(nr-1))];r.points.set(row.slice(0,4),4*(nr*j+k))}
 }
 for(let r of ribbons){
  let g=r.o.geometry.attributes.position,n=g.count/12;
  for(let k=0;k<12;k++){let a=k*n,b=a+n/2;r.points.set([(g.getX(a)+g.getX(b))/2,(g.getY(a)+g.getY(b))/2,(g.getZ(a)+g.getZ(b))/2,Math.abs(g.getY(a)-g.getY(b))/2],4*(12*j+k))}
 }
}
let data=fs.openSync('cache/scene.bin','w'),offset=0;
function pack(arr){let p=offset;let b=Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength);fs.writeSync(data,b);offset+=b.length;return [p,arr.length]}
const metadata={start,last,camera:pack(cposes),pool,rock,objects:[],art:[],curves:[]};
for(let r of records)metadata.objects.push({name:r.n,parent:r.par?.n,keys:pack(r.poses)});
for(let r of necks)metadata.curves.push({name:'G'+r.i+' neck',parent:'G'+r.i+' cycle',rows:nr,path:pack(r.points)});
for(let r of ribbons)metadata.curves.push({name:'G'+r.i+' pennant '+r.k,parent:'G'+r.i+' cycle',rows:12,path:pack(r.points)});
cycle(93.53);
const instance=new T.Matrix4(),xf=new T.Matrix4(),vr=new T.Vector3();
function geo(o,basis,category,parent){
 if(!o.isMesh||o.userData.hideSkin)return;
 let g=o.geometry,m=o.material;
 if(m.isShaderMaterial||m.transparent||!g.attributes.position)return;
 let layers=o.isInstancedMesh?o.count:1,pos=g.attributes.position,n=pos.count,count=g.index?g.index.count:n,verts=new Float32Array(n*3*layers),idx=new Uint32Array(count*layers);
 for(let i=0;i<layers;i++){
   xf.copy(o.matrixWorld);if(basis)xf.premultiply(basis);
   if(o.isInstancedMesh){o.getMatrixAt(i,instance);xf.multiply(instance)}
   for(let k=0;k<n;k++){vr.fromBufferAttribute(pos,k).applyMatrix4(xf).toArray(verts,3*(i*n+k))}
   for(let k=0;k<count;k++)idx[i*count+k]=i*n+(g.index?g.index.getX(k):k)
 }
 let rec={parent,cat:category,mat:special.get(o)||'',tone:m.color?.getHex()||0,metal:m.metalness||0,rough:m.roughness||.62,light:!!m.isMeshBasicMaterial,flat:!!m.flatShading,pos:pack(verts),idx:pack(idx)};
 if(g.attributes.uv&&special.has(o))rec.uv=pack(g.attributes.uv.array);
 if(g.attributes.color){rec.col=pack(g.attributes.color.array);rec.flat=true}
 metadata.art.push(rec)
}
for(let r of records){
 let basis=r.o.matrixWorld.clone().invert(),cat=r.n.slice(0,2);
 function walk(o){if(skip.has(o)||o!==r.o&&anchors.has(o))return;if(!o.visible&&o!==r.o)return;geo(o,basis,cat,r.n);for(let c of o.children)walk(c)}
 walk(r.o)
}
let sea=new T.Group();harbour(sea);sea.updateMatrixWorld(true);
sea.children.forEach((obj,i)=>{obj.traverse(o=>geo(o,null,i<6?'Old town':i<10?'Arcade':i<20?'Harbour':'Lantern room',null))});
let shrubs=new T.Group();headlandPlants(shrubs);shrubs.updateMatrixWorld(true);
shrubs.children.forEach((obj,i)=>obj.traverse(o=>geo(o,null,i<23?'Thrift':i===23?'Hillside':i<30?'Brush':'Trees',null)));
fs.closeSync(data);fs.writeFileSync('cache/scene.json',JSON.stringify(metadata));
console.log('geometry',metadata.art.length,Math.round(offset/1048576)+' MiB',metadata.objects.length+' controls',metadata.art.filter(o=>o.mat).map(o=>o.mat));

