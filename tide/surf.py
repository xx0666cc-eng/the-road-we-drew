# Vegetated ledges follow the same strata that were used to construct the exposed rock.
# Each patch contains independent leaves, seed heads and rooted salt-burnt tufts.
def headland_grass():
 V=[];F=[];A=[];r=np.random.default_rng(823)
 for j,row in enumerate(shelves):
  x,y,z,rx,ry,rz=row;seed=251+j;count=1420 if j<3 or j>=9 else 492
  a=r.uniform(0,2*pi,count);h=r.uniform(.49,1.548,count)
  ca=np.cos(a);sa=np.sin(a);high=np.sin(h);rad=(np.maximum(.0001,np.cos(h)))**.69
  u=ca*rad;v=sa*rad
  r1=fbm(1.75*u+2.27*v+seed*.073,1.83*v-1.63*u+.215*high,5,seed)
  cut=fbm(3.17*u+v*1.21+.217*high,1.84*v-.864*u+.841*high,4,seed+11)
  ridges=.077*np.tanh(5*r1)+.152*r1+.089*cut+.034*np.tanh(3*np.sin(28*high+4.4*u-2.87*v))*np.sin(pi*high)
  rr=rad*(1+ridges);px=x+rx*(rr*ca+.159*high-.036*r1);pz=z+rz*(rr*sa+.076*high-.054*cut)
  py=y+ry*(high+.123*r1+.068*cut+.057*u-.081*v+.0126*np.sin(high*44+u*7))
  valid=(py>-1.86)&(fbm(px*.75,pz*.74,3,238)>.071)
  roots=np.stack((px,py-.093,pz),-1)[valid];roots=roots.repeat(24,0);n=len(roots)
  if not n:continue
  off=r.normal(0,.085,(n,3));off[:,1]*=.2;roots+=off;th=r.uniform(0,tau,n);L=r.uniform(.104,.481,n);w=r.uniform(.007,.041,n)
  stem=np.column_stack((np.cos(th)*L*.48-.136,L*(.62+.31*np.sin(th)),np.sin(th)*L*.59));perp=np.column_stack((np.sin(th)*w,w*.061,-np.cos(th)*w))
  V.append(np.stack((roots-perp,roots+perp,roots+stem*.53+perp+[0,.042,0],roots+stem,roots+stem*.53-perp+[0,.038,0]),1).reshape(-1,3))
  F.append((np.array([[0,1,2],[0,2,4],[4,2,3]])[None,:,:]+np.arange(n)[:,None,None]*5+sum(len(z) for z in V[:-1])).reshape(-1,3))
  hue=r.uniform(.21,1.05,(n,1))*np.array([.241,.207,.078])+.016
  A.append((hue[:,None,:]*np.array([.32,.38,.852,1.18,.796])[None,:,None]).reshape(-1,3))
 m,tr,p=surface('Sea thrift | seed and leaf',0x887843,.678)
 setin(p,Base_Color=node(tr,'VertexColor',layer_name='pigment').outputs[0],Sheen_Weight=.134)
 mesh('Gorse and wild oat',np.vstack(V),np.vstack(F),m,None,False,colors=np.vstack(A))
headland_grass()
# Breaking water. A small wedge crest pours back across the shelf and fragmented
# droplets rise on separate clocks. Nothing faces the screen.
foam_mat,tr,p=surface('Spindrift',0xcedcd8,.389,Emission_Color=sRGB(0xc8dce4),Emission_Strength=.218)
mist_mat= simple('Suspended salt',0xe0e4df,.58,Emission_Color=sRGB(0xffe0b9),Emission_Strength=.443)
r=np.random.default_rng(39)
for j,(x,z,rx,rz) in enumerate(rockmask[2:]):
 a=r.uniform(-.89,.56);h=min(1.02,.33*rx+.22);xx=x+.873*rx*sin(a);zz=z+.928*rz*cos(a)
 # Offset peak phase on each rock. No cached flipbook or world-space texture scroll.
 group=obj('Swash • %02d'%j);group.location=(xx,-3.396,zz)
 n=216;phase=r.uniform(0,tau);v=(t*(1.486+r.uniform(-.114,.258))+phase)%(tau);life=v/tau
 e=(np.sin(np.clip(life*1.974,0,1)*pi))**1.33
 bind(group,'scale',.023+h*(.052+e)*.971,1,step=2)
 bind(group,'scale',.67+.49*h+.137*np.sin(v+.932),0,step=2);bind(group,'scale',.744+.273*np.sin(v+1.23),2,step=2)
 bind(group,'location',zz+.714*(1-np.cos(v-.151))*.5,2,step=2)
 a=r.normal(0,.42,n);b=r.uniform(.03,1.,n);dy=(.946+.293*np.sin(a*9.74+phase))*np.exp(-1.87*a*a)
 pos=np.stack((a+.14*b,b*dy+.024*r.normal(size=n),.217*b+.093*r.normal(size=n)),1)
 rr=r.uniform(.011,.081,n)*(1.04-.852*b);m=pebbles('Crumbling crest',pos,np.column_stack((1.238*rr,1.872*rr,.834*rr)),foam_mat,group);m.visible_shadow=False
 n=96;a=r.normal(0,.354,n);b=r.random(n);pos=np.stack((a+.226*b,(.27+1.11*b)*np.exp(-1.39*a*a),.312*b+r.normal(0,.141,n)),1)
 rr=r.uniform(.0022,.0168,n);m=pebbles('Windblown spray',pos,np.column_stack((rr,rr*1.35,rr)),mist_mat,group);m.visible_shadow=False
# On the road, clusters of flying filaments respond to the same gust as the wings.
log('Reef spray and cliff grasses')
