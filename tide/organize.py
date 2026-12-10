# A clean stage for lighting and animation review after extraction.
sc.name='THE ROAD WE DREW | Coastal unit'
for f,n in [(4320,'10 | The harbour'),(4525,'Stone'),(4860,'11 | Wheels'),(5012,'Kingfisher'),(5063,'Painted ivory'),(5257,'12 | The lantern'),(5609,'Pass'),(5969,'13 | The great white'),(6113,'Bicycle'),(6210,'Weight and rebound'),(6327,'Across the channel'),(6609,'14 | Return'),(7140,'15 | Six riders'),(7440,'16 | Clean plate dissolve')]:
 sc.timeline_markers.new(n,frame=f)
for tr in [m.node_tree for m in bpy.data.materials if m.node_tree]+[sc.world.node_tree]:
 nodes=tr.nodes
 def place(n,depth,memo):
  if n in memo and memo[n]>=depth:return
  memo[n]=depth
  for inp in n.inputs:
   for link in inp.links:place(link.from_node,depth+1,memo)
 memo={}
 for n in nodes:
  if n.type in ('OUTPUT_WORLD','OUTPUT_MATERIAL'):place(n,0,memo)
 y={}
 for n,d in sorted(memo.items(),key=lambda a:a[1]):
  n.location=(625-317*d,y.get(d,310));y[d]=n.location.y-(665 if n.type=='BSDF_PRINCIPLED' else 394 if n.type in ('TEX_IMAGE','TEX_NOISE','TEX_VORONOI') else 288)
 for n in nodes:
  if n not in memo:n.location=(931,-540)
for img in bpy.data.images:
 if img.source in ('FILE','SEQUENCE') and img.filepath:
  img.filepath='//'+os.path.relpath(bpy.path.abspath(img.filepath),D).replace(chr(92),'/')
for area in bpy.context.screen.areas if bpy.context.screen else []:
 if area.type=='VIEW_3D':
  area.spaces.active.region_3d.view_perspective='CAMERA';area.spaces.active.overlay.show_overlays=False;area.spaces.active.shading.color_type='TEXTURE';area.spaces.active.clip_end=1420
guide=bpy.data.texts.new('READ ME • Coastal unit')
guide.write('THE ROAD WE DREW\n\n4320–7746 / 60 frames per second | 3840 × 2160\n\nG4 at 5116, transfer 5610, G5 head 6027, full figure 6142, pedal 6273, wide 6488, six riders 7297.\n\nPlease keep tide/ink, tide/materials and coast/assets in their relative locations. For the credits and clean plate dissolve use the supplied finishing script. The path-traced set includes the same physical body controls used to generate the print.\n')
sc.frame_end=7746;sc.frame_set(6142)
C.samples=36;C.use_adaptive_sampling=True;C.adaptive_threshold=.028;C.use_denoising=True
R.image_settings.file_format='PNG';R.image_settings.compression=22;R.filepath='//frames/Coast_'
bpy.context.preferences.filepaths.save_version=0

