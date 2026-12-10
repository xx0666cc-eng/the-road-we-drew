// The same 35 articulated rings support the skin and the fine throat plumage.
// One row of floats carries the current pose to the vertex shader on a seek.
import * as T from 'three';
import {mesh} from './geo.js';
import {hash,pi,tau} from './time.js';
import {air,clock} from './anatomy.js';
export function ruff(parent,id){
 let data=new Float32Array(35*4),spline=new T.DataTexture(data,35,1,T.RGBAFormat,T.FloatType);
 spline.magFilter=spline.minFilter=T.NearestFilter;spline.needsUpdate=true;
 let p=[],strand=[],idx=[],norm=[],col=[];
 for(let k=0;k<2496;k++){
   const h=x=>hash(k*843.44+x*17+id*99),root=.294+.69*h(0),u=h(1)*tau,tag=h(2);
   let len=(.039+.071*h(3))*(k<625?1.12:.79),w=(.00047+.00214*h(4))*(k<625?1.02:.34),n=p.length/3;
   let tint=.817+.136*h(5),b=.152*(h(6)-.5);
   for(let j=0;j<5;j++){
     let t=j/4,q=u+b*t+.051*t*Math.sin(u),a=Math.sin(pi*(.013+.986*t))**.8*w;
     for(let side of [-1,1]){
       p.push(Math.max(0,root-t*len),q,t);
       strand.push(side*a,tag,h(8));norm.push(Math.cos(q),.13,Math.sin(q));
       let c=tint*(.891+.117*t);col.push(c,c*.949,c*.858);
     }
     if(j>0){let i=n+j*2;idx.push(i-2,i,i-1,i-1,i,i+1)}
   }
 }
 const g=new T.BufferGeometry();for(let [key,arr] of [['position',p],['normal',norm],['filament',strand],['color',col]])g.setAttribute(key,new T.Float32BufferAttribute(arr,3));g.setIndex(idx);
 let m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.887,transparent:true,depthWrite:false,opacity:.495});m.forceSinglePass=true;
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{rings:{value:spline},gale:air,seconds:clock});
  s.vertexShader='uniform sampler2D rings;uniform float seconds,gale;attribute vec3 filament;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    float u=position.x*34.,a=position.y,t=position.z;
    int j=int(floor(u));vec4 q=mix(texelFetch(rings,ivec2(j,0),0),texelFetch(rings,ivec2(min(34,j+1),0),0),fract(u));
    float wave=sin(24.*seconds+filament.y*317.+3.*t+u*.23)+.34*sin(41.*seconds+filament.z*61.);
    float distanceToSkin=-.0022+t*(.0025+.0072*filament.y)+t*t*(.001+.0021*gale)*wave;
    float r=q.w+distanceToSkin;
    vec3 transformed=q.xyz+vec3(cos(a)*r-sin(a)*filament.x,0.,1.058*r*sin(a)+cos(a)*filament.x);
    transformed.x-=t*t*(.008+.014*gale)*filament.z;
  `);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight=mix(outgoingLight,vec3(.772,.704,.615)*diffuseColor.rgb,.58);outgoingLight+=vec3(.116,.086,.063)*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
    #include <opaque_fragment>`)
 };
 let bird=mesh(parent,g,m);bird.frustumCulled=false;bird.castShadow=false;bird.receiveShadow=false;
 return rows=>{for(let i=0;i<35;i++){let r=rows[i],j=i*4;data[j]=r[0];data[j+1]=r[1];data[j+2]=r[2];data[j+3]=r[3]}spline.needsUpdate=true}
}

