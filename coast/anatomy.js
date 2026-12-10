import * as T from 'three';
import {V,group,mesh,mat,ball,rod,loft,tube,stretch,cyl,box,tor,batch} from './geo.js';
import {pi,tau,sin,cos,abs,min,max,clamp,S,W,bell,hash,mix,curve,rig,X,ride,gust} from './time.js';
import {maps} from './surfaces.js';
import {quill,vanes} from './plumage.js';
const F=.00080, U=x=>(x-505)*F,Y=y=>(306-y)*F;
export const air={value:0},clock={value:0};
function skinMat(i,lower){
 const material=new T.MeshStandardMaterial({map:maps.profile,bumpMap:maps.profile,bumpScale:lower?.0048:.0028,roughness:lower?.61:.419,metalness:0,side:T.DoubleSide});
 material.onBeforeCompile=shader=>{
  const v=shader.uniforms;v.phase=clock;v.elastic=air;
  shader.vertexShader='uniform float phase,elastic;varying vec3 loc;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;loc=position;
    ${lower?`float edge=smoothstep(.042,.379,-position.y)*smoothstep(-.22,.108,position.x);
    transformed.z*=1.+edge*(.024*sin(3.47*phase)+.009*sin(12.*phase-27.*position.x));
    transformed.y-=edge*(.0057*sin(3.47*phase-.54)+.0031*sin(20.*phase-position.x*29.)*elastic);`:''}
  `);
  shader.fragmentShader='varying vec3 loc;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float gray=dot(diffuseColor.rgb,vec3(.27,.65,.08));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(gray),${i===5?'.137':'.054'});
    diffuseColor.rgb*=${i===4?'vec3(1.079,.954,.926)':'vec3(1.013,1.003,.968)'};
    float ridge=smoothstep(.04,.66,loc.x);
    diffuseColor.rgb*=1.055+.082*ridge;
    float nape=1.-smoothstep(-.312,-.116,loc.x-.031*sin(187.*loc.y+32.*loc.x));
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.66,.582,.506),vec3(.963,.907,.794),diffuseColor.r),.873*nape);
    ${lower?'diffuseColor.rgb*=vec3(.994,.92,.87);':'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.,.919,.79),.145*ridge);'}
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor+=.147*(1.-smoothstep(.017,.25,loc.x))+.053*sin(41.*loc.x+loc.y*23.);
  `).replace('#include <opaque_fragment>',`
   vec3 nr=normalize(normal),vv=normalize(vViewPosition);
   float r=pow(1.-clamp(dot(nr,vv),0.,1.),2.64);
   vec3 back=vec3(1.,.465,.227)*(${lower?'.241':'.131'}*r+.033);
   outgoingLight+=back*sqrt(max(vec3(.01),diffuseColor.rgb))*clamp(.62+nr.x*.473+nr.y*.31,.13,1.41);
   #include <opaque_fragment>`)
 };material.customProgramCacheKey=()=>'tissue'+i+lower;return material
}
// Anatomical sections: longitudinal station, roof line, floor line and half breadth.
// A polar cross section gives the beak a keeled upper ridge and a flat biting edge.
function surface(parent,rows,material,lower){
 const path=new T.CatmullRomCurve3(rows.map(([x,t,b,w])=>V(x,t,b)),false,'centripetal');
 const wide=new T.CatmullRomCurve3(rows.map(([x,t,b,w])=>V(x,w,0)),false,'centripetal');
 let pos=[],uv=[],ind=[];const count=136,m=52;
 for(let j=0;j<=count;j++){
  let q=path.getPoint(j/count),width=wide.getPoint(j/count).y,mid=(q.y+q.z)*.5,H=(q.z-q.y)*.5;
  for(let k=0;k<=m;k++){
   let a=tau*k/m,h=cos(a),u=sin(a),l=S(612,922,q.x),v=lower?h:mix(h,Math.sign(h)*Math.pow(abs(h),.787),l);
   let z=width*u*(1+(lower?.168:-.32)*v*l);
   if(lower){z*=1+.018*sin(24*a+q.x*.013+sin(q.x*.017)*.42)*l+.011*sin(46*a+.015*q.x)*S(410,1200,q.x)}
   else if(q.x>714)z*=1+.013*sin(a*12+.012*q.x);
   let y=mid-H*v;
   pos.push(U(q.x),Y(y),z*F);
   const border=lower?mix(.066,.133,S(1399,1889,q.x)):mix(.05,.183,S(1429,2001,q.x));
   let py=mid-H*v*(1-border);
   if(q.x<305&&!lower)py=max(py,96-.204*(q.x-99));
   uv.push(clamp(q.x,101,2006)/2022,1-clamp(py,17,714)/778);
   if(j<count&&k<m){let n=j*(m+1)+k;ind.push(n,n+1,n+m+1,n+1,n+m+2,n+m+1)}
  }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind);g.computeVertexNormals();
 let a=mesh(parent,g,material);a.castShadow=true;return a
}
function cornea(o,s,i){
 // Convex, layered cornea: refracted radial iris and a reflected sky / sea horizon.
 const litT={value:0},blink={value:0},look={value:new T.Vector2()};
 let m=new T.ShaderMaterial({uniforms:{cloud:{value:maps.cirrus},blink,look,phase:litT,sideSign:{value:s},amber:{value:i===4?1:0}},vertexShader:`
 varying vec3 eyeP,wn,wd;void main(){eyeP=position;vec4 w=modelMatrix*vec4(position,1.);
 wn=normalize(mat3(modelMatrix)*normalize(position));wd=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`
 varying vec3 eyeP,wn,wd; uniform float blink,phase,sideSign,amber;
 uniform vec2 look; uniform sampler2D cloud;
 float rnd(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 void main(){
 vec2 st=eyeP.xy;vec3 view=normalize(wd),n=normalize(wn);
 vec3 ref=reflect(view,n);vec3 trans=refract(view,n,.744);
 vec2 p=st*.972-look+.037*trans.xy;
 float r=length(p),ang=atan(p.y,p.x);
 float spokes=.13*sin(79.*ang+.81*sin(117.*ang)+4.*r)+.14*sin(186.*ang+sin(36.*ang)+r*11.)+.136*rnd(vec2(floor(ang*48.),floor(r*37.)));
 vec3 iris=mix(vec3(.26,.221,.154),vec3(.41,.175,.048),amber)*(.41+spokes+.3*smoothstep(.22,.59,r));
 iris=mix(iris,vec3(.021,.013,.008),smoothstep(.678,.824,r));
 iris=mix(vec3(.004,.005,.007),iris,smoothstep(.314,.355,r));
 vec3 sky=texture2D(cloud,vec2(.493+atan(ref.x,-ref.z)*.169,.18+.64*max(0.,ref.y))).rgb;
 vec3 surf=mix(vec3(.032,.044,.052),vec3(.155,.229,.264),clamp(.74+ref.y+.087*sin(97.*ref.y+15.*ref.x),0.,1.));
 vec3 shine=mix(surf,sky,smoothstep(-.03,.02,ref.y));
 vec3 col=mix(iris,shine,.123+.46*pow(1.-abs(dot(n,view)),3.));
 col+=vec3(1.,.897,.672)*pow(max(0.,dot(ref,normalize(vec3(.41,.34,-.638)))),62.);
 float lid=(.874-blink*.952)*sqrt(max(.01,1.-st.x*st.x))+.095*st.x;
 float edge=max(st.y-lid,-st.y-.822*lid);
 vec3 flesh=vec3(.457,.238,.191)*(.67+.073*sin(st.y*86.)+.139*rnd(floor(st*86.))-.282*st.y);
 col=mix(col,flesh,smoothstep(-.038,.035,edge));
 col+=vec3(.28,.156,.084)*exp(-abs(edge+.052)*94.);
 gl_FragColor=vec4(col,1.);}`});
 let pivot=group(o,U(566),Y(183),.174*s);pivot.rotation.y=.204*s;
 let iris=mesh(pivot,new T.SphereGeometry(1,48,32),m);iris.scale.set(.0258,.0251,.0124);iris.castShadow=false;
 return (t,open,back)=>{litT.value=t;blink.value=1-open;look.value.set(.086+.068*sin(2.97*t+.613*i)+.092*back,.029*sin(4.716*t)+.044*bell(t,85,.8))}
}
export function naturalHead(root,i){
 let head=group(root),jaw=group(head),eyes=[],iris=[];
 const shell=surface(head,[[76,320,337,3],[123,185,458,115],[171,109,497,161],[237,73,511,203],[311,42,482,223],[408,20,458,235],[492,30,425,237],[566,49,363,221],[630,70,302,200],[688,102,286,177],[757,149,264,161],[855,180,260,148],[1045,202,264,138],[1366,229,286,106],[1651,261,308,76],[1866,291,341,54],[1941,302,357,40],[1985,322,371,29],[2004,344,389,13],[2009,367,383,3]],skinMat(i,false),false);
 surface(jaw,[[241,451,478,13],[304,404,594,99],[387,386,647,141],[461,342,638,159],[551,305,670,169],[649,273,693,196],[749,255,713,217],[933,249,677,205],[1111,257,607,185],[1328,271,509,142],[1494,284,449,119],[1637,301,415,94],[1789,321,388,75],[1917,341,373,49],[1988,351,371,21],[1997,367,369,2]],skinMat(i,true),true);
 for(let s of [-1,1]){
  iris.push(cornea(head,s,i));let d=[];
  for(let k=0;k<84;k++){
   let u=(k+.19)/84,f=hash(k+1234*i),a=sin(pi*u*.829);
   d.push([-.046-.149*u+.029*f,.204-.216*u+.014*hash(k+130),.009+.155*a,.139+.096*hash(16+k)+.022*(i-4),.0033+.006*hash(64+k),-.066+.72*u+.233*hash(k+5),-.019+.014*f,k%4?0xf6ebd4:0xfff5df,.027-.037*u])
  }
  for(let k=0;k<76;k++){
   let f=hash(914*k+8),u=hash(17*k+13);
   d.push([-.252+.298*f,.169+.041*sin(f*2.47)-.039*(1-f)+.015*u,.042+.045*u,.061+.137*u,.0014+.003*f,-.216+.238*u+.246*(1-f),.006,0xfff8e5,.021*u])
  }
  for(let k=0;k<187;k++){
    let u=hash(19*k+118),v=hash(k+48),y=.089-.217*u,x=-.109-.147*v;
    let breadth=.179-.057*v-.044*u+.022*sin(u*pi);
    d.push([x,y,breadth,.049+.091*hash(k+553),.0009+.0024*v,.447+.648*u+.141*hash(k+3),.006-.022*v,k%4?0xf6ead6:0xe4d2b9,.003])
  }
  vanes(head,d,s,true)
 }
 return {head,jaw,eyes,iris}
}
const footMat=new T.MeshStandardMaterial({color:0xb8815d,roughness:.589,side:T.DoubleSide});
footMat.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 pL;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npL=position;');
 s.fragmentShader='varying vec3 pL;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float angular=atan(pL.z,pL.x)*2.746;
 float transverse=pL.y*28.+.23*sin(angular*1.67)+.173*sin(pL.x*216.+pL.z*183.);
 vec2 cell=vec2(angular+.47*mod(floor(transverse),2.),transverse);
 vec2 c=floor(cell);float seed=fract(sin(dot(c,vec2(91.78,15.833)))*5128.);
 vec2 f=abs(fract(cell)-.5);
 float crease=smoothstep(.359,.496,max(f.x*.764+f.y*.276,f.y));
 float pore=fract(sin(dot(floor(pL*vec3(1113.,341.,1124.)),vec3(7.13,41.731,7.4)))*7483.);
 float age=.88+.13*sin(7.13*pL.y+.433*angular);
 diffuseColor.rgb*=(.838+.31*seed-.241*crease+.119*pore)*vec3(.968,.991,1.)*age;`)
};
function foot(o,s,i){
 let p=group(o);
 const hoof=mat(i===4?0x995834:0x9a6651,false,.08,.51),nail=mat(0x614137,false,.08,.316);
 const digits=[[-.078,.067,-.033],[.129,.031,-.133],[.225,.017,-.032],[.199,.017,.082],[.101,.024,.144]];
 let base=V(-.075,.071,0);
 const pxy=(i,u)=>{let [x,y,z]=digits[i];return V(mix(base.x,x,u),mix(base.y,y,u)-.011*sin(pi*u)+.013*sin(.79*pi*u),s*z*u)};
 for(let j=1;j<5;j++){
  let a=Array.from({length:8},(_,k)=>pxy(j,k/7));
  for(let k=0;k<7;k++){let w=mix(.018,.0063,k/6);rod(p,footMat,a[k],a[k+1],w,9,w*.854);ball(p,footMat,...a[k].toArray(),w*1.11,w*.94,w*.988,10)}
  let v=a.at(-1);rod(p,nail,v,[v.x+.023,v.y-.015,v.z+s*.009],.0063,8,.0014);
  if(j<4){
   let v=[],uv=[],idx=[];
   for(let k=0;k<=12;k++)for(let l=0;l<=10;l++){
    let u=k/12,a=l/10,h=u*(1-.137*sin(a*pi)*u);
    let q=pxy(j,h).lerp(pxy(j+1,h),a);q.y-=.004*sin(a*pi)*u+.0023*sin(l*2.4)*sin(u*pi);
    v.push(...q.toArray());uv.push(u,a);let n=k*11+l;if(k<12&&l<10)idx.push(n,n+11,n+1,n+1,n+11,n+12)
   }
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();mesh(p,g,footMat)
  }
 }
 ball(p,footMat,-.046,.063,0,.052,.027,.049,22);
 for(let j=0;j<5;j++){let n=ball(p,footMat,-.068+j*.017,.081-j*.003,0,.014,.006,.031+j*.003,12);n.rotation.z=-.12}
 rod(p,mat(0x50352a),[-.063,.062,0],[-.127,.047,.018*s],.0124,8,.0011);
 batch(p,true);return p
}
export function legRig(parent,s,i){
 const o=group(parent),f=foot(o,s,i),pedal=group(o),thigh=group(o),shank=group(o),ankle=group(o);
 const alloy=mat(0x949797,false,.697,.34),iron=mat(0x272a2d,false,.476,.31),grey=mat(i===4?0x996547:0x84624f,false,.034,.683);
 box(pedal,iron,0,0,0,.163,.027,.133);
 for(let j of [-1,1]){box(pedal,alloy,.076*j,.012,0,.011,.009,.124);for(let k=0;k<4;k++)ball(pedal,iron,.063*j,.016,-.05+.035*k,.005,.007,.005,9)}
 const crank=cyl(o,iron,0,0,0,.025,1,12,.018),stem=cyl(o,alloy,0,0,0,.014,1,12);
 function limb(g,rows,skin){
   let n=loft(g,skin,rows.map(([h,a,b,q])=>[a,h,0,b,q]),24,true);n.frustumCulled=false
 }
 limb(thigh,[[0,0,.112,.096],[.16,.018,.123,.11],[.33,.023,.106,.093],[.49,.025,.085,.079],[.63,.018,.074,.064],[.84,.004,.069,.065],[.94,.004,.056,.056],[1,0,.048,.045]],quill(0xf4e5d3,.99));
 limb(shank,[[0,0,.044,.045],[.12,.005,.047,.048],[.35,.018,.041,.041],[.63,.013,.026,.029],[.81,.005,.024,.026],[1,0,.037,.037]],footMat);
 limb(ankle,[[0,0,.032,.034],[.12,-.005,.028,.032],[.36,-.008,.019,.024],[.74,-.009,.024,.025],[.926,-.002,.027,.032],[1,0,.031,.027]],footMat);
 for(let j=0;j<27;j++){let u=.127+j*.029;let b=tor(ankle,grey,-.007,u,0,.0229+.003*cos(6*u),.00105,18,5);b.rotation.x=pi/2;b.scale.x=.893}
 const joint=ball(o,footMat,0,0,0,.035,.042,.037,22),patella=ball(o,footMat,0,0,0,.048,.051,.051,24);
 batch(ankle,true);batch(pedal,true);
 const up=V(0,1,0);
 function link(q,a,b){let v=b.clone().sub(a);q.position.copy(a);q.scale.y=v.length();q.quaternion.setFromUnitVectors(up,v.normalize())}
 return (r,by)=>{
    let px=.183*cos(r.pedal)*s,py=.465-.183*sin(r.pedal)*s;
    const toe=V(px,py,s*.207);pedal.position.copy(toe);f.position.copy(toe);f.position.y-=.026;f.rotation.z=.129*sin(r.pedal-.8)*s+.042;f.rotation.x=s*(.081+.042*cos(r.pedal));f.rotation.y=-s*(.227+.038*sin(r.pedal));pedal.rotation.z=f.rotation.z;
    let heel=f.localToWorld(V(-.068,.079,0));o.worldToLocal(heel);
    let hip=V(-.194+.018*sin(r.pedal),by-.161,.185*s);
    let k=V(.045+.124*cos(r.pedal-.43)*s,by-.412-.075*sin(r.pedal-.32)*s,.254*s);
    let d=heel.clone().sub(k),mid=k.clone().lerp(heel,.47);
    let h=Math.sqrt(max(.006,.419*.419-d.lengthSq()*.249));
    mid.addScaledVector(V(d.y,-d.x,0).normalize(),.656*h);mid.z=s*.232;
    link(thigh,hip,k);link(shank,k,mid);link(ankle,mid,heel);
    joint.position.copy(mid);patella.position.copy(k);
    stretch(crank,[0,.465,s*.142],[px,py,s*.144]);stretch(stem,[px,py,s*.142],toe)
 }
}

