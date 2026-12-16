(function () {
  'use strict';
  const moduleData = window.DAO_VIET_VUNG_TAU;
  const data = moduleData && moduleData.VUNG_TAU_DATA;
  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get('id') || document.body.dataset.placeId;
  const place = data && data.places.find((item) => item.id === requestedId);
  const content = document.getElementById('detail-content');
  const error = document.getElementById('detail-error');
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const groupId = params.get('nhom');
  const validGroup = data && data.groups.some((group) => group.id === groupId) ? groupId : 'all';
  const returnGroup = place && validGroup !== 'all' && place.groupIds.includes(validGroup) ? validGroup : 'all';
  const fromTour = Boolean(place && params.get('from') === 'tour');
  const returnUrl = fromTour ? `vung-tau-3d.html#${encodeURIComponent(place.id)}` : `vung-tau.html${returnGroup === 'all' ? '' : `?nhom=${encodeURIComponent(returnGroup)}`}${place ? `#diem-${encodeURIComponent(place.id)}` : ''}`;
  document.getElementById('detail-return').href = returnUrl;
  if (fromTour) {
    document.getElementById('detail-return').textContent = '← Quay lại hành trình 3D';
  }
  document.getElementById('error-return').href = `vung-tau.html${validGroup === 'all' ? '' : `?nhom=${encodeURIComponent(validGroup)}`}`;
  if (!place) {
    error.hidden = false;
    document.title = 'Không tìm thấy địa danh — Dạo Việt';
    document.getElementById('detail-main').focus();
    return;
  }
  document.getElementById('static-intro')?.remove();
  content.hidden = false;
  document.title = `${place.name} — Vũng Tàu | Dạo Việt`;
  document.querySelector('meta[name=description]').content=place.content.introduction;
  const canonical=document.querySelector('link[rel=canonical]')||document.createElement('link');
  canonical.rel='canonical';canonical.href=new URL('dia-danh/vung-tau/'+place.id+'.html',document.baseURI).href;document.head.appendChild(canonical);
  document.getElementById('detail-title').textContent = place.name;
  const favoriteSlot = document.getElementById('detail-favorite-slot');
  if (favoriteSlot && window.DAO_VIET_FAVORITES) {
    favoriteSlot.appendChild(window.DAO_VIET_FAVORITES.createButton({ regionId: 'vung-tau', placeId: place.id, name: place.name }, 'dv-detail-favorite'));
  }
  document.getElementById('detail-crumbs').innerHTML = `<a href="index.html">Dạo Việt</a><span aria-hidden="true">›</span><a href="vung-tau.html">Vũng Tàu</a><span aria-hidden="true">›</span><span aria-current="page">${escapeHtml(place.name)}</span>`;

  const sourcesById = new Map(data.sources.map((source) => [source.id, source]));
  // Số trích dẫn gán theo thứ tự xuất hiện; danh sách nguồn cuối trang dùng cùng thứ tự.
  const citeNumbers = new Map();
  const cite = (id) => {
    if (!sourcesById.has(id)) return '';
    if (!citeNumbers.has(id)) citeNumbers.set(id, citeNumbers.size + 1);
    const n = citeNumbers.get(id);
    return `<sup class="vtd-cite"><a href="#nguon-${escapeHtml(id)}" aria-label="Xem nguồn ${n}: ${escapeHtml(sourcesById.get(id).publisher)}">${n}</a></sup>`;
  };
  const citeAll = (ids) => (ids || []).map(cite).join('');
  const verificationNotes = [];

  const introCitations = citeAll(place.sources);
  document.getElementById('detail-intro').innerHTML = `${escapeHtml(place.content.introduction)} ${introCitations}`;
  if(place.id==='bach-dinh') document.getElementById('detail-intro').insertAdjacentHTML('afterend','<p class="vtd-maps-hint">4–6 Trần Phú (theo Donatourist, 10/02/2026).</p>');
  document.getElementById('detail-groups').innerHTML = place.groupIds.map((id) => data.groups.find((group) => group.id === id)).filter(Boolean).map((group) => `<span class="vt-tag">${escapeHtml(group.name)}</span>`).join('');

  // Google Maps: tọa độ đã xác minh thì mở đúng vị trí; chưa có thì dùng chỉ đường do nguồn đặt, hoặc tìm kiếm theo tên.
  const coordinateUrl = typeof moduleData.buildGoogleMapsUrl === 'function' ? moduleData.buildGoogleMapsUrl(place) : null;
  const directionsUrl = !coordinateUrl && typeof moduleData.buildGoogleMapsDirectionsUrl === 'function' ? moduleData.buildGoogleMapsDirectionsUrl(place) : null;
  const searchUrl = !coordinateUrl && !directionsUrl && typeof moduleData.buildGoogleMapsSearchUrl === 'function' ? moduleData.buildGoogleMapsSearchUrl(place) : null;
  if (coordinateUrl || directionsUrl || searchUrl) {
    const mapsSlot = document.getElementById('detail-maps');
    if (coordinateUrl) {
      mapsSlot.innerHTML = `<a class="vtd-maps-link" href="${escapeHtml(coordinateUrl)}" target="_blank" rel="noopener noreferrer">Mở vị trí trên Google Maps <span aria-hidden="true">→</span></a><span class="vtd-maps-hint">Vị trí đã kiểm tra trên bản đồ.</span>`;
    } else if (directionsUrl) {
      mapsSlot.innerHTML = `<a class="vtd-maps-link" href="${escapeHtml(directionsUrl)}" target="_blank" rel="noopener noreferrer">Chỉ đường trên Google Maps <span aria-hidden="true">→</span></a><span class="vtd-maps-hint">${escapeHtml(place.mapsDirections.hint)}</span>`;
    } else {
      mapsSlot.innerHTML = `<a class="vtd-maps-link vtd-maps-search" href="${escapeHtml(searchUrl)}" target="_blank" rel="noopener noreferrer">Tìm trên Google Maps <span aria-hidden="true">→</span></a><span class="vtd-maps-hint">Tìm theo tên địa danh; kiểm tra đúng vị trí trước khi đi.</span>`;
    }
    mapsSlot.insertAdjacentHTML("beforeend", `<div class="dv-action-row"><a href="vung-tau-3d.html#${encodeURIComponent(place.id)}">Xem địa danh này trong 3D →</a></div>`);
    mapsSlot.hidden = false;
    if (coordinateUrl && place.location?.coordinates?.verification?.note) verificationNotes.push({ label: 'Vị trí trên bản đồ', note: place.location.coordinates.verification.note });
    if (directionsUrl && place.mapsDirections?.note) verificationNotes.push({ label: 'Chỉ đường', note: place.mapsDirections.note });
    if (searchUrl && place.mapsSearch?.note) verificationNotes.push({ label: 'Liên kết tìm kiếm', note: place.mapsSearch.note });
  }

  const photoRef = sourcesById.get(place.photoReferenceId);
  if (photoRef && new URL(photoRef.url).protocol === 'https:') {
    const wrapper = document.getElementById('detail-photo-reference');
    const link = document.createElement('a');
    link.href = photoRef.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = photoRef.title + ' · ' + photoRef.publisher;
    wrapper.append('Xem ảnh tại nguồn: ', link);
    wrapper.hidden = false;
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
      return `<li><strong>${escapeHtml(item.author)}</strong>${item.workTitle ? ', <em>' + escapeHtml(item.workTitle) + '</em>' : ''}, ${item.dateLabel ? escapeHtml(item.dateLabel) : 'ảnh tư liệu năm ' + escapeHtml(item.year)}. <a href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">Trang hồ sơ ảnh trên Wikimedia Commons</a>; ${licenseCredit}. Ảnh đã đổi kích thước và chuyển sang WebP.</li>`;
    }).join('');
  }

  // Thông tin thực tế: nội dung ngắn; nhãn trạng thái nhỏ; ghi chú chi tiết đặt cuối trang.
  const practical = place.practicalInfo || {};
  const statusFor = (item, label) => {
    if (item.kind === 'editorial_hint') return ['Gợi ý của Dạo Việt', 'vtd-pill-hint'];
    if (label === 'Giờ mở cửa' || label === 'Vé và giá') {
      return item.verification?.status === 'partial'
        ? ['Cần kiểm tra', 'vtd-pill-warn']
        : ['Tham khảo trước chuyến đi', 'vtd-pill-warn'];
    }
    if (item.verification?.status === 'partial') return ['Cần kiểm tra', 'vtd-pill-warn'];
    return ['Đã đối chiếu nguồn', 'vtd-pill-ok'];
  };
  const practicalGroups = [
    ['Giờ mở cửa', practical.openingHours ? [practical.openingHours] : []],
    ['Vé và giá', practical.ticketPrices || []],
    ['Quy định và chi phí', practical.rules || []],
    ['Đi lại và tiếp cận', practical.accessibility || []],
    ['Lưu ý an toàn', practical.safetyNotes || []],
    ['Thời gian tham quan', practical.suggestedDuration ? [practical.suggestedDuration] : []]
  ];
  const practicalRows = practicalGroups.flatMap(([label, items]) => { const rows=items.filter(item=>item && item.text); return rows.map((item,index) => {
    const [statusText, statusClass] = statusFor(item, label);
    const needsCheck = label === 'Giờ mở cửa' || label === 'Vé và giá';
    const check = '';
    if (item.verification?.note) verificationNotes.push({ label, note: item.verification.note });
    return `<li class="vtd-practical-item"><span class="vtd-practical-label">${escapeHtml(index ? (label==='Vé và giá'?'Ưu đãi và mức vé khác':label):label)}</span><div class="vtd-practical-body"><p>${escapeHtml(item.text)}${citeAll(item.sourceIds)}</p><span class="vtd-pill ${statusClass}">${escapeHtml(statusText)}</span>${check}</div></li>`;
  }); });
  // Chưa có dữ liệu giờ/giá đã đối chiếu: nói rõ để người dùng không hiểu nhầm là không có giờ mở cửa.
  if (!practicalRows.length) {
    practicalRows.push('<li class="vtd-practical-item"><span class="vtd-practical-label">Giờ và giá</span><div class="vtd-practical-body"><p>Chưa có giờ mở cửa và giá vé được xác nhận.</p><span class="vtd-pill vtd-pill-warn">Chưa xác nhận hiện hành</span><small class="vtd-practical-check">Hỏi đơn vị quản lý hoặc nguồn chính thức trước khi đi.</small></div></li>');
  }
  document.getElementById('detail-practical').innerHTML = practicalRows.join('');
  document.getElementById('practical-section').hidden = false;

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
    document.getElementById('detail-facts').innerHTML = facts.map((fact) => `<li>${escapeHtml(fact.text)}${citeAll(fact.sourceIds)}</li>`).join('');
    document.getElementById('facts-section').hidden = false;
  }

  // Nguồn và ghi chú xác minh: đặt cuối trang.
  const sourceIds = [...citeNumbers.keys()];
  if (sourceIds.length) {
    document.getElementById('detail-sources').innerHTML = sourceIds.map((id) => {
      const source = sourcesById.get(id);
      const date = source.publishedOn ? ` · ${escapeHtml(source.publishedOn)}` : '';
      const scope = source.scope ? `<span class="vtd-source-scope">${escapeHtml(source.scope)}</span>` : '';
      return `<li id="nguon-${escapeHtml(id)}"><strong>${escapeHtml(source.publisher)}</strong>${date}. <a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)}</a>${scope}</li>`;
    }).join('');
    document.getElementById('sources-section').hidden = false;
  }
  if (verificationNotes.length) {
    document.getElementById('detail-verification-notes').innerHTML = verificationNotes.map((item) => `<li><strong>${escapeHtml(item.label)}:</strong> ${escapeHtml(item.note)}</li>`).join('');
    document.getElementById('verification-notes').hidden = false;
    document.getElementById('sources-section').hidden = false;
  }
})();
