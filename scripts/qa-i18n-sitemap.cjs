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
  assert.equal(paths.length,45);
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
  const retainedSourceTitles = new Set(["Khám phá khu du lịch Langbiang Đà Lạt – nóc nhà Tây Nguyên HoaBinh Tourist","Khám phá khu du lịch Langbiang Đà Lạt – nóc nhà Tây Nguyên","Vị trí Vườn hoa Đà Lạt Vườn Hoa Thành phố Đà Lạt","Vị trí Vườn hoa Đà Lạt"]);
  const originalUntranslated = new Set(["Thêm một ngày vào lịch","Thêm điểm dừng để Dạo Việt gợi ý khu vực tìm theo cụm điểm; hiện chưa có lựa chọn lưu trú nào được xác minh.","Chọn điểm tham chiếu hoặc cụm điểm để tìm nơi lưu trú","Chọn A → B từ các điểm trong ngày; có thể thêm điểm dừng và kéo-thả để đổi thứ tự.","Chọn điểm đi…","Chọn điểm đến…","Thêm ít nhất hai điểm vào ngày này để chọn A và B.","Chưa có địa danh yêu thích. Lưu từ trang địa danh; danh sách đã lưu sẽ không bị thay đổi.","Thêm Hồ Xuân Hương vào Ngày 1","Thêm Hồ Xuân Hương vào yêu thích dùng chung","Thêm Quảng trường Lâm Viên vào Ngày 1","Thêm Quảng trường Lâm Viên vào yêu thích dùng chung","Thêm Núi Langbiang vào Ngày 1","Thêm Núi Langbiang vào yêu thích dùng chung","Thêm Đồi chè Cầu Đất vào Ngày 1","Thêm Đồi chè Cầu Đất vào yêu thích dùng chung","Thêm Ga Đà Lạt vào Ngày 1","Thêm Ga Đà Lạt vào yêu thích dùng chung","Thêm Dinh Bảo Đại (Dinh III) vào Ngày 1","Thêm Dinh Bảo Đại (Dinh III) vào yêu thích dùng chung","Thêm Thác Datanla vào Ngày 1","Thêm Thác Datanla vào yêu thích dùng chung","Thêm Thung lũng Tình Yêu vào Ngày 1","Thêm Thung lũng Tình Yêu vào yêu thích dùng chung","Thêm Thiền viện Trúc Lâm vào Ngày 1","Thêm Thiền viện Trúc Lâm vào yêu thích dùng chung","Thêm Hồ Tuyền Lâm vào Ngày 1","Thêm Hồ Tuyền Lâm vào yêu thích dùng chung","Thêm Vườn hoa thành phố Đà Lạt vào Ngày 1","Thêm Vườn hoa thành phố Đà Lạt vào yêu thích dùng chung","Thêm Nhà thờ Chính tòa Đà Lạt vào Ngày 1","Thêm Nhà thờ Chính tòa Đà Lạt vào yêu thích dùng chung","Thêm Chùa Linh Phước vào Ngày 1","Thêm Chùa Linh Phước vào yêu thích dùng chung","Thêm Nhà thờ Domaine de Marie vào Ngày 1","Thêm Nhà thờ Domaine de Marie vào yêu thích dùng chung","Thêm Chợ đêm Đà Lạt vào Ngày 1","Thêm Chợ đêm Đà Lạt vào yêu thích dùng chung","Thêm Bảo tàng Lâm Đồng vào Ngày 1","Thêm Bảo tàng Lâm Đồng vào yêu thích dùng chung","Thêm Đồi Robin và Cáp treo Đà Lạt vào Ngày 1","Thêm Đồi Robin và Cáp treo Đà Lạt vào yêu thích dùng chung","Thêm Thác Prenn vào Ngày 1","Thêm Thác Prenn vào yêu thích dùng chung","Thêm Thung lũng Vàng vào Ngày 1","Thêm Thung lũng Vàng vào yêu thích dùng chung","Thêm Hồ Than Thở vào Ngày 1","Thêm Hồ Than Thở vào yêu thích dùng chung","Thêm Chùa Linh Sơn vào Ngày 1","Thêm Chùa Linh Sơn vào yêu thích dùng chung","Thêm Bãi Sau vào Ngày 1","Thêm Bãi Sau vào yêu thích dùng chung","Thêm Tháp và Quảng trường Tam Thắng vào Ngày 1","Thêm Tháp và Quảng trường Tam Thắng vào yêu thích dùng chung","Thêm Bạch Dinh vào Ngày 1","Thêm Bạch Dinh vào yêu thích dùng chung","Thêm Bãi Trước vào Ngày 1","Thêm Bãi Trước vào yêu thích dùng chung","Thêm Hải đăng Vũng Tàu vào Ngày 1","Thêm Hải đăng Vũng Tàu vào yêu thích dùng chung","Thêm Mũi Nghinh Phong vào Ngày 1","Thêm Mũi Nghinh Phong vào yêu thích dùng chung","Thêm Tượng Chúa Kitô Vua vào Ngày 1","Thêm Tượng Chúa Kitô Vua vào yêu thích dùng chung","Thêm Đình thần Thắng Tam vào Ngày 1","Thêm Đình thần Thắng Tam vào yêu thích dùng chung","Thêm Nhà Lớn Long Sơn (Đền Ông Trần) vào Ngày 1","Thêm Nhà Lớn Long Sơn (Đền Ông Trần) vào yêu thích dùng chung","Thêm Hồ Mây Park vào Ngày 1","Thêm Hồ Mây Park vào yêu thích dùng chung","Thêm Thích Ca Phật Đài vào Ngày 1","Thêm Thích Ca Phật Đài vào yêu thích dùng chung","Thêm Bảo tàng Bà Rịa – Vũng Tàu vào Ngày 1","Thêm Bảo tàng Bà Rịa – Vũng Tàu vào yêu thích dùng chung","Thêm Xóm chài Long Sơn vào Ngày 1","Thêm Xóm chài Long Sơn vào yêu thích dùng chung","Thêm Hòn Bà vào Ngày 1","Thêm Hòn Bà vào yêu thích dùng chung","Bản đồ chưa tải. Pin source-backed là vị trí tham khảo; có thể dùng ước tính đường chim bay sơ bộ, không xác nhận lối vào, đường bộ hoặc thời gian.","Chưa có điểm dừng nào có giá vé cấu trúc đã đối chiếu nguồn. Không có khoản nào được tự tính.","Chưa có vé đủ căn cứ trong hành trình hiện tại.","Chọn một phương án vé","Thêm ước tính riêng vào dự toán","Ảnh mở đầu Đà Lạt:","Ảnh mở đầu Vũng Tàu:","Ảnh mở đầu và hai chương:","Tác giả: P. Hughes · Tác phẩm: Da Lat - Train Station.jpg","Tác giả: P. Hughes · Tác phẩm:","Chỉnh sửa: Ảnh đã tối ưu kích thước.","Tác giả: Hmoong · Tác phẩm: Doi che Cau Dat.jpg","Tác giả: Hmoong · Tác phẩm:","Tác giả: Balou46 · Tác phẩm: VN-vungtau-bach-dinh-1.jpg","Tác giả: Balou46 · Tác phẩm:","Tác giả: Chuhai07 · Tác phẩm: Mũi Nghinh Phong 05022026.jpg","Tác giả: Chuhai07 · Tác phẩm:"]);
  const regressions = report.candidates.filter(c => originalUntranslated.has(c.label) && !retainedSourceTitles.has(c.label));
  assert.deepEqual(regressions, [], 'previously verified untranslated UI must be translated');
})().catch(e=>{console.error(e);process.exitCode=1;});
