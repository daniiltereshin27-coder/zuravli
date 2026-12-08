import {execFileSync} from 'node:child_process';
import sharp from 'sharp';
const tag=process.argv[2];
const file='production/clips/'+tag+'.mp4';
const raw=execFileSync('node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg',['-loglevel','error','-i',file,'-vf','scale=240:135,format=gray','-f','rawvideo','-'],{maxBuffer:10e6});
const size=240*135, diffs=[];
for(let offset=size;offset+size<=raw.length;offset+=size){
 let sum=0;
 for(let y=0;y<135;y++)for(let x=110;x<222;x++){
 const k=offset+y*240+x;sum+=Math.abs(raw[k]-raw[k-size]);}
 diffs.push([offset/size,sum/(135*112)]);
}
diffs.sort((a,b)=>b[1]-a[1]);
const [worst]=diffs[0];
console.log(tag,raw.length/size,'frames; top frame deltas:',diffs.slice(0,4).map(([n,x])=>[n,x.toFixed(1)]));
const tiles=[];
for(const [i,n] of [-8,-4,-1,0,3,7].map(d=>Math.max(0,Math.min(raw.length/size-1,worst+d))).entries()){
const pic=execFileSync('node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg',['-loglevel','error','-i',file,'-vf','select=eq(n\\,'+n+'),crop=736:720:544:0,scale=330:323','-frames:v','1','-f','image2pipe','-vcodec','mjpeg','-']);
tiles.push({input:pic,left:i%3*330,top:Math.floor(i/3)*323});}
await sharp({create:{width:990,height:646,channels:3,background:'#111'}}).composite(tiles).jpeg({quality:90}).toFile('qa/'+tag+'-motion.jpg');
