"""Compare the released audio against the original rendered score at action cues."""
from scipy.io import wavfile
from scipy.signal import correlate
from pathlib import Path
import subprocess,sys,json
import numpy as np
rate,pcm=wavfile.read(sys.argv[1])
assert rate==48000 and pcm.shape==(6480000,2)
audio=subprocess.check_output(['ffmpeg','-v','error','-xerror','-nostdin','-i',sys.argv[2],'-map','0:a:0','-t','135','-f','f32le','pipe:1'])
released=np.frombuffer(audio,dtype='<f4').reshape(-1,2)
assert released.shape==pcm.shape
cues=[('return',10.58),('rack',28.53),('petal',35.86),('branch',46.61),('pedal',57.21),('link',57.76),
      ('bridge',59.162),('latch',59.473),('mill',67.493),('boom',71.54),('support',75.687),('front_splash',83.464),
      ('rear_splash',84.031),('ring_lift',91.545),('front_hook',94.642),('swing',95.197),('deck_down',104.179),
      ('deck_return',105.233),('catch_up',118.95),('tail',131.13)]
rows=[]
for name,t in cues:
    i=round(t*rate)
    local=slice(i-4800,i+9600)
    a,b=pcm[local].mean(axis=1).astype('float64'),released[local].mean(axis=1).astype('float64')
    cc=correlate(b,a,method='fft')
    lag=int(np.argmax(cc)-len(a)+1)
    coeff=float(np.max(cc)/np.sqrt(np.sum(a*a)*np.sum(b*b)))
    assert abs(lag)<=1 and coeff>.97
    rows.append(dict(cue=name,seconds=t,lagSamples=lag,correlation=round(coeff,5)))
print(json.dumps(rows,indent=2))

