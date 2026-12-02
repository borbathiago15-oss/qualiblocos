/* QualiBlocos 3D — modelos dos produtos (three.js r128, global THREE).
   Medidas externas = catálogo/panfleto (validar). Espessuras de parede internas são ilustrativas. */
(function (global) {
  'use strict';
  var T = global.THREE;
  var S = 0.1; // 1 unidade = 10 cm

  var PRODUCTS = {
    est14: { kind: 'bloco', L: 39, W: 14, H: 19, t: 2.5, name: 'Bloco estrutural' },
    ved09: { kind: 'bloco', L: 39, W: 9, H: 19, t: 2.0, name: 'Bloco de vedação' },
    can09: { kind: 'canaleta', L: 30, W: 9, H: 19, t: 2.0, b: 3.0, name: 'Canaleta 09' },
    can14: { kind: 'canaleta', L: 30, W: 14, H: 19, t: 2.5, b: 3.0, name: 'Canaleta 14' },
    cob: { kind: 'cobogo', L: 40, W: 7, H: 40, name: 'Cobogó' }
  };

  // ---------- concrete texture (procedural, deterministic)
  var _tex = null;
  function rand(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function concreteTexture() {
    if (_tex) return _tex;
    var N = 512, c = document.createElement('canvas'); c.width = c.height = N;
    var g = c.getContext('2d'), r = rand(42);
    g.fillStyle = '#a7abb1'; g.fillRect(0, 0, N, N);
    for (var b = 0; b < 60; b++) { // manchas suaves
      var x = r() * N, y = r() * N, rad = 20 + r() * 70, v = 150 + Math.floor(r() * 40);
      var gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, 'rgba(' + v + ',' + (v + 2) + ',' + (v + 5) + ',0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    for (var i = 0; i < 52000; i++) { // agregado
      var dark = r() < 0.5, v2 = dark ? 70 + Math.floor(r() * 60) : 185 + Math.floor(r() * 60);
      g.fillStyle = 'rgba(' + v2 + ',' + v2 + ',' + (v2 + 4) + ',' + (0.18 + r() * 0.45) + ')';
      var sz = r() < 0.9 ? 1 : 2; g.fillRect(r() * N, r() * N, sz, sz);
    }
    for (var k = 0; k < 900; k++) { // poros
      g.fillStyle = 'rgba(55,60,70,' + (0.3 + r() * 0.4) + ')';
      g.beginPath(); g.arc(r() * N, r() * N, 0.5 + r() * 1.6, 0, 6.3); g.fill();
    }
    _tex = new T.CanvasTexture(c);
    _tex.wrapS = _tex.wrapT = T.RepeatWrapping; _tex.repeat.set(1 / 22, 1 / 22); // UVs em cm: 1 ladrilho a cada 22 cm
    _tex.anisotropy = 4;
    return _tex;
  }
  function concreteMaterial(tint) {
    var tx = concreteTexture();
    return new T.MeshStandardMaterial({ color: tint || 0xffffff, map: tx, bumpMap: tx, bumpScale: 0.09, roughness: 0.97, metalness: 0 });
  }

  function rectPath(p, x0, y0, x1, y1) { p.moveTo(x0, y0); p.lineTo(x1, y0); p.lineTo(x1, y1); p.lineTo(x0, y1); p.lineTo(x0, y0); }

  // ---------- geometries (in cm, centered, Y up)
  function blockGeometry(P) {
    var L = P.L, W = P.W, H = P.H, t = P.t;
    var sh = new T.Shape(); rectPath(sh, 0, 0, L, W);
    var cw = (L - 3 * t) / 2;
    for (var i = 0; i < 2; i++) {
      var x0 = t + i * (cw + t), h = new T.Path();
      // furo com cantos levemente arredondados
      var r = Math.min(1.2, (W - 2 * t) / 4), x1 = x0 + cw, y0 = t, y1 = W - t;
      h.moveTo(x0 + r, y0); h.lineTo(x1 - r, y0); h.quadraticCurveTo(x1, y0, x1, y0 + r);
      h.lineTo(x1, y1 - r); h.quadraticCurveTo(x1, y1, x1 - r, y1); h.lineTo(x0 + r, y1);
      h.quadraticCurveTo(x0, y1, x0, y1 - r); h.lineTo(x0, y0 + r); h.quadraticCurveTo(x0, y0, x0 + r, y0);
      sh.holes.push(h);
    }
    var g = new T.ExtrudeGeometry(sh, { depth: H, bevelEnabled: false, curveSegments: 6 });
    g.rotateX(-Math.PI / 2); // extrusão vira altura (Y); forma fica no plano XZ
    g.translate(-L / 2, 0, W / 2);
    return g;
  }
  function canaletaGeometry(P) {
    var L = P.L, W = P.W, H = P.H, t = P.t, b = P.b;
    var sh = new T.Shape();
    sh.moveTo(0, 0); sh.lineTo(W, 0); sh.lineTo(W, H); sh.lineTo(W - t, H); sh.lineTo(W - t, b);
    sh.lineTo(t, b); sh.lineTo(t, H); sh.lineTo(0, H); sh.lineTo(0, 0);
    var g = new T.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false });
    // perfil no plano XY (x=largura, y=altura); extrusão em Z = comprimento → girar para comprimento em X
    g.rotateY(Math.PI / 2);
    g.translate(-L / 2, 0, W / 2);
    return g;
  }
  function cobogoGeometry(P) {
    var L = P.L, D = P.W, H = P.H;
    var sh = new T.Shape(); rectPath(sh, 0, 0, L, H);
    var cx = L / 2, cy = H / 2, R = L * 0.29;
    var c = new T.Path(); c.absarc(cx, cy, R, 0, Math.PI * 2, true); sh.holes.push(c);
    var m = L * 0.09, k = L * 0.2; // 4 vazados triangulares nos cantos
    [[m, m, 1, 1], [L - m, m, -1, 1], [L - m, H - m, -1, -1], [m, H - m, 1, -1]].forEach(function (q) {
      var p = new T.Path(); p.moveTo(q[0], q[1]); p.lineTo(q[0] + q[2] * k, q[1]); p.lineTo(q[0], q[1] + q[3] * k); p.lineTo(q[0], q[1]);
      sh.holes.push(p);
    });
    var g = new T.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false, curveSegments: 28 });
    g.translate(-L / 2, 0, -D / 2);
    return g;
  }
  function geometryFor(P) {
    return P.kind === 'bloco' ? blockGeometry(P) : P.kind === 'canaleta' ? canaletaGeometry(P) : cobogoGeometry(P);
  }
  var _gc = {};
  function makeMesh(P, tint) {
    var kk = P.kind + P.L + 'x' + P.W + 'x' + P.H;
    var g = _gc[kk] || (_gc[kk] = geometryFor(P)); g.computeVertexNormals();
    // UV simples por caixa para a textura não esticar
    var m = new T.Mesh(g, concreteMaterial(tint));
    m.castShadow = true; m.receiveShadow = true;
    m.scale.setScalar(S);
    return m;
  }

  // ---------- dimension lines (cotas)
  function label(text, k) {
    k = k || 1;
    var c = document.createElement('canvas'); c.width = 256; c.height = 96;
    var g = c.getContext('2d');
    g.fillStyle = '#0B1E4A'; roundRect(g, 8, 18, 240, 60, 14); g.fill();
    g.fillStyle = '#FDCB26'; g.font = '600 38px "IBM Plex Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 128, 50);
    var tx = new T.CanvasTexture(c); tx.minFilter = T.LinearFilter;
    var sp = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, transparent: true }));
    sp.scale.set(1.3 * k, 0.49 * k, 1); sp.renderOrder = 10;
    return sp;
  }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function dims(P, mul) {
    var grp = new T.Group(), L = P.L * S, W = P.W * S, H = P.H * S, K = Math.max(P.L, P.H) / 39 * (mul || 1), off = 0.35 * K;
    var mat = new T.LineBasicMaterial({ color: 0x0369AE, depthTest: false, transparent: true });
    function seg(a, b) { var g = new T.BufferGeometry().setFromPoints([a, b]); var l = new T.Line(g, mat); l.renderOrder = 9; grp.add(l); }
    function dim(a, b, n, text) {
      var A = a.clone().add(n.clone().multiplyScalar(off)), B = b.clone().add(n.clone().multiplyScalar(off));
      seg(A, B); seg(a.clone().add(n.clone().multiplyScalar(0.08)), A.clone().add(n.clone().multiplyScalar(0.08)));
      seg(b.clone().add(n.clone().multiplyScalar(0.08)), B.clone().add(n.clone().multiplyScalar(0.08)));
      var lb = label(text, K); lb.position.copy(A.clone().add(B).multiplyScalar(0.5).add(n.clone().multiplyScalar(0.42 * K))); grp.add(lb);
    }
    var hl = L / 2, hw = W / 2, V = T.Vector3;
    if (P.kind === 'cobogo') {
      dim(new V(-hl, 0, hw), new V(hl, 0, hw), new V(0, -1, 0), P.L + ' cm');
      dim(new V(hl, 0, hw), new V(hl, H, hw), new V(1, 0, 0), P.H + ' cm');
    } else {
      dim(new V(-hl, 0, hw), new V(hl, 0, hw), new V(0, 0, 1), P.L + ' cm');
      dim(new V(hl, 0, hw), new V(hl, 0, -hw), new V(1, 0, 0), (P.W < 10 ? '0' : '') + P.W + ' cm');
      dim(new V(-hl, 0, hw), new V(-hl, H, hw), new V(-1, 0, 0.4).normalize(), P.H + ' cm');
    }
    return grp;
  }

  // ---------- generic scene
  function supportsGL() {
    try { var c = document.createElement('canvas'); return !!(global.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); } catch (e) { return false; }
  }
  var reduce = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function baseScene(el, opts) {
    var renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!opts.preserve });
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    el.appendChild(renderer.domElement);
    var scene = new T.Scene();
    var cam = new T.PerspectiveCamera(opts.fov || 30, 1, 0.1, 200);
    scene.add(new T.HemisphereLight(0xffffff, 0x8a93a2, 0.75));
    var key = new T.DirectionalLight(0xffffff, 0.95); key.position.set(4, 8, 5); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -6; key.shadow.camera.right = 6; key.shadow.camera.top = 6; key.shadow.camera.bottom = -6; key.shadow.radius = 4;
    scene.add(key);
    var rim = new T.DirectionalLight(0xbcd7ff, 0.35); rim.position.set(-6, 3, -4); scene.add(rim);
    var ground = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: 0.16 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    function size() {
      var w = el.clientWidth || 300, h = el.clientHeight || 300;
      renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
      cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    size();
    return { renderer: renderer, scene: scene, cam: cam, size: size };
  }

  // ---------- product viewer
  function Viewer(el, key, opts) {
    opts = opts || {};
    var P = PRODUCTS[key], B = baseScene(el, opts), self = this;
    var mesh = makeMesh(P); B.scene.add(mesh);
    var dg = dims(P); dg.visible = opts.dims !== false; B.scene.add(dg);
    var target = new T.Vector3(0, P.H * S * 0.45, 0);
    var st = { az: opts.az != null ? opts.az : -0.62, pol: opts.pol != null ? opts.pol : 1.05, r: opts.r || (Math.max(P.L, P.H) * S * 3.1) };
    var dirty = true, auto = !reduce && opts.auto !== false, visible = true, raf = 0, idle = 0;
    function place() {
      var r = st.r, s = Math.sin(st.pol);
      B.cam.position.set(target.x + r * s * Math.sin(st.az), target.y + r * Math.cos(st.pol), target.z + r * s * Math.cos(st.az));
      B.cam.lookAt(target);
    }
    function frame() {
      raf = 0;
      if (!visible) return;
      if (auto && Date.now() > idle) { st.az += 0.0035; dirty = true; }
      if (dirty) { place(); B.renderer.render(B.scene, B.cam); dirty = false; }
      if (auto || dirty) raf = requestAnimationFrame(frame);
    }
    function kick() { dirty = true; if (!raf) raf = requestAnimationFrame(frame); }
    // pointer orbit + pinch
    var pts = {}, last = null, pinch = 0, cv = B.renderer.domElement;
    cv.style.touchAction = 'none'; cv.style.cursor = 'grab';
    cv.addEventListener('pointerdown', function (e) { cv.setPointerCapture(e.pointerId); pts[e.pointerId] = [e.clientX, e.clientY]; last = [e.clientX, e.clientY]; idle = Date.now() + 4000; cv.style.cursor = 'grabbing'; });
    cv.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return; pts[e.pointerId] = [e.clientX, e.clientY];
      var ids = Object.keys(pts);
      if (ids.length === 2) {
        var a = pts[ids[0]], b = pts[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (pinch) zoom(pinch / d); pinch = d; return;
      }
      st.az -= (e.clientX - last[0]) * 0.008; st.pol = Math.max(0.25, Math.min(1.5, st.pol - (e.clientY - last[1]) * 0.006));
      last = [e.clientX, e.clientY]; idle = Date.now() + 4000; kick();
    });
    function up(e) { delete pts[e.pointerId]; pinch = 0; cv.style.cursor = 'grab'; }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', function (e) { if (!opts.wheel) return; e.preventDefault(); zoom(e.deltaY > 0 ? 1.08 : 0.93); }, { passive: false });
    function zoom(f) { var base = Math.max(P.L, P.H) * S; st.r = Math.max(base * 1.6, Math.min(base * 5, st.r * f)); idle = Date.now() + 4000; kick(); }
    this.zoom = zoom;
    this.view = function (v) {
      idle = Date.now() + 6000;
      if (v === 'frente') { st.az = 0; st.pol = 1.45; } else if (v === 'topo') { st.az = 0; st.pol = 0.26; } else { st.az = -0.62; st.pol = 1.05; }
      kick();
    };
    this.toggleDims = function (on) { dg.visible = on; kick(); };
    this.setAuto = function (on) { auto = on && !reduce; kick(); };
    this.setVisible = function (on) { visible = on; if (on) { B.size(); kick(); } };
    this.resize = function () { B.size(); kick(); };
    this.renderer = B.renderer;
    if (global.ResizeObserver) new ResizeObserver(function () { B.size(); kick(); }).observe(el);
    if (global.IntersectionObserver) new IntersectionObserver(function (en) { self.setVisible(en[0].isIntersecting); }).observe(el);
    kick();
  }

  // ---------- hero: palete PBR (120×100) com blocos estruturais + bloco solto com cotas
  function Hero(el, opts) {
    opts = opts || {};
    var B = baseScene(el, { fov: 24, preserve: opts.preserve });
    var est = PRODUCTS.est14, grp = new T.Group();
    var wood = new T.MeshStandardMaterial({ color: 0x9a6a3c, roughness: 0.9 });
    var woodD = new T.MeshStandardMaterial({ color: 0x7a522c, roughness: 0.9 });
    function box(w, h, d, x, y, z, m) { var b = new T.Mesh(new T.BoxGeometry(w * S, h * S, d * S), m); b.position.set(x * S, y * S, z * S); b.castShadow = b.receiveShadow = true; grp.add(b); }
    // palete: 3 longarinas + 7 tábuas superiores
    [-45, 0, 45].forEach(function (z) { box(120, 9, 10, 0, 4.5, z, woodD); });
    for (var t = 0; t < 7; t++) box(120, 2.2, 10, 0, 10.1, -45 + t * 15, wood);
    // 3 camadas: 3 blocos no comprimento × 7 na largura (14 cm), juntas secas de 0,5 cm
    var y0 = 11.2;
    for (var lay = 0; lay < 3; lay++) for (var a = 0; a < 3; a++) for (var c = 0; c < 7; c++) {
      var m = makeMesh(est, (a + c + lay) % 3 ? 0xe4e5e8 : 0xd9dbdf);
      m.position.set((-39.5 + a * 39.5) * S, (y0 + lay * 19.3) * S, (-45 + c * 14.5 + 7.25 - 7.25) * S);
      grp.add(m);
    }
    grp.rotation.y = 0.5; B.scene.add(grp);
    var hero = makeMesh(est, 0xeceef0); hero.position.set(4.6, 0, 7.8); hero.rotation.y = -0.28; B.scene.add(hero);
    var dg = dims(est, 1.7); dg.position.copy(hero.position); dg.rotation.y = hero.rotation.y; dg.visible = opts.dims !== false; B.scene.add(dg);
    var tgt = new T.Vector3(1.9, 2.2, 2.2), mx = 0, my = 0, cx = 0, cy = 0, t0 = Date.now(), raf = 0, visible = true;
    function place() {
      var t = reduce || opts.still ? 0 : (Date.now() - t0) / 1000;
      cx += (mx - cx) * 0.06; cy += (my - cy) * 0.06;
      var az = -0.5 + Math.sin(t * 0.16) * 0.06 + cx * 0.14, pol = 1.12 + cy * 0.05, R = opts.R || 37;
      B.cam.position.set(tgt.x + R * Math.sin(pol) * Math.sin(az), tgt.y + R * Math.cos(pol), tgt.z + R * Math.sin(pol) * Math.cos(az));
      B.cam.lookAt(tgt);
    }
    function frame() { raf = 0; if (!visible) return; place(); B.renderer.render(B.scene, B.cam); if (!reduce && !opts.still) raf = requestAnimationFrame(frame); }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }
    if (!reduce) el.addEventListener('pointermove', function (e) { var b = el.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - 0.5; my = (e.clientY - b.top) / b.height - 0.5; kick(); });
    if (global.ResizeObserver) new ResizeObserver(function () { B.size(); kick(); }).observe(el);
    if (global.IntersectionObserver) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) kick(); }).observe(el);
    this.setVisible = function (on) { visible = on; if (on) { B.size(); kick(); } };
    kick();
  }

  global.QB3D = { PRODUCTS: PRODUCTS, Viewer: Viewer, Hero: Hero, supportsGL: supportsGL };
})(window);
