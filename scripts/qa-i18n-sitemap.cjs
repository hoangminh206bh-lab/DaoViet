/* Independent full-sitemap UI translation audit.
 * Findings are candidates, not all failures: proper names/source credits require review.
 * Run: DV_BASE_URL=http://127.0.0.1:4189/ node scripts/qa-i18n-sitemap.cjs
 */
const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const base = process.env.DV_BASE_URL || 'http://127.0.0.1:4189/';
const paths = [...fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname.replace(/^\/DaoViet\//,''));
const languages = ['vi','en','ja','ko','zh-Hans'];
const vietnamese = /[ăâđêôơưáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;
const ui = /^(?:khám phá|xem|mở|đóng|chọn|lưu|bỏ lưu|thêm|xóa|xoá|thu gọn|trở về|quay lại|trang chủ|liên hệ|lên kế hoạch|hành trình|địa danh|nhóm|tìm kiếm|bản đồ|toàn cảnh|tất cả|lọc|đặt lại|thử tải|đang tải|đang mở|chưa tải|chưa có|không tìm|không có|bạn chưa|đã xóa|đã đặt|đã thêm|ảnh:|ảnh mở đầu|ảnh tư liệu|nguồn ảnh|tác giả:|tác phẩm:|giấy phép:|chỉnh sửa:|thiết kế|ghi công|gửi|tiếp tục|đọc thêm|gợi ý|sở thích|vị trí|trên ảnh|chưa định vị|về toàn cảnh)/i;
const clean = s => String(s||'').replace(/\s+/g,' ').trim();
const report = { planned:paths.length*languages.length, visits:0, errors:[], candidates:[] };
(async()=>{
  assert.equal(paths.length,42);
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try {
    let index=0;
    const workers=Array.from({length:5}, async()=>{
      const context=await browser.newContext({viewport:{width:390,height:844}});
      await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
      const page=await context.newPage();
      async function scan(path,lang){
        const errors=[];const failures=[];
        const onErr=e=>errors.push(e.message);
        const onRes=r=>{if(r.url().startsWith(base)&&r.status()>=400)failures.push(r.status()+' '+r.url());};
        page.on('pageerror',onErr);page.on('response',onRes);
        try{
          await page.goto(new URL(path+'?lang='+lang,base).href,{waitUntil:'load',timeout:30000});
          await page.waitForTimeout(150);
          if(path==='index.html'||path==='') {
            await page.locator('#featured-grid').scrollIntoViewIfNeeded().catch(()=>{});
            await page.waitForFunction(()=>document.querySelectorAll('#featured-grid .dv-featured-card').length===4, null,{timeout:10000}).catch(()=>{});
          }
          await page.evaluate(()=>{for(const d of document.querySelectorAll('details'))d.open=true;});
          await page.waitForTimeout(150);
          const result=await page.evaluate(()=>{
            const norm=s=>String(s||'').replace(/\s+/g,' ').trim();
            const shown=e=>{if(!e||!e.getClientRects().length)return false;const s=getComputedStyle(e);return s.display!=='none'&&s.visibility!=='hidden'&&s.opacity!=='0';};
            const elements=[...document.querySelectorAll('a,button,summary,label,legend,[role="button"],h1,h2,h3,li,p,span,small,select,option')];
            const texts=new Set();
            for(const el of elements){
              if(!shown(el)||el.closest('code,pre,svg,[data-dv-raw],.dv-own-language'))continue;
              const t=norm(el.innerText);if(t&&t.length<=220)texts.add(t);
              for(const a of ['aria-label','title','placeholder','alt']){const v=norm(el.getAttribute(a));if(v&&v.length<=220)texts.add(v);}
              for(const n of el.childNodes)if(n.nodeType===3){const v=norm(n.textContent);if(v&&v.length<=220)texts.add(v);}
            }
            return {texts:[...texts],htmlLang:document.documentElement.lang,title:document.title,overflow:document.documentElement.scrollWidth>innerWidth+1};
          });
          report.visits++;
          if(errors.length||failures.length||result.overflow||!result.title)report.errors.push({path,lang,errors,failures,overflow:result.overflow,title:result.title});
          return result;
        }finally{page.off('pageerror',onErr);page.off('response',onRes);}
      }
      try{
        while(true){
          const n=index++;if(n>=paths.length)break;const path=paths[n];
          let orig;try{orig=await scan(path,'vi')}catch(e){report.errors.push({path,lang:'vi',error:e.message});continue;}
          const baseline=new Set(orig.texts);
          for(const lang of languages.slice(1)){
            try{const translated=await scan(path,lang);
              for(const label of translated.texts.map(clean))if(baseline.has(label)&&vietnamese.test(label)&&ui.test(label))report.candidates.push({path,lang,label});
            }catch(e){report.errors.push({path,lang,error:e.message});}
          }
        }
      }finally{await context.close();}
    });
    await Promise.all(workers);
  }finally{await browser.close();}
  const groups={};
  for(const c of report.candidates){const g=groups[c.label]||(groups[c.label]={paths:new Set(),languages:new Set()});g.paths.add(c.path);g.languages.add(c.lang);}
  console.log('VISITS '+report.visits+'/'+report.planned+' ERRORS '+report.errors.length+' CANDIDATE_OCCURRENCES '+report.candidates.length);
  for(const [label,g] of Object.entries(groups))console.log('CANDIDATE '+JSON.stringify({label,paths:[...g.paths],languages:[...g.languages]}));
  for(const e of report.errors)console.log('ERROR '+JSON.stringify(e));
  fs.writeFileSync('i18n-site-audit.json',JSON.stringify(report,null,2));
  assert.equal(report.visits,report.planned,'audit visits incomplete');
})().catch(e=>{console.error(e);process.exitCode=1;});
