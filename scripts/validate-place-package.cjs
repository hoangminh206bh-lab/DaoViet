/* Kiểm tra một gói địa danh JSON trước khi tích hợp vào website.
 *
 *   node scripts/validate-place-package.cjs data/place-package.example.json
 *   node scripts/validate-place-package.cjs --json <gói>     # in kết quả dạng JSON
 *
 * Script chỉ đọc và báo lỗi; không ghi vào data/ của website. Việc tích hợp
 * (sinh trang chi tiết, thêm vào danh mục, bản dịch, planner) do Arena thực hiện
 * sau khi gói dữ liệu đạt các kiểm tra dưới đây.
 */
const fs = require('fs');
const path = require('path');

const VN_BBOX = { latMin: 8.0, latMax: 23.5, lngMin: 102.0, lngMax: 110.5 };
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/* Chỉ chặn chữ giữ chỗ thật. Các cụm "chưa xác minh / chưa xác nhận" là quy ước
   trung thực của site (nêu rõ điều chưa kiểm chứng kèm cách tự kiểm tra tại chỗ),
   không phải chữ giữ chỗ — 26 địa danh đang dùng cụm này trong facts. */
const PLACEHOLDER = /\b(TODO|TBD|lorem ipsum|điền sau|placeholder)\b/i;
const STATUS_OK = new Set(['source-backed', 'needs-review', 'user-provided']);
/* `attraction` là loại điểm đang dùng cho vị trí tham khảo của chính công trình/khu
   tham quan (25/26 địa danh trong catalog); vẫn không phải cổng hay lối vào. */
const POINT_TYPES = new Set(['entrance', 'area_reference', 'trailhead', 'viewpoint', 'parking', 'pier', 'attraction']);
const REQUIRED_TRANSLATIONS = ['en', 'ja', 'ko', 'zh-Hans'];

function isHttp(value) {
  return typeof value === 'string' && /^https?:\/\/\S+$/i.test(value.trim());
}

function isDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value));
}

function validate(pkg) {
  const errors = [];
  const warnings = [];
  const err = (where, message) => errors.push(where + ': ' + message);
  const warn = (where, message) => warnings.push(where + ': ' + message);

  if (!pkg || typeof pkg !== 'object' || Array.isArray(pkg)) {
    return { errors: ['gói: phải là một object JSON'], warnings };
  }
  if (pkg.schema !== 'dao-viet.place-package/1') {
    err('gói', 'thiếu hoặc sai "schema" (cần "dao-viet.place-package/1")');
  }
  if (!isDate(pkg.generatedAt)) err('gói', '"generatedAt" phải là ngày dạng YYYY-MM-DD');

  const region = pkg.region || {};
  if (!SLUG.test(String(region.id || ''))) err('region.id', 'phải là slug chữ thường, ví dụ "dalat"');
  if (!region.name || String(region.name).trim().length < 2) err('region.name', 'thiếu tên vùng');

  const groupIds = new Set();
  if (!Array.isArray(pkg.groups) || pkg.groups.length === 0) {
    err('groups', 'cần ít nhất một nhóm');
  } else {
    pkg.groups.forEach((group, i) => {
      const where = 'groups[' + i + ']';
      if (!SLUG.test(String(group.id || ''))) err(where + '.id', 'phải là slug chữ thường');
      else if (groupIds.has(group.id)) err(where + '.id', 'trùng id nhóm: ' + group.id);
      groupIds.add(group.id);
      if (!group.name || !String(group.name).trim()) err(where + '.name', 'thiếu tên nhóm');
    });
  }

  if (!Array.isArray(pkg.places) || pkg.places.length === 0) {
    err('places', 'cần ít nhất một địa danh');
    return { errors, warnings };
  }

  const placeIds = new Set();
  pkg.places.forEach((place, i) => {
    const at = 'places[' + i + ']';
    const where = at + (place && place.id ? ' (' + place.id + ')' : '');

    if (!SLUG.test(String(place.id || ''))) err(where + '.id', 'phải là slug chữ thường, không dấu');
    else if (placeIds.has(place.id)) err(where + '.id', 'trùng id địa danh: ' + place.id);
    placeIds.add(place.id);

    if (!place.name || String(place.name).trim().length < 2) err(where + '.name', 'thiếu tên địa danh');

    const lead = String(place.lead || (place.content && place.content.introduction) || '').trim();
    if (lead.length < 40) err(where + '.lead', 'cần câu dẫn ít nhất 40 ký tự');
    if (lead.length > 260) warn(where + '.lead', 'câu dẫn dài hơn 260 ký tự, nên rút gọn');
    if (PLACEHOLDER.test(lead)) err(where + '.lead', 'còn chữ giữ chỗ (TODO/chưa xác minh/…)');

    const groups = place.groupIds || place.groups;
    if (!Array.isArray(groups) || groups.length === 0) {
      err(where + '.groupIds', 'cần ít nhất một nhóm');
    } else {
      groups.forEach((id) => {
        if (!groupIds.has(id)) err(where + '.groupIds', 'nhóm không có trong "groups": ' + id);
      });
    }

    if (!Array.isArray(place.facts) || place.facts.length < 2) {
      err(where + '.facts', 'cần ít nhất hai dòng "Thông tin nhanh"');
    } else if (place.facts.some((f) => PLACEHOLDER.test(String(f)))) {
      err(where + '.facts', 'còn chữ giữ chỗ trong thông tin nhanh');
    }

    const sections = place.sections || (place.content && place.content.experiences) || [];
    if (!Array.isArray(sections) || sections.length === 0) {
      err(where + '.sections', 'cần ít nhất một mục nội dung');
    } else if (Array.isArray(place.sections)) {
      place.sections.forEach((section, j) => {
        if (!section.title || !String(section.title).trim()) err(where + '.sections[' + j + '].title', 'thiếu tiêu đề mục');
        if (String(section.text || '').trim().length < 120) err(where + '.sections[' + j + '].text', 'đoạn văn cần ít nhất 120 ký tự');
        if (PLACEHOLDER.test(String(section.text || ''))) err(where + '.sections[' + j + '].text', 'còn chữ giữ chỗ');
      });
    }

    const coords = ((place.location || {}).coordinates) || place.coordinates;
    const mapsSearch = (place.location || {}).mapsSearch || place.mapsSearch;
    if (!coords && mapsSearch && typeof mapsSearch.query === 'string' && mapsSearch.query.trim()) {
      /* Gói được phép thiếu toạ độ khi chỉ có liên kết tìm theo tên: đúng trường hợp
         tuyến cáp treo Đà Lạt trong Gói 01. Khi đó bắt buộc `mapsSearch` để trang vẫn
         có đường tra cứu, và ghi cảnh báo để người tích hợp biết vẫn còn thiếu pin. */
      warn(where + '.location.coordinates', 'không có toạ độ; dùng mapsSearch theo tên (đã ghi nhận thiếu pin tham khảo)');
    } else if (!coords) {
      err(where + '.location.coordinates', 'thiếu toạ độ');
    } else {
      const lat = Number(coords.latitude);
      const lng = Number(coords.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        err(where + '.location.coordinates', 'latitude/longitude phải là số');
      } else if (lat < VN_BBOX.latMin || lat > VN_BBOX.latMax || lng < VN_BBOX.lngMin || lng > VN_BBOX.lngMax) {
        err(where + '.location.coordinates', 'toạ độ nằm ngoài khung Việt Nam (8–23.5 N, 102–110.5 E)');
      }
      if (coords.pointType && !POINT_TYPES.has(coords.pointType)) {
        err(where + '.location.coordinates.pointType', 'pointType không thuộc danh sách cho phép');
      }
      if (!Array.isArray(coords.sourceIds) || coords.sourceIds.length === 0) {
        warn(where + '.location.coordinates.sourceIds', 'nên ghi nguồn toạ độ (OSM id hoặc tài liệu)');
      }
      const verification = coords.verification || place.verification;
      if (!verification || !STATUS_OK.has(verification.status)) {
        warn(where + '.location.verification', 'nên ghi trạng thái kiểm chứng');
      } else if (!isDate(verification.checkedOn)) {
        err(where + '.location.verification.checkedOn', 'phải là ngày YYYY-MM-DD');
      }
    }

    const media = Array.isArray(place.media) ? place.media : [];
    if (media.length === 0) {
      err(where + '.media', 'cần ít nhất một ảnh');
    } else {
      media.forEach((item, j) => {
        const mAt = where + '.media[' + j + ']';
        if (!item.file || !/^images\/.+\.[a-z0-9]+$/i.test(item.file)) {
          err(mAt + '.file', 'phải là đường dẫn cục bộ trong images/');
        } else if (item.file.includes('..')) {
          err(mAt + '.file', 'không dùng ".." trong đường dẫn ảnh');
        }
        if (!Number(item.width) || !Number(item.height)) err(mAt, 'thiếu width/height của ảnh');
        if (!item.alt || String(item.alt).trim().length < 20) err(mAt + '.alt', 'cần alt ít nhất 20 ký tự');
        if (item.rightsStatus !== 'approved') {
          err(mAt + '.rightsStatus', 'chỉ nhận ảnh đã duyệt quyền ("approved")');
        }
        for (const key of ['author', 'workTitle', 'sourceLabel', 'license']) {
          if (!item[key] || !String(item[key]).trim()) err(mAt + '.' + key, 'thiếu thông tin ghi công');
        }
        for (const key of ['sourceUrl', 'licenseUrl']) {
          if (!isHttp(item[key])) err(mAt + '.' + key, 'phải là URL http(s)');
        }
      });
    }

    if (!Array.isArray(place.sources) || place.sources.length === 0) {
      err(where + '.sources', 'cần ít nhất một nguồn tham chiếu');
    } else {
      place.sources.forEach((source, j) => {
        const sAt = where + '.sources[' + j + ']';
        if (!source.label || !source.publisher) err(sAt, 'thiếu nhãn hoặc nhà xuất bản');
        if (!isHttp(source.url)) err(sAt + '.url', 'phải là URL http(s)');
      });
    }

    if (place.translations) {
      for (const lang of REQUIRED_TRANSLATIONS) {
        const t = place.translations[lang];
        if (!t || !t.name) warn(where + '.translations.' + lang, 'nên có ít nhất tên đã dịch');
      }
    } else {
      warn(where + '.translations', 'chưa có bản dịch tên/câu dẫn (sẽ phải bổ sung trước khi phát hành)');
    }
  });

  return { errors, warnings, summary: {
    region: region.id,
    groups: groupIds.size,
    places: pkg.places.length
  } };
}

function load(file) {
  const raw = fs.readFileSync(path.resolve(file), 'utf8');
  return JSON.parse(raw);
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const file = args.filter((a) => a !== '--json')[0];
  if (!file) {
    console.error('Dùng: node scripts/validate-place-package.cjs [--json] <gói.json>');
    process.exit(2);
  }
  let pkg;
  try {
    pkg = load(file);
  } catch (e) {
    console.error('Không đọc được JSON: ' + e.message);
    process.exit(2);
  }
  const result = validate(pkg);
  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    (result.errors || []).forEach((line) => console.error('LỖI  ' + line));
    (result.warnings || []).forEach((line) => console.warn('CẢNH BÁO  ' + line));
    if (result.summary) {
      console.log('Vùng ' + result.summary.region + ': ' + result.summary.groups + ' nhóm, ' +
        result.summary.places + ' địa danh.');
    }
    if (result.errors.length === 0) {
      console.log('PASS: gói địa danh hợp lệ (' + (result.warnings || []).length + ' cảnh báo).');
    }
  }
  process.exit(result.errors.length === 0 ? 0 : 1);
}

module.exports = { validate };
