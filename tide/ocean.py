# Continuous wind-driven nearfield, deep-water horizon and the bare strata of the cape.
def crag(n,x,y,z,rx,ry,rz,seed,mat=basalt,detail=1):
 m=int(49*detail);k=int(69*detail);h,a=np.meshgrid(np.linspace(-1.57079,1.57079,m),np.arange(k)*tau/k,indexing='ij')
 # Angular folds cross the bedding planes and open to narrow ravines on the seaward side.
 ca=np.cos(a);sa=np.sin(a);high=np.sin(h);rad=(np.maximum(.0001,np.cos(h)))**.69
 u=ca*rad;v=sa*rad
 r1=fbm(1.75*u+2.27*v+seed*.073,1.83*v-1.63*u+.215*high,5,seed)
 cut=fbm(3.17*u+v*1.21+.217*high,1.84*v-.864*u+.841*high,4,seed+11)
 ridges=.077*np.tanh(5*r1)+.152*r1+.089*cut+.034*np.tanh(3*np.sin(28*high+4.4*u-2.87*v))*np.sin(pi*high)
 r=rad*(1+ridges)
 px=x+rx*(r*ca+.159*high-.036*r1);pz=z+rz*(r*sa+.076*high-.054*cut)
 py=y+ry*(high+.123*r1+.068*cut+.057*u-.081*v+.0126*np.sin(high*44+u*7))
 return mesh(n,np.stack((px,py,pz),-1),grid(m,k,True),mat,None,True)
shelves=[(198.37,-4.89,-31.79,8.31,6.85,5.98),(194.26,-4.54,-29.45,6.92,5.64,4.86),(204.37,-4.75,-31.84,6.29,5.91,5.71),(186.65,-4.19,-31.45,5.17,3.98,3.82),(189.5,-4.72,-32.81,7.96,4.97,5.91),(208.21,-4.84,-29.32,4.9,4.47,3.3),(155.1,-4.8,-33.,8.71,4.66,6.1),(148.76,-5.74,-33.26,10.15,6.74,5.22),(160.76,-4.95,-31.8,5.21,3.98,3.09),(226.36,-5.8,-49.31,13.9,8.4,9.8),(239.61,-6.3,-44.47,14.66,10.4,9.58),(229.56,-4.5,-36.58,8.41,5.57,5.34)]
rockmask=[]
for j,row in enumerate(shelves):
 x,y,z,rx,ry,rz=row
 crag('Layered headland %02d'%j,*row,251+j,detail=1.24)
 rockmask.append((x,z,rx,rz))
 for b in range(8):
  angle=rng.uniform(-2.37,2.06);scale=rng.uniform(.426,1.735)
  ox=x+rx*1.03*sin(angle);oz=z+rz*.922*cos(angle)
  crag('Wave-cut bench',ox,-3.52,oz,1.61*scale,1.21*scale,scale,91+j*21+b,detail=.32)
for j,(x,z,rx,ry,rz) in enumerate([(162.15,-12.,2.06,1.69,1.34),(164.85,-13.,1.62,1.22,.96),(158.23,-16.71,1.92,1.16,1.74),(171.18,-19.14,1.86,1.48,1.21),(175.77,-15.31,3.01,2.26,1.73),(178.08,-14.29,1.49,1.51,1.37),(185.6,-22.1,2.16,1.09,2.2),(206.32,-14.05,2.28,1.73,1.14),(215.1,-13.36,1.03,1.18,1.12),(213.39,-12.38,1.88,1.22,1.18),(219.54,-19.23,2.14,1.66,1.86),(192.6,-18.96,1.61,1.46,1.23),(197.33,-22.96,1.09,1.11,1.03)]):
 crag('Offshore reef',x,-3.76,z,rx,ry,rz,441+j,detail=.817);rockmask.append((x,z,rx,rz))
 for a in range(5):
  u=rng.uniform(-pi,pi);h=rng.uniform(.21,.78)
  crag('Fracture',x+rx*sin(u),-3.37,z+rz*cos(u),h*.99,h*1.25,.74*h,j*9+a,detail=.29)
# The distant land is shaped in several separate planes of atmospheric depth.
for j,(z,center,span,scale,hue) in enumerate([(-182,108,146,15,0xc5a693),(-133,261,110,14,0xbc9f8e),(-92,127,61,11.7,0x99847d),(-78,269,59,12.6,0x807475),(-63,124,31,8.62,0x716663)]):
 x,u=np.meshgrid(np.linspace(center-span,center+span,489),np.linspace(-1,1,47),indexing='ij')
 n=fbm(x*.024,1.994*u,7,131+j,.49);profile=np.maximum(.01,1-((x-center)/span)**2)**.76
 peaks=.669+.327*n+.112*np.cos(x*.106+2.1*j)+.028*np.sin(x*.282)+.047*fbm(x*.243,u*3.17,4,72+j)
 if j==0:peaks*=1-S(131,224,x)
 if j==1:peaks*=.079+.884*S(200,278,x)
 y=-4.57+scale*peaks*profile*(1-np.abs(u)**.832)
 pz=z-u*21.34+3.72*n;mat,tr,p=surface('Salt in the air '+str(j),hue,.838,Emission_Color=sRGB(hue),Emission_Strength=.49+j*-.067)
 haze=noise(tr,tex(tr,'Object'),.361,4);setin(p,Base_Color=mix(tr,.586,sRGB(hue),haze,'MULTIPLY'))
 mesh('Distant mountain ridge',np.stack((x,y,pz),-1),grid(*x.shape),mat)
# Ground beneath the paths taken by the first five riders as they return.
x,u=np.meshgrid(np.linspace(152,204,276),np.linspace(0,1,54),indexing='ij')
n=fbm(x*.69,u*3.7,5,786);w=.41+11.97*S(154,167,x)*(1-S(189,204,x))+.296*n
z=-1.96-u*w;y=-.029+.012*n-5.74*S(.868,1,u)
o=mesh('Apron | five paths meet',np.stack((x,y,z),-1),grid(*x.shape),tar);later(o)
for j,z0 in enumerate([-10.61,-7.43,-6.15,-4.76]):
 x,l=np.meshgrid(np.linspace(161,197,152),np.array([-1,1]),indexing='ij')
 z=z0*(1-S(172+j*2,193-j,x))+.698*l
 mat=simple('Coquina footpath',0x887465,.723)
 v=mesh('Pale fine gravel',np.stack((x,x*0-.016+j*.001,z),-1),grid(*x.shape,rev=True),mat);later(v)
# The world-space distance field drives both foam breakup and colour shift around reefs.
sea,tr,p=surface('Channel | tidal current',0x20444d,.138,IOR=1.335,Specular_IOR_Level=.601,Coat_Weight=.217,Coat_Roughness=.086)
v=tex(tr,'Object');drift=node(tr,'CombineXYZ',.0,.0,.0)
for j,h in enumerate([.093,-.218,.047]):bind(tr,drift.inputs[j].path_from_id('default_value'),(t-72)*h,step=6)
v1=vec(tr,'ADD',v,drift.outputs[0]);q=vec(tr,'MULTIPLY',v1,(.67,1.484,1.))
f=noise(tr,q,1.16,4,.645,.357);fine=noise(tr,q,7.23,3,.638,.52)
attr=node(tr,'VertexColor',layer_name='pigment').outputs[0]
# Advect two independent frequency bands through the shallow-water mask.
q2=vec(tr,'SUBTRACT',v,vec(tr,'MULTIPLY',drift.outputs[0],(.992,.651,1.562)))
froth=noise(tr,q2,3.86,4,.73,.393)
ebb=mathn(tr,'MULTIPLY',f,.484)
fac=mathn(tr,'ADD',mathn(tr,'MULTIPLY',attr,.511),ebb)
fac=mathn(tr,'ADD',fac,mathn(tr,'MULTIPLY',froth,.328))
fac=mathn(tr,'ADD',fac,mathn(tr,'MULTIPLY',fine,.206))
foam=ramp(tr,fac,[(.661,.0),(.759,.064),(.839,.48),(.924,.852),(1.,.978)])
base=mix(tr,.37,sRGB(0x143943),sRGB(0x326067))
setin(p,Base_Color=mix(tr,foam,base,sRGB(0xd1ded7)),Roughness=mix(tr,foam,(.134,.134,.134,1),(.426,.426,.426,1)))
u=relief(tr,p,f,.081,.562);relief(tr,p,fine,.021,.469,u)
# Native Ocean modifier, real choppy displacement and moving normals. Y in the solver points offshore.
xnodes=np.concatenate((np.linspace(118,274,746),274+np.geomspace(.213,688,74)));znodes=np.concatenate((np.linspace(-3.,62.,381),62+np.geomspace(.177,838.,155)))
X,Z=np.meshgrid(xnodes,znodes,indexing='ij')
mask=np.zeros_like(X)
for x,z,rx,rz in rockmask:
 q=np.sqrt(((X-x)/(rx+.61))**2+((Z+z)/(rz+.753))**2);mask=np.maximum(mask,np.clip(1.767-1.15*q,0,1))
mask=np.clip(mask*.971+.141*fbm(X*1.51,Z*1.28,4,38),0,1)
o=mesh('Wind sea | physical swell',np.stack((X,Z,-.676-2.517*S(137,149,X)),2),grid(*X.shape),sea,colors=np.stack([mask]*3,2));o.rotation_euler.x=-pi/2
mod=o.modifiers.new('Wind driven spectrum','OCEAN');mod.geometry_mode='DISPLACE';mod.resolution=17;mod.viewport_resolution=10;mod.wind_velocity=8.4;mod.spatial_size=39
mod.choppiness=1.16;mod.wave_direction=.67;mod.wave_alignment=.48;mod.wave_scale=.886;mod.random_seed=64;mod.damping=.38;mod.depth=35
bind(o,'modifiers["Wind driven spectrum"].time',2.1+.75*(t-72),step=4)
for label,x0,x1,z0,z1,level in [('Harbour tide',-580,118,-2.,913,-.626)]:
 X,Z=np.meshgrid([x0,x1],[z0,z1],indexing='ij')
 v=mesh(label,np.stack((X,Z,X*0+level),2),grid(2,2),sea,colors=np.zeros((4,3)));v.rotation_euler.x=-pi/2
if max(selection)>=5220 or opt.save:part('surf')
log('Wind sea and geology')
