/* ============================================================
   ĐÀ LẠT 3D — Camera bay từng chặng xuyên sương mù (Three.js)
   Cuộn tới đâu, camera cất cánh bay theo vòng cung qua màn
   sương, nghiêng khi rẽ, giãn góc nhìn khi tăng tốc rồi đáp
   xuống khung cảnh mới và lơ lửng ngắm cảnh.
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Danh sách địa danh (khớp thứ tự với dalat-3d.html) ---------- */
  var LANDMARKS = [
    { main: 'images/xuanhuong.jpg', sub: 'images/xuanhuong-2.jpg' }, // 1. Hồ Xuân Hương
    { main: 'images/lamvien.jpg',   sub: 'images/lamvien-2.jpg' },   // 2. Quảng trường Lâm Viên
    { main: 'images/langbiang.jpg', sub: 'images/langbiang-2.jpg' }, // 3. Núi Langbiang
    { main: 'images/caudat.jpg',    sub: 'images/caudat-2.jpg' },    // 4. Đồi chè Cầu Đất
    { main: 'images/ga.jpg',        sub: 'images/ga-2.jpg' },        // 5. Ga Đà Lạt
    { main: 'images/dinh.jpg',      sub: 'images/dinh-2.jpg' },      // 6. Dinh Bảo Đại
    { main: 'images/datanla.jpg',   sub: 'images/datanla-2.jpg' },   // 7. Thác Datanla
    { main: 'images/crazy.jpg',     sub: 'images/crazy-2.jpg' },     // 8. Crazy House
    { main: 'images/truclam.jpg',   sub: 'images/truclam-2.jpg' }    // 9. Thiền viện Trúc Lâm
  ];

  var canvas = document.getElementById('scene3d');
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  } catch (e) {
    canvas.style.display = 'none';
    document.getElementById('loader').classList.add('done');
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1026);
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

  var ground = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 440),
    new THREE.MeshStandardMaterial({ color: 0x22314f, roughness: 1, map: groundTexture() })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, -95);
  scene.add(ground);

  var trail = new THREE.Mesh(
    new THREE.PlaneGeometry(0.35, 440),
    new THREE.MeshBasicMaterial({ color: 0xff8fab, transparent: true, opacity: 0.18 })
  );
  trail.rotation.x = -Math.PI / 2;
  trail.position.set(0, 0.03, -95);
  scene.add(trail);

  /* ---------- Rừng thông hai bên đường (tránh khung ảnh) ---------- */
  var trunkGeo = new THREE.CylinderGeometry(0.16, 0.24, 0.9, 6);
  var trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3220, roughness: 1 });
  var pineGeo = new THREE.ConeGeometry(1.25, 3.6, 7);
  var pineMat = new THREE.MeshStandardMaterial({ color: 0x14402e, roughness: 1, flatShading: true });

  function makePine(scale) {
    var g = new THREE.Group();
    var trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 0.45;
    var top = new THREE.Mesh(pineGeo, pineMat);
    top.position.y = 2.4;
    g.add(trunk, top);
    g.scale.setScalar(scale);
    return g;
  }
  for (var t = 0; t < 80; t++) {
    var side = t % 2 === 0 ? -1 : 1;
    var pine = makePine(0.7 + Math.random() * 1.1);
    pine.position.set(side * (13 + Math.random() * 9), 0, 8 - Math.random() * 185);
    pine.rotation.y = Math.random() * Math.PI;
    scene.add(pine);
  }

  /* ---------- Bụi cây thấp ven đường (tạo cảm giác bay) ---------- */
  var bushGeo = new THREE.IcosahedronGeometry(0.9, 0);
  var bushMats = [
    new THREE.MeshStandardMaterial({ color: 0x1b5138, roughness: 1, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x24613f, roughness: 1, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x163f2c, roughness: 1, flatShading: true })
  ];
  for (var b = 0; b < 110; b++) {
    var bush = new THREE.Mesh(bushGeo, bushMats[b % 3]);
    var bs = 0.45 + Math.random() * 0.9;
    bush.scale.set(bs * (1 + Math.random()), bs * (0.5 + Math.random() * 0.5), bs * (1 + Math.random()));
    bush.position.set(
      (Math.random() < 0.5 ? -1 : 1) * (6.5 + Math.random() * 16),
      0.2,
      8 - Math.random() * 200
    );
    bush.rotation.y = Math.random() * Math.PI;
    scene.add(bush);
  }

  /* ---------- Núi xa ---------- */
  var mountainMat = new THREE.MeshStandardMaterial({ color: 0x16224a, roughness: 1, flatShading: true });
  for (var m = 0; m < 14; m++) {
    var h = 22 + Math.random() * 20;
    var mountain = new THREE.Mesh(new THREE.ConeGeometry(18 + Math.random() * 14, h, 7), mountainMat);
    var mSide = m % 2 === 0 ? -1 : 1;
    mountain.position.set(
      mSide * (40 + Math.random() * 22),
      h / 2 - 3,
      -20 - m * 16 - Math.random() * 14
    );
    scene.add(mountain);
  }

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
  var stars = makePoints(700, { x: 140, yMin: 10, yMax: 55, zMin: -220, zMax: 15 }, 0xffffff, 0.35, 0.8);
  scene.add(stars);

  /* ---------- Cánh hoa rơi ---------- */
  var petals = makePoints(380, { x: 32, yMin: 0, yMax: 15, zMin: -165, zMax: 10 }, 0xffb3c6, 0.3, 0.9);
  scene.add(petals);
  var petalSpeeds = new Float32Array(380);
  for (var p = 0; p < 380; p++) petalSpeeds[p] = 0.008 + Math.random() * 0.02;

  /* ---------- Màn sương trôi (camera bay xuyên qua) ---------- */
  var mists = [];
  for (var s = 0; s < 90; s++) {
    var mistMat = new THREE.SpriteMaterial({
      map: softTex, color: 0xdfe8ff, transparent: true,
      opacity: 0.045 + Math.random() * 0.055, depthWrite: false
    });
    var mist = new THREE.Sprite(mistMat);
    var sc = 7 + Math.random() * 9;
    mist.scale.set(sc, sc * 0.55, 1);
    // một phần đám sương nằm ngay hành lang bay để camera lao xuyên qua
    var mx = s < 22 ? (Math.random() - 0.5) * 12 : (Math.random() - 0.5) * 34;
    mist.position.set(mx, 1.2 + Math.random() * 6.5, 5 - Math.random() * 200);
    mist.userData = { baseX: mist.position.x, baseY: mist.position.y, phase: Math.random() * Math.PI * 2 };
    scene.add(mist);
    mists.push(mist);
  }

  /* ---------- Sương mù sát mặt đất (che đường chân trời) ---------- */
  var groundFog = [];
  for (var gf = 0; gf < 42; gf++) {
    var gfMat = new THREE.SpriteMaterial({
      map: softTex, color: 0xcfdcff, transparent: true,
      opacity: 0.05 + Math.random() * 0.035, depthWrite: false
    });
    var gfs = new THREE.Sprite(gfMat);
    var gsc = 11 + Math.random() * 11;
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

  function makeFrame(tex, maxW, maxH, borderColor) {
    var img = tex.image;
    var aspect = img.width / img.height;
    var w, h;
    if (aspect > maxW / maxH) { w = maxW; h = maxW / aspect; }
    else { h = maxH; w = maxH * aspect; }

    var group = new THREE.Group();
    var glow = new THREE.Mesh(
      new THREE.PlaneGeometry(w + 1.2, h + 1.2),
      new THREE.MeshBasicMaterial({ color: 0xff8fab, transparent: true, opacity: 0.06 })
    );
    glow.position.z = -0.12;
    var border = new THREE.Mesh(
      new THREE.PlaneGeometry(w + 0.4, h + 0.4),
      new THREE.MeshBasicMaterial({ color: borderColor })
    );
    border.position.z = -0.06;
    var photo = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    var light = new THREE.PointLight(0xff8fab, 0.7, 22);
    light.position.set(0, 0.5, 2.5);
    group.add(glow, border, photo, light);
    return group;
  }

  /* ---------- Màn hình chờ tải ---------- */
  var loaderEl = document.getElementById('loader');
  var loaderFill = document.getElementById('loaderFill');
  var loaderText = document.getElementById('loaderText');
  var manager = new THREE.LoadingManager();
  manager.onProgress = function (url, loaded, total) {
    var pct = Math.round((loaded / total) * 100);
    loaderFill.style.width = pct + '%';
    loaderText.textContent = 'Đang chuẩn bị chuyến bay… ' + pct + '%';
  };
  manager.onLoad = function () {
    setTimeout(function () { loaderEl.classList.add('done'); }, 350);
  };

  var loader = new THREE.TextureLoader(manager);
  LANDMARKS.forEach(function (lm, i) {
    loader.load(lm.main, function (tex) {
      var f = makeFrame(tex, 10, 6.2, 0xf6c453);
      f.position.set(frameX(i), 2.4, frameZ(i));
      f.rotation.y = frameX(i) < 0 ? 0.32 : -0.32;
      scene.add(f);
    });
    loader.load(lm.sub, function (tex) {
      var f = makeFrame(tex, 5.5, 3.6, 0xff8fab);
      f.position.set(subX(i), 2.1, frameZ(i) - 3);
      f.rotation.y = frameX(i) < 0 ? 0.55 : -0.55;
      scene.add(f);
    });
  });

  /* Khung ảnh lớn ở cuối hành trình (nền cho phần mẹo du lịch) */
  var lastZ = frameZ(LANDMARKS.length - 1);
  loader.load('images/langbiang.jpg', function (tex) {
    var f = makeFrame(tex, 14, 8, 0xf6c453);
    f.position.set(0, 3.4, lastZ - 24);
    scene.add(f);
  });

  /* ---------- Các điểm dừng của camera ---------- */
  var stops = [];
  stops.push({ pos: new THREE.Vector3(0, 5.2, 9), look: new THREE.Vector3(0, 2.2, -16) }); // mở đầu
  LANDMARKS.forEach(function (_, i) {
    stops.push({
      pos: new THREE.Vector3(frameX(i) * 0.30, 2.9, frameZ(i) + 11),
      look: new THREE.Vector3(frameX(i) * 0.72, 2.3, frameZ(i) - 1)
    });
  });
  stops.push({ pos: new THREE.Vector3(0, 3.4, lastZ - 6), look: new THREE.Vector3(0, 3.4, lastZ - 24) }); // mẹo du lịch

  /* ---------- Ánh xạ cuộn chuột -> khung cảnh gần nhất ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('.hero, .landmark, .tips'));
  var anchors = [];
  function computeAnchors() {
    anchors = sections.map(function (s) {
      return Math.max(0, s.offsetTop - window.innerHeight / 2);
    });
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

  function currentIndex() {
    var y = window.scrollY || window.pageYOffset;
    var idx = 0;
    for (var i = 0; i < anchors.length; i++) {
      if (y >= anchors[i]) idx = i;
    }
    return idx;
  }
  function goTo(i) {
    i = Math.max(0, Math.min(sections.length - 1, i));
    sections[i].scrollIntoView({ behavior: 'smooth' });
  }

  /* ============================================================
     HỆ THỐNG BAY TỪNG CHẶNG
     - Cuộn tới khung cảnh mới -> camera cất cánh
     - Bay theo vòng cung, nghiêng khi rẽ, giãn góc nhìn
     - Đáp xuống -> lơ lửng xoay nhẹ ngắm cảnh
     ============================================================ */
  var flight = null;        // chuyến bay đang diễn ra
  var flightTarget = 0;     // khung cảnh đang bay tới / đang đậu
  var lookCur = stops[0].look.clone();

  function easeInOutCubic(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function startFlight(target) {
    flightTarget = target;
    var dist = Math.abs(stops[target].pos.z - camera.position.z);
    flight = {
      start: performance.now(),
      dur: 1500 + Math.min(dist / 30, 1) * 800, // 1.5 – 2.3 giây
      fromPos: camera.position.clone(),
      toPos: stops[target].pos.clone(),
      fromLook: lookCur.clone(),
      toLook: stops[target].look.clone(),
      roll: -(stops[target].pos.x - camera.position.x) * 0.055 // nghiêng khi rẽ
    };
  }

  function snapToScene(idx) {
    flightTarget = idx;
    flight = null;
    camera.position.copy(stops[idx].pos);
    lookCur.copy(stops[idx].look);
    camera.fov = BASE_FOV;
    camera.updateProjectionMatrix();
    camera.lookAt(lookCur);
  }

  function updateFlight(now) {
    var t = Math.min((now - flight.start) / flight.dur, 1);
    var e = easeInOutCubic(t);
    camera.position.lerpVectors(flight.fromPos, flight.toPos, e);
    camera.position.y += Math.sin(Math.PI * t) * 1.7;      // vòng cung bay lên
    lookCur.lerpVectors(flight.fromLook, flight.toLook, e);
    camera.lookAt(lookCur);
    camera.rotateZ(flight.roll * Math.sin(Math.PI * t));   // nghiêng khi rẽ
    camera.fov = BASE_FOV + Math.sin(Math.PI * t) * 16;    // giãn góc nhìn
    camera.updateProjectionMatrix();
    if (t >= 1) flight = null;
  }

  function updateIdle(t) {
    var stop = stops[flightTarget];
    camera.position.lerp(stop.pos, 0.08);                   // đậu êm vào điểm dừng
    lookCur.lerp(stop.look, 0.08);
    // Lơ lửng xoay nhẹ ngắm khung cảnh
    camera.position.x += Math.sin(t * 0.12) * 0.9 + Math.sin(t * 0.45) * 0.12;
    camera.position.y += Math.sin(t * 0.1) * 0.28 + Math.sin(t * 0.65) * 0.08;
    lookCur.x += Math.sin(t * 0.07) * 0.4;
    camera.lookAt(lookCur);
    camera.fov += (BASE_FOV - camera.fov) * 0.06;          // thu góc nhìn về bình thường
    camera.updateProjectionMatrix();
  }

  /* ---------- Thanh tiến trình + chấm điều hướng + gợi ý cuộn ---------- */
  var progressFill = document.getElementById('progressFill');
  var flyHint = document.getElementById('flyHint');
  function updateProgress() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    progressFill.style.width = pct + '%';
    flyHint.classList.toggle('hide', window.scrollY > 120);
  }

  var dotsNav = document.getElementById('dotsNav');
  var dotTitles = ['Giới thiệu', 'Hồ Xuân Hương', 'Lâm Viên', 'Langbiang', 'Cầu Đất',
    'Ga Đà Lạt', 'Bảo Đại', 'Datanla', 'Crazy House', 'Trúc Lâm', 'Mẹo du lịch'];
  sections.forEach(function (sec, i) {
    var b = document.createElement('button');
    b.title = dotTitles[i] || ('Mục ' + (i + 1));
    b.addEventListener('click', function () { goTo(i); });
    dotsNav.appendChild(b);
  });
  var dots = dotsNav.querySelectorAll('button');

  var dotObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        var idx = sections.indexOf(en.target);
        dots.forEach(function (d, j) { d.classList.toggle('active', j === idx); });
      }
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  sections.forEach(function (s) { dotObserver.observe(s); });

  /* ---------- Hiện dần thẻ giới thiệu khi cuộn tới ---------- */
  var cardObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) en.target.classList.add('visible');
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('.card').forEach(function (c) { cardObserver.observe(c); });

  /* ---------- Điều hướng bằng phím mũi tên ---------- */
  window.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
      e.preventDefault(); goTo(currentIndex() + 1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault(); goTo(currentIndex() - 1);
    } else if (e.key === 'Home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  /* ---------- Điều hướng bằng vuốt nhanh trên cảm ứng ---------- */
  var touchStartY = 0, touchStartTime = 0;
  window.addEventListener('touchstart', function (e) {
    touchStartY = e.touches[0].clientY;
    touchStartTime = Date.now();
  }, { passive: true });
  window.addEventListener('touchend', function (e) {
    var dy = touchStartY - e.changedTouches[0].clientY;
    var dt = Date.now() - touchStartTime;
    if (dt < 300 && Math.abs(dy) > 70) {
      goTo(currentIndex() + (dy > 0 ? 1 : -1));
    }
  }, { passive: true });

  /* ---------- Nút quay lại từ đầu ---------- */
  document.getElementById('btnTop').addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- Sự kiện cuộn & resize ---------- */
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    computeAnchors();
  });

  /* ---------- Khởi tạo: bay thẳng tới địa danh được chọn từ trang chủ ---------- */
  window.addEventListener('load', function () {
    computeAnchors();
    var idx = 0;
    if (location.hash) {
      var el = document.querySelector(location.hash);
      if (el) {
        var found = sections.indexOf(el);
        if (found >= 0) idx = found;
      }
    }

    if (idx === 0) {
      // Mở trang bằng một cú cất cánh: camera lao từ xa xuyên sương vào điểm đầu
      camera.position.set(0, 9.5, 34);
      lookCur.set(0, 3.4, -30);
      camera.lookAt(lookCur);
      setTimeout(function () { startFlight(0); }, 500);
    } else {
      // Vào thẳng địa danh được bấm từ trang chủ
      snapToScene(idx);
      camera.position.z += 8; // lùi lại rồi trôi tới cho có cảm giác đáp xuống
      setTimeout(function () { startFlight(idx); }, 250);
    }
  });

  /* ---------- Vòng lặp animation ---------- */
  var clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    var t = clock.getElapsedTime();
    var now = performance.now();

    // Cuộn tới khung cảnh mới -> cất cánh bay tới đó
    var desired = Math.round(continuousFloat());
    if (desired !== flightTarget) startFlight(desired);

    if (flight) updateFlight(now);
    else updateIdle(t);

    // Cánh hoa rơi
    var pos = petals.geometry.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var y = pos.getY(i) - petalSpeeds[i];
      if (y < 0.2) y = 13 + Math.random() * 3;
      pos.setY(i, y);
      pos.setX(i, pos.getX(i) + Math.sin(t * 0.8 + i) * 0.004);
    }
    pos.needsUpdate = true;

    // Sương mù sát đất trôi chầm chậm
    for (var k = 0; k < groundFog.length; k++) {
      var gfog = groundFog[k];
      gfog.position.x = gfog.userData.baseX + Math.sin(t * 0.035 + gfog.userData.phase) * 3;
    }

    // Sương trôi lững lờ
    for (var j = 0; j < mists.length; j++) {
      var mist = mists[j];
      mist.position.x = mist.userData.baseX + Math.sin(t * 0.05 + mist.userData.phase) * 2.2;
      mist.position.y = mist.userData.baseY + Math.sin(t * 0.07 + mist.userData.phase) * 0.6;
    }

    // Sao xoay chậm
    stars.rotation.y = t * 0.005;

    renderer.render(scene, camera);
  }
  animate();
})();
