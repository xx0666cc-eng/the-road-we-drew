import {pi,tau,sin,cos,abs,min,max,clamp,S,W,bell,hash,mix,curve,rig,X,ride,branch,bloom,windLift,bend,bump,rise,tipG0,gust,flowerHit} from './time.js';
export const paper='#fff9eb';
let c;const ink='#232939',cream='#fffdf0';
function line(a,col=ink,lw=.028,fill=null,prog=1){
 if(prog<=0)return;
 c.beginPath();if(a.length===0)return;c.moveTo(a[0],a[1]);for(let j=2;j<a.length;){let e=a[j++];if(e==='C'){c.bezierCurveTo(...a.slice(j,j+6));j+=6}else if(e==='Q'){c.quadraticCurveTo(...a.slice(j,j+4));j+=4}else if(e==='Z')c.closePath();else c.lineTo(e,a[j++])}
 if(fill&&prog>=.98){c.fillStyle=fill;c.fill()}if(col&&lw){c.lineWidth=lw;c.strokeStyle=col;if(prog<1)c.setLineDash([prog*3.4,50]);c.stroke();if(prog<1)c.setLineDash([])}
}
function oval(x,y,a,b,f,col=null,w=.028,ang=0){if(a<=0||b<=0)return;c.beginPath();c.ellipse(x,y,a,b,ang,0,tau);if(f){c.fillStyle=f;c.fill()}if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke()}}
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function dot(x,y,r,f){oval(x,y,r,r,f)}
function arm(a,b,l,f,u=ink){line([...a,...b],u,l+.037);line([...a,...b],f,l)}
function leaf(x,y,angle,s,f,mid=false){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);line([0,0,'Q',.27,.49,1,.13,'Q',.48,-.37,0,0],null,0,f);if(mid)line([.035,0,.77,.099],'#fff4cd',.025);c.restore()
}
function silhouette(ctx){c=ctx;c.lineCap='round';c.lineJoin='round'}
export function bird2(ctx,i,t,final=false){
 silhouette(ctx);const a=rig(i,t),{spin,pedal,dip,j,back,nod,wing}=a;const brace=i===1?W(41.14,41.95,46.03,46.59,t):0;let w=i===0?.033:i===1?.033:.018,pen=i===0?'#212329':i===1?'#242f42':'#35454b',white=i===0?paper:i===1?'#fffef5':'#fff8de',steel=i===1?'#e5553c':'#197b80',tire=i===1?'#263543':'#38414b',yellow=i===1?'#ffb538':'#ffbc49',red=i===1?'#fd7540':'#ec6b46',adapt=clamp((t-16.7)/1.72);
 const wheel=(x,k)=>{
  c.save();c.translate(x,.407);c.rotate(-spin*(t<18.39?0:1));if(!i){
  let pr=S(k?16.75:13.82,k?17.23:16.72,t);
  if(pr>0){c.beginPath();for(let h=0;h<=Math.ceil(105*pr);h++){const u=min(h/105,pr)*tau, r=.39+.007*sin(3*u+1.7*k)+.005*sin(5*u);c.lineTo(r*cos(u),r*sin(u)*1.013)}c.strokeStyle=pen;c.lineWidth=.033;c.stroke();if(adapt>.45){for(let n=0;n<3;n++){let v=n*pi/3+.02*n;line([-.38*cos(v),-.38*sin(v),.385*cos(v),.385*sin(v)],pen,.015,null,S(17.37,17.76,t))}}}
  }else{oval(0,0,.376,.376,null,tire,.062);oval(0,0,.34,.34,null,i===1?'#fffbee':'#ddad76',.019);
   for(let n=0;n<(i===1?8:14);n++){c.rotate(tau/(i===1?8:14));line([0,0,.339,.013],i===1?'#455560':'#9b7b68',.011)}
   dot(0,0,.057,'#975f44');dot(0,0,.026,'#f9e2a6');line([0,.269,.021,.314],'#ffb83c',.032)
  }c.restore();
 };
 const px=.182*cos(pedal),py=-.182*sin(pedal),height=1.473+j,headX=.346+dip*.15+back*.13+(i===0?.254*tipG0(t):0),headY=2.264+j+nod-dip+(i===0?.335*tipG0(t):0);
 function leg(sign){const x=px*sign,y=.488+py*sign,hx=-.177,hy=height-.268,dx=x-hx,dy=y-hy,m=sqrt2(dx,dy),q=Math.sqrt(max(.001,.465**2-(m/2)**2)),k=[(x+hx)*.5-dy/m*q,(y+hy)*.5+dx/m*q];
  if(i===0){line([hx,hy,...k,x,y,x+.13,y+.018],pen,.032,null,S(17.95,18.19,t))}
  else{arm([hx,hy],k,.047,sign>0?yellow:'#dc7441',pen);arm(k,[x,y],.045,sign>0?yellow:'#dc7441',pen);
  line([x-.043,y+.034,'Q',x+.01,y+.106,x+.098,y+.056,x+.163,y+.021,x+.163,y-.017,x-.058,y-.017,'Z'],pen,.022,sign>0?'#ff9942':'#de6b3e');line([x-.071,y-.031,x+.09,y-.031],tire,.035)}
 }
 if(t>17.8)leg(-1);wheel(-.72,0);wheel(.72,1);
 const rear=-1.156+.052*bell(t,28.54,.2)*(i===1?1:0);
 let frame=[-.72,.41,-.239,1.016,.482,.986,0,.479,-.72,.41,-.239,1.016,0,.479,.482,.986,.72,.407,.465,1.204,.653,1.251];
 if(i===0){line(frame,pen,.032,null,clamp((t-17.19)/.49)*2);line([-.42,1.047,-.13,1.043],pen,.064,null,S(17.52,17.67,t));}
 else{
  if(i===2){c.save();c.beginPath();c.arc(-.72,.407,.443,.2,pi-.19);c.strokeStyle=steel;c.lineWidth=.052;c.stroke();c.restore()}
  line([rear,.982,-.383,.982,-.717,.407,-1.043,.98],pen,.031);line([rear,.989,-.385,.989],pen,.067);line([rear,.99,-.391,.99],'#b67445',.029);
  if(i===2){line([-.986,.9,-.868,.61,-.51,.61,-.485,.909,'Z'],pen,.022,'#bb5a37');line([-.983,.9,-.92,.798,-.542,.798,-.48,.907],null,0,'#ea8544');line([-.812,.91,-.803,.63],'#f8cb8d',.034)}
  line(frame,pen,.086);line(frame,steel,.044);
  line([-.242,1.024,-.232,1.064],pen,.05);line([-.42,1.08,-.151,1.074],pen,.092);line([.572,1.233,.686,1.267],pen,.065);
  dot(0,.478,.111,tire);dot(0,.478,.073,'#fbeac0');dot(0,.478,.044,steel);
 }
 if(t>17.46){line([-px,.479-py,px,.479+py],pen,.033);leg(1)}
 if(t>17.55){
 if(i===0){
   let hh=headY,xx=headX;const aim=tipG0(t),push=W(26.5,28.19,29.74,30.8,t);let tx=mix(xx+1.17,1.652,aim),ty=mix(hh-.102,.02+.293*bend(t),aim);tx=mix(tx,X(1,t)-X(0,t)+rear+.052*bell(t,28.54,.2),push);ty=mix(ty,.989,push);
   const dx=tx-xx,dy=ty-hh;
   line([-.814,height+.116,'Q',-.663,height-.48,-.101,height-.376,'Q',.344,height-.315,.27,height+.053,'Q',.029,height+.308,-.59,height+.199,-.875,height+.293,-.814,height+.116],pen,w,white,S(17.55,17.98,t));
   line([-.013,height+.198,'Q',.304,height+.381,xx-.16,hh+.04,'C',xx-.143,hh+.295,xx+.196,hh+.26,xx+.199,hh+.018,'Q',xx+.14,hh-.116,xx+.115,hh-.148,'Q',.471,height+.184,.249,height-.113],pen,w,white,S(17.79,18.16,t));
   line([xx+.114,hh+.013,tx,ty,'Q',xx+.405*dx,hh+.4*dy-.556+.205*aim,xx+.107,hh-.066,'Z'],pen,w,white,S(18,18.37,t));
   line([xx+.16,hh-.054,tx-.039,ty-.006],pen,.02,null,S(18.17,18.33,t));
   if(t>18.135)dot(xx+.052,hh+.084,.038,pen);
   line([-.537,height+.065,'Q',-.205,height-.298,.053,height-.016,.583,1.229],pen,.032,null,S(18.1,18.39,t));
 }else{
    const angle=.079+nod*.84-(i===1?.166*flowerHit(t):0)+.99*a.peck+brace*(-.147+.424*windLift(t));
    const h=mix(headY,1.932+1.143*windLift(t)-1.179*sin(angle)-.045,brace),neckX=mix(headX-back*.58,branch-X(1,t)-1.142*cos(angle),brace),fill=i===1?'#fffbef':'#f4ecd3',scarf=i===1?'#e44737':'#10777a';
    for(let k=0;k<2;k++){let tt=t-.11*k, tip=-.95-.17*k,dy=.07*sin(tt*7)+.08*k;line([.04,height+.37,'C',-.49,height+.29,-.51,height+.62+dy,tip,height+.4+dy,tip+.1,height+.3+dy,tip-.03,height+.22+dy,'Q',-.55,height+.41,-.03,height+.222,'Z'],pen,i===1?.022:0,k?scarf:'#f0803d')}
    line([-.64,height+.137,-1.018,height+.292,-.88,height-.03,-.549,height-.218],pen,w,i===2?'#1f4e5b':white);
    line([-.793,height+.193,'C',-.454,height+.279,-.14,height+.532,.257,height+.217,'Q',.589,height-.148,.105,height-.352,'Q',-.578,height-.521,-.793,height+.193],pen,w,white);
    if(i===2){line([-.75,height+.098,-.228,height-.21,.306,height-.216,-.102,height-.401,-.48,height-.303],null,0,'#dccab4');line([-.9,height+.241,-.73,height+.089,-.427,height+.25],null,0,'#355e66')}
    line([.018,height+.207,'C',.17,height+.51,neckX-.302,h-.121,neckX-.175,h+.047,neckX+.145,h-.038,'C',neckX+.104,h-.174,.481,height+.241,.311,height-.139],pen,w,white);
    line([-.025,height+.276,.024,height+.394,'Q',.181,height+.285,.381,height+.341,.38,height+.228,'Q',.162,height+.142,-.025,height+.276],pen,.023,scarf);
    c.save();c.translate(neckX,h);c.scale(1-2*back,1);c.rotate(angle);
    if(i===2){line([-.167,.037,-.437,.223,-.195,.197,-.314,.362,.083,.215,.158,.023],pen,.016,'#f9ebcb')}
    oval(0,0,.295,.276,white,pen,w);
    line([.067,-.043,'Q',.19,-.549,.679,-.393,'Q',1.036,-.291,1.18,-.06,.173,.005,'Z'],pen,w,red);
    if(i===2)line([.146,-.118,'Q',.44,-.519,.95,-.23,.675,-.154],null,0,'#c95838');
    line([.147,.058,'C',.403,.077,1.13,.041,1.206,-.039,'Q',1.24,-.083,1.155,-.127,1.104,-.08,.209,-.072,'Q',.049,-.07,.147,.058],pen,w,yellow);
    line([.283,.011,.378,.002],'#ae592b',.021);
    if(i===2)line([.264,.051,.636,.028,1.139,-.032,.684,-.009,.315,-.005],null,0,'#ffe581');
    let blink=1-.946*max(bell(t,31.81,.07),bell(t,36.64,.068),bell(t,38.58,.082),bell(t,44.77,.078),bell(t,52.49,.107),bell(t,117.68+.18*i,.08),bell(t,124.13-i,.094));
    oval(.059,.079,.053,.067*blink,ink);if(blink>.49)dot(.078,.099,.015,'#fff');oval(-.082,-.034,.067,.038,'#f7ac81');
    line([-.054,.183,.067,.173],pen,.019);
    if(i===1){line([-.178,.212,'Q',-.317,.209,-.368,.315,'Q',-.297,.28,-.213,.302,'Q',-.248,.338,-.185,.392,'Q',-.149,.308,-.064,.264],pen,.028,white)}
    else{
     line([-.334,.17,-.247,.376,.006,.446,.216,.345,.283,.221,'Z'],pen,.019,'#d27a32');line([-.335,.2,-.268,.305,.218,.3,.268,.208],null,0,'#1f6767');line([-.453,.167,-.357,.231,.259,.238,.423,.178,.225,.142,-.354,.13,'Z'],pen,.021,'#eeac4e');
     line([-.248,.346,-.165,.408,.01,.424,-.096,.33],null,0,'#ffc766');
    }
    if(i===1&&t>35.61&&t<38.54)leaf(1.15,-.033,.8+.36*sin(13*t),.216,'#ec4b58');
    c.restore();
    if(i===1&&t>44.12&&t<45.58){
     const stretch=wing;line([-.216,height+.009,-.55-.361*stretch,height+.092-.121*stretch],pen,.098);line([-.216,height+.009,-.55-.361*stretch,height+.092-.121*stretch],white,.062)
    }
    c.save();c.translate(-.234,height+.029);c.rotate(.092*sin(pedal-1)*a.speed+.29*wing);
    if(i===1){line([.256,.054,'C',.128,.38,-.308,.169,-.603,.016,'Q',-.516,-.106,-.43,-.118,'Q',-.392,-.228,-.241,-.174,'Q',-.077,-.308,.235,-.066,'Z'],pen,.029,'#f6efdf');line([.113,-.113,.324,-.176,.853,-.274+wing*.24],pen,.061);line([.131,-.105,.311,-.168,.851,-.266+wing*.24],white,.027)}
    else{for(let k=0;k<4;k++){const d=k*.08;line([.23,.094,-.163,.212-d,-.736+d*1.38,.079-d,-.437+d,-.044-d,.134,-.183+d*.4],pen,.012,['#2e555f','#56808a','#b9c7b7','#fffbdf'][k])}line([.057,.046,.22,.132,.612,-.09,.852,-.245+wing*.26,.423,-.169,.195,-.103,'Z'],pen,.023,'#f9f0d4')}
    c.restore();
 }
 }
}
const sqrt2=Math.hypot;
function flatTree(x,y,h,k,t,layer=0){
 c.save();c.translate(x,y);c.scale(h,h);let co=['#77bdaa','#f4ae61','#469988','#e97e55','#9bba69'][k%5];if(layer===1)co=['#92c3ac','#7eb6a5','#cada9e'][k%3];
 const sway=sin(t*1.94+k)*.009;c.rotate(sway);
 if(k%3===0){oval(0,.69,.246,.392,co);oval(-.183,.601,.183,.226,co);oval(.167,.599,.13,.226,co)}
 else if(k%3===1)oval(0,.666,.298,.315,co);
 else line([-.296,.41,-.166,.674,-.219,.674,0,1.13,.219,.66,.155,.66,.326,.41],null,0,co);
 line([0,0,0,.76],'#6a5744',.026);line([-.116,.656,0,.498,.154,.627],'#6a5744',.016);
 if(layer===2){for(let j=0;j<8;j++)leaf(hash(j+k)*.323-.163,.507+hash(80+k+j)*.343,hash(15+j)*tau,.117,j%3?'#c5d778':'#f9ce74')}
 c.restore()
}
function cloud(x,y,s,f){c.save();c.translate(x,y);c.scale(s,s);line([-.95,0,'C',-.957,.26,-.822,.31,-.57,.297,'C',-.49,.832,.36,.94,.453,.313,'C',.711,.48,.984,.277,1,0,'Z'],null,0,f);c.restore()}
function bg(t,d){
 const v=S(28.46,34.75,t),paperCut=S(42,49,t),x=d.x,w=d.width;
 c.save();c.globalAlpha=v; box(x-12,-7,24,18,'#fcecd1');box(x-12,.294,24,11,'#bde3e1');
 c.globalAlpha=v*paperCut;box(x-12,.37,24,11,'#93ccce');
 c.globalAlpha=v;dot(x+w*.297,2.79+.49*paperCut,.432,'#ffe795');
 for(let k=-2;k<=3;k++){let xx=x+k*3.49-((x*.081+t*.043)%3.49);cloud(xx,2.45+hash(k+Math.floor((x*.081+t*.043)/3.49))*.86,.53+hash(k+31+Math.floor((x*.081+t*.043)/3.49))*.402,'#fff8e2')}
 c.globalAlpha=v*paperCut;
 for(let layer=0;layer<3;layer++){
 let f=['#8cb3b4','#6eaaa5','#509c90'][layer],speed=[.091,.152,.26][layer],start=Math.floor(x*speed/2.67);
 for(let k=start-4;k<start+5;k++){let xx=k*2.67+x*(1-speed),h=.88+hash(k+33*layer)*1.24+(.46-layer*.197);line([xx-2.23,.65,xx-.591,h-.303,xx-.227,h+.112,xx+.081,h,xx+.344,h-.22,xx+.989,h-.246,xx+2.48,.65],null,0,f);if(!layer)line([xx-.638,h-.331,xx-.232,h+.111,xx+.081,h,xx+.34,h-.219,xx,h-.16,xx-.17,h-.225,xx-.307,h-.084],null,0,'#ffefce')}
 }
 c.globalAlpha=v;box(x-9,.169,18,.526,'#aad174');c.globalAlpha=v*paperCut;
 box(x-9,.28,18,.557,'#57acac');for(let k=0;k<40;k++){let u=(hash(k)*16+t*.135-x*.316)%16;u=(u+16)%16;box(x-8+u,.34+hash(k+15)*.449,.1+hash(k+32)*.613,.013,k%3?'#a1d6bc':'#ffe297')}
 for(let k=-3;k<5;k++){let p=Math.floor(x*.482/2.45)+k;flatTree(p*2.45+x*.518,.767,.693+hash(55+p)*.64,Math.abs(p+20),t,1)}
 c.globalAlpha=v;box(x-10,-2,20,2.322,'#aad176');c.globalAlpha=v*paperCut;box(x-10,-2,20,2.28,'#719855');
 for(let k=Math.floor((x-9)*.81/3.18);k<Math.ceil((x+11)*.81/3.18);k++){
  let xx=k*3.18+x*.19,sz=2.05+hash(49+k)*1.47; if(abs(k*3.18-.81*branch)<1.85||abs(k*3.18-.81*bloom)<1)continue;
  c.globalAlpha=v;flatTree(xx,.18,sz,Math.abs(10+k),t,k>8?2:0)
 }
 c.globalAlpha=v;for(let j=0;j<52;j++){let k=Math.floor(x*3.02)-26+j,xx=k/3.02,yy=.215+hash(k+7)*.057;leaf(xx,yy,1.25+hash(k)*1.32,.125+hash(k+5)*.151,k%2?'#69954e':'#88b15f');if(k%4===0)dot(xx,yy+.223,.046,'#fff1ad')}
 c.restore();
}
function branchDraw(t){
 let b=windLift(t),by=1.932+1.143*b;
 c.save();c.translate(branch,0);
 line([2.147,.165,2.191,2.127,2.023,3.35,2.34,4.91],'#5c4935',.24);
 line([2.11,2.14,3.1,3.14],'#68553e',.116);
 for(let h=0;h<9;h++)oval(2.06+cos(6.87*h)*1.33,3.97+.47*sin(6.87*h),.762,.731,h%2?'#408977':'#519979');
 line([2.115,3.313,'Q',1.117,by+.288,0,by,-.522,by+.057],'#694932',.105);
 line([1.716,3.189+(by-2.9)*.3,1.07,by+.35,.363,by+.081,.016,by+.018],'#af7549',.029);
 for(let i=0;i<11;i++){let u=i/11,xx=1.95*u-.438;let yy=by+.058+(3.27-by)*max(xx/2.12,0)**1.55;
  leaf(xx,yy,i%2?1.17:-.52,.44+hash(i)*.241,['#247b67','#77a149','#beb83c','#548e52'][i%4],true)}
 c.restore();
 if(t>46.2)for(let n=0;n<22;n++){let v=t-46.2-hash(n)*.73;if(v<=0)continue;let s=.11+hash(n+5)*.29;leaf(branch+hash(n)*2.4-.7+sin(v*4+n)*v*.447+(hash(n+15)-.42)*v*2,2.966+hash(n+8)*.209-v*(.714+hash(n)*.78),v*3+n,s*(1+v*hash(n)*.36),['#d56b32','#dea035','#79a54d'][n%3],true)}
}
export function paint(ctx,w,h,t,d,onlyBird=false){
 silhouette(ctx); c.setTransform(1,0,0,1,0,0);box(0,0,w,h,paper);let unit=w/d.width;c.setTransform(unit,0,0,-unit,w*.5-d.x*unit,h*.5+d.y*unit);
 if(t>27.92&&!onlyBird)bg(t,d);
 if(t>21.5&&!onlyBird){let x0=X(0,t),en=x0+mix(-.72,1.655,S(21.51,22.68,t))+5.7*S(24.14,26.48,t),st=X(0,21.51)-.72;
  const grow=S(27.92,32.66,t);if(grow>0){box(d.x-10,-.2*grow,20,.421*grow,'#f6c67f');box(d.x-10,-.172*grow,20,.363*grow,'#ffe0a1');for(let k=Math.floor(d.x)-8;k<d.x+10;k++)box(k,-.156*grow,.532,.023*grow,'#fffcce')}
  if(t<32.6){c.save();c.globalAlpha=1-S(28.83,32.5,t);line([st,0,en-.264,0,'Q',en-.065,-.002,en,bend(t)*.293],'#25272c',.031);c.restore()}
 }
 if(t>=33&&t<=40){
  let hit=flowerHit(t),s=(t-35.74)*14,ax=bloom+.19*hit+.094*sin(s)*bell(t,36.05,.31),ay=1.582-.19*hit;
  line([bloom-.027,.08,'Q',bloom-.138,.98,ax,ay],'#326652',.046);leaf(bloom-.08,.53,.66,.565,'#387e59',true);leaf(bloom-.069,.762,2.61,.448,'#477d52',true);
  for(let k=0;k<7;k++){if(t>35.61&&k===3)continue;let a=k*tau/7+hit*.53;oval(ax+.185*cos(a),ay+.185*sin(a),.177,.105,k%2?'#ef5262':'#ff7562',null,0,a)}
  dot(ax,ay,.141,'#ffca4a');dot(ax-.039,ay+.036,.035,'#fff29b');
 }
 if(t>37.4&&t<49.7)branchDraw(t);
 if(t>36.9&&t<41.56){
 let coords=[];for(let k=-30;k<=30;k++){let x=bump+k*.061;coords.push(x,.19+rise(x))}
 line([...coords,bump+1.83,.033,bump-1.83,.033],null,0,'#ffe0a1');line(coords,'#f6c67f',.037)
 }
 if(t>45){c.save();c.globalAlpha=S(45,46.72,t);for(let k=Math.floor(d.x*2)-22;k<d.x*2+22;k++){let xx=k/2;for(let i=0;i<3;i++){let h=.33+.51*hash(k*5+i),sw=.19*sin(t*3.2+k)+gust(t)*.68;let bx=xx+(.132*i-.078)-sw*.46;line([xx,.21,'Q',xx,.51,bx,.18+h*(1-sw*.182)],'#56783e',.022);oval(bx,.18+h*(1-sw*.182),.035,.128,'#935737',null,0,sw-.27)}}c.restore()}
 for(let i=0;i<3;i++)if(ride(i,t)){
  let r=rig(i,t);if(abs(r.x-d.x)>d.width/2+2.51)continue;c.save();c.translate(r.x,r.dy+(i===1?.064*S(40.45,42.08,t):i===2?-.059:0));c.rotate(r.pitch);
  if(i===2){oval(0,-.012,1.29,.089,'#5436303b');c.shadowColor='#4b2b242b';c.shadowBlur=w*.003;c.shadowOffsetX=w*.002;c.shadowOffsetY=w*.003}
  bird2(c,i,t);c.restore()
 }
 if(t>43.63&&t<44.696){
  const u=W(43.631,44.112,44.324,44.695,t),r1=X(1,t),r2=X(2,t),mid=(r1+r2)*.5-.19,h=1.137+.054*sin((t-44.32)*7),near=[mix(r1-.652,mid,u),mix(1.528,h,u)],rear=[mix(r2+.451,mid,u),mix(1.234,h,u)];
  if(u>0){
   line([r1-.291,1.542,...near],'#253746',.105);line([r1-.291,1.542,...near],'#fff8e8',.064);
   line([r2+.073,1.362,...rear],'#223f48',.113);line([r2+.073,1.362,...rear],'#ece9d7',.077);
   if(u>.98){for(let k=0;k<3;k++){let a=pi*.24+k*.272;line([mid+.113*cos(a),h+.108*sin(a),mid+.154*cos(a),h+.177*sin(a)],'#fff4c3',.022)}}
  }
 }
 if(t>38.53&&t<40.5){let v=t-38.53;leaf(X(1,t)+1.573-1.74*v,2.34+1.87*v-1.26*v*v,.77+v*9,.245,'#e74348')}
 if(t>48&&t<=55.95){c.save();c.globalAlpha=S(48,49.45,t);let q=gust(t);for(let j=0;j<15;j++){let x=d.x+7-((t*1.3+hash(j)*14+q*1.6)%14),y=hash(j+5)*3.1+.347+.176*sin(t*4+j);leaf(x,y,t*4+j,.075+hash(j+6)*.18,['#df8640','#e3ab37','#6b953e'][j%3])}
 let u=S(51.31,52.44,t),v=S(52.87,54.32,t);leaf(X(2,t)+mix(5.41,.161,u)-v*8.77,2.082+.285*sin((t-52.38)*4)*(1-u)+v*.26, .97-.834*u+3.53*v,.87+v*3.1,'#d97731',true);
 for(let k=Math.floor(d.x*1.42/3.1)-4;k<d.x*1.42/3.1+4;k++){let xx=k*3.1-d.x*.42;for(let n=0;n<9;n++)leaf(xx,-.95+hash(n)*.19,.71+n*.23+q*.37,.8+hash(k+n)*.51,['#315e50','#477953','#5b8849'][n%3],true)}c.restore()}
}

