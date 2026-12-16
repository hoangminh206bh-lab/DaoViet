/* Run node scripts/build-destinations.cjs after changing place data/templates. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..'),base='https://hoangminh206bh-lab.github.io/DaoViet/';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const write=(p,s)=>{const file=path.join(root,p);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,s);};
const ctx=vm.createContext({});ctx.window=ctx;
for(const p of ['data/dalat.js','data/vung-tau.js'])vm.runInContext(read(p),ctx);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const urls=['','dalat.html','dalat-3d.html','vung-tau.html','vung-tau-3d.html','lienhe.html'];
for(const [region,name,template,places] of [
 ['dalat','Đà Lạt','diadanh.html',ctx.DA_LAT_DETAILS],
 ['vung-tau','Vũng Tàu','vung-tau-diem-den.html',ctx.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA.places]
]){
 for(const p of places){
  const route='dia-danh/'+region+'/'+p.id+'.html', url=base+route;
  const title=p.name+' — '+name+' | Dạo Việt', description=p.lead||p.content.introduction;
  const image=p.image||(p.media||[]).find(m=>m.rightsStatus==='approved')?.file;
  const favorite='<button type="button" class="dv-favorite-button dv-detail-favorite" data-dv-favorite="" data-favorite-region="'+region+'" data-favorite-place-id="'+esc(p.id)+'" data-favorite-name="'+esc(p.name)+'" aria-pressed="false" aria-label="Lưu yêu thích: '+esc(p.name)+' · '+esc(name)+'">♡ Yêu thích</button>';
  const summary='<section class="page-wrap" id="static-intro"><h1>'+esc(p.name)+'</h1>'+favorite+'<p>'+esc(description)+'</p>'+(image?'<img src="'+esc(image)+'" alt="'+esc(p.name)+'" style="width:100%;max-width:720px;height:auto">':'')+'</section>';
  let text=read(template).replace('<head>','<head>\n  <base href="../../">')
   .replace(/<title>[^<]+<\/title>/,'<title>'+esc(title)+'</title>')
   .replace(/<meta name="description" content="[^"]*">/,'<meta name="description" content="'+esc(description)+'">')
   .replace('</head>','  <link rel="canonical" href="'+url+'">\n  <meta property="og:type" content="website">\n  <meta property="og:title" content="'+esc(title)+'">\n  <meta property="og:description" content="'+esc(description)+'">\n  <meta property="og:url" content="'+url+'">\n'+(image?'  <meta property="og:image" content="'+base+esc(image)+'">\n':'')+'</head>')
   .replace(/<body([^>]*)>/,'<body$1 data-place-id="'+p.id+'">');
  if(region==='dalat')text=text.replace('<div class="loading" role="status">Đang mở địa danh…</div>',summary);
  else text=text.replace('<div id="detail-error"',summary+'\n    <div id="detail-error"');
  write(route,text);urls.push(route);
 }
}
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(p=>'<url><loc>'+base+p+'</loc></url>').join('\n')+'\n</urlset>\n');
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'sitemap.xml\n');
