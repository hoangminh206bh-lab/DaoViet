/* Three editorial perspectives on one peninsula. No route/ETA claims. */
(() => {
  'use strict';
  const panel = document.getElementById('coastal-themes');
  if (!panel) return;
  const groups = {
    all: { ids: ['hai-dang','tuong-chua','nghinh-phong','bai-sau','tam-thang','thang-tam','bai-truoc','bach-dinh'], title:'Đọc cả bán đảo', copy:'So sánh vùng đồi phía nam, bờ biển mở phía đông và vịnh được ôm phía tây. Hãy để ý nơi kiến trúc và địa hình gặp nhau.' },
    ridge: { ids:['hai-dang','tuong-chua','nghinh-phong'], title:'Từ trên cao xuống mép sóng', copy:'Ba điểm ở phía nam bán đảo giúp nhìn rõ sự tiếp nối giữa Núi Nhỏ và mũi đá. Hãy so sánh đường chân trời khi nhìn từ trên cao với đường bờ ở thấp hơn.' },
    shore: { ids:['bai-sau','tam-thang','bai-truoc'], title:'Hai mặt của một thành phố biển', copy:'Bãi Sau mở ra biển phía đông, còn Bãi Trước nằm bên vịnh phía tây. So sánh cách không gian công cộng, đường dạo và mặt nước gặp nhau ở hai bờ.' },
    heritage: { ids:['thang-tam','bach-dinh'], title:'Hai lớp ký ức của phố biển', copy:'Từ không gian thờ tự của cộng đồng làng biển đến dinh thự trên sườn Núi Lớn: quan sát sự khác biệt giữa mái ngói, sân đình và hàng cửa vòm.' }
  };
  const chapters = Array.from(document.querySelectorAll('article.chapter'));
  const chapterLinks = Array.from(document.querySelectorAll('[data-chapter]'));
  const originalNext = new Map(chapters.map(c => [c.id, c.querySelector('.next')?.cloneNode(true) || null]));
  const buttons = Array.from(panel.querySelectorAll('[data-theme]'));
  let selected = 'all';
  function setTheme(key) {
    if (!Object.hasOwn(groups,key)) return;
    selected=key;
    const group=groups[key], ids=new Set(group.ids);
    for (const b of buttons) b.setAttribute('aria-pressed',String(b.dataset.theme === key));
    document.getElementById('theme-title').textContent=group.title;
    document.getElementById('theme-copy').textContent=group.copy;
    document.getElementById('theme-start').setAttribute('href','#'+group.ids[0]);
    for (const c of chapters) {
      const show=ids.has(c.id); c.hidden=!show;
      const old=c.querySelector('.next');
      if(old) old.remove();
      if(!show) continue;
      if (key==='all') { const original=originalNext.get(c.id); if(original) c.querySelector('.actions')?.after(original.cloneNode(true)); continue; }
      const nextId=group.ids[group.ids.indexOf(c.id)+1];
      const next=document.createElement('a');next.className='next';
      next.href=nextId?'#'+nextId:'#ban-do';
      next.textContent=nextId?'Tiếp tục góc nhìn':'Chọn góc khám phá khác';
      c.querySelector('.actions')?.after(next);
    }
    for (const a of chapterLinks) a.toggleAttribute('hidden',a.dataset.chapter!=='ban-do'&&!ids.has(a.dataset.chapter));
    // Existing nav updates its highlighted state on scroll; also refresh it after filtering.
    window.dispatchEvent(new Event('resize'));
  }
  for(const b of buttons)b.addEventListener('click',()=>setTheme(b.dataset.theme));
  // Keep direct/deep links and the original hero start valid in every theme.
  document.addEventListener('click',e=>{
    const a=e.target.closest?.('a[href^="#"]');
    if(!a || selected==='all')return;
    const id=a.getAttribute('href').slice(1);
    if(chapters.some(c=>c.id===id&&c.hidden))setTheme('all');
  });
  window.addEventListener('hashchange',()=>{
    const c=chapters.find(c=>'#'+c.id===location.hash);
    if(c?.hidden)setTheme('all');
  });
  panel.hidden=false;
  const initial = new URLSearchParams(location.search).get('theme');
  if (initial && Object.hasOwn(groups,initial)) setTheme(initial);
})();
