"""Write a consistent colour description in every SPS, including the two cut points."""
from pathlib import Path
import subprocess as sp,sys,os,shutil
h=int(sys.argv[1]); hd=h==1080; assert h in (1080,2160)
out=Path(sys.argv[2]) if len(sys.argv)>2 else Path('../../../outputs')
f=Path('fast')/f'feature{h}.h264'
dest=out/('The Road We Drew - '+('1080p60' if hd else '4K60')+'.mp4')
assert not dest.exists()
candidate=Path('fast')/dest.name
b='h264_metadata=video_full_range_flag=0:colour_primaries=1:transfer_characteristics=13:matrix_coefficients=1:level='+('42' if hd else '52')
sp.run(['ffmpeg','-nostdin','-hide_banner','-v','error','-n','-fflags','+genpts','-r','60','-i',str(f),'-i','../coast/mix.m4a','-map','0:v:0','-map','1:a:0','-c','copy','-bsf:v',b,'-video_track_timescale','60000','-movflags','+faststart','-metadata','title=THE ROAD WE DREW',str(candidate)],check=True)
check=Path('../coast/validate.py')
if hd:
    d=Path('fast/checkhd.py')
    d.write_text(check.read_text().replace("(3840,2160,'8100'","(1920,1080,'8100'"))
    check=d
sp.run([sys.executable,'-B',str(check),str(candidate),'qa/final'+str(h)],check=True)
shutil.copyfile(candidate,dest)
assert dest.stat().st_size==candidate.stat().st_size
print(dest, dest.stat().st_size,flush=True)

