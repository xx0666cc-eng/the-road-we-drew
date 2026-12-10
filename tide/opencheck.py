import bpy,os,sys,json
from pathlib import Path
sc=bpy.context.scene
images={i.name:bpy.path.abspath(i.filepath) for i in bpy.data.images if i.filepath and i.source in ('FILE','SEQUENCE')}
print('TIDE input textures',images)
assert all(Path(p).is_file() for p in images.values()) and all(not os.path.isabs(i.filepath) or i.filepath.startswith('//') for i in bpy.data.images if i.filepath and i.source in ('FILE','SEQUENCE'))
assert all(Path(f'ink/Paper_{f:05d}.png').is_file() for f in range(6607,7674))
assert sc.render.engine=='CYCLES' and (sc.render.resolution_x,sc.render.resolution_y)==(3840,2160) and sc.render.fps==60
info={'objects':len(sc.objects),'geometry':sum(len(o.data.polygons) for o in sc.objects if o.type=='MESH'),'images':list(images),'cycles':sc.render.engine,'curves':len(bpy.data.curves),'fps':sc.render.fps,'cuts':{}}
for i in [4320,4548,5116,5610,6027,6142,6273,6488,6728,7297,7746]:
 sc.frame_set(i)
 info['cuts'][i]=[round(sc.camera.data.lens,3),*[round(x,3) for x in sc.camera.matrix_world.translation]]
print('TIDE',info)
Path('qa/scene.json').write_text(json.dumps(info,indent=2))
if '--' in sys.argv:
 prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='OPTIX';prefs.refresh_devices()
 for d in prefs.devices:d.use=d.type=='OPTIX'
 sc.frame_set(7297);sc.cycles.samples=5;sc.cycles.use_adaptive_sampling=False;sc.cycles.denoiser='OPTIX';sc.render.resolution_percentage=25
 sc.render.filepath=str(Path('qa/reopen.jpg').resolve());sc.render.image_settings.file_format='JPEG'
 bpy.ops.render.render(write_still=True);print('TIDE reopened and rendered')

