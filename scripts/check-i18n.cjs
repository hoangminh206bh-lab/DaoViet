/* Kiểm tra khóa dịch: mọi t("...") trong mã nguồn phải có trong từ điển, và mỗi mục phải có ít nhất vi + en. */
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'src/lib/dict.ts'), 'utf8');
const keys = new Set([...src.matchAll(/^\s*"([^"]+)":\s*\[/gm), ...src.matchAll(/,\s*"([^"]+)":\s*\[/g)].map((m) => m[1]));
const files = []; (function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(ts|tsx)$/.test(f.name)) files.push(p); } })(path.join(__dirname, '..', 'src'));
const used = new Set();
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/\bt\(\s*["'`]([^"'`]+)["'`]/g)) used.add(m[1]);
  for (const m of s.matchAll(/["'`]((?:nav|tab|home|search|explore|region|regions|detail|planner|cost|journey|journal|fav|sel|toast|footer|rec|why|today|surprise|map|credit|contact|col|short|season|cmp|view|intent|dur|activity)\.[a-z0-9.-]+)["'`]/g)) used.add(m[1]);
}
const dyn = { 'int.': ['thien-nhien','chup-anh','yen-tinh','phieu-luu','van-hoa','am-thuc','vui-choi','nghi-duong','bien-dao','ve-dem','dia-phuong','kien-truc','lang-man','di-bo-nhe','trong-nha','gia-dinh'], 'who.': ['solo','couple','friends','family','kids','elderly'], 'walk.': ['1','2','3'], 'slot.': ['sang','trua','chieu','toi'], 'effort.': ['1','2','3'], 'macro.': ['bac','trung','nam'], 'cost.': ['transport','lodging','food','tickets','fun','shopping','misc'], 'tr.': ['xe-may','o-to','xe-khach','may-bay','ket-hop'], 'pace.': ['cham','vua','nhanh'], 'warn.': ['far','jump','overload','many','nocoord','waiting'], 'contact.type.': ['suggest','bug','fix','data','other'], 'activity.': ['low','high'], 'budget.': ['low','mid','high'], 'today.': ['half','day'], 'why.with.': ['couple','family','kids','friends','solo','elderly'], 'trip.': ['half','one','weekend','2n1d','3n2d','half.d','one.d','weekend.d'] };
for (const [p, l] of Object.entries(dyn)) l.forEach((x) => used.add(p + x));
const missing = [...used].filter((k) => !keys.has(k) && /^[a-z]+\.[a-z0-9.-]+$/.test(k) && !k.endsWith('.') && !/\.(ts|tsx|json|webp|js|css)$/.test(k));
const weak = [...src.matchAll(/"([^"]+)":\s*\[([^\]]*)\]/g)].filter((m) => (m[2].match(/","|", "/g) || []).length < 1).map((m) => m[1]);
const cjs = [...src.matchAll(/^\s*"[^"]+":\s*\[(.*)\],?\s*$/gm)].length;
console.log('dict keys', keys.size, 'used', used.size, 'MISSING', missing.length, missing.join(' '), 'weak', weak.join(' '));
process.exitCode = missing.length ? 1 : 0;
