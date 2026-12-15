(function () {
  'use strict';
  const data = window.DAO_VIET_VUNG_TAU && window.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA;
  const list = document.getElementById('place-list');
  const filters = document.getElementById('group-filters');
  const status = document.getElementById('filter-status');
  if (!data || !list || !filters || !status) {
    console.error('[Dạo Việt] Không tải được dữ liệu hoặc thành phần tổng quan Vũng Tàu.');
    return;
  }
  const shortDescriptions = {
    'bai-sau': 'Nhịp nghỉ dưỡng bên biển, riêng với trải nghiệm dạo phố ở Bãi Trước.',
    'thap-quang-truong-tam-thang': 'Không gian công cộng và điểm nhấn kiến trúc đương đại bên Bãi Sau.',
    'bach-dinh': 'Dấu ấn kiến trúc và lịch sử trong câu chuyện của thành phố biển.',
    'bai-truoc': 'Một nhịp dạo ven biển đô thị, nơi phố và mặt nước gặp nhau.',
    'hai-dang-vung-tau': 'Công trình dẫn đường hàng hải giữa địa hình cao của thành phố.',
    'mui-nghinh-phong': 'Mũi đất ven biển để ngắm đường bờ và cảm nhận không gian mở.',
    'tuong-chua-kito-vua': 'Công trình tôn giáo trên Núi Nhỏ, gắn với hành trình đi bộ lên cao.',
    'dinh-than-thang-tam': 'Không gian tín ngưỡng của cộng đồng làng biển và di sản địa phương.'
  };
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  let activeGroup = 'all';
  const allButton = document.querySelector('.vt-filter[data-group="all"]');
  if (!Array.isArray(data.places) || !Array.isArray(data.groups)) {
    console.error('[Dạo Việt] Cấu trúc dữ liệu Vũng Tàu không hợp lệ.');
    return;
  }
  document.getElementById('total-count').textContent = String(data.places.length);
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
    const uniquePlaces = places.filter((place) => !seen.has(place.id) && seen.add(place.id));
    list.innerHTML = uniquePlaces.map((place, index) => {
      const tags = place.groupIds.map((id) => data.groups.find((item) => item.id === id)).filter(Boolean);
      return `<article class="vt-card"><span class="vt-card-index">ĐIỂM DỪNG ${String(index + 1).padStart(2, '0')}</span><h3>${escapeHtml(place.name)}</h3><p>${escapeHtml(shortDescriptions[place.id] || 'Một điểm dừng để khám phá Vũng Tàu theo nhịp riêng.')}</p><div class="vt-tags" aria-label="Nhóm địa danh">${tags.map((tag) => `<span class="vt-tag">${escapeHtml(tag.name)}</span>`).join('')}</div></article>`;
    }).join('');
    status.textContent = activeGroup === 'all'
      ? `Đang xem tất cả ${uniquePlaces.length} địa danh.`
      : `Nhóm “${group ? group.name : ''}” · ${uniquePlaces.length} địa danh. Chọn “Tất cả” để xem lại đầy đủ.`;
    document.querySelectorAll('.vt-filter').forEach((button) => {
      const active = button.dataset.group === activeGroup;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }
  document.querySelectorAll('.vt-filter').forEach((button) => button.addEventListener('click', () => {
    activeGroup = button.dataset.group;
    render();
  }));
  render();
})();
