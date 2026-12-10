"""Grade-free conform. Exact native picture units through 71:59f, then the Cycles pass and original end artwork."""
import subprocess as sp,sys,json,time,os,shutil,argparse,hashlib
from pathlib import Path
from PIL import Image
D=Path(__file__).resolve().parent
os.chdir(D)
ap=argparse.ArgumentParser()
ap.add_argument('source',type=Path);ap.add_argument('destination',type=Path)
ap.add_argument('--test',action='store_true');ap.add_argument('--encoder',choices=['nvenc','cpu'],default='cpu')
ap.add_argument('--from-retake',action='store_true')
args=ap.parse_args()
R=D/'reel';C=D/'cache';out=args.destination.resolve();base=args.source.resolve();w,h=3840,2160
assert not out.exists() and base.exists()
C.mkdir(exist_ok=True);Path('qa').mkdir(exist_ok=True)
if not (C/'Title.png').exists():sp.run(['node','lettering.mjs'],check=True)
def run(*cmd,**kw):return sp.run([str(x) for x in cmd],check=True,**kw)
def probe(src):
 return json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=width,height,nb_frames,codec_name,avg_frame_rate,pix_fmt,has_b_frames,level,start_time,duration','-of','json',str(src)]))['streams']
def sha(path):
 with path.open('rb') as h:return hashlib.file_digest(h,'sha256').hexdigest()
def ease(l,r,x):x=min(1,max(0,(x-l)/(r-l)));return x*x*(3-2*x)
def source_path(f,plate=False):
 label='Clean' if plate else 'Lead' if args.from_retake and f<4500 else 'Coast'
 return R/f'{label}_{f:05d}.jpg'
def read_frame(f,plate=False):
 src=source_path(f,plate)
 with Image.open(src) as im:
  assert im.size==(w,h) and im.mode=='RGB',src
  im.load();return im.copy()
streams=probe(base);v=streams[0]
assert v['width']==w and v['height']==h and v['codec_name']=='h264' and v['avg_frame_rate']=='60/1' and not v['has_b_frames']
title=Image.open(C/'Title.png').convert('RGBA');bbox=title.getbbox();title=title.crop(bbox);matte=title.getchannel('A')
white=Image.new('RGB',(w,h),(255,249,235));rule=Image.new('RGB',(w,5),(52,51,56))
head=C/('testintro.h264' if args.test else 'north.h264');stem='test' if args.test else 'feature'
tail=C/(stem+'-coast.h264');master=C/(stem+'.h264')
ff=['ffmpeg','-hide_banner','-loglevel','error','-nostdin']
def extract(src,path,n):
 run(*ff,'-y','-i',src,'-map','0:v:0','-frames:v',n,'-c','copy','-bsf:v','h264_mp4toannexb','-f','h264',path)
start=4320;blend=42
# The entry is a short cross-dissolve. No previous-generation frames remain by 72.70 s.
count=4320 if not args.test else 120
all_frames=list(range(4320,8100)) if not args.test else [*range(4320,4368),*range(7747,8100)]
if not args.test:
 errors=[str(source_path(f,b)) for b,A,B in [(False,4320,7671),(True,7441,7747)] for f in range(A,B) if not source_path(f,b).exists()]
 if errors:raise FileNotFoundError(str(errors[:4]))
extract(base,head,count)
dec=sp.Popen([*ff,'-ss','72','-i',str(base),'-frames:v',str(blend),'-vf','scale=in_color_matrix=bt709:in_range=tv:out_range=full,format=rgb24','-f','rawvideo','pipe:1'],stdout=sp.PIPE)
nv=['-c:v','h264_nvenc','-preset','p6','-tune','hq','-rc','vbr','-b:v','83M','-maxrate:v','145M','-bufsize:v','170M','-cq:v','16','-spatial-aq','1','-aq-strength','6','-multipass','qres']
cpu=['-c:v','libx264','-threads','10','-crf','15','-preset','fast','-maxrate','145M','-bufsize','170M']
enc=sp.Popen([*ff,'-y','-f','rawvideo','-pix_fmt','rgb24','-video_size','3840x2160','-framerate','60','-i','pipe:0','-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv:flags=bicubic+accurate_rnd,format=yuv420p',*(nv if args.encoder=='nvenc' else cpu),'-profile:v','high','-level:v','5.2','-bf','0','-g','120','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-color_range','tv','-f','h264',str(tail)],stdin=sp.PIPE)
tick=time.time();seen=0
try:
 for f in all_frames:
  t=f/60
  if f<7671:im=read_frame(f)
  elif f<7747:im=read_frame(f,True)
  else:im=white.copy()
  if f<start+blend:
   old=Image.frombytes('RGB',(w,h),dec.stdout.read(w*h*3));im=Image.blend(old,im,ease(72,72+blend/60,t))
  if 7441<=f<7671:im=Image.blend(im,read_frame(f,True),ease(124,127.84,t))
  if 125.35<t<129.11:im=Image.blend(im,white,ease(125.35,129.11,t))
  if 126.6<t<129.95:
   fraction=1-.98*ease(128.08,129.79,t);l=1920+round(1920*(1-2*fraction));y=1426
   a=ease(126.6,128.3,t)-ease(129.02,129.95,t)
   im.paste(Image.blend(im.crop((l,y,w,y+5)),rule.crop((l,0,w,5)),a),(l,y))
  if 128.37<t<134.79:
   a=ease(128.37,129.93,t)-ease(133.57,134.79,t)
   im.paste(title,bbox,matte.point(lambda p:p*a))
  enc.stdin.write(im.tobytes());seen+=1
  if f%180==0 or f==8099:print('Conform',f,seen,round(time.time()-tick,1),flush=True)
finally:
 enc.stdin.close();dec.stdout.close()
assert enc.wait()==0 and dec.wait()==0 and seen==len(all_frames)
with master.open('wb') as dest:
 for part in [head,tail]:
  with part.open('rb') as src:shutil.copyfileobj(src,dest,4*1024*1024)
args2=['-fflags','+genpts','-r','60','-i',str(master)]
if args.test:
 run(*ff,*args2,'-map','0:v:0','-c','copy','-video_track_timescale','60000','-movflags','+faststart','-n',out)
else:run('node','../coast/mux.mjs',master,out,'../coast/mix.m4a')
test=probe(out)
assert int(test[0]['nb_frames'])==count+len(all_frames) and test[0]['avg_frame_rate']=='60/1',test
# Verify picture units survived packaging and that the earlier act remains bit exact.
check=C/(stem+'-prefix.h264');extract(out,check,count)
assert sha(head)==sha(check)
checks={'source':base.name,'print':out.name,'firstUnchangedFrames':count,'prefixSHA256':sha(head),'tailFrames':seen,'profile':test,'encoder':args.encoder,'printSHA256':sha(out),'transitionFrames':blend}
Path('qa/'+stem+'-conform.json').write_text(json.dumps(checks,indent=2))
print('Verified:',checks)

