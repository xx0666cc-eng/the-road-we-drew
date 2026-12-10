import * as T from 'three';
import {V,mesh} from './geo.js';
import {pi,tau,sin,cos,abs,min,max,hash,mix} from './time.js';
const swatches=new Map();
export function paint(c,f=1){
 if(c?.isColor)return c.clone().multiplyScalar(f);
 if(!swatches.has(c))swatches.set(c,new T.Color(c));return swatches.get(c).clone().multiplyScalar(f)
}
// World-space triangle batches. Repeated motifs keep per-vertex tint and occlusion.
export class Stonework{
 constructor(){this.p=[];this.c=[];this.u=[];this.idx=[];this.w=[];this.angle=0;this.x=0;this.y=0;this.z=0}
 base(x,y,z,a=0){Object.assign(this,{x,y,z,angle:a})}
 vert(a,c,m=1,w=0){
   let [x,y,z]=a,h=this.angle;if(h){let xx=x*cos(h)+z*sin(h);z=z*cos(h)-x*sin(h);x=xx}
   this.p.push(this.x+x,this.y+y,this.z+z);this.c.push(c.r*m,c.g*m,c.b*m);this.w.push(w)
 }
 quad(a,b,c,d,f,v=1,m=1,l=1,k=1,weight=0){
   let n=this.p.length/3,col=f?.isColor?f:paint(f);
   this.vert(a,col,v);this.vert(b,col,m);this.vert(c,col,l,weight);this.vert(d,col,k,weight);
   this.idx.push(n,n+1,n+2,n,n+2,n+3)
 }
 tri(a,b,c,f,v=1,m=1,l=1){
  const n=this.p.length/3,col=f?.isColor?f:paint(f);this.vert(a,col,v);this.vert(b,col,m);this.vert(c,col,l);this.idx.push(n,n+1,n+2)
 }
 block(x,y,z,w,h,d,color,full=false){
   const c=color?.isColor?color:paint(color),l=x-w*.5,r=x+w*.5,b=y-h*.5,t=y+h*.5,p=z+d*.5,q=z-d*.5;
   this.quad([l,b,p],[r,b,p],[r,t,p],[l,t,p],c,.799,.799,1,1);
   this.quad([r,b,p],[r,b,q],[r,t,q],[r,t,p],c,.76,.734,.968,.956);
   this.quad([l,b,q],[l,b,p],[l,t,p],[l,t,q],c,.65,.684,.889,.861);
   this.quad([l,t,p],[r,t,p],[r,t,q],[l,t,q],c,1,1,1.02,1.02);
   if(full){
    this.quad([l,b,q],[r,b,q],[r,b,p],[l,b,p],c,.52,.52,.51,.51);
    this.quad([r,b,q],[l,b,q],[l,t,q],[r,t,q],c)
   }
 }
 pole(a,b,r1,r2,color,n=5){
  let start=V(...a),end=V(...b),d=end.clone().sub(start).normalize(),u=V(0,0,1);
  if(abs(d.z)>.92)u.set(1,0,0);u.cross(d).normalize();let v=d.clone().cross(u),last;
  for(let k=0;k<=n;k++){let f=k*tau/n,offset=u.clone().multiplyScalar(cos(f)).addScaledVector(v,sin(f));
    let p=start.clone().addScaledVector(offset,r1).toArray(),q=end.clone().addScaledVector(offset,r2).toArray();
    if(last)this.quad(last[0],p,q,last[1],color,.73,.75,1,1);last=[p,q]}
 }
 flush(o,material,shadow=true){
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('weight',new T.Float32BufferAttribute(this.w,1));
   g.setIndex(this.idx);g.computeVertexNormals();g.computeBoundingSphere();let a=mesh(o,g,material);a.castShadow=shadow;return a
 }
}
export const standard=()=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.84});
export function plaster(map){
 let m=standard();m.onBeforeCompile=s=>{s.uniforms.grit={value:map};
   s.vertexShader='varying vec3 site;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsite=position;');
   s.fragmentShader='varying vec3 site;uniform sampler2D grit;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 uvSite=vec2(site.x+.845*site.z,site.y+.18*site.z);
   float f=texture2D(grit,uvSite*.114).r;
   float t=texture2D(grit,uvSite*.554).r;
   diffuseColor.rgb*=(.887+.46*f+.292*t);
   `)};return m
}

