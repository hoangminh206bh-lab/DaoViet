const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';
const route=path+'hanh-trinh-ven-bien.html';
const ids=['hai-dang-vung-tau','tuong-chua-kito-vua','mui-nghinh-phong','bai-sau','thap-quang-truong-tam-thang','dinh-than-thang-tam','bai-truoc','bach-dinh'];
const anchors=['hai-dang','tuong-chua','nghinh-phong','bai-sau','tam-thang','thang-tam','bai-truoc','bach-dinh'];
const sizes=[[320,700],[360,800],[390,844],[768,1024],[1024,768],[1366,768],[1920,1080]];
let errors=[],bad=[],external=0,results=[];
(async()=>{
const b=await chromium.launch({...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const ctx=await b.newContext({reducedMotion:'reduce'});
await ctx.route('**/*',r=>r.request().url().startsWith(path)?r.continue():(external++,r.abort()));
const p=await ctx.newPage();p.setDefaultTimeout(12000);
p.on('pageerror',e=>errors.push(e.message));
p.on('response',r=>{if(r.url().startsWith(path)&&r.status()>=400)bad.push(r.status()+' '+r.url())});
for(const [width,height] of sizes){
 await p.setViewportSize({width,height});await p.goto(route,{waitUntil:'networkidle'});
 const initial=await p.evaluate(()=>performance.getEntriesByType('resource').filter(x=>new URL(x.name).origin===location.origin).reduce((s,e)=>s+e.encodedBodySize,0));
 assert.equal(await p.locator('article.chapter').count(),8);
 assert.equal(await p.locator('.map-frame svg a').count(),8);
 assert.equal(await p.locator('.map-list a').count(),8);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width,'overflow at '+width);
 assert(await p.locator('.hero-img').evaluate(el=>el.complete&&el.naturalWidth>0));
 const reduced=await p.evaluate(()=>({enabled:matchMedia('(prefers-reduced-motion: reduce)').matches,scroll:getComputedStyle(document.documentElement).scrollBehavior,animation:getComputedStyle(document.querySelector('.hero-geography span')).animationDuration}));
 assert.equal(reduced.enabled,true);assert.equal(reduced.scroll,'auto');assert.equal(reduced.animation,'0s');
 if(width===390||width===1366)await p.screenshot({path:'/tmp/coastal-hero-'+width+'.png'});
 for(let i=0;i<anchors.length;i++){
  const anchor=anchors[i];
  await p.locator('.nav-inner a[href="#'+anchor+'"]').click();
  await p.waitForFunction(id=>location.hash==='#'+id,anchor);
  const targetTop=await p.locator('#'+anchor).evaluate(el=>el.getBoundingClientRect().top);
  assert(targetTop>=48,'sticky chapter header obscures '+anchor+' at '+width);
  await p.locator('#'+anchor+' img').scrollIntoViewIfNeeded();
  await p.locator('#'+anchor+' img').evaluate(el=>el.decode());
  assert(await p.locator('#'+anchor+' img').evaluate(el=>el.naturalWidth>0));
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width,'overflow at '+width+' '+anchor);
  const actions=await p.locator('#'+anchor+' .actions a').evaluateAll(els=>els.map(e=>({href:e.getAttribute('href'),height:e.getBoundingClientRect().height})));
  assert(actions.every(a=>a.height>=44));
  assert.equal(actions[0].href,'dia-danh/vung-tau/'+ids[i]+'.html');
  assert.equal(new URL(actions[1].href,path).searchParams.get('add'),'vung-tau:'+ids[i]);
 }
 await p.locator('.nav-inner a[href="#ban-do"]').click();
 await p.locator('.map-frame img').evaluate(el=>el.decode());
 await p.locator('.map-list a[href="#bach-dinh"]').click();
 await p.waitForFunction(()=>location.hash==='#bach-dinh');
 await p.locator('.nav-inner a[href="#ban-do"]').click();
 await p.locator('.map-frame svg a[href="#hai-dang"]').click();
 await p.waitForFunction(()=>location.hash==='#hai-dang');
 // Check footer and disclosure, no clipping.
 await p.locator('footer summary').click();assert.equal(await p.locator('footer details').getAttribute('open'),'');
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
 results.push({width,height,initialEncodedKB:Math.round(initial/1024),chapters:8,reducedMotion:reduced});
 if(width===390||width===1366){await p.locator('footer summary').click();await p.goto(route);await p.screenshot({path:'/tmp/coastal-full-'+width+'.png',fullPage:true});}
}
await p.emulateMedia({reducedMotion:'no-preference'});await p.goto(route,{waitUntil:'networkidle'});
const naturalMotion=await p.evaluate(()=>({scroll:getComputedStyle(document.documentElement).scrollBehavior,animation:getComputedStyle(document.querySelector('.hero-geography span')).animationDuration}));
assert.equal(naturalMotion.scroll,'smooth');assert.equal(naturalMotion.animation,'0.9s');
await p.emulateMedia({reducedMotion:'reduce'});
await p.setViewportSize({width:390,height:844});
for(let i=0;i<ids.length;i++){
 await p.goto(route);
 await p.locator('#'+anchors[i]+' .actions a').first().click();
 await p.waitForURL('**/'+ids[i]+'.html');
 assert.equal(await p.locator('body').getAttribute('data-place-id'),ids[i]);
 await p.goto(route);
 await p.locator('#'+anchors[i]+' .actions a').last().click();
 await p.waitForURL('**/lap-ke-hoach.html');
 await p.waitForFunction(id=>{let s=localStorage.getItem('dao-viet.trip-planner.v1');return s&&s.includes('"key":"vung-tau:'+id+'"')},ids[i],{timeout:5000});
 await p.reload();await p.waitForFunction(id=>localStorage.getItem('dao-viet.trip-planner.v1')?.includes('"key":"vung-tau:'+id+'"'),ids[i]);
}
await p.goto(path+'vung-tau.html');await p.locator('a[href="hanh-trinh-ven-bien.html"]').click();await p.waitForURL(route);
const nojs=await b.newContext({javaScriptEnabled:false,viewport:{width:390,height:844},reducedMotion:'reduce'});
await nojs.route('**/*',r=>r.request().url().startsWith(path)?r.continue():r.abort());
const q=await nojs.newPage();await q.goto(route);assert.equal(await q.locator('.chapter').count(),8);
await q.locator('.hero-map[href="#ban-do"]').click();await q.waitForURL('**#ban-do');
await q.locator('.map-list a[href="#bai-truoc"]').click();await q.waitForURL('**#bai-truoc');
await q.locator('footer summary').click();assert.equal(await q.locator('footer details').getAttribute('open'),'');
assert.deepEqual(errors,[]);assert.deepEqual(bad,[]);
console.log(JSON.stringify({results,allDetails:8,allHandoffs:8,noJS:true,naturalMotion,reducedMotion:'verified at all seven viewports; smooth scrolling/0.9s line animation disabled',errors,bad,externalBlocked:external},null,2));
await b.close();
})().catch(e=>{console.error(e);console.error({results,errors,bad,external});process.exit(1)});
