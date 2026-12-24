const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4180/DaoViet/';
const widths=[360,390,412,768,1280,1366,1920];
const routes=['index.html','lienhe.html','hanh-trinh-ven-bien.html','international.html','index.html#/vung/ha-giang','index.html#/dia-danh/bai-da-mat-trang','index.html#/chuyen-di'];
(async()=>{
 const browser=await chromium.launch({headless:true});
 const failures=[], passes=[];
 async function context(w){
  const ctx=await browser.newContext({viewport:{width:w,height:w<600?844:900},locale:'vi-VN',reducedMotion:'reduce'});
  // Deterministic offline-first QA of the deployed local bundle: exclude third-party
  // resources (Google Fonts, EmailJS, map tiles). External service delivery is separate.
  await ctx.route('**/*',r=>r.request().url().startsWith(base)||r.request().url().startsWith('data:')||r.request().url().startsWith('blob:') ? r.continue() : r.abort());
  ctx.setDefaultTimeout(8000);ctx.setDefaultNavigationTimeout(12000);return ctx;
 }
 try{
  await Promise.all(widths.map(async width=>{
   const ctx=await context(width);
   for(const path of routes){
    const pg=await ctx.newPage(),err=[];
    pg.on('pageerror',e=>err.push(String(e)));
    pg.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)err.push(r.status()+' '+r.url())});
    try{
     const response=await pg.goto(base+path,{waitUntil:'domcontentloaded'});assert.equal(response.status(),200);
     if(path.startsWith('index.html'))await pg.locator('#root header').waitFor();
     else await pg.locator('body').waitFor();
     await pg.waitForTimeout(350);
     const info=await pg.evaluate(()=>({text:document.body.innerText.trim(),overflow:document.documentElement.scrollWidth-innerWidth,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.src.startsWith(location.origin)).map(i=>i.src)}));
     assert.ok(info.text.length>10,'empty content'); assert.ok(info.overflow<=1,'overflow '+info.overflow);assert.deepEqual(info.broken,[]);assert.deepEqual(err,[]);
     if(path==='index.html'&&width===390)for(const lang of ['vi','en','zh','ko','ja']){await pg.locator('#lang-sel').selectOption(lang);assert.equal(await pg.locator('#lang-sel').inputValue(),lang);assert.equal(await pg.evaluate(()=>JSON.parse(localStorage.getItem('daoviet.v2.lang'))),lang);}
     passes.push({width,path});console.log('PASS',width,path);
    }catch(e){failures.push({width,path,error:String(e)});console.log('FAIL',width,path,String(e))}
    finally{await pg.close()}
   }
   await ctx.close()
  }));
  const ctx=await context(390),pg=await ctx.newPage();
  try {
   await pg.goto(base+'lap-ke-hoach.html?add=vung-tau%3Abai-truoc');
   await pg.waitForURL('**/index.html#/chuyen-di');
   await pg.locator('#root header').waitFor();
   const read=()=>pg.evaluate(()=>JSON.parse(localStorage.getItem('daoviet.v2.plan')).days.flatMap(d=>d.items));
   assert.equal((await read()).filter(x=>x==='bai-truoc').length,1);await pg.reload();await pg.locator('#root header').waitFor();assert.equal((await read()).filter(x=>x==='bai-truoc').length,1);
   console.log('PASS planner bridge and persistence');
  } catch(e){failures.push({path:'legacy planner bridge',error:String(e)})}finally{await ctx.close()}
 }finally{await browser.close()}
 console.log(JSON.stringify({passed:passes.length,total:widths.length*routes.length,failures},null,2));if(failures.length)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1});
