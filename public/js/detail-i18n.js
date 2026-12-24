/* Trang chi tiết địa danh: bản dịch ngắn đã được biên tập (data/international-guide.js).
 *
 * Nội dung dài (trải nghiệm, chuẩn bị, nguồn) vẫn là bản gốc tiếng Việt — khối này
 * nói rõ điều đó thay vì để người đọc tưởng cả trang đã được dịch.
 */
(() => {
  'use strict';

  const ID = 'dv-detail-translation';


  /* Tên địa danh: H1 mang bản dịch, tên tiếng Việt giữ ngay dưới để đối chiếu.
     Tên gốc được nhớ lại để trả về khi người đọc chọn tiếng Việt. */
  const nameOrigin = { vi: null };

  /* Trang Vũng Tàu có thêm một khối lỗi (ẩn) cũng chứa <h1>; luôn chọn tiêu đề
     đang hiển thị để không chèn bản dịch vào khối ẩn. */
  function placeHeading() {
    const list = [...document.querySelectorAll('h1')];
    return list.find((h) => !h.closest('[hidden]') && (h.textContent || '').trim()) || null;
  }

  function addNameLine(lang, text) {
    const heading = placeHeading();
    if (!heading || !heading.parentNode) return;
    const existing = document.getElementById('dv-name-translation');
    if (!text) {
      if (existing) existing.remove();
      return;
    }
    let line = existing;
    if (!line) {
      line = document.createElement('p');
      line.id = 'dv-name-translation';
      line.className = 'dv-detail-name-translation';
      heading.after(line);
    }
    line.lang = lang;
    line.textContent = text;
  }

  function setHeading(lang, originalName, translatedName) {
    const heading = placeHeading();
    if (!heading) return;
    if (nameOrigin.vi === null) nameOrigin.vi = (heading.textContent || '').trim();
    const vi = nameOrigin.vi;
    if (!vi) return;
    if (lang === 'vi' || !translatedName || translatedName === vi) {
      heading.textContent = vi;
      addNameLine(lang, null);
      setTitle(vi);
      return;
    }
    heading.textContent = translatedName;
    addNameLine('vi', vi);
    setTitle(translatedName);
  }

  /* <title> đang là "<Tên tiếng Việt> — <Vùng> | Dạo Việt"; đổi phần tên sang
     bản dịch, giữ nguyên phần vùng và hậu tố thương hiệu. */
  function setTitle(name) {
    const title = document.title;
    const at = title.indexOf(' — ');
    if (at <= 0) return;
    if (title.slice(0, at) === name) return;
    const head = (nameOrigin.vi || '').trim();
    if (head && title.slice(0, at) !== head) return;
    document.title = name + title.slice(at);
  }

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
      setHeading(lang, null, null);
      return;
    }

    // Nếu địa danh đã có bản dịch đầy đủ (data/place-content.js) thì không cần
    // khối tóm tắt ngắn nữa — tránh lặp nội dung trên cùng một trang.
    const full = window.DV_PLACE_CONTENT && window.DV_PLACE_CONTENT[placeId] && window.DV_PLACE_CONTENT[placeId][lang];
    if (full) {
      if (existing) existing.remove();
      setHeading(lang, null, entry[lang][0]);
      return;
    }
    setHeading(lang, null, entry[lang][0]);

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
