import * as T from 'three';
import {V,group,mesh,mat,lit,box,ball,rod,cyl,stretch,tor,loft,tube,halo,stain,batch} from './geo.js';
import {pi,tau,sin,cos,abs,min,max,clamp,S,W,bell,hash,mix,curve,rig,X,ride,gust} from './time.js';
const tire=mat(0x191b1f,false,0,.81),peat=mat(0x292321,false,0,.69),rubber=mat(0x17191c,false,.05,.59),steel=mat(0xbac0c1,false,.77,.221),alloy=mat(0x727a81,false,.64,.24),dark=mat(0x22282b,false,.52,.31),gold=mat(0xba8755,false,.71,.29);
function carbon(coat){
 const m=new T.MeshStandardMaterial({color:coat,roughness:.284,metalness:.42});
 m.onBeforeCompile=s=>{s.vertexShader='varying vec3 weave;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nweave=position;');
 s.fragmentShader='varying vec3 weave;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec2 q=vec2(weave.x+weave.y,weave.y-weave.x+weave.z)*242.;
 float a=sin(q.x)*sin(q.y);diffuseColor.rgb*=1.+a*.083;
 `).replace('#include <opaque_fragment>',`
 float face=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
 outgoingLight+=vec3(.94,.76,.55)*(.095*face+.016*smoothstep(.2,.97,normal.y));
 #include <opaque_fragment>`)};return m
}
function lug(o,c,x,y,z,r,d){return rod(o,c,[x,y,z-d*.5],[x,y,z+d*.5],r,20)}
const panel=(o,c,points,r,n=8)=>tube(o,c,points,r,n);
function ring(o,c,x,y,z,r,w,n=72){return tor(o,c,x,y,z,r,w,n,7)}
function wingTube(o,c,a,b,r1,r2,flat=.7){
 let p=V(...a),q=V(...b),L=p.distanceTo(q),dir=q.clone().sub(p).normalize();
 const g=new T.CylinderGeometry(r2,r1,L,18,2),v=mesh(o,g,c);
 v.position.lerpVectors(p,q,.5);v.scale.z=flat;v.quaternion.setFromUnitVectors(V(0,1,0),dir);return v
}
export function roadBike(o,i,rack,hook){
 const pro=i===5,paint=carbon(pro?0x42494b:0x245755),signal=pro?mat(0xa86236,false,.51,.29):mat(0xb48159,false,.52,.31);
 const fixed=group(o),tread=carbon(0x202326),hubs=[],rimGhosts=[],train=group(o,0,.465,.119),links=[],chain=new T.CurvePath(),hubCogs=group(o,-.72,.407,.102);
 let moving=[];
 const wheels=[-.72,.72].map((x,k)=>{
   let a=group(o,x,.407,0);hubs.push(a);
   ring(a,tire,0,0,0,.387,.020,100);
   ring(a,tread,0,0,0,.361,pro?.024:.019,96).scale.z=.549;
   for(let s of [-1,1]){
     ring(a,pro?0x957251:0xbda07b,0,0,.0157*s,.383,.0057,88);
     ring(a,tire,0,0,.0126*s,.392,.0052,96);
     ring(a,pro?0x514e47:0x9b9990,0,0,.011*s,.365,.0019,84);
     ring(a,steel,0,0,.011*s,.374,.0015,84);
     ring(a,dark,0,0,.008*s,.345,.0074,84);
     lug(a,dark,0,0,.045*s,.042,.011);
     for(let j=0;j<12;j++){
       let v=j*pi/6+(s>0?.127:0),l=v+(j%2===0?-.665:.665);
       let p=[.036*cos(l),.036*sin(l),s*.05],q=[.344*cos(v),.344*sin(v),s*.004];
       rod(a,j%3?alloy:dark,p,q,.00178,5);rod(a,steel,q,[q[0]*.961,q[1]*.961,s*.006],.00352,6);
     }
   }
   // Polar shutter integration of angular spoke coverage.
   const blur=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{sw:{value:0}},vertexShader:`varying vec2 xy;void main(){xy=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
     varying vec2 xy;uniform float sw;void main(){float r=length(xy);
     float k=atan(xy.y,xy.x)+.021/(r+.03);float a=abs(fract(k*3.81972+.5)-.5);
     float coverage=(1.-smoothstep(.009,.079+sw*.11,a))*min(1.,.058/r);
     gl_FragColor=vec4(.33,.314,.285,coverage*sw*.64);}`});
   let ghost=mesh(a,new T.RingGeometry(.046,.343,80),blur,0,0,.016);ghost.castShadow=false;rimGhosts.push(blur);
   lug(a,steel,0,0,0,.023,.171);lug(a,dark,0,0,.001,.032,.094);lug(a,steel,0,0,.087,.018,.011);
   let disc=group(a,0,0,-.072);ring(disc,steel,0,0,0,.092,.008,58).scale.z=.31;ring(disc,alloy,0,0,0,.081,.0033,52);
   for(let j=0;j<12;j++){let v=tau*j/12,w=v+.27;rod(disc,alloy,[.041*cos(v),.041*sin(v),0],[.088*cos(w),.088*sin(w),0],.0044,5);
      if(j%2)lug(disc,steel,.032*cos(v),.032*sin(v),-.006,.005,.006)}
   rod(a,dark,[0,.312,.001],[0,.348,.001],.0049,8);rod(a,steel,[0,.314,.001],[0,.327,.001],.0052,8);
   for(let j=0;j<3;j++)for(let v=0;v<3;v++){let t=j*tau/3+v*.027;let n=box(a,v===0?signal:alloy,.36*cos(t),.36*sin(t),.013,.012,.005,.0018);n.rotation.z=t-.21}
   box(fixed,dark,x-.046,.484,-.08,.065,.048,.038).rotation.z=.42;
   batch(a,true);return a
 });
 const tubeF=(a,b,r,l,sl)=>wingTube(fixed,paint,a,b,r,l,sl);
 // Diamond frame with tapered aerofoil tubes, split fork and dropped seat stays.
 tubeF([-.258,1.086,0],[0,.465,0],.029,.049,.75);
 tubeF([-.210,.953,0],[.486,1.027,0],.027,.043,.64);
 tubeF([.499,.942,0],[0,.465,0],.044,.061,.62);
 tubeF([.454,1.117,0],[.532,.855,0],.04,.045,.801);
 for(let s of [-1,1]){
   let z=s*.075;
   tubeF([-.72,.407,z],[-.027,.465,.059*s],.015,.026,.761);
   tubeF([-.72,.407,z],[-.172,.871,.027*s],.012,.019,.639);
   panel(fixed,paint,[[.72,.407,z],[.637,.526,z],[.582,.717,.069*s],[.53,.871,.029*s]],.021,12);
   tubeF([.521,.875,.038*s],[.591,.69,.069*s],.026,.019,.74);
   lug(fixed,steel,.72,.407,s*.081,.023,.012);lug(fixed,alloy,-.72,.407,z,.022,.013)
 }
 for(let j=0;j<3;j++){let p=.455+.039*j;let seg=wingTube(fixed,signal,[p,.465+p*.95,0],[p+.01,.474+p*.95,0],.047,.047,.683)}
 wingTube(fixed,dark,[-.208,.954,0],[-.28,1.14,0],.024,.022,.61);
 for(let s of [-1,1]){
  panel(fixed,steel,[[-.374,1.148,.044*s],[-.279,1.098,.043*s],[-.184,1.137,.031*s]],.006);
 }
 let saddle=ball(fixed,peat,-.261,1.151,0,.169,.029,.108,26);
 ball(fixed,peat,-.141,1.138,0,.129,.023,.045,21).rotation.z=-.044;
 wingTube(fixed,dark,[.453,1.089,0],[.421,1.193,0],.032,.027,.901);
 wingTube(fixed,paint,[.424,1.169,0],[.579,1.213,0],.031,.022,.87);
 rod(fixed,dark,[.581,1.212,-.209],[.581,1.212,.209],.0194,14);
 for(let s of [-1,1]){
   let z=.249*s;
   panel(fixed,rubber,[[.578,1.211,.147*s],[.592,1.218,z],[.682,1.192,z*1.109],[.739,1.109,z*1.137],[.706,1.025,z*1.139],[.611,1.003,z*1.193],[.528,1.01,z*1.214]],.021,12);
   panel(fixed,dark,[[.659,1.174,z*1.103],[.703,1.212,z*1.124],[.716,1.266,z*1.118]],.028,10);
   panel(fixed,alloy,[[.717,1.215,z*1.13],[.778,1.152,z*1.16],[.781,1.049,z*1.178]],.0096,9);
   for(let j=0;j<8;j++)rod(fixed,mat(0x443d35),[.54+j*.012,1.01,.27*s],[.54+j*.012,1.01,.302*s],.0213,9,.0205).scale.y=.006;
   panel(fixed,rubber,[[.721,1.202,z],[.796,1.134,.152*s],[.705,.96,.081*s],[.571,.815,.034*s],[.634,.486,.068*s]],.0041);
 }
 panel(fixed,rubber,[[.494,.986,.054],[.356,.827,.07],[-.03,.463,.066],[-.656,.388,.095],[-.822,.316,.127]],.0046);
 // Complete freehub, jockey wheels, derailleur and crescent chain guard.
 for(let j=0;j<10;j++){let z=.0029*j-.015,r=.084-.00453*j;
    ring(hubCogs,j%3?alloy:steel,0,0,z,r,.0045,36);lug(hubCogs,j%2?dark:alloy,0,0,z,r-.003,.0025)}
 for(let k=0;k<24;k++){let a=k*pi/12;box(hubCogs,steel,.063*cos(a),.063*sin(a),.016,.012,.009,.008).rotation.z=a}
 batch(hubCogs,true);
 let arm=panel(fixed,dark,[[-.72,.406,.117],[-.759,.352,.122],[-.729,.3,.128],[-.647,.23,.128]],.0158);
 box(fixed,alloy,-.757,.327,.11,.053,.072,.031).rotation.z=.411;
 for(let [x,y] of [[-.741,.319],[-.646,.23]]){
   let cog=group(o,x,y,.133);ring(cog,dark,0,0,0,.031,.008,24);
   for(let k=0;k<5;k++)rod(cog,alloy,[0,0,0],[.029*cos(k*tau/5),.029*sin(k*tau/5),0],.0047,5);
   lug(cog,steel,0,0,.012,.007,.006);moving.push(cog);batch(cog,true)
 }
 lug(fixed,dark,0,.465,0,.06,.219);ring(train,alloy,0,0,-.012,.092,.009);ring(train,dark,0,0,0,.121,.012);
 ring(train,steel,0,0,.002,.13,.004);lug(train,steel,0,0,.01,.032,.014);
 for(let j=0;j<5;j++){
   let v=tau*j/5+.099;
   wingTube(train,dark,[.022*cos(v),.022*sin(v),.012],[.121*cos(v+.162),.121*sin(v+.162),0],.02,.015,.39);
   lug(train,steel,.087*cos(v),.087*sin(v),.011,.006,.006)
 }
 for(let k=0;k<44;k++){let v=tau*k/44;box(train,alloy,.133*cos(v),.133*sin(v),0,.012,.009,.011).rotation.z=v}
 batch(train,true);
 let way=[[-.718,.474],[-.01,.601],[.068,.585],[.126,.52],[.135,.457],[.106,.379],[.047,.336],[-.629,.191],[-.669,.203],[-.682,.254],[-.715,.302],[-.766,.335],[-.791,.397],[-.771,.452],[-.718,.474]];
 let curve2=new T.CatmullRomCurve3(way.slice(0,-1).map(([x,y])=>V(x,y,.123)),true,'centripetal');
 const L=curve2.getLength(),N=107,loop=Array.from({length:N*4+1},(_,i)=>curve2.getPointAt(i/(N*4)));
 let chainRail=mesh(fixed,new T.TubeGeometry(curve2,170,.0054,5,true),dark);
 let blades=new T.InstancedMesh(new T.BoxGeometry(.0167,.0085,.0105),alloy,N);
 blades.frustumCulled=false;o.add(blades);
 let scratch=new T.Object3D();
 if(!pro){
   for(let s of [-1,1]){
    rod(fixed,dark,[-.72,.407,s*.087],[-1.108,.899,s*.17],.0098);rod(fixed,dark,[-.72,.407,s*.087],[-.431,.899,s*.17],.0098);
    rod(fixed,dark,[-1.149,.919,s*.17],[-.373,.919,s*.17],.012);
    rod(fixed,dark,[-.387,.919,s*.153],[-.18,.904,s*.042],.008);
   }
   for(let k=0;k<6;k++)box(fixed,peat,-1.08+.122*k,.921,0,.105,.024,.319);
   rod(fixed,gold,[-1.116,.933,.151],[rack[0],rack[1]-.012,rack[2]],.012);
   rod(fixed,gold,[-.854,.932,.154],[rack[0],rack[1]-.012,rack[2]],.011);
 }else{
   rod(fixed,dark,[.622,1.214,.238],[.951,1.329,.24],.013);
   rod(fixed,alloy,[.487,1.08,.05],[.946,1.331,.239],.009);
   rod(fixed,gold,[.942,1.329,.24],[1.006,1.347,.24],.012);
 }
 let [x,y,z]=pro?hook:rack;panel(fixed,gold,[[x+.065,y+.022,z],[x+.04,y-.009,z],[x,y-.012,z],[x-.029,y+.029,z]],.011,10);
 // Bottle and carrier, braze-ons, retention bands.
 let holder=group(fixed,.16,.682,0);holder.rotation.z=-.724;cyl(holder,pro?mat(0x69695b,false,.29,.49):mat(0xa66d50),0,0,0,.041,.192,20,.044);
 cyl(holder,rubber,0,.105,0,.045,.025,16,.031);cyl(holder,alloy,0,.123,0,.017,.012,18);
 for(let h of [-.063,.036])tor(holder,dark,0,h,0,.046,.0041,24,6).rotation.x=pi/2;
 batch(fixed,true);
 wheels.step=r=>{
   train.rotation.z=-r.pedal;hubCogs.rotation.z=-r.spin;
   moving.forEach(m=>m.rotation.z=r.pedal*3.58);
   for(let m of rimGhosts)m.uniforms.sw.value=r.speed;
   const offset=((r.pedal*.134/L*N)%1+1)%1;
   for(let j=0;j<N;j++){
    let u=(j+offset)*4,k=Math.floor(u),h=u-k;
    let a=loop[k],b=loop[k+1];
    scratch.position.lerpVectors(a,b,h);scratch.rotation.z=Math.atan2(b.y-a.y,b.x-a.x);scratch.updateMatrix();blades.setMatrixAt(j,scratch.matrix)
   }
   blades.instanceMatrix.needsUpdate=true
 };return wheels
}

