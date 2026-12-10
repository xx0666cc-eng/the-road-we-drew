from PIL import Image,ImageDraw
import os,sys,glob,math
from pathlib import Path
d=Path(os.environ.get('REVIEW','../checks'))
filenames=[d/f'{float(i):.3f}.jpg' for i in sys.argv[1:]] or sorted((q for q in d.glob('*.jpg') if q.stem.replace('.','',1).isdigit()),key=lambda i:float(i.stem))
w=int(os.environ.get('SIZE','400'));h=w*9//16
for k in range(0,len(filenames),16):
    v=filenames[k:k+16]; result=Image.new('RGB',(w*4,(h+22)*math.ceil(len(v)/4)),(25,32,38));ctx=ImageDraw.Draw(result)
    for n,p in enumerate(v):
        x=(n%4)*w;y=(n//4)*(h+22)
        im=Image.open(p);im.thumbnail((w,h));result.paste(im,(x,y))
        ctx.text((x+10,y+h+1),p.stem+' s',fill='white',font_size=15)
    result.save(d/f'sheet{k//16}.jpg',quality=93)
