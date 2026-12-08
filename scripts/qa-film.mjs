import {chromium} from 'playwright-core';import assert from 'node:assert/strict';import {writeFileSync} from 'node:fs';
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
const url=process.env.DEMO_URL||'http://127.0.0.1:5173/hero-demo';const logs=[];
const mediaPath = new URL(url).pathname.replace(/\/$/, '') === '/hero-demo-v1' ? '/media/continuous.mp4' : '/media/v1/process.mp4';
const check=(s)=>{console.log(s);logs.push(s)};
async function playing(p){await p.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&v.currentTime>0.15&&v.videoWidth>0});}
const pos=p=>p.locator('video').evaluate(v=>v.currentTime);
const hidden=(p,on)=>p.evaluate(on=>{Object.defineProperty(document,'hidden',{value:on,configurable:true});document.dispatchEvent(new Event('visibilitychange'))},on);
const move=(p,out)=>p.evaluate(out=>document.querySelector('.scene').style.transform=out?'translateY(300vh)':'',out);
try {
 const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto(url);await playing(p);
 await p.getByRole('button',{name:'Пауза',exact:true}).click();let t=await pos(p);
 await hidden(p,true);await hidden(p,false);await move(p,true);await p.waitForTimeout(130);await move(p,false);await p.waitForTimeout(280);assert.equal(t,await pos(p));
 await p.getByRole('button',{name:'Продолжить',exact:true}).click();await playing(p);
 await hidden(p,true);await p.waitForFunction(()=>document.querySelector('video').paused);t=await pos(p);await hidden(p,false);await playing(p);assert(await pos(p)>=t);
 await move(p,true);await p.waitForFunction(()=>document.querySelector('video').paused);await move(p,false);await playing(p);check('Desktop: autoplay, pause/resume, visibilitychange and IntersectionObserver preserve position.');
 await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>document.querySelector('video').paused);await p.getByRole('button',{name:'Продолжить'}).click();await playing(p);check('Changing reduced motion pauses playback; explicit resume succeeds.');
 await p.waitForFunction(()=>document.querySelector('video').ended,null,{timeout:40000});await p.getByRole('button',{name:'Повторить'}).waitFor();
 t=await pos(p);await hidden(p,true);await hidden(p,false);await p.setViewportSize({width:1280,height:720});await p.waitForTimeout(150);assert.equal(t,await pos(p));await p.getByRole('button',{name:'Повторить'}).click();await playing(p);assert(await pos(p)<2);check('Plays through to the final frame once; resize/visibility do not restart; replay starts at zero.');await p.close();
 for(const scenario of ['mobile','reduce','saveData','deny','404','slow']){
 const mobile=scenario==='mobile';const q=await b.newPage({viewport:mobile?{width:360,height:800}:{width:1280,height:720},reducedMotion:scenario==='reduce'?'reduce':'no-preference'});
 let requests=0;q.on('request',r=>{if(r.url().endsWith(mediaPath))requests++});
 if(scenario==='saveData')await q.addInitScript(()=>Object.defineProperty(navigator.connection,'saveData',{value:true}));
 if(scenario==='deny')await q.addInitScript(()=>{const orig=HTMLMediaElement.prototype.play;let first=true;HTMLMediaElement.prototype.play=function(){if(first){first=false;return Promise.reject(new DOMException('Blocked','NotAllowedError'))}return orig.call(this)}});
 if(scenario==='404')await q.route('**'+mediaPath,r=>r.fulfill({status:404,body:''}));
 let release;if(scenario==='slow'){const wait=new Promise(r=>release=r);await q.route('**'+mediaPath,async r=>{await wait;await r.continue()})}
 await q.goto(url,{waitUntil:'domcontentloaded'});await q.locator('h1').waitFor();
 if(scenario==='404'||scenario==='slow'){
 if(scenario==='404'){await q.waitForFunction(()=>document.querySelector('video').error);assert(requests===1)}else{await q.waitForFunction(()=>!!document.querySelector('video').src);assert(await q.locator('.scene img').evaluate(i=>i.complete&&i.naturalWidth>0))}
 await q.locator('.actions .gold').click();assert(await q.locator('dialog').isVisible());await q.keyboard.press('Escape');if(release){release();await playing(q)}check(scenario+': poster and booking accessible.');}
 else{await q.getByRole('button',{name:'Смотреть процесс'}).waitFor();if(scenario!=='deny'){await q.waitForTimeout(200);assert.equal(requests,0)}
 await q.getByRole('button',{name:'Смотреть процесс'}).click();await playing(q);
 if(mobile){await q.getByRole('button',{name:'Пауза'}).click();const dims=await q.locator('video').evaluate(v=>[v.videoWidth,v.videoHeight]);assert(dims[0]>0);assert(await q.evaluate(()=>document.documentElement.scrollWidth===innerWidth))}
 check(scenario+': manual playback works'+(scenario==='deny'?' after autoplay rejection.':'; no MP4 requested before interaction.'))}
 await q.close()}
}finally{await b.close();writeFileSync('qa/playback-checks.txt',logs.join('\n')+'\n')}
