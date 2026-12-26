/*
 * Dạo Việt — Living 3D Spatial Portal Engine (Three.js r128 compatible).
 * Builds two genuinely distinct, living, walkable outdoor worlds:
 *   - "ha-giang": Karst limestone canyon, Tu Sản gorge, GLSL Nho Quế river,
 *                 multi-layer cloud sea, sa mộc conifer groves, stone portal arches.
 *   - "phan-thiet": Sculpted golden/white sand dunes, GLSL East Sea waves,
 *                   bobbing fishing boats, soaring kiteboards, Kê Gà lighthouse,
 *                   Cham tower silhouette, swaying coconut palms, coastal wind turbines.
 *
 * Clicking any 3D portal arch (or using the bottom dock) smoothly glides the camera
 * INTO that destination's living panoramic space with subtle mouse-parallax depth,
 * drifting atmospheric particles, optional procedural Web Audio soundscape,
 * favorites sync, planner deep link, and full detail page access.
 */
(function initLivingWorld() {
  'use strict';

  var cfg = window.DAO_VIET_WORLD || {};
  var regionId = cfg.region || 'ha-giang';
  var isPT = regionId === 'phan-thiet';
  var moduleObj = isPT ? window.DAO_VIET_PHAN_THIET : window.DAO_VIET_HA_GIANG;
  var data = moduleObj ? (isPT ? moduleObj.PHAN_THIET_DATA : moduleObj.HA_GIANG_DATA) : null;
  var places = (data && data.places) ? data.places : [];
  var groups = (data && data.groups) ? data.groups : [];
  var detailDir = isPT ? 'dia-danh/phan-thiet/' : 'dia-danh/ha-giang/';
  var overviewHref = isPT ? 'phan-thiet.html' : 'ha-giang.html';

  var canvasWrap = document.getElementById('lw-canvas-wrap');
  var labelsLayer = document.getElementById('lw-labels');
  var fallbackEl = document.getElementById('lw-fallback');
  var groupsEl = document.getElementById('lw-groups');
  var curKickerEl = document.getElementById('lw-current-kicker');
  var curNameEl = document.getElementById('lw-current-name');
  var btnPrev = document.getElementById('lw-prev');
  var btnNext = document.getElementById('lw-next');
  var btnEnter = document.getElementById('lw-enter');
  var btnReset = document.getElementById('lw-reset');
  var btnAudio = document.getElementById('lw-audio');
  var dockWrap = document.getElementById('lw-dock-wrap');
  var dockToggle = document.getElementById('lw-dock-toggle');
  var hintEl = document.getElementById('lw-hint');
  var portalEl = document.getElementById('lw-portal');
  var portalImgWrap = document.getElementById('lw-portal-img-wrap');
  var portalImg = document.getElementById('lw-portal-img');
  var portalEyebrow = document.getElementById('lw-portal-eyebrow');
  var portalTitle = document.getElementById('lw-portal-title');
  var portalIntro = document.getElementById('lw-portal-intro');
  var portalDistinct = document.getElementById('lw-portal-distinct');
  var portalExp = document.getElementById('lw-portal-exp');
  var portalPrep = document.getElementById('lw-portal-prep');
  var portalDuration = document.getElementById('lw-portal-duration');
  var portalCredit = document.getElementById('lw-portal-credit');
  var portalDetailLink = document.getElementById('lw-portal-detail');
  var portalPlanLink = document.getElementById('lw-portal-plan');
  var portalFavBtn = document.getElementById('lw-portal-fav');
  var portalTripBtn = document.getElementById('lw-portal-trip-add');
  var portalMore = document.getElementById('lw-portal-more');
  var portalCloseBtn = document.getElementById('lw-portal-close');
  var portalPrevBtn = document.getElementById('lw-portal-prev');
  var portalNextBtn = document.getElementById('lw-portal-next');

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function groupName(gid) {
    for (var i = 0; i < groups.length; i++) if (groups[i].id === gid) return groups[i].name;
    return gid;
  }

  /* Mỗi tên nhóm nằm trong thẻ riêng để bộ dịch nhận ra đúng cụm từ. */
  function setKicker(el, idx, labels) {
    el.innerHTML = (idx + 1) + ' / ' + places.length + labels.map(function (l) { return ' · <span>' + esc(l) + '</span>'; }).join('');
  }

  /* Bản dịch của từng địa danh nằm ở data/places/<id>.json; nạp vào từ điển rồi dịch lại trang. */
  var placeTextLoaded = {};
  function loadPlaceText() {
    var i18n = window.DV_I18N;
    var strings = window.DV_I18N_STRINGS && window.DV_I18N_STRINGS.strings;
    var lang = i18n && i18n.lang;
    if (!strings || !strings[lang] || lang === 'vi' || placeTextLoaded[lang]) return;
    placeTextLoaded[lang] = true;
    Promise.all(places.map(function (p) {
      return fetch('data/places/' + encodeURIComponent(p.id) + '.json')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) {
          if (!d) return;
          Object.assign(strings[lang], (d.trMap && d.trMap[lang]) || {});
          if (d.nm && d.nm[lang]) strings[lang][p.name] = d.nm[lang];
          /* Đoạn mở đầu ở đây có thể cũ hơn kho chính: chưa có bản dịch thì dùng bản dịch của đoạn tương ứng. */
          var tr = (d.trMap && d.trMap[lang]) || {};
          var c = p.content || {};
          if (c.introduction && !strings[lang][c.introduction] && tr[d.intro]) strings[lang][c.introduction] = tr[d.intro];
          var why = tr[d.special] || tr[d.pick];
          if (c.distinctiveness && !strings[lang][c.distinctiveness] && why) strings[lang][c.distinctiveness] = why;
        })
        .catch(function () {});
    })).then(function () { if (i18n.lang === lang) i18n.apply(lang); });
  }
  document.addEventListener('dv:language', loadPlaceText);
  document.addEventListener('DOMContentLoaded', loadPlaceText);

  function primaryMedia(p) {
    var m = (p && p.media && p.media[0]) || null;
    return m || { file: 'images/' + regionId + '/hero.webp', alt: p ? p.name : '' };
  }

  /* ---- Fallback gallery builder (always useful if WebGL unavailable) ---- */
  function showFallback() {
    if (!fallbackEl) return;
    if (dockWrap) dockWrap.hidden = true;
    if (hintEl) hintEl.hidden = true;
    if (btnAudio) btnAudio.hidden = true;
    if (btnReset) btnReset.hidden = true;
    fallbackEl.hidden = false;
    var grid = document.getElementById('lw-fallback-grid');
    if (!grid) return;
    var tripApi = window.DAO_VIET_TRIP_QUEUE;
    grid.innerHTML = places.map(function (p) {
      var m = primaryMedia(p);
      var href = detailDir + p.id + '.html';
      var tripMarkup = tripApi && typeof tripApi.buttonMarkup === 'function'
        ? tripApi.buttonMarkup({ regionId: regionId, placeId: p.id, name: p.name, image: m.file || '' }, 'lw-fb-card__trip')
        : '';
      return '<article class="lw-fb-card">' +
        '<a class="lw-fb-card__link" href="' + esc(href) + '">' +
        '<img src="' + esc(m.file) + '" alt="' + esc(m.alt || p.name) + '" loading="lazy">' +
        '<div class="lw-fb-card__body"><h3>' + esc(p.name) + '</h3>' +
        '<p>' + esc(p.recommendationReason || '') + '</p></div></a>' +
        '<div class="lw-fb-card__foot">' + tripMarkup +
        '<a class="lw-fb-card__more" href="' + esc(href) + '">Xem chi tiết →</a></div></article>';
    }).join('');
    if (tripApi && typeof tripApi.refresh === 'function') tripApi.refresh(grid);
  }

  var forceNoWebgl = false;
  try {
    forceNoWebgl = new URLSearchParams(window.location.search).get('webgl') === '0';
  } catch (err) {
    forceNoWebgl = false;
  }

  if (forceNoWebgl || !places.length || !window.THREE) {
    showFallback();
    return;
  }

  /* ---- Software WebGL check (cost pacing only, identical scene content) ---- */
  var isSoftwareGl = (function () {
    try {
      var c = document.createElement('canvas');
      var gl = c.getContext('webgl2') || c.getContext('webgl');
      if (!gl) return true;
      var ext = gl.getExtension('WEBGL_debug_renderer_info');
      var gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch (e) { return true; }
  })();

  /* ---- Check WebGL creation safely ---- */
  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
  } catch (e) {
    showFallback();
    return;
  }

  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = isPT ? 1.08 : 1.04;
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  canvasWrap.appendChild(renderer.domElement);

  /* ---- Scene, Camera, Moods ---- */
  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.4, 480);

  var MOODS = isPT ? {
    dawn: {
      skyTop: 0x26445c, skyMid: 0xd9a87e, skyHorizon: 0xf4dec2,
      fog: 0xe4c7a8, fogDensity: 0.0052,
      sunColor: 0xffd9a8, sunIntensity: 1.45, sunPos: new THREE.Vector3(-85, 38, -110),
      hemiSky: 0xb6cde0, hemiGround: 0x7c5b43, hemiIntensity: 0.74,
      waterDeep: 0x0e4c63, waterShallow: 0x2d8f99, sunGlint: 0xffe8c2
    },
    noon: {
      skyTop: 0x226898, skyMid: 0x6eaac9, skyHorizon: 0xe6e4dc,
      fog: 0xd8dfd9, fogDensity: 0.0038,
      sunColor: 0xfff7e6, sunIntensity: 1.7, sunPos: new THREE.Vector3(60, 120, -65),
      hemiSky: 0xb8dcf0, hemiGround: 0xc2a278, hemiIntensity: 0.85,
      waterDeep: 0x0d5473, waterShallow: 0x2597a1, sunGlint: 0xffffff
    },
    dusk: {
      skyTop: 0x1c2530, skyMid: 0x8f5438, skyHorizon: 0xe6a66c,
      fog: 0x5a4032, fogDensity: 0.0058,
      sunColor: 0xffab66, sunIntensity: 1.5, sunPos: new THREE.Vector3(-105, 22, -90),
      hemiSky: 0xb08b6e, hemiGround: 0x452c22, hemiIntensity: 0.62,
      waterDeep: 0x122838, waterShallow: 0x2e6470, sunGlint: 0xffc688
    }
  } : {
    dawn: {
      skyTop: 0x1a3040, skyMid: 0x6b9396, skyHorizon: 0xe6d4b2,
      fog: 0xbec9c4, fogDensity: 0.0062,
      sunColor: 0xffdca8, sunIntensity: 1.4, sunPos: new THREE.Vector3(85, 42, -100),
      hemiSky: 0xaed2cf, hemiGround: 0x3b4838, hemiIntensity: 0.72,
      waterDeep: 0x0c4a46, waterShallow: 0x2a8e7c, sunGlint: 0xffe9ba
    },
    noon: {
      skyTop: 0x225a7a, skyMid: 0x6f9eb2, skyHorizon: 0xd0e2e3,
      fog: 0xc2d4d4, fogDensity: 0.0046,
      sunColor: 0xfff8ea, sunIntensity: 1.6, sunPos: new THREE.Vector3(50, 118, -50),
      hemiSky: 0xc6e2e8, hemiGround: 0x49543c, hemiIntensity: 0.82,
      waterDeep: 0x0b5752, waterShallow: 0x22a18c, sunGlint: 0xffffff
    },
    dusk: {
      skyTop: 0x0f1a24, skyMid: 0x344a52, skyHorizon: 0xd49a5d,
      fog: 0x36444a, fogDensity: 0.0068,
      sunColor: 0xffb36c, sunIntensity: 1.38, sunPos: new THREE.Vector3(-90, 26, -105),
      hemiSky: 0x6e8fa3, hemiGround: 0x28322c, hemiIntensity: 0.56,
      waterDeep: 0x072c2d, waterShallow: 0x1e6b64, sunGlint: 0xffc685
    }
  };

  var currentMoodKey = 'dawn';
  var m0 = MOODS[currentMoodKey];

  scene.background = new THREE.Color(m0.fog);
  scene.fog = new THREE.FogExp2(m0.fog, m0.fogDensity);

  /* ---- GLSL Sky Dome Shader ---- */
  var skyUniforms = {
    uTop: { value: new THREE.Color(m0.skyTop) },
    uMid: { value: new THREE.Color(m0.skyMid) },
    uHorizon: { value: new THREE.Color(m0.skyHorizon) },
    uSunDir: { value: m0.sunPos.clone().normalize() },
    uSunColor: { value: new THREE.Color(m0.sunColor) }
  };
  var skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader:
      'varying vec3 vDir;\n' +
      'void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader:
      'uniform vec3 uTop, uMid, uHorizon, uSunDir, uSunColor;\n' +
      'varying vec3 vDir;\n' +
      'void main(){\n' +
      '  float h = clamp(vDir.y, 0.0, 1.0);\n' +
      '  vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));\n' +
      '  col = mix(col, uTop, smoothstep(0.24, 0.85, h));\n' +
      '  float s = max(dot(normalize(vDir), uSunDir), 0.0);\n' +
      '  col += uSunColor * pow(s, 36.0) * 0.55;\n' +
      '  col += uSunColor * pow(s, 420.0) * 1.15;\n' +
      '  gl_FragColor = vec4(col, 1.0);\n' +
      '}'
  });
  var skyMesh = new THREE.Mesh(new THREE.SphereGeometry(420, 28, 18), skyMat);
  scene.add(skyMesh);

  /* ---- Warm / Cool 3-Point Lighting Rig ---- */
  var hemiLight = new THREE.HemisphereLight(m0.hemiSky, m0.hemiGround, m0.hemiIntensity);
  scene.add(hemiLight);

  var sunLight = new THREE.DirectionalLight(m0.sunColor, m0.sunIntensity);
  sunLight.position.copy(m0.sunPos);
  if (!isSoftwareGl) {
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 20;
    sunLight.shadow.camera.far = 320;
    sunLight.shadow.camera.left = -95;
    sunLight.shadow.camera.right = 95;
    sunLight.shadow.camera.top = 95;
    sunLight.shadow.camera.bottom = -95;
    sunLight.shadow.bias = -0.0005;
  }
  scene.add(sunLight);

  var rimLight = new THREE.DirectionalLight(isPT ? 0x5bc8d8 : 0x8cb8a8, 0.45);
  rimLight.position.set(70, 32, 95);
  scene.add(rimLight);

  /* ---- Deterministic Terrain Math (shared by ground, props, camera walk) ---- */
  function hash2(x, z) {
    var s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
    return s - Math.floor(s);
  }
  function vnoise(x, z) {
    var ix = Math.floor(x), iz = Math.floor(z);
    var fx = x - ix, fz = z - iz;
    var ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
    var a = hash2(ix, iz), b = hash2(ix + 1, iz);
    var c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
    return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
  }
  function fbm(x, z, oct) {
    var val = 0, amp = 0.5, freq = 1;
    for (var i = 0; i < oct; i++) {
      val += amp * vnoise(x * freq, z * freq);
      freq *= 2.04; amp *= 0.5;
    }
    return val;
  }

  function riverCenterX(z) {
    return Math.sin(z * 0.032) * 14 + Math.cos(z * 0.015) * 8;
  }

  function terrainHeight(x, z) {
    if (isPT) {
      // Sweeping golden/white sand dunes sloping smoothly to crescent ocean bay (+Z is land, -Z is sea)
      var shoreZ = -8 + Math.sin(x * 0.028) * 12 + Math.cos(x * 0.013) * 7;
      var landDist = z - shoreZ;
      if (landDist < -18) return -5.5;
      var slope = THREE.MathUtils.clamp((landDist + 14) / 38, 0, 1);
      var ridge1 = Math.sin(x * 0.045 + z * 0.03) * 0.5 + 0.5;
      var dune = Math.pow(ridge1, 1.45) * 11.5 * Math.pow(slope, 1.15);
      var rolling = (fbm(x * 0.028 + 3.1, z * 0.028 + 1.7, 4) - 0.32) * 18 * slope;
      // Distant dune amphitheater curving around back
      var rim = Math.max(0, (Math.sqrt(x * x + Math.max(0, z) * Math.max(0, z)) - 58) / 55);
      var amph = rim * rim * 22 * (landDist > 0 ? 1 : 0);
      // Oasis depression (Bàu Trắng) on eastern dunes
      var dxO = x - 34, dzO = z - 28;
      var oasis = Math.exp(-(dxO * dxO + dzO * dzO) / 260) * 9.5;
      // Headland rock bump for Kê Gà lighthouse on western sea side
      var dxL = x + 46, dzL = z + 34;
      var islet = Math.exp(-(dxL * dxL + dzL * dzL) / 115) * 11.2;
      // Hillock for Cham tower on east
      var dxC = x - 52, dzC = z + 2;
      var chamHill = Math.exp(-(dxC * dxC + dzC * dzC) / 190) * 12.0;
      return -2.2 + slope * 3.4 + dune + rolling + amph - oasis + islet + chamHill;
    } else {
      // Hà Giang: Dramatic karst canyon with winding Nho Quế river gorge
      var rx = riverCenterX(z);
      var dRiver = Math.abs(x - rx);
      var canyonFloor = 1 - Math.exp(-(dRiver * dRiver) / 195);
      var gorgeWalls = Math.pow(THREE.MathUtils.clamp((dRiver - 8) / 28, 0, 1), 1.35) * 26;
      var karstPeaks = Math.pow(fbm(x * 0.036 + 7.2, z * 0.036 + 4.1, 4), 1.6) * 44;
      // Steep outer mountain ring so user feels truly inside highlands
      var dist = Math.sqrt(x * x + z * z);
      var ring = Math.max(0, (dist - 55) / 60);
      var perimeter = ring * ring * 34;
      // Slight gentle terrace bench near starting overlook
      var dxStart = x - 20, dzStart = z - 36;
      var startPad = Math.exp(-(dxStart * dxStart + dzStart * dzStart) / 210);
      var h = -3.8 + canyonFloor * (6 + gorgeWalls) + karstPeaks * (0.28 + 0.72 * canyonFloor) + perimeter;
      // Subtle terracing steps on mid-elevation slopes
      if (dRiver > 15 && dRiver < 45 && h > 10 && h < 34) {
        h += Math.sin(h * 1.45) * 0.42;
      }
      return THREE.MathUtils.lerp(h, 21.5, startPad * 0.55);
    }
  }

  /* ---- Procedural Grain / Ripple Canvas Texture ---- */
  function makeSurfaceTexture(kind) {
    var cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    var ctx = cv.getContext('2d');
    if (kind === 'sand') {
      ctx.fillStyle = '#efe2ca';
      ctx.fillRect(0, 0, 256, 256);
      for (var y = 0; y < 256; y += 2) {
        var wave = Math.sin(y * 0.24) * 10;
        ctx.fillStyle = 'rgba(186,154,110,' + (0.08 + 0.07 * Math.sin(y * 0.24)) + ')';
        ctx.fillRect(0, y, 256, 2);
        ctx.fillStyle = 'rgba(255,250,240,0.06)';
        ctx.fillRect(wave, y + 1, 256, 1);
      }
    } else {
      ctx.fillStyle = '#8b948e';
      ctx.fillRect(0, 0, 256, 256);
      for (var i = 0; i < 900; i++) {
        var rx = (hash2(i, 1.3) * 256) | 0;
        var ry = (hash2(2.1, i) * 256) | 0;
        var rr = 2 + (hash2(i, i) * 6);
        ctx.fillStyle = i % 2 ? 'rgba(65,78,72,0.16)' : 'rgba(210,220,214,0.1)';
        ctx.fillRect(rx, ry, rr, rr);
      }
    }
    var tex = new THREE.CanvasTexture(cv);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 16);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  /* ---- Build Terrain Mesh with Rich Vertex Color Grading ---- */
  var segs = isSoftwareGl ? 72 : 112;
  var terrainGeo = new THREE.PlaneGeometry(240, 240, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);
  var posAttr = terrainGeo.attributes.position;
  var colors = new Float32Array(posAttr.count * 3);
  var cTmp = new THREE.Color();
  var cLow = new THREE.Color(isPT ? 0xc29e74 : 0x32463d);
  var cMid = new THREE.Color(isPT ? 0xead4ae : 0x4b6e4f);
  var cTerrace = new THREE.Color(isPT ? 0xd9a06c : 0xc0a64b);
  var cRock = new THREE.Color(isPT ? 0x9b7e62 : 0x5d676b);
  var cHigh = new THREE.Color(isPT ? 0xf6e8cf : 0x82948e);

  for (var i = 0; i < posAttr.count; i++) {
    var x = posAttr.getX(i), z = posAttr.getZ(i);
    var h = terrainHeight(x, z);
    posAttr.setY(i, h);
    if (isPT) {
      if (h < 0.7) cTmp.copy(cLow).lerp(cMid, THREE.MathUtils.clamp((h + 2) / 2.7, 0, 1));
      else if (h < 9) cTmp.copy(cMid).lerp(cHigh, (h - 0.7) / 8.3);
      else cTmp.copy(cHigh).lerp(cTerrace, THREE.MathUtils.clamp((h - 9) / 18, 0, 0.55));
      var dCh = Math.hypot(x - 52, z + 2);
      if (dCh < 15) cTmp.lerp(cRock, (1 - dCh / 15) * 0.5);
    } else {
      var dr = Math.abs(x - riverCenterX(z));
      if (h < 4.5) cTmp.copy(cRock).lerp(cLow, 0.45);
      else if (h < 16) cTmp.copy(cLow).lerp(cMid, (h - 4.5) / 11.5);
      else if (h < 28) {
        cTmp.copy(cMid);
        // Gold rice terrace patches on west-facing slopes
        if (x < -12 && dr > 18 && dr < 54 && Math.sin(h * 1.45) > 0.1) cTmp.lerp(cTerrace, 0.72);
        else cTmp.lerp(cRock, THREE.MathUtils.clamp((h - 18) / 18, 0, 0.7));
      } else {
        cTmp.copy(cRock).lerp(cHigh, THREE.MathUtils.clamp((h - 28) / 24, 0, 0.85));
      }
    }
    colors[i * 3] = cTmp.r; colors[i * 3 + 1] = cTmp.g; colors[i * 3 + 2] = cTmp.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  var terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: makeSurfaceTexture(isPT ? 'sand' : 'stone'),
    roughness: isPT ? 0.88 : 0.92,
    metalness: 0.02
  });
  var terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = !isSoftwareGl;
  scene.add(terrainMesh);

  /* ---- Living GLSL Water (Nho Quế Emerald River OR East Sea + Bàu Trắng Oasis) ---- */
  var waterUniforms = {
    uTime: { value: 0 },
    uDeep: { value: new THREE.Color(m0.waterDeep) },
    uShallow: { value: new THREE.Color(m0.waterShallow) },
    uGlint: { value: new THREE.Color(m0.sunGlint) },
    uSunDir: { value: m0.sunPos.clone().normalize() },
    uOpacity: { value: isPT ? 0.9 : 0.92 }
  };
  var waterMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: waterUniforms,
    vertexShader:
      'uniform float uTime;\n' +
      'varying vec3 vWorldPos;\n' +
      'varying vec2 vUv;\n' +
      'void main(){\n' +
      '  vUv = uv;\n' +
      '  vec3 p = position;\n' +
      '  float w = sin(p.x * 0.22 + uTime * 1.1) * 0.18 + cos(p.z * 0.18 + uTime * 0.9) * 0.14;\n' +
      '  p.y += w;\n' +
      '  vec4 wp = modelMatrix * vec4(p, 1.0);\n' +
      '  vWorldPos = wp.xyz;\n' +
      '  gl_Position = projectionMatrix * viewMatrix * wp;\n' +
      '}',
    fragmentShader:
      'uniform float uTime, uOpacity;\n' +
      'uniform vec3 uDeep, uShallow, uGlint, uSunDir;\n' +
      'varying vec3 vWorldPos;\n' +
      'varying vec2 vUv;\n' +
      'void main(){\n' +
      '  float rip = sin(vWorldPos.x * 0.7 + uTime * 1.7) * cos(vWorldPos.z * 0.65 - uTime * 1.2);\n' +
      '  float rip2 = sin(vWorldPos.x * 1.6 - uTime * 2.1 + vWorldPos.z * 0.9);\n' +
      '  vec3 n = normalize(vec3((rip + rip2 * 0.5) * 0.12, 1.0, (rip - rip2 * 0.5) * 0.12));\n' +
      '  vec3 viewDir = normalize(cameraPosition - vWorldPos);\n' +
      '  float fres = pow(1.0 - max(dot(viewDir, n), 0.0), 3.0);\n' +
      '  vec3 col = mix(uDeep, uShallow, 0.35 + fres * 0.65 + rip * 0.08);\n' +
      '  vec3 halfV = normalize(uSunDir + viewDir);\n' +
      '  float spec = pow(max(dot(n, halfV), 0.0), 72.0);\n' +
      '  col += uGlint * spec * 1.15;\n' +
      '  gl_FragColor = vec4(col, uOpacity);\n' +
      '}'
  });

  var waterGeo = new THREE.PlaneGeometry(240, 240, 48, 48);
  waterGeo.rotateX(-Math.PI / 2);
  var waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.y = isPT ? 0.15 : 0.4;
  scene.add(waterMesh);

  /* ---- Animated Living Props & Atmosphere ---- */
  var movingBoats = [];
  var kiteMeshes = [];
  var turbineRotors = [];
  var cloudLayers = [];
  var lighthouseBeam = null;

  if (!isPT) {
    // 1. Multi-layer drifting cloud sea across Tu Sản canyon valley
    var cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = 256; cloudCanvas.height = 256;
    var cx = cloudCanvas.getContext('2d');
    for (var k = 0; k < 22; k++) {
      var gx = hash2(k, 4.1) * 256, gy = hash2(7.3, k) * 256, gr = 32 + hash2(k, k) * 56;
      var grad = cx.createRadialGradient(gx, gy, 2, gx, gy, gr);
      grad.addColorStop(0, 'rgba(240,248,246,0.34)');
      grad.addColorStop(1, 'rgba(240,248,246,0)');
      cx.fillStyle = grad;
      cx.fillRect(0, 0, 256, 256);
    }
    var cloudTex = new THREE.CanvasTexture(cloudCanvas);
    cloudTex.wrapS = cloudTex.wrapT = THREE.RepeatWrapping;
    cloudTex.repeat.set(3, 3);
    for (var cl = 0; cl < 3; cl++) {
      var cMat = new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.28 - cl * 0.06, depthWrite: false });
      var cPlane = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), cMat);
      cPlane.rotation.x = -Math.PI / 2;
      cPlane.position.y = 7.5 + cl * 4.5;
      scene.add(cPlane);
      cloudLayers.push({ mesh: cPlane, speed: 0.008 + cl * 0.004, tex: cloudTex });
    }

    // 2. Sa mộc conifer tree groves (InstancedMesh, grounded flush)
    var trunkGeo = new THREE.CylinderGeometry(0.18, 0.34, 2.2, 6);
    trunkGeo.translate(0, 1.1, 0);
    var foliageGeo = new THREE.ConeGeometry(1.55, 4.8, 7);
    foliageGeo.translate(0, 4.0, 0);
    var treeCount = 120;
    var trunks = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x4b3828, roughness: 0.95 }), treeCount);
    var crowns = new THREE.InstancedMesh(foliageGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }), treeCount);
    var dummy = new THREE.Object3D();
    var placed = 0;
    for (var ti = 0; ti < 420 && placed < treeCount; ti++) {
      var tx = (hash2(ti, 9.2) - 0.5) * 155;
      var tz = (hash2(3.7, ti) - 0.5) * 155;
      var ty = terrainHeight(tx, tz);
      if (ty < 5 || ty > 33) continue;
      if (Math.abs(tx - riverCenterX(tz)) < 11) continue;
      var sc = 0.72 + hash2(ti, ti * 0.5) * 0.65;
      dummy.position.set(tx, ty - 0.15, tz);
      dummy.rotation.y = hash2(ti, 2.9) * Math.PI * 2;
      dummy.scale.set(sc, sc * (0.9 + hash2(5.1, ti) * 0.35), sc);
      dummy.updateMatrix();
      trunks.setMatrixAt(placed, dummy.matrix);
      crowns.setMatrixAt(placed, dummy.matrix);
      cTmp.setHSL(0.32 + hash2(ti, 1.1) * 0.08, 0.28 + hash2(ti, 6.2) * 0.14, 0.22 + hash2(ti, 3.3) * 0.12);
      crowns.setColorAt(placed, cTmp);
      placed++;
    }
    trunks.count = placed; crowns.count = placed;
    trunks.frustumCulled = false; crowns.frustumCulled = false;
    trunks.instanceMatrix.needsUpdate = true;
    crowns.instanceMatrix.needsUpdate = true;
    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
    scene.add(trunks); scene.add(crowns);
  } else {
    // PHAN THIẾT LIVING COASTAL ARCHITECTURE & LIFE
    // 1. Kê Gà-inspired Granite Lighthouse on western rocky islet
    var lhGroup = new THREE.Group();
    var lhY = terrainHeight(-46, -34);
    lhGroup.position.set(-46, lhY - 0.6, -34);
    var lhBase = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 4.4, 3.2, 8), new THREE.MeshStandardMaterial({ color: 0x7e7264, roughness: 0.92 }));
    lhBase.position.y = 1.6; lhGroup.add(lhBase);
    var lhShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 2.6, 17, 8), new THREE.MeshStandardMaterial({ color: 0xbfa587, roughness: 0.72 }));
    lhShaft.position.y = 11.2; lhGroup.add(lhShaft);
    var lhGallery = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.0, 1.0, 10), new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.5, metalness: 0.3 }));
    lhGallery.position.y = 19.8; lhGroup.add(lhGallery);
    var lhGlass = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 2.4, 10), new THREE.MeshBasicMaterial({ color: 0xffe8a6 }));
    lhGlass.position.y = 21.5; lhGroup.add(lhGlass);
    var lhCap = new THREE.Mesh(new THREE.ConeGeometry(1.9, 2.3, 10), new THREE.MeshStandardMaterial({ color: 0x8d3b2d, roughness: 0.6 }));
    lhCap.position.y = 23.8; lhGroup.add(lhCap);
    // Subtle rotating beacon beam cone
    var beamGeo = new THREE.ConeGeometry(5.5, 42, 16, 1, true);
    beamGeo.rotateX(Math.PI / 2);
    beamGeo.translate(0, 0, 21);
    lighthouseBeam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({
      color: 0xffe6a0, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    lighthouseBeam.position.y = 21.5;
    lhGroup.add(lighthouseBeam);
    scene.add(lhGroup);

    // 2. Ancient Cham Brick Tower (Pô Sah Inư silhouette) on eastern hillock
    var cham = new THREE.Group();
    var chY = terrainHeight(52, -2);
    cham.position.set(52, chY - 0.5, -2);
    var brickMat = new THREE.MeshStandardMaterial({ color: 0xa64e35, roughness: 0.88 });
    var trimMat = new THREE.MeshStandardMaterial({ color: 0x7a3424, roughness: 0.92 });
    var t0 = new THREE.Mesh(new THREE.BoxGeometry(8.5, 3.0, 8.5), trimMat); t0.position.y = 1.5; cham.add(t0);
    var t1 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 7.2, 6.8), brickMat); t1.position.y = 6.2; cham.add(t1);
    var t2 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.4, 5.2), trimMat); t2.position.y = 11.8; cham.add(t2);
    var t3 = new THREE.Mesh(new THREE.BoxGeometry(3.5, 3.0, 3.5), brickMat); t3.position.y = 15.2; cham.add(t3);
    var t4 = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.2, 4), brickMat); t4.position.y = 18.0; t4.rotation.y = Math.PI / 4; cham.add(t4);
    scene.add(cham);

    // 3. Coastal Wind Turbines (Tuy Phong ridge)
    var poleMat = new THREE.MeshStandardMaterial({ color: 0xf1f1ee, roughness: 0.38, metalness: 0.25 });
    for (var wt = 0; wt < 4; wt++) {
      var wx = 58 + wt * 14, wz = 42 - wt * 6;
      var wy = terrainHeight(wx, wz);
      var tg = new THREE.Group();
      tg.position.set(wx, wy - 0.4, wz);
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.72, 22, 8), poleMat); pole.position.y = 11; tg.add(pole);
      var hub = new THREE.Group(); hub.position.set(0, 22, 0.9);
      for (var bl = 0; bl < 3; bl++) {
        var blade = new THREE.Mesh(new THREE.BoxGeometry(0.45, 9.2, 0.14), poleMat);
        blade.position.y = 4.5;
        var bWrap = new THREE.Group(); bWrap.rotation.z = (bl * Math.PI * 2) / 3;
        bWrap.add(blade); hub.add(bWrap);
      }
      tg.add(hub);
      scene.add(tg);
      turbineRotors.push(hub);
    }

    // 4. Bobbing Fishing Boats & Basket Boats on East Sea
    var hullMat = new THREE.MeshStandardMaterial({ color: 0x265c87, roughness: 0.65 });
    var deckMat = new THREE.MeshStandardMaterial({ color: 0xbb4637, roughness: 0.7 });
    var roundMat = new THREE.MeshStandardMaterial({ color: 0x9b7a4a, roughness: 0.85 });
    for (var bi = 0; bi < 10; bi++) {
      var bGroup = new THREE.Group();
      var isRound = bi % 3 === 0;
      if (isRound) {
        var thung = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.0, 0.8, 12), roundMat);
        thung.position.y = 0.25; bGroup.add(thung);
      } else {
        var hull = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.8, 4.6), hullMat);
        hull.position.y = 0.25; bGroup.add(hull);
        var cabin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 1.5), deckMat);
        cabin.position.set(0, 0.95, -0.4); bGroup.add(cabin);
      }
      var bx = -22 + bi * 7.8 + (hash2(bi, 1.8) - 0.5) * 6;
      var bz = -24 - hash2(3.1, bi) * 32;
      bGroup.position.set(bx, 0.15, bz);
      bGroup.rotation.y = hash2(bi, 8.2) * Math.PI;
      scene.add(bGroup);
      movingBoats.push({ group: bGroup, baseX: bx, baseZ: bz, phase: bi * 1.1 });
    }

    // 5. Soaring Kiteboarding Sails over Mũi Né bay
    var kiteColors = [0xff6b4a, 0xffd15c, 0x3ec6d6, 0xf28ba8];
    for (var ki = 0; ki < 4; ki++) {
      var kMesh = new THREE.Mesh(
        new THREE.TorusGeometry(2.1, 0.42, 6, 14, Math.PI),
        new THREE.MeshStandardMaterial({ color: kiteColors[ki], roughness: 0.4, side: THREE.DoubleSide })
      );
      kMesh.rotation.z = Math.PI;
      scene.add(kMesh);
      kiteMeshes.push({ mesh: kMesh, phase: ki * 1.6, baseX: -12 + ki * 11, baseZ: -20 - ki * 4 });
    }

    // 6. Swaying Coastal Coconut Palms (curved trunk + arched fronds)
    var pTrunkMat = new THREE.MeshStandardMaterial({ color: 0x6f533b, roughness: 0.92 });
    var pLeafMat = new THREE.MeshStandardMaterial({ color: 0x3d7240, roughness: 0.78, side: THREE.DoubleSide });
    for (var pi = 0; pi < 28; pi++) {
      var px = (hash2(pi, 6.1) - 0.5) * 115;
      var pz = -2 + hash2(2.4, pi) * 30;
      var py = terrainHeight(px, pz);
      if (py < 0.7 || py > 8.5) continue;
      if (Math.hypot(px - 34, pz - 28) < 16) continue;
      var palm = new THREE.Group();
      palm.position.set(px, py - 0.2, pz);
      var lean = 0.14 + hash2(pi, 9.1) * 0.22;
      var curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(lean * 3, 4.0, 0),
        new THREE.Vector3(lean * 7, 7.6, 0.4)
      ]);
      var pTrunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 6, 0.26, 6, false), pTrunkMat);
      palm.add(pTrunk);
      var crown = new THREE.Group(); crown.position.set(lean * 7, 7.6, 0.4);
      for (var fl = 0; fl < 6; fl++) {
        var frond = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 4.0, 1, 3), pLeafMat);
        frond.geometry.translate(0, 2.0, 0);
        frond.rotation.order = 'YXZ';
        frond.rotation.y = (fl / 6) * Math.PI * 2;
        frond.rotation.x = 1.15;
        crown.add(frond);
      }
      palm.add(crown);
      palm.rotation.y = hash2(pi, 4.4) * Math.PI * 2;
      var ps = 0.8 + hash2(pi, 7.7) * 0.45;
      palm.scale.setScalar(ps);
      scene.add(palm);
    }
  }

  /* ---- Ambient Atmospheric Particles (mountain mist/pollen OR golden coastal sand) ---- */
  var partCount = isSoftwareGl ? 140 : 280;
  var pGeo = new THREE.BufferGeometry();
  var pPos = new Float32Array(partCount * 3);
  for (var idx = 0; idx < partCount; idx++) {
    pPos[idx * 3] = (Math.random() - 0.5) * 140;
    pPos[idx * 3 + 1] = 2 + Math.random() * 44;
    pPos[idx * 3 + 2] = (Math.random() - 0.5) * 140;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  var pMat = new THREE.PointsMaterial({
    color: isPT ? 0xf6ddb0 : 0xddebe6,
    size: isPT ? 0.55 : 0.72,
    transparent: true,
    opacity: isPT ? 0.45 : 0.42,
    depthWrite: false
  });
  var particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  /* ---- Build 19 Interactive Living Photo-Portal Arches ---- */
  var portals = [];
  var clickableMeshes = [];
  var texLoader = new THREE.TextureLoader();
  texLoader.setCrossOrigin('anonymous');

  // Arrange 19 portals in organic scenic ribbons across terrain
  function portalCoords(i, total) {
    if (isPT) {
      // Sweep from shoreline across white/red dunes toward distant lighthouse & Cham tower
      var t = i / Math.max(total - 1, 1);
      var angle = -Math.PI * 0.78 + t * Math.PI * 1.15;
      var radius = 20 + (i % 3) * 11 + Math.sin(t * Math.PI * 2) * 5;
      var x = Math.cos(angle) * radius * 1.18;
      var z = 10 + Math.sin(angle) * radius * 0.72;
      if (i === total - 6) { x = -38; z = -22; } // lighthouse area
      if (i === total - 4) { x = 42; z = 0; }    // Cham hill area
      return { x: x, z: z, y: Math.max(terrainHeight(x, z), 0.9) };
    } else {
      // Snake along mountain ridge & overlook both sides of Tu Sản gorge
      var t2 = i / Math.max(total - 1, 1);
      var z2 = 24 - t2 * 78;
      var side = (i % 2 === 0 ? 1 : -1);
      var x2 = riverCenterX(z2) + side * (16 + (i % 3) * 9);
      return { x: x2, z: z2, y: Math.max(terrainHeight(x2, z2), 3.0) };
    }
  }

  var pillarMatBase = new THREE.MeshStandardMaterial({
    color: isPT ? 0x6f5542 : 0x4b5659,
    roughness: 0.85,
    metalness: 0.08
  });
  var accentColor = new THREE.Color(isPT ? 0xebb76a : 0xd9b86c);

  places.forEach(function (place, idx) {
    var pt = portalCoords(idx, places.length);
    var group = new THREE.Group();
    group.position.set(pt.x, pt.y - 0.2, pt.z);
    // Face center scenic sightline gently
    group.lookAt(0, pt.y + 4, 24);

    // Composite multi-part portal arch (pedestal + 2 pillars + lintel + glowing ring + real photo window)
    var plinth = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.8, 1.8), pillarMatBase);
    plinth.position.y = 0.4;
    group.add(plinth);

    var pL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.2, 0.85), pillarMatBase);
    pL.position.set(-3.1, 3.0, 0); group.add(pL);
    var pR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.2, 0.85), pillarMatBase);
    pR.position.set(3.1, 3.0, 0); group.add(pR);

    var lintel = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.72, 1.15), pillarMatBase);
    lintel.position.set(0, 5.75, 0); group.add(lintel);

    var haloMat = new THREE.MeshBasicMaterial({ color: accentColor, transparent: true, opacity: 0.65 });
    var halo = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 8, 20), haloMat);
    halo.position.set(0, 6.7, 0);
    group.add(halo);

    // Real Wikimedia Commons photograph inside the portal window!
    var m = primaryMedia(place);
    var winMat = new THREE.MeshBasicMaterial({ color: 0x202830, side: THREE.DoubleSide });
    var winMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 3.75), winMat);
    winMesh.position.set(0, 3.3, 0.02);
    winMesh.userData.portalIdx = idx;
    group.add(winMesh);

    // Invisible forgiving hit proxy for effortless clicking
    var hitMesh = new THREE.Mesh(
      new THREE.BoxGeometry(7.4, 7.0, 2.2),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.set(0, 3.5, 0);
    hitMesh.userData.portalIdx = idx;
    group.add(hitMesh);
    clickableMeshes.push(hitMesh);

    // Progressive texture load (non-blocking)
    (function (mat, src) {
      texLoader.load(src, function (tex) {
        tex.encoding = THREE.sRGBEncoding;
        mat.map = tex;
        mat.color.setHex(0xffffff);
        mat.needsUpdate = true;
      });
    })(winMat, m.file);

    scene.add(group);

    // Projected HTML waypoint pin
    var pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'lw-pin';
    pin.innerHTML = '<span class="lw-pin__idx">' + (idx + 1) + '</span><span class="lw-pin__label">' + esc(place.name) + '</span>';
    pin.addEventListener('click', function () {
      focusPortal(idx, true);
    });
    labelsLayer.appendChild(pin);

    portals.push({
      idx: idx, place: place, group: group, pin: pin, halo: halo, haloMat: haloMat,
      winMat: winMat, worldTop: new THREE.Vector3(pt.x, pt.y + 7.2, pt.z),
      pos: new THREE.Vector3(pt.x, pt.y, pt.z)
    });
  });

  /* ---- UI State: Filter, Selection, Camera Navigation ---- */
  var activeGroup = 'all';
  var activeIdx = 0;
  var portalOpen = false;
  var userInteracted = false;

  // Free camera rig (smooth exponential damping)
  var startPos = isPT ? new THREE.Vector3(0, 12.5, 42) : new THREE.Vector3(12, 23.5, 46);
  var startYaw = isPT ? 0.0 : 0.22;
  var startPitch = isPT ? -0.1 : -0.18;

  var camPos = startPos.clone();
  var camTargetPos = startPos.clone();
  var camYaw = startYaw, camTargetYaw = startYaw;
  var camPitch = startPitch, camTargetPitch = startPitch;
  var glideActive = false;

  function visibleIndices() {
    var out = [];
    for (var i = 0; i < portals.length; i++) {
      var gids = portals[i].place.groupIds || [];
      if (activeGroup === 'all' || gids.indexOf(activeGroup) >= 0) out.push(i);
    }
    return out;
  }

  function renderGroupsBar() {
    if (!groupsEl) return;
    var html = '<button type="button" class="lw-chip is-active" data-group="all">Tất cả (' + places.length + ')</button>';
    groups.forEach(function (g) {
      var cnt = places.filter(function (p) { return (p.groupIds || []).indexOf(g.id) >= 0; }).length;
      html += '<button type="button" class="lw-chip" data-group="' + esc(g.id) + '">' + esc(g.name) + ' (' + cnt + ')</button>';
    });
    groupsEl.innerHTML = html;
    groupsEl.querySelectorAll('.lw-chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeGroup = btn.getAttribute('data-group');
        groupsEl.querySelectorAll('.lw-chip').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        applyGroupFilter();
      });
    });
  }

  function applyGroupFilter() {
    var vis = visibleIndices();
    portals.forEach(function (pr) {
      var match = activeGroup === 'all' || (pr.place.groupIds || []).indexOf(activeGroup) >= 0;
      pr.pin.classList.toggle('is-dimmed', !match);
      pr.winMat.opacity = match ? 1 : 0.25;
      pr.winMat.transparent = !match;
      pr.haloMat.opacity = match ? 0.72 : 0.12;
    });
    if (vis.length && vis.indexOf(activeIdx) < 0) focusPortal(vis[0], false);
  }

  function updateCurrentReadout() {
    var p = places[activeIdx];
    if (!p) return;
    var gLabel = (p.groupIds && p.groupIds.length) ? groupName(p.groupIds[0]) : '';
    if (curKickerEl) setKicker(curKickerEl, activeIdx, gLabel ? [gLabel] : []);
    if (curNameEl) curNameEl.textContent = p.name;
    portals.forEach(function (pr) {
      pr.pin.classList.toggle('is-active', pr.idx === activeIdx);
      pr.haloMat.color.setHex(pr.idx === activeIdx ? 0xffffff : (isPT ? 0xebb76a : 0xd9b86c));
    });
  }

  function focusPortal(idx, openAfter) {
    if (idx < 0 || idx >= portals.length) return;
    activeIdx = idx;
    var pr = portals[idx];
    updateCurrentReadout();
    // Compute scenic approach camera right in front of the portal arch
    var fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(pr.group.quaternion);
    camTargetPos.copy(pr.pos).addScaledVector(fwd, 12.2);
    camTargetPos.y = Math.max(terrainHeight(camTargetPos.x, camTargetPos.z) + 3.2, pr.pos.y + 3.6);
    var lookVec = new THREE.Vector3(pr.pos.x, pr.pos.y + 3.4, pr.pos.z).sub(camTargetPos);
    camTargetYaw = Math.atan2(-lookVec.x, -lookVec.z);
    camTargetPitch = THREE.MathUtils.clamp(Math.atan2(lookVec.y, Math.hypot(lookVec.x, lookVec.z)), -0.6, 0.5);
    glideActive = true;
    dismissHint();
    if (openAfter) {
      window.setTimeout(function () {
        if (activeIdx === idx && !portalOpen) openPortal(idx);
      }, 650);
    }
  }

  function stepPortal(dir) {
    var vis = visibleIndices();
    if (!vis.length) return;
    var posInVis = vis.indexOf(activeIdx);
    var nextPos = posInVis < 0 ? 0 : (posInVis + dir + vis.length) % vis.length;
    var nextIdx = vis[nextPos];
    if (portalOpen) {
      activeIdx = nextIdx;
      updateCurrentReadout();
      populatePortal(nextIdx);
      focusPortal(nextIdx, false);
    } else {
      focusPortal(nextIdx, false);
    }
  }

  /* ---- Favorites helper (syncs seamlessly with existing DaoViet favorites.js) ---- */
  function favKey(place) {
    return regionId + ':' + place.id;
  }
  function isPlaceFavorited(place) {
    var favApi = window.DAO_VIET_FAVORITES;
    var key = favKey(place);
    if (favApi && favApi.getState) {
      var st = favApi.getState();
      return !!(st && Array.isArray(st.favorites) && st.favorites.indexOf(key) !== -1);
    }
    try {
      var raw = JSON.parse(localStorage.getItem('dao-viet.personalization.v1') || '{}');
      return Array.isArray(raw.favorites) && raw.favorites.indexOf(key) !== -1;
    } catch (err) { return false; }
  }
  function syncFavButton(place) {
    if (!portalFavBtn || !place) return;
    portalFavBtn.dataset.favoriteRegion = regionId;
    portalFavBtn.dataset.favoritePlaceId = place.id;
    portalFavBtn.dataset.favoriteName = place.name || '';
    var isFav = isPlaceFavorited(place);
    portalFavBtn.textContent = isFav ? '♥ Đã lưu' : '♡ Lưu yêu thích';
    portalFavBtn.setAttribute('aria-pressed', isFav ? 'true' : 'false');
    portalFavBtn.classList.toggle('is-on', isFav);
  }

  /* ---- Open / Populate "Step Inside the Place" Portal ---- */
  function populatePortal(idx) {
    var p = places[idx];
    if (!p) return;
    var m = primaryMedia(p);
    var gLabels = (p.groupIds || []).map(groupName);
    if (portalImg) { portalImg.src = m.file; portalImg.alt = m.alt || p.name; }
    if (portalEyebrow) setKicker(portalEyebrow, idx, gLabels);
    if (portalTitle) portalTitle.textContent = p.name;
    if (portalIntro) portalIntro.textContent = (p.content && p.content.introduction) || p.recommendationReason || '';
    if (portalDistinct) portalDistinct.textContent = (p.content && p.content.distinctiveness) || '';
    if (portalExp) {
      var exps = (p.content && p.content.experiences) || [];
      portalExp.innerHTML = exps.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    }
    if (portalPrep) {
      var preps = (p.content && p.content.preparation) || [];
      portalPrep.innerHTML = preps.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    }
    if (portalDuration) {
      portalDuration.textContent = (p.practicalInfo && p.practicalInfo.suggestedDuration && p.practicalInfo.suggestedDuration.text) || '';
    }
    if (portalCredit) {
      if (m.author && m.sourceUrl) {
        portalCredit.innerHTML = 'Ảnh: <a href="' + esc(m.sourceUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(m.author) + '</a> · ' + esc(m.license || 'Wikimedia Commons');
      } else {
        portalCredit.textContent = 'Nguồn ảnh: Wikimedia Commons';
      }
    }
    if (portalDetailLink) portalDetailLink.href = 'dia-danh.html?id=' + encodeURIComponent(p.id);
    if (portalPlanLink) portalPlanLink.href = 'chuyen-di.html';
    if (portalMore) portalMore.open = false;
    if (portalTripBtn) {
      portalTripBtn.setAttribute('data-trip-region', regionId);
      portalTripBtn.setAttribute('data-trip-place-id', p.id);
      portalTripBtn.setAttribute('data-trip-name', p.name || '');
      portalTripBtn.setAttribute('data-trip-image', m.file || '');
      if (window.DAO_VIET_TRIP_QUEUE && typeof window.DAO_VIET_TRIP_QUEUE.refresh === 'function') {
        window.DAO_VIET_TRIP_QUEUE.refresh(portalEl);
      }
    }
    syncFavButton(p);
  }

  function openPortal(idx) {
    activeIdx = idx;
    updateCurrentReadout();
    populatePortal(idx);
    if (portalMore) portalMore.open = false;
    portalOpen = true;
    portalEl.classList.add('is-open');
    portalEl.setAttribute('aria-hidden', 'false');
    if (portalCloseBtn) portalCloseBtn.focus();
  }

  function closePortal() {
    portalOpen = false;
    portalEl.classList.remove('is-open');
    portalEl.setAttribute('aria-hidden', 'true');
  }

  // Subtle parallax depth shift inside portal view as user moves cursor
  portalEl.addEventListener('pointermove', function (e) {
    if (!portalOpen || !portalImgWrap) return;
    var rx = (e.clientX / window.innerWidth - 0.5) * -18;
    var ry = (e.clientY / window.innerHeight - 0.5) * -12;
    portalImgWrap.style.transform = 'scale(1.04) translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
  });

  /* ---- Mood Transition Interpolation ---- */
  var targetMood = MOODS[currentMoodKey];
  document.querySelectorAll('.lw-mood').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var k = btn.getAttribute('data-mood');
      if (!MOODS[k]) return;
      currentMoodKey = k;
      targetMood = MOODS[k];
      document.querySelectorAll('.lw-mood').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
    });
  });

  /* ---- Optional Procedural Web Audio Ambient Soundscape ---- */
  var audioCtx = null, audioOn = false, audioMaster = null;
  function toggleAudio() {
    if (!audioOn) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = audioCtx || new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        var bufLen = audioCtx.sampleRate * 3;
        var buf = audioCtx.createBuffer(1, bufLen, audioCtx.sampleRate);
        var ch = buf.getChannelData(0);
        var last = 0;
        for (var i = 0; i < bufLen; i++) {
          var w = Math.random() * 2 - 1;
          last = (last + 0.02 * w) / 1.02;
          ch[i] = last * 3.0;
        }
        var src = audioCtx.createBufferSource();
        src.buffer = buf; src.loop = true;
        var filter = audioCtx.createBiquadFilter();
        filter.type = isPT ? 'lowpass' : 'bandpass';
        filter.frequency.value = isPT ? 320 : 520;
        filter.Q.value = isPT ? 0.8 : 1.1;
        var lfo = audioCtx.createOscillator();
        var lfoGain = audioCtx.createGain();
        lfo.frequency.value = isPT ? 0.14 : 0.08;
        lfoGain.gain.value = isPT ? 160 : 180;
        lfo.connect(lfoGain); lfoGain.connect(filter.frequency);
        lfo.start();
        audioMaster = audioCtx.createGain();
        audioMaster.gain.value = 0.0;
        src.connect(filter); filter.connect(audioMaster); audioMaster.connect(audioCtx.destination);
        src.start();
        audioMaster.gain.linearRampToValueAtTime(0.18, audioCtx.currentTime + 0.8);
        audioOn = true;
      } catch (e) { return; }
    } else if (audioMaster && audioCtx) {
      audioMaster.gain.linearRampToValueAtTime(0.0, audioCtx.currentTime + 0.35);
      audioOn = false;
    }
    if (btnAudio) {
      btnAudio.classList.toggle('is-on', audioOn);
      btnAudio.textContent = audioOn ? (isPT ? '🔊 Sóng & gió' : '🔊 Gió núi') : '🔇 Âm thanh';
    }
  }

  /* ---- Drag-to-look, Raycast Click & WASD Free Walk ---- */
  var dragging = false, movedDist = 0, lastX = 0, lastY = 0;
  var raycaster = new THREE.Raycaster();
  var ptr = new THREE.Vector2();
  var keys = {};

  function dismissHint() {
    if (!userInteracted && hintEl) {
      userInteracted = true;
      hintEl.classList.add('is-hidden');
    }
  }

  canvasWrap.addEventListener('pointerdown', function (e) {
    dragging = true; movedDist = 0; lastX = e.clientX; lastY = e.clientY;
    canvasWrap.classList.add('is-dragging');
    glideActive = false;
    dismissHint();
  });
  window.addEventListener('pointermove', function (e) {
    if (!dragging || portalOpen) return;
    var dx = e.clientX - lastX, dy = e.clientY - lastY;
    movedDist += Math.hypot(dx, dy);
    lastX = e.clientX; lastY = e.clientY;
    camTargetYaw += dx * 0.0042;
    camTargetPitch = THREE.MathUtils.clamp(camTargetPitch + dy * 0.0036, -0.7, 0.55);
  });
  window.addEventListener('pointerup', function (e) {
    if (!dragging) return;
    dragging = false;
    canvasWrap.classList.remove('is-dragging');
    if (movedDist < 6 && !portalOpen) {
      ptr.x = (e.clientX / window.innerWidth) * 2 - 1;
      ptr.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(ptr, camera);
      var hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        var idx = hits[0].object.userData.portalIdx;
        if (typeof idx === 'number') focusPortal(idx, true);
      }
    }
  });
  canvasWrap.addEventListener('wheel', function (e) {
    if (portalOpen) return;
    e.preventDefault();
    glideActive = false;
    dismissHint();
    var fwd = new THREE.Vector3(-Math.sin(camYaw), 0, -Math.cos(camYaw));
    camTargetPos.addScaledVector(fwd, e.deltaY * -0.025);
  }, { passive: false });

  window.addEventListener('keydown', function (e) {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    keys[e.code] = true;
    if (e.code === 'Escape' && portalOpen) closePortal();
    else if (e.code === 'KeyH') dockWrap.classList.toggle('is-collapsed');
    else if (e.code === 'ArrowRight' && portalOpen) stepPortal(1);
    else if (e.code === 'ArrowLeft' && portalOpen) stepPortal(-1);
  });
  window.addEventListener('keyup', function (e) { keys[e.code] = false; });

  // Mobile walk buttons
  document.querySelectorAll('[data-walk]').forEach(function (btn) {
    var code = btn.getAttribute('data-walk');
    btn.addEventListener('pointerdown', function () { keys[code] = true; glideActive = false; dismissHint(); });
    btn.addEventListener('pointerup', function () { keys[code] = false; });
    btn.addEventListener('pointerleave', function () { keys[code] = false; });
  });

  // Wire dock buttons
  if (btnPrev) btnPrev.addEventListener('click', function () { stepPortal(-1); });
  if (btnNext) btnNext.addEventListener('click', function () { stepPortal(1); });
  if (btnEnter) btnEnter.addEventListener('click', function () { openPortal(activeIdx); });
  if (btnReset) btnReset.addEventListener('click', function () {
    camTargetPos.copy(startPos); camTargetYaw = startYaw; camTargetPitch = startPitch; glideActive = true;
  });
  if (btnAudio) btnAudio.addEventListener('click', toggleAudio);
  if (dockToggle) dockToggle.addEventListener('click', function () {
    var col = dockWrap.classList.toggle('is-collapsed');
    dockToggle.textContent = col ? '▴ Hiện điều khiển' : '▾ Ẩn điều khiển';
  });
  if (portalCloseBtn) portalCloseBtn.addEventListener('click', closePortal);
  if (portalPrevBtn) portalPrevBtn.addEventListener('click', function () { stepPortal(-1); });
  if (portalNextBtn) portalNextBtn.addEventListener('click', function () { stepPortal(1); });
  if (portalFavBtn) portalFavBtn.addEventListener('click', function () {
    var p = places[activeIdx];
    if (!p) return;
    var key = favKey(p);
    var favApi = window.DAO_VIET_FAVORITES;
    if (favApi && favApi.toggle) {
      favApi.toggle(key, portalFavBtn);
      syncFavButton(p);
    } else {
      try {
        var raw = JSON.parse(localStorage.getItem('dao-viet.personalization.v1') || '{}');
        var list = Array.isArray(raw.favorites) ? raw.favorites : [];
        var exists = list.indexOf(key) >= 0;
        raw.version = 1;
        raw.favorites = exists ? list.filter(function (k) { return k !== key; }) : list.concat(key);
        localStorage.setItem('dao-viet.personalization.v1', JSON.stringify(raw));
        syncFavButton(p);
      } catch (err) {}
    }
  });

  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  renderGroupsBar();
  updateCurrentReadout();

  /* ---- Animation Loop (Software-WebGL paced via afterDraw, zero GC helpers) ---- */
  var clock = new THREE.Clock();
  var _tmpV = new THREE.Vector3();
  var _fwd = new THREE.Vector3();
  var _right = new THREE.Vector3();
  var _sunDir = new THREE.Vector3();
  var _skyTop = new THREE.Color(), _skyMid = new THREE.Color(), _skyHor = new THREE.Color();
  var _fogCol = new THREE.Color(), _sunCol = new THREE.Color(), _wDeep = new THREE.Color(), _wShal = new THREE.Color();
  var frameId = 0, disposed = false;

  function afterDraw(cb) {
    var gl = renderer.getContext();
    if (!gl || !gl.fenceSync) { frameId = window.setTimeout(cb, 80); return; }
    var sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    var poll = function () {
      if (disposed) return;
      var st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (st === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
      else { if (sync) gl.deleteSync(sync); frameId = window.setTimeout(cb, 80); }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    if (disposed) return;
    var dt = Math.min(clock.getDelta(), 0.08);
    var t = clock.getElapsedTime();

    // Keyboard WASD walk along terrain height
    if (!portalOpen) {
      var speed = 22 * dt;
      var mvF = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
      var mvR = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
      if (mvF || mvR) {
        glideActive = false; dismissHint();
        _fwd.set(-Math.sin(camTargetYaw), 0, -Math.cos(camTargetYaw));
        _right.set(Math.cos(camTargetYaw), 0, -Math.sin(camTargetYaw));
        camTargetPos.addScaledVector(_fwd, mvF * speed);
        camTargetPos.addScaledVector(_right, mvR * speed);
      }
      // Keep inside natural perimeter & above ground surface
      camTargetPos.x = THREE.MathUtils.clamp(camTargetPos.x, -76, 76);
      camTargetPos.z = THREE.MathUtils.clamp(camTargetPos.z, -58, 72);
      var minH = Math.max(terrainHeight(camTargetPos.x, camTargetPos.z), 0.2) + 2.8;
      if (camTargetPos.y < minH || !glideActive) {
        camTargetPos.y = Math.max(minH, Math.min(camTargetPos.y, 44));
      }
    }

    // Gentle living breathing drift when user hasn't dragged/moved yet
    var breatheX = userInteracted ? 0 : Math.sin(t * 0.22) * 1.4;
    var breatheY = userInteracted ? 0 : Math.cos(t * 0.18) * 0.55;

    // Exponential damping camera glide
    var k = 1 - Math.exp(-5.0 * dt);
    camPos.lerp(camTargetPos, k);
    camYaw = THREE.MathUtils.lerp(camYaw, camTargetYaw, k);
    camPitch = THREE.MathUtils.lerp(camPitch, camTargetPitch, k);

    camera.position.set(camPos.x + breatheX, camPos.y + breatheY, camPos.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = camYaw;
    camera.rotation.x = camPitch;

    // Smooth mood transitions
    var mk = 1 - Math.exp(-2.2 * dt);
    skyUniforms.uTop.value.lerp(_skyTop.setHex(targetMood.skyTop), mk);
    skyUniforms.uMid.value.lerp(_skyMid.setHex(targetMood.skyMid), mk);
    skyUniforms.uHorizon.value.lerp(_skyHor.setHex(targetMood.skyHorizon), mk);
    skyUniforms.uSunColor.value.lerp(_sunCol.setHex(targetMood.sunColor), mk);
    _sunDir.copy(targetMood.sunPos).normalize();
    skyUniforms.uSunDir.value.lerp(_sunDir, mk);
    scene.fog.color.lerp(_fogCol.setHex(targetMood.fog), mk);
    scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, targetMood.fogDensity, mk);
    scene.background.copy(scene.fog.color);
    sunLight.color.copy(skyUniforms.uSunColor.value);
    sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, targetMood.sunIntensity, mk);
    sunLight.position.lerp(targetMood.sunPos, mk);
    hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, targetMood.hemiIntensity, mk);
    waterUniforms.uDeep.value.lerp(_wDeep.setHex(targetMood.waterDeep), mk);
    waterUniforms.uShallow.value.lerp(_wShal.setHex(targetMood.waterShallow), mk);
    waterUniforms.uSunDir.value.copy(skyUniforms.uSunDir.value);
    waterUniforms.uTime.value = t;

    // Animate clouds / river / boats / kites / turbines / lighthouse / particles
    if (!isPT) {
      cloudLayers.forEach(function (c, i) {
        c.mesh.position.x = Math.sin(t * c.speed + i) * 14;
        c.tex.offset.x = (t * 0.008) % 1;
      });
    } else {
      movingBoats.forEach(function (b) {
        b.group.position.y = 0.14 + Math.sin(t * 1.4 + b.phase) * 0.22;
        b.group.rotation.z = Math.sin(t * 1.1 + b.phase) * 0.07;
        b.group.rotation.x = Math.cos(t * 0.9 + b.phase) * 0.04;
      });
      kiteMeshes.forEach(function (km) {
        km.mesh.position.set(
          km.baseX + Math.sin(t * 0.55 + km.phase) * 10,
          9.5 + Math.sin(t * 1.1 + km.phase) * 2.2,
          km.baseZ + Math.cos(t * 0.55 + km.phase) * 4
        );
        km.mesh.rotation.y = Math.cos(t * 0.55 + km.phase) * 0.45;
      });
      turbineRotors.forEach(function (r, idx) { r.rotation.z -= dt * (0.9 + idx * 0.12); });
      if (lighthouseBeam) lighthouseBeam.rotation.y = t * 0.52;
    }

    // Drift atmospheric particles
    var arr = pGeo.attributes.position.array;
    for (var pi = 0; pi < partCount; pi++) {
      var j = pi * 3;
      if (isPT) {
        arr[j] += dt * 3.4;
        if (arr[j] > 70) arr[j] = -70;
      } else {
        arr[j] += Math.sin(t * 0.3 + pi) * dt * 0.5;
        arr[j + 1] += dt * 0.42;
        if (arr[j + 1] > 46) arr[j + 1] = 3;
      }
    }
    pGeo.attributes.position.needsUpdate = true;

    // Spin portal halo gently
    for (var hi = 0; hi < portals.length; hi++) {
      portals[hi].halo.rotation.y = t * 0.8 + hi * 0.4;
    }

    renderer.render(scene, camera);

    // Project HTML waypoint pins cleanly (culled behind camera / too far)
    var w = window.innerWidth, h = window.innerHeight;
    for (var li = 0; li < portals.length; li++) {
      var pr = portals[li];
      var dist = camera.position.distanceTo(pr.pos);
      _tmpV.copy(pr.worldTop).project(camera);
      if (portalOpen || _tmpV.z > 1 || _tmpV.x < -1.05 || _tmpV.x > 1.05 || _tmpV.y < -1.05 || _tmpV.y > 1.05 || dist > 125) {
        pr.pin.style.display = 'none';
      } else {
        pr.pin.style.display = 'inline-flex';
        var sx = (_tmpV.x * 0.5 + 0.5) * w;
        var sy = (-_tmpV.y * 0.5 + 0.5) * h;
        pr.pin.style.transform = 'translate(' + sx.toFixed(0) + 'px,' + sy.toFixed(0) + 'px) translate(-50%,-100%)';
      }
    }

    if (isSoftwareGl) afterDraw(tick);
    else frameId = window.requestAnimationFrame(tick);
  }

  window.addEventListener('beforeunload', function () {
    disposed = true;
    window.cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
    renderer.dispose();
  });

  tick();
})();
