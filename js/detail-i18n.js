/* Trang chi tiết địa danh: bản dịch ngắn đã được biên tập (data/international-guide.js).
 *
 * Nội dung dài (trải nghiệm, chuẩn bị, nguồn) vẫn là bản gốc tiếng Việt — khối này
 * nói rõ điều đó thay vì để người đọc tưởng cả trang đã được dịch.
 */
(() => {
  'use strict';

  const ID = 'dv-detail-translation';

  function render() {
    const i18n = window.DV_I18N;
    const data = window.DV_INTERNATIONAL;
    if (!i18n || !data || !data.places) return;
    const placeId = document.body.dataset.placeId;
    const entry = placeId && data.places[placeId];
    const host = document.querySelector('#static-intro, .vtd-main, main');
    if (!host) return;

    const existing = document.getElementById(ID);
    const lang = i18n.lang;
    if (lang === 'vi' || !entry || !entry[lang]) {
      if (existing) existing.remove();
      return;
    }

    // Nếu địa danh đã có bản dịch đầy đủ (data/place-content.js) thì không cần
    // khối tóm tắt ngắn nữa — tránh lặp nội dung trên cùng một trang.
    const full = window.DV_PLACE_CONTENT && window.DV_PLACE_CONTENT[placeId] && window.DV_PLACE_CONTENT[placeId][lang];
    if (full) {
      if (existing) existing.remove();
      return;
    }

    const [name, summary, tip] = entry[lang];
    const box = existing || document.createElement('section');
    box.id = ID;
    box.className = 'dv-detail-translation';
    box.lang = lang;
    box.innerHTML = '';

    const h2 = document.createElement('h2');
    h2.textContent = i18n.t('Bản dịch biên tập');
    const para = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = name;
    para.append(strong, document.createTextNode(' — ' + summary));
    const tipP = document.createElement('p');
    tipP.className = 'dv-detail-translation-tip';
    tipP.textContent = tip;
    const note = document.createElement('p');
    note.className = 'dv-detail-translation-note';
    note.textContent = i18n.t('Phần nội dung dài bên dưới là bản gốc tiếng Việt.');
    box.append(h2, para, tipP, note);

    if (!existing) {
      const hero = host.querySelector('.dv-detail-hero');
      if (hero && hero.parentNode) hero.parentNode.insertBefore(box, hero.nextSibling);
      else host.prepend(box);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
  document.addEventListener('dv:language', render);
})();
