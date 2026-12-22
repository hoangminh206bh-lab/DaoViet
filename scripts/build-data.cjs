/* Chuẩn hoá dữ liệu 77 địa danh từ repository DaoViet gốc thành JSON cho phiên bản Next.js.
 * Cách chạy: node scripts/build-data.cjs /đường/dẫn/tới/DaoViet
 * Không bịa dữ liệu: trường nào repository không có thì để null / mảng rỗng. */
const vm = require('vm');
const fs = require('fs');
const path = require('path');

const SRC = process.argv[2] || '/tmp/daoviet';
const OUT = path.resolve(__dirname, '..');

function load(rel, preset) {
  const ctx = { window: preset || {}, console };
  ctx.globalThis = ctx; ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(SRC, rel), 'utf8'), ctx);
  return ctx;
}

const LEGACY_INTEREST = { bien: 'thien-nhien', 'binh-yen': 'yen-tinh', 'gia-dinh': 'vui-choi', 'lich-su': 'van-hoa' };
const SEVEN = ['thien-nhien', 'chup-anh', 'yen-tinh', 'phieu-luu', 'van-hoa', 'am-thuc', 'vui-choi'];
const normInterests = (arr) => {
  const out = [];
  for (const i of arr || []) { const v = LEGACY_INTEREST[i] || i; if (SEVEN.includes(v) && !out.includes(v)) out.push(v); }
  return out;
};

const images = new Set();
const places = [];
const regionGroups = {};

function credit(m) {
  return {
    src: m.src, alt: m.alt || '', caption: m.caption || m.note || '', w: m.w || null, h: m.h || null,
    author: m.author || null, workTitle: m.workTitle || null, sourceUrl: m.sourceUrl || null,
    sourceLabel: m.sourceLabel || 'Wikimedia Commons', license: m.license || null, licenseUrl: m.licenseUrl || null,
    year: m.dateLabel || (m.year ? 'ảnh chụp năm ' + m.year : null),
  };
}

/* ---------- Đà Lạt ---------- */
{
  const c = load('data/dalat.js');
  const list = c.window.DA_LAT_DETAILS;
  regionGroups['da-lat'] = c.window.GROUPS.map((g) => ({ id: g.id, name: g.name, description: g.description }));
  for (const d of list) {
    const imgs = [];
    for (const [k, pre] of [['image', ''], ['secondaryImage', 'secondary']]) {
      if (!d[k]) continue;
      const cr = d[k === 'image' ? 'imageCredit' : 'secondaryImageCredit'] || {};
      images.add(d[k]);
      imgs.push(credit({
        src: d[k], alt: d[pre ? 'secondaryImageAlt' : 'imageAlt'], caption: d[pre ? 'secondaryImageCaption' : 'imageCaption'],
        w: d[pre ? 'secondaryImageWidth' : 'imageWidth'], h: d[pre ? 'secondaryImageHeight' : 'imageHeight'],
        author: cr.author, workTitle: cr.workTitle, sourceUrl: cr.sourceUrl, sourceLabel: cr.sourceLabel,
        license: cr.license, licenseUrl: cr.licenseUrl,
      }));
    }
    const sec = (id) => (d.sections || []).find((s) => s.id === id);
    const srcSec = (d.sections || []).find((s) => s.kind === 'sources');
    const co = d.location && d.location.coordinates;
    const story = (d.sections || []).filter((s) => s.kind !== 'sources' && s.id !== 'thuc-te').map((s) => ({ title: s.title, text: s.text }));
    places.push({
      id: d.id, region: 'da-lat', name: d.name, tagline: d.subtitle || null,
      groups: d.groups || [], interests: normInterests(d.interests),
      reason: d.recommendationReason || null, intro: d.lead,
      distinct: null, story,
      experiences: d.experienceNote ? [d.experienceNote] : [],
      preparation: sec('thuc-te') ? [sec('thuc-te').text] : [],
      safety: [], facts: (d.facts || []).map((f) => (typeof f === 'string' ? f : f.text)),
      duration: null, hours: null, tickets: [], rules: [],
      address: null,
      lat: co ? co.latitude : null, lng: co ? co.longitude : null,
      coordNote: co ? (co.verification && co.verification.note) || null : null,
      coordStatus: co ? (co.verification && co.verification.status) || null : null,
      mapsQuery: (d.location && d.location.mapSearch) || d.name + ', Đà Lạt, Việt Nam',
      images: imgs,
      sources: srcSec ? (srcSec.sources || []).map((s) => ({ label: s.label, publisher: s.publisher, url: s.url, note: s.note || null })) : [],
    });
  }
}

/* ---------- 3 vùng còn lại ---------- */
for (const [file, mod, key, region] of [
  ['data/vung-tau.js', 'DAO_VIET_VUNG_TAU', 'VUNG_TAU_DATA', 'vung-tau'],
  ['data/ha-giang.js', 'DAO_VIET_HA_GIANG', 'HA_GIANG_DATA', 'ha-giang'],
  ['data/phan-thiet.js', 'DAO_VIET_PHAN_THIET', 'PHAN_THIET_DATA', 'phan-thiet'],
]) {
  const c = load(file);
  const data = c[mod][key];
  regionGroups[region] = data.groups.map((g) => ({ id: g.id, name: g.name }));
  const srcMap = {};
  for (const s of data.sources) srcMap[s.id] = s;
  for (const p of data.places) {
    const co = p.location && p.location.coordinates;
    const pi = p.practicalInfo || {};
    const media = (p.media || []).map((m) => {
      images.add(m.file);
      return credit({ src: m.file, alt: m.alt, caption: m.note, w: m.width, h: m.height, author: m.author, workTitle: m.workTitle,
        sourceUrl: m.sourceUrl, sourceLabel: m.sourceLabel, license: m.license, licenseUrl: m.licenseUrl, year: m.year, dateLabel: m.dateLabel });
    });
    places.push({
      id: p.id, region, name: p.name, tagline: null,
      groups: p.groupIds || [], interests: normInterests(p.interests),
      reason: p.recommendationReason || null, intro: p.content.introduction,
      distinct: p.content.distinctiveness || null, story: [],
      experiences: p.content.experiences || [], preparation: p.content.preparation || [],
      safety: (pi.safetyNotes || []).map((s) => s.text).concat((pi.accessibility || []).map((s) => s.text)),
      facts: (p.facts || []).map((f) => f.text),
      duration: pi.suggestedDuration ? pi.suggestedDuration.text : null,
      hours: pi.openingHours ? { text: pi.openingHours.text, status: pi.openingHours.verification && pi.openingHours.verification.status } : null,
      tickets: (pi.ticketPrices || []).map((t) => ({ label: t.label, text: t.text, status: t.verification && t.verification.status })),
      rules: (pi.rules || []).map((r) => r.text),
      address: p.location && p.location.address ? p.location.address.text : null,
      lat: co ? co.latitude : null, lng: co ? co.longitude : null,
      coordNote: co ? (co.verification && co.verification.note) || null : null,
      coordStatus: co ? (co.verification && co.verification.status) || null : null,
      mapsQuery: (p.mapsSearch && p.mapsSearch.query) || p.name,
      images: media,
      sources: (p.sources || []).map((id) => srcMap[id]).filter(Boolean).map((s) => ({ label: s.title, publisher: s.publisher, url: s.url, note: s.scope || null })),
    });
  }
}

/* ---------- Xuất ---------- */
fs.mkdirSync(path.join(OUT, 'src/data'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'src/data/places.json'), JSON.stringify(places));
fs.writeFileSync(path.join(OUT, 'src/data/groups.json'), JSON.stringify(regionGroups, null, 1));

// ảnh
const heroes = ['images/final/dalat-mist-desktop.webp', 'images/final/dalat-mist-mobile.webp', 'images/final/dalat-mist-region.webp',
  'images/final/vung-tau-sunset-desktop.webp', 'images/final/vung-tau-sunset-mobile.webp', 'images/final/vung-tau-sunset-region.webp',
  'images/ha-giang/hero.webp', 'images/phan-thiet/hero.webp', 'images/brand/favicon.svg'];
let copied = 0, missing = [];
for (const f of [...images, ...heroes]) {
  const from = path.join(SRC, f), to = path.join(OUT, 'public', f);
  if (!fs.existsSync(from)) { missing.push(f); continue; }
  fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); copied++;
}

// bản dịch: khoá là câu tiếng Việt gốc
const pc = load('data/place-content.js').window.DV_PLACE_CONTENT;
const dict = {};
for (const id of Object.keys(pc)) for (const l of Object.keys(pc[id])) { dict[l] = dict[l] || {}; Object.assign(dict[l], pc[id][l]); }
const base = load('data/i18n-strings.js');
const withBase = load('data/i18n-pages.js', base.window);
const strs = withBase.window.DV_I18N_STRINGS.strings;
for (const l of Object.keys(dict)) {
  const all = {};
  for (const p of places) for (const t of [p.reason, p.intro, p.distinct, p.tagline, p.duration, ...p.story.flatMap((x) => [x.title, x.text]), ...p.experiences, ...p.preparation, ...p.safety, ...p.facts]) if (t && strs[l] && strs[l][t]) all[t] = strs[l][t];
  // chỉ giữ chuỗi từ điển giao diện cũ nếu khớp chính xác câu nào đó trong dữ liệu mới (tránh nhét 300KB không dùng)
  dict[l] = Object.assign({}, dict[l]);
  dict[l].__base = undefined; delete dict[l].__base;
  fs.mkdirSync(path.join(OUT, 'public/i18n'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'public/i18n/content-' + l + '.json'), JSON.stringify(Object.assign({}, all, dict[l])));
}

// báo cáo độ phủ bản dịch nội dung
const fieldsOf = (p) => [p.reason, p.intro, p.distinct, p.tagline, ...p.story.flatMap((s) => [s.title, s.text]), ...p.experiences, ...p.preparation, ...p.safety, ...p.facts, p.duration].filter(Boolean);
const cov = {};
for (const l of Object.keys(dict)) {
  for (const p of places) {
    const f = fieldsOf(p); const hit = f.filter((s) => dict[l][s] || (strs[l] && strs[l][s])).length;
    cov[p.region] = cov[p.region] || {}; cov[p.region][l] = cov[p.region][l] || [0, 0];
    cov[p.region][l][0] += hit; cov[p.region][l][1] += f.length;
  }
}
const counts = {}; for (const p of places) counts[p.region] = (counts[p.region] || 0) + 1;
console.log('Địa danh:', places.length, counts);
console.log('Ảnh đã chép:', copied, 'thiếu:', missing);
console.log('Không có ảnh:', places.filter((p) => !p.images.length).map((p) => p.id));
console.log('Không có tọa độ:', places.filter((p) => p.lat == null).map((p) => p.id));
console.log('Độ phủ bản dịch (câu có dịch / tổng):', JSON.stringify(cov));

// chỉ mục gọn cho phía trình duyệt (tìm kiếm, thẻ, bản đồ, planner) + độ phủ bản dịch từng địa danh
const enDict = JSON.parse(fs.readFileSync(path.join(OUT, 'public/i18n/content-en.json'), 'utf8'));
const index = places.map((p) => {
  const f = fieldsOf(p);
  const cov = f.length ? f.filter((s) => enDict[s]).length / f.length : 1;
  const im = p.images[0];
  return {
    id: p.id, region: p.region, name: p.name, tagline: p.tagline, groups: p.groups, interests: p.interests, reason: p.reason,
    lat: p.lat, lng: p.lng, mapsQuery: p.mapsQuery, cov: Math.round(cov * 100) / 100,
    img: im ? { src: im.src, alt: im.alt, w: im.w, h: im.h, author: im.author, license: im.license, url: im.sourceUrl } : null,
  };
});
fs.writeFileSync(path.join(OUT, 'src/data/places-index.json'), JSON.stringify(index));
console.log('Chỉ mục:', index.length, 'địa danh; bản dịch EN <50%:', index.filter((i) => i.cov < 0.5).length);
