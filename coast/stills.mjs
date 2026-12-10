// 12 original frames, one from each chosen point in the common timeline.
import{spawnSync}from'node:child_process';
const [page='Road.html',folder='stills']=process.argv.slice(2);
const frames=[1215,1716,2748,3750,4548,5031,5610,6027,6137,6263,6438,7296];
const a=spawnSync(process.execPath,['review.mjs','png',page,...frames.map(n=>String(n/60))],{stdio:'inherit',windowsHide:true,env:{...process.env,REVIEW:folder,WIDTH:'3840'}});
if(a.status)process.exitCode=a.status;

