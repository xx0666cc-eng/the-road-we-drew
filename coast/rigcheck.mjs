// Read the exported WebGL object graph after a seek, independently of the pose functions.
import {browser} from './browser.mjs';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import {strict as assert} from 'node:assert';
const {p,b}=await browser();
try{
 await p.context().setOffline(true);
 await p.goto(pathToFileURL(path.resolve(process.argv[2]||'Road.html')).href+'?width=960&render=1');
 await p.waitForFunction(()=>window.loaded);
 const results=await p.evaluate(()=>{
   const rows=[],o=window.app.scene;
   let t0=91.53,t1=94.64;
   for(let t of [90.22,91.18,t0,91.59,91.82,92.02,92.15,92.47,92.77,93.04,93.32,93.63,93.86,94.08,94.39,94.56,t1,94.74,95,95.46,96.07,98.12]){
     window.frame(t);o.updateMatrixWorld(true);
     let heads=[],rings=[],lamps=[];
     o.traverseVisible(m=>{
      if(m.isPointLight)lamps.push(m);
      if(m.geometry?.attributes?.position?.count===137*53 && m.parent.children.some(x=>x.isMesh&&x!==m&&x.geometry?.attributes?.molt))heads.push(m);
      if(m.geometry?.type==='TorusGeometry'&&m.geometry.parameters.radius===.387&&m.geometry.parameters.tube===.020)rings.push(m)
     });
     if(heads.length!==2||lamps.length!==1)throw Error(JSON.stringify({t,heads:heads.length,lights:lamps.length}));
     const lamp=lamps[0].parent.parent,at=(m,x=0,y=0,z=0)=>m.localToWorld(m.position.clone().set(x,y,z)),pivot=at(lamp);
     // Actors are mounted G3, G4, G5 in the ensemble. They exchange screen order after passing the lantern.
     const slot=h=>{let m=h.parent.parent.parent;return m.parent.children.indexOf(m)};
     heads.sort((l,r)=>slot(l)-slot(r));
     let bill=heads[0],verts=bill.geometry.attributes.position,avg=pivot.clone().set(0,0,0);
     for(let i=verts.count-53;i<verts.count-1;i++)avg.add(at(bill,verts.getX(i),verts.getY(i),verts.getZ(i)));avg.divideScalar(52);
     let rack=at(bill.parent.parent,-1.135,1.187,.469),hook=at(heads[1].parent.parent,1.018,1.357,.241);
     let precision=v=>+v.toFixed(7);
     rows.push({t,tires:rings.length,rack:precision(pivot.distanceTo(rack)),bill:precision(avg.distanceTo(pivot)),hook:precision(pivot.distanceTo(hook)),height:precision(pivot.y)})
   }
   return rows
 });
 const relevant=results.filter(x=>x.t>=91.53&&x.t<=94.64),worst=Math.max(...relevant.map(x=>x.bill));
 const out={units:'scene',measuredPart:'terminal upper bill ring center to lantern suspension pivot',worstBillDistance:worst,rows:results};
 fs.writeFileSync(process.argv[3]||'contacts.json',JSON.stringify(out,null,2));console.log(results.slice(0,4),results.slice(-6),worst);
 assert(results.every(x=>x.tires===4));
 assert(results.filter(x=>x.t<=91.53).every(x=>x.rack<.001));assert(worst<.004);
 assert(results.filter(x=>x.t>=94.64).every(x=>x.hook<.001))
}finally{await b.close()}

