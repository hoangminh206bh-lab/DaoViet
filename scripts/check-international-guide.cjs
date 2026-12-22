'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const ctx=vm.createContext({});ctx.window=ctx;
for(const file of ['data/dalat.js','data/vung-tau.js','data/ha-giang.js','data/phan-thiet.js','data/international-guide.js'])vm.runInContext(read(file),ctx);
const d=ctx.DV_INTERNATIONAL, places=[...ctx.DA_LAT_DETAILS,...ctx.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA.places,...ctx.DAO_VIET_HA_GIANG.HA_GIANG_DATA.places,...ctx.DAO_VIET_PHAN_THIET.PHAN_THIET_DATA.places];
assert.equal(places.length,77);
assert.deepEqual(Array.from(d.languages,x=>x[0]),['vi','en','zh-Hans','ko','ja']);
assert.deepEqual(Object.keys(d.places).sort(),places.map(p=>p.id).sort());
for(const lang of ['en','zh-Hans','ko','ja']){
 assert.match(d.ui[lang].intro, /\{count\}/, 'guide introduction uses the live catalog size');
 assert.deepEqual(Object.keys(d.ui[lang]).sort(),Object.keys(d.ui.en).sort());
 for(const p of places){const v=d.places[p.id][lang];assert.equal(v.length,3,p.id+' '+lang);assert(v.every(x=>typeof x==='string'&&x.trim().length>0));}
}
for(const file of ['index.html','dalat.html','vung-tau.html','ha-giang.html','phan-thiet.html','lap-ke-hoach.html','dalat-3d.html','hanh-trinh-ven-bien.html','lienhe.html','diadanh.html','vung-tau-diem-den.html','ha-giang-diem-den.html','phan-thiet-diem-den.html'])assert.match(read(file),/src="js\/i18n\.js\?/);
for(const p of places){const region=p.destinationId||'dalat';assert.match(read('dia-danh/'+region+'/'+p.id+'.html'),/src="js\/i18n\.js\?/);}
assert.doesNotMatch(read('index.html'),/href="hanh-trinh-ven-bien\.html"/);
assert.doesNotMatch(read('vung-tau.html'),/href="hanh-trinh-ven-bien\.html"/);
assert.match(read('vung-tau.html'),/id="photo-map"/);
assert.match(read('vung-tau.html'),/data\/vung-tau-photo-scenes\.js/);
assert.match(read('js/spatial-transition.js'),/from=photo-map/);
assert.doesNotMatch(read('js/international-guide.js'),/hanh-trinh-ven-bien/);
assert.doesNotMatch(read('js/international-guide.js'),/fetch\(|XMLHttpRequest|translate\.google/i);
assert.match(read('js/international-guide.js'),/core\.STORAGE_KEY/);
assert.match(read('sitemap.xml'),/\/international\.html<\/loc>/);
console.log('PASS: 5 locale choices, 77 catalog identities × 4 translated names, descriptions and practical notes; route and shared-storage checks.');
