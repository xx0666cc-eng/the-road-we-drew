import * as T from 'three';
import {pavement} from './tarmac.js';
import {maps,decking,quayside,rockSurface} from './surfaces.js';
import {V,group,mesh,mat,lit,box,ball,rod,cyl,stretch,tor,loft,tube,halo,glass,stain,batch} from './geo.js';
import {X,Z,rig,ride,mix,clamp,pi,tau,sin,cos,abs,max,min,S,W,hash,bell,curve,gust,press,drop,lock,gate,gateSpin,boardDrop,port,board,mill,pad,bridge,span,pool,rock} from './time.js';

const col=(x,y,t)=>new T.Color(x).lerp(new T.Color(y),t);
const wood=0x9b5432,edge=0x683e38,forest=0x22544f,brass=0xe9ac47,iron=0x343448;
export function sky(scene){
 let uniforms={vista:{value:maps.estuary},develop:{value:0},time:{value:0},night:{value:0},rays:{value:0},lamp:{value:V()}};
 let g=new T.PlaneGeometry(2,2),bg=mesh(scene,g,new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:`
 varying vec2 v; varying vec3 dir;
 void main(){v=uv;dir=(vec4(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.,0.)*viewMatrix).xyz;gl_Position=vec4(position.xy,.999999,1.);}`,fragmentShader:`
 varying vec2 v; varying vec3 dir; uniform float night,time,rays,develop;uniform sampler2D vista;
 float rn(vec2 p){return fract(sin(dot(mod(p,443.),vec2(11.7,91.53)))*4564.14);}
 float ridge(float x,float k){return .037*sin(7.*x+k)+.026*sin(14.5*x+k*2.)+.012*sin(35.*x+2.41*k)+.0048*sin(79.*x+k*4.)+.0015*sin(213.*x+3.*k);}
 void main(){
 vec3 d=normalize(dir);float h=d.y;float x=atan(d.x,-d.z);float u=x+cameraPosition.x*.0026;
 vec3 top=mix(vec3(.33,.69,.77),vec3(.105,.162,.33),night),mid=mix(vec3(.99,.89,.69),vec3(.94,.419,.342),night),base=mix(vec3(1.,.83,.54),vec3(1.,.63,.385),night);
 vec3 rgb=mix(mid,top,smoothstep(.01,.37,h+.049*night));rgb=mix(rgb,base,1.-smoothstep(-.06,.1,h));
 vec2 sp=vec2(x-.177+.00355*(cameraPosition.x-154.),h-mix(.141,.103,night));
 float r=length(sp);rgb+=vec3(1.,.58,.28)*(.28*exp(-r*6.)+.195*exp(-r*17.))*rays;
 rgb=mix(rgb,vec3(1.,.952,.713),rays*(1.-smoothstep(.036,.037,r)));
 for(int i=0;i<5;i++){float k=float(i),cx=mod(x+2.3*k+time*.0026+cameraPosition.x*.0026,1.21)-.6;float cy=h-.125-.041*k-.015*sin(k*9.13);float f=abs(cy+.004*sin(cx*80.+k))-.005-.009*sin(21.*cx+k)-.005*sin(45.*cx+3.4);float w=1.-smoothstep(.0,.008,f);
 rgb=mix(rgb,mix(vec3(1.,.956,.818),vec3(1.,.622,.469),night),w*(1.-smoothstep(.04,.301,abs(cx)))*.46);}
 vec2 grid=vec2(x,h)*112.;float a=rn(floor(grid));if(a>.978&&h>.112)rgb+=vec3(1.,.87,.6)*smoothstep(.15,.0,length(fract(grid)-.5))*night*(.4+.35*sin(3.*time+a*212.));
 for(int i=0;i<4;i++){float k=float(i),y=.064-k*.029+ridge(u+cameraPosition.x*.0017*k,2.32*k+2.4)*(.867-k*.097);
 vec3 c=mix(mix(vec3(.563,.704,.684),vec3(.189,.436,.421),k/3.),mix(vec3(.529,.415,.505),vec3(.146,.22,.328),k/3.),night);
 c+=vec3(.15,.086,.03)*rays*exp(-abs(sp.x)*4.);
 rgb=mix(rgb,c,1.-smoothstep(y-.0004,y+.0005,h));}
 float bx=.485+.432*x+(cameraPosition.x-145.)*.00339;
 float waterline=(-.514-cameraPosition.y)/(cameraPosition.z+42.);
 float by=.191+2.103*(d.y/max(.38,-d.z)-waterline);
 vec2 uv=vec2(bx,clamp(by,.161,.996));
 vec3 fine=textureLod(vista,uv,1.33).rgb;
 float light=dot(fine,vec3(.299,.587,.114));
 fine=mix(fine,vec3(light),.052);
 fine*=mix(vec3(1.136,1.178,1.208),vec3(.93,.839,.859),night);
 fine+=vec3(.044,.051,.084)*(.41+.53*night);
 fine+=vec3(.187,.104,.033)*exp(-r*6.9)*rays;
 float skyOnly=smoothstep(.459,.637,by);
 fine+=vec3(.326,.143,.061)*exp(-8.4*r)*rays;
 fine=mix(fine,vec3(1.,.906,.699),.96*(1.-smoothstep(.0215,.0237,r))*skyOnly*rays);
 fine+=vec3(.126,.082,.051)*rays*smoothstep(.6,.88,by);
 rgb=mix(rgb,fine,develop);
 gl_FragColor=sRGBTransferEOTF(vec4(rgb,1.));}`}));bg.frustumCulled=false;bg.renderOrder=-999;bg.castShadow=bg.receiveShadow=false;
 let water=mesh(scene,new T.PlaneGeometry(640,112),new T.ShaderMaterial({uniforms,vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`
 varying vec3 p; uniform float time,night,rays,develop;uniform vec3 lamp;uniform sampler2D vista;
 float rnd(vec2 p){return fract(sin(dot(mod(p,427.),vec2(12.834,41.736)))*7369.5);}
 float wave(vec2 p){vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);return mix(mix(rnd(a),rnd(a+vec2(1.,0.)),b.x),mix(rnd(a+vec2(0.,1.)),rnd(a+1.),b.x),b.y);}
 void main(){
 vec3 v=normalize(p-cameraPosition);float u=atan(v.x,-v.z);vec2 q=p.xz;float a=wave(q*vec2(1.7,18.)+vec2(time*.51,time*1.09)),b=wave(q*vec2(3.,31.)-vec2(time*.28,time*1.57)),z=a*.72+b*.28;
 float f=pow(1.-max(0.,-v.y),4.);vec3 water=mix(mix(vec3(.123,.513,.54),vec3(.064,.164,.247),night),mix(vec3(.62,.813,.752),vec3(.393,.37,.501),night),f);water+=(z-.5)*.071;
 float sun=u-.177+.00355*(cameraPosition.x-154.);float spec=exp(-abs(sun+(a-.5)*.16)*13.)*rays;
 water+=vec3(1.,.544,.226)*spec*(.294+1.53*smoothstep(.51,.789,z));water+=vec3(1.,.74,.44)*smoothstep(.821,.921,z)*.359;
 for(int i=0;i<9;i++){float x=17.*float(i)+79.;float dx=p.x-(cameraPosition.x+(x-cameraPosition.x)*(cameraPosition.z-p.z)/(cameraPosition.z+26.));water+=vec3(1.,.56,.223)*night*exp(-abs(dx+.32*(b-.5))*5.)*smoothstep(.42,.79,z)*.7;}
 water+=vec3(1.,.39,.1)*exp(-abs(p.x-lamp.x+(z-.5)*.75)*2.25)*max(0.,1.-abs(p.z-lamp.z)/6.)*(.23+z*.38)*night;
 float slope=max(.0001,-v.y/max(.195,-v.z));
 float beach=(cameraPosition.y+.514)/(cameraPosition.z+42.);
 float m=wave(q*vec2(2.13,51.)+vec2(.526*time,-1.647*time))-.5;
 float n=wave(q*vec2(4.25,83.)+vec2(-.47*time,.87*time))-.5;
 vec2 uv=vec2(.485+.432*u+(cameraPosition.x-145.)*.00339+.007*(z-.5)+.002*n,
 .191+abs(slope-beach)*2.08+(.081*m+.034*n+.048*(b-.5))*smoothstep(0.,.035,slope-beach));
 vec3 shore=textureLod(vista,vec2(uv.x,clamp(uv.y,.143,.96)),2.21).rgb;
 float caustic=pow(max(0.,.5*m+.49*n+.34*z+.234),5.);
 float fleck=wave(q*vec2(3.51,57.)+vec2(-time*.36,.78*time));
 vec3 deep=mix(vec3(.137,.349,.386),vec3(.059,.14,.216),night);
 vec3 reflect=mix(deep,shore*(vec3(.873,.876,.949)-night*.038),clamp(.66-.8*slope,.243,.769));
 reflect+=vec3(.069,.092,.104)*(z-.31)+vec3(.029,.036,.051)*(m+n);
 reflect+=vec3(1.,.517,.153)*spec*(.097+caustic*1.76+.328*smoothstep(.64,.85,fleck));
 reflect+=vec3(.424,.348,.273)*smoothstep(.75,.871,z+n*.357)*.35;
 float lp=exp(-abs(p.x-lamp.x+(m+n)*.493)*3.7);
 reflect+=vec3(1.,.428,.072)*lp*clamp(1.-abs(p.z-lamp.z)*.151,0.,1.)*(.41+1.83*caustic)*night;
 water=mix(water,reflect,develop);
 gl_FragColor=sRGBTransferEOTF(vec4(water,1.));}`}),130,-.514,13.9);water.rotation.x=-pi/2;water.castShadow=false;water.receiveShadow=false;
 return (t,lamp)=>{uniforms.develop.value=S(64.7,75.1,t);uniforms.time.value=t;uniforms.night.value=S(71.5,98.4,t)*.88+.12*S(99,118,t);uniforms.rays.value=S(60,78,t);uniforms.lamp.value.copy(lamp)}
}
function house(o,x,y,z,s,k,light){
 let a=group(o,x,y,z);a.rotation.y=(hash(k)-.5)*.56;a.scale.setScalar(s);let h=1.31+hash(k+995)*1.28,w=1.13+hash(k+11)*1.02;
 let wall=[0xf3dbac,0xe49a68,0xf8e1bc,0xc68058,0x8aa9a0,0xeac48a,0xf4ae7e][k%7],tile=[0xae492e,0x474564,0x8b4736,0x9c473e,0x435465][k%5];
 box(a,wall,0,h*.5,0,w,h,1.47);
 if(z>-15){
  box(a,0xb89c74,0,.143,0,w+.08,.273,1.58);box(a,0xf3dbaf,0,h-.08,0,w+.087,.061,1.611);
  const shutters=[0x355655,0x675849,0x466763][k%3];
  for(let s of [-1,1]){let xw=.25*w*s;box(a,0xffe8b8,xw,h*.7-.246,.812,.528,.048,.166);
   for(let f of [-1,1]){box(a,shutters,xw+.244*f,.7*h,.805,.117,.431,.041);for(let j=0;j<5;j++)box(a,0x42625d,xw+.244*f,h*.7-.161+.08*j,.829,.108,.022,.026)}
   box(a,0xe4c69b,xw,h*.7,.828,.304,.031,.031);
   box(a,0xe6ceab,s*w*.491,.49*h,.731,.082,h*.956,.099);
   box(a,0x744731,s*.184,.462,.791,.027,.829,.016);
   box(a,0xebe5ce,s*w*.51,h*.692,0,.051,.603,.384);box(a,shutters,s*w*.527,h*.695,0,.047,.493,.292);
   box(a,0x70452e,s*w*.51,.676,-.343,.053,.41,.331);
   if((s>0||k%2===0)&&h>1.74){box(a,0x7a4930,xw,.7*h-.28,.88,.426,.116,.136);for(let j=0;j<8;j++){let u=hash(k*21+j);ball(a,j%3?0x467355:0xd55839,xw+.353*u-.18,.7*h-.173+.047*hash(j),.93,.064,.093,.063,6)}}
  }
  for(let j=0;j<6;j++)box(a,0x86583c,-.151+j*.061,.462,.799,.048,.737,.026);
  box(a,0x493526,0,.933,.811,.564,.065,.139);ball(a,brass,.136,.491,.851,.029,.029,.027,8);
  for(let s of [-1,1])for(let j=0;j<7;j++){let u=(j+.5)/7;box(a,tile,s*w*.609*(1-u),h-.028+.849*u,0,w*.121,.045,1.841).rotation.z=-s*.58}
  box(a,0xb46237,0,h+.788,0,.077,.067,1.844);
  tor(a,0xffdeac,0,h+.226,.899,.118,.023,12,5);ball(a,0x392d31,0,h+.226,.902,.095,.095,.018,11);
 }
 let roof=mesh(a,new T.BufferGeometry(),mat(tile,true));let ar=w*.609;roof.geometry.setAttribute('position',new T.Float32BufferAttribute([ -ar,h-.052,.886,ar,h-.052,.886,0,h+.795,.886,-ar,h-.052,-.886,ar,h-.052,-.886,0,h+.795,-.886],3));roof.geometry.setIndex([0,1,2,5,4,3,0,2,3,2,5,3,2,1,5,1,4,5,0,3,1,1,3,4]);roof.geometry.computeVertexNormals();
 box(a,0x633f3b,.274*w,h+.504,-.342,.209,.878,.25);box(a,0x564144,.274*w,h+.92,-.342,.265,.093,.323);
 for(let j of [-1,1]){box(a,0x543e3c,.25*w*j,h*.7,.747,.349,.49,.075);box(a,(j===1&&k%3===1)?0x3a4c51:light,.25*w*j,h*.706,.792,.268,.374,.02);box(a,0x5e493f,.25*w*j,h*.7,.811,.029,.388,.022)}
 box(a,0x714a34,0,.462,.757,.434,.909,.067);box(a,0x764539,0,h+.003,.899,w*1.063,.036,.063);box(a,0x5b4946,0,.031,.812,.614,.099,.322);if(k%3===0){let aw=box(a,tile,0,1.009,.926,.737,.066,.456);aw.rotation.x=.271;for(let i=0;i<4;i++)box(a,0xffe4ae,-.312+i*.18,.986,1.11,.083,.074,.117)}if(h>2)box(a,light,.327*w,.612,.751,.221,.317,.046)
}
function tree(o,x,z,s,k,tiny=false){
 let b=group(o,x,-.117,z);b.scale.setScalar(s);rod(b,0x653c2d,[0,0,0],[.143,1.65,.05],.128,7,.068);let tone=[0x477c54,0x689855,0xcc7037,0x377662,0xaab456,0xd89945,0x42726a][k%7];
 if(k%4===0){for(let i=0;i<3;i++)cyl(b,mat(tone,true),.089,1.22+.572*i,0,.829-.134*i,1.501,7,.001)}
 else for(let j=0;j<(tiny?3:8);j++){let u=j*2.39996,r=j?.444+hash(k+j*5)*.262:0,xx=r*cos(u),zz=r*sin(u),h=j?1.4+.81*hash(k*6+j):2.52;let size=.454+.289*hash(6+j*k);
 if(j%3===0)rod(b,wood,[.091,.946,0],[xx,h,zz],.069,6,.024);let c=new T.Color(tone).multiplyScalar(.74+hash(j+21)*.58);ball(b,mat(c,true),xx,h,zz,size,.97*size,size,6).rotation.y=u}
}
export function banks(scene){
 let windmills=[],wakes=[],zones=[];function block(x,size){let b=group(scene); zones.push({x,size,b});return b}
 const light=new T.MeshBasicMaterial({color:0xffcb72});
 for(let k=-1;k<2;k++){let x=52+k*20,b=block(x+10,44);
 for(let j=0;j<7;j++){let id=k*7+j+100,xx=x+3.1*j;if(hash(id+52)>.22)house(b,xx,-.53,-30-5*hash(id),.77+hash(id)*.43,id,light);if(j%2&&hash(id+77)>.46)house(b,xx+1.3,-.45,-34,1.25+hash(id)*.61,id+3,light);
 tree(b,xx+.89,-25.5-2*hash(id+3),.53+hash(id)*.62,id,true)}
 box(b,0x536366,x+10,-.433,-56,20.35,.53,63.8);
 if(k===1){let a=group(b,x+8.2,-.17,-21.8);a.scale.setScalar(1.373);cyl(a,0xffe3ae,0,1.74,0,.808,3.55,12,.459);cyl(a,0xac432c,0,3.983,0,.69,1.03,12,.019);let u=group(scene,x+8.2,4.151,-20.34);ball(u,brass,0,0,.084,.232,.23,.193,12);
 for(let j=0;j<4;j++){let blade=group(u);blade.rotation.z=j*pi/2;box(blade,0x693a2e,0,1.49,0,.078,3.19,.074);box(blade,0xffe6b6,.212,1.934,0,.419,2.413,.067);for(let r=0;r<4;r++)box(blade,0x9c6a4c,.206,.91+.58*r,.055,.466,.048,.044)}
 batch(u);windmills.push(u)}
 batch(b)
 }
 for(let k=0;k<4;k++){let a=group(scene);wakes.push(a);let hull=ball(a,0x94402c,0,0,0,1.34,.247,.464,6);box(a,ivory,0,.094,0,2.29,.085,.842);cyl(a,wood,0,1.25,0,.029,2.7,7);
 for(let sign of [-1,1]){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([.056*sign,.412,0,sign*1.153,.408,0,sign*.056,sign===-1?2.499:2.161,0],3));g.computeVertexNormals();mesh(a,g,new T.MeshBasicMaterial({color:sign>0?0xffdfae:0xd97951,side:T.DoubleSide}))}batch(a)}
 for(let k=0;k<2;k++){let base=group(scene,176+45*k,0,-16.38);for(let j=-6;j<=6;j++){let h=1.496+.57*cos(j*.41);box(base,0x90726b,j*2.688,h-.224,0,2.77,.306,1.06);box(base,0x705457,j*2.688-1.334,h*.5-.481,0,.266,h+.83,.821);
 let arch=tube(base,0x9e6c51,Array.from({length:10},(_,i)=>{let a=i*pi/9;return [j*2.688+1.269*cos(a),h-1.24+.925*sin(a),.28]}),.149,6);
 if(!(j%2)){cyl(base,0x483746,j*2.688,h+.22,.164,.031,.823,7);ball(base,light,j*2.688,h+.708,.164,.079,.095,.089,8)}}
 batch(base)}
 return(t,d)=>{light.color.copy(col(0x716055,0xffc55b,S(79,93,t)));for(let q of zones){q.b.visible=abs(d.x-q.x)<q.size+32&&t<74.68;q.b.scale.y=1-.991*S(68.92,74.68,t)}windmills.forEach((q,i)=>{q.rotation.z=t*.373+i*1.89;q.visible=t<74.68;q.scale.setScalar(1-S(68.92,74.68,t));q.position.y=4.151*q.scale.x});wakes.forEach((q,i)=>{q.position.set(79+i*41+.18*(t-93),-.426+.035*sin(t*3+i),-10.8-3.66*(i%2));q.rotation.z=.056*sin(t*1.94+i)})}
}
const ivory=0xfff4d8;
export function causeway(scene){
 // Banks are separate meshes, leaving an open trench for the folding deck.
 let zones=[],planks=[],wind=[],banners=[];
 const lane=mat(0xd7a269,true),path=mat(0xd29c71),pave=[0xb7927b,0xd8ad87,0xd1a27b,0xe6b68b,0xcfa881,0xd8a77a],boardPaint=[0xb66e46,0xab6342,0xad6743,0xb9774a,0xca8851,0xc88350];
 function part(x,r=21){let a=group(scene);zones.push({x,r,a});return a}
 for(let [a,b] of [[30,bridge],[bridge+span,148],[148,164],[172,183],[183,278]]){
  let start=a;while(start<b-.01){let end=min(start+7.9,b),w=end-start,x=(start+end)/2,p=part(x,24),width=x>183?6.45:4.32;
  if(x<148)box(p,0x755449,x,-.43,0,w,.721,width);
  if(x<85){box(p,lane,x,-.062,0,w,.124,width);if(x>65){for(let jj=0;jj<11;jj++){let xx=start+(jj+.5)*w/11;for(let z of [-1.875,1.875])box(p,jj%2?0xd3a074:0xe6b68b,xx,.003,z,w/11-.014,.009,.37)}for(let jj=0;jj<34;jj++){let xx=start+w*hash(x+16*jj);ball(p,jj%2?0xc19162:0xf4cf90,xx,.002,-1.54+3.08*hash(x+jj+58),.044+.107*hash(jj+11),.003,.039,6)}}}
  else if(x<148){quayside(p,x,0,w,width,0)}else pavement(p,x,w,width);
  if(x<148)for(let s of [-1,1]){
   for(let q=0;q<9;q++){let xx=start+(q+.5)*w/9;if(s<0&&xx>181.5&&xx<207)continue;
   box(p,x<85?0xf4d178:x<148?q%2?0x90775e:0xa0816c:q%2?0x655c53:0x6e665a,xx,-.048,(width*.5-.082)*s,w/9-.014,.159,.181)}
   box(p,x<85?0x82a454:mat(0x6e6551),x,-.444,s*(width/2+.446),w,.721,.898)
  }
  if(x>65&&x<81){house(p,x-1.84,-.121,-6.77,1.172,Math.round(x),new T.MeshStandardMaterial({color:0x916343}));house(p,x+1.7,-.13,-7.86,1.36,10+Math.round(x),0x574851);box(p,0xa09a57,x,-.361,-6.5,w,.419,6.8)}
  if(x>70&&x<82){let xx=x+2.83*hash(x);if(abs(xx-mill)<2.6)xx+=4.85;if(abs(xx-pool)<1.67)xx+=2.83;
    tree(p,xx,-3.24,.82+hash(x+5)*.492,Math.floor(x)+1);if(x<84)tree(p,x-3.22,-3.06,1.43,4);
    for(let h=0;h<4;h++){let zz=-2.4-.32*hash(x+h),s=.156+.272*hash(h+x*2);ball(p,mat(h%2?0x627e49:0x538559,true),x-3+h*1.91,.052,zz,s*2,s,s*1.13,6)}
  }
  for(let j=0;j<(x<85?34:0);j++){let xx=start+w*hash(j+20*x),sg=j%2?1:-1,z=sg*(width/2+.063+hash(j+x)*.495);if(xx>180&&xx<206&&sg<0)continue;
  const id=Math.floor(x*252+j*17);for(let k=0;k<3;k++){let u=(k-1)*.141,h=.128+.277*hash(id+k);let a=ball(p,[0xa7ad4a,0x699b54,0x316452,0x4d7750][(id+k)%4],xx+u*.54,-.033+h*.43,z,.061,h*.75,.041,6);a.rotation.z=-u*3-.173}
  if(j%3===0){rod(p,0x567947,[xx,0,z],[xx-.08,.327,z],.012,5);let f=[0xffc24d,0xff9e44,0xe4533c,0xffefb0][j%4];for(let k=0;k<4;k++)ball(p,f,xx-.08+.052*cos(k*1.57),.342+.052*sin(k*1.57),z,.047,.047,.037,6)}
  }
  batch(p,true);start=end}
 }
 // Plank walkway. The spring board is keyed to both axles.
 for(let k=0;k<2;k++){let p=part(166+4*k);for(let j=0;j<8;j++){let id=8*k+j,x=164.25+.5*id;let a=abs(board-x)<.525?group(scene):p;
  box(a,decking(id),x,-.082,0,.494,.164,4.2);
  for(let z of [-1.817,-1.62,1.62,1.817])cyl(a,iron,x,.001,z,.022,.008,6);
  if(a!==p){batch(a,true);planks.push({a,x})}
  if(id%4===0&&id<52){box(p,edge,x,-.518,0,.177,.736,4.035);cyl(p,0x584d42,x,.026,-1.96,.039,1.557,12);cyl(p,0x9b8461,x,.831,-1.96,.049,.057,12);box(p,0x564c43,x+1,.627,-1.96,2.028,.037,.047);box(p,0x6c6051,x+1,.281,-1.96,2.03,.016,.016);
  if(id===4||id===12){let b=group(scene,x,0,-2.059);cyl(b,0x60493c,0,1.441,0,.025,2.986,9);ball(b,brass,0,2.957,0,.081);let cloth=loft(b,new T.MeshStandardMaterial({color:id===12?0x91352a:0xb88032,side:T.DoubleSide}),Array.from({length:14},()=>[0,0,0,.1,.1]),4);banners.push({b,cloth})}
  }
 }
 batch(p,true)}
 // A gravel path, a ribbon of cobbles and the slip road converge on the quay.
 let ground=group(scene);
 // The side lanes enter from behind the ridge, mounted on stone viaducts.
 let soil=new T.MeshStandardMaterial({color:0xb0ad74,map:maps.basalt,roughness:.96});
 let verges=group(ground);
 const surface=new T.PlaneGeometry(27.1,10.96,78,34).rotateX(-pi/2),bp=surface.attributes.position;
 for(let k=0;k<bp.count;k++){
   let x=bp.getX(k)+185.46,z=bp.getZ(k)-7.063;
   let b=W(171.82,175,193,199.01,x),s=S(-1.91,-12.54,z),h=hash(113+k);
   z=-1.67+(z+1.67)*(.321+.679*b)+s*.61*sin(x*1.46);
   bp.setXYZ(k,x,-.064-(.054+.064*h)*s+.051*s*sin(x*1.44+z*.861),z);
   surface.attributes.uv.setXY(k,.23*x+.06*sin(z),.263*z)
 }surface.computeVertexNormals();mesh(verges,surface,soil).castShadow=false;
 for(let i=0;i<5;i++){let f=[-10.6,-7.4,-10.3,-6.2,-4.9][i],a=108.45+(4-i)*1.07;const ps=[];
 for(let j=0;j<=32;j++){let v=j/32,t=a+v*4.05,x=X(i,t),z=Z(i,t);ps.push([x,0,z])}
 let g=new T.BufferGeometry(),pos=[],uv=[],idx=[];
 for(let j=0;j<=32;j++){let [x,,z]=ps[j],dy=-.004-i*.0014;for(let s of [-1,1]){pos.push(x,dy,z+s*.871);uv.push((x-183)*.326+1.47,-(z+s*.871)*.324+.27)}
 if(j){let n=2*j;idx.push(n-2,n-1,n,n,n-1,n+1)}}
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();let road=mesh(ground,g,rockSurface());road.castShadow=false;quayside(ground,X(i,a)-3,f,6.05,1.744,-.004-i*.0014,1)
 }
 
  batch(ground,true);
 for(let k=0;k<5;k++){let x=162+k*.34,z=-2.42-hash(k)*.31,b=group(scene,x,-.22,z);wind.push(b);for(let j=0;j<11;j++){
 let id=k*117+j,xx=hash(id)*.436,h=.37+hash(id+49)*.42;let r=rod(b,j%2?0x869544:0x526b43,[xx,0,0],[xx+(hash(id+32)-.5)*.51,h,hash(id+265)*.38],.007,5,.003);
 if(j%4===0)ball(b,0xb46b32,xx,h,0,.016,.083,.016,7)}batch(b)}
 return(t,d)=>{ground.visible=t>=110.14;for(let q of zones)q.a.visible=abs(d.x-q.x)<q.r;for(let {a,x} of planks)a.position.y=boardDrop(t)*(abs(board-x)<.27?1:.55);
 for(let [i,b] of wind.entries())b.rotation.z=.12+gust(t-.116*hash(i))*.59+.077*sin(i*.74+3.11*t);
 for(let {b,cloth} of banners){b.visible=abs(d.x-b.position.x)<28;if(!b.visible)continue;let arr=[];for(let i=0;i<14;i++){let u=1-i/13,blow=gust(t-.14*u),s=sin(t*6.1-u*7.19+b.position.x);
 arr.push([-u*(.735+.415*blow),2.63-.29*u*(1-blow)+.094*u*s,u*.204*cos(t*5-u*4.93),.232*(1-u*.39),.021])}cloth.deform(arr)}
 }
}


