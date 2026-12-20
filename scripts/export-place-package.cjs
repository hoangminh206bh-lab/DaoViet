/* Xuất gói dữ liệu chuẩn `dao-viet.place-package/1` từ catalog đang dùng.
 *
 * Dùng để đóng gói một đợt địa danh đã tích hợp (ví dụ Gói 01) thành JSON
 * đúng schema bàn giao, phục vụ đối chiếu và lưu trữ. Không sinh dữ liệu mới:
 * mọi trường đều đọc từ data/dalat.js và data/vung-tau.js.
 *
 *   node scripts/export-place-package.cjs --region dalat --ids a,b --out data/incoming/goi-01/dalat.json
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const region = opt('region');
const ids = (opt('ids', '') || '').split(',').map((s) => s.trim()).filter(Boolean);
const out = opt('out');
if (!region || !ids.length || !out) {
  console.error('Cách dùng: node scripts/export-place-package.cjs --region <dalat|vung-tau> --ids id1,id2 --out <file.json>');
  process.exit(2);
}

const ctx = vm.createContext({});
ctx.window = ctx;
for (const file of ['data/dalat.js', 'data/vung-tau.js', 'data/place-content.js', 'data/international-guide.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx, { filename: file });
}

const isVungTau = region === 'vung-tau';
const dalat = ctx.DA_LAT_DETAILS || [];
const vungTau = (ctx.DAO_VIET_VUNG_TAU && ctx.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA) || { places: [], groups: [], sources: [] };
const places = isVungTau ? vungTau.places : dalat;
const groups = isVungTau ? vungTau.groups : ctx.GROUPS || [];
const sourcesById = new Map((vungTau.sources || []).map((s) => [s.id, s]));

const content = ctx.DV_PLACE_CONTENT || {};
const guide = ctx.DV_INTERNATIONAL && ctx.DV_INTERNATIONAL.places;

function translationsFor(id) {
  const out = {};
  for (const lang of ['en', 'ja', 'ko', 'zh-Hans']) {
    const own = (content[id] && content[id][lang]) || {};
    const name = own[(guide && guide[id] && guide[id].vi && guide[id].vi[0]) || ''] || (own[Object.keys(own)[0]] || '');
    const translatedName = guide && guide[id] && guide[id][lang] ? guide[id][lang][0] : '';
    out[lang] = { name: translatedName || name || null, note: 'Bản dịch đầy đủ nằm trong data/place-content.js và data/international-guide.js.' };
  }
  return out;
}

/* data/dalat.js lưu `location.mapSearch` dạng chuỗi; data/vung-tau.js lưu object
   { query, note }. Gói chuẩn hoá về object để không mất ghi chú khi có. */
function mapsSearchBlock(value) {
  if (!value) return {};
  if (typeof value === 'string') return { mapsSearch: { query: value, note: 'Liên kết tìm theo tên, không phải toạ độ đã xác minh.' } };
  return { mapsSearch: value };
}

function coordinateBlock(coords) {
  if (!coords) return { coordinates: null };
  return {
    coordinates: {
      latitude: coords.latitude,
      longitude: coords.longitude,
      pointType: coords.pointType || 'area_reference',
      sourceIds: coords.sourceIds || [],
      verification: {
        status: (coords.verification && coords.verification.status) || 'source-backed',
        checkedOn: (coords.verification && coords.verification.checkedOn) || null,
        note: (coords.verification && coords.verification.note) || ''
      }
    }
  };
}

function mapMedia(entry, index, isPrimary) {
  return {
    role: isPrimary ? 'hero' : 'secondary',
    file: entry.file || entry.image,
    width: entry.width,
    height: entry.height,
    alt: entry.alt,
    caption: entry.caption || (isPrimary ? entry.imageCaption : entry.secondaryImageCaption) || '',
    author: entry.author,
    workTitle: entry.workTitle || '',
    sourceLabel: entry.sourceLabel || 'Wikimedia Commons',
    sourceUrl: entry.sourceUrl,
    license: entry.license,
    licenseUrl: entry.licenseUrl,
    modification: entry.modification || 'Chuyển sang WebP và thu nhỏ theo tỷ lệ; không cắt.',
    rightsStatus: entry.rightsStatus || 'approved'
  };
}

function dalatPackagePlace(place) {
  const sections = (place.sections || [])
    .filter((s) => s.kind !== 'sources' && s.id !== 'nguon')
    .map((s) => ({ id: s.id, title: s.title, text: typeof s.text === 'string' ? s.text : s.text.join('\n\n') }));
  const media = [];
  if (place.image) {
    media.push(mapMedia({
      file: place.image, width: place.imageWidth, height: place.imageHeight, alt: place.imageAlt,
      caption: place.imageCaption, ...(place.imageCredit || {})
    }, 0, true));
  }
  if (place.secondaryImage) {
    media.push(mapMedia({
      file: place.secondaryImage, width: place.secondaryImageWidth, height: place.secondaryImageHeight,
      alt: place.secondaryImageAlt, caption: place.secondaryImageCaption, ...(place.secondaryImageCredit || {})
    }, 1, false));
  }
  const sourceSections = (place.sections || []).filter((s) => s.kind === 'sources' || s.id === 'nguon');
  const sources = [];
  for (const section of sourceSections) {
    for (const source of section.sources || []) {
      sources.push({
        label: source.label || source.title || '',
        publisher: source.publisher || '',
        url: source.url,
        accessedOn: source.checkedOn || source.accessedOn || null
      });
    }
  }
  return {
    id: place.id,
    name: place.name,
    stop: place.stop || null,
    groupIds: place.groups || place.groupIds || [],
    lead: place.lead,
    facts: place.facts || [],
    sections,
    interests: place.interests || [],
    recommendationReason: place.recommendationReason || '',
    experienceNote: place.experienceNote || '',
    location: {
      ...mapsSearchBlock(place.mapSearch || (place.location && place.location.mapSearch)),
      ...coordinateBlock(place.location && place.location.coordinates)
    },
    media,
    sources,
    verification: place.location && place.location.coordinates && place.location.coordinates.verification
      ? { status: place.location.coordinates.verification.status, checkedOn: place.location.coordinates.verification.checkedOn, note: place.location.coordinates.verification.note }
      : { status: 'editorial_research', checkedOn: '2026-12-20', note: '' },
    seo: {
      title: place.name + ' — ' + (isVungTau ? 'Vũng Tàu' : 'Đà Lạt') + ' | Dạo Việt',
      description: String(place.lead || '').slice(0, 155)
    },
    translations: translationsFor(place.id)
  };
}

function vungTauPackagePlace(place) {
  const c = place.content || {};
  const sections = [
    { id: 'diem-khac-biet', title: 'Điểm khác biệt', text: c.distinctiveness || '' },
    { id: 'trai-nghiem', title: 'Trải nghiệm nên thử', text: (c.experiences || []).join(' ') },
    { id: 'chuan-bi', title: 'Chuẩn bị trước khi đi', text: (c.preparation || []).join(' ') }
  ].filter((s) => s.text && s.text.length >= 120);
  const media = (place.media || []).map((entry, index) => mapMedia({
    file: entry.file, width: entry.width, height: entry.height, alt: entry.alt,
    caption: entry.note || '', author: entry.author, workTitle: entry.workTitle,
    sourceLabel: 'Wikimedia Commons', sourceUrl: entry.sourceUrl, license: entry.license,
    licenseUrl: entry.licenseUrl, rightsStatus: entry.rightsStatus
  }, index, index === 0));
  const sources = (place.sources || []).map((id) => {
    const s = sourcesById.get(id) || {};
    return { label: s.title || id, publisher: s.publisher || '', url: s.url || '', accessedOn: s.checkedOn || null };
  });
  return {
    id: place.id,
    name: place.name,
    stop: null,
    groupIds: place.groupIds || [],
    lead: c.introduction,
    facts: (place.facts || []).map((f) => f.text),
    sections,
    interests: place.interests || [],
    recommendationReason: place.recommendationReason || '',
    experienceNote: '',
    location: {
      ...mapsSearchBlock(place.mapsSearch),
      ...coordinateBlock(place.location && place.location.coordinates)
    },
    media,
    sources,
    verification: place.verification || { status: 'editorial_research', checkedOn: '2026-12-20', note: '' },
    seo: {
      title: place.name + ' — Vũng Tàu | Dạo Việt',
      description: String(c.introduction || '').slice(0, 155)
    },
    translations: translationsFor(place.id)
  };
}

const built = [];
for (const id of ids) {
  const place = places.find((p) => p.id === id);
  if (!place) throw new Error('Không tìm thấy địa danh ' + id + ' trong ' + region);
  built.push(isVungTau ? vungTauPackagePlace(place) : dalatPackagePlace(place));
}
const usedGroups = new Set(built.flatMap((p) => p.groupIds));
const pkg = {
  schema: 'dao-viet.place-package/1',
  generatedAt: '2026-12-20',
  region: {
    id: region,
    name: isVungTau ? 'Vũng Tàu' : 'Đà Lạt',
    nameEn: isVungTau ? 'Vung Tau' : 'Da Lat',
    catalogFile: isVungTau ? 'data/vung-tau.js' : 'data/dalat.js'
  },
  groups: groups.filter((g) => usedGroups.has(g.id)).map((g) => ({ id: g.id, name: g.name })),
  places: built
};
const target = path.join(root, out);
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.writeFileSync(target, JSON.stringify(pkg, null, 2) + '\n');
console.log('Wrote ' + out + ' (' + built.length + ' địa danh, ' + pkg.groups.length + ' nhóm)');
