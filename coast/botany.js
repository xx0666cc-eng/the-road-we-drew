import * as T from 'three';
import {group} from './geo.js';
import {pi,tau,sin,cos,abs,min,max,clamp,S,W,bell,hash,mix,curve,gust} from './time.js';
import {Stonework,paint,standard,plaster} from './sculpt.js';
import {maps} from './surfaces.js';
const grass=[0xb0a466,0x745c39,0xb69451,0x77804c,0x7b8857,0x485636,0xbca877,0x76824d,0x62653d];
const sage=[0x596438,0x4a5d36,0x6b723e,0x8a915e,0x495335,0x677449,0x596438];
const pine=[0x253b29,0x435232,0x475632,0x59673e,0x273727,0x414927];
const blossom=[0xedd5a3,0xf3efe2,0xb87741,0x997598,0xb16040,0xcfa647,0xf3ecd6];
const stem=0x576340;
function blade(a,x,y,z,dx,h,dz,w,c,tilt,weight=1){
 let f=sin(tilt)*w,k=cos(tilt)*w,u=x+dx*.31,v=z+dz*.29,t=y+h*.622;
 a.quad([x-f,y,z-k],[x+f,y,z+k],[u+f*.63,t,v+k*.63],[u-f*.63,t,v-k*.63],c,.39,.43,.76,.82,h*weight*.34);
 let n=a.p.length/3,C=paint(c);a.vert([u+f*.63,t,v+k*.63],C,.76,h*weight*.34);a.vert([u-f*.63,t,v-k*.63],C,.82,h*weight*.34);a.vert([x+dx,y+h,z+dz],C,1.23,h*weight);a.idx.push(n,n+1,n+2)
}
function petal(a,x,y,z,dx,dy,dz,w,rot,C,bend=.014,strength=.14){
 let h=w*cos(rot),k=w*sin(rot),px=x+dx*.61,py=y+dy*.631,pz=z+dz*.52;
 let n=a.p.length/3,c=paint(C);
 a.vert([x,y,z],c,.57,strength);
 a.vert([px-h,py+bend,pz+k],c,.918,strength);a.vert([px+h,py-bend,pz-k],c,.87,strength);
 a.vert([px,py+.006,pz+.008],c,1.048,strength);
 a.vert([x+dx,y+dy,z+dz],c,1.101,strength);
 a.idx.push(n,n+1,n+3,n,n+3,n+2,n+1,n+4,n+3,n+3,n+4,n+2)
}
function floret(a,x,y,z,r,q,c){
 const petals=q%3===1?6:9;
 for(let k=0;k<petals;k++){
  let u=k*tau/petals+q*1.468,w=r*(.8+.422*hash(k+q));
  petal(a,x,y,z,w*cos(u),w*.612*sin(u)+r*.15,w*.63*sin(u),r*.237,u+pi/2,c,.0038,y*.783)
 }
 for(let k=0;k<4;k++)a.tri([x-.01,y,z],[x+.009,y,z],[x,y+.009,z+.011],0xd09b46)
}
function olive(a,b,x,y,z,h,k,marine=false){
 let rnd=t=>hash((672*k+t)*1.383),palette=marine?pine:sage;
 let q=x+(.36*rnd(0)-.18)*h;
 let p0=[x,y,z],p=[x+.087*h,y+.289*h,z-.07*h],pt=[q,y+.573*h,z];
 a.pole(p0,p,h*.046,.031*h,0x554533,8);a.pole(p,pt,.031*h,.013*h,0x514535,7);
 for(let j=0;j<9;j++){
  let phase=j*2.3993+1.21*k,reach=(.189+.123*rnd(j+5))*h,tip=[q+reach*cos(phase),y+(.573+.253*rnd(j+8))*h,z+.781*reach*sin(phase)];
  let b0=j<3?p:pt;
  let joint=[mix(b0[0],tip[0],.446),mix(b0[1],tip[1],.61),mix(b0[2],tip[2],.39)];
  a.pole(b0,joint,.019*h,.011*h,0x614e39,6);a.pole(joint,tip,.011*h,.005*h,0x6a563d,5);
  for(let l=0;l<11;l++){
   let tag=k*932+j*334+l*12,az=tag*3.826,scale=h*(.045+.114*hash(tag+1)),xx=tip[0]+cos(az)*scale,yy=tip[1]+(.156*hash(tag+5)-.064)*h,zz=tip[2]+sin(az)*scale;
   a.pole(tip,[xx,yy,zz],.006*h,.002*h,0x594934,4);
   for(let n=0;n<38;n++){
    let id=tag*112+n,rot=n*2.39+.23*tag,r=Math.sqrt(hash(id+5))*.107*h;
    let X=xx+cos(rot)*r,Y=yy+(.143*hash(id*13+1)-.068)*h,Z=zz+sin(rot)*r;
    let c=paint(palette[id%palette.length],.583+.398*hash(id+326)+.356*clamp((Y-y)/h));
    let u=rot+hash(n+tag)*1.083,v=(.037+.041*hash(n*113+tag*5))*h,g=(hash(id+69)-.38)*v;
    petal(b,X,Y,Z,v*cos(u),g,v*sin(u),v*.268,u+1.561,c,v*.189,.057*(Y-y))
   }
  }
 }
}
export function headlandPlants(parent){
 let zones=[],now={value:0},blow={value:0};
 const leaves=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.783});
 leaves.onBeforeCompile=s=>{Object.assign(s.uniforms,{now,blow});
  s.vertexShader='attribute float weight;uniform float now,blow;varying float wt;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    vec3 transformed=position;wt=weight;
    float breeze=sin(position.x*2.05+position.z*1.37+now*2.84)+.451*sin(position.x*6.3+now*6.11);
    float lean=.089*breeze+blow*(.42+.112*sin(position.x*2.+now*4.1));
    transformed.x-=lean*weight;transformed.y-=lean*lean*.26*weight;
    transformed.z+=.052*sin(now*4.+position.x)*weight;`);
  s.fragmentShader='varying float wt;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float back=1.-abs(dot(normalize(vViewPosition),normal));
   outgoingLight+=diffuseColor.rgb*(.216+.574*back)*vec3(1.,.733,.334)*smoothstep(.015,.34,wt);
   #include <opaque_fragment>`)
 };leaves.customProgramCacheKey=()=>'sea-breeze';
 const bark=plaster(maps.basalt);
 for(let z=0;z<23;z++){
   let xc=83+z*7,root=group(parent),d=new Stonework(),a=new Stonework();
   for(let i=0;i<(xc>146?239:166);i++){
     let n=(z+11)*771+i*17,rnd=k=>hash(n+k*14.671);
     let x=xc+(rnd(0)-.5)*7,side=i%2?-1:1;
     if(x<82.7||x>163.9&&x<172||x>177.6&&x<190.5&&side===-1&&rnd(91)>.28)continue;
     if(side>0&&rnd(7)<.097)continue;
     let bank=2.183+1.065*S(173,187,x)+.931*rnd(1),Z=side*bank,y=-.061;
     let vigor=.57+.256*sin(x*1.63)+.198*sin(x*3.57+Z*4.4);
     let H=(.27+.619*rnd(3))*vigor*(side===1?.572:1.09);
     if(x>145)H*=1.13;
     for(let j=0;j<12;j++){
       let q=n*5+j*431,l=hash(q+33)*tau,w=.004+.011*hash(q+7),h=H*(.493+.689*hash(q+3));
       let s=h*(.248+.533*hash(q+19)),xx=x+.081*cos(l),zz=Z+.072*sin(l),dx=cos(l)*s,dz=sin(l)*s;
       blade(d,xx,y,zz,dx,h,dz,w,grass[q%9],l+1.333);
       if(j%5===0&&i%3===0){
        let tilt=dx*.56,rise=h*1.33;blade(d,x,y,Z,tilt,rise,dz*.48,.0042,0xa2925f,1.136);
        for(let v=0;v<5;v++){
          let f=1-v*.043;petal(d,x+tilt*f,y+rise*f,Z+dz*.48*f,.025*cos(v*3.02),.062,.021*sin(v),.009,v,0xbd9e64,.004,h*f)
        }
       }
     }
     if(i%5===0){
       let height=H*1.16,dx=.093*sin(i),dz=.063*cos(n);
       blade(d,x,y,Z,dx,height,dz,.006,0x486035,1.24);
       floret(d,x+dx,y+height,Z+dz,.036+.037*rnd(16),n,blossom[(Math.floor(x*1.86)+z)%7]);
       for(let k=0;k<5;k++)petal(d,x+dx*.48,y+height*(.36+.061*k),Z,.102*cos(k*2.44),.023,.127*sin(k*2.44),.023,k,sage[n%7],.017,height*.43)
     }
     if(i%7===1){
       for(let j=0;j<44;j++){
        let q=randNum(n+317*j),u=2.39*j,h=H*(.27+.616*q),r=(.042+.177*hash(n+j))*cos(j*.365);
        petal(d,x+r*cos(u),y+h*.37,Z+r*sin(u),.169*cos(u),.049+h*.616,.146*sin(u),.026,u+1.57,sage[(n+j)%7],.031,h*.34)
       }
     }
   }
   if(d.p.length){d.flush(root,leaves,false);zones.push([root,xc,16])}
 }
 function randNum(n){return hash(n*5.136)}
 // Sea thrift, banks of mastic and fennel on the far side of the return paths.
 let grove=group(parent),foliage=new Stonework();
 for(let j=0;j<633;j++){
   let x=175.97+21.12*hash(410+j),z=-4.06-6.852*hash(36*j+158);
   if(x<185&&z>-8.02||x>195&&z< -7.4)continue;
   let h=.1+.55*hash(640+j)**2,y=-.216;
   for(let k=0;k<29;k++){
     let i=71*j+k+464,az=i*2.399,r=.361*Math.sqrt(hash(i)),X=x+r*cos(az),Z=z+r*sin(az),H=h*(.69+.624*hash(i+46));
     let c=paint(sage[i%7],.73+.44*hash(i*3));
     petal(foliage,X,y,Z,.127*cos(az),H+.105,.149*sin(az),.043,az+.64,c,.063,H*.42);
     blade(foliage,X,y,Z,.121*sin(az),H+.29,.16*cos(az),.014,grass[i%9],az);
     if(k%19===1&&j%3===1)floret(foliage,X+.121*sin(az),y+H+.29,Z+.16*cos(az),.049,i,blossom[j%7])
   }
 }
 foliage.flush(grove,leaves,true);
 // Scatter low thorny, broad-leaf cushions between the clumps of finer grass.
 for(let batchId=0;batchId<6;batchId++){
  let d=new Stonework(),o=group(parent),xc=147+14*batchId;
  for(let j=0;j<82;j++){
   let n=batchId*277+j,x=xc-7+14*hash(n+104),s=j%2?1:-1;
   if(x>163.87&&x<172.12||s<0&&x>174.2&&x<190.25)continue;
   let z=s*(2.64+1.065*S(173,187,x)+.346*hash(n+57)),r=.084+.271*hash(n+3)**2;
   for(let k=0;k<91;k++){
     let i=91*n+k,u=i*2.39996,rv=Math.sqrt(hash(i+6)),h=r*Math.sqrt(1.-rv*rv),v=r*rv;
     let col=paint(sage[i%7],.669+.46*hash(i*42)+.31*h);
     let X=x+v*cos(u)*1.46,Z=z+v*sin(u),Y=.74*h-.035;
     petal(d,X,Y,Z,(.024+.22*r)*cos(u),.051+.23*r,(.027+.18*r)*sin(u),.016+.056*r,u+1.37,col,.015,.17);
     if(k%14===0&&j%4===1)floret(d,X,Y+.112,Z,.035+.017*hash(12*i),n,blossom[n%7])
   }
  }
  if(d.p.length){d.flush(o,leaves,true);zones.push([o,xc,24])}
 }
 for(let [j,tuple]of [[86.45,-3.831,3.876],[94.82,-4.19,4.067],[98.4,-5.43,3.16],[105.42,-3.681,3.68],[110.73,-4.61,2.95],[120.71,-4.093,4.61],[126.24,-3.943,3.091],[133.38,-4.122,3.159],[141.07,-4.21,4.411],[144.56,-3.551,2.81],[184.31,-11.74,3.193],[191.91,-10.91,3.765],[197.164,-9.716,3.147],[213.06,-4.331,2.161]].entries()){
    let [x,z,h]=tuple,root=group(parent),a=new Stonework(),b=new Stonework();
    olive(a,b,x,-.135,z,h,j+198,x>145);
    a.flush(root,bark,true);b.flush(root,leaves,true);zones.push([root,x,22])
 }
 return (t,d)=>{grove.visible=t>=110.14;now.value=t;blow.value=gust(t-.076);for(let [p,x,r] of zones)p.visible=abs(x-d.x)<r&&!(x>=184&&x<198&&r===22&&t<110.14)}
}

