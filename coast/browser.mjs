import { chromium } from "playwright-core";
import fs from 'node:fs';
export async function browser(){
 const executablePath=process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/google-chrome','/usr/bin/chromium'].find(f=>fs.existsSync(f));
 const b=await chromium.launch({executablePath,headless:true,args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist','--force-high-performance-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--no-first-run','--disable-features=CalculateNativeWinOcclusion']});
 const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',e=>console.error(e)); p.on('console',m=>{if(m.type()!='warning'||!m.text().includes('GPU stall'))console.log(m.text().slice(0,1000))});
 return {p,b};
}
