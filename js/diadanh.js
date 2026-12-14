(function () {
  'use strict';
  var main = document.getElementById('main-content');
  var entries = window.DA_LAT_DETAILS || [];
  var rawQuery = window.location.search;
  if (rawQuery.charAt(0) === '?') rawQuery = rawQuery.substring(1);
  var query = rawQuery.split('&');
  var requestedId = '';
  var from3d = false;
  for (var q = 0; q < query.length; q += 1) {
    var pair = query[q].split('=');
    var key = decodeURIComponent(pair[0]);
    var value = decodeURIComponent(pair.slice(1).join('=') || '');
    if (key === 'id') requestedId = value;
    if (key === 'from' && value === '3d') from3d = true;
  }
  var entry = entries.filter(function (item) { return item.id === requestedId; })[0];

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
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
        return '<li>' + heading + '<span class="source-meta">' + escapeHtml(source.publisher) + '</span>' +
          (source.note ? '<span class="source-meta">' + escapeHtml(source.note) + '</span>' : '') + '</li>';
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
      '<h1>' + (requestedId ? 'Nội dung đang được chuẩn bị' : 'Chọn một địa danh để bắt đầu') + '</h1>' +
      '<p>' + (requestedId ? 'Địa danh này chưa có trang chi tiết trong lượt bàn giao hiện tại.' : 'Trang này mở nội dung theo mã địa danh trong đường dẫn.') + '</p>' +
      '<a href="dalat-3d.html">Trở lại hành trình 3D</a> · <a href="dalat.html">Xem danh sách Đà Lạt</a></section>';
    return;
  }

  var returnLink = document.getElementById('return-link');
  if (from3d && returnLink) returnLink.href = 'dalat-3d.html#' + entry.stop;

  document.title = entry.name + ' | Dạo Việt';
  var facts = entry.facts.map(function (fact) { return '<li>' + escapeHtml(fact) + '</li>'; }).join('');
  var contentSections = entry.sections.filter(function (section) { return section.kind !== 'sources'; });
  var sourceSections = entry.sections.filter(function (section) { return section.kind === 'sources'; });
  var cards = contentSections.map(sectionMarkup).join('');
  var sources = sourceSections.map(sectionMarkup).join('');
  var credit = entry.imageCredit;
  var hasVerifiedCreditField = function (value) {
    return typeof value === 'string' && value.trim() !== '' &&
      !/chưa xác minh|chưa xác nhận|đang chờ|unverified|pending/i.test(value);
  };
  var hasHttpUrl = function (value) {
    return hasVerifiedCreditField(value) && /^https?:\/\//i.test(value.trim());
  };
  var imageSource = credit && hasVerifiedCreditField(credit.sourceLabel) && hasHttpUrl(credit.sourceUrl)
    ? '<a href="' + escapeHtml(credit.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(credit.sourceLabel) + '</a>'
    : '';
  // Only render a credit when author, source, license name, and license URL are all present and verified.
  var publicImageCaption = /chưa xác minh|đang chờ xác minh/i.test(entry.imageCaption || '') ? '' : (entry.imageCaption || '');
  var imageCreditMarkup = credit && hasVerifiedCreditField(credit.author) && imageSource &&
      hasVerifiedCreditField(credit.license) && hasHttpUrl(credit.licenseUrl)
    ? '<span class="image-credit">Nguồn gốc: ' + imageSource + '<br>Ảnh: ' + escapeHtml(credit.author) + ' · <a href="' + escapeHtml(credit.licenseUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(credit.license) + '</a>.' + (credit.modification ? '<br>' + escapeHtml(credit.modification) : '') + '</span>'
    : (credit && typeof credit.sourceLabel === 'string' && credit.sourceLabel.trim() !== ''
      ? '<span class="image-credit image-credit-note">' + (function () {
          var label = credit.sourceLabel;
          var contactLabel = 'liên hệ Dạo Việt';
          var contactIndex = label.lastIndexOf(contactLabel);
          return contactIndex >= 0
            ? escapeHtml(label.slice(0, contactIndex)) + '<a href="lienhe.html#hinh-anh">' + escapeHtml(contactLabel) + '</a>' + escapeHtml(label.slice(contactIndex + contactLabel.length))
            : escapeHtml(label) + ' Nếu bạn là chủ ảnh và muốn ghi công hoặc yêu cầu gỡ ảnh, hãy <a href="lienhe.html#hinh-anh">' + escapeHtml(contactLabel) + '</a>.';
        }()) + '</span>'
      : '');
  var secondaryImages = [1, 2].map(function (number) {
    var suffix = number === 1 ? '' : '2';
    var imagePath = entry['secondaryImage' + suffix];
    if (!imagePath) return '';
    var imageCredit = entry['secondaryImageCredit' + suffix];
    var creditMarkup = imageCredit
      ? '<span class="image-credit secondary-credit">Ảnh: <a href="' + escapeHtml(imageCredit.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(imageCredit.author) + ' · ' + escapeHtml(imageCredit.workTitle || '') + ' · ' + escapeHtml(imageCredit.sourceLabel) + '</a> · <a href="' + escapeHtml(imageCredit.licenseUrl) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(imageCredit.license) + '</a></span>'
      : '';
    return '<figure class="secondary-image"><img src="' + escapeHtml(imagePath) + '" alt="' + escapeHtml(entry['secondaryImageAlt' + suffix] || '') + '" width="' + escapeHtml(entry['secondaryImageWidth' + suffix] || 640) + '" height="' + escapeHtml(entry['secondaryImageHeight' + suffix] || 480) + '" loading="lazy" decoding="async"><figcaption>' + escapeHtml(entry['secondaryImageCaption' + suffix] || '') + creditMarkup + '</figcaption></figure>';
  }).filter(Boolean).join('');
  var secondaryGallery = secondaryImages ? '<div class="secondary-gallery">' + secondaryImages + '</div>' : '';
  main.innerHTML = '<article class="page-wrap">' +
    '<nav class="breadcrumbs" aria-label="Đường dẫn"><a href="index.html">Dạo Việt</a><span aria-hidden="true">›</span><a href="dalat.html">Đà Lạt</a><span aria-hidden="true">›</span><a href="dalat-3d.html#' + escapeHtml(entry.stop) + '">' + escapeHtml(entry.name) + '</a></nav>' +
    '<header class="detail-hero"><div class="hero-copy"><p class="eyebrow">' + escapeHtml(entry.category) + '</p><h1>' + escapeHtml(entry.name) + '</h1>' +
    '<p class="lede">' + escapeHtml(entry.lead) + '</p><ul class="quick-facts" aria-label="Thông tin nhanh">' + facts + '</ul></div>' +
    '<figure class="hero-image"><img src="' + escapeHtml(entry.image) + '" alt="' + escapeHtml(entry.imageAlt) + '" width="' + escapeHtml(entry.imageWidth || 1000) + '" height="' + escapeHtml(entry.imageHeight || 562) + '" fetchpriority="high"><figcaption>' + escapeHtml(publicImageCaption) +
      imageCreditMarkup + '</figcaption></figure></header>' +
    (entry.experienceNote ? '<aside class="experience-note"><h2>Gợi ý trải nghiệm của Dạo Việt</h2><p>' + escapeHtml(entry.experienceNote) + '</p></aside>' : '') +
    secondaryGallery +
    '<div class="content-grid">' + cards + '</div>' +
    '<div class="content-grid sources-grid">' + sources + '</div></article>';
}());
