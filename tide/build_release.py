"""Regenerate this edition. Invoke inside tide/ in a fresh extraction."""
import sys,os,subprocess as sp,argparse,shutil
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('job',choices=['web','print','review','stills','meshes','cycles','take'])
p.add_argument('--height',type=int,choices=[1080,2160],default=2160)
p.add_argument('--out',type=Path,default=Path('../export'))
p.add_argument('--opening',type=Path,help='Existing UHD Coast print or a 60Hz opening of at least 72.7 seconds')
p.add_argument('--new-insert',action='store_true',help='Use locally rendered Cycles JPEGs instead of the supplied 5 second intermediate.')
p.add_argument('--blender',default=os.getenv('BLENDER') or shutil.which('blender') or r'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe')
a=p.parse_args()
d=Path(__file__).resolve().parent;os.chdir(d)
out=a.out.resolve();out.mkdir(exist_ok=True,parents=True)
for name in ['fast','qa','reel','cache']:(d/name).mkdir(exist_ok=True)
def run(*args,where=d,extra=None):
 print('Running',*args,flush=True)
 sp.run(list(map(str,args)),cwd=where,env={**os.environ,**(extra or {})},check=True)
def py(*args):run(sys.executable,'-B',*args)
def scene(program,*args):
 run(a.blender,'-b','--factory-startup','--python-exit-code',1,'-P',program,'--',*args)
hd=a.height==1080
web=out/'The Road We Drew - Hybrid.html'
if a.job=='meshes':
 run(a.blender,'-b','--factory-startup','Passage.blend','--python-exit-code',1,'-P','bake_mesh.py')
elif a.job=='cycles':
 py('rebuild.py','prepare','--output',out)
 scene('main.py','--width',3840,'--range',4320,4619,'--spp',6,'--prefix','reel/Coast')
elif a.job=='take':
 py('rebuild.py','prepare','--output',out)
 scene('sea_take.py','--width',1280,'--spp',3,'--range',6120,6518,'--prefix','sea_take/West')
 py('print_take.py',out)
else:
 run('node','fast_build.mjs')
 if not web.exists():shutil.copyfile('fast/Road.html',web)
 if a.job=='review':
  for mode in ['controls','seek','run']:run('node','../coast/review.mjs',mode,'fast/Road.html',extra={'REVIEW':'qa/player'})
 elif a.job=='stills':
  folder=out/'4K PNG';folder.mkdir(exist_ok=True)
  run('node','../coast/review.mjs','png','fast/Road.html',20.25,28.6,45.8,62.5,85.2666666667,93.5,100.45,102.36666666667,104.55,108.133333333,121.616666667,extra={'REVIEW':str(folder),'WIDTH':'3840'})
  py('rebuild.py','prepare','--output',out)
  scene('main.py','--width',3840,'--spp',8,'--animate','--frames','4548,6142,6273,6488','--still-png','--prefix','qa/negative')
  c=out/'Cycles 4K';c.mkdir(exist_ok=True)
  for k in [4548,6142,6273,6488]:
   shutil.copyfile(f'qa/negative_{k:05d}.png',(folder if k==4548 else c)/f'{k/60:.3f}.png')
 elif a.job=='print':
  if a.opening:opening=a.opening.resolve()
  else:
   py('rebuild.py','intro','--output',out)
   opening=out/'Opening.mp4'
  assert opening.is_file()
  intro=Path('fast/intro.h264' if hd else 'fast/original.h264')
  if not intro.exists():
   args=['-vf','scale=1920:1080:flags=lanczos,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf',16,'-threads',8,'-bf',0,'-g',120,'-level:v','4.2'] if hd else ['-c:v','copy','-bsf:v','h264_mp4toannexb']
   run('ffmpeg','-nostdin','-v','error','-n','-i',opening,'-map','0:v:0','-frames:v',4320,*args,'-f','h264',intro)
  roll=Path('fast/roll.h264' if hd else 'fast/native.h264')
  if not roll.exists():run('node','fast/draw.mjs' if hd else 'fast/uhd.mjs','fast/Road.html',roll,4584,8100)
  middle=Path('fast')/f'middle{a.height}.h264'
  if not a.new_insert and not middle.exists():shutil.copyfile(Path('insert')/middle.name,middle)
  if a.new_insert and middle.exists():raise FileExistsError('Use a fresh working copy when switching inserts.')
  py('fast_join.py',a.height,out,opening)

