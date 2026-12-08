import sharp from 'sharp';import {readFileSync} from 'node:fs';import {execFileSync} from 'node:child_process';
const plan=JSON.parse(readFileSync('production/edit.json'));const ff='node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg';
let t=0,tiles=[];
for(const [i,s] of plan.entries()){const times=[t+.05,t+s.length/2,t+s.length-.08];for(const [j,at] of times.entries()){
const frame=execFileSync(ff,['-loglevel','error','-ss',at.toFixed(4),'-i','public/media/process.mp4','-frames:v','1','-f','image2pipe','-vcodec','png','-'],{maxBuffer:8e6});const w=360,h=203;
tiles.push({input:await sharp(frame).resize(w,h).jpeg({quality:88}).toBuffer(),left:j*w,top:i*h});}t+=s.length}
await sharp({create:{width:1080,height:1218,channels:3,background:'#151515'}}).composite(tiles).jpeg({quality:89}).toFile('qa/edit-review.jpg')
