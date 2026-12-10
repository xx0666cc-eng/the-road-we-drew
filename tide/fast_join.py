"""Join the opening negative, a five-second Cycles insert and the accelerated reel."""
from pathlib import Path
import subprocess as sp,sys,shutil,time,json
from PIL import Image
h=int(sys.argv[1]);assert h in (1080,2160)
w=h*16//9; hd=h==1080
out=Path(sys.argv[2]) if len(sys.argv)>2 else Path('../../../outputs')
old=Path(sys.argv[3]) if len(sys.argv)>3 else out/'The Road We Drew - Coast.mp4'
dest=out/('The Road We Drew - '+('1080p60' if hd else '4K60')+'.mp4')
folder=Path('fast')
roll=folder/('roll.h264' if hd else 'native.h264')
intro=folder/('intro.h264' if hd else 'original.h264')
middle=folder/f'middle{h}.h264'
feature=folder/f'feature{h}.h264'
assert not dest.exists(), dest
def start(path,n,old=False):
    args=['-ss','72'] if old else ['-r','60']
    return sp.Popen(['ffmpeg','-nostdin','-v','error',*args,'-threads','3','-i',str(path),'-frames:v',str(n),'-filter_threads','2','-vf',f'scale={w}:{h}:flags=bicubic:in_color_matrix=bt709:in_range=tv:out_range=full,format=rgb24','-f','rawvideo','pipe:1'],stdout=sp.PIPE)
def get(p):
    return Image.frombytes('RGB',(w,h),p.stdout.read(w*h*3))
def S(x):
    x=min(1,max(0,x));return x*x*(3-2*x)
def blend():
    assert Path(str(roll)+'.split').exists() and old.exists()
    enc=sp.Popen(['ffmpeg','-nostdin','-v','error','-n','-f','rawvideo','-pix_fmt','rgb24','-video_size',f'{w}x{h}','-framerate','60','-i','pipe:0','-filter_threads','3','-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p','-c:v','libx264','-threads','8','-preset','veryfast','-crf','15','-profile:v','high','-level:v','4.2' if hd else '5.2','-bf','0','-g','120','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-f','h264',str(middle)],stdin=sp.PIPE)
    head=start(old,42,True)
    for n in range(300):
        with Image.open('reel/Coast_%05d.jpg'%(4320+n)) as f:
            im=f.resize((w,h),Image.Resampling.BILINEAR) if hd else f.convert('RGB')
        if n<42: im=Image.blend(get(head),im,S(n/42))
        if n==42: assert head.wait()==0
        if n==264: tail=start(roll,36)
        if n>=264: im=Image.blend(im,get(tail),S((n-264)/36))
        enc.stdin.write(im.tobytes())
        if n%60==0: print('Cycles',n,flush=True)
    enc.stdin.close()
    assert enc.wait()==0 and tail.wait()==0
if not middle.exists(): blend()
assert int(sp.check_output(['ffprobe','-v','error','-select_streams','v:0','-count_packets','-show_entries','stream=nb_read_packets','-of','csv=p=0',str(middle)]))==300
print('Guard frames and 300-frame Cycles insert ready.',flush=True)
for i in range(720):
    try:
        j=json.loads(Path(str(roll)+'.json').read_text())
        if j['count']==3516: break
    except (OSError,ValueError): pass
    time.sleep(1)
else: raise TimeoutError('Reel incomplete')
assert j['first']==4584 and j['last']==8100 and not j.get('problems')
with feature.open('xb') as dst:
    for part in (intro,middle,roll):
        with part.open('rb') as src:
            if part==roll: src.seek(int(Path(str(roll)+'.split').read_text()))
            shutil.copyfileobj(src,dst,2**20)
sp.run([sys.executable,'-B','print_master.py',str(h),str(out)],check=True)
