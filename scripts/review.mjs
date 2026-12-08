import {execFileSync} from 'node:child_process';import sharp from 'sharp';
const [name]=process.argv.slice(2),ff='node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg';
const tiles=[];for(const [i,t] of [0,0.65,1.3,2,2.7,3.65].entries()){
const frame=execFileSync(ff,['-loglevel','error','-ss',t+'','-i','production/clips/'+name+'.mp4','-frames:v','1','-f','image2pipe','-vcodec','png','-'],{maxBuffer:8e6});
const s=sharp(frame),{width,height}=await s.metadata();const part=await s.extract({left:Math.floor(width*.44),top:0,width:width-Math.floor(width*.44),height}).resize(320,320,{fit:'contain',background:'#1b1918'}).jpeg().toBuffer();tiles.push({input:part,left:(i%3)*320,top:Math.floor(i/3)*320});
}await sharp({create:{width:960,height:640,channels:3,background:'#161616'}}).composite(tiles).jpeg({quality:91}).toFile('qa/'+name+'-review.jpg');
