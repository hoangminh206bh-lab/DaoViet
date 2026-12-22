// Quét mọi t('...') trong mã nguồn và báo khóa chưa có bản dịch cho từng ngôn ngữ.
import fs from 'node:fs'; import path from 'node:path';
const keys = new Set(); const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else if (/\.(tsx?|mjs)$/.test(f.name) && !p.includes('ui-dict')) { const s = fs.readFileSync(p, 'utf8'); for (const m of s.matchAll(/\bt\(\s*(["'`])((?:\\.|(?!\1).)+)\1/g)) keys.add(m[2].replace(/\\(["'`])/g, '$1')); } } };
walk('src'); const out = [...keys].sort(); fs.writeFileSync('/tmp/i18n-keys.json', JSON.stringify(out, null, 1)); console.log(out.length, 'khóa');
