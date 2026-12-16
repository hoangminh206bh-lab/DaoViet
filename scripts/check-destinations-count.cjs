/* Kiểm tra số lượng địa danh từ dữ liệu thật (không dùng cổng cứng trong giao diện).
   Chạy: node scripts/check-destinations-count.cjs */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.resolve(__dirname, '..');
const EXPECTED = { dalatPlaces: 15, dalatGroups: 4, vungTauPlaces: 8, vungTauGroups: 3, total: 23 };
const ctx = { window: {}, console }; vm.createContext(ctx);
for (const f of ['data/dalat.js', 'data/dalat-editorial.js', 'data/vung-tau.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx);
const fail = [];
const check = (cond, msg) => { if (!cond) fail.push(msg); };
const dalat = ctx.window.DA_LAT_DETAILS || [], dGroups = ctx.window.GROUPS || [];
const vt = ctx.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA, vPlaces = vt.places, vGroups = vt.groups;
check(dalat.length === EXPECTED.dalatPlaces, `Đà Lạt: ${dalat.length} địa danh, kỳ vọng ${EXPECTED.dalatPlaces}`);
check(dGroups.length === EXPECTED.dalatGroups, `Đà Lạt: ${dGroups.length} nhóm, kỳ vọng ${EXPECTED.dalatGroups}`);
check(vPlaces.length === EXPECTED.vungTauPlaces, `Vũng Tàu: ${vPlaces.length} địa danh, kỳ vọng ${EXPECTED.vungTauPlaces}`);
check(vGroups.length === EXPECTED.vungTauGroups, `Vũng Tàu: ${vGroups.length} nhóm, kỳ vọng ${EXPECTED.vungTauGroups}`);
const allIds = [...dalat.map((p) => p.id), ...vPlaces.map((p) => p.id)];
check(new Set(allIds).size === allIds.length, 'Trùng ID địa danh giữa các vùng');
check(allIds.length === EXPECTED.total, `Tổng ${allIds.length} địa danh, kỳ vọng ${EXPECTED.total}`);
// Đà Lạt: mọi landmark của nhóm phải tồn tại; mọi địa danh thuộc ít nhất một nhóm; stop duy nhất.
const dIds = new Set(dalat.map((p) => p.id));
for (const g of dGroups) for (const id of g.landmarks || []) check(dIds.has(id), `Nhóm Đà Lạt ${g.id} trỏ tới ID không tồn tại: ${id}`);
for (const p of dalat) check(dGroups.some((g) => (g.landmarks || []).includes(p.id)), `Địa danh Đà Lạt ${p.id} không thuộc nhóm nào`);
check(new Set(dalat.map((p) => p.stop)).size === dalat.length, 'Điểm dừng 3D Đà Lạt không duy nhất');
// Vũng Tàu: groupIds phải tham chiếu nhóm có thật.
const vGroupIds = new Set(vGroups.map((g) => g.id));
for (const p of vPlaces) for (const id of p.groupIds || []) check(vGroupIds.has(id), `Vũng Tàu ${p.id} trỏ tới nhóm không tồn tại: ${id}`);
if (fail.length) { console.error('FAIL\n' + fail.join('\n')); process.exit(1); }
console.log(`PASS: ${dalat.length} Đà Lạt (${dGroups.length} nhóm) + ${vPlaces.length} Vũng Tàu (${vGroups.length} nhóm) = ${allIds.length} địa danh; ID duy nhất; nhóm tham chiếu hợp lệ.`);
