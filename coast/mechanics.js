import {maps} from './surfaces.js';
import * as T from 'three';
import {V,group,mesh,mat,lit,box,ball,rod,cyl,stretch,tor,loft,tube,halo,glass,stain,batch} from './geo.js';
import {X,Z,rig,ride,mix,clamp,pi,tau,sin,cos,abs,max,min,S,W,hash,bell,curve,gust,press,drop,lock,gate,gateSpin,boardDrop,port,board,mill,pad,bridge,span,pool,rock} from './time.js';
const iron=0x354152,wood=0x8f4728,brass=0xe3a545,red=0xc83d24;
export function machines(scene,sheen){
 const front=group(scene),deck=group(front,bridge,0,0),end=bridge+span;
 for(let k=0;k<18;k++){let x=span*(k+.5)/18;box(deck,[0xca7540,0xe8a254,0xcf844a][k%3],x,-.089,0,span/18-.011,.178,3.81);
 for(let s of [-1,1]){box(deck,wood,x,-.174,1.811*s,span/18,.217,.121);cyl(deck,iron,x,.005,1.669*s,.031,.018,6)}}
 for(let s of [-1,1]){box(deck,iron,span/2,-.231,1.76*s,span,.118,.21);box(front,iron,end+.062,-.277,s*1.78,.62,.243,.38);rod(front,iron,[bridge,-.095,s*1.684],[bridge,-.095,s*2.079],.203,10);rod(front,brass,[bridge,-.095,s*2.074],[bridge,-.095,s*2.137],.112,12);
  for(let j=0;j<4;j++)rod(front,wood,[bridge-.12-j*.97,-.08,-1.84],[bridge-.12-j*.97,.68,-1.84],.054,7);
  box(front,wood,bridge-1.58,.612,-1.84,3.07,.094,.11)}
 let plate=group(front,pad+.715,.14,.736);box(plate,iron,0,-.056,0,1.318,.113,.999);box(plate,brass,0,0,0,1.229,.031,.934);
 for(let j=0;j<6;j++)box(plate,0x834123,-.455+.18*j,.017,0,.079,.009,.646);
 let lever=group(front,bridge-.243,-.131,1.938);box(lever,red,0,.38,0,.158,.921,.158);rod(lever,brass,[0,.826,-.1],[0,.826,.107],.094,10);
 let link=cyl(front,brass,0,0,0,.037,1,8),link2=cyl(front,iron,0,0,0,.044,1,9),latch=group(front,end+.13,.018,1.886);
 box(latch,red,-.104,.066,0,.404,.132,.162);box(latch,brass,-.265,.004,0,.09,.173,.174);rod(latch,iron,[0,.046,-.12],[0,.046,.14],.089,12);
 const barrier=group(scene,mill+.611,.032,-1.611);box(barrier,wood,0,1.338,0,.175,2.831,.199);box(barrier,brass,0,2.633,0,.228,.133,.251);
 let arm=group(barrier,0,2.015,.022);box(arm,0xb96b31,0,0,1.737,.148,.16,3.451);for(let k=0;k<7;k++)box(arm,k%2?0xd1442c:0xffdc88,0,.009,.361+k*.481,.158,.168,.236);
 let pivot=group(scene,mill,1.932,-.634),spinner=group(pivot);
 box(pivot,wood,0,-.957,-.749,.155,1.946,.164);rod(pivot,iron,[0,0,-.836],[0,0,.117],.062,10);
 for(let k=0;k<6;k++){let a=group(spinner);a.rotation.z=pi*k/3;box(a,wood,0,.291,0,.042,.573,.056);let b=box(a,k%2?0xee6131:0xffc24b,.078,.381,.016,.22,.298,.06);b.rotation.z=-.173}
 ball(pivot,brass,0,0,.122,.129,.129,.087,12);let crank=cyl(scene,brass,0,0,0,.036,1,8);
 for(let k=0;k<3;k++)ball(scene,0xa07450,mill+[2.77,3.35,3.98][k],-.074,-.68,.238,.119,.239,6);
 let pebble=ball(scene,new T.MeshStandardMaterial({map:maps.stone,color:0xabafb1,roughness:.37,bumpMap:maps.stone,bumpScale:.028}),rock,.013,.74,.178,.122,.153,23);
 const rippleTime={value:0};
 for(let k=0;k<2;k++){let x=k?pool:rock;
 let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...sheen,time:rippleTime,impact:{value:k?83.46:75.38}},vertexShader:`
 varying vec2 v;varying vec3 point;
 void main(){v=uv;point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,fragmentShader:`
 varying vec2 v;varying vec3 point;uniform sampler2D poolTex;uniform mat4 poolM;uniform float time,impact;
 void main(){vec2 u=2.*v-1.;float q=length(u)+.088*sin(11.*u.x+1.43*sin(9.*u.y))+.032*sin(31.*u.y-5.*u.x)+.012*sin(29.*u.x+u.y*33.);
 float alpha=1.-smoothstep(.759,.816,q);if(alpha<.018)discard;
 float t=max(0.,time-impact);
 vec3 ray=normalize(point-cameraPosition);
 float ring=length((u+vec2(.12,-.3))*vec2(1.,.664));
 float w=sin(ring*66.-32.*t)*exp(-13.*abs(ring-t*.51))*smoothstep(0.,.097,t);
 vec4 p=poolM*vec4(point,1.);
 vec2 uv=p.xy/p.w*.5+.5;
 uv+=vec2(.012*w+.0011*sin(73.*u.y+time),.023*w+.0015*sin(u.x*37.+u.y*63.));
 vec3 ref=texture2D(poolTex,clamp(uv,.002,.998)).rgb;
 ref=mix(ref,vec3(.082,.106,.114),.32)+vec3(.094,.091,.081)*(w+.055);
 ref+=vec3(.21,.158,.109)*smoothstep(.742,.779,q);
 gl_FragColor=vec4(ref,alpha*clamp(.71-.19*ray.y,.61,.897));}`});
 let a=mesh(scene,new T.PlaneGeometry(k?3.62:2.82,k?1.984:1.661),mat,x+.162,.009,k?.261:.804);a.rotation.x=-pi/2;a.castShadow=false}
 let droplets=[],rpc=[],bird=group(scene),wings=[];
 // A kingfisher leaves the water before the second wheel reaches it.
 const cobalt=mat(0x24566a),throat=mat(0xb87743),crest=mat(0x2a5357),mandible=mat(0x3f352c,false,.16,.378);
 loft(bird,cobalt,[[-.217,.03,0,.006,.007],[-.132,.031,0,.058,.071],[-.051,.033,0,.078,.087],[.035,.041,0,.083,.085],[.097,.071,0,.066,.076],[.135,.113,0,.043,.052],[.147,.123,0,.011,.007]],26);
 ball(bird,throat,.034,.0002,0,.132,.061,.076,26).rotation.z=.199;
 ball(bird,crest,.102,.116,0,.102,.081,.085,24);
 ball(bird,0xe1d9b7,.132,.074,0,.063,.049,.079,20);
 loft(bird,mandible,[[.145,.116,0,.024,.027],[.209,.12,0,.019,.026],[.284,.119,0,.009,.009],[.342,.11,0,.001,.001]],16);
 for(let s of [-1,1]){
   let a=group(bird,0,.067,s*.046);wings.push(a);
   let eye=ball(bird,mat(0x121719,false,.139,.11),.136,.133,.073*s,.012,.012,.007,18);
   ball(bird,0xfffbd4,.14,.136,.08*s,.0021);
   ball(bird,0xd4a071,.077,.123,.08*s,.039,.018,.005,12).rotation.z=.19;
   for(let j=0;j<17;j++){
     let f=j/16,x=.057-.108*f;
     let remex=ball(a,j>9?0x203341:0x316e7a,x-.088*f,.023*sin(pi*f),s*(.103+.043*f),.038,.009,.117+.058*f,14);
     remex.rotation.y=-s*(.12+.758*f);remex.rotation.z=.098*f;
   }
   for(let j=0;j<6;j++){let tail=ball(bird,0x18434d,-.172,.032,s*(.011+.008*j),.115,.008,.016,13);tail.rotation.z=-.06-.019*j}
   rod(bird,0x6f442d,[-.051,-.025,.039*s],[-.093,-.066,.041*s],.006,7,.004);
 }
 bird.scale.setScalar(.857);
 const dropMat=new T.MeshStandardMaterial({color:0xe6eae6,metalness:.47,roughness:.111,transparent:true,depthWrite:false,opacity:.57});
 for(let j=0;j<153;j++){let m=ball(scene,dropMat,0,0,0,.02,.03,.02,10);m.castShadow=false;droplets.push(m)}
 for(let j=0;j<7;j++){let m=tor(scene,new T.MeshBasicMaterial({color:0xffebc8,transparent:true,opacity:.641,depthWrite:false}),pool,.017,.167,.313,.0042,44,4);m.rotation.x=pi*.5;m.castShadow=false;rpc.push(m)}
 batch(deck,true);batch(arm,true);batch(spinner,true);
 return t=>{
 rippleTime.value=t;front.visible=t<73;deck.rotation.z=(1-drop(t))*.718;deck.scale.y=1+.038*W(60.49,60.92,62.94,64,t);deck.position.y=-.021*W(60.49,61.07,63.39,64.25,t);
 plate.position.y=.131*(1-press(t));lever.rotation.z=-.13+.947*drop(t);
 let top=lever.localToWorld(V(0,.826,0));stretch(link,plate.localToWorld(V(.483,-.064,.483)),top);stretch(link2,top,deck.localToWorld(V(.947,-.158,1.914)));latch.rotation.z=-1.69*(1-lock(t))+.082*bell(t,59.59,.05);
 barrier.visible=pivot.visible=crank.visible=t>60&&t<81;arm.rotation.x=-1.33*gate(t);spinner.rotation.z=-gateSpin(t);
 stretch(crank,spinner.localToWorld(V(.209,.076,-.322)),arm.localToWorld(V(0,.057,.526)));
 pebble.position.x=rock+.341*S(75.44,75.97,t);pebble.position.z=.74+.318*S(75.42,76.1,t);pebble.rotation.z=-2.45*S(75.41,76.1,t);
 let u=S(83.61,86.37,t);bird.visible=t>79.3&&t<89;bird.position.set(pool+1.869+6.896*(1-(1-u)**1.39),.096+2.115*u+1.206*sin(pi*u)+.067*sin(t*12)*u,-.328-2.67*u);bird.rotation.z=.087+.31*bell(t,84.35,.48);
 wings.forEach((w,i)=>w.rotation.x=(i===0?1:-1)*(.152+W(83.68,83.89,85.6,86,t)*(sin(t*29)*1.12+.47)));
 for(let [j,m] of droplets.entries()){let v=t-83.44-hash(j)*.372-(j%3===0?.562:0);m.visible=v>0&&v<.8;if(!m.visible)continue;
 let y=v*(1.44+hash(j+5)*2.58)-5.9*v*v;m.position.set(pool+v*(hash(j+6)*2.163-.733)+(j%3===0?.078:0),y,(hash(j+9)-.4)*2.31*v+.08);m.visible=y>.012;m.rotation.z=-1.52*v;m.scale.setScalar(.0028+.0107*hash(j+33)**2);m.scale.y*=1.24+.43*hash(j+92)}
 rpc.forEach((m,j)=>{let v=t-83.48-j*.135;m.visible=v>=0&&v<1.981;if(!m.visible)return;m.scale.set(1+3.51*v,.68+1.387*v,.28);m.material.opacity=(1-S(.03,1.98,v))*.358;m.position.x=pool+.128*j})
 }
}

