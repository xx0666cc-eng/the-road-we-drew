from fontTools.ttLib import TTFont
from fontTools import subset
from pathlib import Path
d=Path("node_modules/@fontsource/noto-sans-sc/files")
c='使用 SVG 绘制一个鹈鹕骑自行车的 2D 动画，以 HTML 的形式交付。新对话思考中…···+'
for tag in ['chinese-simplified','latin']:
    font=TTFont(d/('noto-sans-sc-'+tag+'-500-normal.woff2'))
    print(tag,'missing',''.join(k for k in c if ord(k) not in font.getBestCmap()))
    sel=subset.Subsetter()
    sel.populate(text=c)
    sel.subset(font)
    font.flavor='woff2'
    font.save(tag+'.woff2')

