# Build the physically lit second act in Blender 5.2. Local design coordinates are X forward, Y up.
import bpy,sys,os,math,time,json,random,argparse
from pathlib import Path
from math import pi,tau,sin,cos,sqrt,exp
from mathutils import Vector
import numpy as np
T0=time.time()
D=Path(__file__).resolve().parent
os.chdir(D)
ap=argparse.ArgumentParser()
ap.add_argument('--frames',default='6135');ap.add_argument('--width',type=int,default=1280)
ap.add_argument('--spp',type=int,default=6);ap.add_argument('--prefix',default='qa/look')
ap.add_argument('--save',action='store_true');ap.add_argument('--nocast',action='store_true');ap.add_argument('--noenv',action='store_true')
ap.add_argument('--still-png',action='store_true');ap.add_argument('--range',type=int,nargs=2);ap.add_argument('--animate',action='store_true');ap.add_argument('--draft',action='store_true');ap.add_argument('--cpu',action='store_true')
opt=ap.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
def log(*args):print('TIDE',round(time.time()-T0,2),*args,flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
R=sc.render
R.engine='CYCLES'
C=sc.cycles
prefs=bpy.context.preferences.addons['cycles'].preferences
if not opt.cpu:
 prefs.compute_device_type='OPTIX';prefs.refresh_devices()
 for dev in prefs.devices:dev.use=dev.type=='OPTIX'
 C.device='GPU'
 log([dev.name for dev in prefs.devices if dev.use])
R.fps=60;R.resolution_percentage=100;R.resolution_x=opt.width;R.resolution_y=opt.width*9//16
C.use_auto_tile=False
if opt.range or opt.still_png:
 # Share memory gracefully when another window already occupies most of the GPU.
 try:
  import subprocess
  free=int(subprocess.check_output(['nvidia-smi','--query-gpu=memory.free','--format=csv,noheader,nounits'],timeout=7).splitlines()[0])
  if free<3640:
   C.use_auto_tile=True;C.tile_size=1920
  log('GPU free MiB',free,'tile mode',C.use_auto_tile)
 except Exception:pass
R.use_persistent_data=True;R.use_motion_blur=not opt.draft;R.motion_blur_shutter=.33
C.samples=opt.spp;C.max_bounces=3;C.diffuse_bounces=1;C.glossy_bounces=2;C.transmission_bounces=3;C.transparent_max_bounces=6
C.caustics_reflective=False;C.caustics_refractive=False;C.sample_clamp_indirect=3.2;C.use_adaptive_sampling=False
C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE' if opt.cpu or opt.spp>=24 else 'OPTIX';C.denoising_use_gpu=not opt.cpu
C.use_animated_seed=False;C.seed=37;C.blur_glossy=.48
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=0
R.image_settings.file_format='JPEG';R.image_settings.quality=99;R.image_settings.color_mode='RGB'
M=json.loads(Path('cache/scene.json').read_text());raw=Path('cache/scene.bin').read_bytes()
def read(ref,w=3,d='<f4'):return np.frombuffer(raw,d,count=ref[1],offset=ref[0]).reshape((-1,w)).copy()
f0=M['start'];f1=M['last'];frames=np.arange(f0,f1+1);t=frames/60;cam=read(M['camera'],17)
sc.frame_start=f0;sc.frame_end=f1
selection=[int(x) for x in opt.frames.split(',')]
if opt.range:selection=list(range(opt.range[0],opt.range[1]+1))
still=len(selection)==1 and not(opt.animate or opt.save)
K=selection[0]-f0
def S(a,b,x):
 w=np.clip((x-a)/(b-a),0,1);return w*w*(3-2*w)
rng=np.random.default_rng(411);random.seed(411)
col={};objs={};axis=None
def collection(key):
 if key not in col:
  c=bpy.data.collections.new(key);sc.collection.children.link(c);col[key]=c
 return col[key]
def obj(n,data=None,parent=None,group=None):
 q=bpy.data.objects.new(n,data)
 if isinstance(parent,str):parent=objs[parent]
 if group is None:group=parent.users_collection[0].name if parent and parent!=axis else 'Scenery'
 collection(group).objects.link(q);q.parent=parent or axis
 if data is None:q.empty_display_size=.058
 return q
axis=obj('Road coordinates | X travel • Y height',group='Stage');axis.rotation_euler.x=pi/2
def bind(data,path,v,index=-1,step=1,force=False):
 v=np.asarray(v)
 if still or not force and np.ptp(v)<1.e-7:
  prop=path.split('.')[-1];owner=data.path_resolve(path.rsplit('.',1)[0]) if '.' in path else data
  if index==-1:setattr(owner,prop,float(v[K]))
  else:getattr(owner,prop)[index]=float(v[K])
  return
 if not data.animation_data or not data.animation_data.action:
  data.animation_data_create();data.animation_data.action=bpy.data.actions.new(data.name)
 act=data.animation_data.action
 fc=act.fcurve_ensure_for_datablock(data,path,index=max(0,index))
 n=frames[::step];z=v[::step];p=fc.keyframe_points;p.add(len(n))
 p.foreach_set('co',np.column_stack((n,z)).astype(np.float32).reshape(-1));p.foreach_set('interpolation',np.ones(len(n),np.int32));fc.update()
def xf(o,v):
 o.rotation_mode='QUATERNION'
 for i in range(3):bind(o,'location',v[:,i],i)
 for i in range(4):bind(o,'rotation_quaternion',v[:,i+3],i)
 if v.shape[1]==10:
  for i in range(3):bind(o,'scale',v[:,7+i],i)
def later(o):
 if still:o.hide_render=selection[0]<6609
 else:
  for n,h in [(6608,True),(6609,False)]:o.hide_render=h;o.keyframe_insert('hide_render',frame=n)
def sRGB(h):
 if isinstance(h,(tuple,list)):return tuple(h)
 if type(h)==str:h=int(h.replace('#',''),16)
 c=[((h>>i)&255)/255 for i in (16,8,0)];return tuple((u/12.92 if u<=.04045 else ((u+.055)/1.055)**2.4) for u in c)+(1.,)
def node(tree,k,*ins,**kwargs):
 n=tree.nodes.new('ShaderNode'+k)
 for a,b in kwargs.items():setattr(n,a,b)
 for i,v in enumerate(ins):
  if v is not None:plug(tree,v,n.inputs[i])
 return n
def plug(tree,value,socket):
 if isinstance(value,bpy.types.NodeSocket):tree.links.new(value,socket)
 else:socket.default_value=value
def setin(n,**kw):
 for k,v in kw.items():plug(n.id_data,v,n.inputs[k.replace('_',' ')])
def surface(n,c=0xffffff,r=.58,m=0.,**kw):
 mat=bpy.data.materials.new(n);mat.use_nodes=True;tree=mat.node_tree;p=tree.nodes.get('Principled BSDF')
 setin(p,Base_Color=sRGB(c),Roughness=r,Metallic=m,**kw)
 return mat,tree,p
def simple(*args,**kwargs):return surface(*args,**kwargs)[0]
def mathn(tree,k,*v):return node(tree,'Math',*v,operation=k).outputs[0]
def vec(tree,k,*v):return node(tree,'VectorMath',*v,operation=k).outputs[0]
def mix(tree,f,x,y,k='MIX'):return node(tree,'MixRGB',f,x,y,blend_type=k).outputs[0]
def ramp(tree,f,keys):
 n=node(tree,'ValToRGB',f);rs=n.color_ramp.elements;rs.remove(rs[1])
 for j,(u,h) in enumerate(keys):
  e=rs.new(u) if j else rs[0];e.position=u;e.color=sRGB(h) if not isinstance(h,float) else (h,h,h,1.)
 return n.outputs[0]
def tex(tree,k='Generated'):return node(tree,'TexCoord').outputs[k]
def noise(tree,v,scale,d=3.,rough=.59,dist=0):
 n=node(tree,'TexNoise',v);setin(n,Scale=scale,Detail=d,Roughness=rough,Distortion=dist);return n.outputs[0]
def picture(tree,f,v=None,box=False):
 path=(Path('../coast/assets')/(f+'.png')) if '/' not in f else Path(f)
 n=node(tree,'TexImage',v);n.image=bpy.data.images.load(str(path.resolve()),check_existing=True)
 if box:n.projection='BOX';n.projection_blend=.3
 return n.outputs[0]
def relief(tree,p,f,h=.01,amount=.4,base=None):
 n=node(tree,'Bump');setin(n,Strength=amount,Distance=h,Height=f)
 if base: setin(n,Normal=base)
 setin(p,Normal=n.outputs[0]);return n.outputs[0]
def mesh(name,V,F,mat=None,parent=None,smooth=True,uv=None,colors=None,group=None):
 v=np.ascontiguousarray(V,np.float32).reshape(-1,3);f=np.ascontiguousarray(F,np.int32);nv=len(v);nf=len(f);ni=f.size
 me=bpy.data.meshes.new(name);me.vertices.add(nv);me.vertices.foreach_set('co',v.reshape(-1))
 me.loops.add(ni);me.loops.foreach_set('vertex_index',f.reshape(-1));me.polygons.add(nf);me.polygons.foreach_set('loop_start',np.arange(0,ni,f.shape[1],dtype=np.int32))
 if smooth:me.polygons.foreach_set('use_smooth',np.ones(nf,np.bool_))
 me.update(calc_edges=True)
 if uv is not None:me.uv_layers.new(name='Surface').data.foreach_set('uv',np.asarray(uv,np.float32).reshape(-1,2)[f.reshape(-1)].ravel())
 if colors is not None:
  rgb=np.asarray(colors,np.float32).reshape(-1,3);attr=me.color_attributes.new(name='pigment',type='FLOAT_COLOR',domain='POINT')
  attr.data.foreach_set('color',np.column_stack([rgb,np.ones(nv,np.float32)]).ravel())
 if mat:me.materials.append(mat)
 return obj(name,me,parent,group)
def grid(n,m,wrap=False,rev=False):
 w=m if wrap else m-1;i=np.arange(n-1)[:,None]*m+np.arange(w);j=i+1
 if wrap:j[:,-1]-=m
 f=np.stack([i,i+m,j+m,j],axis=2).reshape(-1,4)
 return f[:,::-1] if rev else f
def sphere(n,par,o,scale,mat,s=24):
 a,b=np.meshgrid(np.linspace(.0002,pi-.0002,s//2+1),np.arange(s)*tau/s,indexing='ij')
 pts=np.stack([np.sin(a)*np.cos(b),np.sin(a)*np.sin(b),np.cos(a)],-1)
 return mesh(n,pts*scale+o,grid(*a.shape,True),mat,par)
def box(n,pos,r,mat,par=None,bevel=0):
 v=np.array([[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]])*r+pos
 o=mesh(n,v,[[0,3,2,1],[4,5,6,7],[0,1,5,4],[2,3,7,6],[3,0,4,7],[1,2,6,5]],mat,par,False)
 if bevel:
  b=o.modifiers.new('Edge radius','BEVEL');b.width=bevel;b.segments=2
 return o
def pathcurve(name,par,pts,mat,rad=.01,res=2):
 cu=bpy.data.curves.new(name,'CURVE');cu.dimensions='3D';cu.bevel_depth=rad;cu.bevel_resolution=res;cu.use_fill_caps=True;cu.resolution_u=3
 sp=cu.splines.new('NURBS');sp.points.add(len(pts)-1);sp.order_u=min(3,len(pts));sp.use_endpoint_u=True
 for v,xyz in zip(sp.points,pts):v.co=(*xyz[:3],1);v.radius=xyz[3] if len(xyz)>3 else 1
 cu.materials.append(mat);return obj(name,cu,par)
def light(name,kind,parent,pos,power,color):
 d=bpy.data.lights.new(name,kind);d.energy=power;d.color=sRGB(color)[:3]
 o=obj(name,d,parent);o.location=pos;return o
for r in M['objects']:
 name=r['name'];g=name[:2];group={'G0':'01 • Paper','G1':'01 • Paper','G2':'01 • Paper','G3':'02 • Cut forms','G4':'03 • Painted ivory','G5':'04 • Great white pelican','Tr':'05 • Relay'}.get(g,'08 • Events')
 objs[name]=obj(name,group=group)
for r in M['objects']:
 o=objs[r['name']];o.parent=objs.get(r.get('parent'),axis);xf(o,read(r['keys'],10))
ca=bpy.data.cameras.new('35mm • coastal unit');ca.sensor_width=36;ca.sensor_fit='HORIZONTAL';ca.clip_start=.06;ca.clip_end=1350;ca.dof.use_dof=True
ca.dof.aperture_blades=9;ca.dof.aperture_fstop=3.42;ca.dof.aperture_ratio=1.065
camera=obj('Tracking unit',ca,group='Stage');sc.camera=camera;xf(camera,cam)
bind(ca,'dof.aperture_fstop',np.where(cam[:,11]<4,2.16,np.where(cam[:,11]>11,5.,3.46)));bind(ca,'lens',cam[:,7]);bind(ca,'dof.focus_distance',cam[:,8])
# A true edit has no exposure spanning the two different lenses.
for cut in (81,84.37,87.61,99.48,101.87,103.49,105.44,110.14):
 fc=math.ceil(cut*60)
 for j,v in [(-2,.33),(-1,.001),(0,.001),(1,.33)]:
  R.motion_blur_shutter=v;R.keyframe_insert(data_path='motion_blur_shutter',frame=fc+j)
log('Animation controls')
def part(name):exec(compile(Path(name+'.py').read_text(encoding='utf8'),name+'.py','exec'),globals())
part('plumage')
if not opt.noenv:part('shore')
part('light')
for i in (range(3) if (max(selection)>=6609 and not opt.nocast) or opt.save else []):
 m,tr,p=surface('Paper cel '+str(i));out=tr.nodes.get('Material Output')
 im=node(tr,'TexImage');im.image=bpy.data.images.load(str(Path('ink/Paper_06608.png').resolve()),check_existing=True);im.image.source='SEQUENCE';im.image_user.frame_start=6608;im.image_user.frame_offset=6607;im.image_user.frame_duration=1065;im.image_user.use_auto_refresh=True
 em=node(tr,'Emission',im.outputs['Color'],1.25);alpha=node(tr,'MixShader',im.outputs['Alpha'],node(tr,'BsdfTransparent').outputs[0],em.outputs[0])
 plug(tr,alpha.outputs[0],out.inputs[0]);u=i/3
 o=mesh('Watercolour '+str(i),np.array([[-1,-1,0],[1,-1,0],[1,1,0],[-1,1,0]])*1.725,[[0,1,2,3]],m,'G%d paper'%i,False,[[u,0],[u+1/3,0],[u+1/3,1],[u,1]])
 o.visible_glossy=False;o.visible_diffuse=False;later(o)
if max(selection)<5220 and not opt.save and not opt.noenv:
 for m in list(sc.objects):
  if m.name.startswith(('Layered headland','Wave-cut','Fracture','Offshore','Distant mountain','Shingle','Horizon','Wind sea','Phare','Fresnel','Lantern room')):m.hide_render=True
 for o in sc.objects:
  if o.name.startswith('G5') or o.users_collection[0].name[:2]=='04':o.hide_render=True
 o=mesh('Basin',[[118,-.628,-85],[210,-.628,-85],[210,-.628,1],[118,-.628,1]],[[0,3,2,1]],sea,colors=np.zeros((4,3)))
if opt.range and max(selection)<6609 and min(selection)>6048:
 for c in col:
  if c[:2] in ('01','02','03'):col[c].hide_render=True
if opt.nocast:
 for c in col:
  if c[:2] in ('01','02','03','04','05'):col[c].hide_render=True
for material in bpy.data.materials:
 material.cycles.emission_sampling='NONE'
sc.world.cycles.sampling_method='NONE'
C.use_light_tree=False
log('Constructed',len(bpy.data.objects),'objects')
sc.frame_set(selection[0])
if opt.save:
 part('organize')
 bpy.ops.wm.save_as_mainfile(filepath=str(D/'Passage.blend'),compress=True,relative_remap=False)
 log('Saved stage')
if opt.still_png:
 R.image_settings.file_format='PNG';R.image_settings.compression=24
if opt.range:
 sc.frame_start=selection[0];sc.frame_end=selection[-1]
 R.filepath=os.path.abspath(opt.prefix+'_#####') 
 R.use_overwrite=False;R.use_placeholder=False
 def written(s,*args):
  log('Frame',s.frame_current)
 bpy.app.handlers.render_write.append(written)
 bpy.ops.render.render(animation=True);log('Finished render')
elif not opt.save or opt.animate:
 for q in selection:
  sc.frame_set(q);R.filepath=os.path.abspath(opt.prefix+'_%05d'%q+('.png' if opt.still_png else '.jpg'))
  tic=time.time();bpy.ops.render.render(write_still=True);log('Frame',q,round(time.time()-tic,2),'s')
