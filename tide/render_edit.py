# Render after making changes directly to the Blender file.
import bpy,sys,os
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:];a,b=map(int,args[:2]);clean='clean' in args
sc=bpy.context.scene;sc.frame_start=a;sc.frame_end=b
dst=Path(bpy.path.abspath('//reel'));dst.mkdir(exist_ok=True)
if clean:
 for c in bpy.data.collections:
  if c.name[:2] in ('01','02','03','04','05'):c.hide_render=True
R=sc.render;R.resolution_x=3840;R.resolution_y=2160;R.resolution_percentage=100;R.fps=60
R.image_settings.file_format='JPEG';R.image_settings.quality=99;R.use_overwrite=False;R.use_placeholder=False
R.filepath=str(dst/(('Clean' if clean else 'Coast')+'_#####'))
try:
 p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.refresh_devices()
 for d in p.devices:d.use=d.type=='OPTIX'
 if not any(d.use for d in p.devices):sc.cycles.device='CPU'
except Exception:sc.cycles.device='CPU'
bpy.ops.render.render(animation=True)

