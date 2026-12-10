# Two surface treatments share the articulated jaw and precise contact at the lantern.
def gmat(key):
 g=key[-1];lower='pouch' in key
 m,tr,p=surface(key,0xfaf1e0,.56 if lower else .46)
 f=picture(tr,'profile');v=tex(tr);x=node(tr,'SeparateXYZ',v).outputs[0]
 if g=='4':
  if lower:
   c=ramp(tr,x,[(0,0xe6a161),(.38,0xf69b43),(.79,0xf6b957),(1,0xbc5a2c)])
  else:
   a=ramp(tr,x,[(.28,0.),(.377,1.)])
   gold=ramp(tr,x,[(.25,0xe79146),(.55,0xffc255),(.91,0xf4aa39),(1,0xa23c20)])
   c=mix(tr,a,mix(tr,.30,sRGB(0xffefda),f),gold)
  setin(p,Base_Color=c,Specular_IOR_Level=.33)
 else:
  nape=ramp(tr,x,[(.025,.89),(.113,.0)])
  c=mix(tr,nape,f,sRGB(0xe9dbcb)) if not lower else f
  setin(p,Base_Color=c,Coat_Weight=.058,Coat_Roughness=.29,Subsurface_Weight=.092 if lower else .027,Subsurface_Scale=.008)
  base=relief(tr,p,f,.0062 if lower else .0035,.40)
  relief(tr,p,noise(tr,tex(tr,'Object'),334,2),.00054,.32,base)
 return m
cache={}
def imported(r):
 if r['mat']:key=r['mat']
 else:key=(r['tone'],round(r['metal'],2),round(r['rough'],2),r['light'],'col' in r,r['cat'] if 'col' in r else '')
 if key in cache:return cache[key]
 if r['mat']:mat=gmat(key)
 else:
  h,mt,rr,glow,colors,owner=key
  mat,tr,p=surface(r['cat']+' • %06X'%h,h,rr,mt)
  if colors:
   vc=node(tr,'VertexColor',layer_name='pigment').outputs[0]
   setin(p,Base_Color=vc)
   if owner in ('Thrift','Trees','Brush','Hillside'):
    setin(p,Sheen_Weight=.1,Specular_IOR_Level=.22)
   elif owner in ('Old town','Arcade','Harbour'):
    n=noise(tr,tex(tr,'Object'),6.3,4);relief(tr,p,n,.009,.41)
    setin(p,Base_Color=mix(tr,.24,vc,n,'MULTIPLY'))
  if glow:setin(p,Emission_Color=sRGB(h),Emission_Strength=5.4 if r['cat']=='Tr' else 1.5)
 cache[key]=mat
 return mat
aabb=cam[min(selection)-f0:max(selection)-f0+1,9]
for r in M['art']:
 if opt.range and r.get('parent'):
  if opt.nocast and r['cat'] in ('G3','G4','G5','Tr'):continue
  if max(selection)<5220 and r['cat']=='G5':continue
  if min(selection)>6048 and max(selection)<6609 and r['cat'] in ('G3','G4'):continue
  if min(selection)>4878 and max(selection)<6609 and r['cat']=='G3':continue
 if r.get('parent')=='G5 scarf':continue
 if opt.noenv and not r.get('parent'):continue
 v=read(r['pos']);f=read(r['idx'],3,'<u4')
 if opt.range and r['cat'] in ('Thrift','Hillside','Trees','Brush'):
  if v[:,0].max()<aabb.min()-34 or v[:,0].min()>aabb.max()+34:continue
 if opt.range and r['cat']=='Lantern room' and max(selection)<5220:continue
 o=mesh(r.get('mat') or r['cat']+' | '+(r.get('parent') or 'coast'),v,f,imported(r),r.get('parent'),not r['flat'] and r['cat']!='G3',read(r['uv'],2) if 'uv' in r else None,read(r['col']) if 'col' in r else None,('06 • Port' if r['cat'] in ['Old town','Arcade','Harbour','Lantern room'] else '07 • Hedgerows') if not r.get('parent') else None)
 if r['cat']=='Hillside' or r['cat']=='Trees' and 178<v[:,0].mean()<200:later(o)
 if r['mat']=='pouch5':
  o.shape_key_add(name='Rest');b=o.shape_key_add(name='Breathing');w=v.copy()
  fac=S(.01,.275,-w[:,1])*S(-.19,.09,w[:,0])
  w[:,2]*=1+.045*fac;w[:,1]-=.0085*fac;b.data.foreach_set('co',w.ravel())
  bind(o.data.shape_keys,'key_blocks[1].value',.42+.29*np.sin(t*3.64)+.17*cam[:,12]*np.sin(t*12.7),step=3)
log('Imported hard surfaces',len(M['art']))
def down_mat(n,pic,power=.48,object_map=False,warm=0xfaf1dd):
 m,tr,p=surface(n,warm,.688,Sheen_Weight=.24,Sheen_Roughness=.54,Specular_IOR_Level=.23)
 v=tex(tr,'Object')
 if object_map:uv=vec(tr,'MULTIPLY',v,(1.32,1.44,1.36))
 else:uv=tex(tr,'UV')
 f=picture(tr,pic,uv,object_map)
 c=mix(tr,power,sRGB(warm),f)
 setin(p,Base_Color=c)
 a=relief(tr,p,f,.012,.49)
 q=vec(tr,'MULTIPLY',v,(.315,1.,1.))
 relief(tr,p,noise(tr,q,342,2),.00097,.39,a)
 return m
mantle=down_mat('Breast • ivory down','plume',.80)
vanes=down_mat('Scapulars • pearl and blush','materials/wing.png',.97)
g4wing=down_mat('Painted feather • warm white','materials/wing.png',.41)
soft=down_mat('Cervical down','plume',.67,True)
porcelain=simple('Faceted ivory',0xfff4de,.7)
filaments=simple('Sunlit barbules',0xf3e7d1,.69,Sheen_Weight=.32,Specular_IOR_Level=.18)
charcoal=simple('Hidden remiges',0x38373b,.669,Sheen_Weight=.24)
for rr in M['curves']:
 n=rr['name'];g=n[1];a=read(rr['path'],4).reshape(len(frames),rr['rows'],4);penn='pennant' in n
 mat=simple('Woven pennant',0xe7a134 if g=='3' else 0xae3422,.71) if penn else porcelain if g=='3' else soft
 o=pathcurve(n,rr['parent'],a[K],mat,1,0 if g=='3' else 4)
 for i in range(rr['rows']):
  prefix='splines[0].points[%d].'%i
  for j in range(3):bind(o.data,prefix+'co',a[:,i,j],j,2)
  bind(o.data,prefix+'radius',a[:,i,3],step=2)
# Sparse nonuniform fibres, swept out of the continuous mantle. Width tapers to under a pixel.
def strands(n,parent,root,tip,bend,width,mat,flutter=0):
 root=np.asarray(root);tip=np.asarray(tip);bend=np.asarray(bend);count=len(root)
 q=np.linspace(0,1,6)[None,:,None]
 center=root[:,None,:]*(1-q)+tip[:,None,:]*q+4*q*(1-q)*bend[:,None,:]
 tangent=tip-root
 side=np.cross(tangent,rng.normal(0,.37,(count,3))+[0.,0.,1.])
 side/=np.maximum(.00001,np.linalg.norm(side,axis=1,keepdims=True))
 thick=(1-q**1.4)*np.asarray(width).reshape(-1,1,1)*side[:,None,:]
 v=np.stack((center-thick,center+thick),axis=2).reshape(-1,3)
 f=(grid(6,2)[None,:,:]+np.arange(count)[:,None,None]*12).reshape(-1,4)
 o=mesh(n,v,f,mat,parent);o.visible_shadow=False;o.visible_diffuse=False
 if flutter:
  o.shape_key_add(name='Rest')
  for j in [0,1]:
   b=o.shape_key_add(name='Wind '+str(j));b.slider_min=-1
   drift=(rng.normal(size=(count,1,3))*.51+[-.34,.9,.22])*flutter*q**1.75
   w=v+np.repeat(drift,2,axis=1).reshape(-1,3)
   b.data.foreach_set('co',w.astype('f').ravel())
   bind(o.data.shape_keys,'key_blocks[%d].value'%(j+1),(.26+.56*cam[:,12])*np.sin(t*(13.2+j*7.91)+j+len(n)*.5),step=2)
 return o
def interp(rows,x):
 a=np.asarray(rows,float);k=np.clip(np.searchsorted(a[:,0],x)-1,0,len(a)-2);u=(x-a[k,0])/(a[k+1,0]-a[k,0]);d=np.gradient(a[:,1:],a[:,0],axis=0)
 v=(a[k+1,0]-a[k,0])[...,None];u=u[...,None]
 return ((1-3*u*u+2*u**3)*a[k,1:]+(3*u*u-2*u**3)*a[k+1,1:]+v*(u*(1-u)**2*d[k]+u*u*(u-1)*d[k+1]))
def loft(n,par,rows,mat,side=1,kind='body',nz=84,na=76,groom=0):
 def form(x,a):
  y,z,ry,rz=np.moveaxis(interp(rows,x),-1,0)
  if kind=='wing':
   h=(.0053*np.sin(43*np.cos(a)+8*x+np.sin(x*17+2*a))+.0039*np.sin(19*x+9*np.sin(a)+2*np.cos(a))+.0029*np.sin(69*np.cos(a)+7*x))*S(-1.05,-.66,x)*(1-S(.20,.432,x))
   rz+=h;ry+=h*.59
  return np.stack([x,y+ry*np.cos(a),side*(z+rz*np.sin(a))],-1)
 start,end=rows[0][0],rows[-1][0]
 X,A=np.meshgrid(np.linspace(start,end,nz),np.arange(na)*tau/na,indexing='ij')
 V=form(X,A);Y=V[:,:,1];uv=np.stack([np.clip((X-start)/(end-start)*.966+.017,.018,.99),np.clip(.54+(Y-.018)/(.71 if kind=='wing' else 1.01),.025,.99)],-1)
 o=mesh(n,V,grid(nz,na,True,side==1),mat,par,True,uv)
 if groom:
  u=rng.random(groom);x=start+(end-start)*(.122+.85*rng.random(groom))
  a=(u-.5)*tau if kind!='wing' else -.03+u*(pi+.07)
  lng=(.029+.107*rng.random(groom)**1.5)*np.clip((x-start)*5,.38,1)
  angle=a+.17*lng+.052*rng.standard_normal(groom)
  base=form(x,a);top=form(np.maximum(start,x-lng),angle)
  normal=np.column_stack((np.zeros(groom),np.cos(a),side*np.sin(a)))
  lift=rng.uniform(.001,.014,(groom,1));top+=normal*lift;top[:,1]-=lng*(.065+rng.normal(0,.043,groom))
  base-=normal*.003;bow=normal*rng.uniform(.001,.009,(groom,1))
  strands(n+' | down',par,base,top,bow,rng.uniform(.00028,.00145,groom),filaments,.0057 if kind=='wing' else 0)
 return o
trunk=[[-1.046,.136,0,.008,.013],[-.891,.111,0,.094,.16],[-.625,.03,0,.255,.316],[-.34,-.014,0,.363,.415],[-.098,-.022,0,.427,.413],[.14,.019,0,.422,.382],[.33,.089,0,.332,.298],[.453,.123,0,.214,.174],[.491,.133,0,.127,.104],[.51,.131,0,.003,.003]]
wing=[[-1.031,.134,-.188,.006,.009],[-.886,.084,-.136,.091,.070],[-.695,.016,-.034,.182,.112],[-.437,-.039,.025,.251,.143],[-.178,-.051,.048,.293,.153],[.059,-.031,.044,.287,.138],[.242,-.019,-.001,.235,.121],[.365,-.011,-.035,.156,.081],[.418,.0,-.059,.066,.049],[.435,.003,-.063,.002,.002]]
def skin(n,web=False):
 m,tr,p=surface(n,0xaa7156,.546,Subsurface_Weight=.14 if web else .079,Subsurface_Scale=.0038,Coat_Weight=.045,Coat_Roughness=.42)
 v=tex(tr,'Object');v=vec(tr,'MULTIPLY',v,(1,.45 if not web else 1.,1.))
 a=noise(tr,v,13.,4,.666);c=ramp(tr,a,[(.13,0x62443b if not web else 0x704336),(.48,0x9e644b if not web else 0xba7254),(.81,0xda9a75 if not web else 0xdda17a)])
 q=node(tr,'TexVoronoi',v,feature='DISTANCE_TO_EDGE');setin(q,Scale=96 if not web else 183)
 dist=q.outputs[0];f=ramp(tr,dist,[(.02,.0),(.115,.82),(.414,1.)])
 setin(p,Base_Color=mix(tr,.22,c,f,'MULTIPLY'));norm=relief(tr,p,f,.00119,.48)
 relief(tr,p,noise(tr,v,332,2),.00052,.37,norm)
 return m
skinMat=skin('Scaled tarsometatarsus');web=skin('Translucent interdigital folds',True);horn=simple('Horn tips',0x503932,.42);sienna=simple('Dusk at hock',0x955642,.54)
def limb(parent,kind,rows,mat):
 n=128 if kind!='thigh' else 54;a,b=np.meshgrid(np.linspace(rows[0][0],rows[-1][0],n),np.arange(36)*tau/36,indexing='ij')
 off,r,l=np.moveaxis(interp(rows,a),-1,0)
 ripple=(.00098*np.sin(161*a+.8*np.sin(b*3)+.46*np.sin(11*b))+.00032*np.sin(313*a+np.sin(7*b)))*np.clip(.66+.39*np.cos(b),0,1) if kind!='thigh' else 0
 v=np.stack([off+(r+ripple)*np.cos(b),a,(l+ripple)*np.sin(b)],axis=-1)
 mesh(kind+' • continuous flexor',v,grid(*a.shape,True),mat,parent)
part('contact')
def leg(P,s):
 def at(k):return P+k+' '+str(s)
 limb(at('thigh'),'thigh',[[-.11,0,.063,.061],[.136,.014,.139,.121],[.416,.023,.118,.097],[.746,.014,.086,.072],[.918,0,.071,.062],[1.045,0,.042,.04],[1.087,0,.001,.001]],soft)
 limb(at('shank'),'shank',[[-.046,0,.029,.032],[.12,.004,.049,.047],[.36,.009,.038,.038],[.61,.006,.027,.03],[.83,.002,.023,.025],[1,0,.033,.032],[1.06,0,.014,.013]],skinMat)
 limb(at('ankle'),'ankle',[[-.066,0,.009,.012],[.022,0,.034,.032],[.185,-.004,.023,.024],[.41,-.006,.019,.021],[.72,-.007,.021,.025],[.91,-.005,.027,.029],[1.013,0,.03,.029],[1.055,0,.011,.01]],skinMat)
 for q in [-1,1]:pathcurve('Tendon',at('ankle'),[(-.018,.076,.018*q,.42),(-.022,.181,.013*q,1),(-.019,.62,.016*q,.87),(-.025,.883,.02*q,.57),(-.019,.96,.022*q,.21)],skinMat,.0045)
 sphere('Heel • flexion',at('joint'),(.035,0,0),(.962,.92,.936),skinMat)
 sphere('Knee • covered',at('patella'),(0,0,0),(.94,.88,.894),skinMat)
 par=at('f')
 sphere('Heel pad',par,(-.047,.068,0),(.050,.029,.043),web,32)
 fitted=True
 def toe(j,u):return toe_point(j,u,s,fitted)
 for j in range(4):
  u=np.linspace(0,1,22);r=.0039+.012*(1-u)**.87+.002*(.5+.5*np.sin(7*pi*u))**3
  v=toe(j,u);pathcurve('Articulated digit '+str(j+1),par,np.column_stack((v,r)),skinMat,1,2)
  d=v[-1]-v[-3];p=v[-1];pathcurve('Worn keratin',par,[(*p,.0058),(*(p+d*.317+[0,.002,0]),.0032),(*(p+d*.57-[0,.004,0]),.00028)],horn,1)
  if j==3:continue
  U,V=np.meshgrid(np.linspace(.014,.974,39),np.linspace(0,1,18),indexing='ij')
  v=foot_web(j,U,V,s,fitted)
  o=mesh('Scalloped web '+str(j+1),v,grid(*U.shape,rev=s>0),web,par);o.modifiers.new('Skin','SOLIDIFY').thickness=.0018
 pathcurve('Rear spur',par,[(-.061,.069,0,.011),(-.094,.059,s*.009,.007),(-.114,.046,s*.012,.001)],horn,1)
iris,tr,p=surface('Cornea | amber radial stroma',0x513826,.154,Coat_Weight=.89,Coat_Roughness=.038,IOR=1.376)
v=tex(tr);sep=node(tr,'SeparateXYZ',v)
xx=mathn(tr,'SUBTRACT',sep.outputs[0],.505);yy=mathn(tr,'SUBTRACT',sep.outputs[1],.496)
d=mathn(tr,'SQRT',mathn(tr,'ADD',mathn(tr,'MULTIPLY',xx,xx),mathn(tr,'MULTIPLY',yy,yy)))
f=ramp(tr,d,[(.0,0x060806),(.162,0x090706),(.179,0x956431),(.317,0xb89864),(.393,0x5a3e2a),(.422,0x38211d),(.5,0x7c4634)])
a=mathn(tr,'ARCTAN2',xx,yy);noiseiris=noise(tr,node(tr,'CombineXYZ',a,d,.45).outputs[0],33,2)
setin(p,Base_Color=mix(tr,.53,f,noiseiris,'MULTIPLY'))
for g in [4,5]:
 P='G%d '%g;hero=g==5
 if hero:
  breast=[[-.948,.082,0,.009,.024],[-.845,.054,0,.106,.171],[-.625,.014,0,.241,.316]]+trunk[3:]
 else:breast=trunk
 loft('Mantle',P+'thorax',breast,mantle if hero else g4wing,groom=2860 if hero else 380)
 for s in [-1,1]:
  par=P+'covert '+str(s)
  loft('Folded wing',par,wing,vanes if hero else g4wing,s,'wing',119,88,3570 if hero else 600)
  if hero:loft('Folded primaries',par,[[-1.122,.079,-.225,.003,.002],[-.978,.052,-.185,.062,.045],[-.789,-.023,-.133,.074,.078],[-.491,-.14,-.085,.079,.101],[-.325,-.141,-.04,.04,.052],[-.313,-.13,-.03,.002,.002]],charcoal,s,'tips',54,32)
  if hero:
   nn=390;u=rng.random(nn);l=rng.random(nn)
   roots=np.stack([-.761-.131*l,.091-.171*u,(-.132+.089*np.sin(pi*u))*s],-1)
   tips=roots+np.column_stack((-.215-.102*l,.015+.037*u+rng.normal(0,.009,nn),-(.085+.033*l)*s))
   strands('Dark rectrices',par,roots,tips,np.column_stack((u*0,.022-.031*u,.014*u*s)),rng.uniform(.0004,.0039,nn),charcoal,.014)
  # Wrapped leading edge converges on the brake hood.
  wrist=[[.055,1.637,.312,.086,.067],[.203,1.57,.357,.144,.118],[.358,1.474,.336,.122,.104],[.50,1.392,.295,.092,.074],[.612,1.327,.262,.069,.061],[.672,1.278,.25,.048,.047],[.708,1.245,.249,.006,.009]]
  if hero:
   wrist[0]=[.009,1.643,.217,.081,.078];wrist[1]=[.184,1.583,.309,.172,.114];wrist[2]=[.35,1.459,.317,.123,.118]
  if not hero:wrist=[[x-.087*u/5,y,z+.073*u/5,ry,rz] for u,(x,y,z,ry,rz) in enumerate(wrist)]
  loft('Carpal bend',P+'cycle',wrist,soft,s,'wrist',48,36,471 if hero else 92)
  if hero:
   # Soft feather tracts cover the carpal bend. A comb of paired fine fibres follows each rachis.
   count=127;u=rng.random(count);h=rng.random(count)
   roots=np.stack((.32+.211*u,1.46-.117*u+.162*(h-.44),(.428-.091*u-.076*(h-.5)**2)*s),1)
   shift=np.stack((-.101-.072*u,.09+.054*(.7-h),(.004+.034*u)*s),1)
   delta=np.repeat(shift,8,axis=0);init=np.repeat(roots,8,axis=0);spread=rng.normal(0,.005,len(init))
   init[:,1]+=spread;init[:,2]+=s*rng.normal(0,.002,len(init))
   bend=np.column_stack((spread*.6,spread*1.17,.009*s+spread*.4));delta[:,1]+=spread*1.87
   strands('Carpal coverts',P+'cycle',init,init+delta,bend,rng.uniform(.00022,.000773,len(init)),filaments,.0054)
   # The shallow asymmetric feathers of the scapular tract feather into the flank.
   n=771;u=rng.random(n);a=rng.uniform(.03,1.19,n);x=-.712+.932*u
   def wing_f(x,ang):
    yy,zz,ry,rz=np.moveaxis(interp(wing,x),-1,0)
    return np.stack([x,yy+ry*np.cos(ang),s*(zz+rz*np.sin(ang))],-1)
   bases=wing_f(x,a);tips=wing_f(x-.078-rng.random(n)*.172,a+.094*rng.random(n))
   rise=np.column_stack((u*0,np.cos(a),s*np.sin(a)))
   strands('Scapular veil',par,bases-.006*rise,tips+rise*rng.uniform(.003,.023,(n,1)),rise*.0091,rng.uniform(.00025,.00166,n),filaments,.0108)
  leg(P,s)
  eye=obj('Wet eye',parent=P+'head');eye.location=(.0488,.0984,.174*s);eye.rotation_euler.y=.204*s
  sphere('Limbus',eye,(0,0,0),(.0261,.0257,.01286),iris,56)
  blink=np.ones(len(t))
  for v in [76.55,85.48,88.8,91.14,94.92,100.61,102.96,106.41,111.92,117.53,122.61]:
   blink-=.925*np.exp(-((t-v-.068*(g-5))/.047)**2)
  bind(eye,'scale',blink,1,step=1)
  bind(eye,'rotation_euler',s*(.204+.052*np.sin(t*2.95)+.046*np.cos(t*6.1)),1,step=3)
  if hero:
   # The translucent lower lid slides over the cornea during the blink.
   slip=obj('Nictitating membrane',parent=P+'head');slip.location=eye.location;slip.rotation_euler.y=.204*s
   film=simple('Rose eyelid',0xb07d6c,.47,Subsurface_Weight=.045,Subsurface_Scale=.003)
   sphere('Lower lid',slip,(0,0,0),(.0265,.0267,.01321),film,36)
   bind(slip,'scale',np.clip((1-blink)*1.34,.0001,1),1)
   bind(slip,'location',s*(.171+.0039*(1-blink)),2)
   # A nape tract softens the change of direction between the skull and the live neck spline.
   n=684;u=rng.random(n);a=rng.random(n);x=-.119-.191*u
   bases=np.column_stack((x,.104-.164*a,s*(.179-.084*u**2+.015*np.sin(pi*a)-.048*a**2)))
   ends=bases+np.column_stack((-.036-.115*rng.random(n),-.029-.11*a,s*(-.017-.031*u+.016*rng.random(n))))
   strands('Ear coverts',P+'head',bases,ends,np.column_stack((-.017*u,.014*u,s*(.025-.022*u))),rng.uniform(.00023,.00113,n),filaments,.0074)
  n=523 if hero else 168;u=rng.random(n);f=rng.random(n);x=-.084-.148*u+rng.normal(0,.035,n);y=.219-.206*u+rng.normal(0,.014,n)
  z=(.039+.137*np.sin(u*2.55))*s;v=np.stack((x,y,z),1)
  tip=v+np.column_stack((-.086-.139*f,-.012-.089*u+.043*np.cos(u*3.7)+rng.normal(0,.021,n),s*(rng.random(n)-.729)*.044))
  strands('Crest | swept hairs',P+'head',v,tip,np.column_stack((-.004*f,.025-.023*u,.012*s*u)),rng.uniform(.00029,.00141,n),filaments,.012)
lamp=light('Lantern • filament','POINT','Transfer light',(0,-.32,.064),3.8,0xff9b37);lamp.data.shadow_soft_size=.109
bind(lamp.data,'energy',.9+4.5*S(78.6,89.6,t)+.15*np.sin(t*8),step=4)
log('Plumage and living skin')
