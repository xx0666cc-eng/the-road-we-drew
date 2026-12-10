import * as T from 'three';
import {V,mesh,mat,ball} from './geo.js';
import {hash,pi,S} from './time.js';
import {maps} from './surfaces.js';
const asphalt={};
function roadMix(width){
 if(asphalt[width])return asphalt[width];
 let material=new T.MeshStandardMaterial({color:0x726c66,roughness:.836});
 material.onBeforeCompile=s=>{
 s.uniforms.stone={value:maps.basalt};
 s.vertexShader='varying vec3 course;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncourse=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader=`
 varying vec3 course;uniform sampler2D stone;
 float grain2(vec2 p){vec3 a=fract(p.xyx*vec3(.173,.132,.234));a+=dot(a,a.yzx+17.19);return fract((a.x+a.y)*a.z);}
 float paving(vec2 q){vec2 i=floor(q),f=fract(q);f*=f*(3.-2.*f);return mix(mix(grain2(i),grain2(i+vec2(1,0)),f.x),mix(grain2(i+vec2(0,1)),grain2(i+1.),f.x),f.y);}
 `+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec2 p=course.xz;
 float shoulder=2.16+1.065*smoothstep(173.,187.,p.x);float z=abs(p.y);float a=paving(p*vec2(.64,1.94)),b=paving(p*vec2(1.42,6.85)+a*1.91),c=paving(p*10.74+b*.551);
 float e=paving(p*71.4),k=paving(p*179.2),g=grain2(floor(p*526.));
 float fine=1.-smoothstep(.001,.008,length(fwidth(p)));float gritty=mix(.48,k*.74+.26*g,fine);
 vec3 rock=texture2D(stone,p*.494).rgb;
 float pale=clamp(abs(p.y)-shoulder+.788,0.,.63);
 float rain=smoothstep(.475,.812,.682*a+.19*b+.121*c+.047*e+.13*pale);
 float ridge=paving(vec2(.623*p.x,1.32*p.y)+.45*b+.13*c+.064*e);
 float crack=(1.-smoothstep(.0027,.0091+min(.006,fwidth(ridge)*.191),abs(ridge-.523)))*smoothstep(.37,.716,a+.07*e);
 float stripe=(1.-smoothstep(.034,.038,abs(z-shoulder+.302+.007*(c-.5))))*smoothstep(.05,.47,.41*b+.19*c+.461*e);
 float tone=.416+.306*a+.257*b+.163*c+.26*e+.75*(gritty-.5)+.411*(rock.r-.14);
 diffuseColor.rgb*=vec3(.877,.946,1.02)*tone*(1.-.644*crack)*(1.-rain*.37);
 diffuseColor.rgb+=.067*pale+vec3(.492,.436,.292)*stripe*(.64+.36*b);
 `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp( .764+.151*e-.536*rain,.16,.94);')
 .replace('#include <normal_fragment_maps>',`
 #include <normal_fragment_maps>
 vec3 salt=vec3(gritty-.48,.33*(c-.5)+.73*(e-.5),0.);
 normal=normalize(normal+salt*(.38-.228*rain));
 `);
 };
 material.customProgramCacheKey=()=>'road'+width;
 return asphalt[width]=material
}
export function pavement(o,x,w,width){
 let g=new T.PlaneGeometry(w,width,54,1).rotateX(-pi/2);
 let a=g.attributes.position;for(let j=0;j<a.count;j++){let X=x+a.getX(j);a.setZ(j,Math.sign(a.getZ(j))*(2.16+1.065*S(173,187,X)))}a.needsUpdate=true;
 let s=mesh(o,g,roadMix(width),x,0,0);s.castShadow=false;
 for(let j=0;j<157;j++){
   let i=j+Math.floor(x*44)*317,X=x+(hash(i)-.5)*w,p=(j%2?1:-1)*(2.16+1.065*S(173,187,X)-.149-.482*hash(i+2)**2),z=.003+.016*hash(i+11)**3;
   let a=ball(o,[0x584939,0x7c7164,0xb9a58c,0x574f44,0x908676][j%5],x+(hash(i)-.5)*w,.0006,p,z*1.531,z*.54,z,6);
   a.rotation.y=6.28*hash(i+5);a.rotation.x=.51*hash(i+14)
 }
}

