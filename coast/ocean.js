import * as T from 'three';
import {V,group,mesh,mat,box,rod,stain,halo,ball,batch} from './geo.js';
import {pi,tau,sin,cos,abs,min,max,clamp,S,W,hash,mix,curve,gust} from './time.js';
import {maps} from './surfaces.js';
import {geology,stacks} from './headlands.js';
import {headlandPlants} from './botany.js';
import {harbour} from './harbour.js';
const noise=`
float rn(vec2 x){vec3 a=fract(x.xyx*vec3(.1327,.1821,.1129));a+=dot(a,a.yzx+23.39);return fract((a.x+a.y)*a.z);}
float vf(vec2 p){vec2 i=floor(p),b=fract(p);b=b*b*(3.-2.*b);
return mix(mix(rn(i),rn(i+vec2(1.,0.)),b.x),mix(rn(i+vec2(0,1)),rn(i+1.),b.x),b.y);}
`;
export function coast(scene,renderer,width,sheen){
 const root=group(scene),distant=group(root),visible=group(root);
 scene.userData.coast=root;
 const buildings=harbour(distant),hills=geology(distant),plants=headlandPlants(visible);
 let target=new T.WebGLRenderTarget(width>2048?1024:576,width>2048?576:324,{depthBuffer:true});target.texture.colorSpace=T.SRGBColorSpace;
 let mirror=new T.PerspectiveCamera(),matrix=new T.Matrix4(),sun=V(),height=-.564;
 let uniforms={clock:{value:0},offshore:{value:0},level:{value:height},lightDir:{value:sun},vault:{value:maps.cirrus},origin:{value:V()},refl:{value:target.texture},mirror:{value:matrix},lamp:{value:V()},reef:{value:stacks.map(([x,z,r])=>V(x,z,r))}};
 let sky=mesh(distant,new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,vertexShader:`
 varying vec3 dir;
 void main(){dir=(vec4(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.,0.)*viewMatrix).xyz;gl_Position=vec4(position.xy,.99999,1.);}`,
 fragmentShader:`
 uniform float clock,offshore;uniform vec3 lightDir;uniform sampler2D vault;varying vec3 dir;
 void main(){
   vec3 d=normalize(dir);float x=atan(d.x,-d.z),v=d.y;
   vec2 uv=vec2(.581+x*.417+clock*.0002,clamp(.066+v*1.784,.005,.998));
   vec3 c=texture2D(vault,uv).rgb;
   float solar=length(d-lightDir);
   c=mix(c*vec3(.781,.854,.981),c*vec3(.898,.843,.812),offshore);
   c=mix(c,vec3(.631,.55,.448),.439*(1.-smoothstep(.0,.126,v)));
   c+=vec3(1.,.523,.19)*(.122*exp(-solar*3.4)+.52*exp(-solar*16.)+.427*exp(-solar*49.))*(.534+.466*offshore);
   c=mix(c,vec3(1.34,1.08,.815),1.-smoothstep(.016,.01745,solar));
   gl_FragColor=vec4(c,1.);
 }`}));
 sky.renderOrder=-997;sky.frustumCulled=false;sky.castShadow=false;
 const water=mesh(visible,new T.PlaneGeometry(323,181,484,298).rotateX(-pi/2),new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
  uniform float clock,level,offshore;varying vec3 wp,slope;varying float crest;
  void wave(inout vec3 u,inout vec3 grad,vec2 a,float freq,float amp,float speed){
    vec2 dir=normalize(a);float f=dot(u.xz,dir)*freq+clock*speed;
    u.y+=amp*(sin(f)+.173*sin(2.*f));u.xz+=amp*.377*cos(f)*dir;
    grad.xz-=amp*freq*(cos(f)+.346*cos(2.*f))*dir;
  }
  void main(){
    vec3 p=(modelMatrix*vec4(position,1.)).xyz;vec3 grad=vec3(0,1,0);
    float k=.23+.77*offshore;
    p.y=level;wave(p,grad,vec2(.293,1.),.831,.197*k,1.754);
    wave(p,grad,vec2(-.49,1.),1.214,.106*k,2.21);
    wave(p,grad,vec2(.63,.481),2.071,.051*k,2.66);
    wave(p,grad,vec2(.437,-1.),2.632,.034*k,3.33);
    crest=(p.y-level)/k;wp=p;slope=grad;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,fragmentShader:`
  ${noise}
  uniform sampler2D vault,refl;uniform mat4 mirror;uniform vec3 lamp,lightDir,reef[14];uniform float clock,level,offshore;
  varying vec3 wp,slope;varying float crest;
  void main(){
    vec3 V=normalize(cameraPosition-wp);
    float t=clock,d=length(cameraPosition-wp);vec2 q=wp.xz;
    float h=vf(q*vec2(.76,3.4)+vec2(t*.43,t*.77));
    float m=vf(q*vec2(2.73,9.8)+t*vec2(.73,-1.49)+h*1.97);
    float f=vf(q*vec2(6.13,18.91)+vec2(-t*.53,t*2.51)+m*.68);
    float l=vf(q*vec2(15.1,48.7)+vec2(t*1.49,t*3.73));
    vec3 N=normalize(slope+vec3((m-.5)*.178+(h-.5)*.229+(f-.5)*.099,0.,(h-.5)*.167+(m-.5)*.171+(l-.5)*.101));
    vec3 reflected=reflect(-V,N);
    vec4 p=mirror*vec4(wp.x,level,wp.z,1.);
    vec2 uv=p.xy/p.w*.5+.5;
    uv+=vec2(.071*N.x+.011*(f-.5),.129*N.z+.044*(m-.5)+.015*(l-.5));
    vec3 a=texture2D(refl,clamp(uv,.001,.999)).rgb;
    float fresnel=.083+.917*pow(max(0.,1.-max(0.,dot(V,N))),4.18);
    vec3 deep=mix(vec3(.024,.122,.137),vec3(.017,.055,.077),offshore);
    vec3 sea=mix(deep,vec3(.028,.159,.154),clamp(.271+crest*.88+.25*h,0.,1.));
    sea+=vec3(.028,.046,.052)*max(0.,crest*1.836+.22*m);
    vec3 c=mix(sea,a*vec3(.893,.916,.889),clamp(.235+fresnel*.727,.13,.794));
    float shine=max(dot(reflected,lightDir),0.);
    float sparkling=pow(shine,891.)*2.97+pow(shine,153.)*.324;
    float flare=exp(-abs(V.x+lightDir.x+.096*(m-.5))*7.2)*exp(-d*.0023);
    c+=vec3(1.,.574,.209)*(sparkling*(.37+.63*f)+flare*(.056+.076*h+.635*smoothstep(.68,.94,f+.16*l)));
    c+=vec3(1.,.405,.068)*exp(-abs(wp.x-lamp.x+.682*(m-.5))*2.4)*exp(-.41*abs(wp.z-lamp.z))*(1.14+m*2.2);
    float dst=999.;
    for(int i=0;i<14;i++){vec3 s=reef[i];dst=min(dst,length((wp.xz-s.xy)*vec2(.96,1.183))-s.z*.958);}
    dst=min(dst,max(0.,abs(wp.z)-3.791)+8.*(1.-offshore));
    float g=vf(q*.932+vec2(.319*t,-t*.38));
    float front=sin(4.181*dst-2.75*t+g*3.14+2.2*h);
    float foam=(1.-smoothstep(.04,1.621,dst+1.328*(g-.61)+.316*front+(m-.5)*.46))*(.382+.477*m+.242*l);
    foam+=smoothstep(.241,.337,crest)*(.12+f*.481)*offshore;
    float lace=1.-smoothstep(.025,.147,abs(fract(1.29*m+1.143*f+.72*g+.14*front)-.5));
    foam*=.48+.47*smoothstep(.14,.66,h+f-.452)+.31*lace;
    foam+=.33*lace*smoothstep(.21,.72,h)*(1.-smoothstep(.63,2.89,dst+.451*front));
    c=mix(c,vec3(.812,.821,.786),clamp(foam,0.,.875));
    c=mix(c,vec3(.446,.413,.384),smoothstep(31.,105.,d)*.872);
    gl_FragColor=vec4(c,1.);
  }`}),150,0,-46);water.frustumCulled=false;water.castShadow=false;
 // A cloud of ballistically ejected droplets at the toe of each stack.
 const pts=[],limits=[];
 for(let i=0;i<stacks.length;i++){
   let [x,z,r]=stacks[i];
   for(let j=0;j<185;j++){
    let k=i*1172+j,f=hash(5*k),u=tau*f,d=r*(.82+.358*hash(k+88));
    pts.push(x+d*cos(u),0,z+d*.789*sin(u));limits.push(u,hash(55+k),hash(k+171),i*.743)
   }
 }
 let p=new T.BufferGeometry();p.setAttribute('position',new T.Float32BufferAttribute(pts,3));p.setAttribute('splash',new T.Float32BufferAttribute(limits,4));
 let drops=new T.Points(p,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...uniforms,screenScale:{value:width/1280}},vertexShader:`
 attribute vec4 splash;uniform float level,clock,screenScale,offshore;varying float opacity;
 void main(){
   float cycle=clock*.454+splash.w+.1*splash.z;float f=fract(cycle+.115*splash.y);vec3 q=position;
   q.y=level+.035+f*(5.62+3.741*splash.y)-9.191*f*f;
   q.xz+=vec2(cos(splash.x)-.66,sin(splash.x))*f*(.62+1.76*splash.z);
   vec4 v=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;
   gl_PointSize=screenScale*clamp((41.+176.*splash.z)*f/max(1.,-v.z),1.,9.);
   opacity=clamp( .581*(1.-smoothstep(.15,.822,f))*offshore*step(level,q.y),0.,.72);
 }`,fragmentShader:`varying float opacity;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.932,.797,opacity*(1.-smoothstep(.12,.49,d)));}`}));
 drops.frustumCulled=false;visible.add(drops);
 distant.traverse(node=>{node.layers.enable(1);node.layers.enable(2)});
 const tray=new T.WebGLRenderTarget(width>=2048?1152:640,width>=2048?648:360);tray.texture.colorSpace=T.SRGBColorSpace;sheen.poolTex.value=tray.texture;
 const up=V(0,-1,0),dv=V();
 return (t,d,light,cam)=>{
   root.visible=t>=72&&t<129.8;if(!root.visible)return;
   let u=S(89.95,101.2,t);
   height=-.58-2.989*u;uniforms.level.value=height;uniforms.offshore.value=u;uniforms.clock.value=t;uniforms.lamp.value.copy(light);
   sun.set(.238-.095*S(84,121,t),.112-.049*S(92,126,t),-1.).normalize();
   hills(t,d);buildings(t,d);plants(t,d);
   mirror.copy(cam);mirror.layers.set(1);mirror.position.y=height*2-cam.position.y;mirror.up.copy(up);
   cam.getWorldDirection(dv);dv.y*=-1;mirror.lookAt(dv.add(mirror.position));mirror.updateMatrixWorld(true);
   matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
   renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,mirror);
   if(t<79.8||t>80&&t<87.65){
     mirror.layers.set(2);mirror.position.y=.018-cam.position.y;mirror.updateMatrixWorld(true);
     sheen.poolM.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
     renderer.setRenderTarget(tray);renderer.clear();renderer.render(scene,mirror);
   }
   renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=true;
 }
}
