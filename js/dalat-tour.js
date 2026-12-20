(function(){
  'use strict';
  var root=document.querySelector('main'), tips=document.getElementById('tips');
  /* Địa danh chưa có cảnh 3D (tour:false) vẫn nằm trong danh mục và trang chi tiết,
     nhưng không chen vào hành trình 3D để không tạo điểm dừng thiếu khung cảnh. */
  var all=(window.DA_LAT_DETAILS || []).filter(function(p){ return p && p.tour !== false; }), groups=window.GROUPS || [];
  var group=new URLSearchParams(location.search).get('group') || '';
  var selected=groups.find(g=>g.id===group);
  var ordered=selected ? selected.landmarks.map(id=>all.find(p=>p.id===id)).filter(Boolean):all;
  var esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  window.DA_LAT_TOUR_STOPS=ordered.map(p=>p.stop);
  document.querySelector('.hero-desc').textContent=(selected ? selected.name+' · ': 'Đà Lạt · ')+ordered.length+' điểm dừng. Cuộn để khám phá ảnh, câu chuyện và thông tin tham quan.';
  document.getElementById('tour-stop-total').textContent=ordered.length;
  var picker=document.getElementById('tour-stop');
  ordered.forEach(function(p,i){
    var sec=document.createElement('section');sec.className='landmark';sec.id=p.stop;sec.dataset.stop=p.stop;
    var url='diadanh.html?id='+encodeURIComponent(p.id)+'&from=3d'+(selected?'&group='+encodeURIComponent(group):'');
    var experience=p.experienceNote&&p.experienceNote.trim()?'<p>'+esc(p.experienceNote)+'</p>':'';
    sec.innerHTML='<article class="card '+(i%2?'right':'left')+'"><div class="card-top"><span class="counter">Địa danh '+(i+1)+' / '+ordered.length+'</span><span class="tag">'+esc(p.category)+'</span></div><h2>'+esc(p.name)+'</h2><p>'+esc(p.lead)+'</p>'+experience+'<figure class="card-img"><a class="detail-image-link" href="'+esc(url)+'"><img src="'+esc(p.image)+'" alt="'+esc(p.imageAlt) + '" width="'+(p.imageWidth||1000)+'" height="'+(p.imageHeight||700)+'" loading="lazy" decoding="async"></a><figcaption>'+esc(p.imageCaption||p.name)+' · <a class="detail-cta" href="'+esc(url)+'">Đọc chi tiết →</a></figcaption></figure></article>';
    root.insertBefore(sec,tips);
    var opt=document.createElement('option');opt.value=p.stop;opt.textContent=(i+1)+'. '+p.name;picker.appendChild(opt);
  });
  // Mẹo du lịch là mục cuối của tour: đưa vào bộ chọn để tới được bằng bàn phím.
  var tipsOpt=document.createElement('option');tipsOpt.value='tips';tipsOpt.textContent=(ordered.length+1)+'. Mẹo du lịch';picker.appendChild(tipsOpt);
  picker.addEventListener('change',function(){
    history.replaceState(null,'','#'+picker.value);
    document.getElementById(picker.value).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  });
  var credits=document.getElementById('tour-image-credits');
  // Both the main and secondary photographs appear as 3D panels. Credit each
  // displayed asset, not just the photograph in the destination card.
  credits.innerHTML=ordered.flatMap(p=>[
    {image:p.image,credit:p.imageCredit},
    {image:p.secondaryImage,credit:p.secondaryImageCredit}
  ].filter(item=>item.image && item.credit && item.credit.author && item.credit.sourceUrl)
    .map(item=>{var c=item.credit; return '<p>'+esc(p.name)+' — <a href="'+esc(c.sourceUrl)+'">'+esc(c.author)+'</a> · '+(c.licenseUrl?'<a href="'+esc(c.licenseUrl)+'">'+esc(c.license)+'</a>':esc(c.license||''))+'</p>'; })).join('');
  if(!ordered.length){document.querySelector('.hero-desc').textContent='Chưa tải được dữ liệu. Hãy quay lại danh sách hoặc tải lại trang.';}
}());
