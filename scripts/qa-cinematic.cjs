const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4180/DaoViet/';
(async () => {
 const browser = await chromium.launch({headless:true});
 const widths = [360,390,412,768,1280,1366,1920];
 const routes = ['index.html','lienhe.html','hanh-trinh-ven-bien.html','international.html','index.html#/vung/ha-giang','index.html#/dia-danh/bai-da-mat-trang','index.html#/chuyen-di'];
 let count=0, failures=[];
 for(const width of widths){
  const ctx=await browser.newContext({viewport:{width,height:width<600?844:900},reducedMotion:'reduce',locale:'vi-VN'});
  for(const path of routes){
   const page=await ctx.newPage(), err=[];
   page.on('pageerror',e=>err.push(String(e)));
   page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)err.push(r.status()+' '+r.url())});
   try {
    const r=await page.goto(base+path,{waitUntil:'domcontentloaded'});
    assert.equal(r.status(),200);
    if(path.startsWith('index.html')) await page.locator('#root header').waitFor({timeout:15000});
    else await page.locator('body').waitFor();
    await page.waitForTimeout(600);
    const info=await page.evaluate(()=>({text:document.body.innerText.trim(),overflow:document.documentElement.scrollWidth-innerWidth,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)}));
    assert.ok(info.text.length>10,'empty content'); assert.ok(info.overflow<=1,'overflow '+info.overflow); assert.deepEqual(info.broken,[]); assert.deepEqual(err,[]);
    if(path==='index.html'&&width===390)for(const lang of ['vi','en','zh','ko','ja']){await page.locator('#lang-sel').selectOption(lang);assert.equal(await page.locator('#lang-sel').inputValue(),lang)}
    count++;
   } catch(e){failures.push({width,path,error:String(e)})} finally{await page.close()}
  }
  await ctx.close()
 }
 const page=await browser.newPage();
 await page.goto(base+'lap-ke-hoach.html?add=vung-tau%3Abai-truoc');
 await page.waitForURL('**/#/chuyen-di').catch(()=>page.waitForURL('**/index.html#/chuyen-di'));
 await page.locator('#root header').waitFor();
 assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('daoviet.v2.plan')).days.flatMap(d=>d.items).includes('bai-truoc')));
 await browser.close();
 console.log(JSON.stringify({passed:count,total:widths.length*routes.length,failures},null,2));
 if(failures.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
