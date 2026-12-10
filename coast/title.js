// Original roman lettering drawn as outlines, independent of installed fonts.
import * as T from 'three';
const glyphs={
 T:[85,'M1 0H84L85 21H83Q79 4 66 4H49V88Q49 97 62 98V100H23V98Q36 97 36 88V4H19Q6 4 2 21H0Z'],
 H:[103,'M0 0H37V2Q25 3 25 11V46H78V11Q78 3 66 2V0H103V2Q91 3 91 11V89Q91 97 103 98V100H66V98Q78 97 78 89V51H25V89Q25 97 37 98V100H0V98Q12 97 12 89V11Q12 3 0 2Z'],
 E:[78,'M0 0H73L74 20H72Q68 4 55 4H25V46H49Q60 46 61 33H63V63H61Q60 50 49 50H25V90Q25 96 33 96H52Q67 96 76 77H78L72 100H0V98Q12 97 12 89V12Q12 3 0 2Z'],
 R:[95,'M0 0H40C65 0 78 8 78 25Q78 46 51 51L77 85Q87 98 95 98V100H73Q67 99 61 90L35 54H25V88Q25 97 37 98V100H0V98Q12 97 12 89V11Q12 3 0 2ZM25 5V50Q64 50 64 26Q64 1 25 5Z'],
 O:[101,'M51 -2C82 -2 100 20 100 49C100 81 81 102 49 102C19 102 1 80 1 51C1 20 21 -2 51 -2ZM49 2C28 2 16 22 16 48C16 77 28 98 51 98C73 98 85 79 85 52C85 22 71 2 49 2Z'],
 A:[100,'M50 -2H53L91 89Q95 98 102 98V100H66V98Q82 98 76 85L69 68H28L21 85Q16 98 32 98V100H2V98Q10 98 15 87ZM49 18L30 63H67Z'],
 D:[101,'M0 0H41C80 0 99 18 99 48C99 82 76 100 42 100H0V98Q12 97 12 89V11Q12 3 0 2ZM25 5V89Q25 96 37 96C69 96 84 79 84 50C84 20 66 1 25 5Z'],
 W:[142,'M0 0H34V2Q22 3 26 14L50 81L69 31L62 12Q58 3 50 2V0H87V2Q72 2 76 13L101 81L125 14Q129 3 115 2V0H143V2Q135 3 131 12L99 102H96L72 38L48 102H45L12 13Q8 3 0 2Z'],
 ' ':[38,'']
};
export function lettering(width){
 const c=document.createElement('canvas');c.width=width;c.height=width*9/16;let g=c.getContext('2d');
 const title='THE ROAD WE DREW',gap=18,total=[...title].reduce((s,k)=>s+glyphs[k][0]+gap,-gap);
 let unit=width*.601/total;
 g.translate(width/2,c.height*.49);g.scale(unit,unit);
 g.save();g.translate(-total/2,-50);g.fillStyle='#2d3738';
 for(let k of title){let [w,d]=glyphs[k];if(d)g.fill(new Path2D(d),'evenodd');g.translate(w+gap,0)}g.restore();
 g.strokeStyle='#ad7549';g.lineCap='round';g.lineWidth=2.1;
 g.beginPath();g.moveTo(-143,113);g.bezierCurveTo(-96,112,-32,114,-4,113);g.bezierCurveTo(22,112,16,85,0,85);g.bezierCurveTo(-20,85,-21,113,1,113);g.quadraticCurveTo(66,112,142,113);g.stroke();
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map:m,transparent:true,depthTest:false,depthWrite:false})
}

