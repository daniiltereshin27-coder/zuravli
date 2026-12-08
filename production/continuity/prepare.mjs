import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import sharp from 'sharp';
const fps=24;
const edges=[93,156,219,273,333];
const actions=[
 'The sedan has already stopped. The left worker reaches down beside the left drain, lifts the foam lance with its bottle and hose, aims it at the hood and starts spraying. Only the moving stream deposits fresh foam. Right worker remains clear.',
 'The left worker releases the foam trigger, lowers the gun, physically unclips the bottle, puts it down and re-grips the pressure lance. Follow through into a visible rinse pass. Foam slides away only under the water jet or runoff. Keep the right worker away from the jet.',
 'The left worker releases the water trigger, lowers the lance and rests it on the floor away from the car, lets go, picks up an actual folded drying towel and lays it flat on the hood. The right worker takes a cloth and steps to the rear quarter. Water stays on the surfaces until wiped.',
 'After a final drying pass the worker gathers the towel, places it aside, then reaches for the separate polisher resting beside the left fender. Lifts it with both hands, sets the disc flat on the dry painted hood and begins a small pass. Right worker continues a finishing wipe.',
 'Finish the polishing stroke. Lift the polisher and carry it with its cord away from the car. Right worker folds the cloth and steps away. Both workers visibly walk beyond the frame edges, each following the shortest safe path. Hold on the empty bay with the same parked car.'
];
const common='One continuous photoreal overhead take. Camera bolted to ceiling, straight down. Stay in the same framing as both supplied boundary frames. Exactly the same graphite sedan, tile seams, drains, light and two workers. Show the change of tools through visible hand movements, carrying and setting down individual physical items. No cut, dissolve, teleportation, prop morph, duplicate person, camera motion, graphics or relighting. Finish precisely at the supplied end frame.';
const tiles=[];
for(const [i,edge] of edges.entries()){
 const prefix='production/continuity/T0'+(i+1);
 for(const [side,offset] of [['start',-1],['end',0]]){
 const path=prefix+'-'+side+'.png';
 execFileSync('node_modules/@ffmpeg-installer/darwin-arm64/ffmpeg',['-loglevel','error','-y','-ss',((edge+offset)/fps).toFixed(6),'-i','production/version1/process.mp4','-frames:v','1',path]);
 tiles.push({input:await sharp(path).extract({left:560,top:0,width:720,height:720}).resize(190,190).jpeg().toBuffer(),left:side==='start'?0:200,top:i*196});
 }
 writeFileSync(prefix+'.txt',common+' '+actions[i]+'\n');
}
await sharp({create:{width:390,height:980,channels:3,background:'#171717'}}).composite(tiles).jpeg({quality:90}).toFile('production/continuity/boundaries.jpg');
