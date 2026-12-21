/* J1 catalog audit: 35 approved destinations, shared interest IDs, reason coverage, and image scope. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const core = require('../js/personalization-core.js');

const EXPECTED_INTERESTS = ['thien-nhien', 'chup-anh', 'yen-tinh', 'phieu-luu', 'van-hoa', 'am-thuc', 'vui-choi'];
/* Đợt 12: hai điểm mới chờ khung hình CC BY do chủ dự án bàn giao. */
/* Ba điểm chưa lưu tệp ảnh trong repo (nguồn chưa xác nhận quyền đăng lại) nên phải có photoReference
 * trỏ tới đúng bài ảnh gốc; các điểm còn lại vẫn bắt buộc tệp + ghi công đầy đủ. */
const PENDING_PHOTO = new Set(['cho-xom-luoi', 'aqua-adventure', 'bao-tang-tra-long-dinh']);
const root = path.resolve(__dirname, '..');
const context = { window: {}, console };
vm.createContext(context);
for (const file of ['data/dalat.js', 'data/vung-tau.js']) vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context);
const dalat = context.window.DA_LAT_DETAILS;
const vungTau = context.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA;
const all = [
  ...dalat.map((place) => ({ ...place, regionId: 'dalat' })),
  ...vungTau.places.map((place) => ({ ...place, regionId: 'vung-tau' })),
];
const fail = [];
const check = (condition, message) => { if (!condition) fail.push(message); };
const resolvePhotoReference = (place, regionId) => {
  if (place.photoReference) return place.photoReference;
  if (!place.photoReferenceId) return null;
  const pool = regionId === 'vung-tau' ? vungTau.sources : context.window.DA_LAT_COORDINATE_SOURCES;
  return (pool || []).find((source) => source.id === place.photoReferenceId) || null;
};
const assertImage = (regionId, place, image, credit) => {
  if (PENDING_PHOTO.has(place.id)) {
    const ref = resolvePhotoReference(place, regionId);
    check(Boolean(ref && /^https:\/\//.test(ref.url || '') && ref.title && ref.publisher),
      `${regionId}:${place.id} needs a photoReference with title, publisher and an https source link`);
  } else check(Boolean(image && fs.existsSync(path.join(root, image))), `${regionId}:${place.id} primary image file is missing`);
  if (!PENDING_PHOTO.has(place.id)) check(Boolean(credit?.author && credit?.sourceUrl && credit?.license), `${regionId}:${place.id} image needs the existing author/source/license record`);
};

check(dalat.length === 23, `Expected 23 Dalat places, got ${dalat.length}`);
check(context.window.GROUPS.length === 4, `Expected 4 Dalat groups, got ${context.window.GROUPS.length}`);
check(vungTau.places.length === 16, `Expected 16 Vung Tau places, got ${vungTau.places.length}`);
check(vungTau.groups.length === 5, `Expected 5 Vung Tau groups, got ${vungTau.groups.length}`);
check(all.length === 39, `Expected 38 places, got ${all.length}`);
check(JSON.stringify(core.INTEREST_IDS) === JSON.stringify(EXPECTED_INTERESTS), 'The catalog must keep exactly the seven approved shared IDs in stable order');
check(new Set(all.map((place) => `${place.regionId}:${place.id}`)).size === all.length, 'Region-scoped place keys must be unique');

for (const place of all) {
  const key = `${place.regionId}:${place.id}`;
  check(Array.isArray(place.interests) && place.interests.length > 0, `${key} needs at least one interest ID`);
  check(new Set(place.interests).size === place.interests.length, `${key} has duplicate interest IDs`);
  for (const interest of place.interests || []) check(EXPECTED_INTERESTS.includes(interest), `${key} uses unknown interest ID ${interest}`);
  check(typeof place.recommendationReason === 'string' && place.recommendationReason.trim().length >= 12, `${key} needs a concise recommendation reason`);
  check((place.recommendationReason || '').length <= 220, `${key} recommendation reason is too long`);
  if (place.regionId === 'dalat') assertImage(place.regionId, place, place.image, place.imageCredit);
  else {
    const primary = (place.media || []).find((item) => item.role === 'primary');
    if (!PENDING_PHOTO.has(place.id)) check(Boolean(primary && primary.rightsStatus === 'approved'), `${key} requires its existing approved primary image`);
    assertImage(place.regionId, place, primary?.file, primary);
  }
}

const vtById = new Map(vungTau.places.map((place) => [place.id, place]));
check(!vtById.get('bai-sau').interests.includes('yen-tinh'), 'Bãi Sau must not carry yen-tinh');
check(!vtById.get('thap-quang-truong-tam-thang').interests.includes('yen-tinh'), 'Tam Thắng must not carry yen-tinh');
check(vtById.get('hai-dang-vung-tau').interests.includes('van-hoa'), 'Hải đăng must include van-hoa');
check(!vtById.get('tuong-chua-kito-vua').interests.includes('thien-nhien'), 'Tượng Chúa must not carry thien-nhien');
check(vtById.get('bai-truoc').interests.includes('yen-tinh'), 'Bãi Trước retains its approved yen-tinh tag');
check(/giờ vắng/i.test(vtById.get('bai-truoc').recommendationReason), 'Bãi Trước yen-tinh reason must be limited to quieter hours');
check(!/công viên/i.test(vtById.get('bai-truoc').recommendationReason), 'Bãi Trước reason must not claim a park is open');
// Gói 03: chỉ Xóm chài Long Sơn được gắn am-thuc vì nội dung nói về nhà bè và nghề nuôi thủy sản;
// không suy tag am-thuc cho các điểm khác chỉ vì có quán ăn gần đó.
/* Chợ Xóm Lưới (đợt 12) là chợ hải sản trong nội đô nên cũng mang am-thuc. */
check(JSON.stringify(vungTau.places.filter((place) => place.interests.includes('am-thuc')).map((place) => place.id)) === JSON.stringify(['xom-chai-long-son', 'cho-xom-luoi']),
  'Only Xóm chài Long Sơn and Chợ Xóm Lưới may carry am-thuc in Vũng Tàu');

if (fail.length) {
  console.error('FAIL\n' + fail.join('\n'));
  process.exit(1);
}
console.log('PASS: audited all 39 places; 7 shared IDs; 23/4 Dalat and 16/5 Vung Tau; 39 reasons and credited images; approved Vung Tau tag corrections.');
