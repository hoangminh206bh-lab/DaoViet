(function () {
  'use strict';
  const dalat = document.body.dataset.region === 'dalat';
  const data = dalat ? {groups:window.GROUPS || [],places:(window.DA_LAT_DETAILS || []).map(p=>({...p,groupIds:(window.GROUPS || []).filter(g=>g.landmarks.includes(p.id)).map(g=>g.id), media:p.image?[{file:p.image,width:p.imageWidth,height:p.imageHeight,alt:p.imageAlt,rightsStatus:'approved',...p.imageCredit}]:[]}))} : window.DAO_VIET_VUNG_TAU && window.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA;
  const search = document.getElementById('place-search');
  const groupTour = document.getElementById('group-tour');
  const groupParam = dalat ? 'group' : 'nhom';
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  const list = document.getElementById('place-list');
  const filters = document.getElementById('group-filters');
  const status = document.getElementById('filter-status');
  if (!data || !list || !filters || !status) {
    console.error('[Dạo Việt] Không tải được dữ liệu hoặc thành phần tổng quan Vũng Tàu.');
    return;
  }
  const shortDescriptions = {
    'bai-sau': 'Dạo bờ biển phía đông, ngắm sóng và không gian ven Bãi Sau.',
    'thap-quang-truong-tam-thang': 'Không gian công cộng và điểm nhấn kiến trúc đương đại bên Bãi Sau.',
    'bach-dinh': 'Dấu ấn kiến trúc và lịch sử trong câu chuyện của thành phố biển.',
    'bai-truoc': 'Một nhịp dạo ven biển đô thị, nơi phố và mặt nước gặp nhau.',
    'hai-dang-vung-tau': 'Công trình dẫn đường hàng hải giữa địa hình cao của thành phố.',
    'mui-nghinh-phong': 'Mũi đất ven biển để ngắm đường bờ và cảm nhận không gian mở.',
    'tuong-chua-kito-vua': 'Công trình tôn giáo trên Núi Nhỏ, gắn với hành trình đi bộ lên cao.',
    'dinh-than-thang-tam': 'Không gian tín ngưỡng của cộng đồng làng biển và di sản địa phương.'
  };
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  if (!Array.isArray(data.places) || !Array.isArray(data.groups)) {
    console.error('[Dạo Việt] Cấu trúc dữ liệu Vũng Tàu không hợp lệ.');
    return;
  }
  if (data.places.length === 0) {
    list.innerHTML = '<p class="vt-empty">Chưa tải được danh sách địa danh. Hãy tải lại trang.</p>';
    status.textContent = 'Chưa tải được danh sách địa danh. Hãy tải lại trang.';
    return;
  }
  const validGroups = new Set(data.groups.map((group) => group.id));
  const requestedGroup = new URLSearchParams(window.location.search).get(groupParam);
  let activeGroup = validGroups.has(requestedGroup) ? requestedGroup : 'all';
  const allButton = document.querySelector('.vt-filter[data-group="all"]');
  document.getElementById('total-count').textContent = String(data.places.length);
  document.querySelectorAll('a.vt-cta-alt[href="#dia-danh"]').forEach((a) => { a.innerHTML = 'Xem ' + data.places.length + ' địa danh <span aria-hidden="true">↓</span>'; });
  var placesTitle = document.getElementById('places-title'); if (placesTitle) placesTitle.textContent = data.places.length + ' địa danh ' + (dalat ? 'Đà Lạt' : 'Vũng Tàu');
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
    const uniquePlaces = places.filter((place) => normalize(place.name).includes(normalize(search.value.trim())) && !seen.has(place.id) && seen.add(place.id));
    list.innerHTML = uniquePlaces.map((place, index) => {
      const tags = place.groupIds.map((id) => data.groups.find((item) => item.id === id)).filter(Boolean);
      const detailUrl = `${dalat?'dia-danh/dalat/':'dia-danh/vung-tau/'}${encodeURIComponent(place.id)}.html${activeGroup === 'all' ? '' : `?${groupParam}=${encodeURIComponent(activeGroup)}`}`;
      const image = Array.isArray(place.media) ? place.media.find((item) => item.rightsStatus === 'approved') : null;
      const imageMarkup = image ? `<img class="vt-card-image${image.height > image.width ? ' vt-card-image-portrait' : ''}" src="${escapeHtml(image.file)}" alt="${escapeHtml(image.alt)}" width="${image.width}" height="${image.height}" loading="lazy" decoding="async">` : '';
      return `<article class="vt-card${image ? ' vt-card-has-image' : ''}" id="diem-${escapeHtml(place.id)}"><a class="vt-card-open" href="${detailUrl}" data-place-id="${escapeHtml(place.id)}">${imageMarkup}<span class="vt-card-index">ĐIỂM DỪNG ${String(data.places.indexOf(place) + 1).padStart(2, '0')}</span>${image && image.year ? `<span class="vt-card-date">Ảnh năm ${escapeHtml(image.year)}</span>` : ''}<h3>${escapeHtml(place.name)}</h3><p>${escapeHtml(place.lead || shortDescriptions[place.id] || 'Một điểm dừng để khám phá Vũng Tàu theo nhịp riêng.')}</p><span class="vt-card-action">Khám phá địa danh <span aria-hidden="true">→</span></span><div class="vt-tags" aria-label="Nhóm địa danh">${tags.map((tag) => `<span class="vt-tag">${escapeHtml(tag.name)}</span>`).join('')}</div></a></article>`;
    }).join('');
    if (!uniquePlaces.length) list.innerHTML = '<p class="vt-empty">Không tìm thấy địa danh phù hợp. Thử tên khác hoặc chọn Tất cả.</p>';
    groupTour.href = (dalat ? 'dalat-3d.html' : 'vung-tau-3d.html') + (dalat && activeGroup !== 'all' ? '?group='+encodeURIComponent(activeGroup):'');
    groupTour.textContent = 'Khám phá 3D — ' + (dalat && activeGroup !== 'all' ? data.places.filter((place) => place.groupIds.includes(activeGroup)).length : data.places.length) + ' địa danh';
    status.textContent = activeGroup === 'all'
      ? `Đang xem tất cả ${uniquePlaces.length} địa danh.`
      : `Nhóm “${group ? group.name : ''}” · ${uniquePlaces.length} địa danh. Chọn “Tất cả” để xem lại đầy đủ.`;
    document.querySelectorAll('.vt-filter').forEach((button) => {
      const active = button.dataset.group === activeGroup;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  function syncGroupToUrl() {
    const url = new URL(window.location.href);
    if (activeGroup === 'all') url.searchParams.delete(groupParam);
    else url.searchParams.set(groupParam, activeGroup);
    window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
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
      try { window.sessionStorage.setItem((dalat?'dalat':'vung-tau')+'-return-focus', link.dataset.placeId); } catch (_) { /* focus restore is an enhancement */ }
    }
  });
  window.addEventListener('pageshow', () => {
    const groupFromUrl = new URLSearchParams(window.location.search).get(groupParam);
    activeGroup = validGroups.has(groupFromUrl) ? groupFromUrl : 'all';
    render();
    let focusId = window.location.hash.startsWith('#diem-') ? window.location.hash.slice(6) : '';
    try {
      focusId = window.sessionStorage.getItem((dalat?'dalat':'vung-tau')+'-return-focus') || focusId;
      window.sessionStorage.removeItem((dalat?'dalat':'vung-tau')+'-return-focus');
    } catch (_) { /* focus restoration remains optional */ }
    if (focusId) {
      const target = document.querySelector(`[data-place-id="${CSS.escape(focusId)}"]`);
      if (target) { target.focus({ preventScroll: true }); target.scrollIntoView({ block: 'center' }); }
    }
  });
  const creditRoot=document.getElementById('region-image-credits');
  creditRoot.innerHTML=data.places.flatMap(p=>(p.media||[]).filter(m=>m.author&&m.sourceUrl).map(m=>`<p>${escapeHtml(p.name)} — <a href="${escapeHtml(m.sourceUrl)}">${escapeHtml(m.author)}</a> · <a href="${escapeHtml(m.licenseUrl)}">${escapeHtml(m.license)}</a></p>`)).join('');
  render();
})();

