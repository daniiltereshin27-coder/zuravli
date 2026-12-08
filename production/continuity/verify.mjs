import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const originalHash = '7c93a4d656f7eba418f9692e205dde86d2aa9750fbdb7c9e6c6642c81d971b04';
const timeline = JSON.parse(readFileSync('production/continuity/timeline.json', 'utf8'));
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true
});
try {
  for (const original of [true, false]) {
    for (const mobile of [false, true]) {
      const width = mobile ? 390 : 1440;
      const page = await browser.newPage({ viewport: { width, height: mobile ? 844 : 900 }, isMobile: mobile, hasTouch: mobile });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', e => { if(e.type() === 'error') errors.push(e.text()); });
      const urls = new Set();
      page.on('request', r => { if(r.url().includes('.mp4')) urls.add(new URL(r.url()).pathname); });
      await page.goto('http://127.0.0.1:5173/hero-demo' + (original ? '' : '-v1'), {waitUntil:'networkidle'});
      if(mobile) {
        assert.equal(urls.size, 0);
        await page.getByRole('button',{name:'Смотреть процесс'}).click();
      }
      await page.waitForFunction(()=> document.querySelector('video').currentTime > 0.15);
      const info = await page.locator('video').evaluate(v=>({url:new URL(v.currentSrc).pathname,seconds:v.duration}));
      const expectedUrl = original ? '/media/v1/process.mp4' : '/media/continuous.mp4';
      assert.deepEqual([...urls],[expectedUrl]);
      assert.equal(info.url, expectedUrl);
      assert(Math.abs(info.seconds - (original ? 16.5 : timeline.at(-1).end)) < .02);
      if(original){
        const response=await page.request.get('http://127.0.0.1:5173'+expectedUrl);
        assert.equal(createHash('sha256').update(await response.body()).digest('hex'),originalHash);
      }else{
        const target=timeline.find(s=>s.scene==='T03').start+1.8;
        await page.locator('video').evaluate((v,t)=>{v.currentTime=t},target);
        await page.waitForFunction(t=>document.querySelector('video').currentTime>t+.1,target);
        await page.getByRole('button',{name:'Пауза',exact:true}).click();
        await page.screenshot({path:'qa/continuity-'+width+'.png',fullPage:true});
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      }
      assert.deepEqual(errors,[]);
      console.log(original?'V1':'V2', width, info);
      await page.close();
    }
  }
} finally {await browser.close()}
