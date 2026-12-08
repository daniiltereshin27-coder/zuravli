import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{for(const [width,height] of [[1440,900],[1280,720],[390,844],[360,800]]){
 const p=await b.newPage({viewport:{width,height}});const errs=[],mp4=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});p.on('request',r=>{if(r.url().endsWith('.mp4'))mp4.push(r.url())});
 await p.goto('http://127.0.0.1:5173/hero-demo',{waitUntil:'domcontentloaded'});await p.screenshot({path:'qa/preview-'+width+'.png',fullPage:true});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.getByRole('button',{name:'Уточнить стоимость и время',exact:true}).click();await p.getByRole('button',{name:'Проверить запись'}).click();assert(await p.locator('input:invalid').count()>0);
 await p.getByLabel('Ваше имя').fill('Анна');await p.getByLabel('Телефон',{exact:true}).fill('+7 (999) 111-11-11');await p.getByRole('button',{name:'Проверить запись'}).click();assert(await p.getByRole('status').isVisible());await p.keyboard.press('Escape');assert(await p.getByRole('button',{name:'Уточнить стоимость и время',exact:true}).evaluate(el=>document.activeElement===el));
 await p.locator('.actions').getByRole('button',{name:'Услуги и цены'}).click();assert(await p.getByText('Прайс автомойки пока не предоставлен.').isVisible());await p.getByRole('button',{name:'Закрыть'}).click();if(width<=760)assert.equal(mp4.length,0);assert.deepEqual(errs,[]);console.log(width+'×'+height+' OK');await p.close()
}}finally{await b.close()}
