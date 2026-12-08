import {readFileSync,existsSync,renameSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import sharp from 'sharp';
const ff=process.env.FFMPEG||'node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg',plan=JSON.parse(readFileSync('production/edit.json','utf8'));
const args=['-hide_banner','-y'],filters=[];
for(const [i,s] of plan.entries()){
 const hold=s.id==='V06',file=hold?'production/frames/07-finish.png':'production/clips/'+s.id+'.mp4';
 if(!existsSync(file))throw Error('Нет принятого исходника: '+file);
 args.push(...(hold?['-loop','1','-framerate','24']:[]),'-i',file);
 filters.push('['+i+':v]trim=start='+s.start+':duration='+s.length+',setpts=PTS-STARTPTS,fps=24,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,format=yuv420p[v'+i+']');
}
filters.push(plan.map((_,i)=>'[v'+i+']').join('')+'concat=n='+plan.length+':v=1:a=0[out]');
function run(a){const p=spawnSync(ff,a,{stdio:'inherit'});if(p.status!==0)throw Error('FFmpeg: '+(p.error||p.status))}
run([...args,'-filter_complex',filters.join(';'),'-map','[out]','-an','-c:v','libx264','-preset','slow','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart','production/assembled.mp4']);
for(const [name,pre] of [['entry',[]],['finish',['-sseof','-0.12']]]){
 run(['-hide_banner','-y',...pre,'-i','production/assembled.mp4','-frames:v','1','production/'+name+'.png']);
 const img=sharp('production/'+name+'.png');await img.clone().webp({quality:90}).toFile('public/media/'+name+'.webp');
 if(name==='finish')await img.extract({left:470,top:0,width:810,height:720}).webp({quality:88}).toFile('public/media/mobile.webp');
}
renameSync('production/assembled.mp4','public/media/process.mp4');
writeFileSync('src/film.json',JSON.stringify({ready:true,washStart:plan[0].length,careStart:+plan.slice(0,4).reduce((a,s)=>a+s.length,0).toFixed(3)})+'\n');
