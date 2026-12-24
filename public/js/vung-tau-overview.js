(function () {
  'use strict';
  const regionId = document.body.dataset.region || 'vung-tau';
  const REGION_META = {
    dalat: { name: 'Đà Lạt', groupParam: 'group', detailBase: 'dia-danh/dalat/' },
    'vung-tau': { name: 'Vũng Tàu', groupParam: 'nhom', detailBase: 'dia-danh/vung-tau/' },
    'ha-giang': { name: 'Hà Giang', groupParam: 'nhom', detailBase: 'dia-danh/ha-giang/' },
    'phan-thiet': { name: 'Phan Thiết', groupParam: 'nhom', detailBase: 'dia-danh/phan-thiet/' }
  };
  const meta = REGION_META[regionId] || REGION_META['vung-tau'];
  const dalat = regionId === 'dalat';
  const moduleData = regionId === 'ha-giang'
    ? (window.DAO_VIET_HA_GIANG && window.DAO_VIET_HA_GIANG.HA_GIANG_DATA)
    : regionId === 'phan-thiet'
      ? (window.DAO_VIET_PHAN_THIET && window.DAO_VIET_PHAN_THIET.PHAN_THIET_DATA)
      : (window.DAO_VIET_VUNG_TAU && window.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA);
  const data = dalat ? {groups:window.GROUPS || [],places:(window.DA_LAT_DETAILS || []).map(p=>({...p,groupIds:(window.GROUPS || []).filter(g=>g.landmarks.includes(p.id)).map(g=>g.id), media:p.image?[{file:p.image,width:p.imageWidth,height:p.imageHeight,alt:p.imageAlt,rightsStatus:'approved',...p.imageCredit}]:[]}))} : moduleData;
  const search = document.getElementById('place-search');
  const groupTour = document.getElementById('group-tour');
  const groupParam = meta.groupParam;
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  const list = document.getElementById('place-list');
  const filters = document.getElementById('group-filters');
  const status = document.getElementById('filter-status');
  // The generated directory stays in place until the filters can run.
  if (!list || !filters || !status || !Array.isArray(data?.places) ||
      !data.places.length || !Array.isArray(data.groups) || !data.groups.length) return;
  const shortDescriptions = {
    'bai-sau': 'Dải bờ biển dọc đường Thùy Vân, có đoạn cứu hộ và đoạn chỉ để ngắm.',
    'thap-quang-truong-tam-thang': 'Tháp gồm nhiều trụ cao dần, hướng ra biển, cạnh quảng trường Tam Thắng.',
    'bach-dinh': 'Dinh thự kiểu Pháp trên sườn Núi Lớn, nhìn về Bãi Trước.',
    'bai-truoc': 'Vịnh nhỏ giữa Núi Lớn và Núi Nhỏ, thuyền neo và đường Quang Trung dọc bờ.',
    'hai-dang-vung-tau': 'Ngọn tháp trắng trên Núi Nhỏ, nhìn xuống phố biển.',
    'mui-nghinh-phong': 'Mũi đá nhô ra biển gần Tượng Chúa, để ngắm đường bờ và sóng.',
    'tuong-chua-kito-vua': 'Tượng cao 32 m trên Núi Nhỏ, lên bằng các bậc đá từ chân núi.',
    'dinh-than-thang-tam': 'Đình, Lăng Ông và Miếu Bà của làng biển, cùng một cụm thờ tự.'
  };
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const validGroups = new Set(data.groups.map((group) => group.id));
  function readGroup() {
    const params = new URLSearchParams(window.location.search);
    return params.get(groupParam) || params.get(dalat ? 'nhom' : 'group');
  }
  const requestedGroup = readGroup();
  let activeGroup = validGroups.has(requestedGroup) ? requestedGroup : 'all';
  const allButton = document.querySelector('.vt-filter[data-group="all"]');
  document.getElementById('total-count').textContent = String(data.places.length);
  document.querySelectorAll('a.vt-cta-alt[href="#dia-danh"]').forEach((a) => { a.innerHTML = 'Xem ' + data.places.length + ' địa danh <span aria-hidden="true">↓</span>'; });
  var placesTitle = document.getElementById('places-title'); if (placesTitle) placesTitle.textContent = data.places.length + ' địa danh ' + meta.name;
  allButton.querySelector('span').textContent = String(data.places.length);
  data.groups.forEach((group) => {
    const count = data.places.filter((place) => place.groupIds.includes(group.id)).length;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'vt-filter';
    button.dataset.group = group.id;
    button.setAttribute('aria-pressed', 'false');
    button.innerHTML = `${escapeHtml(group.name)} <span>${count}</span>`;
    filters.append(button);
  });
  function render() {
    const places = activeGroup === 'all' ? data.places : data.places.filter((place) => place.groupIds.includes(activeGroup));
    const group = data.groups.find((item) => item.id === activeGroup);
    const seen = new Set();
    const query = normalize(search.value.trim());
    const uniquePlaces = places.filter((place) => normalize(place.name).includes(query) && !seen.has(place.id) && seen.add(place.id));
    list.innerHTML = uniquePlaces.map((place, index) => {
      const tags = place.groupIds.map((id) => data.groups.find((item) => item.id === id)).filter(Boolean);
      const detailUrl = `${meta.detailBase}${encodeURIComponent(place.id)}.html${activeGroup === 'all' ? '' : `?${groupParam}=${encodeURIComponent(activeGroup)}`}`;
      const image = Array.isArray(place.media) ? place.media.find((item) => item.rightsStatus === 'approved') : null;
      const imageMarkup = image ? `<img class="vt-card-image${image.height > image.width ? ' vt-card-image-portrait' : ''}" src="${escapeHtml(image.file)}" alt="${escapeHtml(image.alt)}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async">` : '';
      const favoriteMarkup = window.DAO_VIET_FAVORITES
        ? window.DAO_VIET_FAVORITES.buttonMarkup({ regionId: regionId, placeId: place.id, name: place.name }, 'vt-card-favorite')
        : '';
      return `<article class="vt-card${image ? ' vt-card-has-image' : ''}" id="diem-${escapeHtml(place.id)}"><a class="vt-card-open" href="${detailUrl}" data-place-id="${escapeHtml(place.id)}">${imageMarkup}<span class="vt-card-index">ĐIỂM DỪNG ${String(data.places.indexOf(place) + 1).padStart(2, '0')}</span>${image && image.year ? `<span class="vt-card-date">Ảnh năm ${escapeHtml(image.year)}</span>` : ''}<h3>${escapeHtml(place.name)}</h3><p>${escapeHtml(place.lead || place.content?.introduction || shortDescriptions[place.id] || 'Một điểm dừng để khám phá ' + meta.name + ' theo nhịp riêng.')}</p><span class="vt-card-action">Khám phá địa danh <span aria-hidden="true">→</span></span><div class="vt-tags" aria-label="Nhóm địa danh">${tags.map((tag) => `<span class="vt-tag">${escapeHtml(tag.name)}</span>`).join('')}</div></a>${favoriteMarkup}</article>`;
    }).join('');
    if (!uniquePlaces.length) list.innerHTML = '<p class="vt-empty">Không tìm thấy địa danh phù hợp. Thử tên khác hoặc chọn Tất cả.</p>';
    if (window.DAO_VIET_TRIP_QUEUE && typeof window.DAO_VIET_TRIP_QUEUE.createButton === 'function') {
      uniquePlaces.forEach((place) => {
        const cardEl = document.getElementById('diem-' + place.id);
        if (!cardEl) return;
        const img = Array.isArray(place.media) ? place.media.find((item) => item.rightsStatus === 'approved') : null;
        const tripBtn = window.DAO_VIET_TRIP_QUEUE.createButton({
          regionId: regionId,
          placeId: place.id,
          name: place.name,
          image: (img && img.file) || place.image || ''
        }, 'vt-card-trip-add');
        if (tripBtn) cardEl.appendChild(tripBtn);
      });
    }
    if (window.DAO_VIET_FAVORITES) window.DAO_VIET_FAVORITES.refresh();
    if (window.DAO_VIET_TRIP_QUEUE) window.DAO_VIET_TRIP_QUEUE.refresh(list);
    if (groupTour) {
      groupTour.href = 'dalat-3d.html' + (activeGroup !== 'all' ? '?group='+encodeURIComponent(activeGroup):'');
      const tourPlaces = data.places.filter(place => place.tour !== false && (activeGroup === 'all' || place.groupIds.includes(activeGroup)));
      // The tour contains the approved group, never an arbitrary search subset.
      const firstStop = uniquePlaces.find(place => place.tour !== false && place.stop);
      groupTour.hidden = !firstStop;
      if (query && firstStop) groupTour.href += '#' + firstStop.stop;
      groupTour.textContent = 'Khám phá 3D — ' + tourPlaces.length + ' địa danh';
    }
    status.textContent = query ? uniquePlaces.length + ' địa danh phù hợp.'
      : activeGroup === 'all'
      ? `Đang xem tất cả ${uniquePlaces.length} địa danh.`
      : `Nhóm “${group ? group.name : ''}” · ${uniquePlaces.length} địa danh. Chọn “Tất cả” để xem lại đầy đủ.`;
    document.querySelectorAll('.vt-filter').forEach((button) => {
      const active = button.dataset.group === activeGroup;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderCredits();
  }
  function syncGroupToUrl() {
    const url = new URL(window.location.href);
    url.searchParams.delete(dalat ? 'nhom' : 'group');
    if (activeGroup === 'all') url.searchParams.delete(groupParam);
    else url.searchParams.set(groupParam, activeGroup);
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  }
  document.querySelectorAll('.vt-filter').forEach((button) => button.addEventListener('click', () => {
    activeGroup = button.dataset.group;
    syncGroupToUrl();
    render();
  }));
  search.addEventListener('input', render);
  list.addEventListener('click', (event) => {
    const link = event.target.closest('.vt-card-open');
    if (link) {
      try { window.sessionStorage.setItem(regionId + '-return-focus', link.dataset.placeId); } catch (_) { /* focus restore is an enhancement */ }
    }
  });
  window.addEventListener('pageshow', (event) => {
    const groupFromUrl = readGroup();
    activeGroup = validGroups.has(groupFromUrl) ? groupFromUrl : 'all';
    if (event.persisted || search.value.trim()) render();
    let focusId = window.location.hash.startsWith('#diem-') ? window.location.hash.slice(6) : '';
    try {
      focusId = window.sessionStorage.getItem(regionId + '-return-focus') || focusId;
      window.sessionStorage.removeItem(regionId + '-return-focus');
    } catch (_) { /* focus restoration remains optional */ }
    if (focusId) {
      const target = document.querySelector(`[data-place-id="${CSS.escape(focusId)}"]`);
      if (target) { target.focus({ preventScroll: true }); target.scrollIntoView({ block: 'center' }); }
    }
  });
  function renderCredits() {
    const creditRoot=document.getElementById('region-image-credits');
    if(!creditRoot) return;
  var creditFor=new Map();
  if(dalat){(window.DA_LAT_DETAILS||[]).forEach(function(p){[[p.image,p.imageCredit],[p.secondaryImage,p.secondaryImageCredit]].forEach(function(pair){var f=pair[0],c=pair[1];if(f&&c&&c.author&&c.sourceUrl&&!creditFor.has(f))creditFor.set(f,{name:p.name,c:c});});});}
  else{data.places.forEach(function(p){(p.media||[]).forEach(function(m){if(m.file&&m.author&&m.sourceUrl&&!creditFor.has(m.file))creditFor.set(m.file,{name:p.name,c:m});});});}
  var pageFiles=[...new Set([...document.querySelectorAll('main img')].map(function(i){return i.getAttribute('src');}).filter(Boolean))];
  creditRoot.innerHTML=pageFiles.map(function(f){return creditFor.get(f);}).filter(Boolean).map(function(x){return '<p>'+escapeHtml(x.name)+' — <a href="'+escapeHtml(x.c.sourceUrl)+'">'+escapeHtml(x.c.author)+'</a> · <a href="'+escapeHtml(x.c.licenseUrl)+'">'+escapeHtml(x.c.license)+'</a></p>';}).join('');
  }
  render();
})();

