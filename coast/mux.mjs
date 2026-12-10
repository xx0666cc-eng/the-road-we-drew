// Give every Annex B access unit a 1/60 second slot. Audio carries its AAC edit list.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
const [source='picture.h264',dest='Road.mp4',audio='mix.m4a']=process.argv.slice(2);
if(!fs.existsSync(source)||!fs.existsSync(audio))throw new Error('Both picture and sound are required.');
if(fs.existsSync(dest))throw new Error('Choose a new destination. Output already exists.');
const clock=source.toLowerCase().endsWith('.h264')?['-fflags','+genpts','-r','60']:[];
const p=spawnSync(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','warning','-nostdin','-n',...clock,'-i',source,'-i',audio,'-map','0:v:0','-map','1:a:0','-c','copy','-video_track_timescale','60000','-movflags','+faststart','-metadata','title=THE ROAD WE DREW',dest],{windowsHide:true,stdio:'inherit'});
if(p.status!==0)throw p.error||new Error('Mux failed '+p.status);
console.log('Wrote',dest,fs.statSync(dest).size);

