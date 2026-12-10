// Exact rest meshes exported from Passage.blend, bound to the same sampled joint hierarchy.
import * as T from 'three';import {maps} from './surfaces.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
let shapes,bytes;const phase={value:0},wind={value:0},cache=new Map();
export function tickWind(t,k){phase.value=t;wind.value=k}
function unpack(){
 if(shapes)return;
 shapes=window.roadGeometry;bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(window.roadPayload):Uint8Array.from(atob(window.roadPayload),c=>c.charCodeAt(0));
 delete window.roadGeometry;delete window.roadPayload
}
function material(m,leg){
 if(leg&&m!=='Cervical down'&&!m.includes('Horn'))return leg;
 if(cache.has(m))return cache.get(m);
 let q={side:T.DoubleSide,color:0xfff5e4,roughness:.777};
 if(m.includes('Geology'))Object.assign(q,{map:maps.basalt,bumpMap:maps.basalt,bumpScale:.083,color:0xb7aaa1,vertexColors:true,roughness:.787});
 else if(m.includes('Salt in'))Object.assign(q,{color:[0x998985,0x9e8b7e,0x877874,0x726969,0x716663][+m.at(-1)],emissive:0x453d38,emissiveIntensity:.91});
 else if(m.includes('thrift'))Object.assign(q,{color:0xe7dfaf,vertexColors:true});
 else if(m.includes('Horn'))q.color=0x574438;
 else if(m.includes('Hidden'))q.color=0x373539;
 else if(m.includes('Scapulars'))Object.assign(q,{color:0xfff9f2,map:maps.wing,bumpMap:maps.wing,bumpScale:.022,roughness:.728});
 else if(m.includes('Painted'))Object.assign(q,{map:maps.wing,bumpMap:maps.wing,bumpScale:.009,color:0xfff3e6,roughness:.684});
 else if(m.includes('Breast')||m.includes('Cervical'))Object.assign(q,{map:maps.plume,bumpMap:maps.plume,bumpScale:.013,color:0xfff6e9});
 let mat=new T.MeshStandardMaterial(q);
 if(m.includes('Painted')||m.includes('Scapulars')||m.includes('Breast')||m.includes('Cervical')){
  mat.onBeforeCompile=s=>{
   if(m.includes('Painted'))s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb*=mix(vec3(.98),texture2D(map,vMapUv).rgb,.379);');
   if(m.includes('Scapulars'))s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec3 tissue=texture2D(map,vMapUv).rgb; diffuseColor.rgb*=max(vec3(.019),1.135*tissue-.056);');
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','float nap=1.-abs(dot(normal,normalize(vViewPosition)));outgoingLight+=vec3(.242,.135,.058)*pow(nap,3.);\n#include <opaque_fragment>')
  };mat.customProgramCacheKey=()=>m;
 }else if(m.includes('Sunlit')){
  mat.onBeforeCompile=s=>{s.uniforms.air=wind;s.uniforms.phase=phase;s.vertexShader='uniform float air,phase;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;float v=position.y*43.+position.x*21.;transformed.y+=(.0018+.0054*air)*sin(phase*16.61+v);transformed.z+=.003*cos(v*.5+phase*11.15);')};
 }
 cache.set(m,mat);return mat
}
export function mount(o,key,leg){
 unpack();let groups=new Map();
 for(let rec of shapes){
  if(rec.p!==key)continue;
  const f=a=>new Float32Array(bytes.buffer,a[0],a[1]),g=new T.BufferGeometry(),v=f(rec.v),m=material(rec.m,leg);
  g.setAttribute('position',new T.BufferAttribute(v,3));g.setIndex(new T.BufferAttribute(new Uint32Array(bytes.buffer,rec.i[0],rec.i[1]),1));g.computeVertexNormals();
  if(rec.uv)g.setAttribute('uv',new T.BufferAttribute(f(rec.uv),2));
  if(rec.col)g.setAttribute('color',new T.BufferAttribute(f(rec.col),3));
  if(rec.m.startsWith('Geology')){
   let a=[],c=[],n=g.attributes.normal.array;
   for(let j=0;j<v.length;j+=3){
    let x=v[j],y=v[j+1],z=v[j+2];a.push(.276*(x+.74*z)+.019*Math.sin(y*1.44),.416*y+.058*z+.039*Math.sin(x*.89));
    let value=.811+.12*n[j+1]+.162*Math.sin(x*1.129+z*3.4)+.098*Math.sin(y*18+x*1.69)+.047*Math.sin(z*12.7+x*17.7);
    if(y< -2.76)value*=.649;c.push(value,value*.957,value*.914)
   }
   g.setAttribute('uv',new T.Float32BufferAttribute(a,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  }else if(rec.m==='Cervical down'){
   let uv=[];for(let j=0;j<v.length;j+=3)uv.push(v[j]*1.161+v[j+2]*.485+.18,v[j+1]*1.009+.116);
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  if(!g.getAttribute('uv'))g.setAttribute('uv',new T.BufferAttribute(new Float32Array(v.length/3*2),2));
  let k=rec.m;if(!groups.has(k))groups.set(k,{geos:[],m});groups.get(k).geos.push(g)
 }
 for(let [name,{geos,m}] of groups){
  let obj=new T.Mesh(geos.length===1?geos[0]:mergeGeometries(geos,false),m);obj.name=key+' | '+name;
  obj.castShadow=key!=='Coast'&&!name.includes('Sunlit');obj.receiveShadow=true;o.add(obj)
 }
}
