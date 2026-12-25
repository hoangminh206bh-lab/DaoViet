/* Buildless, local-only translated visitor guide for the existing Dạo Việt catalogs.
 * Deliberately does not translate planner controls or private user input.
 */
(() => {
  'use strict';
  const data=window.DV_INTERNATIONAL, search=new URLSearchParams(location.search);
  if(!data)return;
  const allowed=data.languages.map(x=>x[0]);
  const requested=search.get('lang');
  // Chỉ ghi lựa chọn khi người đọc thực sự chọn ngôn ngữ (có ?lang= hoặc đổi ô chọn).
  // Mở trang hướng dẫn không được ghi đè ngôn ngữ đang dùng của website.
  let language=requested;
  if(!allowed.includes(language)||language==='vi'){
    let remembered;try{remembered=localStorage.getItem('dao-viet.language');}catch{}
    language=allowed.includes(remembered)&&remembered!=='vi'?remembered:'en';
  }
  if(allowed.includes(requested)&&requested!=='vi'){
    try{localStorage.setItem('dao-viet.language',requested);}catch{}
  }
  const t=data.ui[language], main=document.getElementById('intl-main'), nav=document.getElementById('intl-nav');
  document.documentElement.lang=language;
  const region=['dalat','vung-tau','ha-giang','phan-thiet'].includes(search.get('region'))?search.get('region'):'';
  const placeId=search.get('place')||'';
  const view=['planner','coastal','favorites','contact'].includes(search.get('view'))?search.get('view'):'';
  const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rootUrl=(file)=>new URL(file,document.baseURI).href;
  const route=(values={}, lang=language)=>{
    const p=new URLSearchParams({lang});
    for(const [k,v] of Object.entries(values))if(v)p.set(k,v);
    return 'international.html?'+p.toString();
  };
  const ctx={region,place:placeId,view};
  const rawDalat=Array.isArray(window.DA_LAT_DETAILS)?window.DA_LAT_DETAILS:[];
  const rawVT=window.DAO_VIET_VUNG_TAU?.VUNG_TAU_DATA?.places||[];
  const rawHG=window.DAO_VIET_HA_GIANG?.HA_GIANG_DATA?.places||[];
  const rawPT=window.DAO_VIET_PHAN_THIET?.PHAN_THIET_DATA?.places||[];
  const catalog=[
    ...rawDalat.map(p=>({p,region:'dalat'})),
    ...rawVT.map(p=>({p,region:'vung-tau'})),
    ...rawHG.map(p=>({p,region:'ha-giang'})),
    ...rawPT.map(p=>({p,region:'phan-thiet'}))
  ].map(({p,region})=>{
    const translated=data.places[p.id]?.[language];
    const media=region==='dalat'?(p.image && p.imageCredit ? {...p.imageCredit,file:p.image,width:p.imageWidth,height:p.imageHeight}:null):p.media?.find(m=>m.role==='primary'&&m.rightsStatus==='approved');
    return {id:p.id,region,vi:p.name,name:translated?.[0]||p.name,desc:translated?.[1]||'',tip:translated?.[2]||'',media,key:region+':'+p.id};
  });
  const selected=catalog.find(p=>p.id===placeId&&p.region===region);
  const regionNames={dalat:t.dalat,'vung-tau':t.vt,'ha-giang':t.hg||'Ha Giang','phan-thiet':t.pt||'Phan Thiet'};
  const regionalImages={dalat:'images/final/dalat-mist-desktop.webp','vung-tau':'images/final/vung-tau-sunset-desktop.webp','ha-giang':'images/ha-giang/hero.webp','phan-thiet':'images/phan-thiet/hero.webp'};
  const regionLead={dalat:t.dalatDesc,'vung-tau':t.vtDesc,'ha-giang':t.hgDesc||'','phan-thiet':t.ptDesc||''};
  const core=window.DAO_VIET_PERSONALIZATION_CORE;
  const store=core?.getSharedStorage(),opts={regionIds:['dalat','vung-tau','ha-giang','phan-thiet'],placeKeys:catalog.map(p=>p.key)};
  const read=()=>core?.sanitizeState(store.read(core.STORAGE_KEY),opts)||{favorites:[]};
  const detailHref=p=>'dia-danh/'+p.region+'/'+p.id+'.html';
  const plannerHref=p=>'lap-ke-hoach.html?add='+encodeURIComponent(p.key)+'&lang='+encodeURIComponent(language);
  const viRegionNames={dalat:'Đà Lạt','vung-tau':'Vũng Tàu','ha-giang':'Hà Giang','phan-thiet':'Phan Thiết'};
  const mapsHref=p=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.vi+', '+(viRegionNames[p.region]||p.region)+', Việt Nam');
  function viHref(){
    if(selected)return detailHref(selected)+'?lang=vi';
    if(view==='planner')return 'lap-ke-hoach.html?lang=vi';
    if(view==='coastal')return 'vung-tau.html?lang=vi#ban-do';
    if(view==='contact')return 'lienhe.html?lang=vi';
    if(view==='favorites')return 'index.html?lang=vi#favorites-panel';
    return (region?region+'.html':'index.html')+'?lang=vi';
  }
  // ?lang=vi là trang tiếng Việt, không phải bản dịch: đưa về đúng trang tương ứng.
  if(search.get('lang')==='vi'){try{localStorage.setItem('dao-viet.language','vi');}catch{}location.replace(viHref());return;}
  const languageSelect=document.getElementById('intl-language');
  languageSelect.value=language;languageSelect.setAttribute('aria-label',t.language);
  languageSelect.addEventListener('change',()=>{
    if(!allowed.includes(languageSelect.value))return;
    try{localStorage.setItem('dao-viet.language',languageSelect.value);}catch{}
    location.href=languageSelect.value==='vi'?viHref():route(ctx,languageSelect.value);
  });
  document.getElementById('intl-brand').href=route();
  nav.setAttribute('aria-label',t.regions);
  const navLink=(label,href,active)=>'<a href="'+e(href)+'"'+(active?' aria-current="page"':'')+'>'+e(label)+'</a>';
  nav.innerHTML=[
    navLink(t.home,route(),!region&&!view),
    navLink(t.dalat,route({region:'dalat'}),region==='dalat'&&!placeId),
    navLink(t.vt,route({region:'vung-tau'}),region==='vung-tau'&&!placeId),
    navLink(regionNames['ha-giang'],route({region:'ha-giang'}),region==='ha-giang'&&!placeId),
    navLink(regionNames['phan-thiet'],route({region:'phan-thiet'}),region==='phan-thiet'&&!placeId),
    navLink(t.favorites,route({view:'favorites'}),view==='favorites'),
    navLink(t.planner,route({view:'planner'}),view==='planner')
  ].join('');
  // Trang này chỉ dịch kỹ 4 vùng; toàn bộ địa danh nằm ở trang Khám phá, cùng 5 ngôn ngữ.
  const allPlaces={en:'Browse all regions','zh-Hans':'浏览全部地区',ko:'전체 지역 둘러보기',ja:'すべての地域を見る'}[language];
  const btn=(label,href,primary=false)=>'<a class="intl-btn'+(primary?' primary':'')+'" href="'+e(href)+'">'+e(label)+'</a>';
  const notice=()=>'<p class="intl-notice">'+e(t.plannerNotice)+'</p>';
  const photo=(p,lazy=true)=>p.media?.file?'<img src="'+e(p.media.file)+'" width="'+e(p.media.width||1400)+'" height="'+e(p.media.height||900)+'" loading="'+(lazy?'lazy':'eager')+'" decoding="async" alt="'+e(p.name)+'">':'';
  const favorite=p=>'<button type="button" class="intl-btn intl-favorite" data-favorite="'+e(p.key)+'" aria-pressed="false">♡ '+e(t.favorite)+'</button>';
  const pageHead=(title,lead='',back=route())=>'<div class="intl-wrap intl-page-head"><a href="'+e(back)+'">'+e(t.back)+'</a><h1>'+e(title)+'</h1>'+(lead?'<p>'+e(lead)+'</p>':'')+'</div>';
  const credits=(p)=>{
    const m=p.media;if(!m?.author||!m.sourceUrl||!m.license||!m.licenseUrl)return '';
    // Preserve source and license URLs; no generated external destination.
    return '<li>'+e(p.name)+' · '+e(m.author)+' · '+e(m.workTitle||m.title||'')+' · <a href="'+e(m.sourceUrl)+'">'+e(t.sources)+'</a> · <a href="'+e(m.licenseUrl)+'">'+e(m.license)+'</a>'+(m.modification?' · <span lang="vi">'+e(m.modification)+'</span>':'')+'</li>';
  };
  const card=p=>'<article class="intl-card"><a href="'+e(route({region:p.region,place:p.id}))+'" aria-label="'+e(p.name)+'">'+photo(p)+'</a><div class="intl-card-body"><h3><a href="'+e(route({region:p.region,place:p.id}))+'">'+e(p.name)+'</a></h3><p lang="vi" class="intl-viname">'+e(p.vi)+'</p><p>'+e(p.desc)+'</p><div class="intl-actions">'+favorite(p)+btn(t.place,route({region:p.region,place:p.id}))+'</div></div></article>';
  const regionCard=r=>'<article class="intl-region-card"><img src="'+e(regionalImages[r])+'" loading="lazy" decoding="async" alt=""><div><h2>'+e(regionNames[r])+'</h2><p>'+e(regionLead[r])+'</p><div class="intl-actions">'+btn(t.explore+' · '+catalog.filter(p=>p.region===r).length,route({region:r}),true)+(r==='vung-tau'?btn(t.coast,route({view:'coastal'})):btn(t.switchOriginal,r+'.html?lang=vi'))+'</div></div></article>';
  const coverCredits='<details class="intl-details"><summary>'+e(t.heroCredits)+'</summary><p><a href="https://www.pexels.com/photo/misty-pine-forest-in-da-l-t-vietnam-31013295/">Nguyên Đoàn / Pexels</a> · <a href="https://www.pexels.com/photo/sunset-over-the-ocean-in-vung-tau-vietnam-35372427/">Duy Quang / Pexels</a> · <a href="https://www.pexels.com/license/">Pexels License</a> · <a href="https://commons.wikimedia.org/wiki/File:Mapileng_mountains.jpg">NKSTTSSHNVN / CC BY-SA 4.0</a> · <a href="https://commons.wikimedia.org/wiki/File:Mui_Ne_-_White_sanddunes.JPG">Chris Blackhead / CC BY-SA 3.0</a></p></details>';
  function footer(places=[]){
    document.getElementById('intl-footer').innerHTML='<p class="intl-brand">DẠO VIỆT</p><p>'+e(t.motto)+'</p><div class="intl-actions">'+btn(t.switchOriginal,viHref())+btn(t.contact,'lienhe.html')+'</div><p>'+e(t.photoNote)+'</p>'+coverCredits+(places.length?'<details class="intl-details"><summary>'+e(t.sources)+'</summary><ul>'+places.map(credits).join('')+'</ul></details>':'');
  }
  function home(){
    main.innerHTML='<section class="intl-hero"><img src="images/final/dalat-mist-desktop.webp" alt="" fetchpriority="high"><div class="intl-wrap"><p class="intl-kicker">'+e(t.tagline)+'</p><h1>'+e(t.title)+'</h1><p>'+e(t.intro.replace('{count}', String(catalog.length)))+'</p><div class="intl-actions">'+btn(t.explore,'#international-regions',true)+btn(allPlaces,'kham-pha.html?lang='+encodeURIComponent(language))+btn(t.planner,'lap-ke-hoach.html?lang='+encodeURIComponent(language))+'</div></div></section><section id="international-regions" class="intl-wrap intl-section"><h2>'+e(t.regions)+'</h2><div class="intl-grid">'+regionCard('dalat')+regionCard('vung-tau')+regionCard('ha-giang')+regionCard('phan-thiet')+'</div>'+notice()+'</section>';
    footer();
  }
  function list(){
    const favoriteView=view==='favorites';
    const title=favoriteView?t.favorites:regionNames[region]||t.all;
    const possible=favoriteView?catalog.filter(p=>read().favorites.includes(p.key)):catalog.filter(p=>!region||p.region===region);
    main.innerHTML=(favoriteView?pageHead(title,t.storageNote):'<section class="intl-hero"><img src="'+e(regionalImages[region]||regionalImages.dalat)+'" alt="" fetchpriority="high"><div class="intl-wrap"><p class="intl-kicker">'+e(t.regions)+'</p><h1>'+e(title)+'</h1><p>'+e(regionLead[region]||'')+'</p><div class="intl-actions">'+btn(t.planner,'lap-ke-hoach.html?lang='+encodeURIComponent(language))+(region==='vung-tau'?btn(t.coast,route({view:'coastal'}),true):btn(t.switchOriginal,region+'.html?lang=vi',true))+'</div></div></section>')+
      '<section class="intl-wrap intl-section"><h2>'+e(favoriteView?t.favorites:t.places)+'</h2><div class="intl-filter"><label for="intl-search">'+e(t.search)+'</label><input type="search" id="intl-search" placeholder="'+e(t.searchPlaceholder)+'"></div><p class="intl-count" id="intl-count" role="status"></p><div class="intl-grid" id="intl-grid"></div></section>';
    const input=document.getElementById('intl-search'),grid=document.getElementById('intl-grid'),cnt=document.getElementById('intl-count');
    const norm=x=>String(x).normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase(language).replaceAll('đ','d');
    function render(){
      const query=norm(input.value.trim());
      const entries=(favoriteView?possible.filter(p=>read().favorites.includes(p.key)):possible).filter(p=>norm(p.name+' '+p.vi+' '+p.desc+' '+(data.places[p.id]?.en?.[0]||'')).includes(query));
      cnt.textContent=t.countResults+': '+entries.length;
      grid.innerHTML=entries.length?entries.map(card).join(''):'<p>'+e(favoriteView&&!possible.length?t.emptyFavorites:t.noResults)+'</p>';
      syncFavorites();
    }
    input.addEventListener('input',render);render();footer(possible);
    if(favoriteView)document.addEventListener('intl-favorites-change',render);
  }
  function detail(){
    if(!selected){main.innerHTML=pageHead(t.unknown)+ '<div class="intl-wrap intl-section">'+btn(t.regions,route(),true)+'</div>';footer();return;}
    const p=selected;document.title=p.name+' | Dạo Việt';
    const caveat=p.id==='tuong-chua-kito-vua'||p.id==='thap-quang-truong-tam-thang';
    const credit=credits(p);
    const noticeText=caveat?'<p class="intl-muted">'+e(t.rightsNote)+'</p>':'';
    main.innerHTML='<div class="intl-wrap intl-page-head"><a href="'+e(route({region:p.region}))+'">'+e(t.back)+' · '+e(regionNames[p.region])+'</a></div><section class="intl-wrap intl-detail"><div><p class="intl-kicker">'+e(regionNames[p.region])+'</p><h1>'+e(p.name)+'</h1><p class="intl-local-name">'+e(t.localName)+': <span lang="vi">'+e(p.vi)+'</span></p><p>'+e(p.desc)+'</p><h2>'+e(t.tip)+'</h2><p>'+e(p.tip)+'</p><p class="intl-muted">'+e(t.check)+'</p><div class="intl-actions">'+btn(t.add,plannerHref(p),true)+favorite(p)+btn(t.map,mapsHref(p))+'</div><p class="intl-muted">'+e(t.mapNote)+'</p>'+notice()+'<div class="intl-actions">'+btn(t.details,detailHref(p)+'?lang=vi')+'</div></div><figure>'+photo(p,false)+'<figcaption>'+e(t.photoNote)+'</figcaption>'+(credit?'<details class="intl-details"><summary>'+e(t.sources)+'</summary><ul>'+credit+'</ul>'+noticeText+'</details>':'')+'</figure></section>';
    footer([p]);
  }
  function coast(){
    const themes=[['ridge','ridgeDesc',['hai-dang-vung-tau','tuong-chua-kito-vua','mui-nghinh-phong'],'ridge'],['shore','shoreDesc',['bai-sau','thap-quang-truong-tam-thang','bai-truoc'],'shore'],['heritage','heritageDesc',['dinh-than-thang-tam','bach-dinh'],'heritage']];
    main.innerHTML='<section class="intl-hero"><img src="images/final/vung-tau-sunset-desktop.webp" alt="" fetchpriority="high"><div class="intl-wrap"><p class="intl-kicker">'+e(t.vt)+'</p><h1>'+e(t.coast)+'</h1><p>'+e(t.coastDesc)+'</p></div></section><section class="intl-wrap intl-section"><p>'+e(t.noRoute)+'</p><div class="intl-grid">'+themes.map(([title,desc,ids,key])=>'<article class="intl-card intl-theme"><h2>'+e(t[title])+'</h2><p>'+e(t[desc])+'</p><ul>'+ids.map(id=>{const p=catalog.find(c=>c.id===id);return p?'<li><a href="'+e(route({region:p.region,place:id}))+'">'+e(p.name)+'</a></li>':'';}).join('')+'</ul>'+btn(t.coastOpen,'vung-tau.html?map='+key+'#ban-do')+'</article>').join('')+'</div><div class="intl-actions">'+btn(t.fullCoast,route({region:'vung-tau'}),true)+'</div></section>';
    footer();
  }
  function utility(){
    const cfg=view==='planner'?[t.planner,t.plannerDesc,t.plannerSteps,t.openPlanner,'lap-ke-hoach.html']:[t.contact,'','',t.contact,'lienhe.html'];
    main.innerHTML=pageHead(cfg[0],cfg[1])+'<section class="intl-wrap intl-section">'+(cfg[2]?'<p>'+e(cfg[2])+'</p>':'')+notice()+'<div class="intl-actions">'+btn(cfg[3],cfg[4],true)+btn(t.regions,route())+'</div></section>';
    footer();
  }
  function syncFavorites(){
    const state=read();
    document.querySelectorAll('[data-favorite]').forEach(button=>{
      const saved=state.favorites.includes(button.dataset.favorite),name=catalog.find(p=>p.key===button.dataset.favorite)?.name||'';
      button.textContent=(saved?'♥ ':'♡ ')+(saved?t.saved:t.favorite);
      button.setAttribute('aria-pressed',String(saved));button.setAttribute('aria-label',(saved?t.remove:t.favorite)+': '+name);button.disabled=!core;
    });
  }
  document.addEventListener('click',evt=>{
    const b=evt.target.closest?.('[data-favorite]');if(!b||!core)return;
    const p=catalog.find(p=>p.key===b.dataset.favorite);if(!p)return;
    const state=read(),idx=state.favorites.indexOf(p.key);
    if(idx<0)state.favorites.push(p.key);else state.favorites.splice(idx,1);
    store.write(core.STORAGE_KEY,core.serializeState(state,opts));
    if(!store.isPersistent()){let status=document.getElementById('intl-storage-status');if(!status){status=document.createElement('p');status.id='intl-storage-status';status.className='intl-notice';status.setAttribute('role','status');main.prepend(status);}status.textContent=t.storageBlocked;}
    syncFavorites();document.dispatchEvent(new Event('intl-favorites-change'));
  });
  window.addEventListener('storage',syncFavorites);window.addEventListener('pageshow',syncFavorites);
  // Đối chiếu dữ liệu thật và bản dịch theo ID, không khóa số địa danh theo từng đợt.
  const catalogIds=new Set(catalog.map(p=>p.id));
  const translatedIds=Object.keys(data.places||{});
  const completeCatalog=rawDalat.length>0 && rawVT.length>0 &&
    catalogIds.size===catalog.length && catalogIds.size===translatedIds.length &&
    translatedIds.every(id=>catalogIds.has(id)) &&
    catalog.every(p=>{const v=data.places[p.id]?.[language];return Array.isArray(v)&&v.length===3&&v.every(s=>typeof s==='string'&&s.trim());});
  if(!completeCatalog){main.innerHTML=pageHead(t.noData)+ '<div class="intl-wrap intl-section">'+btn(t.switchOriginal,'index.html?lang=vi')+'</div>';footer();return;}
  if(placeId)detail();else if(view==='coastal')coast();else if(view==='favorites'||region)list();else if(view)utility();else home();
  syncFavorites();
})();
