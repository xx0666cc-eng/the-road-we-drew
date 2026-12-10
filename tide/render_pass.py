"""Resume a native 60 Hz Cycles pass. Each time sample is evaluated separately."""
import sys,time,subprocess as sp,os,shutil,json,argparse
from pathlib import Path
from PIL import Image
D=Path(__file__).resolve().parent
os.chdir(D)
blender=os.environ.get('BLENDER') or shutil.which('blender') or r'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe'
ap=argparse.ArgumentParser()
ap.add_argument('part',choices=['town','sea','all','tail','relay','hero','end','lead'])
ap.add_argument('--spp',type=int,default=None)
args=ap.parse_args()
root=D/'reel';root.mkdir(exist_ok=True)
def ok(path):
 if not path.exists():return False
 with path.open('rb') as h:
  h.seek(-2,2);ends=h.read()==b'\xff\xd9'
 if ends:
  with Image.open(path) as im:
   if im.size==(3840,2160):return True
 raise RuntimeError(f'Incomplete frame. Protect and inspect {path} before resuming.')
def segment(start,last,n=6,empty=False,lead=False):
 name='Clean' if empty else 'Lead' if lead else 'Coast'
 prefix=str(root/name)
 def done(f):return ok(root/(name+'_%05d.jpg'%f))
 for a in range(start,last+1,180):
  b=min(last,a+179)
  while a<=b and done(a):a+=1
  if a>b:continue
  if shutil.disk_usage(root).free<4*1024**3:raise RuntimeError('Low disk space')
  cmd=[blender,'-b','--factory-startup','--python-exit-code','1','-P','main.py','--','--width','3840','--range',str(a),str(b),'--prefix',prefix,'--spp',str(args.spp or n)]
  if empty:cmd+=['--nocast']
  print('CHUNK',time.strftime('%F %T'),a,b,name,flush=True)
  proc=sp.Popen(cmd,stdout=sp.PIPE,stderr=sp.STDOUT,text=True,errors='replace',bufsize=1)
  tail=[]
  for s in proc.stdout:
   tail=(tail+[s])[-18:]
   if 'TIDE ' in s or 'ERROR' in s or 'does not exist' in s or 'Traceback' in s:
    with (root/'render.log').open('a',encoding='utf8') as log:log.write(time.strftime('%F %T')+' '+name+' '+s)
    if ' Frame ' not in s or int(s.split()[-1])%60==0:print(name,s.strip(),flush=True)
  if proc.wait()!=0:raise RuntimeError(''.join(tail))
  if not all(done(f) for f in range(a,b+1)):raise RuntimeError(f'Missing frame {a}-{b}')
if args.part in ['town','all']:segment(4320,5219,6)
if args.part=='lead':segment(4320,4499,6,lead=True)
if args.part in ['sea','all','tail','relay']:segment(5220,5968,6)
if args.part in ['sea','all','tail','hero']:segment(5969,6608,9)
if args.part in ['sea','all','tail','end']:
 segment(6609,7670,6);segment(7441,7746,6,True)
print('All requested time samples are present.',flush=True)
