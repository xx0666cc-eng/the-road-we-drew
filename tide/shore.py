# The quay, sunken ledges and return causeway. All surfaces have real parallax.
def fbm(x,y,levels=5,seed=8,fall=.54):
 x,y=np.broadcast_arrays(x,y);z=np.zeros(x.shape);w=1;rs=np.random.default_rng(seed);table=rs.uniform(-1,1,(512,512))
 for i in range(levels):
  a=np.floor(x).astype('i');b=np.floor(y).astype('i');u=x-a;v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v)
  z+=w*((1-v)*((1-u)*table[a%512,b%512]+u*table[(a+1)%512,b%512])+v*((1-u)*table[a%512,(b+1)%512]+u*table[(a+1)%512,(b+1)%512]))
  x,y=1.952*x+.685*y+.240,-.685*x+1.952*y+.308;w*=fall
 return z
def projected(tr,scale=(1,1),v=None):
 if v is None:v=tex(tr,'Object')
 a=node(tr,'SeparateXYZ',v);return node(tr,'CombineXYZ',mathn(tr,'MULTIPLY',a.outputs[0],scale[0]),mathn(tr,'MULTIPLY',a.outputs[2],scale[1]),0.).outputs[0]
def pavers():
 m,tr,p=surface('Limestone | salt worn quay',0xb69d83,.56)
 v=tex(tr,'Object');q=projected(tr,(.241,.241),v);f=picture(tr,'stone',q)
 n=noise(tr,v,.597,5);a=ramp(tr,n,[(.28,0x666061),(.51,0xb7b0a2),(.78,0xe7dcbd)])
 setin(p,Base_Color=mix(tr,.73,f,a,'MULTIPLY'),Roughness=ramp(tr,n,[(.29,.29),(.501,.6),(.773,.82)]))
 b=relief(tr,p,f,.029,.58);relief(tr,p,noise(tr,v,78.,2),.0022,.5,b)
 return m
def asphalt():
 m,tr,p=surface('Salt and tar',0x71665d,.52);v=tex(tr,'Object')
 n=noise(tr,v,.724,5,.68);gr=noise(tr,v,129,2,.565)
 gravel=ramp(tr,gr,[(.25,0x242327),(.438,0x48474a),(.555,0x787671),(.76,0xd7c7af)])
 stain=ramp(tr,n,[(.203,0x444c54),(.462,0x777169),(.705,0xb39c83)])
 q=node(tr,'TexVoronoi',vec(tr,'ADD',v,mathn(tr,'MULTIPLY',noise(tr,v,4.79,4),.174)),feature='DISTANCE_TO_EDGE');setin(q,Scale=.66)
 crack=ramp(tr,q.outputs[0],[(0,.081),(.0016,.204),(.0044,1.)])
 col=mix(tr,.606,gravel,stain,'MULTIPLY');setin(p,Base_Color=mix(tr,.673,col,crack,'MULTIPLY'),Roughness=ramp(tr,n,[(.257,.219),(.46,.61),(.597,.761)]))
 b=relief(tr,p,crack,.0034,.62);relief(tr,p,gr,.0033,.5,b)
 return m
def geology():
 m,tr,p=surface('Geology | split basalt');v=tex(tr,'Object')
 n=noise(tr,v,.69,5,.618);q=vec(tr,'MULTIPLY',v,(.289,.39,.31))
 f=picture(tr,'basalt',vec(tr,'ADD',q,mathn(tr,'MULTIPLY',n,.078)),True)
 a=ramp(tr,n,[(.24,0x655c54),(.412,0xa8a2a2),(.667,0xc3ae92),(.822,0x848675)])
 setin(p,Base_Color=mix(tr,.79,f,a,'MULTIPLY'),Roughness=ramp(tr,n,[(.27,.314),(.544,.66),(.79,.75)]))
 b=relief(tr,p,f,.127,.68);relief(tr,p,noise(tr,v,23.,3),.016,.57,b)
 return m
paving=pavers();tar=asphalt();basalt=geology()
def strip(n,x1,x2,mat,w=0,thick=.215):
 x=np.linspace(x1,x2,1+max(3,int((x2-x1)*6)));h=2.17+1.065*S(173,187,x) if not w else 0*x+w
 v=np.stack([np.stack([x,0*x,-h],-1),np.stack([x,0*x,h],-1)],1)
 o=mesh(n,v,grid(len(x),2,False,True),mat)
 b=o.modifiers.new('Subgrade','SOLIDIFY');b.thickness=thick
 return o
strip('Quay',57,147.99,paving);strip('Asphalt',147.99,164,tar);strip('Asphalt',172,256,tar)
quay=simple('Salt-stained masonry',0x908777,.706)
box('Quayside subsoil',(101,-2.671,0),(44.5,2.54,4.79),quay)
for s in [-1,1]:
 for x0,x1 in [(64.,164.),(172.,250.)]:
  xx,z=np.meshgrid(np.linspace(x0,x1,int((x1-x0)*11)),np.linspace(0,1,52),indexing='ij')
  edge=2.16+1.065*S(173,187,xx)
  rag=fbm(xx*.72,z*3,4,6+s);extent=1.12+.56*rag+.592*(1-S(134,152,xx))
  y=-.031-.04*z+.103*rag*S(0,.36,z)-5.9*S(.57,1.1,z)
  a=edge-.058+extent*z+S(.572,1,z)*(.392+.71*rag)
  if x0>=172:
   face=S(.474,.846,z);a+=face*(.29+.22*np.cos(y*9.37+.761*np.sin(xx*1.52))+1.13*fbm(xx*.556,y*.862,5,37+s)+.48*fbm(xx*.163,y*.111,3,18+s))
   y+=face*(.264*fbm(xx*.958,y*2.17,3,91+s)+.122*np.cos(xx*2.115+9.31*y))
  mesh('Raised shoulder',np.stack((xx,y,s*a),2),grid(*xx.shape,rev=s==1),basalt)
# Silt, fine shingle close to the lens and irregular shoulder paint.
for s in [-1,1]:
 for x0,x1 in [(148,164),(172,246)]:
  x=np.arange(x0,x1,.042);z=s*(2.038+1.065*S(173,187,x)+.006*np.sin(x*11))
  width=.046+.005*np.sin(x*34)+rng.normal(0,.0042,len(x));v=np.stack([np.column_stack((x,x*0+.0019,z+q*width)) for q in [-1,1]],axis=1)
  m,tr,p=surface('Weathered marking',0xbead86);q=noise(tr,tex(tr,'Object'),39,3)
  setin(p,Base_Color=ramp(tr,q,[(.32,0x544a43),(.522,0xbbab87),(.666,0xd7c6a4)]))
  mesh('Edge marking',v,grid(len(x),2,rev=True),m)
def pebbles(n,pos,r,mat,parent=None):
 count=len(pos);k=np.arange(7)*tau/7;rr=rng.uniform(.617,1.16,(count,1,7,1))
 a=np.array([.032,.815,1.51,2.352,3.11])[None,:,None]
 d=np.stack([np.sin(a)*np.cos(k),np.cos(a)+k*0,np.sin(a)*np.sin(k)],-1)
 v=pos[:,None,None,:]+r[:,None,None,:]*rr*d
 f=(grid(5,7,True,True)[None,:,:]+np.arange(count)[:,None,None]*35).reshape(-1,4)
 return mesh(n,v,f,mat,parent,False)
for s in [-1,1]:
 x=rng.uniform(143,244,2940);x=x[(x<163.94)|(x>172.06)];z=s*(2.31+1.065*S(173,187,x)+rng.normal(0,.253,len(x)))
 rr=rng.uniform(.003,.065,len(x))**1.17
 pebbles('Shingle',np.column_stack((x,np.zeros(len(x))-.002,z)),np.column_stack((1.6*rr,.658*rr,rr)),basalt)
wood,tr,p=surface('Oak | salt and pitch',0x72514a,.5)
f=picture(tr,'wood',projected(tr,(.85,.317)));setin(p,Base_Color=mix(tr,.43,f,sRGB(0xb0a499),'MULTIPLY'));relief(tr,p,f,.021,.72)
iron=simple('Wrought tie',0x383437,.31,.711);oak=simple('Old timber',0x594032,.758)
for i in range(16):
 x=164.25+.5*i
 plank=obj('Spring board '+str(i+1));plank.location.x=x
 o=box('Weathered deck',(0,-.084,0),(.2465,.084,2.181),wood,plank,.007)
 if i==8:bind(plank,'location',cam[:,13],1)
 for s in [-1,1]:
  for q in [-1,1]:sphere('Spike',plank,(q*.163,.001,s*1.941),(.021,.005,.021),iron,10)
for s in [-1,1]:
 box('Bridge stringer',(168,-.282,1.912*s),(4.22,.155,.129),oak,None,.015)
 for x in [164.11,166.05,169.97,171.87]:
  box('Pile',(x,-2.92,1.912*s),(.116,2.749,.118),oak,None,.012)
  if s<0:box('Bollard',(x,.32,-1.994),(.076,.461,.076),oak,None,.008)
for y in [.31,.718]:
 pathcurve('Galvanised cable',None,[(x,y-.067*(j%2),-1.991) for j,x in enumerate([164.11,165.,166.05,168,169.97,171,171.87])],iron,.013)
# Wet patches are real mirrors. Rings and drops follow the original contact times.
wet,tr,p=surface('Still rain',0x464540,.047,IOR=1.338,Coat_Weight=1.,Coat_Roughness=.035)
relief(tr,p,noise(tr,tex(tr,'Object'),18,2),.00082,.248)
for j,cx in enumerate([M['rock'],M['pool']]):
 rr,a=np.meshgrid(np.linspace(.001,1,19),np.arange(176)*tau/176,indexing='ij')
 k=1+.042*np.sin(7*a)+.026*np.sin(13*a-.2)+.024*np.sin(21*a+.7)+.011*np.sin(66*a)
 mesh('Tidal mirror',np.stack((cx+.162+(1.49 if j else 1.12)*rr*k*np.cos(a),.0057-.0028*rr,.26+.53*(1-j)+(.829 if j else .664)*rr*k*np.sin(a)),-1),grid(*rr.shape,True,True),wet)
spray=simple('Droplets',0xc5d6df,.117,Coat_Weight=.85,Coat_Roughness=.054,Transmission_Weight=.45,IOR=1.333)
for j in range(83):
 dt=t-83.44-rng.uniform(0,.338)-(.559 if j%3==0 else 0);h=dt*rng.uniform(1.33,3.95)-5.9*dt**2;active=(h>.006).astype(float)
 r=rng.uniform(.0028,.014);o=sphere('Splash',None,(0,0,0),(r,r*1.62,r),spray,8)
 for k,v in enumerate([M['pool']+np.clip(dt,0,.85)*rng.uniform(-.78,1.47),np.maximum(h,-.44),.08+np.clip(dt,0,.86)*rng.uniform(-.96,1.27)]):
  bind(o,'location',v,k);bind(o,'scale',active+.0001,k)
for j in range(5):
 a=np.arange(86)*tau/86;d=(t-83.46-j*.146);p=np.stack((np.cos(a),a*0,np.sin(a)*.572),1)
 o=pathcurve('Capillary crest',None,[*p,p[0]],spray,.004);o.location=(M['pool']+.112*j,.010,.19)
 for k in range(3):bind(o,'scale',.0001+(.106+np.clip(d,0,1.36)*.91)*S(0,.1,d)*(1-S(.92,1.38,d)),k)
log('Road, bridge and rain')
part('ocean')
