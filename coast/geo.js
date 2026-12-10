import * as T from 'three';
import {pi,tau,sin,cos,mix,clamp} from './time.js';
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),color=c=>new T.Color(c);
const cache=new Map,shapes=new Map;export function mat(c,flat=false,metal=0,rough=.72){
 if(c?.isMaterial)return c;const id=[c,flat,metal,rough].join('_');if(!cache.has(id))cache.set(id,new T.MeshStandardMaterial({color:c,flatShading:flat,roughness:rough,metalness:metal}));return cache.get(id)
}
export function lit(c){let k='lit'+c;if(!cache.has(k))cache.set(k,new T.MeshBasicMaterial({color:c}));return cache.get(k)}
function geo(k,f){if(!shapes.has(k))shapes.set(k,f());return shapes.get(k)}
export function group(o,x=0,y=0,z=0){let a=new T.Group();if(o)o.add(a);a.position.set(x,y,z);return a}
export function mesh(o,g,m,x=0,y=0,z=0){let a=new T.Mesh(g,mat(m));o.add(a);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;return a}
export function box(o,c,x,y,z,w,h,d){let a=mesh(o,geo('b',()=>new T.BoxGeometry()),c,x,y,z);a.scale.set(w,h,d);return a}
export function ball(o,c,x,y,z,w,h=w,d=w,n=20){let a=mesh(o,geo('s'+n,()=>n<=6?new T.DodecahedronGeometry(1,0):new T.SphereGeometry(1,n,Math.floor(n*.68))),n<=6?mat(c,true):c,x,y,z);a.scale.set(w,h,d);return a}
export function tor(o,c,x,y,z,r,l,n=48,k=9){return mesh(o,geo(['t',r,l,n,k].join(),()=>new T.TorusGeometry(r,l,k,n)),c,x,y,z)}
export function cyl(o,c,x,y,z,r,h,n=12,r2=r){let a=mesh(o,geo('c'+n+','+r2/r,()=>new T.CylinderGeometry(r2/r,1,1,n)),c,x,y,z);a.scale.set(r,h,r);return a}
const yAxis=V(0,1,0);
export function stretch(m,a,b){let p=Array.isArray(a)?V(...a):a,q=Array.isArray(b)?V(...b):b; m.position.copy(p).lerp(q,.5);let dir=q.clone().sub(p);m.scale.y=Math.max(.0001,dir.length());m.quaternion.setFromUnitVectors(yAxis,dir.normalize());return m}
export function rod(o,c,a,b,r=.025,n=9,r2=r){let mesh=cyl(o,c,0,0,0,r,1,n,r2);return stretch(mesh,a,b)}
export function glass(o,c,x,y,z,w,h,d,opacity=.35){let a=ball(o,new T.MeshStandardMaterial({color:c,transparent:true,opacity,depthWrite:false,roughness:.17}),x,y,z,w,h,d);a.castShadow=false;return a}
export function tube(o,c,points,r=.024,n=9){return mesh(o,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),points.length*3,r,n,false),c)}
export function haloTexture(){return geo('glow',()=>{let c=document.createElement('canvas');c.width=c.height=192;let d=c.getContext('2d'),g=d.createRadialGradient(96,96,0,96,96,96);for(let [x,a] of [[0,1],[.09,.78],[.2,.39],[.4,.117],[.7,.028],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')');d.fillStyle=g;d.fillRect(0,0,192,192);return new T.CanvasTexture(c)})}
export function halo(o,c,x,y,z,s,opacity=.7,blend=true){let m=new T.SpriteMaterial({map:haloTexture(),color:c,blending:blend?T.AdditiveBlending:T.NormalBlending,transparent:true,depthWrite:false,opacity});let a=new T.Sprite(m);o.add(a);a.position.set(x,y,z);a.scale.setScalar(s);return a}
export function stain(o,x,z,w,d,opacity=.62,h=.007){let m=new T.MeshBasicMaterial({map:haloTexture(),color:0x201326,transparent:true,opacity,depthWrite:false});let a=mesh(o,geo('shadow',()=>new T.PlaneGeometry()),m,x,h,z);a.castShadow=false;a.rotation.x=-pi/2;a.scale.set(w,d,1);return a}
// A closed loft along X, or a Y-oriented series of ellipses for the neck.
export function loft(o,c,pts,n=20,vertical=false){
 const g=new T.BufferGeometry(),p=new Float32Array(pts.length*n*3),ix=[];
 for(let i=0;i<pts.length-1;i++)for(let k=0;k<n;k++){let a=i*n+k,b=i*n+(k+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
 const uv=[];for(let i=0;i<pts.length;i++)for(let k=0;k<n;k++)uv.push(i/(pts.length-1)*1.119, .5+.48*cos(k*tau/n));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.setAttribute('position',new T.BufferAttribute(p,3));let a=mesh(o,g,c);a.frustumCulled=false;
 a.deform=(rings)=>{let j=0;for(let [x,y,z,r,s] of rings)for(let k=0;k<n;k++){let u=k*tau/n;p[j++]=vertical?x+r*cos(u):x;p[j++]=vertical?y:y+r*cos(u);p[j++]=vertical?z-s*sin(u):z+s*sin(u)}g.attributes.position.needsUpdate=true;g.computeVertexNormals()};a.deform(pts);return a
}
export function batch(root,shadow=false){
 root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),ls=new Map();
 root.traverse(m=>{if(!m.isMesh||m.material.transparent)return;let k=m.geometry.uuid+'/'+m.material.uuid;if(!ls.has(k))ls.set(k,[]);ls.get(k).push(m)});
 for(let items of ls.values())if(items.length>1){let a=items[0],m=new T.InstancedMesh(a.geometry,a.material,items.length);m.castShadow=shadow;m.receiveShadow=true;items.forEach((q,i)=>{m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,q.matrixWorld));q.removeFromParent()});root.add(m)}
}

