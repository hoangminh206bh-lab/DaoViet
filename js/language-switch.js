/* Locale selection on Vietnamese routes. Takes you to the matching translated guide,
 * without translating user notes, form input or prices using any remote service. */
(() => {
  'use strict';
  const path=location.pathname.split('/').filter(Boolean).pop() || 'index.html';
  const selectId='dv-language-select';
  const target=document.querySelector('.bar-actions, .topbar-actions, .topnav, .mast, .site-header, .vt-site-header, .vt-crumb-bar');
  if (!target || document.getElementById(selectId)) return;
  const q=new URLSearchParams(location.search), params=new URLSearchParams();
  const known={
    dalat:['xuanhuong','lamvien','langbiang','caudat','ga','dinh','datanla','thunglungtinhyeu','truclam','tuyenlam','vuonhoa','nhathotho','linhphuoc','domainemarie','chodem'],
    'vung-tau':['bai-sau','thap-quang-truong-tam-thang','bach-dinh','bai-truoc','hai-dang-vung-tau','mui-nghinh-phong','tuong-chua-kito-vua','dinh-than-thang-tam']
  };
  // Generated pages have stable data-place-id and a project-root base URL.
  let region=location.pathname.includes('/dia-danh/dalat/')?'dalat':location.pathname.includes('/dia-danh/vung-tau/')?'vung-tau':null;
  if(path==='diadanh.html')region='dalat';
  if(path==='vung-tau-diem-den.html')region='vung-tau';
  const place=document.body.dataset.placeId||q.get('id');
  if(region && known[region].includes(place)){params.set('region',region);params.set('place',place);}
  else if(path==='dalat.html'||path==='vung-tau.html'){params.set('region',path.replace('.html',''));}
  else if(path==='dalat-3d.html'){params.set('view','three');}
  else if(path==='hanh-trinh-ven-bien.html'||path==='vung-tau-3d.html'){params.set('view','coastal');}
  else if(path==='lap-ke-hoach.html'){params.set('view','planner');}
  else if(path==='lienhe.html'||path==='lienhe-thanhcong.html'){params.set('view','contact');}
  const label=document.createElement('label');label.className='dv-language';
  const icon=document.createElement('span');icon.setAttribute('aria-hidden','true');icon.textContent='◎';
  const select=document.createElement('select');select.id=selectId;select.setAttribute('aria-label','Ngôn ngữ / Language');
  for(const [value,name] of [['vi','Tiếng Việt'],['en','English'],['zh-Hans','简体中文'],['ko','한국어'],['ja','日本語']]){
    const opt=document.createElement('option');opt.value=value;opt.textContent=name;select.append(opt);
  }
  select.value='vi';
  select.addEventListener('change',()=>{
    if(select.value==='vi')return;
    params.set('lang',select.value);
    const url=new URL('international.html',document.baseURI);url.search=params.toString();
    location.href=url.href;
  });
  label.append(icon,select);target.append(label);
})();
