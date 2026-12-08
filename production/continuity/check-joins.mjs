import { readFileSync } from 'node:fs';
import {execFileSync} from 'node:child_process';
import sharp from 'sharp';
const plan=JSON.parse(readFileSync('production/continuity/timeline.json'));
const file=process.argv[2]||'production/continuity/continuous.mp4';
const tiles=[];
for(const [i,shot] of plan.filter(s=>s.scene.startsWith('T')).entries()){
 const middle=[68,40,44,46,47][i]/32;
 for(const [j,offset] of [-.032,.032,middle,.0625+middle,shot.end-shot.start+.032].entries()){
  const raw=execFileSync('node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg',['-loglevel','error','-ss',(shot.start+offset).toFixed(5),'-i',file,'-vf','crop=760:720:520:0,scale=235:223','-frames:v','1','-f','image2pipe','-vcodec','mjpeg','-']);
  tiles.push({input:raw,left:235*j,top:223*i});
 }
}
await sharp({create:{width:1175,height:1115,channels:3,background:'#111'}}).composite(tiles).jpeg({quality:88}).toFile('qa/continuity-joins.jpg');
