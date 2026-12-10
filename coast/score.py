"""Synthesize the entire soundtrack and fit once with a single constant gain."""
import subprocess as sp
import json,sys,re
from pathlib import Path
from theme import compose
from foley import perform,accents
from instruments import printmaster
def levels(source):
    log=sp.run(['ffmpeg','-nostdin','-hide_banner','-i',str(source),'-af','loudnorm=I=-18:TP=-1.8:LRA=14:print_format=json','-f','null','-'],capture_output=True,check=True,text=True).stderr
    return json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}',log)[0])
def build():
    dest=Path(sys.argv[1] if len(sys.argv)>1 else 'mix.wav')
    print('Scoring',flush=True)
    compose()
    print('Foley, atmospheres',flush=True)
    perform()
    printmaster(dest,accents)
    before=levels(dest)
    gain=min(-18-float(before['input_i']),-2.25-float(before['input_tp']))
    print('Before',before,'Gain (dB)',gain,flush=True)
    sp.run(['ffmpeg','-v','error','-nostdin','-y','-i',str(dest),'-af',f'volume={gain}dB','-c:a','aac','-ar','48000','-ac','2','-b:a','320k','-movflags','+faststart','-metadata','title=The First Wheel','mix.m4a'],check=True)
    after=levels('mix.m4a')
    print('AAC',after,flush=True)
    dest.with_suffix('.levels.json').write_text(json.dumps(dict(gain=gain,before=before,encoded=after),indent=2))
if __name__=='__main__':build()

