/* Run node scripts/build-destinations.cjs after changing place data/templates. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..'),base='https://hoangminh206bh-lab.github.io/DaoViet/';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const write=(p,s)=>{const file=path.join(root,p);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,s);};
const ctx=vm.createContext({});ctx.window=ctx;
for(const p of ['data/dalat.js','data/vung-tau.js','data/ha-giang.js','data/phan-thiet.js'])vm.runInContext(read(p),ctx);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const urls=['','dalat.html','dalat-3d.html','vung-tau.html','ha-giang.html','ha-giang-3d.html','phan-thiet.html','phan-thiet-3d.html','lap-ke-hoach.html','lienhe.html','international.html'];
let plannerPage=read('prototype-trip-planner/index.html');
/* Prototype nằm trong thư mục con, bản phát hành nằm ở gốc: chuyển mọi đường dẫn
   tương đối "../" sang gốc. Dùng mẫu thay vì so khớp chuỗi có số phiên bản để
   lần đổi `?v=` sau không làm hỏng bước sinh trang. */
const rootRewrites=[
 [/\bhref="\.\.\/(css|js|data|images)\//g,'href="$1/'],
 [/\bsrc="\.\.\/(css|js|data|images)\//g,'src="$1/'],
 [/\bhref="\.\.\/site\.webmanifest"/g,'href="site.webmanifest"'],
 [/\bhref="\.\.\/index\.html/g,'href="index.html'],
 [/\bcontent="\.\.\/"/g,'content="./"'],
 [/\bhref="planner\.css\?/g,'href="prototype-trip-planner/planner.css?'],
 [/\bsrc="(coordinate-utils|stage3-utils|stage4-utils|planner)\.js\?/g,'src="prototype-trip-planner/$1.js?']
];
for(const [re,to] of rootRewrites) plannerPage=plannerPage.replace(re,to);
const leftover=plannerPage.match(/["']\.\.\//g);
if(leftover) throw new Error('Trip planner root-route rewrite left relative parent paths: '+[...new Set(leftover)].join(', '));
write('lap-ke-hoach.html',plannerPage);
for(const [region,name,template,places] of [
 ['dalat','Đà Lạt','diadanh.html',ctx.DA_LAT_DETAILS],
 ['vung-tau','Vũng Tàu','vung-tau-diem-den.html',ctx.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA.places],
 ['ha-giang','Hà Giang','ha-giang-diem-den.html',ctx.DAO_VIET_HA_GIANG.HA_GIANG_DATA.places],
 ['phan-thiet','Phan Thiết','phan-thiet-diem-den.html',ctx.DAO_VIET_PHAN_THIET.PHAN_THIET_DATA.places]
]){
 // Keep the regional directory usable before scripts load and if data fails.
 const overview=region+'.html';
 const slot=/(<div id="place-list"[^>]*>)[\s\S]*?<\/div>/;
 const source=read(overview);
 if(!slot.test(source)) throw new Error('Missing place list on '+overview);
 const links=places.map(p=>'        <a class="vt-index-link" href="dia-danh/'+region+'/'+esc(p.id)+'.html">'+esc(p.name)+'</a>');
 const page=source.replace(slot,(_,open)=>[open,...links,'      </div>'].join('\n'))
   .replace(/(<strong id="total-count">)[^<]*/,(_,open)=>open+places.length)
   .replace(/(<h2 id="places-title">)[^<]*/,(_,open)=>open+places.length+' địa danh '+esc(name));
 write(overview,page);
 for(const p of places){
  const route='dia-danh/'+region+'/'+p.id+'.html', url=base+route;
  const title=p.name+' — '+name+' | Dạo Việt', description=p.lead||p.content.introduction;
  const approved=(p.media||[]).find(m=>m.rightsStatus==='approved');
  const image=p.image||approved?.file, width=p.imageWidth||approved?.width, height=p.imageHeight||approved?.height;
  const alt=p.imageAlt||approved?.alt||p.name;
  const credit=p.imageCredit||approved;
  const safeCredit=credit?.author && credit.license && [credit.sourceUrl,credit.licenseUrl].every(link=>/^https?:\/\//i.test(link));
  const photoCredit=safeCredit
   ? '<noscript><details class="dv-credits dv-detail-static-credit"><summary>Nguồn ảnh chính</summary><p>'+esc(credit.author)+(credit.workTitle?' · '+esc(credit.workTitle):'')+' · <a href="'+esc(credit.sourceUrl)+'">Nguồn ảnh</a> · <a href="'+esc(credit.licenseUrl)+'">'+esc(credit.license)+'</a>'+(credit.modification?' · '+esc(credit.modification):'')+'</p></details></noscript>'
   : '';
  const favorite='<button type="button" class="dv-favorite-button dv-detail-favorite" data-dv-favorite="" data-favorite-region="'+region+'" data-favorite-place-id="'+esc(p.id)+'" data-favorite-name="'+esc(p.name)+'" aria-pressed="false" aria-label="Lưu yêu thích: '+esc(p.name)+' · '+esc(name)+'" disabled>♡ Yêu thích</button>';
  const tripQueue='<button type="button" class="dv-trip-add dv-detail-trip-add" data-dv-trip-add="" data-trip-region="'+region+'" data-trip-place-id="'+esc(p.id)+'" data-trip-name="'+esc(p.name)+'" aria-pressed="false" aria-label="Thêm vào chuyến đi: '+esc(p.name)+'" disabled>＋ Thêm vào chuyến đi</button>';
  const plannerHref='lap-ke-hoach.html?add='+encodeURIComponent(region+':'+p.id);
  const plannerAction='<a class="dv-detail-plan" href="'+esc(plannerHref)+'">Thêm vào kế hoạch <span aria-hidden="true">→</span></a>';
  const vtSources=(ctx.DAO_VIET_VUNG_TAU&&ctx.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA.sources)||[];
  const photoRef=p.photoReference||(p.photoReferenceId?vtSources.find(x=>x.id===p.photoReferenceId):null);
  const safePhotoRef=photoRef&&/^https:\/\//i.test(photoRef.url||'')&&photoRef.title?photoRef:null;
  const staticPhotoRef=!image&&safePhotoRef
   ?'<p class="dv-photo-reference" id="detail-photo-reference"><span class="dv-photo-ref-label">Xem ảnh tại nguồn</span>: <a href="'+esc(safePhotoRef.url)+'" target="_blank" rel="noopener noreferrer"><span class="dv-photo-ref-title">'+esc(safePhotoRef.title)+'</span>'+(safePhotoRef.publisher?'<span class="dv-photo-ref-publisher"> · '+esc(safePhotoRef.publisher)+'</span>':'')+'</a></p>'
   :'';
  const staticPhoto=image?'<figure class="dv-detail-image"><img src="'+esc(image)+'" alt="'+esc(alt)+'" width="'+esc(width)+'" height="'+esc(height)+'" fetchpriority="high" decoding="async"></figure>':'';
  const summary='<section class="page-wrap" id="static-intro"><header class="dv-detail-hero"><div class="dv-detail-copy"><p class="dv-detail-eyebrow">'+esc(name)+' · Đi chậm, nhìn kỹ</p><h1 class="dv-detail-heading">'+esc(p.name)+'</h1><p class="dv-detail-lede">'+esc(description)+'</p><div class="dv-detail-actions">'+plannerAction+tripQueue+favorite+'</div><noscript><p class="dv-detail-fallback-note">Bật JavaScript để lưu yêu thích và xem đầy đủ thông tin địa danh.</p></noscript></div>'+staticPhoto+staticPhotoRef+'</header></section>';
  let text=read(template).replace('<head>','<head>\n  <base href="../../">')
   .replace(/<title>[^<]+<\/title>/,'<title>'+esc(title)+'</title>')
   .replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(description)+'">')
   .replace(/[ \t]*<meta name="robots" content="noindex, follow">\n/,'')
   .replace('</head>','  <link rel="canonical" href="'+url+'">\n  <meta property="og:site_name" content="Dạo Việt">\n  <meta property="og:type" content="website">\n  <meta property="og:title" content="'+esc(title)+'">\n  <meta property="og:description" content="'+esc(description)+'">\n  <meta property="og:url" content="'+url+'">\n  <meta property="og:locale" content="vi_VN">\n'+(image?'  <meta property="og:image" content="'+base+esc(image)+'">\n  <meta property="og:image:alt" content="'+esc(alt)+'">\n':'')+'  <meta name="twitter:card" content="summary_large_image">\n  <meta name="twitter:title" content="'+esc(title)+'">\n  <meta name="twitter:description" content="'+esc(description)+'">\n'+(image?'  <meta name="twitter:image" content="'+base+esc(image)+'">\n':'')+'</head>')
   .replace(/<body([^>]*)>/,'<body$1 data-place-id="'+p.id+'">');
  // Khối dự phòng tĩnh (kể cả <h1>) được thay bằng nội dung thật của địa danh.
  const introSlot=/<!-- static-intro -->[\s\S]*?<\/noscript>/;
  if(!introSlot.test(text)) throw new Error('Missing static intro slot on '+template);
  text=text.replace(introSlot,()=>summary);
  text=text.replace('    <hr class="dv-detail-footer-divider"',()=> (photoCredit?'    '+photoCredit+'\n':'')+'    <hr class="dv-detail-footer-divider"');
  write(route,text);urls.push(route);
 }
}
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(p=>'<url><loc>'+base+p+'</loc></url>').join('\n')+'\n</urlset>\n');
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n');
