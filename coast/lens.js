import * as T from 'three';
import {S,clamp} from './time.js';
export function optics(r,w,h){
 let display=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,3);camera.position.z=1;
 function make(){let target=new T.WebGLRenderTarget(w,h,{samples:4,depthBuffer:true,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});target.texture.colorSpace=T.SRGBColorSpace;return target}
 let full=make(),clean=null;
 const u={source:{value:full.texture},depthTex:{value:full.depthTexture},empty:{value:full.texture},fade:{value:0},focus:{value:7},lux:{value:0},time:{value:0},pix:{value:new T.Vector2(1/w,1/h)}};
 let post=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,vertexShader:`
 varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 uniform sampler2D source,depthTex,empty;uniform float fade,focus,lux,time;uniform vec2 pix;varying vec2 v;
 float zLinear(vec2 at){float f=texture2D(depthTex,at).x;return 7.5/max(.05,150.-149.95*f);}
 float hash(vec2 v){vec3 p=fract(vec3(v.xyx)*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 void main(){
 float zi=zLinear(v),gap=abs(focus-zi);
 float coc=smoothstep(.082,.717,gap/focus)*(.00232-.00111*step(72.,time)+.00368*step(72.,time)*(1.-smoothstep(3.,9.,focus)))*lux*(1.-.58*smoothstep(11.,18.,focus));
 vec3 p=texture2D(source,v).rgb;float grain=hash(gl_FragCoord.xy+vec2(31.,91.)*mod(floor(time*60.),113.)*step(72.,time));
 vec2 ratio=vec2(.5625,1.);
 float occlusion=0.;
 if(zi<focus*1.48&&lux>0.){
  vec2 r=vec2(.9321,.372);float s=.00295;
  for(int i=0;i<8;i++){
   float dz=zi-zLinear(v+r*ratio*s);
   float a=smoothstep(.024,.118,dz)*(1.-smoothstep(.183,.68,dz));
   occlusion+=a*.0926;r=mat2(-.737,.676,-.676,-.737)*r;s+=.000953;
  }
 }
 if(coc>.000075){
  vec2 q=vec2(.703,.711);vec3 nearCol=p;float weights=1.;
  for(int i=0;i<15;i++){
   vec2 st=v+q*ratio*coc*sqrt((float(i)+.5)/15.);
   vec3 c=texture2D(source,st).rgb;
   float w=.86+.57*max(c.r,max(c.g,c.b));
   nearCol+=c*w;weights+=w;q=mat2(-.737,.676,-.676,-.737)*q;
  }
  p=nearCol/weights;
 }
 p*=1.-occlusion*.390*lux;
 if(fade>.0)p=mix(p,texture2D(empty,v).rgb,fade);
 p=max(p,vec3(.00001));vec3 c=sRGBTransferOETF(vec4(p,1.)).rgb;
 float vig=dot(v-.5,v-.5);
 vec3 lo=vec3(.018,.024,.031);vec3 mid=c*c*(3.-2.*c);
 vec3 film=mix(c,mid,.163)+lo*(1.-c);
 film*=mix(vec3(1.04,1.015,.986),vec3(1.006,1.003,1.011),step(72.,time));
 if(time>=72.){
    float l=dot(film,vec3(.213,.715,.072));
    film=mix(vec3(l),film,1.027);
    film=(film-.41)*1.047+.407;
    film+=vec3(-.011,.002,.017)*(1.-smoothstep(.05,.61,l));
    vec2 d=(v-vec2(.681,.663))*vec2(1.778,1.);
    film+=vec3(.018,.008,.004)*exp(-4.*dot(d,d))*smoothstep(92.,99.,time);
  }
  film*=1.-.236*vig;film+=(grain-.5)*.0075;
 gl_FragColor=vec4(mix(c,film,lux),1.);
 }`});let quad=new T.Mesh(new T.PlaneGeometry(2,2),post);display.add(quad);
 return (scene,cam,cast,t,dist,fade,oldBank)=>{
  u.fade.value=fade;u.focus.value=dist;u.time.value=t;u.lux.value=.288+.712*S(66,78,t);
  cast.visible=fade<1;
  r.setRenderTarget(full);r.clear();r.render(scene,cam);
  if(fade>0&&fade<1){if(!clean)clean=make();if(oldBank)oldBank();else cast.visible=false;r.setRenderTarget(clean);r.clear();r.render(scene,cam);u.empty.value=clean.texture}
  else u.empty.value=full.texture;
  cast.visible=true;r.setRenderTarget(null);r.render(display,camera)
 }
}

