// Parametric mantle, nape, beak and individual overlapping flight feathers.
import * as T from 'three';
import {V,group,mesh,mat,lit,box,ball,rod,cyl,stretch,tor,loft,tube,halo,glass,stain,batch} from './geo.js';
import {pi,tau,sin,cos,abs,min,max,clamp,S,W,bell,hash,mix,curve,rig,X,ride,gust} from './time.js';
import {maps} from './surfaces.js';
const cache=new Map();
export function quill(tone=0xfff4dc,detail=1){
 const id=tone+' '+detail;if(cache.has(id))return cache.get(id);
 let m=new T.MeshStandardMaterial({color:tone,roughness:.82,map:maps.plume,bumpMap:maps.plume,bumpScale:.021});
 m.onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
 vec3 fiber=texture2D(map,vMapUv).rgb;
 float shade=dot(fiber,vec3(.309,.59,.101));
 diffuseColor.rgb*=mix(vec3(1.),vec3(smoothstep(.28,.985,shade)*.61+.51),${detail.toFixed(3)});
 `).replace('#include <opaque_fragment>',`
  float fuzz=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),3.);
  outgoingLight+=vec3(1.,.747,.481)*.112*fuzz;
  #include <opaque_fragment>`)};
 m.customProgramCacheKey=()=>id;cache.set(id,m);return m
}
function softened(rows,n=44){let v=new T.CatmullRomCurve3(rows.map(a=>V(a[0],a[1],a[2]))),w=new T.CatmullRomCurve3(rows.map(a=>V(a[0],a[3],a[4])));return Array.from({length:n},(_,j)=>{let p=v.getPoint(j/(n-1)),q=w.getPoint(j/(n-1));return [p.x,p.y,p.z,max(.0005,q.y),max(.0005,q.z)]})}
const now={value:0},force={value:0};
export function windPlumes(t){now.value=t;force.value=gust(t-.12)}
function feathersMaterial(){
 const m=new T.MeshStandardMaterial({roughness:.831,vertexColors:true,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{flightTime:now,airflow:force});
   s.vertexShader='attribute vec3 molt;varying vec3 shaft; uniform float flightTime,airflow;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    shaft=molt;
    float t=flightTime,u=molt.x,u2=u*u;
    float q=sin(molt.z*673.2+t*9.8-u*3.422)+.69*sin(18.12*t+molt.z*72.38-u*5.);
    float rough=sin(t*(28.+molt.z*23.)+u*7.+molt.z*789.);
    vec3 transformed=position;float w=.48+.52*molt.z;
    transformed.y+=u2*w*((.006+.009*airflow)*q+.0026*rough+.036*airflow);
    transformed.z+=u2*w*.0062*sin(13.*t-u*5.+molt.z*948.);
   `);
   s.fragmentShader='varying vec3 shaft;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float u=shaft.x,v=abs(shaft.y),seed=shaft.z;
    float b=(u*133.-v*(7.42+4.35*sin(3.*u))+v*v*2.97+1.07*sin(u*19.+seed*13.)+17.*seed);
    float feather=fract(sin(floor(b)*3.725+seed*241.)*394.4);
    float t=1.-smoothstep(.043,.426,fwidth(b));
    float bristle=.942+.071*feather+.04*cos(b*6.283)*t;
    float edge=1.-smoothstep(.954,1.,v);
    if(v>.703 && feather>.932 && u>.239 && v>1.-(feather-.932)*3.84)discard;
    float rachis=1.-smoothstep(.014,.026+fwidth(v),v);
    diffuseColor.rgb*=(.976+.035*edge)*bristle*(.973+.127*rachis);
   `).replace('#include <opaque_fragment>',`
    vec3 vv=normalize(vViewPosition);float c=clamp(abs(dot(normal,vv)),0.,1.);
    float fuzz=pow(1.-c,2.71)+.332*smoothstep(.674,1.,abs(shaft.y));
    outgoingLight+=vec3(1.,.698,.362)*(.041+.114*fuzz)*sqrt(max(diffuseColor.rgb,vec3(.01)));
    #include <opaque_fragment>`)
 };m.customProgramCacheKey=()=>'independent-feather-v4';return m
}
let feather;
export function vanes(o,forms,side=1,fine=false){
 const pos=[],co=[],molt=[],indices=[];const K=fine?7:19,L=fine?3:9;
 for(let [k,form] of forms.entries()){
   const [x,y,z,len,width,angle,slope,tone,bend=.035]=form,n=pos.length/3,a=cos(angle),b=sin(angle),C=new T.Color(tone),seed=hash(k*27.9+642.228+x*17);
   for(let j=0;j<=K;j++){
    let u=j/K,sh=Math.pow(max(0,sin(pi*(.029+.969*u))),.609)*(.91+.074*sin(u*8.9+seed*7.)),dx=-len*u;
    for(let h=0;h<L;h++){
     let v=2*h/(L-1)-1,notch=abs(v)>.98?(hash(743.33*k+j*13+h+6)-.43)*min(width*.223,.0128):0;
     let dy=width*v*sh+bend*u*u+sin(u*pi)*width*.138*(seed-.3),dz=z+slope*u+width*(.33-.28*abs(v)+.037*cos(v*pi*3))*sh;
     pos.push(x+dx*a-dy*b+notch,y+dx*b+dy*a+notch*.18,side*(dz+.0015*v*sin(19*u+seed*3.94)));
     let occ=(.71+.285*S(.04,.81,u))*(.905+.115*seed)*(1.-.036*abs(v));co.push(C.r*occ,C.g*occ,C.b*occ);molt.push(u,v,seed);
     if(h<L-1&&j<K){const p=n+j*L+h;indices.push(p,p+1,p+L,p+1,p+1+L,p+L)}
    }
   }
 }
 const g=new T.BufferGeometry();for(let [key,data]of [['position',pos],['color',co],['molt',molt]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
 g.setIndex(indices);g.computeVertexNormals();if(!feather)feather=feathersMaterial();
 let a=mesh(o,g,feather);a.castShadow=!fine;a.frustumCulled=false;return a
}
export function flight(o,i,s){
 const envelope=ball(o,quill(0xfff9ed,1.02),-.155,-.031,.013*s,.531,.268,.148,38);
 envelope.rotation.z=-.063;
 const dark=[0x302f2c,0x393933,0x494842,0x4e4942,0x282d30,0x4b4844],buff=[0xf7f2e3,0xf4eee1,0xeae3d6,0xe6dfcf,0xfffaef,0xf8f1e4];
 const all=[];
 for(let k=0;k<13;k++){
   let f=k/12,u=hash(k+72);
   all.push([-.168+.057*f,.082-.243*f,.103+.023*sin(pi*f),.874-.199*f+.082*u,.063-.013*f,-.045+.197*f-.074*u,-.086+.072*f,i===5?dark[k%6]:k<6?0x6b655c:buff[k%6],.043+.052*u])
 }
 for(let layer=0;layer<6;layer++){
   let n=13+layer*2;
   for(let k=0;k<n;k++){
    let u=k/(n-1),r=hash(k+63*layer),g=hash(k*57+116*layer),e=sin(pi*u),z=.094+.016*layer+.064*e-.004*layer*layer;
    let len=(.469-.059*layer)*(.811+.235*r);
    let root=-.203+.092*layer-.063*u+.052*e+.039*r;
    all.push([root,.157-.41*u+.028*g+.013*layer,z+.013*r+.014*layer,len,.046-.0038*layer+.012*r,-.082+.369*u-.036*layer+.133*g,.043-.027*layer/3,buff[(k+layer)%6],.012+.039*(g-.5)])
   }
 }
 vanes(o,all,s);
 let down=[];for(let j=0;j<520;j++){
  let u=hash(j+183),v=hash(j*9+46),x=-.447+.694*v,y=.176-.343*u,z=.193+.054*sin(pi*u)-.036*abs(2*v-1);
  down.push([x,y,z, .051+.146*hash(j+9),.0016+.0049*hash(j+381),-.238+.489*u+.061*cos(j),-.002+hash(j)*.017,buff[j%6],.004])
 }vanes(o,down,s,true)
}
export function mantle(o,i){
 let form=[[-1.047,.134,0,.004,.011],[-.863,.096,0,.103,.144],[-.64,.019,0,.258,.318],[-.341,-.009,0,.381,.414],[-.105,-.011,0,.426,.403],[.157,.031,0,.411,.381],[.32,.105,0,.331,.303],[.459,.164,0,.211,.162],[.493,.184,0,.006,.006]];
 loft(o,quill(i===4?0xfff6e9:0xfbf6ea,1.38),softened(form,39),44);
 for(let s of [-1,1]){
   let tips=[],down=[];
   for(let k=0;k<19;k++){let u=k/18;tips.push([-.483+.081*hash(k),.067+.115*u,.015+u*.119,.632-.177*u,.035,-.066-.131*u,.025+.046*u,i===5&&k<7?0x303133:0xeee8d9,.048])}vanes(o,tips,s);
   for(let k=0;k<260;k++){
    let a=hash(3.42*k+43),b=hash(2.345*k+333),x=-.76+.999*a,scale=Math.sqrt(max(.02,1-((x+.136)/.688)**2)),alt=4.13+2.94*b;
    down.push([x,.001+.396*scale*sin(alt),max(.02,.379*scale*cos(alt)),.068+.137*hash(k+85),.004+.005*hash(k),-.239+.489*(1-a),.004,0xf8f1df,.009])
   }
   vanes(o,down,s,true)
 }
}
