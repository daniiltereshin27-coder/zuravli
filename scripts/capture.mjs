import {chromium} from 'playwright-core';import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';
const plan=JSON.parse(readFileSync('production/edit.json')),b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{for(const [width,height] of [[1440,900],[390,844]]){
const p=await b.newPage({viewport:{width,height}});await p.goto('http://127.0.0.1:5173/hero-demo');
if(width<760)await p.getByRole('button',{name:'Смотреть процесс'}).click();
await p.waitForFunction(t=>{const v=document.querySelector('video');return v.currentTime>=t&&!v.paused},plan[0].length+1.0);
await p.getByRole('button',{name:'Пауза',exact:true}).click();await p.screenshot({path:'qa/film-'+width+'.png',fullPage:true});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.close();
}}finally{await b.close()}
