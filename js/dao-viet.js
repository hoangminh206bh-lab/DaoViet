/* Trang chủ Dạo Việt — danh sách điểm đến nằm gọn trong MỘT mảng.
   Thêm vùng đất mới = thêm một dòng vào mảng dưới đây. */
(function () {
  'use strict';

  var DESTINATIONS = [
    {
      id: 'dalat',
      name: 'Đà Lạt',
      tagline: 'Sáng săn mây, chiều dạo hồ, tối nghe phố thở.',
      desc: 'Chín điểm trong và quanh thành phố: hồ giữa phố, ga xây 1932, đồi chè trên 1.500 m và đỉnh Langbiang hơn 2.100 m.',
      img: 'images/dalat-dawn.webp',
      imgW: 1600,
      imgH: 1068,
      imgAlt: 'Sương sớm phủ trắng những rặng thông ở Đà Lạt',
      imgFail: 'images/dalat-dawn-alt.webp',
      credit: 'Ảnh: Quang Nguyen Vinh / Pexels',
      href: 'dalat.html',
      meta: ['9 địa danh', 'Đang mở'],
      ready: true
    },
    {
      id: 'vungtau',
      name: 'Vũng Tàu',
      tagline: 'Sóng, hải đăng và những con dốc ven biển.',
      desc: 'Hành trình ven biển đang được chuẩn bị.',
      img: '',
      href: '',
      meta: ['Sắp ra mắt'],
      ready: false
    },
    {
      id: 'hagiang',
      name: 'Hà Giang',
      tagline: 'Đá, mây và những khúc cua.',
      desc: 'Cung đường đèo đang được chuẩn bị.',
      img: '',
      href: '',
      meta: ['Sắp ra mắt'],
      ready: false
    }
  ];

  var grid = document.getElementById('placeGrid');
  if (!grid) return;

  var PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg>';

  var soonRow = null;

  DESTINATIONS.forEach(function (d) {
    var el;

    if (d.ready) {
      /* ---- Thẻ chính: ảnh bìa lớn ---- */
      el = document.createElement('a');
      el.className = 'place-card is-main';
      el.href = d.href;
      el.innerHTML =
        '<div class="place-media">' +
          '<img src="' + d.img + '" alt="' + d.imgAlt + '" width="' + d.imgW + '" height="' + d.imgH + '" ' +
          'fetchpriority="high" decoding="async" ' +
          'onerror="this.onerror=null;this.src=\'' + d.imgFail + '\'">' +
        '</div>' +
        '<div class="place-body">' +
          '<span class="place-num">01</span>' +
          '<h3>' + d.name + '</h3>' +
          '<p class="place-tagline">' + d.tagline + '</p>' +
          '<p class="place-desc">' + d.desc + '</p>' +
          '<div class="place-meta">' +
            d.meta.map(function (m) { return '<span>' + m + '</span>'; }).join('') +
          '</div>' +
          '<span class="place-cta">Vào hành trình →</span>' +
          '<span class="place-credit">' + d.credit + '</span>' +
        '</div>';
      grid.appendChild(el);
    } else {
      /* ---- Sắp ra mắt: thẻ ngang gọn ---- */
      if (!soonRow) {
        soonRow = document.createElement('div');
        soonRow.className = 'soon-row';
        grid.appendChild(soonRow);
      }
      var mini = document.createElement('div');
      mini.className = 'place-soon';
      mini.setAttribute('aria-disabled', 'true');
      mini.innerHTML =
        '<span class="soon-ico" aria-hidden="true">' + PIN + '</span>' +
        '<div class="soon-txt">' +
          '<h4>' + d.name + '</h4>' +
          '<p class="soon-tag">' + d.tagline + '</p>' +
        '</div>' +
        '<span class="soon-flag">Sắp ra mắt</span>';
      soonRow.appendChild(mini);
    }
  });

  /* Hiện dần khi cuộn tới (nhẹ, không ảnh hưởng gì nếu trình duyệt cũ) */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    grid.querySelectorAll('.place-card').forEach(function (c) {
      c.classList.add('reveal');
      io.observe(c);
    });
  }
})();
