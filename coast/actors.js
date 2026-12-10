import * as T from 'three';
import {ruff} from './groom.js';
import {mantle,flight,quill,windPlumes,vanes} from './plumage.js';
import {naturalHead,legRig,air,clock} from './anatomy.js';
import {roadBike} from './cycle.js';
import {V,group,mesh,mat,lit,box,ball,rod,cyl,stretch,tor,loft,tube,halo,glass,stain,batch} from './geo.js';
import {X,Z,rig,ride,mix,clamp,pi,tau,sin,cos,abs,max,min,S,W,hash,bell,curve,gust,press} from './time.js';
import {bird2} from './paper.js';
const ink=0x192735, cocoa=0x733c28,metal=mat(0xabb9c0,false,.68,.31),brass=mat(0xe5a344,false,.56,.31), jet=mat(0x1d2030,false,.29,.52), ivory=0xfff6db;
const rack=[-1.135,1.187,.469],hook=[1.018,1.357,.241];
const mix3=(a,b,v)=>a.clone().lerp(b,v);
function lampPath(t,actors){
 let a=actors[4].local(rack),b=actors[5].local(hook),v=S(92.13,94.42,t),lift=W(91.53,92.34,94.03,94.64,t);
 let q=mix3(a,b,v);q.y+=.308*lift+.055*sin(v*pi);q.x-=.11*lift*(1-v);q.z+=.207*lift;
 return q
}
function makeBike(o,i){
 const low=i===3,n=low?9:20,frame=mat([0,0,0,0xcf492d,0x137c7b,0xda8629][i],low,low?.08:.39,.33),trim=low?0xffce81:brass,rubber=mat(low?0x343441:0x212131,low,.04,.74),fixed=group(o);
 const wheels=[-.72,.72].map((x,k)=>{
  let p=group(o,x,.407,0);
  tor(p,rubber,0,0,0,.367,.04,low?20:60,low?6:10);
  tor(p,low?0xf4cf92:0xd0ab78,0,0,0,.342,.018,low?20:60,6);
  tor(p,metal,0,0,0,.319,.012,low?20:60,7);
  let N=low?10:20;for(let j=0;j<N;j++){let a=j*tau/N;rod(p,low?0x706060:metal,[0,0,j%2?.052:-.052],[.32*cos(a),.32*sin(a),0],low?.008:.0054,5)}
  rod(p,metal,[0,0,-.087],[0,0,.087],.049,n);ball(p,trim,0,0,.085,.032,.032,.022,n);box(p,low?0xffd64a:trim,.245,0,0,.066,.027,.018);
  if(!low){for(let side of [-1,1])tor(p,i===5?0xffdeb1:0xcb9365,0,0,side*.032,.35,.005,52,5);let pts=[];for(let j=0;j<12;j++){let u=.19+j*.25+(k?.24:-.18);pts.push([x+.447*cos(u),.407+.447*sin(u),0])}tube(fixed,frame,pts,.024,6)}
  batch(p,true);return p});
 const rail=(a,b,r=.024,c=frame)=>rod(fixed,c,a,b,r,low?7:12);
 for(let z of [-.076,.076]){
 rail([-.72,.407,z],[0,.465,z*.45],.023);rail([-.72,.407,z],[-.228,1.032,z*.36],.022);
 rail([.72,.407,z],[.5,1.053,z*.7],.028);rail([-.72,.407,z],[-1.078,.946,z*2.15],.014,metal);rail([-.72,.407,z],[-.411,.946,z*2.15],.014,metal);
 rail([-1.161,.96,z*2.35],[-.331,.96,z*2.35],.021,jet)
 }
 for(let j=0;j<5;j++)box(fixed,cocoa,-1.08+.157*j,.966,0,.126,.039,.371);
 rail([0,.465,0],[-.263,1.074,0],.038);rail([0,.465,0],[.529,.976,0],i===5?.055:.042);
 if(i===4)tube(fixed,frame,[[-.194,.928,0],[-.004,.74,0],[.279,.803,0],[.508,.99,0]],.029);
 else rail([-.219,.975,0],[.515,1.022,0],.033);
 rail([.533,.902,0],[.447,1.156,0],.047);rail([.45,1.131,0],[.548,1.292,0],.027,metal);rail([.548,1.292,-.318],[.548,1.292,.318],.022,metal);
 for(let s of [-1,1]){rail([.547,1.29,s*.312],[.413,1.266,s*.361],.039,cocoa);ball(fixed,trim,.42,1.266,s*.361,.037)}
 rail([-.266,1.035,0],[-.241,1.104,0],.03,metal);
 ball(fixed,cocoa,-.251,1.12,0,.211,.057,.154,low?6:22);ball(fixed,trim,.534,1.343,.18,.051,.04,.051,low?6:16);
 for(let x of [-.72,0])tor(fixed,jet,x,x?.407:.465,.11,x?.058:.111,.014,32,6);
 for(let y of [-1,1])rail([-.72,.407+y*.056,.108],[0,.465+y*.109,.108],.009,jet);
 rod(fixed,metal,[0,.465,-.136],[0,.465,.136],.051,14);
 if(i===4||i===5){let [x,y,z]=i===4?rack:hook;
 if(i===4){rail([-.88,.98,.15],[x+.048,y-.056,z],.018,brass);rail([-1.139,.971,.177],[x,y-.02,z],.017,brass)}
 else{rail([.502,1.102,.058],[.963,1.33,z],.023,jet);rail([.68,.52,.072],[.92,1.293,z],.013,metal)}
 tube(fixed,brass,[[x+.079,y+.033,z],[x+.055,y-.004,z],[x,y-.011,z],[x-.038,y+.037,z]],.016,9)}
 if(i===3){box(fixed,0x245568,-.745,1.09,0,.5,.212,.338);box(fixed,0x193e51,-.745,1.189,0,.552,.048,.356);for(let d of [-.166,.166])box(fixed,0xf9b661,-.744+d,1.106,0,.039,.238,.368)}
 if(i===5){let bag=group(fixed,-.709,1.079,0);box(bag,0x225365,0,0,0,.524,.204,.4);box(bag,0x327177,0,.093,0,.55,.058,.427);for(let d of [-.172,.172]){box(bag,0x9e4927,d,0,0,.047,.263,.448);box(bag,trim,d,-.015,.232,.065,.071,.009)}}
 if(!low){for(let q=0;q<28;q++){let a=tau*q/28;let tooth=box(fixed,metal,.102*cos(a),.465+.102*sin(a),.11,.028,.014,.016);tooth.rotation.z=a}
 for(let a=0;a<5;a++)rail([0,.465,.112],[.096*cos(tau*a/5),.465+.096*sin(tau*a/5),.112],.0094,metal);
 if(i===5)for(let ss of [-1,1]){rail([-.857,.456,ss*.084],[-.435,.976,ss*.072],.008,metal);
 for(let q=0;q<9;q++){let p=q/8;rail([-.173+.505*p,.998+.02*p,ss*.011],[-.159+.505*p,.998+.02*p,ss*.011],.0367,brass)}}
 tube(fixed,jet,[[.47,1.256,.26],[.813,1.147,.217],[.763,.842,.118],[.581,.728,.082]],.008);rail([.168,.621,0],[.389,.835,0],.047,i===5?0x27576b:0xf3d59d)}
 batch(fixed,true);return wheels
}
function makeHead(root,i){
 const low=i===3,n=low?6:32,flat=c=>mat(c,low),head=group(root),f=group(head),white=flat(i===4?0xfff7e6:0xfffbec);
 const skull=ball(f,white,0,.007,0,.315,.309,.294,n);skull.rotation.z=.16;
 const bill=group(f,.096,.008,0),orange=flat(i===5?0xf2a32b:0xffb637),pouch=flat(i===4?0xfc7144:i===3?0xe26332:0xe67532);
 let top=[[0,.035,0,.041,.137],[.091,.053,0,.071,.198],[.244,.052,0,.079,.209],[.495,.037,0,.062,.161],[.837,.01,0,.049,.097],[1.02,-.006,0,.046,.059],[1.087,-.029,0,.036,.034],[1.115,-.088,0,.003,.003]];
 let lower=[[0,.025,0,.03,.077],[.054,-.046,0,.116,.161],[.134,-.125,0,.198,.194],[.255,-.181,0,.231,.213],[.402,-.197,0,.221,.201],[.56,-.183,0,.179,.172],[.745,-.145,0,.126,.137],[.963,-.093,0,.059,.061],[1.079,-.052,0,.011,.017]];
 loft(bill,orange,top,low?6:24);const jaw=group(bill);loft(jaw,pouch,lower,low?6:24);
 let eyes=[];for(let s of [-1,1]){
 let e=group(f,.085,.084,.26*s);eyes.push(e);e.rotation.y=s*.32;
 ball(e,flat(0xf7b443),0,0,0,.105,.108,.036,low?7:22);ball(e,flat(0xfff7d9),.008,.002,s*.013,.083,.088,.044,n);
 ball(e,mat(0x1a202a,low,.1,.15),.024,.005,s*.041,.057,.069,.037,low?7:24);
 ball(e,lit(0xfffaff),.041,.035,s*.07,.015,.015,.009,10);
 let brow=ball(f,flat(i===5?0x303746:0x694732),.066,.204,s*.223,.092,.018,.018,low?6:18);brow.rotation.z=-.16;
 ball(bill,0x974625,.27,.08,.193*s,.075,.016,.013,low?6:14).rotation.z=-.068;
 tube(bill,flat(0x903b23),[[.099,-.009,.168*s],[.252,-.029,.206*s],[.548,-.027,.16*s],[.863,-.034,.087*s],[1.061,-.053,.034*s]],low?.012:.009,6);
 if(!low){
 tube(bill,0xffd765,[[.145,.109,.121*s],[.333,.109,.134*s],[.571,.081,.105*s],[.911,.04,.062*s]],.008,6);
 for(let j=0;j<4;j++){let x=.191+.096*j;let v=ball(jaw,0xf48d43,x,-.183-.025*j,.196*s-.003*j*s,.015,.071,.009,12);v.rotation.z=.44}
 for(let j=0;j<3;j++)ball(f,0xc8906e,-.036-j*.047,-.032-.039*(j%2),.288*s,.013,.011,.008,9)
 }}
 if(i===3){ball(f,flat(0x14586b),-.038,.236,0,.363,.189,.344,6);ball(f,flat(0x17444f),.19,.225,0,.29,.04,.309,6);box(f,0xffce79,-.023,.391,0,.262,.052,.079)}
 if(i===4)for(let j=0;j<4;j++){let m=ball(f,white,-.193-j*.042,.273-.059*j,(j-2)*.036,.219,.054,.073,18);m.rotation.z=-.52+j*.12}
 if(i===5){
 for(let j=0;j<6;j++)ball(f,j<3?0xfffaea:0xf5e3be,-.257-.015*j,.324-.052*j,(j%3-1)*.053,.244,.05,.065,20).rotation.z=-.43+.14*j;
 for(let s of [-1,1]){tube(f,0x194359,[[-.308,.067,0],[-.243,.082,.211*s],[-.11,.126,.25*s]],.039);let ear=group(f,-.188,.116,s*.247);ball(ear,0x29384a,0,0,0,.099,.104,.038,22);tor(ear,brass,0,0,.034*s,.077,.013,22,7);ball(ear,mat(0x2c7b84,false,.34,.14),0,0,.036*s,.066,.067,.026,18)}
 }
 return {head,eyes,jaw}
}
function actor(root,i){
 const main=group(root),bike=group(main),low=i===3,n=low?6:28,body=group(bike),white=low?mat(0xfffcf0,true):quill(0xfff9ec,.86),wheels=low?makeBike(bike,i):roadBike(bike,i,rack,hook);
 let shade=[stain(main,0,0,3.8,1.14,.67),...[-.72,.72].map(x=>stain(main,x,0,.74,.31,.9,.009))];
 let torso=group(body);if(!low)mantle(torso,i);else{let trunk=ball(torso,white,-.198,.002,0,.659,.433,.442,n);trunk.rotation.z=-.122;
 ball(torso,white,.072,.111,0,.43,.453,.393,n);
 for(let k=0;k<(low?3:8);k++){let m=ball(torso,k%3?white:0xd6dbd3,-.74-.021*k,.141+(k%3)*.033,(k-(low?1:3.5))*.058,.298,.066,.064,n);m.rotation.z=-.28-(k%3)*.118;m.rotation.y=.078*(k-3)}
 }
 const scarfColor=low?0xffaf30:i===4?0xb14232:0x126b82,scarfTrim=i===5?0xf4bb58:0xf3d694;
 let neck=loft(bike,white,Array.from({length:low?10:35},()=>[0,0,0,.1,.1]),low?7:42,true);
 let collar=group(bike);ball(collar,mat(scarfColor,low),0,0,0,low?.259:.207,.093,low?.253:.208,n);ball(collar,mat(scarfColor,low),-.168,.025,.142,.102,.104,.121,n);
 if(!low){let band=tor(collar,scarfTrim,0,-.033,0,.197,.012,32,7);band.rotation.x=pi/2}
 let ribbons=[];for(let k=0;k<2;k++)ribbons.push(loft(bike,mat(k===1&&i===5?0x15485f:scarfColor,low),Array.from({length:12},()=>[0,0,0,.1,.1]),low?4:8));
 let groom=low?null:ruff(bike,i);
 let {head,eyes,jaw,iris}=low?makeHead(bike,i):naturalHead(bike,i);
 if(!low){collar.visible=i===4;collar.scale.set(1.105,.589,1.086);ribbons.forEach(b=>b.visible=i===4)}
 let nape=ball(bike,white,0,0,0,.188,.4,.186,n);nape.visible=low;
 // Moving joints, lying on the two crank planes.
 let actualLegs=low?[]:[-1,1].map(s=>legRig(bike,s,i));
 let legs=low?[-1,1].map(s=>{let l=group(bike),legcol=mat(0xf39b30,low),thigh=cyl(l,legcol,0,0,0,.053,1,low?6:14,.042),shin=cyl(l,legcol,0,0,0,.034,1,low?6:12,.043),knee=ball(l,legcol,0,0,0,.061,.059,.06,low?6:14),crank=cyl(l,metal,0,0,0,.019,1,8),foot=group(l);
  box(foot,jet,0,-.007,0,.176,.029,.136);
  if(!low){for(let j=0;j<4;j++){let x=.055+j*.03;ball(foot,mat(0xcd7921),x,.061,0,.018,.023,.065+j*.008,11)}
   for(let k=0;k<8;k++)tor(shin,0xcc711c,0,-.33+k*.075,0,1.076,.0038,12,5).rotation.x=pi/2
  }ball(foot,legcol,.017,.05,0,.122,.045,.077,n);for(let j=-1;j<=1;j++)ball(foot,0xf99b37,.112,.041,j*.046,.084,.029,.032,low?6:12).rotation.y=-j*.21;
  return {s,thigh,shin,knee,crank,foot}}):[];
 let wings=[-1,1].map(s=>{let g=group(body,-.093,.084,.34*s),feathers=group(g);
 if(!low)flight(feathers,i,s);else{ball(feathers,mat(i===4?0xfff9e9:0xf3efe1,low),-.155,-.004,.007*s,.448,.246,.159,n).rotation.z=.046;
 for(let k=0;k<(low?3:8);k++){let u=k/(low?3:8),m=ball(feathers,mat((i===5&&k<5)?[0x27364b,0x37495b,0x435669,0x57717c,0x95a2a0][k]:k%2?0xe4e1cf:0xf8f1dc,low),-.463+.264*u,.096-.259*u,.049*s+s*.092*sin(pi*u),.282-.075*u,.064,.068,n);m.rotation.z=-.28+.37*u}
 if(!low)for(let j=0;j<2;j++)for(let k=0;k<5;k++){let u=k/5;ball(feathers,j?0xfff9e6:0xeae9d9,-.277+j*.142+.106*u,.127-.283*u,s*(.129+.019*j+.016*sin(pi*u)),.141,.053,.033,14).rotation.z=.22-.42*u}
 }
 let reach=ball(body,white,0,0,0,low?.09:.106,.3,.075,n),fan=[];
 for(let u=0;u<3;u++){fan.push(ball(body,mat(u===0?0xe3d6be:u===1?0xf1e6cd:0xfff6e1,low),0,0,0,.047,.121,.044,low?6:14))}
 if(!low){
   reach.visible=false;fan.forEach(v=>v.visible=false);
   const fingers=[];
   for(let j=0;j<12;j++){
     const u=j/11;
     fingers.push([.026+.092*u,.102+.101*u,.105-.058*u,.708+.065*sin(3.1*u),.043+.002*sin(j),2.526-.119*u,.002-.138*u,0xf0e7d6,.017+.026*u])
   }
   vanes(feathers,fingers,s);
  }
 return {g,reach,s,fan}});
 batch(torso,true);
 const a={main,bike,local(q){return bike.localToWorld(V(...q))},update(t,r){
  main.position.set(r.x,r.dy,r.z);main.rotation.y=i<5&&t>108?-Math.atan2(Z(i,t+.02)-Z(i,t-.02),X(i,t+.02)-X(i,t-.02)):0;bike.rotation.set(r.roll,0,r.pitch);wheels.forEach(w=>w.rotation.z=-r.spin);if(!low)wheels.step(r);
  for(let sh of shade)sh.position.y=-r.dy+.009;
  const j=low?r.j:r.j*.641+.013*sin(t*3.07+i)+.009*sin(2*r.pedal-.741)*r.speed,by=(low?1.54:1.554)+j-.154*r.dip;
  for(let update of actualLegs)update(r,by);
  if(!low){body.scale.y=1+.0091*sin(3.47*t+.02*i);body.scale.z=1+.012*sin(3.47*t+.02*i)}
  body.position.set(-.012+.039*sin(r.pedal)*r.speed,by,0);body.rotation.z=-.061-.26*r.dip+.047*sin(r.pedal-.5)*r.speed;body.rotation.x=-r.roll*.45;
  for(let l of legs){let s=l.s,px=.183*cos(r.pedal)*s,py=.465-.183*sin(r.pedal)*s,b=V(px,py+.067,s*.187),p=V(-.168,by-.26,s*.177),v=b.clone().sub(p),k=p.clone().lerp(b,.5),h=Math.sqrt(max(.001,.474**2-.25*v.lengthSq()));k.addScaledVector(V(-v.y,v.x,0).normalize(),h);stretch(l.thigh,p,k);stretch(l.shin,k,b);l.knee.position.copy(k);l.foot.position.set(px,py,s*.187);l.foot.rotation.z=.067*sin(r.pedal)*s;stretch(l.crank,[0,.465,s*.138],[px,py,s*.138])}
  let yaw=-r.back*pi,ang=.017+r.nod-.16*r.dip,px=.365+.079*r.dip-.392*r.back,py=2.371+j*.738+r.nod-r.dip;
  if(!low){py+=i===4?.067:.093;px+=.027+.046*gust(t-.094);ang-=.046+.057*gust(t-.077);ang+=.019*sin(3.47*t-.89)+.012*sin(t*1.72-.348);py+=.011*sin(t*2.91-.743);px+=.021*sin(t*2.46-.173)}
  if(i===5){px-=.147*W(91.27,92.34,94.85,95.5,t);py+=.141*W(91.27,92.3,94.79,95.5,t)}
  if(i===3){let v=W(66.74,67.51,68.03,68.79,t);px=mix(px,.359,v);py=mix(py,1.957,v);ang=mix(ang,.004+.276*S(67.49,67.94,t),v)}
  head.position.set(px,py,.033*sin(t*2.93));head.rotation.order='YXZ';head.rotation.set(0,yaw,ang);
  if(i===4&&t>89.5&&t<97)head.position.z+=.39*W(90.04,90.83,95.68,96.72,t);
  if(i===5&&t>91&&t<96){head.rotation.z-=.048*W(92.8,93.94,94.91,95.74,t)}
  let blink=1-.955*max(bell(t,61.7,.069),bell(t,70.2,.068),bell(t,75.7+i*.136,.085),bell(t,84,.079),bell(t,90.4+.15*i,.08),bell(t,95+.144*i,.083),bell(t,101.4,.085),bell(t,106,.072),bell(t,116+.42*i,.086),bell(t,121+.6*i,.07),bell(t,128.54+.27*i,.076));
  eyes.forEach(e=>e.scale.y=blink);if(iris)for(let step of iris)step(t,blink,r.back);jaw.rotation.z=i===3?-.21*bell(t,61.21,.18):i===4?-.083*W(90.82,91.08,91.4,91.59,t)-.08*W(94.78,95,95.28,95.61,t):0;
  for(let {g,s,reach,fan} of wings){g.rotation.z=.09*sin(r.pedal-.77)*r.speed+gust(t-.1)*.19;g.rotation.x=s*(.071+.067*sin(r.pedal-.48)+abs(r.roll)*.917);let v=i===3&&s===1?r.wing:0;
   let tuck=i===4&&s===1?.73*W(90.2,91.11,94.86,95.77,t):0;g.position.x=-.093+.311*tuck;g.position.y=.084-.176*tuck;g.rotation.z+=tuck*.427;
   let start=V(-.019,.103,s*.371),end=low?V(.476,-.24,s*.35):body.worldToLocal(bike.localToWorld(V(.644,1.201,.252*s)));if(v>0){let point=actors[4].local([-.737,.996,-.168]);end.lerp(body.worldToLocal(point),v);g.rotation.z+=v*.32}
   stretch(reach,start,end);reach.scale.y*=low?.561:.546;
   for(let j=0;j<3;j++){let m=fan[j],p=start.clone().lerp(end,.25+.124*j),q=start.clone().lerp(end,.88+j*.054);p.y+=.054*(1-j);p.z+=s*.066;q.y+=(low?.041:.024)*(1-j);q.z+=s*.034;stretch(m,p,q);m.scale.y*=low?.608:.543}
  }
 },pose(t,point){
  if(i===4&&t>90.12&&t<96.22){
   let v=W(90.36,91.43,95.01,95.98,t),p=bike.worldToLocal(point.clone()),dx=clamp((.024-p.x)*.57,.71,1.16),ang=Math.acos(clamp(dx/1.21)),yaw=-pi+clamp((p.z-.576)*.33,-.115,.246);
   ang=clamp(ang,.33,.935);let e=new T.Euler(0,yaw,-ang,'YXZ'),q=new T.Quaternion().setFromEuler(e);
   let off=V(1.203,-.054,0).applyQuaternion(q);head.position.lerp(p.sub(off),v);head.quaternion.slerp(q,v);
  }
  let h=head.position,neckpts=[],root=V(low?.099:.157,body.position.y+(low?.044:.097),.018),end=h.clone().add(low?V(-.041,.033,0):V(-.173,.018,0).applyQuaternion(head.quaternion));
  let reachBack=i===4?W(90.33,91.29,95,95.99,t):0;
  for(let k=0;k<(low?10:35);k++){let u=k/(low?9:34),p=mix3(root,end,u);p.x+=low?.103*sin(u*pi*1.5)-.047*sin(u*pi):(.076*sin(2*pi*u+.06)-.047*sin(u*pi))*(1-.96*reachBack)+.088*reachBack*sin(pi*u);p.y+=.171*reachBack*sin(pi*u);p.z+=.185*reachBack*sin(pi*u);let r=low?.164+.108*(1-u)**4+.015*u**3:.131+.123*(1-u)**2+.017*u**4-.014*reachBack*sin(pi*u);neckpts.push([p.x,p.y,p.z,r,r*1.058])}
  neck.deform(neckpts);if(groom)groom(neckpts);stretch(nape,root,end);nape.scale.y*=.685;let q=neckpts[low?4:11];collar.position.set(q[0]+.089*reachBack,q[1]-.011-.117*reachBack,q[2]-.178*reachBack);collar.rotation.z=.145+.07*sin(t*3.3);
  for(let j=0;j<2;j++){let start=collar.position,arr=[];for(let k=0;k<12;k++){let u=1-k/11,v=t-.201*u-j*.067;arr.push([start.x-.104-u*(j?1.24:.94)*(low?1:.72)*cos(pi*reachBack),start.y+.017+u*(.012+.121*sin(v*7.33-u*3+j)+.124*gust(v))-.145*j*u-.215*reachBack*u,start.z+.162+.034*sin(v*4)+u*.128-.358*reachBack-.566*u*sin(pi*reachBack),(1-u*.4)*(low?.068:.032),low?.032:.013])}ribbons[j].deform(arr)}
 }};
 return a
}
let actors=[];
export function riders(root,px){
 actors=[];let papers=[];
 for(let i=0;i<3;i++){let p=group(root),c=document.createElement('canvas');c.width=Math.min(2048,Math.max(768,Math.round(px*.448)));c.height=c.width;let tex=new T.CanvasTexture(c);tex.premultiplyAlpha=true;tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
  let pic=mesh(p,new T.PlaneGeometry(3.45,3.45),new T.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.18,side:T.DoubleSide}),.19,1.536,0);pic.material.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace("#include <colorspace_fragment>","gl_FragColor=sRGBTransferEOTF(gl_FragColor);");pic.receiveShadow=false;pic.castShadow=false;
  let shadows=[stain(p,0,0,3.7,1.085,.71),...[-.72,.72].map(x=>stain(p,x,0,.645,.28,.74))];papers.push({p,pic,tex,c,shadows})}
 for(let i=3;i<=5;i++)actors[i]=actor(root,i);
 const lamp=group(root),lightCase=group(lamp),ring=tor(lightCase,brass,0,-.074,0,.084,.012,28,8);
 cyl(lightCase,jet,0,-.173,0,.137,.062,18,.066);cyl(lightCase,brass,0,-.199,0,.141,.023,20);
 ball(lightCase,lit(0xffefad),0,-.325,0,.111,.144,.111,22);cyl(lightCase,jet,0,-.459,0,.126,.058,18,.12);tor(lightCase,brass,0,-.425,0,.115,.014,24,6).rotation.x=pi/2;
 for(let s of [-1,1])rod(lightCase,brass,[s*.11,-.201,0],[s*.107,-.44,0],.014,8);
 for(let k=0;k<4;k++){
 let a=(.25+k*.5)*pi;rod(lightCase,brass,[.089*cos(a),-.19,.089*sin(a)],[.119*cos(a+.21),-.429,.119*sin(a+.21)],.0069,6)
 }
 for(let j of [-.207,-.43])tor(lightCase,brass,0,j,0,.121,.009,32,6).rotation.x=pi/2;
 const light=new T.PointLight(0xffab46,1.24,3.9,1.7);light.position.set(0,-.314,.132);lightCase.add(light);
 let glow=halo(lightCase,0xff9e37,0,-.322,.098,1.316,.48),core=halo(lightCase,0xffffb6,0,-.321,.125,.569,.81);
 let midges=Array.from({length:12},(_,i)=>ball(root,lit(0xffde83),0,0,0,.008+.004*hash(i),.009,.007,6));
 return (t,d)=>{
 clock.value=t;air.value=gust(t);windPlumes(t);
 for(let i=0;i<3;i++){let {p,pic,tex,c,shadows}=papers[i];p.visible=ride(i,t)&&!(t>=107.9&&t<110.14);if(!p.visible)continue;let r=rig(i,t);p.position.set(r.x,r.dy+(i===2?.115*W(56.79,57.08,61.21,61.52,t)*(1-press(t)):0),r.z);pic.rotation.z=r.pitch;pic.rotation.y=d.yaw*.52-(t>108?.62*Math.atan2(Z(i,t+.02)-Z(i,t-.02),X(i,t+.02)-X(i,t-.02)):0);
  let ctx=c.getContext('2d');ctx.resetTransform();ctx.clearRect(0,0,c.width,c.height);let scale=c.width/3.45;ctx.setTransform(scale,0,0,-scale,c.width*.5-.19*scale,c.height*.5+1.536*scale);bird2(ctx,i,t,true);tex.needsUpdate=true}
 for(let i of [4,3,5]){let a=actors[i];a.main.visible=ride(i,t)&&!(i!==5&&t>=107.9&&t<110.14);if(a.main.visible)a.update(t,rig(i,t))}
 let point=t<=91.53?actors[4].local(rack):t>=94.64?actors[5].local(hook):lampPath(t,actors);
 for(let i=3;i<=5;i++)if(actors[i].main.visible)actors[i].pose(t,point);
 lamp.visible=t>=71&&ride(t<94.64?4:5,t);lamp.position.copy(point);
 let u=max(0,t-94.64),swing=.262*sin(u*6.91)*Math.exp(-1.28*u);
 lamp.rotation.z=-.061*sin(t*4.66)*(.45+.55*S(97,100,t))-.213*gust(t-.212)+swing+.142*sin(13*(t-104.24))*bell(t,104.58,.44)+.161*W(91.76,92.48,93.81,94.64,t);
 let shine=lamp.visible?(.196+.804*S(78.6,89.6,t))*(1+.031*sin(t*8)):0;light.intensity=2.03*shine;glow.material.opacity=.647*shine;core.material.opacity=.673*shine;
 let p=lamp.localToWorld(V(0,-.325,0));for(let k=0;k<midges.length;k++){let m=midges[k],a=t*(2.9+hash(k))+k*4;m.visible=t>99&&t<109;m.position.set(p.x+.29*cos(a)-gust(t-hash(k))*(.45+hash(k)*.91),p.y+.36*sin(a*1.22)+.151,p.z+.21*sin(a-.36));m.scale.setScalar(.01*W(99.45,100.35,106,108.83,t))}return p
 }
}


