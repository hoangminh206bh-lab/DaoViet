'use strict';
// Runtime-level regression tests for release #35. DOM stubs are limited to the
// elements used by the actual guide renderer, not a substitute for browser QA.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
function guide(query, mutate) {
  const nodes = new Map(), storage = new Map();
  const element = id => {
    if (!nodes.has(id)) nodes.set(id,{ innerHTML:'', textContent:'',value:'',setAttribute(){},addEventListener(){},prepend(){} });
    return nodes.get(id);
  };
  const ctx = vm.createContext({
    URL, URLSearchParams,
    location:{search:query,replace(url){this.redirect=url;}},
    console,
    document:{documentElement:{},getElementById:element,querySelectorAll:()=>[],addEventListener(){},title:''},
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},
    addEventListener(){}
  });
  ctx.window=ctx;
  for(const f of ['data/dalat.js','data/vung-tau.js','data/ha-giang.js','data/phan-thiet.js','data/international-guide.js','js/personalization-core.js']) vm.runInContext(read(f),ctx,{filename:f});
  if(mutate) mutate(ctx);
  vm.runInContext(read('js/international-guide.js'),ctx,{filename:'js/international-guide.js'});
  return {ctx,nodes,storage,main:element('intl-main').innerHTML,grid:element('intl-grid').innerHTML,footer:element('intl-footer').innerHTML};
}

const data=guide('?lang=en').ctx;
const destinations=[
  ...data.DA_LAT_DETAILS.map(p=>({region:'dalat',id:p.id})),
  ...data.DAO_VIET_VUNG_TAU.VUNG_TAU_DATA.places.map(p=>({region:'vung-tau',id:p.id})),
  ...data.DAO_VIET_HA_GIANG.HA_GIANG_DATA.places.map(p=>({region:'ha-giang',id:p.id})),
  ...data.DAO_VIET_PHAN_THIET.PHAN_THIET_DATA.places.map(p=>({region:'phan-thiet',id:p.id}))
];
assert.equal(destinations.length,77);
let checks=0;
for(const lang of ['en','ja','ko','zh-Hans']){
  const home=guide('?lang='+lang);
  assert.ok(home.main.includes(home.ctx.DV_INTERNATIONAL.ui[lang].title),lang+' home');
  assert.match(home.main,/ · 23/);assert.match(home.main,/ · 16/);assert.match(home.main,/ · 19/);
  assert.match(home.footer,/index\.html\?lang=vi/);
  for(const [region,count] of [['dalat',23],['vung-tau',16],['ha-giang',19],['phan-thiet',19]]) {
    const list=guide('?lang='+lang+'&region='+region);
    assert.equal((list.grid.match(/class="intl-card"/g)||[]).length,count,lang+' list '+region);
    /* Đợt 12: ba điểm dẫn link ảnh gốc thay vì lưu tệp nên chưa có ảnh trên thẻ. */
    const pending = region==='vung-tau' ? 2 : region==='dalat' ? 1 : 0;
    assert.equal((list.grid.match(/<img /g)||[]).length,count-pending,lang+' cards with photos '+region);
  }
  for(const p of destinations){
    const page=guide('?lang='+lang+'&region='+p.region+'&place='+p.id);
    const title=page.ctx.DV_INTERNATIONAL.places[p.id][lang][0];
    assert.equal(page.ctx.document.title,title+' | Dạo Việt',lang+' '+p.id);
    assert.ok(page.main.includes('lap-ke-hoach.html?add='+encodeURIComponent(p.region+':'+p.id)),p.id+' planner handoff');
    if(!['cho-xom-luoi','aqua-adventure','bao-tang-tra-long-dinh'].includes(p.id)) assert.ok(page.main.includes('<img '),p.id+' guide image');
    assert.ok(page.main.includes('dia-danh/'+p.region+'/'+p.id+'.html?lang=vi'),p.id+' original language link');
    checks++;
  }
}
const incomplete=guide('?lang=en',c=>delete c.DV_INTERNATIONAL.places['hon-ba']); // missing translation must still fail safely.
assert.ok(incomplete.main.includes(incomplete.ctx.DV_INTERNATIONAL.ui.en.noData));
const vi=guide('?lang=vi&view=planner'); assert.equal(vi.ctx.location.redirect,'lap-ke-hoach.html?lang=vi');assert.equal(vi.storage.get('dao-viet.language'),'vi');
for(const f of ['vung-tau-diem-den.html',...fs.readdirSync(path.join(root,'dia-danh/vung-tau')).filter(f=>f.endsWith('.html')).map(f=>'dia-danh/vung-tau/'+f)]){
  const html=read(f);assert.match(html,/css\/spatial\.css\?/);assert.match(html,/src="js\/spatial-transition\.js\?/);assert.match(html,/from=photo-map/);
}
assert.match(read('js/vung-tau-overview.js'),/place\.tour !== false/);
console.log('PASS: guide rendered '+checks+' localized place details, 4 home + 8 region lists, missing data guard, Vietnamese return, all 16 static pages + template retain spatial assets, 3D CTA uses tour eligibility.');
