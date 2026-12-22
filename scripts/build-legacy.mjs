// Chuẩn hóa dữ liệu 4 vùng cũ (nhánh main của DaoViet) sang một lược đồ chung.
import vm from 'node:vm'; import fs from 'node:fs';
const L = (f) => { const ctx = {console}; ctx.window = ctx; ctx.globalThis = ctx; ctx.self = ctx; vm.createContext(ctx); vm.runInContext(fs.readFileSync('data-src/legacy/'+f+'.js','utf8'), ctx); return ctx; };
const out = []; const dl = []; const trDict = {};
const okCoord = (c) => c && typeof c.latitude === 'number' && typeof c.longitude === 'number' && c.verification && ['source-backed','verified'].includes(c.verification.status);
const credit = (c, file, alt, caption, w, h) => ({ file, alt, caption, author: c.author, workTitle: c.workTitle, sourceUrl: c.sourceUrl, sourceLabel: c.sourceLabel || 'Wikimedia Commons', license: c.license, licenseUrl: c.licenseUrl, modification: c.modification, w, h });
// Đà Lạt
const dal = L('dalat');
for (const d of dal.DA_LAT_DETAILS) {
  const imgs = [];
  if (d.image) imgs.push(credit(d.imageCredit || {}, d.image, d.imageAlt, d.imageCaption, d.imageWidth, d.imageHeight));
  if (d.secondaryImage) imgs.push(credit(d.secondaryImageCredit || {}, d.secondaryImage, d.secondaryImageAlt, d.secondaryImageCaption, d.secondaryImageWidth, d.secondaryImageHeight));
  const srcSec = (d.sections || []).find((s) => s.kind === 'sources');
  const c = d.location && d.location.coordinates;
  out.push({ id: d.id, region: 'da-lat', name: d.name, groups: d.groups, interests: d.interests, tagline: d.subtitle, reason: d.recommendationReason,
    intro: d.lead, experiences: d.experienceNote ? [d.experienceNote] : [], facts: d.facts || [], sections: (d.sections || []).filter((s) => s.kind !== 'sources').map((s) => ({ title: s.title, text: s.text })),
    coord: okCoord(c) ? { lat: c.latitude, lng: c.longitude, type: c.pointType, note: c.verification.note } : null,
    images: imgs.filter((i) => i.file), sources: ((srcSec && srcSec.sources) || []).map((s) => ({ label: s.label, publisher: s.publisher, url: s.url })), mapsQuery: d.name + ', Đà Lạt, Việt Nam' });
}
const mods = [['vung-tau','DAO_VIET_VUNG_TAU','VUNG_TAU_DATA','vung-tau'],['ha-giang','DAO_VIET_HA_GIANG','HA_GIANG_DATA','ha-giang'],['phan-thiet','DAO_VIET_PHAN_THIET','PHAN_THIET_DATA','phan-thiet']];
for (const [f, k, dk, region] of mods) {
  const D = L(f)[k][dk]; const srcMap = Object.fromEntries((D.sources || []).map((s) => [s.id, s]));
  for (const p of D.places) {
    const c = p.location && p.location.coordinates; const pi = p.practicalInfo || {}; const ct = p.content || {};
    const imgs = (p.media || []).map((m) => ({ file: m.file, alt: m.alt, caption: m.note, author: m.author, workTitle: m.workTitle, sourceUrl: m.sourceUrl, sourceLabel: m.sourceLabel || 'Wikimedia Commons', license: m.license, licenseUrl: m.licenseUrl, modification: m.modification, w: m.width, h: m.height }));
    const sources = (p.sources || []).map((id) => srcMap[id]).filter(Boolean).map((s) => ({ label: s.title, publisher: s.publisher, url: s.url }));
    out.push({ id: p.id, region, name: p.name, groups: p.groupIds, interests: p.interests || [], reason: p.recommendationReason, intro: ct.introduction, distinct: ct.distinctiveness,
      experiences: ct.experiences || [], prep: ct.preparation || [], facts: (p.facts || []).map((x) => x.text), durationText: pi.suggestedDuration && pi.suggestedDuration.text,
      safety: (pi.safetyNotes || []).map((x) => x.text), access: (pi.accessibility || []).map((x) => x.text),
      coord: okCoord(c) ? { lat: c.latitude, lng: c.longitude, type: c.pointType, note: c.verification.note } : null,
      images: imgs.filter((i) => i.file), sources, mapsQuery: p.mapsSearch && p.mapsSearch.query });
  }
}
fs.writeFileSync('data-src/legacy.json', JSON.stringify(out, null, 1));
const files = new Set(); out.forEach((p) => p.images.forEach((i) => files.add(i.file)));
fs.writeFileSync('/tmp/legacy-files.txt', [...files].join('\n'));
// từ điển bản dịch: câu tiếng Việt -> bản dịch
const pc = L('place-content').DV_PLACE_CONTENT; const langs = { en: {}, 'zh-Hans': {}, ko: {}, ja: {} };
for (const id of Object.keys(pc)) for (const lg in langs) Object.assign(langs[lg], pc[id][lg] || {});
fs.mkdirSync('public/data/tr', { recursive: true });
for (const lg in langs) fs.writeFileSync(`public/data/tr/place-${lg === 'zh-Hans' ? 'zh' : lg}.json`, JSON.stringify(langs[lg]));
console.log('places', out.length, 'files', files.size, 'withCoord', out.filter((p) => p.coord).length, 'noImg', out.filter((p) => !p.images.length).map((p) => p.id));
console.log(Object.keys(langs).map((l) => l + ':' + Object.keys(langs[l]).length));
