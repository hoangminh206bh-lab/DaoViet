(function () {
  'use strict';
  const moduleData = window.DAO_VIET_VUNG_TAU;
  const data = moduleData && moduleData.VUNG_TAU_DATA;
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id');
  const place = data && data.places.find((item) => item.id === requestedId);
  const content = document.getElementById('detail-content');
  const error = document.getElementById('detail-error');
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const groupId = params.get('nhom');
  const validGroup = data && data.groups.some((group) => group.id === groupId) ? groupId : 'all';
  const returnGroup = place && validGroup !== 'all' && place.groupIds.includes(validGroup) ? validGroup : 'all';
  const returnUrl = `vung-tau.html${returnGroup === 'all' ? '' : `?nhom=${encodeURIComponent(returnGroup)}`}${place ? `#diem-${encodeURIComponent(place.id)}` : ''}`;
  document.getElementById('detail-return').href = returnUrl;
  document.getElementById('footer-return').href = returnUrl;
  document.getElementById('error-return').href = `vung-tau.html${validGroup === 'all' ? '' : `?nhom=${encodeURIComponent(validGroup)}`}`;
  if (!place) {
    error.hidden = false;
    document.title = 'Không tìm thấy địa danh — Dạo Việt';
    document.getElementById('detail-main').focus();
    return;
  }
  content.hidden = false;
  document.title = `${place.name} — Vũng Tàu | Dạo Việt`;
  document.getElementById('detail-title').textContent = place.name;
  document.getElementById('detail-crumbs').innerHTML = `<a href="index.html">Dạo Việt</a><span aria-hidden="true">›</span><a href="vung-tau.html">Vũng Tàu</a><span aria-hidden="true">›</span><span aria-current="page">${escapeHtml(place.name)}</span>`;
  const sourcesById = new Map(data.sources.map((source) => [source.id, source]));
  const usedSourceIds = new Set();
  const introCitations = (place.sources || []).filter((id) => sourcesById.has(id)).map((id) => {
    usedSourceIds.add(id);
    return `<a class="vtd-citation" href="#nguon-${escapeHtml(id)}" aria-label="Xem nguồn: ${escapeHtml(sourcesById.get(id).publisher)}">[nguồn]</a>`;
  }).join(' ');
  const detailIntroductions = {
    'bai-sau': 'Bãi Sau mang nhịp nghỉ dưỡng bên biển—một lát cắt khác với trải nghiệm dạo phố ven biển ở Bãi Trước. Cơ quan du lịch quốc gia gợi ý trải nghiệm bãi biển trong hành trình Vũng Tàu.',
    'hai-dang-vung-tau': 'Hải đăng Vũng Tàu gắn với dấu ấn hàng hải và địa hình đường lên cao; đây là một điểm tham quan được cơ quan du lịch quốc gia giới thiệu.'
  };
  document.getElementById('detail-intro').innerHTML = `${escapeHtml(detailIntroductions[place.id] || place.content.introduction)} ${introCitations}`;
  document.getElementById('detail-groups').innerHTML = place.groupIds.map((id) => data.groups.find((group) => group.id === id)).filter(Boolean).map((group) => `<span class="vt-tag">${escapeHtml(group.name)}</span>`).join('');
  // Nút Google Maps chỉ xuất hiện khi tọa độ đã đủ điều kiện xác minh (helper trả null nếu không đạt).
  const mapsUrl = typeof moduleData.buildGoogleMapsUrl === 'function' ? moduleData.buildGoogleMapsUrl(place) : null;
  if (mapsUrl) {
    const mapsSlot = document.getElementById('detail-maps');
    mapsSlot.innerHTML = `<a class="vtd-maps-link" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer">Mở trên Google Maps <span aria-hidden="true">→</span></a>`;
    mapsSlot.hidden = false;
  }
  const approvedMedia = (place.media || []).filter((item) => item.rightsStatus === 'approved');
  if (approvedMedia.length) {
    // Ảnh chính đứng đầu; ảnh phụ hiển thị dưới dạng thư viện nhỏ, mỗi ảnh có chú thích riêng.
    const figureFor = (item, extraClass) => `<figure class="vtd-media${extraClass}"><img src="${escapeHtml(item.file)}" alt="${escapeHtml(item.alt)}" width="${item.width}" height="${item.height}" decoding="async"><figcaption>${escapeHtml(item.note)}</figcaption></figure>`;
    const [primaryImage, ...extraImages] = approvedMedia;
    document.getElementById('detail-media').innerHTML = figureFor(primaryImage, '') + (extraImages.length ? `<div class="vtd-gallery-extra">${extraImages.map((item) => figureFor(item, ' vtd-media-secondary')).join('')}</div>` : '');
    document.getElementById('image-attributions').hidden = false;
    document.getElementById('detail-image-attributions').innerHTML = approvedMedia.map((item) => {
      const licenseCredit = item.license === 'Public domain'
        ? `<a href="${escapeHtml(item.licenseUrl)}" target="_blank" rel="noopener noreferrer">Tình trạng bản quyền: phạm vi công cộng</a>`
        : `giấy phép <a href="${escapeHtml(item.licenseUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.license)}</a>`;
      return `<li><strong>${escapeHtml(item.author)}</strong>, ảnh tư liệu năm ${escapeHtml(item.year)}. <a href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">Trang hồ sơ ảnh trên Wikimedia Commons</a>; ${licenseCredit}. Đã chuyển sang WebP và thu nhỏ, không crop; không upscale.</li>`;
    }).join('');
  }
  // Thông tin thực tế: mỗi mục có nhãn trạng thái và nguồn; gợi ý của Dạo Việt được gắn nhãn riêng.
  const practical = place.practicalInfo || {};
  const statusLabels = {
    verified: ['Đã xác minh', 'vtd-status-ok'],
    source_checked: ['Đã đối chiếu nguồn', 'vtd-status-ok'],
    partial: ['Nguồn mâu thuẫn, cần kiểm tra', 'vtd-status-warn'],
    unverified: ['Chưa xác minh', 'vtd-status-warn'],
    editorial_research: ['Chưa xác minh', 'vtd-status-warn']
  };
  const practicalGroups = [
    ['Giờ mở cửa', practical.openingHours ? [practical.openingHours] : []],
    ['Vé và giá', practical.ticketPrices || []],
    ['Quy định và chi phí', practical.rules || []],
    ['Đi lại và tiếp cận', practical.accessibility || []],
    ['Lưu ý an toàn', practical.safetyNotes || []],
    ['Thời gian tham quan', practical.suggestedDuration ? [practical.suggestedDuration] : []]
  ];
  const practicalRows = practicalGroups.flatMap(([label, items]) => items.filter((item) => item && item.text).map((item) => {
    const isHint = item.kind === 'editorial_hint';
    const [statusText, statusClass] = isHint
      ? ['Gợi ý của Dạo Việt, không phải dữ kiện', 'vtd-status-hint']
      : (statusLabels[item.verification?.status] || ['Chưa xác minh', 'vtd-status-warn']);
    const links = (item.sourceIds || []).filter((id) => sourcesById.has(id)).map((id) => {
      usedSourceIds.add(id);
      return `<a class="vtd-citation" href="#nguon-${escapeHtml(id)}" aria-label="Xem nguồn: ${escapeHtml(sourcesById.get(id).publisher)}">[nguồn]</a>`;
    }).join(' ');
    const note = item.verification?.note ? `<span class="vtd-practical-note-line">${escapeHtml(item.verification.note)}</span>` : '';
    return `<li class="vtd-practical-item"><span class="vtd-practical-label">${escapeHtml(label)}</span> <span class="vtd-status ${statusClass}">${escapeHtml(statusText)}</span><p>${escapeHtml(item.text)} ${links}</p>${note}</li>`;
  }));
  if (practicalRows.length) {
    document.getElementById('detail-practical').innerHTML = practicalRows.join('');
    document.getElementById('practical-section').hidden = false;
  }
  const experiences = (place.content.experiences || [])
    .filter((item) => !/Chỉ nêu hoạt động|Không hứa hẹn mở cửa/i.test(item))
    .map((item) => item.replace(/^Gợi ý Dạo Việt:\s*/i, ''));
  document.getElementById('detail-experiences').innerHTML = experiences.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  if (!experiences.length) document.getElementById('experience-section').hidden = true;
  const notes = (place.content.preparation || []).filter((item) => !/ảnh đại diện|giờ mở, lịch nhạc nước|không dùng giờ\/giá trong nguồn cũ|nguồn VNAT năm|VNAT năm \d{4} nêu/i.test(item));
  if (notes.length) {
    document.getElementById('detail-notes').innerHTML = notes.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
    document.getElementById('notes-section').hidden = false;
  }
  const facts = (place.facts || []).filter((fact) => Array.isArray(fact.sourceIds) && fact.sourceIds.some((id) => sourcesById.has(id)));
  if (facts.length) {
    document.getElementById('detail-facts').innerHTML = facts.map((fact) => {
      const links = fact.sourceIds.filter((id) => sourcesById.has(id)).map((id) => {
        usedSourceIds.add(id);
        return `<a class="vtd-citation" href="#nguon-${escapeHtml(id)}" aria-label="Xem nguồn: ${escapeHtml(sourcesById.get(id).publisher)}">[nguồn]</a>`;
      }).join(' ');
      return `<li>${escapeHtml(fact.text)} ${links}</li>`;
    }).join('');
    document.getElementById('facts-section').hidden = false;
  }
  const sourceIds = [...usedSourceIds];
  if (sourceIds.length) {
    document.getElementById('detail-sources').innerHTML = sourceIds.map((id) => {
      const source = sourcesById.get(id);
      const date = source.publishedOn ? ` · ${escapeHtml(source.publishedOn)}` : '';
      return `<li id="nguon-${escapeHtml(id)}"><strong>${escapeHtml(source.publisher)}</strong>${date}. <a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)}</a></li>`;
    }).join('');
    document.getElementById('sources-section').hidden = false;
  }
})();
