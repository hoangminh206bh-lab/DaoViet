/* Nhập dữ liệu 77 địa danh từ repo Dạo Việt (nhánh main) vào schema thống nhất.
   Dùng: LEGACY_DIR=/tmp/dv node scripts/import-legacy.cjs
   Không ghi vào repo gốc; chỉ đọc. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const SRC = process.env.LEGACY_DIR || '/tmp/dv';
const OUT = path.join(__dirname, '..', 'src', 'data', 'generated');
const PUB = path.join(__dirname, '..', 'public', 'img');
fs.mkdirSync(OUT, { recursive: true });

function loadWin(f) {
  const w = {};
  vm.runInContext(fs.readFileSync(path.join(SRC, f), 'utf8'), vm.createContext({ window: w, console, Intl }));
  return w;
}
const dalat = loadWin('data/dalat.js');
const pc = loadWin('data/place-content.js').DV_PLACE_CONTENT;
const ig = loadWin('data/international-guide.js').DV_INTERNATIONAL;
const mods = {
  'vung-tau': require(path.join(SRC, 'data/vung-tau.js')).VUNG_TAU_DATA,
  'ha-giang': require(path.join(SRC, 'data/ha-giang.js')).HA_GIANG_DATA,
  'phan-thiet': require(path.join(SRC, 'data/phan-thiet.js')).PHAN_THIET_DATA,
};
const MUI_NE = new Set(['mui-ne', 'bau-trang', 'doi-cat-bay', 'suoi-tien-mui-ne', 'lang-chai-mui-ne']);
const copied = new Set();
function img(rel) {
  if (!rel) return null;
  const from = path.join(SRC, rel);
  const sub = rel.replace(/^images\//, '');
  const to = path.join(PUB, sub);
  if (!fs.existsSync(from)) return null;
  if (!copied.has(to)) {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
    copied.add(to);
  }
  return sub;
}
function parseMinutes(text) {
  if (!text) return null;
  const t = text.toLowerCase();
  let m = t.match(/(\d+(?:[.,]\d+)?)\s*[–-]\s*(\d+(?:[.,]\d+)?)\s*(giờ|phút|tiếng)/);
  if (m) { const hi = parseFloat(m[2].replace(',', '.')); return Math.round(m[3] === 'phút' ? hi : hi * 60); }
  m = t.match(/(\d+(?:[.,]\d+)?)\s*(giờ|phút|tiếng)/);
  if (m) { const v = parseFloat(m[1].replace(',', '.')); return Math.round(m[2] === 'phút' ? v : v * 60); }
  return null;
}
const places = [];
const regionGroups = {};
function addGroups(rid, groups) {
  regionGroups[rid] = regionGroups[rid] || [];
  for (const g of groups) if (!regionGroups[rid].find((x) => x.id === g.id)) regionGroups[rid].push({ id: g.id, name: g.name });
}
function trOf(id) {
  const out = {};
  const igp = ig.places[id];
  if (igp) for (const l of Object.keys(igp)) out[l] = { name: igp[l][0], s: igp[l][1], tip: igp[l][2] };
  return { ui: out, map: pc[id] || null };
}
const srcSeen = {};

// ---- Đà Lạt
addGroups('da-lat', dalat.GROUPS);
for (const p of dalat.DA_LAT_DETAILS) {
  const c = p.location && p.location.coordinates;
  const hasC = c && typeof c.latitude === 'number';
  const sections = (p.sections || []).filter((s) => s.kind !== 'sources');
  const srcSec = (p.sections || []).find((s) => s.kind === 'sources');
  const ic = p.imageCredit || {};
  const gallery = [];
  if (p.secondaryImage) {
    const f = img(p.secondaryImage); const sc = p.secondaryImageCredit || {};
    if (f) gallery.push({ file: f, w: p.secondaryImageWidth, h: p.secondaryImageHeight, alt: p.secondaryImageAlt, caption: p.secondaryImageCaption, author: sc.author, sourceUrl: sc.sourceUrl, license: sc.license, licenseUrl: sc.licenseUrl, modification: sc.modification });
  }
  const f0 = img(p.image);
  places.push({
    id: p.id, region: 'da-lat', name: p.name, group: p.groups[0], groups: p.groups, interests: p.interests || [],
    kicker: p.category, subtitle: p.subtitle, intro: p.lead, special: p.recommendationReason,
    experiences: p.experienceNote ? [p.experienceNote] : [], facts: p.facts || [],
    sections: sections.map((s) => ({ title: s.title, text: s.text })),
    notes: [], durationMin: null, durationText: null, ticket: null, hours: null,
    coords: hasC ? { lat: c.latitude, lng: c.longitude, type: c.pointType, status: (c.verification && c.verification.status) || 'source-backed' } : null,
    mapsQuery: (c && c.mapSearch) || p.name + ', Đà Lạt',
    image: f0 ? { file: f0, w: p.imageWidth, h: p.imageHeight, alt: p.imageAlt, caption: p.imageCaption, author: ic.author, sourceUrl: ic.sourceUrl, license: ic.license, licenseUrl: ic.licenseUrl, modification: ic.modification, rights: 'approved' } : null,
    gallery,
    sources: srcSec ? srcSec.sources.map((s) => ({ label: s.label, publisher: s.publisher, url: s.url })) : [],
    legacy: true, tr: trOf(p.id),
  });
}
// ---- Vũng Tàu, Hà Giang, Phan Thiết (+ Mũi Né)
for (const [rid, D] of Object.entries(mods)) {
  const srcMap = Object.fromEntries((D.sources || []).map((s) => [s.id, s]));
  for (const p of D.places) {
    const region = rid === 'phan-thiet' && MUI_NE.has(p.id) ? 'mui-ne' : rid;
    const c = p.location && p.location.coordinates;
    const hasC = c && typeof c.latitude === 'number';
    const ct = p.content || {};
    const pi = p.practicalInfo || {};
    const media = (p.media || []).filter((m) => m.rightsStatus === 'approved' || !m.rightsStatus);
    const mk = (m) => { const f = img(m.file); return f ? { file: f, w: m.width, h: m.height, alt: m.alt, caption: m.note, author: m.author, sourceUrl: m.sourceUrl, license: m.license, licenseUrl: m.licenseUrl, modification: m.modification, rights: m.rightsStatus || 'approved' } : null; };
    const imgs = media.map(mk).filter(Boolean);
    const sourceIds = new Set([...(p.sources || [])]);
    const notes = [].concat(ct.preparation || [], (pi.safetyNotes || []).map((x) => x.text), (pi.accessibility || []).map((x) => x.text), (pi.rules || []).filter((x) => x.kind === 'source_fact').map((x) => x.text));
    const tk = (pi.ticketPrices || [])[0];
    const dur = pi.suggestedDuration && pi.suggestedDuration.text;
    addGroups(region, D.groups.filter((g) => (p.groupIds || []).includes(g.id)));
    places.push({
      id: p.id, region, name: p.name, group: p.groupIds[0], groups: p.groupIds, interests: p.interests || [],
      kicker: null, subtitle: null, intro: ct.introduction, special: ct.distinctiveness || p.recommendationReason,
      experiences: ct.experiences || [], facts: (p.facts || []).map((f) => f.text), sections: [],
      notes, durationMin: parseMinutes(dur), durationText: dur || null,
      ticket: tk ? { text: tk.text, amount: typeof tk.amount === 'number' ? tk.amount : null } : null,
      hours: pi.openingHours ? pi.openingHours.text : null,
      coords: hasC ? { lat: c.latitude, lng: c.longitude, type: c.pointType, status: (c.verification && c.verification.status) || 'source-backed' } : null,
      mapsQuery: (p.mapsSearch && p.mapsSearch.query) || p.name,
      image: imgs[0] || null, gallery: imgs.slice(1),
      sources: [...sourceIds].map((id) => srcMap[id]).filter(Boolean).map((s) => ({ label: s.title, publisher: s.publisher, url: s.url })),
      pickText: p.recommendationReason,
      legacy: true, tr: trOf(p.id),
    });
  }
}
// regionGroups: bảo đảm nhóm theo thứ tự xuất hiện; bỏ nhóm không có địa danh
const used = {};
for (const p of places) (used[p.region] = used[p.region] || new Set()).add(p.group);
for (const r of Object.keys(regionGroups)) regionGroups[r] = regionGroups[r].filter((g) => used[r].has(g.id));
const interestSet = new Set(places.flatMap((p) => p.interests));
fs.writeFileSync(path.join(OUT, 'legacy-places.json'), JSON.stringify(places));
fs.writeFileSync(path.join(OUT, 'legacy-groups.json'), JSON.stringify(regionGroups));
const byR = {};
for (const p of places) byR[p.region] = (byR[p.region] || 0) + 1;
console.log('places', places.length, byR, 'images copied', copied.size);
console.log('interests', [...interestSet].join(','));
console.log('noImage', places.filter((p) => !p.image).map((p) => p.id), 'noCoords', places.filter((p) => !p.coords).map((p) => p.id));
console.log('groups', JSON.stringify(regionGroups).slice(0, 900));
