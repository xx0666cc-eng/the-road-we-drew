"""Validate both tracks and inspect decoded frames of the release print."""
from pathlib import Path
import subprocess as sp,sys,json
import numpy as np
from PIL import Image,ImageDraw
src=Path(sys.argv[1] if len(sys.argv)>1 else 'Road.mp4')
out=Path(sys.argv[2] if len(sys.argv)>2 else 'review')
out.mkdir(exist_ok=True,parents=True)
def probe(*args):
    return sp.check_output(['ffprobe','-v','error',*args,str(src)])
streams=json.loads(probe('-show_entries','stream=width,height,profile,codec_name,avg_frame_rate,r_frame_rate,nb_frames,start_time,time_base,duration,duration_ts,sample_rate,channels,bit_rate,pix_fmt:format=duration,size','-of','json'))
v,a=streams['streams']
assert (v['width'],v['height'],v['nb_frames'],v['r_frame_rate'],v['avg_frame_rate'])==(3840,2160,'8100','60/1','60/1')
assert (a['channels'],a['sample_rate'],a['duration_ts'])==(2,'48000',6480000)
assert all(float(s['start_time'])==0 and float(s['duration'])==135 for s in (v,a))
packets=json.loads(probe('-select_streams','v:0','-show_entries','packet=pts,dts,duration','-of','json'))['packets']
assert len(packets)==8100 and v['time_base']=='1/60000'
assert sorted(p['pts'] for p in packets)==list(range(0,8100000,1000))
assert all(p['duration']==1000 for p in packets)
print('8100 frames. Each presentation timestamp checked.',flush=True)
def ff(*args):
    return sp.check_output(['ffmpeg','-v','error','-xerror','-nostdin','-i',str(src),*args])
pcm=np.frombuffer(ff('-map','0:a:0','-t','135','-f','f32le','pipe:1'),dtype='<f4').reshape(-1,2)
assert len(pcm)==6480000 and np.isfinite(pcm).all()
def db(x):return round(20*np.log10(max(float(x),1e-8)),3)
audio=dict(samples=len(pcm),peakDBFS=db(np.abs(pcm).max()),last095sDBFS=db(np.abs(pcm[-45600:]).max()),leftRightCorrelation=round(float(np.corrcoef(pcm.T)[0,1]),4))
assert audio['last095sDBFS']<-85 and audio['peakDBFS']<-.5
times=[0,3.23,6.8,9.75,10.6,11.88,13.74,15.9,16.98,17.02,18.59,20.98,21.68,23.87,26.8,28.6,
 30.22,33.82,35.6,37.47,38.8,42.01,43.67,44.37,45.8,46.74,51.3,52.96,54.84,55.78,57.32,58.48,
 59.52,60.83,61.35,62.5,64.21,67.52,68.9,69.68,71.46,73.58,75.41,75.8,76.54,77.62,80.45,82.22,
 83.85,84.675,86.14,88.3,90.3,91.45,92.25,93.5,94.63,95.32,96.46,98.41,100.45,102.57,104.38,105.24,
 107.5,110.54,111.75,113.46,115.29,116.85,117.74,118.81,120.55,122.4,126.84,128.65,130.64,132.75,133.8,8099/60]
frames=[round(t*60) for t in times]
select='+'.join('eq(n\\,%d)'%n for n in frames)
w,h=448,252
raw=ff('-map','0:v:0','-vf',f'select={select},scale={w}:{h}:flags=area,format=rgb24','-fps_mode','passthrough','-f','rawvideo','pipe:1')
assert len(raw)==len(times)*w*h*3
images=np.frombuffer(raw,dtype='uint8').reshape(len(times),h,w,3)
for k in range(0,len(times),16):
    page=Image.new('RGB',(4*w,4*(h+23)),(20,29,35))
    ctx=ImageDraw.Draw(page)
    for j,img in enumerate(images[k:k+16]):
        x,y=j%4*w,j//4*(h+23)
        page.paste(Image.fromarray(img),(x,y))
        ctx.text((x+9,y+h+1),'%06.2f   /   %04d'%(frames[k+j]/60,frames[k+j]),font_size=15,fill='#f7ede2')
    page.save(out/f'check-{1+k//16}.jpg',quality=94)
white=images[-1].mean(axis=(0,1))
assert white[0]>246 and white[1]>240 and white[2]>223 and images[-1].std(axis=(0,1)).max()<2
qa=dict(streams=streams,authenticatedPresentationTimes=len(packets),audio=audio,decodedReviewFrames=frames,lastRGB=white.tolist())
(out/'print.json').write_text(json.dumps(qa,indent=2))
print('Both tracks decoded through the last frame. '+str(audio)+' '+str(white))

