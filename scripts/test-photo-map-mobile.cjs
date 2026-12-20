/* VM regression: execute the production map code, not a duplicate camera formula.
   CSS layout and visual animation still require a real browser. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
class Node {
  constructor() {
    this.children = []; this.dataset = {}; this.attrs = {}; this.listeners = {};
    this.style = { setProperty(key, value) { this[key] = value; } };
    const classes = new Set();
    this.classList = {add: a => classes.add(a), remove: a => classes.delete(a), toggle: (a,on) => on ? classes.add(a) : classes.delete(a), contains: a => classes.has(a)};
    this._text = ''; this.innerHTML=''; this.hidden = false; this.offsetWidth=34; this.offsetHeight=34;
  }
  set textContent(t) { this._text=t; this.children=[]; }
  get textContent() { return this._text; }
  setAttribute(k,v) { this.attrs[k]=v; }
  appendChild(n) { this.children.push(n); }
  addEventListener(k,v) { (this.listeners[k] ||= []).push(v); }
  click() { for (const fn of this.listeners.click||[]) fn({button:0,preventDefault(){},target:this}); }
  querySelectorAll(sel) {
    const sub = [...this.children,...this.children.flatMap(c=>c.querySelectorAll('*'))];
    return sel==='*' ? sub : sub.filter(n=>'.'+n.className===sel);
  }
  querySelector(sel) { return this.nodes?.[sel] || this.querySelectorAll(sel)[0] || null; }
}
const host = new Node(), stage = new Node(), plane = new Node(), photo = new Node(), pins = new Node(), credit = new Node(), views = new Node(), filters = new Node(), list = new Node(), panel = new Node(), notice = new Node(), reset = new Node();
host.nodes = {'.pmap-stage':stage,'.pmap-plane':plane,'.pmap-photo':photo,'.pmap-pins':pins,'.pmap-credit':credit,'.pmap-filters':filters,'.pmap-list':list,'.pmap-panel':panel,'.pmap-no-pins':notice};
photo.complete=true; photo.naturalWidth=1920;
stage.clientWidth=320; stage.clientHeight=427;
const c = {console, URLSearchParams, location:{search:''}, setTimeout, clearTimeout,
  sessionStorage:{getItem:()=>null,setItem(){}}, document:{
    getElementById:id=>id==='photo-map'?host:reset, querySelector:s=>s==='.pmap-views'?views:null, createElement:()=>new Node()
  }, matchMedia:()=>({matches:true}), addEventListener(){}};
c.window=c;
vm.createContext(c);
for(const f of ['data/vung-tau.js','data/vung-tau-photo-scenes.js','js/photo-map.js']) vm.runInContext(read(f),c,{filename:f});
const settle = () => new Promise(resolve=>setImmediate(resolve));
function bounds() {
  const [,x,y,z] = plane.style.transform.match(/translate3d\(([-\d.e]+)px,([-\d.e]+)px,0\) scale\(([-\d.e]+)\)/).map(Number);
  const left=parseFloat(plane.style.left)+x, top=parseFloat(plane.style.top)+y, right=left+parseFloat(plane.style.width)*z,bottom=top+parseFloat(plane.style.height)*z;
  assert.ok(left<=.01 && top<=.01 && right>=stage.clientWidth-.01 && bottom>=stage.clientHeight-.01,
    'image must cover viewport: '+JSON.stringify({left,top,right,bottom,w:stage.clientWidth,h:stage.clientHeight}));
}
(async()=>{
  await settle();
  assert.equal(list.children.length,14);
  assert.match(credit.innerHTML,/href="https:\/\/www\.pexels\.com\/license\/"[^>]*>Giấy phép Pexels/);
  assert.match(credit.innerHTML,/33769104\/[^>]*"[^>]*>Nguồn ảnh/);
  let tested=0;
  // All five actual pin coordinates, landscape and tall aspect, mobile and desktop.
  for(const [sw,sh] of [[288,162],[320,427],[358,201],[390,700],[600,450],[729,410],[1180,663]]) {
    stage.clientWidth=sw; stage.clientHeight=sh;
    for(const scene of c.DAO_VIET_PHOTO_SCENES) {
      for(const id of Object.keys(scene.points)) {
        c.DV_PHOTO_MAP.select(id,{focusScene:true});
        await settle();
        // Simulate actual resize layout as scene switch does.
        const current=views.children.find(x=>x.attrs['aria-pressed']==='true');
        assert.ok(current);
        // Switch away and back to guarantee layout reflow with new viewport dimensions.
        const other=views.children.find(x=>x!==current);other.click();await settle();current.click();await settle();
        c.DV_PHOTO_MAP.select(id,{focusScene:true});await settle();bounds();tested++;
        reset.click();await settle();bounds();
      }
    }
  }
  c.DV_PHOTO_MAP.select('bai-sau',{focusScene:true});await settle();
  assert.match(panel.innerHTML,/bai-sau-tu-lieu\.webp/);
  assert.doesNotMatch(panel.innerHTML,/tắt JavaScript|Trang chi tiết:/);
  filters.children.find(x=>x.dataset.group==='am-thuc-doi-song').click();await settle();
  assert.equal(c.DV_PHOTO_MAP.activeId,'xom-chai-long-son');
  assert.match(panel.innerHTML,/Xóm chài Long Sơn/);
  assert.match(panel.innerHTML,/href="dia-danh\/vung-tau\/xom-chai-long-son.html"/);
  assert.doesNotMatch(panel.innerHTML,/data-open-place/);
  assert.equal(notice.hidden,false); assert.equal(list.children.filter(n=>!n.hidden).length,1);
  const dc={window:{DV_I18N_STRINGS:{strings:{}}}};
  vm.createContext(dc);vm.runInContext(read('data/i18n-pages.js'),dc);
  for(const lang of ['en','ja','ko','zh-Hans']) {
    const dict=dc.window.DV_I18N_STRINGS.strings[lang];
    assert.ok(dict['Xem trong danh mục Đà Lạt →']);
    assert.ok(dict['Ba góc ảnh, năm điểm dừng']);
    assert.ok(dict['Nhóm này chưa có địa danh được định vị trên ảnh. Chọn địa danh trong danh sách để xem chi tiết.']);
  }
  assert.match(read('css/photo-map.css'),/@media \(max-width: 600px\)[\s\S]*?\.pmap-list \{ display: flex; flex-direction: column; \}/);
  console.log('PASS: '+tested+' actual pin/viewport cases × zoom/reset; map filter/panel and source/license links; mobile list CSS; four locale additions.');
})().catch(e=>{console.error(e);process.exitCode=1;});
