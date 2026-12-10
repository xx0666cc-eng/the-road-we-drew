import * as T from 'three';
import {V,group,mesh,mat,box,rod,ball,halo,lit,batch} from './geo.js';
import {pi,tau,sin,cos,abs,min,max,clamp,S,W,hash,mix,curve} from './time.js';
import {maps} from './surfaces.js';
import {Stonework,paint,standard,plaster} from './sculpt.js';
export const stacks=[[145.4,-19.6,7.2,3.24],[151.27,-13.4,1.9,1.06],[154.71,-24.2,4.84,1.65],[161.1,-15.1,1.11,-1.84],[167.62,-11.85,2.42,-1.17],[179.77,-23.3,2.33,-.52],[183.58,-14.15,1.04,-1.58],[193.85,-35.34,8.7,2.471],[198.23,-31.42,5.81,1.797],[207.343,-21.76,3.79,1.246],[216.04,-14.14,1.411,.251],[222.2,-9.35,2.6,.631],[234.73,-31.4,8.7,4.67],[237.8,-20.1,3.79,1.911]];
function crag(o,a,b,r,height,seed,material,base=-5.54,k=1){
 let pos=[],uv=[],index=[],colors=[];
 let N=k===1?62:27,H=k===1?24:10;
 let gray=new T.Color(0xb1adb0),noise=p=>hash(p+seed*381);
 let h=height-base;
 for(let j=0;j<H+1;j++){
   let u=j/H,band=1-.014*(j%4)-.039*sin(j*1.8+seed*.3)+.027*sin(j*.9);
   for(let i=0;i<=N;i++){
     let v=i/N,t=tau*v,p=i%N;
     let y=base+u*h;
     let br=1+ .172*sin(t*3.0+seed*1.341)+.075*sin(7*t+seed)+.077*sin(t*15+seed*.18)+.08*noise(101*p+181)+.044*noise(51*j+p)+.121*sin(t*2+seed*.43);
     let taper=(1- .176*u-.249*S(.59,1,u))*(j===H?.872:1);
     let rad=br*band*taper*r,w=sin(t)*rad,z=b+.764*w+.197*r*(1.-u),x=a+cos(t)*rad+r*.177*u;
     y+=(.145*cos(t+.37*seed)+.058*sin(t*4+1.144*seed)+.046*noise(p+23)+.02*noise(p+3*j))*min(r,3.81)*(.091+.909*u);
     y+=.028*r*sin(j*.783+t*3.1)+.089*noise(p*131+j);
     pos.push(x,y,z);uv.push(v*r*1.79+.163*seed+u*.124,.224*y+.143*sin(t+.7*seed)+.6*seed);
     let edge=.672+.25*u+.131*noise(p*7+19)-.16*(j%5===0?1:0);
     let wet=.396+.612*S(-3.47,-2.27,y);
     colors.push(.919*edge*wet,.851*edge*wet,.834*edge*wet);
     if(i<N&&j<H){let n=j*(N+1)+i;index.push(n,n+N+1,n+1,n+1,n+N+1,n+N+2)}
   }
 }
 let n=pos.length/3;pos.push(a+.126*r,height+.22,b);uv.push(.5,.5);colors.push(.76,.751,.641);
 for(let i=0;i<N;i++){let t=H*(N+1)+i;index.push(t,n,t+1)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();
 let m=mesh(o,g,material);m.castShadow=false;return m
}
// One mesh ties the shoulder, top strata and the undercut face of the cliff together.
function margin(o,from,to,side,dist,seed,m){
 let points=[],uv=[],idx=[],colors=[],N=Math.ceil((to-from)*9.1),R=31;
 for(let j=0;j<=R;j++)for(let k=0;k<=N;k++){
   let s=max(0,(j-6)/(R-6)),x=mix(from,to,k/N),p=x*1.39+seed;
   let crack=.21*sin(p*2.83)+.139*sin(p*5.22)+.341*sin(p*.981)+.088*sin(p*14.3);
   let w=2.16+1.065*S(173,187,x);
   let rag=.14*sin(p*.391)+.094*hash(k+31.71*seed)+.197*crack;
   let edge=w+1.038+rag;
   let dz=mix(w-.33,edge,min(1,j/6));
   let y=-.021+(.067*sin(p*1.53)+.134*hash(k*4+j*.763)-.066+.038*sin(p*10.1))*S(0,4,j);
   if(j>6){
      dz=edge+crack*s+.311*sin(p*.47)*s+.341*sin(s*3.2)+s*(.731+.239*sin(4*p)+.141*cos(p));
      dz+=(.157*sin(j*1.761+sin(p*.32))+.143*hash(k+j*7))*S(0,.19,s);
      y=-.064-5.531*s+(.119*sin(.73*p)+.081*sin(x*2.89)+.066*hash(k+3*j))*S(0,.17,s);
   }
   let X=x+.079*sin(p*1.79+j)*s*.5+.105*s*sin(p+6*s);
   points.push(X,y,side*dz);
   uv.push(.302*x,.29*y+.033*sin(p*.51)+(j<=6?dz*.346:(edge*(1.-S(6,18,j))+(w+1.006)*S(6,18,j))*.346));
   let b=.731+.162*sin(p*6)+.149*hash(k+j*17)-.226*(j%4===0&&j>=8?1:0);
   if(j<=6){b=.96+.638*hash(k*23.637+j*.62);colors.push(1.14*b,1.056*b,.832*b)}
   else colors.push(b,b*.946,b*.911);
   if(k<N&&j<R){let n=j*(N+1)+k;idx.push(n,n+1,n+N+1,n+1,n+N+2,n+N+1)}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();mesh(o,g,m).castShadow=false
}
export function geology(scene){
 let material=new T.MeshStandardMaterial({vertexColors:true,map:maps.basalt,bumpMap:maps.basalt,bumpScale:.048,side:T.DoubleSide,roughness:.847,color:0xe0d4c9});
 let zones=[];
 for(let i=0;i<stacks.length;i++){
  let [x,z,r,h]=stacks[i],root=group(scene);
  crag(root,x,z,r,h,i*43+11,material);
  for(let k=0;k<16;k++){
    let u=tau*k/16+hash(i+k);
    let f=.164+.257*hash(k*7+i*99);
    crag(root,x+.822*r*cos(u),z+.511*r*sin(u),f*r,h-.467+.628*hash(121+i+k)-2.42*hash(39*k+i),i*665+k+8,material,-5.69,2)
  }
  zones.push({root,x,range:72})
 }
 for(let sign of [-1,1])for(let [i,[a,b,z]] of [[82.5,148,3.25],[148,164,3.21],[172,252,4.15]].entries()){
  let root=group(scene);margin(root,a,b,sign,z,112+i*17+sign,material);zones.push({root,x:(a+b)*.5,range:(b-a)*.5+33})
 }
 // Four broken silhouettes, each at a different depth. The haze is evaluated by the camera.
 for(let r=0;r<4;r++){
  let p=[],idx=[],c=[],uv=[],N=796,H=16;
  let A=paint([0x635f5c,0x7b7575,0x988e8b,0xada49b][r]);
  const rng=n=>hash(n+r*384.29);
  for(let j=0;j<=H;j++)for(let i=0;i<=N;i++){
   let x=2+i*.479,v=j/H,z=-53-13.417*r+6.17*sin(i*.026+r*7.88)-.611*j;
   let hp=1.83+1.77*r+2.69*sin(x*.081+2.71*r)+1.58*sin(x*.17+3.71*r)+.96*sin(x*.31+r*.78);
   let relief=.326*sin(x*.63+2.54*r)+.311*sin(.862*x)+.137*sin(2.37*x+r)+.083*sin(5.68*x)+.19*rng(i);
   let cut=1.-.42*W(132,153,202,226,x);let ht=hp*cut-.89+relief;
   let cliff=Math.pow(1.-Math.abs(sin(x*.437+.381*j+r*2.54)),2.);
   let folds=sin(x*.841+r+.078*j)+.36*sin(1.789*x+.366*j+2.5*r)+.191*cos(x*3.621+j*.318);
   p.push(x+.173*sin(i*.344+j*.28),mix(-7.,ht,v)+.27*folds+.052*rng(i*3.13+j),z+2.31*sin(i*.121)+1.55*folds+cliff*.746);
   uv.push(x*.105,j*.066+.027*sin(x));
   let f=.553+.235*rng(i+54*j)+.239*v+.251*folds+.128*cliff;
   c.push(A.r*f,A.g*f,A.b*f);
   if(j<H&&i<N){let n=j*(N+1)+i;idx.push(n,n+1,n+N+1,n+1,n+N+2,n+N+1)}
  }
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  let m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:maps.basalt});
  m.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 bluff;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbluff=position;');
    s.fragmentShader='varying vec3 bluff;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
     float down=exp(-max(0.,bluff.y+3.)*.143);
     float pale=.087+.029*sin(bluff.x*.148);
     outgoingLight+=diffuseColor.rgb*(.86+.67*down);
     outgoingLight+=vec3(.224,.172,.132)*(down*.861+pale);
     #include <opaque_fragment>`)
  };
  let o=mesh(scene,g,m);o.castShadow=false
 }
 return (t,d)=>{for(let obj of zones)obj.root.visible=abs(obj.x-d.x)<obj.range}
}

