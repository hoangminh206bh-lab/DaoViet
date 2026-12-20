/* ============================================================
   ĐÀ LẠT 3D — Camera bám theo cuộn (Three.js)
   Cuộn tới đâu, cảnh 3D lướt đúng tới đó: vị trí camera suy ra
   trực tiếp từ vị trí cuộn, nên nội dung và cảnh nền luôn khớp
   nhau từng nhịp. Khung ảnh 3D lướt qua, mờ dần khi camera tới
   gần, rồi camera dừng lại ngắm cảnh khi tới mốc của thẻ.
   ============================================================ */

(function () {
  'use strict';

  /* Chấm mục luôn đặt theo mục đang nằm giữa màn hình, tính từ vị trí thật của
     các mục mỗi lần cuộn. Không dựa vào sự kiện bật/tắt của IntersectionObserver:
     khi cuộn nhanh qua nhiều mục, chấm có thể dừng ở một mục đã đi qua. */
  function markCentreDot(list, buttons) {
    var mid = window.innerHeight / 2, best = 0, bestD = Infinity;
    for (var i = 0; i < list.length; i++) {
      var r = list[i].getBoundingClientRect();
      var d = (r.top <= mid && r.bottom >= mid) ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
      if (d < bestD) { bestD = d; best = i; }
    }
    for (var j = 0; j < buttons.length; j++) {
      var on = j === best;
      buttons[j].classList.toggle('active', on);
      // Trạng thái hiện tại phải được thông báo cho trình đọc màn hình, không chỉ bằng màu.
      buttons[j].setAttribute('aria-current', on ? 'step' : 'false');
    }
    return best;
  }

  /* Bộ chọn điểm dừng đồng bộ với mục đang xem. Không ghi đè khi người dùng
     đang mở bộ chọn, để lựa chọn của họ không bị cướp giữa chừng. */
  function syncStopPicker(list, index) {
    var picker = document.getElementById('tour-stop');
    var sec = list[index];
    if (!picker || !sec || !sec.id || document.activeElement === picker) return;
    if (picker.value === sec.id) return;
    if (picker.querySelector('option[value="' + sec.id + '"]')) picker.value = sec.id;
  }

  /* ---------- Danh sách địa danh (khớp thứ tự với dalat-3d.html) ---------- */
  var DATASET = window.DA_LAT_DETAILS || [];
  // Tra ảnh theo chính id mốc của địa danh (`p.stop`), không theo thứ tự mảng:
  // thêm/bớt/đổi thứ tự dữ liệu sẽ không làm ảnh 3D gán sai địa danh.
  var BY_STOP = {};
  DATASET.forEach(function (p) { if (p && p.stop) BY_STOP[p.stop] = p; });
  function landmarkFromPlace(p) {
    return {
      id: p.id, stop: p.stop, main: p.image, sub: p.secondaryImage,
      sourceStop: Number(String(p.stop).slice(3)) || 0
    };
  }
  var tourStops = window.DA_LAT_TOUR_STOPS || [];
  /* Bỏ địa danh đánh dấu tour:false (chưa có cảnh 3D) khỏi hành trình 3D;
     danh sách, tìm kiếm và trang chi tiết vẫn có đủ. */
  var TOURABLE = DATASET.filter(function (p) { return p && p.tour !== false; });
  var LANDMARKS = (tourStops.length
    ? tourStops.map(function (stop) { return BY_STOP[stop]; }).filter(Boolean)
    : TOURABLE).map(landmarkFromPlace);

  // Không để trình duyệt tự khôi phục vị trí cuộn cũ khi mở lại trang
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  // Thiết bị di động / máy yếu: giảm chi tiết để cuộn mượt
  var IS_LOW = window.matchMedia('(max-width: 820px), (pointer: coarse)').matches;

  // Người dùng yêu cầu giảm chuyển động: bỏ cuộn mượt, bỏ đung đưa/thả trôi và
  // để camera đứng đúng mốc thay vì bay. Theo dõi thay đổi tuỳ chọn giữa chừng.
  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduceMotion = motionQuery.matches;
  var onMotionChange = function (e) { reduceMotion = e.matches; };
  if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionChange);
  else if (motionQuery.addListener) motionQuery.addListener(onMotionChange);
  function scrollBehavior() { return reduceMotion ? 'auto' : 'smooth'; }

  var canvas = document.getElementById('scene3d');
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: !IS_LOW, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    canvas.style.display = 'none';
    document.body.classList.add('dv-no-webgl');
    document.getElementById('btnTop').addEventListener('click', function(){window.scrollTo({top:0,behavior:scrollBehavior()});});
    document.getElementById('loader').classList.add('done');
    // Không có WebGL: vẫn dựng thanh chấm để cuộn tới từng mục (không có camera 3D).
    var fbDots = document.getElementById('dotsNav');
    if (fbDots) {
      var fbSections = Array.prototype.slice.call(document.querySelectorAll('.hero, .landmark, .tips'));
      var fbButtons = fbSections.map(function (sec, i) {
        var title = sec.classList.contains('hero') ? 'Giới thiệu' : sec.classList.contains('tips') ? 'Mẹo du lịch' : ((sec.querySelector('h2') || {}).textContent || ('Mục ' + (i + 1))).trim();
        var btn = document.createElement('button'); btn.title = title; btn.setAttribute('aria-label', title);
        btn.addEventListener('click', function () { sec.scrollIntoView({ behavior: scrollBehavior(), block: 'start' }); });
        fbDots.appendChild(btn); return btn;
      });
      var fbSync = function () {
        var best = markCentreDot(fbSections, fbButtons);
        syncStopPicker(fbSections, best);
      };
      window.addEventListener('scroll', fbSync, { passive: true });
      window.addEventListener('resize', fbSync);
      fbSync();
    }
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, IS_LOW ? 1 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  var scene = new THREE.Scene();
  // Nền do CSS của #scene3d vẽ (ảnh thật + lớp phủ), canvas để trong suốt.
  renderer.setClearColor(0x000000, 0);
  scene.fog = new THREE.Fog(0x0b1026, 8, 55); // sương mù dày — camera bay xuyên qua

  var BASE_FOV = 55;
  var camera = new THREE.PerspectiveCamera(BASE_FOV, window.innerWidth / window.innerHeight, 0.1, 400);
  camera.position.set(0, 5.2, 9);

  /* ---------- Ánh sáng ---------- */
  scene.add(new THREE.HemisphereLight(0xbfd4ff, 0x1a2340, 0.75));
  var moon = new THREE.DirectionalLight(0xfff2d9, 0.85);
  moon.position.set(12, 24, 10);
  scene.add(moon);

  /* ---------- Mặt đất + vệt sáng dẫn đường ---------- */
  // Texture nhiễu nhẹ cho mặt đất bớt phẳng
  /* (không dùng nữa — nền là ảnh thật) */
  function groundTexture() {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#101c36';
    ctx.fillRect(0, 0, 128, 128);
    for (var i = 0; i < 4200; i++) {
      var g = Math.random();
      ctx.fillStyle = 'rgba(' + (16 + g * 14) + ',' + (28 + g * 18) + ',' + (52 + g * 26) + ',0.4)';
      ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(46, 130);
    return tex;
  }

  /* Mặt đất + vệt sáng dẫn đường: đã bỏ.
     Nền giờ là ảnh bình minh thật phủ toàn màn hình (css/style.css), nên tấm
     mặt đất phẳng màu xanh đậm tạo một đường cắt ngang rất giả ở giữa khung hình.
     Bỏ đi thì ảnh thật hiện ra liền mạch, chỉ còn sương và cánh hoa bay phía trước. */
  // (hàm groundTexture() bên trên được giữ lại nhưng không còn dùng — xem ghi chú dưới)

  /* ---------- Cây cối mô hình 3D đã bỏ ----------
     Trước đây hai bên đường có rừng thông low-poly + bụi cây + núi nón của Three.js.
     Chúng nằm ngay sau khung ảnh địa danh nên trông giả khi đặt cạnh ảnh thật.
     Nay cảnh nền là ảnh bình minh Đà Lạt thật (xem #scene3d trong css/style.css),
     chỉ còn mặt đất, vệt sáng dẫn đường, sương và cánh hoa để giữ cảm giác bay. */
  /* ---------- Texture tròn mềm (sao, cánh hoa, sương) ---------- */
  function softCircleTexture() {
    var c = document.createElement('canvas');
    c.width = c.height = 64;
    var ctx = c.getContext('2d');
    var grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.6, 'rgba(255,255,255,.55)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }
  var softTex = softCircleTexture();

  /* ---------- Sao trời ---------- */
  function makePoints(count, spread, color, size, opacity) {
    var geo = new THREE.BufferGeometry();
    var pos = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * spread.x;
      pos[i * 3 + 1] = spread.yMin + Math.random() * (spread.yMax - spread.yMin);
      pos[i * 3 + 2] = spread.zMax - Math.random() * (spread.zMax - spread.zMin);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({
      color: color, size: size, transparent: true, opacity: opacity,
      sizeAttenuation: true, depthWrite: false, map: softTex
    });
    return new THREE.Points(geo, mat);
  }
  var STAR_COUNT = IS_LOW ? 210 : 700;
  var stars = makePoints(STAR_COUNT, { x: 140, yMin: 10, yMax: 55, zMin: -220, zMax: 15 }, 0xffffff, 0.35, 0.8);
  scene.add(stars);

  /* ---------- Cánh hoa rơi ---------- */
  var PETAL_COUNT = IS_LOW ? 35 : 140;
  var petals = makePoints(PETAL_COUNT, { x: 32, yMin: 0, yMax: 15, zMin: -165, zMax: 10 }, 0xffb3c6, 0.22, 0.55);
  scene.add(petals);
  var petalSpeeds = new Float32Array(PETAL_COUNT);
  for (var p = 0; p < PETAL_COUNT; p++) petalSpeeds[p] = 0.008 + Math.random() * 0.02;

  /* ---------- Màn sương trôi (camera bay xuyên qua) ---------- */
  var mists = [];
  // Điện thoại: rất ít sprite sương, vì mỗi sprite là một lớp phủ kín màn hình (overdraw)
  var MIST_COUNT = IS_LOW ? 12 : 90;
  for (var s = 0; s < MIST_COUNT; s++) {
    var mistMat = new THREE.SpriteMaterial({
      map: softTex, color: 0xdfe8ff, transparent: true,
      opacity: 0.045 + Math.random() * 0.055, depthWrite: false
    });
    var mist = new THREE.Sprite(mistMat);
    var sc = IS_LOW ? 5 + Math.random() * 5 : 7 + Math.random() * 9;
    mist.scale.set(sc, sc * 0.55, 1);
    // một phần đám sương nằm ngay hành lang bay để camera lao xuyên qua
    var mx = s < (IS_LOW ? 6 : 22) ? (Math.random() - 0.5) * 12 : (Math.random() - 0.5) * 34;
    mist.position.set(mx, 1.2 + Math.random() * 6.5, 5 - Math.random() * 200);
    mist.userData = { baseX: mist.position.x, baseY: mist.position.y, phase: Math.random() * Math.PI * 2 };
    scene.add(mist);
    mists.push(mist);
  }

  /* ---------- Sương mù sát mặt đất (che đường chân trời) ---------- */
  var groundFog = [];
  var GFOG_COUNT = IS_LOW ? 7 : 42;
  for (var gf = 0; gf < GFOG_COUNT; gf++) {
    var gfMat = new THREE.SpriteMaterial({
      map: softTex, color: 0xcfdcff, transparent: true,
      opacity: 0.05 + Math.random() * 0.035, depthWrite: false
    });
    var gfs = new THREE.Sprite(gfMat);
    var gsc = IS_LOW ? 9 + Math.random() * 7 : 11 + Math.random() * 11;
    gfs.scale.set(gsc, gsc * 0.42, 1);
    gfs.position.set((Math.random() - 0.5) * 34, 0.6 + Math.random() * 1.6, 4 - Math.random() * 200);
    gfs.userData = { baseX: gfs.position.x, phase: Math.random() * Math.PI * 2 };
    scene.add(gfs);
    groundFog.push(gfs);
  }

  /* ---------- Khung ảnh 3D cho từng địa danh (ảnh chính + ảnh phụ) ---------- */
  var FRAME_GAP = 16;
  var frameZ = function (i) { return -14 - i * FRAME_GAP; };
  // Khung ảnh luôn đặt ngược phía với thẻ mô tả (thẻ 1 bên trái -> ảnh bên phải)
  var frameX = function (i) { return i % 2 === 0 ? 4.6 : -4.6; };
  var subX   = function (i) { return frameX(i) * 0.4; };

  // Danh sách khung ảnh 3D — dùng để làm mờ dần khi camera lướt sát qua (khỏi che chữ)
  var PANELS = [];

  function makeFrame(tex, maxW, maxH, borderColor) {
    var img = tex.image;
    var aspect = img.width / img.height;
    var w, h;
    if (aspect > maxW / maxH) { w = maxW; h = maxW / aspect; }
    else { h = maxH; w = maxH * aspect; }

    var group = new THREE.Group();
    var border = new THREE.Mesh(
      new THREE.PlaneGeometry(w + 0.4, h + 0.4),
      new THREE.MeshBasicMaterial({ color: borderColor, transparent: true })
    );
    border.position.z = -0.06;
    var photo = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true })
    );
    // Không dùng PointLight nữa (rất nặng trên điện thoại).
    // Quầng sáng mờ chỉ thêm ở máy mạnh; điện thoại bỏ hẳn để đỡ một lớp phủ trong suốt.
    if (!IS_LOW) {
      var glow = new THREE.Mesh(
        new THREE.PlaneGeometry(w + 1.2, h + 1.2),
        new THREE.MeshBasicMaterial({ color: 0xff8fab, transparent: true, opacity: 0.06 })
      );
      glow.position.z = -0.12;
      group.add(glow);
    }
    group.add(border, photo);
    PANELS.push({ group: group, mats: [border.material, photo.material], last: 1 });
    return group;
  }

  /* ---------- Màn hình chờ tải ---------- */
  var loaderEl = document.getElementById('loader');
  var loaderFill = document.getElementById('loaderFill');
  var loaderText = document.getElementById('loaderText');
  var texturesPending = 0, texturesSettled = 0, loaderClosed = false;
  function closeLoader() {
    if (loaderClosed) return;
    loaderClosed = true;
    loaderEl.classList.add('done');
  }
  function textureSettled() {
    texturesSettled++;
    var pct = texturesPending ? Math.round((texturesSettled / texturesPending) * 100) : 100;
    loaderFill.style.width = pct + '%';
    loaderText.textContent = 'Đang chuẩn bị hành trình… ' + pct + '%';
    if (texturesSettled >= texturesPending) closeLoader();
  }
  // Nếu một ảnh treo (mạng chậm, tệp lỗi) thì vẫn mở trang sau 12 giây, không giam người đọc ở màn hình chờ.
  setTimeout(closeLoader, 12000);

  var textureLoader = new THREE.TextureLoader();
  var frameAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), IS_LOW ? 2 : 4);
  function prepareFrameTexture(tex) {
    // The image planes are viewed obliquely while scrolling; modest anisotropy
    // keeps detail sharper without changing camera motion or mipmap defaults.
    if (IS_LOW && tex.image && Math.max(tex.image.width, tex.image.height) > 768) {
      var im = tex.image, ratio = 768 / Math.max(im.width, im.height), reducedImg = document.createElement('canvas');
      reducedImg.width = Math.round(im.width * ratio); reducedImg.height = Math.round(im.height * ratio);
      reducedImg.getContext('2d').drawImage(im, 0, 0, reducedImg.width, reducedImg.height);
      tex.image = reducedImg; tex.needsUpdate = true;
    }
    tex.anisotropy = frameAnisotropy;
    // Texture tự tạo từ <img> trong thẻ không đi qua TextureLoader, nên phải tự
    // đánh dấu cần nạp lên GPU; thiếu bước này khung chỉ hiện nền viền màu.
    tex.needsUpdate = true;
    return tex;
  }

  /* Ảnh trong thẻ nội dung và khung ảnh 3D là cùng một tệp. Tái sử dụng chính
     phần tử <img> đã có trong thẻ làm texture để trình duyệt chỉ tải/giải mã một
     lần; nếu ảnh chưa tải xong hoặc lỗi thì tải bằng TextureLoader như cũ. */
  function frameTexture(src, img, done) {
    var finished = false;
    function finish(tex) {
      if (finished) return;
      finished = true;
      if (tex) prepareFrameTexture(tex);
      done(tex);                 // tex = null khi ảnh lỗi: bỏ qua khung đó, tour vẫn chạy
      textureSettled();
    }
    function loadWithTextureLoader() {
      textureLoader.load(src, function (tex) { finish(tex); }, undefined, function () { finish(null); });
    }
    if (img && img.complete && img.naturalWidth > 0) {
      finish(new THREE.Texture(img));
      return;
    }
    if (!img) { loadWithTextureLoader(); return; }
    var fallbackTimer = setTimeout(function () {
      cleanup();
      loadWithTextureLoader();
    }, 6000);
    function cleanup() {
      clearTimeout(fallbackTimer);
      img.removeEventListener('load', onLoad);
      img.removeEventListener('error', onError);
    }
    function onLoad() { cleanup(); finish(new THREE.Texture(img)); }
    function onError() { cleanup(); loadWithTextureLoader(); }
    img.addEventListener('load', onLoad);
    img.addEventListener('error', onError);
    // Ảnh trong thẻ đang lazy: chủ động nạp nó, thay vì chờ người dùng cuộn tới.
    if (img.loading !== 'eager') img.loading = 'eager';
  }

  // Ảnh trong thẻ của từng địa danh, dùng lại làm texture (nếu cùng tệp).
  function cardImageFor(lm) {
    var sec = lm.stop && document.getElementById(lm.stop);
    var img = sec && sec.querySelector('.card-img img');
    if (!img) return null;
    var src = img.getAttribute('src') || '';
    return src === lm.main ? img : null;
  }

  LANDMARKS.forEach(function (lm, i) {
    // Khung ảnh Thung lũng Tình Yêu giữ nhỏ hơn để không phóng ảnh nguồn quá mức.
    var isLoveValley = lm.id === 'thunglungtinhyeu';
    var mainImg = cardImageFor(lm);
    texturesPending++;
    frameTexture(lm.main, mainImg, function (tex) {
      if (!tex) return;
      // Ảnh nguồn của Thung lũng Tình Yêu chỉ 583×343 khi khung này được tạo;
      // bản hiện tại đã rộng 1.400 px nhưng vẫn giữ khung gọn cho cân bố cục.
      var mainMaxW = isLoveValley ? 7.4 : 10;
      var mainMaxH = isLoveValley ? 4.4 : 6.2;
      var f = makeFrame(tex, mainMaxW, mainMaxH, 0xf6c453);
      f.position.set(frameX(i), 2.4, frameZ(i));
      f.rotation.y = frameX(i) < 0 ? 0.32 : -0.32;
      f.userData.lmIndex = i + 1;          // khung chính của địa danh thứ i+1
      scene.add(f);
    });
    // Máy yếu: chỉ giữ khung ảnh chính. Khung phụ là texture phủ thêm mà trên
    // điện thoại gần như luôn bị thẻ nội dung che, nên bỏ để đỡ tải và đỡ vẽ.
    if (lm.sub && !IS_LOW) {
      texturesPending++;
      frameTexture(lm.sub, null, function (tex) {
        if (!tex) return;
        var subMaxW = isLoveValley ? 3.4 : 5.5;
        var subMaxH = isLoveValley ? 2.6 : 3.6;
        var f = makeFrame(tex, subMaxW, subMaxH, 0xff8fab);
        f.position.set(subX(i), 2.1, frameZ(i) - 3);
        f.rotation.y = frameX(i) < 0 ? 0.55 : -0.55;
        f.userData.lmIndex = i + 1;          // khung phụ đi kèm cùng địa danh
        scene.add(f);
      });
    }
  });

  /* Khung ảnh lớn ở cuối hành trình (nền cho phần mẹo du lịch) */
  var lastZ = frameZ(LANDMARKS.length - 1);
  texturesPending++;
  frameTexture('images/detail-secondary-2/langbiang.webp', null, function (tex) {
    if (!tex) return;
    var f = makeFrame(tex, 14, 8, 0xf6c453);
    f.position.set(0, 3.4, lastZ - 24);
    f.userData.lmIndex = LANDMARKS.length + 1;   // khung lớn ứng với phần "mẹo du lịch"
    scene.add(f);
  });
  if (texturesPending === 0) closeLoader();

  /* ---------- Các điểm dừng của camera ---------- */
  var stops = [];
  stops.push({ pos: new THREE.Vector3(0, 5.2, 9), look: new THREE.Vector3(0, IS_LOW ? 1.4 : 2.2, -16) }); // mở đầu
  LANDMARKS.forEach(function (_, i) {
    // Trên điện thoại thẻ nội dung chiếm gần hết màn hình, nên hạ góc nhìn
    // để khung ảnh 3D nằm ở khoảng trời phía trên thẻ.
    stops.push({
      pos:  new THREE.Vector3(frameX(i) * 0.30, IS_LOW ? 3.3 : 2.9, frameZ(i) + (IS_LOW ? 13 : 11)),
      look: new THREE.Vector3(frameX(i) * 0.72, IS_LOW ? 1.7 : 2.3, frameZ(i) - 1)
    });
  });
  stops.push({ pos: new THREE.Vector3(0, 3.4, lastZ - 6), look: new THREE.Vector3(0, 3.4, lastZ - 24) }); // mẹo du lịch

  /* ---------- Ánh xạ cuộn chuột -> khung cảnh gần nhất ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('.hero, .landmark, .tips'));
  var anchors = [];

  // "Điểm neo" của mỗi khung cảnh = lúc thẻ nội dung của nó nằm giữa màn hình.
  // Nhờ vậy camera chỉ bay sang cảnh mới khi đã đọc/ngắm xong thẻ hiện tại,
  // ảnh minh hoạ cuối thẻ không bị "vượt mặt" bởi cảnh 3D phía sau.
  // Vị trí thật của phần tử trong trang, KHÔNG tính hiệu ứng dịch chuyển (transform)
  // của hiệu ứng "hiện dần" — nếu tính cả transform thì mốc neo bị lệch khi thẻ vừa hiện ra.
  function docTop(el) {
    var y = 0;
    while (el) { y += el.offsetTop; el = el.offsetParent; }
    return y;
  }

  function computeAnchors() {
    var vh = window.innerHeight;
    anchors = sections.map(function (sec) {
      var inner = sec.querySelector('.card') ||
                  sec.querySelector('.hero-content') ||
                  sec.querySelector('.tips-content') || sec;
      var absTop = docTop(inner);
      var h = Math.min(inner.offsetHeight, vh * 0.9);
      return Math.max(0, absTop + h / 2 - vh / 2);
    });
    // bảo đảm các mốc tăng dần
    for (var i = 1; i < anchors.length; i++) {
      if (anchors[i] <= anchors[i - 1]) anchors[i] = anchors[i - 1] + 1;
    }
  }
  computeAnchors();

  function continuousFloat() {
    var y = window.scrollY || window.pageYOffset;
    var max = anchors[anchors.length - 1];
    if (y <= anchors[0]) return 0;
    if (y >= max) return stops.length - 1;
    for (var i = 0; i < anchors.length - 1; i++) {
      if (y >= anchors[i] && y <= anchors[i + 1]) {
        var span = anchors[i + 1] - anchors[i];
        return i + (span > 0 ? (y - anchors[i]) / span : 0);
      }
    }
    return 0;
  }

  // Khung cảnh gần nhất so với vị trí cuộn hiện tại
  function currentIndex() {
    var y = window.scrollY || window.pageYOffset;
    var best = 0, bestD = Infinity;
    for (var i = 0; i < anchors.length; i++) {
      var d = Math.abs(y - anchors[i]);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }
  function maxScroll() {
    return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  }
  // Đi tới đúng "điểm neo" của khung cảnh (tâm thẻ nội dung) để camera và nội dung luôn khớp
  function goTo(i) {
    i = Math.max(0, Math.min(anchors.length - 1, i));
    window.scrollTo({ top: Math.min(anchors[i], maxScroll()), behavior: scrollBehavior() });
  }

  /* ============================================================
     CAMERA BÁM THEO CUỘN — "cuộn tới đâu, cảnh lướt tới đó"
     - Vị trí camera suy ra TRỰC TIẾP từ vị trí cuộn: mỗi điểm dừng
       ứng với một mốc neo (tâm thẻ nội dung). Nằm giữa hai mốc thì
       camera nội suy đúng theo tỉ lệ đã cuộn -> nội dung và cảnh 3D
       luôn khớp nhau, không còn cảnh "đuổi theo" hay phải chờ.
     - Một lớp làm mượt rất nhẹ (hằng số thời gian ~0,1 giây) chỉ để
       khử rung khi cuộn bằng bánh xe; gần như không trễ so với tay.
     - Vì mọi thứ tính theo deltaTime nên máy 30fps hay 120fps đều
       cho cùng một tốc độ lướt.
     ============================================================ */
  var ARC = IS_LOW ? 0.12 : 1.20;       // độ vồng của đường bay giữa hai mốc (mobile: rất thấp)
  var ARC_BACK = IS_LOW ? 0.70 : 3.00;  // lùi ra sau khi đi qua giữa hai mốc (không lao sát ảnh)
  var ARC_FAR = 1.15;               // xa hơn chừng này coi như "bay xuyên nhiều địa danh" -> đường thẳng
  var CAM_TAU = IS_LOW ? 0.17 : 0.09;   // hằng số thời gian làm mượt (giây) — mobile chậm hơn
  var CAM_SPEED = IS_LOW ? 1.7 : 4.0;   // tốc độ tối đa của camera (địa danh/giây) — chặn "nhảy cóc"
  var CAM_DT_MAX = 0.05;            // chặn deltaTime riêng cho camera: khung hình khựng không làm camera nhảy
  var camF = 0;                    // camera đang ở đâu trên đường bay (số thực theo chỉ số điểm dừng)
  var swayRamp = 0;                // 0..1: độ hiện diện của hiệu ứng đung đưa khi đứng yên
  var posCur = camera.position.clone();
  var lookCur = stops[0].look.clone();

  // Vị trí camera ứng với "độ cuộn" f (0 = mở đầu, 1 = địa danh 1, ... 10 = mẹo du lịch)
  // arcK: hệ số nhân của vòng cung. Khi camera còn cách đích rất xa (vuốt nhanh xuyên
  // nhiều địa danh) thì arcK -> 0: bay gần như đường thẳng, không còn cảnh vồng lên /
  // lùi ra liên tục ở từng mốc trung gian (nguyên nhân của "các chuyến bay chồng nhau").
  function pathPos(f, out, arcK) {
    if (arcK === undefined) arcK = 1;
    var last = stops.length - 1;
    if (f <= 0) {                                   // còn phía sau điểm đầu: lùi ra xa dần
      out.copy(stops[0].pos);
      out.z += (-f) * FRAME_GAP;
      return out;
    }
    if (f >= last) return out.copy(stops[last].pos);
    var i = Math.floor(f), fr = f - i;
    out.lerpVectors(stops[i].pos, stops[i + 1].pos, fr);
    if (arcK > 0.001) {
      var bump = Math.sin(Math.PI * fr) * arcK;
      out.y += bump * ARC;                          // vồng lên một chút khi lướt qua
      out.z += bump * ARC_BACK;                     // và lùi lại, giữ khoảng cách với ảnh kế
    }
    return out;
  }
  function pathLook(f, out) {
    var last = stops.length - 1;
    if (f <= 0) {
      out.copy(stops[0].look);
      out.z -= (-f) * FRAME_GAP;
      return out;
    }
    if (f >= last) return out.copy(stops[last].look);
    var i = Math.floor(f), fr = f - i;
    return out.lerpVectors(stops[i].look, stops[i + 1].look, fr);
  }

  /* ---------- Thanh tiến trình + chấm điều hướng + gợi ý cuộn ---------- */
  var progressFill = document.getElementById('progressFill');
  var flyHint = document.getElementById('flyHint');
  var lastPct = -1, hintHidden = null, hintTimedOut = false;
  setTimeout(function () { hintTimedOut = true; if (flyHint) { flyHint.classList.add('hide'); } hintHidden = true; }, 4500);
  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.round((window.scrollY / max) * 100) : 0;
    // Chỉ ghi vào DOM khi thật sự đổi -> không việc gì làm thì không tốn khung hình
    if (pct !== lastPct) {
      lastPct = pct;
      // scaleX chạy trên GPU, không bắt trình duyệt dàn trang lại như đổi width
      progressFill.style.transform = 'scaleX(' + (pct / 100) + ')';
    }
    var hide = window.scrollY > 120 || hintTimedOut;
    if (hide !== hintHidden) {
      hintHidden = hide;
      flyHint.classList.toggle('hide', hide);
    }
  }

  var dotsNav = document.getElementById('dotsNav');
  var dotTitles = sections.map(function (sec, i) {
    if (sec.classList.contains('hero')) return 'Giới thiệu';
    if (sec.classList.contains('tips')) return 'Mẹo du lịch';
    var heading = sec.querySelector('h2'); return heading ? heading.textContent.trim() : ('Mục ' + (i + 1));
  });
  sections.forEach(function (sec, i) {
    var b = document.createElement('button');
    b.title = dotTitles[i] || ('Mục ' + (i + 1));
    b.setAttribute('aria-label',b.title);
    b.addEventListener('click', function () { goTo(i); });
    dotsNav.appendChild(b);
  });
  var dots = dotsNav.querySelectorAll('button');

  // Chấm mục + bộ chọn điểm dừng theo vị trí cuộn thật (xem markCentreDot).
  var dotSync = function () {
    var best = markCentreDot(sections, dots);
    syncStopPicker(sections, best);
  };
  window.addEventListener('scroll', dotSync, { passive: true });
  window.addEventListener('resize', dotSync);
  dotSync();

  /* ---------- Hiện dần thẻ giới thiệu khi cuộn tới ---------- */
  var cardObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) en.target.classList.add('visible');
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('.card').forEach(function (c) { cardObserver.observe(c); });

  /* ---------- Điều hướng bằng phím mũi tên ---------- */
  window.addEventListener('keydown', function (e) {
    if(e.target.closest('a,button,select,input,textarea,[contenteditable]')||e.ctrlKey||e.metaKey||e.altKey) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault(); goTo(currentIndex() + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault(); goTo(currentIndex() - 1);
    } else if (e.key === 'Home') {
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
    }
  });

  /* ---------- Vuốt trên cảm ứng ----------
     Trước đây mỗi cú vuốt nhanh còn gọi goTo() nhảy thêm một mục, cộng dồn
     với quán tính cuộn của trình duyệt -> camera giật/nhảy. Nay để trình duyệt
     tự cuộn (quán tính tự nhiên) và camera chỉ bám theo vị trí cuộn.
     ------------------------------------------------------------ */

  /* ---------- Nút quay lại từ đầu ---------- */
  document.getElementById('btnTop').addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: scrollBehavior() });
  });

  /* ---------- Sự kiện cuộn & resize ---------- */
  // Cập nhật ở đây một lần để có giá trị ban đầu; sau đó chạy chung trong vòng rAF
  updateProgress();

  /* Trên điện thoại, mỗi lần thanh địa chỉ của trình duyệt ẩn/hiện thì chiều cao
     vùng nhìn đổi ~60–100px và trình duyệt bắn sự kiện resize. Nếu xử lý mọi
     resize, trang bị dựng lại kích thước canvas + tính lại mốc cuộn giữa lúc
     đang vuốt -> camera và nội dung nhảy. Nên chỉ xử lý khi bề NGANG đổi
     (xoay máy) hoặc chiều cao đổi nhiều (xoay/thu cửa sổ thật). */
  var lastW = window.innerWidth, lastH = window.innerHeight, resizeTick = 0;
  function applyViewportSize() {
    lastW = window.innerWidth;
    lastH = window.innerHeight;
    camera.aspect = lastW / lastH;
    camera.updateProjectionMatrix();
    renderer.setSize(lastW, lastH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, IS_LOW ? 1 : 2));
    computeAnchors();
  }
  window.addEventListener('resize', function () {
    var w = window.innerWidth, h = window.innerHeight;
    if (w === lastW && Math.abs(h - lastH) < 160) return; // chỉ là thanh địa chỉ: bỏ qua
    if (resizeTick) return;
    resizeTick = requestAnimationFrame(function () {
      resizeTick = 0;
      applyViewportSize();
    });
  });

  /* ---------- Khởi tạo: vào đúng địa danh được chọn từ trang chủ ---------- */
  window.addEventListener('load', function () {
    computeAnchors();
    var idx = 0;
    if (location.hash) {
      var el = document.getElementById(location.hash.slice(1));
      if (el) {
        var found = sections.indexOf(el);
        if (found >= 0) idx = found;
      }
    }
    // Vào thẳng bằng #lm-3...: tự căn đúng mốc neo của thẻ (trình duyệt chỉ cuộn tới
    // mép trên của mục nên dễ lệch), rồi để camera trượt tới cho khớp nội dung.
    if (idx > 0) {
      // Trình duyệt tự cuộn tới mép trên của #lm-x (và cuộn mượt), trong khi mốc neo
      // của mình là tâm thẻ -> căn lại vài khung cho tới khi khớp hẳn.
      var stopAlign = false, deadline = performance.now() + 1200;
      var cancelAlign = function () { stopAlign = true; };
      window.addEventListener('touchstart', cancelAlign, { passive: true, once: true });
      window.addEventListener('wheel', cancelAlign, { passive: true, once: true });
      window.addEventListener('keydown', cancelAlign, { once: true });
      var align = function () {
        if (stopAlign) return;
        computeAnchors();
        var prevBehavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(0, Math.min(anchors[idx], maxScroll()));
        document.documentElement.style.scrollBehavior = prevBehavior;
        if (performance.now() < deadline) setTimeout(align, 50);
      };
      align();
    }
    // Đứng hơi lùi về phía sau rồi trượt tới mốc thật: cảm giác "đáp xuống" rất ngắn
    camF = reduceMotion ? idx : idx - 0.35;
    pathPos(camF, posCur);
    pathLook(camF, lookCur);
    camera.position.copy(posCur);
    camera.lookAt(lookCur);
    lastFrameAt = performance.now();
  });

  /* ---------- Vòng lặp animation ---------- */
  var clock = new THREE.Clock();
  var frameNo = 0;

  var lastFrameAt = performance.now();
  var emaFrame = 16;   // thời gian khung hình trung bình (ms) để tự hạ chất lượng khi máy yếu

  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden) return; // tab bị ẩn: không vẽ, không tốn pin
    var now = performance.now();

    // deltaTime (giây). Chặn ở 0.25s để khi quay lại tab cũ camera không nhảy cóc.
    var dt = Math.min((now - lastFrameAt) / 1000, 0.25);
    if (dt <= 0) return;

    // Máy quá yếu (khung hình trung bình > ~34ms) thì vẽ cách khung cho trang khỏi ì
    emaFrame = emaFrame * 0.9 + (now - lastFrameAt) * 0.1;
    var skipDraw = IS_LOW && emaFrame > 26 && (frameNo & 1) === 1;  // máy yếu thì hạ còn ~30 hình/giây
    if (skipDraw) { frameNo++; return; }
    lastFrameAt = now;

    var t = clock.getElapsedTime();

    /* ---- Camera bám theo vị trí cuộn ---- */
    var targetF = Math.max(0, Math.min(stops.length - 1, continuousFloat()));

    /* Một "chuyến bay" duy nhất, luôn hướng tới vị trí cuộn MỚI NHẤT:
       - Làm mượt theo hằng số thời gian CAM_TAU (chậm, đều, không phụ thuộc fps).
       - Chặn tốc độ CAM_SPEED (địa danh/giây) để một cú vuốt xuyên nhiều địa danh
         không biến thành cú nhảy cóc; tốc độ nới ra khi còn xa đích và tự ghìm lại
         khi gần tới -> vào đích êm, không giật ở mét cuối.
       - Không có hàng đợi: nếu người dùng đổi hướng giữa chừng, camera bỏ đích cũ
         ngay và đi theo đích mới (không bao giờ có hai chuyến bay cùng lúc). */
    var diff = targetF - camF;
    var adiff = Math.abs(diff);
    if (reduceMotion) {
      // Giảm chuyển động: camera đứng ngay mốc của nội dung, không bay, không vòng cung.
      camF = targetF;
      diff = 0;
      adiff = 0;
    } else if (adiff > 0.0008) {
      var cdt = Math.min(dt, CAM_DT_MAX);   // khựng khung hình: camera đi tiếp từ từ, không nhảy cóc
      var step = diff * (1 - Math.exp(-cdt / CAM_TAU));
      var maxStep = CAM_SPEED * Math.min(2.2, 0.55 + adiff * 0.55) * cdt;
      if (step > maxStep) step = maxStep;
      else if (step < -maxStep) step = -maxStep;
      camF += step;
      if (Math.abs(targetF - camF) < 0.0008) camF = targetF;
    } else if (camF !== targetF) {
      camF = targetF;                    // khớp hẳn mốc: không rung, không trôi
    }

    // Càng xa đích thì vòng cung càng dẹt (bay nhanh = đường thẳng, không "chồng chuyến bay")
    var arcK = reduceMotion ? 0 : 1 - Math.min(1, adiff / ARC_FAR);

    pathPos(camF, posCur, arcK);
    pathLook(camF, lookCur);
    camera.position.copy(posCur);
    camera.lookAt(lookCur);

    /* Đứng yên (đã tới mốc): chỉ đung đưa rất nhẹ cho khung cảnh "thở".
       Biên độ đã giảm mạnh và được nhân với swayRamp để hiệu ứng hiện ra/ tan đi
       từ từ, không bật/tắt đột ngột lúc camera vừa dừng. */
    var atRest = !reduceMotion && adiff < 0.0015 ? 1 : 0;
    swayRamp += (atRest - swayRamp) * (1 - Math.exp(-dt / 0.35));
    if (swayRamp > 0.002) {
      var amp = (IS_LOW ? 0.035 : 0.10) * swayRamp;
      camera.position.x += (Math.sin(t * 0.11) * 0.30 + Math.sin(t * 0.41) * 0.05) * amp;
      camera.position.y += (Math.sin(t * 0.09) * 0.10 + Math.sin(t * 0.62) * 0.03) * amp;
      camera.lookAt(lookCur.x + Math.sin(t * 0.07) * 0.12 * amp, lookCur.y, lookCur.z);
    }

    updateProgress();

    // Cánh hoa rơi (máy yếu: cập nhật cách khung hình để đỡ giật)
    frameNo++;
    // Đang lướt nhanh trên điện thoại thì bỏ qua cánh hoa + sương trôi cho nhẹ máy
    var fastScroll = IS_LOW && Math.abs(targetF - camF) > 0.02;
    if (!reduceMotion && (!IS_LOW || (!fastScroll && frameNo % 2 === 0))) {
      var pos = petals.geometry.attributes.position;
      var arr = pos.array;
      for (var i = 0; i < pos.count; i++) {
        var y = arr[i * 3 + 1] - petalSpeeds[i] * (IS_LOW ? 2 : 1);
        if (y < 0.2) y = 13 + Math.random() * 3;
        arr[i * 3 + 1] = y;
        arr[i * 3] += Math.sin(t * 0.8 + i) * 0.004;
      }
      pos.needsUpdate = true;
    }

    // Sương trôi (khi lướt nhanh thì đứng yên cho khỏi tốn CPU)
    if (!reduceMotion && !fastScroll) {
      for (var k = 0; k < groundFog.length; k++) {
        var gfog = groundFog[k];
        gfog.position.x = gfog.userData.baseX + Math.sin(t * 0.035 + gfog.userData.phase) * 3;
      }
      for (var j = 0; j < mists.length; j++) {
        var mist = mists[j];
        mist.position.x = mist.userData.baseX + Math.sin(t * 0.05 + mist.userData.phase) * 2.2;
        mist.position.y = mist.userData.baseY + Math.sin(t * 0.07 + mist.userData.phase) * 0.6;
      }
    }

    /* Ảnh 3D hiện theo địa danh đang xem:
       - chỉ khung của địa danh hiện tại (chính + phụ) là hiện rõ;
       - lùi về hai phía thì mờ hẳn, nên không còn cảnh nhiều khung chồng chéo
         trên ảnh nền thật (từ khi bỏ rừng thông mô hình, các khung phía trước
         lộ ra hết và rất rối);
       - sát qua (dist < 8) vẫn mờ để không có tấm ảnh nào phủ kín màn hình. */
    for (var pi = 0; pi < PANELS.length; pi++) {
      var pn = PANELS[pi];
      var dist = camera.position.z - pn.group.position.z;  // dương = ảnh đang ở phía trước
      var near = Math.min(1, Math.max(0, (dist - 1.2) / 6.8));   // mờ khi lướt sát qua
      var lmIdx = pn.group.userData.lmIndex;
      var idxFade = 1;
      if (lmIdx !== undefined) {
        var gap = Math.abs(camF - lmIdx);
        idxFade = 1 - Math.min(1, Math.max(0, (gap - 0.32) / 0.42)); // hiện rõ quanh mốc, xa thì mờ
      }
      var op = near * idxFade;
      if (op < 0.004) op = 0;
      if (Math.abs(op - pn.last) > 0.02) {
        pn.last = op;
        for (var mi = 0; mi < pn.mats.length; mi++) pn.mats[mi].opacity = op;
      }
    }

    // Sao xoay chậm
    if (!reduceMotion) stars.rotation.y = t * 0.005;

    renderer.render(scene, camera);
  }
  animate();
})();
