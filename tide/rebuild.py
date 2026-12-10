"""Rebuild the film outside the studio. Run in the tide folder."""
from pathlib import Path
import os,sys,subprocess as sp,shutil,argparse,json
from PIL import Image
D=Path(__file__).resolve().parent;S=D.parent/'coast';os.chdir(D)
p=argparse.ArgumentParser()
p.add_argument('step',choices=['prepare','verify','scene','intro','film','print','web','stills','check','all'])
p.add_argument('--output',type=Path,default=Path('../export'))
p.add_argument('--intro-file',type=Path,help='Optional Coast MP4 with original 72.70 s opening')
p.add_argument('--spp',type=int)
p.add_argument('--blender',default=os.environ.get('BLENDER') or shutil.which('blender') or r'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe')
a=p.parse_args();os.environ['BLENDER']=a.blender
e=a.output.resolve();e.mkdir(exist_ok=True,parents=True)
for f in ['qa','cache','reel']:(D/f).mkdir(exist_ok=True)
py=sys.executable;out=e/'The Road We Drew - Cycles.mp4';page=out.with_suffix('.html');intro=(a.intro_file or (e/'Opening.mp4')).resolve()
def run(*q,cwd=D,env=None):
 print('>',*q,flush=True);sp.run(list(map(str,q)),cwd=cwd,check=True,env=env)
def go(what):return a.step in ('all',what)
if go('prepare'):
 run('node','--max-old-space-size=5500','transfer.mjs')
 run('node','cel.mjs');run('node','lettering.mjs');run('node','timing.mjs',cwd=S);run(py,'-B','check_feet.py')
if a.step=='verify':run(a.blender,'-b','--factory-startup','Passage.blend','--python-exit-code','1','-P','opencheck.py','--','still')
if a.step=='scene':
 if (D/'Passage.blend').exists():raise FileExistsError('Choose another name for the existing Passage.blend before rebuilding')
 run(a.blender,'-b','--factory-startup','--python-exit-code','1','-P','main.py','--','--width','3840','--frames','6142','--save')
if go('intro') and not a.intro_file:
 html=e/'Opening.html'
 if not html.exists():run('node','build.mjs',html,cwd=S)
 raw=e/'Opening.h264'
 if not intro.exists():
  if not raw.exists():run('node','direct.mjs',html,raw,0,4362,cwd=S)
  run('ffmpeg','-v','error','-n','-fflags','+genpts','-r',60,'-i',raw,'-c','copy','-video_track_timescale',60000,intro)
if go('film'):run(py,'-B','-u','render_pass.py','all',*(['--spp',a.spp] if a.spp else []))
if go('print'):run(py,'-B','finish.py',intro,out)
if go('web'):run('node','build.mjs',out,page)
if go('stills'):
 html=e/'Opening.html'
 if not html.exists():run('node','build.mjs',html,cwd=S)
 folder=e/'4K PNG';folder.mkdir(exist_ok=True)
 run('node','review.mjs','png',html,20.25,28.6,45.8,62.5,cwd=S,env={**os.environ,'WIDTH':'3840','REVIEW':str(folder)})
 run(py,'-B','stills.py',folder,folder)
if go('check'):
 run(py,'-B',S/'validate.py',out,e/'review');run('node','watch.mjs',page,'controls',e/'review')
 run('node','watch.mjs',page,'run',e/'review')

