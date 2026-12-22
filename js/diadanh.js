(function () {
  'use strict';
  var main = document.getElementById('main-content');
  var entries = window.DA_LAT_DETAILS || [];
  var params = new URLSearchParams(window.location.search);
  var requestedId = params.get('id') || document.body.dataset.placeId || '';
  var from3d = params.get('from') === '3d';
  var returnGroup = params.get('group') || params.get('nhom') || '';
  if (!entries.length && document.getElementById('static-intro')) return;
  var entry = entries.filter(function (item) { return item.id === requestedId; })[0];

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  /* Đặt tiêu đề/mô tả qua bộ dịch để bản tiếng Nhật/Hàn/Trung vẫn đúng; nếu
     js/i18n.js chưa nạp thì gán thẳng như trước. */
  function setDocumentTitle(value) {
    if (window.DV_I18N && typeof window.DV_I18N.setTitle === 'function') window.DV_I18N.setTitle(value);
    else document.title = value;
  }

  function setMetaDescription(value) {
    var meta = document.querySelector('meta[name=description]');
    if (!meta) return;
    var translated = window.DV_I18N && typeof window.DV_I18N.t === 'function' ? window.DV_I18N.t(value) : value;
    meta.setAttribute('content', translated);
  }

  function hasPublicCreditValue(value) {
    return typeof value === 'string' && value.trim() !== '' &&
      !/chưa xác minh|chưa xác nhận|chưa xác định|đang chờ|unverified|pending/i.test(value);
  }

  function hasPublicUrl(value) {
    return hasPublicCreditValue(value) && /^https?:\/\//i.test(value.trim());
  }

  function imageSourceRow(label, credit) {
    if (credit && hasPublicCreditValue(credit.author) && hasPublicCreditValue(credit.workTitle) &&
        hasPublicCreditValue(credit.sourceLabel) && hasPublicUrl(credit.sourceUrl) &&
        hasPublicCreditValue(credit.license) && hasPublicUrl(credit.licenseUrl)) {
      return {
        label: (label && label !== credit.workTitle) ? label + ' — ' + credit.workTitle : credit.workTitle,
        publisher: credit.author + ' · ' + credit.sourceLabel,
        url: credit.sourceUrl,
        license: credit.license,
        licenseUrl: credit.licenseUrl,
        note: 'Ảnh đã được tối ưu để hiển thị trên web.'
      };
    }
    return {
      label: label + ' — chưa xác minh',
      publisher: 'Chưa xác minh được tác giả, nguồn và giấy phép.',
      needsContact: true
    };
  }

  function buildImageSourceRows(entry) {
    var rows = [];
    if (entry.image) rows.push(imageSourceRow('Ảnh đại diện', entry.imageCredit));
    if (entry.secondaryImage && entry.secondaryImageCredit) rows.push(imageSourceRow(entry.secondaryImageCredit.workTitle || 'Nguồn hình ảnh', entry.secondaryImageCredit));
    if (entry.secondaryImage2 && entry.secondaryImageCredit2) rows.push(imageSourceRow(entry.secondaryImageCredit2.workTitle || 'Nguồn hình ảnh', entry.secondaryImageCredit2));
    return rows;
  }

  function sectionMarkup(section) {
    var content = '';
    if (section.kind === 'feedback') {
      content = (section.positive ? '<p><strong>Điểm được khen:</strong> ' + escapeHtml(section.positive) + '</p>' : '') +
        (section.critical ? '<p><strong>Điểm chưa hài lòng:</strong> ' + escapeHtml(section.critical) + '</p>' : '') +
        '<p class="feedback-source">Nguồn: <a href="' + escapeHtml(section.reviewUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(section.reviewSource) + '</a>. ' + escapeHtml(section.reviewSample) + '</p>';
    } else if (section.kind === 'sources') {
      content = '<ul class="source-list">' + section.sources.map(function (source) {
        var label = escapeHtml(source.label);
        var heading = source.url
          ? '<a href="' + escapeHtml(source.url) + '" target="_blank" rel="noopener noreferrer">' + label + '</a>'
          : '<strong>' + label + '</strong>';
        var licenseLine = source.license
          ? (source.licenseUrl && /^https?:\/\//i.test(source.licenseUrl)
            ? '<span class="source-meta">Giấy phép: <a href="' + escapeHtml(source.licenseUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(source.license) + '</a></span>'
            : '<span class="source-meta">Giấy phép: ' + escapeHtml(source.license) + '</span>')
          : '';
        var contactLine = source.needsContact
          ? '<span class="source-meta">Chủ ảnh hoặc người có thông tin về ảnh có thể <a href="lienhe.html#hinh-anh">liên hệ Dạo Việt</a> để bổ sung ghi công hoặc yêu cầu gỡ ảnh.</span>'
          : '';
        return '<li>' + heading + '<span class="source-meta">' + escapeHtml(source.publisher || '') + '</span>' +
          licenseLine + contactLine + '</li>';
      }).join('') + '</ul>';
    } else {
      content = '<p>' + escapeHtml(section.text) + '</p>';
    }
    var extraClass = section.id === 'trai-nghiem' ? ' experience' : '';
    return '<section class="content-card' + extraClass + '" id="' + escapeHtml(section.id) + '"><h2>' +
      escapeHtml(section.title) + '</h2>' + content + '</section>';
  }

  if (!entry) {
    main.innerHTML = '<section class="not-found"><p class="eyebrow">ĐỊA DANH ĐÀ LẠT</p>' +
      '<h1>' + (requestedId ? 'Địa danh này chưa có trong danh sách.' : 'Chọn một địa danh để bắt đầu') + '</h1>' +
      '<p>' + (requestedId ? 'Hãy quay lại danh sách Đà Lạt để chọn một địa danh hợp lệ.' : 'Trang này mở nội dung theo mã địa danh trong đường dẫn.') + '</p>' +
      '<a href="dalat-3d.html">Trở lại hành trình 3D</a> · <a href="dalat.html">Xem danh sách Đà Lạt</a></section>';
    return;
  }

  var returnLink = document.getElementById('return-link');
  var returnHref;
  if (from3d && returnGroup) {
    var tourGroup = (window.GROUPS || []).filter(function (group) { return group.id === returnGroup; })[0];
    var relativeIndex = tourGroup ? tourGroup.landmarks.indexOf(entry.id) : -1;
    returnHref = 'dalat-3d.html?group=' + encodeURIComponent(returnGroup) + (relativeIndex >= 0 ? '#' + entry.stop : '');
  } else if (from3d) {
    returnHref = 'dalat-3d.html#' + entry.stop;
  } else {
    returnHref = 'dalat.html' + (returnGroup ? '?group=' + encodeURIComponent(returnGroup) : '') + '#diem-' + entry.id;
  }
  if (returnLink) returnLink.href = returnHref;
  var topReturn = document.getElementById('top-return-link');
  if (topReturn) {
    topReturn.href = returnHref;
    if (returnHref.indexOf('dalat-3d.html') === 0) {
      topReturn.textContent = '← Quay lại hành trình 3D';
      if (returnLink) returnLink.textContent = topReturn.textContent;
    }
  }

  /* Ghi vùng trước khi đặt tiêu đề: trang vỏ diadanh.html không có vùng trong
     đường dẫn, js/i18n.js dựa vào data-region để dịch đúng "— 大叻 | Dạo Việt". */
  document.documentElement.setAttribute('data-region', 'dalat');
  setDocumentTitle(entry.name + ' — Đà Lạt | Dạo Việt');
  setMetaDescription(entry.lead);
  if (!document.querySelector('link[rel=canonical]')) {
    var canonical = document.createElement('link');
    canonical.rel = 'canonical';
    canonical.href = new URL('dia-danh/dalat/' + entry.id + '.html', document.baseURI).href;
    document.head.appendChild(canonical);
  }
  var quickFacts = (Array.isArray(entry.facts) ? entry.facts : []).filter(function (fact) { return typeof fact === 'string' && fact.trim(); });
  var factsMarkup = quickFacts.length
    ? '<ul class="quick-facts" aria-label="Thông tin nhanh">' + quickFacts.map(function (fact) { return '<li>' + escapeHtml(fact) + '</li>'; }).join('') + '</ul>'
    : '';
  var contentSections = entry.sections.filter(function (section) { return section.kind !== 'sources' && section.id !== 'thuc-te'; });
  var sourceSections = entry.sections.filter(function (section) { return section.kind === 'sources'; });
  var imageSources = buildImageSourceRows(entry);
  // Ghi công ảnh được đưa xuống footer (xem bên dưới); thân trang chỉ giữ nguồn tham khảo.
  var cards = contentSections.map(sectionMarkup).join('');
  var sources = sourceSections.map(sectionMarkup).join('');
  var practical=entry.sections.find(function(s){return s.id==='thuc-te';});
  // Keep descriptive captions under images; move all image attribution to the source section at page end.
  var publicImageCaption = /chưa xác minh|đang chờ xác minh/i.test(entry.imageCaption || '') ? '' : (entry.imageCaption || '');
  var heroCaption = publicImageCaption ? '<figcaption>' + escapeHtml(publicImageCaption) + '</figcaption>' : '';
  var favoriteMarkup = window.DAO_VIET_FAVORITES
    ? window.DAO_VIET_FAVORITES.buttonMarkup({ regionId: 'dalat', placeId: entry.id, name: entry.name }, 'dv-detail-favorite')
    : '';
  var plannerUrl = new URL('lap-ke-hoach.html', document.baseURI);
  plannerUrl.searchParams.set('add', 'dalat:' + entry.id);
  var plannerLinkMarkup = '<a class="dv-detail-plan" href="' + escapeHtml(plannerUrl.href) + '">Thêm vào kế hoạch <span aria-hidden="true">→</span></a>';
  var tripQueueMarkup = window.DAO_VIET_TRIP_QUEUE
    ? window.DAO_VIET_TRIP_QUEUE.buttonMarkup({ regionId: 'dalat', placeId: entry.id, name: entry.name, image: entry.image || '' }, 'dv-detail-trip-add')
    : '';
  /* Địa danh chưa có ảnh đủ quyền: không dựng <img> rỗng, chỉ dẫn tới trang ảnh gốc. */
  var heroMarkup = entry.image
    ? '<figure class="hero-image dv-detail-image"><img src="' + escapeHtml(entry.image) + '" alt="' + escapeHtml(entry.imageAlt) + '" width="' + escapeHtml(entry.imageWidth || 1000) + '" height="' + escapeHtml(entry.imageHeight || 562) + '" fetchpriority="high" decoding="async">' + heroCaption + '</figure>'
    : '';
  var photoRef = entry.photoReference;
  if (!heroMarkup && photoRef && typeof photoRef.url === 'string' && /^https:\/\//.test(photoRef.url)) {
    /* Tách nhãn và tiêu đề thành nút văn bản riêng để bộ dịch theo nguyên câu đổi được cả hai. */
    heroMarkup = '<p class="dv-photo-reference" id="dv-photo-reference"><span class="dv-photo-ref-label">Xem ảnh tại nguồn</span>: <a href="' + escapeHtml(photoRef.url) + '" target="_blank" rel="noopener noreferrer"><span class="dv-photo-ref-title">' + escapeHtml(photoRef.title || 'Ảnh tham chiếu') + '</span><span class="dv-photo-ref-publisher"> · ' + escapeHtml(photoRef.publisher || '') + '</span></a></p>';
  }
  var secondaryImages = [1, 2].map(function (number) {
    var suffix = number === 1 ? '' : '2';
    var imagePath = entry['secondaryImage' + suffix];
    if (!imagePath) return '';
    var caption = entry['secondaryImageCaption' + suffix] || '';
    var captionMarkup = caption ? '<figcaption>' + escapeHtml(caption) + '</figcaption>' : '';
    return '<figure class="secondary-image"><img src="' + escapeHtml(imagePath) + '" alt="' + escapeHtml(entry['secondaryImageAlt' + suffix] || '') + '" width="' + escapeHtml(entry['secondaryImageWidth' + suffix] || 640) + '" height="' + escapeHtml(entry['secondaryImageHeight' + suffix] || 480) + '" loading="lazy" decoding="async">' + captionMarkup + '</figure>';
  }).filter(Boolean).join('');
  var secondaryGallery = secondaryImages ? '<div class="secondary-gallery">' + secondaryImages + '</div>' : '';
  main.innerHTML = '<article class="page-wrap">' +
    '<nav class="breadcrumbs" aria-label="Đường dẫn"><a href="index.html">Dạo Việt</a><span aria-hidden="true">›</span><a href="dalat.html">Đà Lạt</a><span aria-hidden="true">›</span><a href="' + escapeHtml(entry.tour === false ? 'dalat.html#dia-danh' : 'dalat-3d.html#' + entry.stop) + '">' + escapeHtml(entry.name) + '</a></nav>' +
    '<header class="detail-hero dv-detail-hero"><div class="hero-copy dv-detail-copy"><p class="eyebrow dv-detail-eyebrow">' + escapeHtml(entry.category) + '</p><h1 class="dv-detail-heading">' + escapeHtml(entry.name) + '</h1>' +
    '<p class="lede dv-detail-lede">' + escapeHtml(entry.lead) + '</p>' + factsMarkup + '<div class="dv-detail-actions">' + plannerLinkMarkup + tripQueueMarkup + favoriteMarkup + '</div>' +
    '<div class="dv-detail-links"><a href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(entry.name + ', Đà Lạt, Lâm Đồng') + '" target="_blank" rel="noopener">Tìm trên bản đồ ↗</a>' + (entry.tour === false ? '<a href="dalat.html#dia-danh">Xem trong danh mục Đà Lạt →</a>' : '<a href="dalat-3d.html#' + entry.stop + '">Xem địa danh này trong 3D →</a>') + '</div></div>' +
    heroMarkup + '</header>' +
    (practical && typeof practical.text === 'string' && practical.text.trim() ? '<section class="dv-practical"><h2>Thông tin tham quan</h2><p>' + escapeHtml(practical.text) + '</p></section>' : '') +
    (typeof entry.experienceNote === 'string' && entry.experienceNote.trim() ? '<section class="experience-note" aria-label="Gợi ý trải nghiệm của Dạo Việt"><h2>Gợi ý trải nghiệm của Dạo Việt</h2><p>' + escapeHtml(entry.experienceNote) + '</p></section>' : '') +
    secondaryGallery +
    '<div class="content-grid">' + cards + '</div></article>';
  if (window.DAO_VIET_FAVORITES) window.DAO_VIET_FAVORITES.refresh();
  if (window.DAO_VIET_TRIP_QUEUE) window.DAO_VIET_TRIP_QUEUE.refresh(main);
  var siteFooter = document.querySelector('footer.site-footer');
  var footerDivider = siteFooter && siteFooter.querySelector('.dv-detail-footer-divider');
  if (siteFooter && footerDivider && sources) {
    var sourceBox = document.createElement('details');
    sourceBox.className = 'dv-credits dv-footer-sources';
    sourceBox.innerHTML = '<summary>Nguồn tham khảo</summary><div class="content-grid sources-grid">' + sources + '</div>';
    siteFooter.insertBefore(sourceBox, footerDivider);
  }
  if (siteFooter && footerDivider && imageSources.length) {
    var creditBox = document.createElement('details');
    creditBox.className = 'dv-credits dv-footer-credits';
    var creditList = sectionMarkup({ id: 'nguon-anh', title: '', kind: 'sources', sources: imageSources }).replace(/<h2>[\s\S]*?<\/h2>/, '');
    creditBox.innerHTML = '<summary>Nguồn ảnh &amp; giấy phép</summary><div class="dv-credit-list">' + creditList + '</div>';
    siteFooter.insertBefore(creditBox, footerDivider);
  }
}());
