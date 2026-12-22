// Gộp dữ liệu: 77 địa danh cũ (legacy.json) + địa danh mới (seed + Wikipedia/Commons/OSM) -> src/data/*.json
// Một nguồn dữ liệu duy nhất cho toàn bộ giao diện. Chạy: node scripts/build-data.mjs
import fs from 'node:fs';
import { REGIONS } from '../data-src/regions.mjs';
import { NORTH } from '../data-src/places-north.mjs';
import { CENTRAL, SOUTH } from '../data-src/places-central-south.mjs';
const legacy = JSON.parse(fs.readFileSync('data-src/legacy.json', 'utf8'));
const wc = JSON.parse(fs.readFileSync('data-src/wiki-cache.json', 'utf8'));
const oc = fs.existsSync('data-src/osm-cache.json') ? JSON.parse(fs.readFileSync('data-src/osm-cache.json', 'utf8')) : {};
const IMAP = { tn: 'thien-nhien', ca: 'chup-anh', yt: 'yen-tinh', pl: 'phieu-luu', vh: 'van-hoa', at: 'am-thuc', vc: 'vui-choi', nd: 'nghi-duong', bd: 'bien-dao', vd: 've-dem', dp: 'dia-phuong', kt: 'kien-truc', lm: 'lang-man', db: 'di-bo-nhe', tr: 'trong-nha' };
const WHO = { s: 'solo', c: 'couple', f: 'friends', F: 'family', k: 'kids', e: 'elderly' };
// Thuộc tính biên tập cho 77 địa danh cũ: giờ|tháng|đi bộ|ai đi|sở thích thêm|từ khóa
const LA = {
xuanhuong:'1.5|all|1|scfFke|db,lm|hồ,đi dạo,sáng sớm', lamvien:'1|all|1|scfFk|kt|quảng trường,kiến trúc hiện đại', langbiang:'4|11-3|3|sfF|pl|núi,trekking,săn mây', caudat:'2.5|11-3|1|scfF|ca|đồi chè,săn mây', ga:'1|all|1|scfFke|kt,tr|ga cổ,tàu hỏa', dinh:'1.5|all|1|scfFe|kt,tr|dinh thự,Bảo Đại', datanla:'2.5|all|2|scfFk|pl,vc|thác,máng trượt,mạo hiểm', thunglungtinhyeu:'2|all|1|cfFk|lm,vc|vườn,hoa,đôi lứa', truclam:'2|all|2|scfe|yt,kt|thiền viện,hồ Tuyền Lâm,tĩnh lặng', tuyenlam:'3|11-3|1|scfF|nd,lm|hồ,chèo thuyền,cắm trại', vuonhoa:'1.5|all|1|scfFke|ca,db|hoa,vườn', nhathotho:'1|all|1|scfFe|kt|nhà thờ,kiến trúc', linhphuoc:'1.5|all|1|scfFe|kt,vh|chùa,mảnh sành', domainemarie:'1|all|1|scfFe|kt,lm|nhà thờ,kiến trúc Pháp', chodem:'2|all|1|scfFk|vd,at,dp|chợ đêm,ăn vặt,đi chơi buổi tối', 'bao-tang-lam-dong':'1.5|all|1|scfFke|tr,vh|bảo tàng,trong nhà', 'cap-treo-da-lat':'1.5|all|1|scfFke|vc,ca|cáp treo,rừng thông', 'thac-prenn':'1.5|all|2|scfFk|vc|thác,cáp treo', 'thung-lung-vang':'3|all|2|scfFk|vc,ca|vườn hoa,giải trí', 'ho-than-tho':'2|all|1|scfFk|yt,ca,lm|hồ,rừng thông', 'chua-linh-son':'1|all|1|sfe|yt|chùa,tĩnh lặng', 'ca-phe-tung':'1.5|all|1|scfe|at,yt,tr|cà phê,nhạc,quán', 'bao-tang-tra-long-dinh':'1.5|all|1|scfFe|at,tr,dp|trà,bảo tàng',
'bai-sau':'3|11-4|1|scfFk|bd,nd|biển,bơi,bình minh', 'thap-quang-truong-tam-thang':'1|all|1|scfFke|kt|tháp,quảng trường', 'bach-dinh':'1.5|all|1|scfFe|kt,tr|dinh thự,Pháp', 'bai-truoc':'2|11-4|1|scfFke|bd,lm,db|biển,hoàng hôn', 'hai-dang-vung-tau':'1.5|all|2|scf|ca,kt|hải đăng,toàn cảnh', 'mui-nghinh-phong':'1.5|11-4|2|scf|ca,lm,bd|mũi đất,hoàng hôn', 'tuong-chua-kito-vua':'2|all|3|scf|vh,ca|tượng Chúa,toàn cảnh', 'dinh-than-thang-tam':'1|all|1|sfe|vh|đình,tâm linh', 'nha-lon-long-son':'1.5|all|1|sfe|kt,vh|nhà cổ,Long Sơn', 'ho-may-park':'3|all|1|scfFk|vc,tn|công viên,hồ Mây', 'thich-ca-phat-dai':'1.5|all|2|sfe|vh,kt,ca|phật đài,Núi Lớn', 'bao-tang-ba-ria-vung-tau':'1.5|all|1|sfe|tr,vh|bảo tàng', 'xom-chai-long-son':'2|11-4|1|scf|dp,at,vh|làng chài,hải sản', 'hon-ba':'3|11-4|2|sc|pl,bd,vh|đảo,thủy triều', 'cho-xom-luoi':'1.5|all|1|scfFe|at,dp,vd|chợ,hải sản', 'aqua-adventure':'4|all|1|cfFk|vc|công viên nước,vui chơi',
'deo-ma-pi-leng':'1.5|9-12|1|scf|ca|đèo,săn mây', 'song-nho-que':'3|9-12|1|scf|pl|sông,thuyền,hẻm vực', 'cot-co-lung-cu':'1|9-12|2|scf|vh,ca|cột cờ,biên giới', 'pho-co-dong-van':'2|9-12|1|scfe|vh,dp,vd,at|phố cổ,chợ', 'dinh-vua-meo':'1.5|9-12|1|scfe|kt,vh|dinh thự,Vương Chính Đức', 'hoang-su-phi':'4|9-10|2|scf|ca,dp|ruộng bậc thang,lúa chín', 'doc-tham-ma':'1|9-12|1|scf|pl,ca|đèo,Thẩm Mã', 'doc-bac-sum':'1|9-12|1|scf|pl,ca|đèo,Bắc Sum', 'nui-doi-quan-ba':'1|9-12|1|scfFe|lm,ca|núi đôi,Cổng Trời', 'bai-da-mat-trang':'1.5|9-12|2|scf|ca,tn|bãi đá', 'thung-lung-du-gia':'2|9-12|2|scf|tn,yt|thung lũng', 'giang-chu-phin':'1|9-12|1|scf|ca,dp|ruộng bậc thang', 'cho-phien-meo-vac':'2|all|1|scfe|dp,at|chợ phiên', 'cho-tinh-khau-vai':'2|3-4|1|scfe|dp,vh|chợ tình,Khau Vai', 'cot-moc-km0-ha-giang':'0.5|all|1|scfFe|vh,ca|cột mốc km0', 'cau-treo-ban-nhung':'1|9-12|1|scf|ca,pl|cầu treo', 'ruong-bac-thang-yen-minh':'2|9-10|1|scf|ca,tn|ruộng bậc thang', 'thung-lung-pa-vi':'2|9-12|2|scf|yt,dp,tn|thung lũng,bản', 'cao-nguyen-sa-phin':'2|9-12|2|scf|tn,dp|cao nguyên,tam giác mạch',
'mui-ne':'3|11-4|1|scfFk|bd,nd,vc|biển,diều', 'bau-trang':'2|all|1|scfFk|tn,ca|đồi cát,hồ sen', 'doi-cat-bay':'1.5|11-4|2|scfFk|ca,pl,vc|đồi cát,trượt cát,bình minh', 'suoi-tien-mui-ne':'1.5|11-4|1|scfFk|tn,db,ca|suối,đi chân trần', 'lang-chai-mui-ne':'1.5|all|1|scfFk|dp,at,vh|làng chài,thuyền thúng', 'thap-po-sah-inu':'1|all|1|scfFe|vh,kt|tháp Chăm', 'bai-da-ong-dia':'1.5|11-4|2|scf|ca,tn,bd|bãi đá', 'bai-bien-co-thach':'2|11-4|1|scfF|bd,yt,vh|biển,Cổ Thạch', 'thac-ta-pua':'2|all|2|scf|tn,yt|thác,Tà Pứa', 'toan-canh-phan-thiet':'1|all|1|scf|ca|toàn cảnh', 'canh-dong-dien-gio-tuy-phong':'1.5|11-4|1|scf|ca,tn|điện gió,đồng cỏ', 'hai-dang-ke-ga':'2|all|2|scfF|kt,vh,ca|hải đăng,Kê Gà', 'dinh-van-thuy-tu':'1|all|1|sfe|vh,kt|đình,cá Ông,tâm linh', 'truong-duc-thanh':'1|all|1|sfe|vh,tr|trường học,Dục Thanh', 'nui-ta-cu':'3|11-4|3|sfe|vh,pl,tn|núi,chùa,Phật nằm', 'ga-phan-thiet':'0.5|all|1|scfe|kt|ga,tàu hỏa', 'nha-tho-phan-thiet':'0.5|all|1|scfFe|kt,vh|nhà thờ', 'dao-phu-quy':'8|3-8|2|scf|bd,yt,pl|đảo', 'bai-ca-duoc':'1.5|all|1|scf|dp,at|bãi biển,thuyền' };
const MUI_NE = new Set(['mui-ne', 'bau-trang', 'doi-cat-bay', 'suoi-tien-mui-ne', 'lang-chai-mui-ne', 'bai-da-ong-dia']);
const parseMonths = (m) => { if (!m || m === 'all') return null; const [a, b] = m.split('-').map(Number); const out = []; for (let x = a; ; x = x % 12 + 1) { out.push(x); if (x === b) break; if (out.length > 12) break; } return out; };
const regById = Object.fromEntries(REGIONS.map((r) => [r.id, r]));
const places = [];
const credNew = (id, w) => ({ file: `/img/p/${id}-1.webp`, alt: '', caption: w.image.descr || '', author: w.image.author, workTitle: w.image.title.replace(/^File:/, ''), sourceUrl: w.image.descUrl, sourceLabel: 'Wikimedia Commons', license: w.image.license, licenseUrl: w.image.licenseUrl, modification: 'Đã thu nhỏ còn tối đa 1.400 px chiều ngang và chuyển sang WebP; không cắt, không chỉnh màu.' });
// 1) Địa danh cũ
for (const p of legacy) {
  const a = (LA[p.id] || '').split('|'); if (a.length < 6) throw new Error('thiếu thuộc tính biên tập: ' + p.id);
  const region = p.region === 'phan-thiet' && MUI_NE.has(p.id) ? 'mui-ne' : p.region;
  const extra = a[4].split(',').filter(Boolean).map((c) => IMAP[c]);
  places.push({ ...p, region, kind: 'legacy', interests: [...new Set([...(p.interests || []), ...extra])], tagline: p.tagline || p.reason, hours: +a[0], months: parseMonths(a[1]), walk: +a[2], who: [...a[3]].map((c) => WHO[c]), tags: a[5].split(','),
    images: p.images.map((i) => ({ ...i, file: '/img/l/' + i.file.replace(/^images\//, '') })), coordSource: p.coord ? 'Dữ liệu Dạo Việt đã đối chiếu nguồn (Wikipedia/OSM)' : null });
}
// 2) Địa danh mới
for (const S of [NORTH, CENTRAL, SOUTH]) for (const [region, list] of Object.entries(S)) for (const a of list) {
  const [id, name, , group, ints, desc, tip, hours, months, walk, who, tags] = a; const w = wc[id] || {}; const o = oc[id];
  let coord = null, coordSource = null;
  if (w.coord) { coord = { lat: w.coord.lat, lng: w.coord.lng, type: 'reference', note: 'Tọa độ tham chiếu theo bài Wikipedia; có thể là tâm khu vực, không phải cổng vào.' }; coordSource = w.wiki.url; }
  else if (o) { coord = { lat: o.lat, lng: o.lng, type: 'reference', note: 'Tọa độ tham chiếu từ OpenStreetMap; có thể là tâm khu vực, không phải cổng vào.' }; coordSource = 'https://www.openstreetmap.org/' + o.osm; }
  const imgs = []; if (w.image) { const c = credNew(id, w); c.alt = `${name} — ảnh tư liệu`; imgs.push(c); }
  const sources = []; if (w.wiki) sources.push({ label: 'Wikipedia: ' + w.wiki.title, publisher: 'Wikipedia', url: w.wiki.url });
  if (o) sources.push({ label: 'OpenStreetMap', publisher: 'OpenStreetMap contributors', url: coordSource });
  const first = desc.split(/(?<=[.!?])\s/)[0];
  places.push({ id, region, name, kind: 'new', groups: [group], interests: ints.split(',').map((c) => IMAP[c]), tagline: first.length > 130 ? first.slice(0, 127).replace(/\s\S*$/, '') + '…' : first, intro: desc, experiences: [tip], prep: [], facts: [], sections: [], hours, months: parseMonths(months), walk, who: [...who].map((c) => WHO[c]), tags: tags.split(','), coord, coordSource, images: imgs, sources, mapsQuery: `${name}, ${regById[region].n}, Việt Nam` });
}
// 3) Kiểm tra
const errs = []; const ids = new Set();
for (const p of places) {
  if (ids.has(p.id)) errs.push('trùng id ' + p.id); ids.add(p.id);
  const r = regById[p.region]; if (!r) { errs.push('thiếu vùng ' + p.id + ' ' + p.region); continue; }
  for (const g of p.groups) if (!r.groups.some((x) => x[0] === g)) errs.push(`nhóm ${g} không có trong vùng ${p.region} (${p.id})`);
  if (p.coord && (p.coord.lat < 8 || p.coord.lat > 24 || p.coord.lng < 102 || p.coord.lng > 110)) errs.push('tọa độ ngoài Việt Nam ' + p.id);
  for (const i of p.images) if (!fs.existsSync('public' + i.file)) errs.push('thiếu file ảnh ' + i.file);
}
if (errs.length) { console.log(errs.join('\n')); process.exit(1); }
// 4) Vùng: ảnh đại diện và thứ tự nhóm
const COVER = { 'da-lat': 'xuanhuong', 'ha-giang': 'deo-ma-pi-leng', 'phan-thiet': 'hai-dang-ke-ga', 'mui-ne': 'doi-cat-bay', 'vung-tau': 'bai-truoc' };
const regions = REGIONS.map((r) => {
  const ps = places.filter((p) => p.region === r.id); const withImg = ps.filter((p) => p.images.length);
  const cp = (COVER[r.id] && withImg.find((p) => p.id === COVER[r.id])) || withImg[0];
  return { ...r, coverPlace: cp ? cp.id : null, groups: r.groups.map(([id, n]) => ({ id, name: n })) };
});
const noCover = regions.filter((r) => !r.coverPlace).map((r) => r.id); if (noCover.length) console.log('Vùng chưa có ảnh đại diện:', noCover);
// 5) Xuất
const lite = places.map((p) => ({ id: p.id, r: p.region, n: p.name, g: p.groups, i: p.interests, t: p.tagline, c: p.coord ? [+p.coord.lat.toFixed(5), +p.coord.lng.toFixed(5)] : null, img: p.images[0] ? p.images[0].file : null, alt: p.images[0] ? p.images[0].alt : null, h: p.hours, m: p.months, w: p.walk, who: p.who, tg: p.tags, k: p.kind }));
fs.mkdirSync('src/data', { recursive: true });
fs.writeFileSync('src/data/regions.json', JSON.stringify(regions));
fs.writeFileSync('src/data/places.json', JSON.stringify(lite));
fs.writeFileSync('src/data/places-full.json', JSON.stringify(Object.fromEntries(places.map((p) => [p.id, p]))));
const st = { places: places.length, regions: regions.length, withImage: places.filter((p) => p.images.length).length, withCoord: places.filter((p) => p.coord).length, legacy: places.filter((p) => p.kind === 'legacy').length, newPlaces: places.filter((p) => p.kind === 'new').length };
fs.writeFileSync('data-src/build-report.json', JSON.stringify({ ...st, perRegion: Object.fromEntries(regions.map((r) => [r.id, places.filter((p) => p.region === r.id).length])), noImage: places.filter((p) => !p.images.length).map((p) => p.id), noCoord: places.filter((p) => !p.coord).map((p) => p.id) }, null, 1));
console.log(st);
