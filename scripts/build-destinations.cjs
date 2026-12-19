/* Run node scripts/build-destinations.cjs after changing place data/templates. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..'),base='https://hoangminh206bh-lab.github.io/DaoViet/';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const write=(p,s)=>{const file=path.join(root,p);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,s);};
const ctx=vm.createContext({});ctx.window=ctx;
for(const p of ['data/dalat.js','data/vung-tau.js'])vm.runInContext(read(p),ctx);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const urls=['','dalat.html','dalat-3d.html','vung-tau.html','hanh-trinh-ven-bien.html','lap-ke-hoach.html','lienhe.html','international.html'];
let plannerPage=read('prototype-trip-planner/index.html');
for(const [from,to] of [
 ['content="../"','content="./"'],
 ['href="planner.css?v=20261218-planner-readability1"','href="prototype-trip-planner/planner.css?v=20261218-planner-readability1"'],
 ['href="../index.html#vung-dat"','href="index.html#vung-dat"'],
 ['href="../index.html"','href="index.html"'],
 ['src="../js/personalization-core.js?v=20261216-j3"','src="js/personalization-core.js?v=20261216-j3"'],
 ['src="../data/dalat.js?v=20261216-k0"','src="data/dalat.js?v=20261216-k0"'],
 ['src="../data/vung-tau.js?v=20261216-k0"','src="data/vung-tau.js?v=20261216-k0"'],
 ['src="coordinate-utils.js?v=20261216-stage5"','src="prototype-trip-planner/coordinate-utils.js?v=20261216-stage5"'],
 ['src="stage3-utils.js?v=20261216-stage5"','src="prototype-trip-planner/stage3-utils.js?v=20261216-stage5"'],
 ['src="stage4-utils.js?v=20261216-stage5"','src="prototype-trip-planner/stage4-utils.js?v=20261216-stage5"'],
 ['src="planner.js?v=20261218-planner-ease1-lazymap1"','src="prototype-trip-planner/planner.js?v=20261218-planner-ease1-lazymap1"'],
 ['href="../css/i18n.css?v=20261220a"','href="css/i18n.css?v=20261220a"'],
 ['src="../data/i18n-strings.js?v=20261220a"','src="data/i18n-strings.js?v=20261220a"'],
 ['src="../js/i18n.js?v=20261220a"','src="js/i18n.js?v=20261220a"'],
 ['src="../data/international-guide.js?v=20261216-i11"','src="data/international-guide.js?v=20261216-i11"'],
 ['src="../js/detail-i18n.js?v=20261220c"','src="js/detail-i18n.js?v=20261220c"']
]){
 if(!plannerPage.includes(from)) throw new Error('Trip planner root-route rewrite is out of date: '+from);
 plannerPage=plannerPage.split(from).join(to);
}
write('lap-ke-hoach.html',plannerPage);
for(const [region,name,template,places] of [
 ['dalat','Đà Lạt','diadanh.html',ctx.DA_LAT_DETAILS],
 ['vung-tau','Vũng Tàu','vung-tau-diem-den.html',ctx.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA.places]
]){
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
  const plannerHref='lap-ke-hoach.html?add='+encodeURIComponent(region+':'+p.id);
  const plannerAction='<a class="dv-detail-plan" href="'+esc(plannerHref)+'">Thêm vào kế hoạch <span aria-hidden="true">→</span></a>';
  const staticPhoto=image?'<figure class="dv-detail-image"><img src="'+esc(image)+'" alt="'+esc(alt)+'" width="'+esc(width)+'" height="'+esc(height)+'" fetchpriority="high" decoding="async"></figure>':'';
  const summary='<section class="page-wrap" id="static-intro"><header class="dv-detail-hero"><div class="dv-detail-copy"><p class="dv-detail-eyebrow">'+esc(name)+' · Đi chậm, nhìn kỹ</p><h1 class="dv-detail-heading">'+esc(p.name)+'</h1><p class="dv-detail-lede">'+esc(description)+'</p><div class="dv-detail-actions">'+plannerAction+favorite+'</div><noscript><p class="dv-detail-fallback-note">Bật JavaScript để lưu yêu thích và xem đầy đủ thông tin địa danh.</p></noscript></div>'+staticPhoto+'</header></section>';
  let text=read(template).replace('<head>','<head>\n  <base href="../../">')
   .replace(/<title>[^<]+<\/title>/,'<title>'+esc(title)+'</title>')
   .replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(description)+'">')
   .replace('</head>','  <link rel="canonical" href="'+url+'">\n  <meta property="og:type" content="website">\n  <meta property="og:title" content="'+esc(title)+'">\n  <meta property="og:description" content="'+esc(description)+'">\n  <meta property="og:url" content="'+url+'">\n'+(image?'  <meta property="og:image" content="'+base+esc(image)+'">\n':'')+'</head>')
   .replace(/<body([^>]*)>/,'<body$1 data-place-id="'+p.id+'">');
  const introSlot=/<!-- static-intro -->\s*<noscript>[\s\S]*?<\/noscript>/;
  if(!introSlot.test(text)) throw new Error('Missing static intro slot on '+template);
  text=text.replace(introSlot,()=>summary);
  text=text.replace('    <hr class="dv-detail-footer-divider"',()=> (photoCredit?'    '+photoCredit+'\n':'')+'    <hr class="dv-detail-footer-divider"');
  write(route,text);urls.push(route);
 }
}
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(p=>'<url><loc>'+base+p+'</loc></url>').join('\n')+'\n</urlset>\n');
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n');
