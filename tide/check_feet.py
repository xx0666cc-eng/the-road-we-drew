from pathlib import Path
import json,numpy as np
from scipy.spatial.transform import Rotation
from contact import foot_web
M=json.loads(Path('cache/scene.json').read_text());raw=Path('cache/scene.bin').read_bytes()
def poses(n):
 off,c=next(x['keys'] for x in M['objects'] if x['name']==n)
 v=np.frombuffer(raw,'<f4',count=c,offset=off).reshape(-1,10)
 return v[:,:3],Rotation.from_quat(v[:,[4,5,6,3]]).as_matrix()
U,V=np.meshgrid(np.linspace(.014,.974,39),np.linspace(0,1,18),indexing='ij')
out=[]
for g,t1,t2 in [(4,81.,84.37),(5,101.87,105.44)]:
 for s in [-1,1]:
  T,A=poses('G%d f %d'%(g,s));P,B=poses('G%d pedal %d'%(g,s));B=B.swapaxes(1,2);f=slice(round(t1*60)-4320,round(t2*60)-4320)
  for corrected in [False,True]:
   v=np.vstack([foot_web(j,U,V,s,corrected).reshape(-1,3) for j in range(3)])
   z=(B[f]@((A[f]@v.T)+(T-P)[f,:,None])).transpose(0,2,1)
   x,y,w=np.moveaxis(z,-1,0);surface=(np.abs(x)<.0815)&(np.abs(w)<.0665)
   gaps=(y-.0135)[surface];ledge=(np.abs(np.abs(x)-.076)<.0055)&(np.abs(w)<.062)
   worst=round(float(gaps.min()*1000),3);rail=round(float((y[ledge].min()-.0165)*1000),3)
   data=dict(g=g,side=s,corrected=corrected,frames=len(z),samplePoints=len(gaps),clearanceMM=worst,lipMM=rail);out.append(data);print(data)
   if corrected:assert worst>=0 and rail>=0
Path('qa/pedals.json').write_text(json.dumps(out,indent=2))

