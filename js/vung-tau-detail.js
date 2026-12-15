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
  const cleanFactText = (value) => String(value).replace(/;\s*(?:số liệu|thông tin|đây không phải|cần đối chiếu).*$/i, '');
  const groupId = params.get('nhom');
  const validGroup = data && data.groups.some((group) => group.id === groupId) ? groupId : 'all';
  const returnUrl = `vung-tau.html${validGroup === 'all' ? '' : `?nhom=${encodeURIComponent(validGroup)}`}#diem-${encodeURIComponent(requestedId || '')}`;
  document.getElementById('detail-return').href = returnUrl;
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
  const experiences = (place.content.experiences || [])
    .filter((item) => !/Gợi ý Dạo Việt:|Chỉ nêu hoạt động|Không hứa hẹn mở cửa/i.test(item))
    .map((item) => item.replace(/^Gợi ý Dạo Việt:\s*/i, ''));
  document.getElementById('detail-experiences').innerHTML = experiences.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  const notes = (place.content.preparation || []).filter((item) => !/ảnh đại diện|giờ mở, lịch nhạc nước|không dùng giờ\/giá trong nguồn cũ|nguồn VNAT năm|VNAT năm \d{4} nêu/i.test(item));
  if (notes.length) {
    document.getElementById('detail-notes').innerHTML = notes.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
    document.getElementById('notes-section').hidden = false;
  }
  const facts = (place.facts || []).filter((fact) => fact.id !== 'bai-sau-safety-context' && Array.isArray(fact.sourceIds) && fact.sourceIds.some((id) => sourcesById.has(id)));
  if (facts.length) {
    document.getElementById('detail-facts').innerHTML = facts.map((fact) => {
      const links = fact.sourceIds.filter((id) => sourcesById.has(id)).map((id) => {
        usedSourceIds.add(id);
        return `<a class="vtd-citation" href="#nguon-${escapeHtml(id)}" aria-label="Xem nguồn: ${escapeHtml(sourcesById.get(id).publisher)}">[nguồn]</a>`;
      }).join(' ');
      return `<li>${escapeHtml(cleanFactText(fact.text))} ${links}</li>`;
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
  document.getElementById('detail-return').addEventListener('click', (event) => {
    try {
      if (window.history.length > 1 && document.referrer && new URL(document.referrer).origin === window.location.origin) {
        event.preventDefault();
        window.history.back();
      }
    } catch (_) { /* keep the working fallback link */ }
  });
})();
