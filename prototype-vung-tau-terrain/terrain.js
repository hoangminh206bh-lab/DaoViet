/* Two-site experiment. Geometry is sampled elevation, not a satellite texture. */
(function () {
  'use strict';
  const span = id => document.getElementById(id);
  const sceneBox = span('scene');
  const canvas = span('terrain');
  const pins = span('markers');
  const status = span('status');
  const north = span('north');
  const controls = span('camera-tools');
  const chooser = span('site-select');
  const presets = span('view-choices');
  const optionsPanel = span('camera-options');
  const selectedStatus = span('selection-status');
  const cards = [...document.querySelectorAll('[data-place]')];
  const siteButtons = [...chooser.querySelectorAll('button[data-site]')];
  const slugs = cards.map(card => card.dataset.place);
  const state = { az: -.29, tilt: 41, zoom: 1.12 };
  const initial = { ...state };
  const exaggeration = 1.8;
  const viewCaption = span('view-caption');
  const caption = ['Hải đăng đứng trên đỉnh Núi Nhỏ, nhìn ra vịnh.', 'Mũi Nghinh Phong vươn ra biển ở cuối sườn núi.'];
  let renderer, cpu, camera, scene, patch, observer, frame = 0, drag, active = slugs[0], dead = false, drawWidth = 0, drawHeight = 0;

  function bad(message) {
    if (dead) return;
    dead = true;
    if (frame) window.cancelAnimationFrame(frame);
    if (observer) observer.disconnect();
    if (renderer) renderer.dispose();
    [canvas, pins, north, controls, presets, optionsPanel, viewCaption, span('camera-help'), span('legend'), chooser].forEach(element => element.hidden = true);
    cards.forEach(card => card.hidden = false);
    status.hidden = false;
    status.textContent = message + ' Bạn vẫn có thể xem ảnh và trang chi tiết của hai địa danh.';
  }

  function verify(data) {
    if (!data || !Array.isArray(data.elevations) || !Array.isArray(data.sites) || !data.source || data.elevationUnit !== 'm') return false;
    const { rows, cols, bounds } = data;
    if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows < 2 || cols < 2 || rows * cols > 30000 || !bounds) return false;
    const { west, south, east, north } = bounds;
    if (![west, south, east, north].every(Number.isFinite) || east <= west || north <= south || east - west > .5 || north - south > .5) return false;
    if (data.elevations.length !== rows * cols || !data.elevations.every(value => Number.isFinite(value) && value >= -400 && value < 2000)) return false;
    return data.sites.length === slugs.length && slugs.every(id => data.sites.filter(site => site && site.id === id &&
      Number.isFinite(site.lat) && Number.isFinite(site.lon) && site.lat >= south && site.lat <= north && site.lon >= west && site.lon <= east).length === 1);
  }

  function terrain(data, T) {
    const { west, south, east, north } = data.bounds;
    const length = (north - south) * 111195;
    const width = (east - west) * 111195 * Math.cos((south + north) * Math.PI / 360);
    const { cols, rows, elevations } = data;
    const points = [];
    const colors = [];
    const faces = [];
    const color = new T.Color();
    const wet = new T.Color('#226581');
    const low = new T.Color('#546b55');
    const high = new T.Color('#d2b784');
    for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
      const h = elevations[row * cols + col];
      const y = h < 1 ? 0 : h * exaggeration;
      points.push(width * (col / (cols - 1) - .5), y, length * (row / (rows - 1) - .5));
      if (h < 1) color.copy(wet);
      else color.copy(low).lerp(high, Math.min(1, h / 140));
      colors.push(color.r, color.g, color.b);
      if (row < rows - 1 && col < cols - 1) {
        const p = row * cols + col;
        faces.push(p, p + cols, p + 1, p + 1, p + cols, p + cols + 1);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    const material = new T.MeshLambertMaterial({ vertexColors: true });
    const surface = new T.Mesh(geo, material);
    // Surround the sampled patch with a narrow dark mat so the rectangular DEM extent stays legible.
    const mat = new T.Mesh(new T.PlaneGeometry(width * 1.05, length * 1.05), new T.MeshBasicMaterial({ color: 0x163d4f }));
    mat.rotation.x = -Math.PI / 2;
    mat.position.y = -7;
    scene.add(mat, surface);
    return {
      width, length, cols, rows, points, colors,
      anchors: slugs.map(id => {
        const site = data.sites.find(value => value.id === id);
        const x = (site.lon - west) / (east - west);
        const z = (north - site.lat) / (north - south);
        const column = x * (cols - 1);
        const row = z * (rows - 1);
        const c = Math.min(cols - 2, Math.floor(column));
        const r = Math.min(rows - 2, Math.floor(row));
        const p = r * cols + c;
        const t = column - c;
        const u = row - r;
        const y = Math.max(0, (elevations[p] * (1 - t) + elevations[p + 1] * t) * (1 - u) +
          (elevations[p + cols] * (1 - t) + elevations[p + cols + 1] * t) * u) * exaggeration;
        return new T.Vector3(width * (x - .5), y + 35, length * (z - .5));
      })
    };
  }

  // Project the actual DEM triangles in software if the browser has no WebGL.
  // The 2D canvas is only the output surface; the mesh and perspective are three-dimensional.
  function softwareSurface(ctx, T, mesh) {
    const vertices = [];
    const facets = [];
    const step = 2;
    const cols = mesh.cols, rows = mesh.rows;
    const positions = mesh.points, colors = mesh.colors;
    const light = new T.Vector3(-1, 2, -1).normalize();
    for (let r = 0; r < rows; r += step) {
      for (let c = 0; c < cols; c += step) {
        const p = (r * cols + c) * 3;
        vertices.push(new T.Vector3(positions[p], positions[p + 1], positions[p + 2]));
      }
    }
    const across = Math.ceil(cols / step), down = Math.ceil(rows / step);
    function face(a, b, c, p, q, r) {
      const normal = new T.Vector3().subVectors(vertices[b], vertices[a])
        .cross(new T.Vector3().subVectors(vertices[c], vertices[a])).normalize();
      const lit = .60 + .43 * Math.max(0, normal.dot(light));
      const rgb = [0, 1, 2].map(i => Math.min(255, Math.round(255 * lit * (colors[p+i] + colors[q+i] + colors[r+i]) / 3)));
      facets.push({ a, b, c, fill: 'rgb(' + rgb.join(',') + ')', depth: 0 });
    }
    for (let r = 0; r < down - 1; r++) for (let c = 0; c < across - 1; c++) {
      const a = r * across + c;
      const p = (r * step * cols + c * step) * 3;
      const vertical = cols * step * 3, horizontal = step * 3;
      face(a, a + across, a + 1, p, p + vertical, p + horizontal);
      face(a + 1, a + across, a + across + 1, p + horizontal, p + vertical, p + vertical + horizontal);
    }
    const screen = vertices.map(() => new T.Vector3());
    return function paint(view, w, h) {
      ctx.fillStyle = '#132635';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < vertices.length; i++) {
        const pt = screen[i].copy(vertices[i]).project(view);
        pt.x = w * (1 + pt.x) / 2;
        pt.y = h * (1 - pt.y) / 2;
      }
      for (const f of facets) f.depth = screen[f.a].z + screen[f.b].z + screen[f.c].z;
      facets.sort((a, b) => b.depth - a.depth);
      for (const f of facets) {
        const a = screen[f.a], b = screen[f.b], c = screen[f.c];
        if (a.z > 1 || b.z > 1 || c.z > 1 || a.z < -1 || b.z < -1 || c.z < -1) continue;
        ctx.fillStyle = ctx.strokeStyle = f.fill;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.closePath();
        ctx.fill();
        // Cover only the subpixel antialias seam between triangles.
        ctx.stroke();
      }
    };
  }

  function choose(id, announce) {
    if (!slugs.includes(id)) return;
    active = id;
    viewCaption.textContent = caption[slugs.indexOf(id)];
    cards.forEach(card => card.hidden = card.dataset.place !== id);
    [...siteButtons, ...pins.querySelectorAll('button')].forEach(button => button.setAttribute('aria-pressed', String(button.dataset.site === id)));
    if (announce) selectedStatus.textContent = 'Đang xem ' + cards.find(card => card.dataset.place === id).querySelector('h3').textContent + '.';
  }

  function draw() {
    frame = 0;
    if (dead || !(renderer || cpu)) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const T = window.THREE;
    const aspect = w / h;
    const radius = Math.hypot(patch.width, patch.length);
    const half = radius * .43 * Math.max(1, .95 / aspect) / state.zoom;
    const angle = state.tilt * Math.PI / 180;
    const target = { x: (patch.anchors[0].x + patch.anchors[1].x) * .25, z: (patch.anchors[0].z + patch.anchors[1].z) * .26 };
    camera.position.set(target.x + Math.sin(state.az) * Math.cos(angle) * radius, Math.sin(angle) * radius, target.z + Math.cos(state.az) * Math.cos(angle) * radius);
    if (cpu) {
      camera.aspect = aspect;
      camera.fov = 2 * Math.atan(half * (aspect < 1.3 ? 1.11 : 1) / radius) * 180 / Math.PI;
    } else {
      camera.left = -half * aspect; camera.right = half * aspect;
      camera.top = half; camera.bottom = -half;
    }
    camera.lookAt(target.x, 0, target.z);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    if (w !== drawWidth || h !== drawHeight) {
      if (renderer) renderer.setSize(w, h, false);
      else {
        const ratio = Math.min(1.25, window.devicePixelRatio || 1);
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
        cpu.context.setTransform(ratio, 0, 0, ratio, 0, 0);
        cpu.context.lineWidth = .8;
      }
      drawWidth = w; drawHeight = h;
    }
    if (renderer) renderer.render(scene, camera);
    else cpu.paint(camera, w, h);

    const project = position => {
      const p = position.clone().project(camera);
      return [(p.x + 1) * w / 2, (1 - p.y) * h / 2];
    };
    const middle = project(new T.Vector3(target.x, 0, target.z));
    const up = project(new T.Vector3(target.x, 0, target.z - 250));
    north.firstElementChild.style.transform = 'rotate(' + Math.atan2(up[0] - middle[0], middle[1] - up[1]) + 'rad)';
    const positions = patch.anchors.map(project);
    const left = positions[0][0] <= positions[1][0] ? 0 : 1;
    const marks = positions.map(([x, y], index) => [
      Math.max(24, Math.min(w - 24, x + (index === left ? -29 : 29))),
      Math.max(24, Math.min(h - 24, y - 28))
    ]);
    if (w >= 96 && Math.hypot(marks[0][0] - marks[1][0], marks[0][1] - marks[1][1]) < 48) {
      const mid = Math.max(48, Math.min(w - 48, (marks[0][0] + marks[1][0]) / 2));
      marks[left][0] = mid - 24;
      marks[1 - left][0] = mid + 24;
    }
    [...pins.querySelectorAll('button')].forEach((button, index) => {
      const [x, y] = positions[index];
      const [bx, by] = marks[index];
      button.hidden = x < 2 || x > w - 2 || y < 2 || y > h - 2;
      button.style.left = bx + 'px';
      button.style.top = by + 'px';
      const leader = pins.querySelectorAll('line')[index];
      const dot = pins.querySelectorAll('circle')[index];
      leader.setAttribute('x1', String(x)); leader.setAttribute('y1', String(y));
      leader.setAttribute('x2', String(bx)); leader.setAttribute('y2', String(by));
      dot.setAttribute('cx', String(x)); dot.setAttribute('cy', String(y));
      leader.style.display = dot.style.display = button.hidden ? 'none' : '';
    });
  }

  function askDraw() {
    if (!dead && !frame) frame = window.requestAnimationFrame(draw);
  }

  function command(name) {
    if (name === 'left') state.az -= .18;
    else if (name === 'right') state.az += .18;
    else if (name === 'up') state.tilt -= 6;
    else if (name === 'down') state.tilt += 6;
    else if (name === 'near') state.zoom *= 1.15;
    else if (name === 'far') state.zoom /= 1.15;
    else if (name === 'reset') Object.assign(state, initial);
    else if (name === 'top') Object.assign(state, { az: 0, tilt: 78, zoom: 1 });
    state.tilt = Math.max(22, Math.min(78, state.tilt));
    state.zoom = Math.max(.72, Math.min(1.85, state.zoom));
    askDraw();
  }

  function bind() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const leaders = document.createElementNS(svgNS, 'svg');
    leaders.setAttribute('aria-hidden', 'true');
    leaders.setAttribute('class', 'leaders');
    pins.appendChild(leaders);
    slugs.forEach((id, index) => {
      leaders.appendChild(document.createElementNS(svgNS, 'line'));
      const dot = document.createElementNS(svgNS, 'circle');
      dot.setAttribute('r', '3.3');
      leaders.appendChild(dot);
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'marker'; button.dataset.site = id;
      button.textContent = String(index + 1);
      button.setAttribute('aria-label', 'Điểm ' + (index + 1) + ': ' + cards[index].querySelector('h3').textContent);
      button.addEventListener('click', () => choose(id, true));
      pins.appendChild(button);
    });
    siteButtons.forEach(button => button.addEventListener('click', () => choose(button.dataset.site, true)));
    [...controls.querySelectorAll('button'), ...presets.querySelectorAll('button')].forEach(button => button.addEventListener('click', () => command(button.dataset.camera)));
    const keys = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', '+': 'near', '=': 'near', '-': 'far', Home: 'reset' };
    canvas.addEventListener('keydown', event => {
      const key = keys[event.key];
      if (key) { event.preventDefault(); command(key); }
    });
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, touch: event.pointerType === 'touch' };
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      state.az -= (event.clientX - drag.x) * .008;
      // A vertical finger swipe still scrolls the document; use the tilt buttons on touch.
      if (!drag.touch) state.tilt = Math.max(22, Math.min(78, state.tilt - (event.clientY - drag.y) * .23));
      drag.x = event.clientX; drag.y = event.clientY;
      askDraw();
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => canvas.addEventListener(type, () => { drag = null; }));
  }

  async function begin() {
    if (!window.THREE) { bad('Không mở được trình xem 3D.'); return; }
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    let data;
    try {
      const response = await fetch('terrain.json', { signal: controller.signal });
      if (!response.ok) throw new Error('DEM unavailable');
      data = await response.json();
      if (!verify(data)) throw new Error('Invalid DEM');
    } catch (_) {
      bad('Không tải được lưới địa hình.');
      return;
    } finally {
      window.clearTimeout(timeout);
    }
    const T = window.THREE;
    try {
      const options = { alpha: false, antialias: true, powerPreference: 'low-power' };
      let context = null;
      try { context = canvas.getContext('webgl2', options) || canvas.getContext('webgl', options); } catch (_) { /* GPU may be blocked by the browser. */ }
      scene = new T.Scene();
      scene.background = new T.Color('#132635');
      if (context) {
        renderer = new T.WebGLRenderer({ canvas, context, ...options });
        renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
        camera = new T.OrthographicCamera(-1, 1, 1, -1, 20, 22000);
        const light = new T.DirectionalLight(0xffe0a9, .84);
        light.position.set(-1, 2, -1);
        scene.add(light, new T.AmbientLight(0xd5e9ff, .59));
      } else {
        const softwareContext = canvas.getContext('2d');
        if (!softwareContext) { bad('Thiết bị hoặc trình duyệt không mở được mô hình.'); return; }
        cpu = { context: softwareContext };
        camera = new T.PerspectiveCamera(40, 1, 20, 30000);
      }
      patch = terrain(data, T);
      if (cpu) {
        cpu.paint = softwareSurface(cpu.context, T, patch);
        span('mesh-sampling').textContent = 'Khoảng 180 m giữa các đỉnh hiển thị ở chế độ tương thích.';
        canvas.dataset.renderer = 'canvas';
      } else {
        canvas.dataset.renderer = 'webgl';
        canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); bad('Mô hình 3D đã ngắt.'); }, { once: true });
      }
      bind();
      [canvas, pins, north, controls, presets, optionsPanel, viewCaption, span('camera-help'), span('legend'), chooser].forEach(element => element.hidden = false);
      canvas.tabIndex = 0;
      status.hidden = true;
      choose(active, false);
      if (typeof ResizeObserver === 'function') {
        observer = new ResizeObserver(askDraw);
        observer.observe(sceneBox);
      } else window.addEventListener('resize', askDraw, { passive: true });
      askDraw();
    } catch (_) {
      bad('Không mở được trình xem địa hình 3D.');
    }
  }
  begin();
}());
