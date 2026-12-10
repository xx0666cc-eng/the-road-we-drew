"""Compare the compressed units before and after the MP4 round trip."""
from pathlib import Path
import sys,subprocess as sp,hashlib,json
from collections import Counter
def units(f):
    tail=b''
    while block:=f.read(2**22):
        parts=(tail+block).split(b'\0\0\1')
        tail=parts.pop()
        for part in parts:
            unit=part.rstrip(b'\x00')
            if unit:yield unit
    if tail:yield tail.rstrip(b'\x00')
def digest(f):
    h=hashlib.sha256()
    v=hashlib.sha256()
    counts=Counter()
    for unit in units(f):
        t=unit[0]&31
        counts[t]+=1
        chunk=len(unit).to_bytes(4,'big')+unit
        h.update(chunk)
        if t in (1,5):v.update(chunk)
    return dict(all=h.hexdigest(),picture=v.hexdigest(),counts=dict(counts))
with open(sys.argv[1],'rb') as src: a=digest(src)
p=sp.Popen(['ffmpeg','-nostdin','-v','error','-i',sys.argv[2],'-map','0:v:0','-c','copy','-bsf:v','h264_mp4toannexb','-f','h264','pipe:1'],stdout=sp.PIPE)
b=digest(p.stdout)
assert p.wait()==0
print(json.dumps(dict(source=a,roundtrip=b),indent=2))
assert a['picture']==b['picture']

