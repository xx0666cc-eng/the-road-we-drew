"""Mux the uninterrupted 30fps Cycles camera take with precisely matching audio."""
from pathlib import Path
import json,subprocess as sp,sys,os
from PIL import Image
root=Path(__file__).resolve().parent;os.chdir(root)
dest=Path(sys.argv[1]) if len(sys.argv)>1 else Path('../export')
dest.mkdir(exist_ok=True,parents=True)
frames=sorted(Path('sea_take').glob('West_*.jpg'))
assert frames
ids=[int(f.stem.split('_')[-1]) for f in frames]
assert ids==list(range(ids[0],ids[-1]+1,2))
with Image.open(frames[0]) as im:w,h=im.size
n=len(ids);dur=n/30
mp4=dest/'Cycles - West Headland.mp4'
ff=['ffmpeg','-v','error','-nostdin','-n']
p=sp.Popen([*ff,'-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-ss',str(ids[0]/60),'-t',str(dur),'-i','../coast/mix.m4a','-map','0:v:0','-map','1:a:0','-vf','scale=out_color_matrix=bt709:in_range=full:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','iec61966-2-1','-threads','7','-c:v','libx264','-preset','fast','-crf','13','-af',f'afade=t=in:d=0.08,afade=t=out:st={dur-.22}:d=0.22','-c:a','aac','-b:a','256k','-movflags','+faststart',str(mp4)],stdin=sp.PIPE)
for f in frames:
    data=f.read_bytes()
    assert data[-2:]==bytes([255,217])
    p.stdin.write(data)
p.stdin.close();assert p.wait()==0
s=json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=width,height,r_frame_rate,nb_frames,duration,channels,sample_rate','-of','json',str(mp4)]))['streams']
assert (s[0]['width'],s[0]['height'],s[0]['r_frame_rate'],int(s[0]['nb_frames']))==(w,h,'30/1',n)
assert s[1]['channels']==2 and abs(float(s[1]['duration'])-dur)<.03
sp.run([*ff,'-xerror','-i',str(mp4),'-f','null','-'],check=True)
print(ids[0],ids[-1],s,flush=True)
(Path('qa')/'sea_take.json').write_text(json.dumps(dict(range=[ids[0],ids[-1]],frames=n,streams=s),indent=2))

