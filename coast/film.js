import * as T from 'three';
import {X,Z,rig,ride,mix,clamp,pi,tau,sin,cos,abs,max,min,S,W,hash,bell,curve,gust,press,drop,lock,gate,gateSpin,boardDrop,port,board,mill,pad,bridge,span,pool,rock,director} from './time.js';
import {lettering} from './title.js';
import {optics} from './lens.js';
import {study} from './desk.js';
import {paint,paper} from './paper.js';
import {maps} from './surfaces.js';
import {coast} from './ocean.js';
import {sky,banks,causeway} from './nature.js';
import {riders} from './actors.js';
import {machines} from './mechanics.js';
export function buildFilm(canvas,width){
 let height=width*9/16;
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});r.setSize(width,height,false);r.outputColorSpace=T.SRGBColorSpace;r.shadowMap.type=T.PCFShadowMap;r.autoClear=false;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,16/9,.05,150),overlay=new T.Scene(),two=new T.OrthographicCamera(-1,1,1,-1,.1,3);two.position.z=1;
 let paperC=document.createElement('canvas');paperC.width=width;paperC.height=height;let pc=paperC.getContext('2d',{alpha:false}),tex=new T.CanvasTexture(paperC);tex.premultiplyAlpha=true;tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
 function layer(material){let q=new T.Mesh(new T.PlaneGeometry(2,2),material);overlay.add(q);return q}
 const flat=layer(new T.MeshBasicMaterial({map:tex,depthTest:false,depthWrite:false,transparent:true})),blank=layer(new T.MeshBasicMaterial({color:paper,transparent:true,depthTest:false,depthWrite:false})),endLine=layer(new T.MeshBasicMaterial({color:0x343338,transparent:true,depthTest:false,depthWrite:false}));const wipe={value:1.2};
 flat.material.onBeforeCompile=s=>{s.uniforms.edge=wipe;s.fragmentShader='uniform float edge;\n'+s.fragmentShader.replace("#include <colorspace_fragment>",`
  float u=vMapUv.x-edge+.069*(vMapUv.y-.5)+.005*sin(10.*vMapUv.y);
  float b=abs(u);if(u>.068)discard;
  if(b<.068){
   vec3 trunk=mix(vec3(.133,.216,.202),vec3(.28,.33,.212),smoothstep(-.07,.03,u));
   trunk+=.033*sin(187.*u+sin(vMapUv.y*8.))+.021*sin(544.*u+vMapUv.y*7.);
   gl_FragColor=vec4(trunk,1.);
  }`);};endLine.position.y=-.323;endLine.scale.y=.0025;endLine.renderOrder=12;
 const title=layer(lettering(width));title.renderOrder=22;
 const sheen={poolM:{value:new T.Matrix4()},poolTex:{value:null}};
 const oldBank=new T.Group();scene.add(oldBank);
 let env=sky(oldBank),city=banks(oldBank),road=causeway(scene),mach=machines(scene,sheen),coastline=coast(scene,r,width,sheen);
 const bake=new T.PMREMGenerator(r);const ambientMap=bake.fromEquirectangular(maps.cirrus);bake.dispose();
 scene.environment=ambientMap.texture;scene.environmentIntensity=0;
 let ensemble=new T.Group();scene.add(ensemble);const act=riders(ensemble,width);
 let sun=new T.DirectionalLight(0xffe1af,2.64),amb=new T.HemisphereLight(0xfffffc,0xb8b5bf,1.825),rim=new T.DirectionalLight(0xffcd85,1.4);
 const reflectedSun=new T.DirectionalLight();scene.add(reflectedSun);reflectedSun.target=sun.target;reflectedSun.layers.set(1);reflectedSun.layers.enable(2);ensemble.traverse(a=>a.layers.enable(2));for(const l of [amb,rim]){l.layers.enable(1);l.layers.enable(2)}scene.add(amb,sun,sun.target,rim,rim.target);sun.castShadow=true;sun.shadow.mapSize.set(width>1920?2048:1024,width>1920?2048:1024);sun.shadow.camera.near=1;sun.shadow.camera.far=49;sun.shadow.normalBias=.014;sun.shadow.bias=-.00017;sun.shadow.radius=2;
 scene.fog=new T.FogExp2(0xf9dbc2,.025);
 const start=study(r,min(2,width/1500)),shoot=optics(r,width,height);
 const setCol=(c,x,y,t)=>c.set(x).lerp(new T.Color(y),t);
 function render(t){
  t=clamp(t,0,135);const d=director(t);r.setRenderTarget(null);r.setClearColor(paper);r.clear();flat.visible=blank.visible=endLine.visible=title.visible=false;
  if(t<17){r.shadowMap.enabled=false;start(t);return}
  let fold=S(54.46,55.81,t),worldFade=S(125.35,129.11,t),ghost=S(124,127.84,t);
  if(t>=54.46&&t<129.11){
   r.shadowMap.enabled=true;
   let dusk=S(72,97.8,t),gold=W(65,80,88,97,t);
   cam.fov=d.focal||curve(t,[[54,10],[58,26],[64.3,33.5],[72,31],[81,28],[90,26.8],[97,29.6],[102,37.6],[110,36.7],[117,33.5],[135,34.7]]);
   let dist=d.width*9/32/Math.tan(cam.fov*pi/360);
   cam.position.set(d.x+sin(d.yaw)*cos(d.tilt)*dist,d.y+sin(d.tilt)*dist,cos(d.yaw)*cos(d.tilt)*dist);
   cam.lookAt(d.x,d.y,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
   let light=act(t,d);if(t>124)light.z+=11*ghost;oldBank.visible=t<72;if(oldBank.visible){env(t,light);city(t,d)}road(t,d);mach(t);
   scene.environmentIntensity=oldBank.visible?0:.43;rim.color.set(0xffcd85);
   setCol(scene.fog.color,0xffe6c0,0x715980,dusk);scene.fog.density=.022-dusk*.005;
   ambient: {setCol(amb.color,0xfffdf0,0x9ebae8,dusk);setCol(amb.groundColor,0xdbc5bb,0x836c9c,dusk);amb.intensity=1.39-.21*dusk+.195*S(108,116,t)}
   sun.position.set(d.x+6.94,10.72-4.68*dusk,5.961-3.27*dusk);sun.target.position.set(d.x,0,0);
   sun.intensity=2.06-1.02*dusk+.36*gold+.34*S(108,116,t);setCol(sun.color,0xffeecf,0xffb88e,dusk);
   rim.position.set(d.x+6.21,4.637,-8.66);rim.target.position.set(d.x,1,0);rim.intensity=1.13+1.64*dusk+.864*gold+.35*S(108,116,t);
   let previous;
   if(t>=72&&t<73.42){
    const saved=[sun.position.clone(),sun.color.clone(),sun.intensity,rim.position.clone(),rim.color.clone(),rim.intensity,amb.color.clone(),amb.groundColor.clone(),amb.intensity,scene.fog.color.clone(),scene.fog.density];
    previous=()=>{
      oldBank.visible=true;scene.userData.coast.visible=false;env(t,light);city(t,d);
      sun.position.copy(saved[0]);sun.color.copy(saved[1]);sun.intensity=saved[2];rim.position.copy(saved[3]);rim.color.copy(saved[4]);rim.intensity=saved[5];amb.color.copy(saved[6]);amb.groundColor.copy(saved[7]);amb.intensity=saved[8];
      scene.fog.color.copy(saved[9]);scene.fog.density=saved[10];scene.environmentIntensity=0
    }
   }
   if(t>=72){
     setCol(scene.fog.color,0xd6d4c5,0xe3b993,dusk);scene.fog.density=.01685-.00345*dusk;
     amb.color.set(0xd4e5ff);amb.groundColor.set(0xa59b8e);amb.intensity=1.54-.19*dusk;
     sun.position.set(d.x+5.7,7.76-2.86*dusk,-10.38);sun.intensity=2.83+.36*dusk;setCol(sun.color,0xffe5c1,0xffc487,dusk);
     rim.position.set(d.x-4,5.35,7.44);rim.color.set(0xffeedc);rim.intensity=.79-.109*dusk;
   }
   let v=max(5.96,d.width*.627);Object.assign(sun.shadow.camera,{left:-v,right:v,top:v,bottom:-v});sun.shadow.camera.updateProjectionMatrix();
   reflectedSun.position.copy(sun.position);reflectedSun.color.copy(sun.color);reflectedSun.intensity=sun.intensity;coastline(t,d,light,cam);shoot(scene,cam,ensemble,t,dist+d.focusBias,previous?.999999*(1-S(72,73.42,t)):ghost,previous);
  }
  if(fold<1){paint(pc,width,height,t,d);tex.needsUpdate=true;flat.visible=true;wipe.value=1.121-1.242*fold;flat.material.opacity=1}
  if(worldFade>0){blank.visible=true;blank.material.opacity=worldFade;endLine.visible=t<129.95;endLine.material.opacity=W(126.6,128.3,129.02,129.95,t);endLine.scale.x=1-.98*S(128.08,129.79,t);endLine.position.x=1-endLine.scale.x;title.visible=t>128.37;title.material.opacity=W(128.37,129.93,133.57,134.79,t)}
  if(fold<1||worldFade>0)r.render(overlay,two)
 }
 return {render,renderer:r,scene,cam};
}

