// Verify trajectory and event invariants independently of real-time playback.
import {strict as assert} from 'node:assert';
import {shots,keys,prompt,enter,rig,X,Z,director,ride,press,drop,lock,pad,bridge,windLift,boardDrop,rock,board,finals} from './time.js';
const near=(a,b,eps=1e-7)=>assert(Math.abs(a-b)<eps,[a,b].join(' / '));
assert.equal(shots.length-1,17);assert.equal(shots.at(-1)*60,8100);
assert.equal(keys.length,prompt.length);assert(keys.at(-1)+1<enter);
let entry=Infinity,hold=0,bounds=1,minimum=100,maximum=0,distError=0;
let checks=0;
for(let n=0;n<8100;n++){
 const t=n/60,d=director(t);
 assert(Object.values(d).every(Number.isFinite));
 for(let i=0;i<6;i++){
  if(!ride(i,t))continue;
  const r=rig(i,t);
  assert(Object.values(r).every(Number.isFinite));
  if(i===3 && t<70 && r.x+.72>=bridge)entry=Math.min(entry,t);
  if(t>=119&&t<124){
    const dx=r.x-d.x,z=r.z;
    const distance=d.width*9/32/Math.tan((d.focal||35)*Math.PI/360);
    const depth=distance-(dx*Math.sin(d.yaw)+z*Math.cos(d.yaw))*Math.cos(d.tilt)-(1.3-d.y)*Math.sin(d.tilt);
    const frameX=.5+(dx*Math.cos(d.yaw)-z*Math.sin(d.yaw))*distance/(d.width*depth);
    minimum=Math.min(minimum,frameX);maximum=Math.max(maximum,frameX);
    assert(frameX>0&&frameX<1);
    near(X(i,t)-X(5,t),finals[i]);
    const diff=Math.abs((r.spin-rig(i,t-1/60).spin)*r.r-(X(i,t)-X(i,t-1/60)));
    distError=Math.max(distError,diff);near(diff,0,1e-6);
    checks++;
  }
 }
 if(t>=119&&t<124){assert([0,1,2,3,4,5].every(i=>ride(i,t)));hold++}
}
assert.equal(hold,300);assert.equal(checks,1800);
near(X(2,57.42)+.72,pad+.715,.006);near(press(57.43),1);
near(drop(59.55),1,.001);near(lock(59.54),1);assert(entry>59.53&&entry<61.2);near(press(entry),1);
assert(Z(2,entry)-Z(3,entry)>1.25);near(press(61.62),0);
near(windLift(44.24),1);near(windLift(46.85),0,.1);
near(X(4,75.42)+.72,rock);near(X(5,104.27)+.72,board);assert(boardDrop(104.48)<-.07);near(boardDrop(105.8),0);
console.log(JSON.stringify({frames:8100,shots:shots.length-1,keyEvents:keys.length,readingPauseS:+(enter-keys.at(-1)).toFixed(3),bridgeLockS:59.53,bridgeFrontWheelS:entry,pedalReleaseBeginsS:61.2,groupFrames:hold,groupDuration:hold/60,centerRange:[minimum,maximum],groupRigEvaluations:checks,maximumWheelDistanceError:distError},null,2));
