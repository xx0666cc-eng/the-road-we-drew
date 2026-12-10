"""Native 4K frames, sampled again with a larger path budget."""
import subprocess as sp,sys,os,shutil,json
from pathlib import Path
from PIL import Image
from hashlib import sha256
os.chdir(Path(__file__).parent)
blender=os.environ.get('BLENDER') or shutil.which('blender') or r'C:\Program Files\Blender Foundation\Blender 5.2\blender.exe'
frames=[6142,6273,6027,6488,7297,5610,5116,4548]
out=Path(sys.argv[1]).resolve();out.mkdir(exist_ok=True,parents=True)
early=Path(sys.argv[2]).resolve()
for shot in ['20.250','28.600','45.800','62.500']:
 src=early/(shot+'.png');dest=out/src.name
 if not dest.exists():shutil.copy2(src,dest)
 assert sha256(dest.read_bytes()).hexdigest()==sha256(src.read_bytes()).hexdigest()
target=[f for f in frames if not (out/f'{f/60:.3f}.png').exists()]
if target:
 cmd=[blender,'-b','--factory-startup','--python-exit-code','1','-P','main.py','--','--animate','--width','3840','--still-png','--frames',','.join(map(str,target)),'--prefix','qa/lab','--spp','28']
 proc=sp.Popen(cmd,stdout=sp.PIPE,stderr=sp.STDOUT,text=True,errors='replace')
 tail=[]
 for line in proc.stdout:
  tail=(tail+[line])[-14:]
  if line.startswith('TIDE') or 'ERROR' in line:print(line.strip(),flush=True)
  if line.startswith('TIDE') and ' Frame ' in line:
   f=int(line.split()[3]);src=Path(f'qa/lab_{f:05d}.png')
   with Image.open(src) as im:assert im.size==(3840,2160) and im.mode=='RGB';im.verify()
   dest=out/f'{f/60:.3f}.png'
   if dest.exists():raise FileExistsError(dest)
   src.replace(dest)
 if proc.wait()!=0:raise RuntimeError(''.join(tail))
manifest={}
for f in out.glob('*.png'):
 with Image.open(f) as im:assert im.size==(3840,2160);im.verify()
 manifest[f.name]=dict(frame=round(float(f.stem)*60),sha256=sha256(f.read_bytes()).hexdigest())
assert len(manifest)==12
Path('qa/stills.json').write_text(json.dumps(manifest,indent=2))

