"""Additional Cycles camera take. Native 30 fps at half seconds per 30 source ticks."""
import sys,os,time
from pathlib import Path
d=Path(__file__).resolve().parent
os.chdir(d)
(d/'sea_take').mkdir(exist_ok=True)
# Evaluate the moving rig at the original 60 Hz clock while writing even samples only.
source=(d/'main.py').read_text(encoding='utf8')
source=source.replace('sc.frame_start=selection[0];sc.frame_end=selection[-1]', '''sc.frame_start=selection[0];sc.frame_end=selection[-1];sc.frame_step=2
 R.motion_blur_shutter=.56''').replace("log('Frame',s.frame_current)", """log('Frame',s.frame_current)
  # Stop only at the boundary of an image. The JPEG has closed when this handler runs.
  if float(os.environ.get('TAKE_END_EPOCH','0')) and time.time()>=float(os.environ['TAKE_END_EPOCH']):
   log('Camera take complete at studio cut-off',s.frame_current)
   os._exit(0)""")
exec(compile(source,str(d/'main.py'),'exec'))

