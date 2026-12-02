/* The little garden: two bunnies, two cats, flowers, a book and a cup.
   Three.js from the import map in index.html. Everything is built from
   primitives, so there are no model files and nothing external but three. */
import * as THREE from 'three';

const stage = document.getElementById('gardenStage');
const canvas = document.getElementById('gardenCanvas');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));

function fallback() {
  const f = document.getElementById('gardenFallback');
  if (f) f.hidden = false;
  if (canvas) canvas.style.display = 'none';
}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { fallback(); }

if (renderer && stage && canvas) start();

function start() {
  const fb = document.getElementById('gardenFallback'); if (fb) fb.hidden = true;
  if (canvas) canvas.style.display = 'block';
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x1d0b26, 5.5, 13);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 40);
  let camZ = 3.55;
  camera.position.set(0, 1.08, camZ);

  /* ---------- lights ---------- */
  scene.add(new THREE.HemisphereLight(0x9c7ad0, 0x2a1030, 1.15));
  const key = new THREE.DirectionalLight(0xffe3ec, 1.5); key.position.set(2.2, 4, 2.6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xc79bff, 0.85); rim.position.set(-3, 2.2, -2.5); scene.add(rim);
  const warm = new THREE.PointLight(0xffb8d2, 3.6, 10, 2); warm.position.set(0.1, 1.2, 1.9); scene.add(warm);

  /* ---------- helpers ---------- */
  const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({
    color, roughness: opts.rough ?? 0.9, metalness: 0,
    emissive: opts.emissive ?? new THREE.Color(color).multiplyScalar(0.12),
    emissiveIntensity: opts.ei ?? 0.5, flatShading: !!opts.flat, side: opts.side ?? THREE.FrontSide
  });
  const radial = (stops) => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  };
  const heartTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'); g.translate(32, 34); g.scale(1.9, 1.9);
    g.beginPath(); g.moveTo(0, 6);
    g.bezierCurveTo(-9, -2, -6, -12, 0, -7);
    g.bezierCurveTo(6, -12, 9, -2, 0, 6);
    g.fillStyle = '#ffc3d8'; g.fill();
    return new THREE.CanvasTexture(c);
  })();

  /* ---------- ground ---------- */
  const ground = new THREE.Mesh(new THREE.CircleGeometry(7, 64), mat(0x3a2145, { rough: 1, ei: 0.25 }));
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(3.4, 48), new THREE.MeshBasicMaterial({
    map: radial([[0, 'rgba(255,190,215,.5)'], [0.55, 'rgba(190,140,235,.16)'], [1, 'rgba(0,0,0,0)']]),
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
  }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = 0.004; scene.add(pool);

  /* ---------- grass ---------- */
  const GN = 300, gg = new THREE.ConeGeometry(0.007, 0.17, 3, 1);
  gg.translate(0, 0.085, 0);
  const grass = new THREE.InstancedMesh(gg, mat(0x6f8f74, { flat: true, ei: 0.55, rough: 1 }), GN);
  grass.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const d0 = new THREE.Object3D();
  const blades = [];
  for (let i = 0; i < GN; i++) {
    const a = rnd(0, Math.PI * 2), r = 1.15 + Math.sqrt(Math.random()) * 3.6;
    blades.push({ x: Math.cos(a) * r, z: Math.sin(a) * r * 0.78, s: rnd(0.5, 1.25), rot: rnd(0, 6.3), ph: rnd(0, 6.3), lean: rnd(-0.22, 0.22) });
  }
  scene.add(grass);

  /* ---------- flowers ---------- */
  const flowers = [];
  const petalColors = [0xf2b3c8, 0xcdb8f0, 0xfff0ea, 0xe79ab8, 0xd9c8ff];
  function flower(x, z, scale = 1) {
    const g = new THREE.Group();
    const col = petalColors[(Math.random() * petalColors.length) | 0];
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.011, 0.34, 5), mat(0x4a7a5a, { ei: 0.2 }));
    stem.position.y = 0.17; g.add(stem);
    const head = new THREE.Group(); head.position.y = 0.35; g.add(head);
    const pm = mat(col, { rough: 0.7, ei: 0.9 });
    const n = 5 + ((Math.random() * 2) | 0);
    for (let i = 0; i < n; i++) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), pm);
      const a = (i / n) * Math.PI * 2;
      p.position.set(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05);
      p.scale.set(1, 0.45, 0.75); p.rotation.y = -a; head.add(p);
    }
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), mat(0xffe7a8, { ei: 1.2 }));
    head.add(core);
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0x4f7f5e, { ei: 0.2 }));
    leaf.position.set(0.05, 0.13, 0); leaf.scale.set(1, 0.25, 0.55); g.add(leaf);
    g.position.set(x, 0, z); g.scale.setScalar(scale);
    g.userData.ph = rnd(0, 6.3); g.userData.s = scale;
    scene.add(g); flowers.push(g); return g;
  }
  for (let i = 0; i < 22; i++) {
    const a = rnd(0, 6.283), r = rnd(0.7, 3.6);
    flower(Math.cos(a) * r, Math.sin(a) * r * 0.8 - 0.4, rnd(0.8, 1.5));
  }

  /* ---------- creatures ---------- */
  function bunny(fur) {
    const g = new THREE.Group();
    const m = mat(fur, { rough: 1, ei: 0.4 });
    const pink = mat(0xf7bfd0, { ei: 0.6 });
    const dark = mat(0x2a1030, { rough: 0.4, ei: 0 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 18), m);
    body.scale.set(1, 0.95, 1.08); body.position.y = 0.25; g.add(body);
    const head = new THREE.Group(); head.position.set(0, 0.47, 0.05); g.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.175, 24, 18), m); head.add(skull);
    const earL = new THREE.Group(), earR = new THREE.Group();
    [-1, 1].forEach((s, i) => {
      const e = i ? earR : earL;
      e.position.set(s * 0.075, 0.13, 0);
      const outer = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.26, 4, 12), m);
      outer.position.y = 0.15; e.add(outer);
      const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.2, 4, 10), pink);
      inner.position.set(0, 0.15, 0.022); e.add(inner);
      e.rotation.z = -s * 0.16;
      head.add(e);
    });
    const eyes = [];
    [-1, 1].forEach(s => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 12), dark);
      eye.position.set(s * 0.072, 0.03, 0.155); head.add(eye); eyes.push(eye);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      glint.position.set(s * 0.072 + 0.012, 0.045, 0.181); head.add(glint);
    });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.017, 10, 8), pink); nose.position.set(0, -0.02, 0.172); head.add(nose);
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), mat(0xfff6ec, { ei: 0.5 }));
    tail.position.set(0, 0.26, -0.28); g.add(tail);
    [-1, 1].forEach(s => {
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), m);
      foot.position.set(s * 0.12, 0.05, 0.12); foot.scale.set(1, 0.6, 1.3); g.add(foot);
    });
    return { g, head, earL, earR, eyes, tail, kind: 'bunny' };
  }

  function cat(fur) {
    const g = new THREE.Group();
    const m = mat(fur, { rough: 1, ei: 0.4 });
    const pink = mat(0xf2a9bd, { ei: 0.6 });
    const dark = mat(0x2a1030, { rough: 0.35, ei: 0 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), m);
    body.scale.set(1, 0.9, 1.18); body.position.y = 0.23; g.add(body);
    const head = new THREE.Group(); head.position.set(0, 0.44, 0.08); g.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.165, 24, 18), m);
    skull.scale.set(1.05, 0.95, 1); head.add(skull);
    const eyes = [];
    [-1, 1].forEach(s => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.13, 4), m);
      ear.position.set(s * 0.09, 0.15, 0); ear.rotation.y = Math.PI / 4; ear.rotation.z = -s * 0.2; head.add(ear);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.031, 14, 12), dark);
      eye.position.set(s * 0.066, 0.015, 0.145); head.add(eye); eyes.push(eye);
      const glint = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      glint.position.set(s * 0.066 + 0.01, 0.03, 0.168); head.add(glint);
    });
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.024, 4), pink);
    nose.position.set(0, -0.03, 0.163); nose.rotation.x = Math.PI / 2; head.add(nose);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.28, -0.26), new THREE.Vector3(0.02, 0.46, -0.42),
      new THREE.Vector3(0.16, 0.6, -0.36), new THREE.Vector3(0.22, 0.52, -0.2)
    ]);
    const tailG = new THREE.Group(); g.add(tailG);
    const tail = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.022, 8, false), m);
    tailG.add(tail);
    [-1, 1].forEach(s => {
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), m);
      paw.position.set(s * 0.1, 0.05, 0.16); paw.scale.set(1, 0.7, 1.3); g.add(paw);
    });
    return { g, head, tailG, eyes, kind: 'cat' };
  }

  const pets = [];
  function addPet(p, x, z, scale, speed, radius) {
    p.g.position.set(x, 0, z);
    p.g.scale.setScalar(scale);
    scene.add(p.g);
    pets.push({
      ...p, pos: new THREE.Vector3(x, 0, z), target: new THREE.Vector3(x, 0, z),
      facing: rnd(-0.6, 0.6), wanderT: rnd(0, 2), speed, radius: radius ?? 0.75,
      hopT: 0, hopDur: 0.7, blinkT: rnd(1.5, 5), blinking: 0, baseScale: scale, twitch: rnd(2, 6), twitchT: 0
    });
  }
  addPet(bunny(0xf7ece0), -0.95, 0.2, 1.18, 0.5);
  addPet(bunny(0xf0d9d2), 0.55, 0.5, 1.05, 0.42);
  addPet(cat(0xe8a86e), 0.1, -0.45, 1.22, 0.34, 0.9);
  addPet(cat(0xb9b3c8), 1.5, -0.2, 1.1, 0.3, 0.9);

  /* ---------- props: a book and a cup ---------- */
  const props = new THREE.Group(); props.position.set(-1.95, 0, -0.55); props.rotation.y = 0.7; scene.add(props);
  const cover = mat(0x8c4a6e, { rough: 0.75, ei: 0.3 });
  const pages = mat(0xf7ede3, { rough: 0.95, ei: 0.35 });
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.055, 0.44), cover); spine.position.y = 0.03; props.add(spine);
  [-1, 1].forEach(s => {
    const cv = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.44), cover);
    cv.position.set(s * 0.17, 0.02, 0); cv.rotation.z = -s * 0.1; props.add(cv);
    const pp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.026, 0.41), pages);
    pp.position.set(s * 0.17, 0.042, 0); pp.rotation.z = -s * 0.1; props.add(pp);
  });
  props.position.y = 0.03;
  const moon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), new THREE.MeshBasicMaterial({ color: 0xfdf1de }));
  moon.position.set(-2.9, 3.1, -5.2); scene.add(moon);
  const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, 'rgba(255,240,220,.85)'], [0.35, 'rgba(255,215,230,.35)'], [1, 'rgba(255,200,220,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  moonGlow.position.copy(moon.position); moonGlow.scale.setScalar(3.4); scene.add(moonGlow);
  const cup = new THREE.Group(); cup.position.set(-0.72, 0, -0.15); props.add(cup);
  const cupBody = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.16, 20), mat(0xf7ede3, { rough: 0.5, ei: 0.4 }));
  cupBody.position.y = 0.08; cup.add(cupBody);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.092, 20), mat(0x5a3020, { rough: 0.6, ei: 0.2 }));
  coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.156; cup.add(coffee);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 16, Math.PI * 1.2), mat(0xf7ede3, { rough: 0.5 }));
  handle.position.set(0.11, 0.085, 0); handle.rotation.z = -Math.PI / 2; cup.add(handle);
  const steam = (() => {
    const N = 26, pos = new Float32Array(N * 3), seeds = [];
    for (let i = 0; i < N; i++) {
      seeds.push({ t: Math.random(), x: rnd(-0.03, 0.03), z: rnd(-0.03, 0.03), sp: rnd(0.16, 0.3), sway: rnd(0.5, 1.6) });
      pos[i * 3] = 0; pos[i * 3 + 1] = 0; pos[i * 3 + 2] = 0;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const p = new THREE.Points(g, new THREE.PointsMaterial({
      map: radial([[0, 'rgba(255,240,235,.9)'], [1, 'rgba(255,240,235,0)']]), size: 0.14,
      transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    p.position.set(0, 0.16, 0); cup.add(p);
    return { p, seeds, N, arr: g.attributes.position.array };
  })();

  /* ---------- fireflies + falling petals ---------- */
  const FN = 46, fpos = new Float32Array(FN * 3), flies = [];
  for (let i = 0; i < FN; i++) {
    flies.push({ x: rnd(-3.2, 3.2), y: rnd(0.25, 2.1), z: rnd(-2.2, 1.6), ph: rnd(0, 6.3), sp: rnd(0.15, 0.5) });
    fpos[i * 3] = flies[i].x; fpos[i * 3 + 1] = flies[i].y; fpos[i * 3 + 2] = flies[i].z;
  }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
  const fireflies = new THREE.Points(fg, new THREE.PointsMaterial({
    map: radial([[0, 'rgba(255,235,200,1)'], [1, 'rgba(255,200,220,0)']]), size: 0.1,
    transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending
  }));
  scene.add(fireflies);

  const petalTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g2 = c.getContext('2d');
    g2.beginPath(); g2.moveTo(32, 4);
    g2.bezierCurveTo(56, 18, 52, 52, 32, 60);
    g2.bezierCurveTo(12, 52, 8, 18, 32, 4);
    g2.closePath();
    const gr = g2.createLinearGradient(32, 4, 32, 60);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,235,245,.75)');
    g2.fillStyle = gr; g2.fill();
    return new THREE.CanvasTexture(c);
  })();
  const PN = 26, pGeo = new THREE.PlaneGeometry(0.09, 0.13);
  const petalMesh = new THREE.InstancedMesh(pGeo, new THREE.MeshStandardMaterial({
    map: petalTex, side: THREE.DoubleSide, roughness: 0.75, transparent: true, alphaTest: 0.25, opacity: 0.95, emissive: 0x3a1030, emissiveIntensity: 0.35
  }), PN);
  petalMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const petals = [];
  for (let i = 0; i < PN; i++) {
    petals.push({ x: rnd(-3, 3), y: rnd(0.5, 3), z: rnd(-2, 1.6), vy: rnd(-0.18, -0.08), r: rnd(0, 6.3), vr: rnd(-1, 1), sw: rnd(0.2, 0.8), ph: rnd(0, 6.3) });
    petalMesh.setColorAt(i, new THREE.Color(petalColors[i % petalColors.length]));
  }
  petalMesh.instanceColor.needsUpdate = true;
  scene.add(petalMesh);

  /* ---------- hearts on tap ---------- */
  const hearts = [];
  for (let i = 0; i < 10; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(0.16); s.visible = false; scene.add(s);
    hearts.push({ s, t: 1, dur: 1.6, vy: 0, x: 0, z: 0 });
  }
  let heartIx = 0;
  function popHeart(x, z, y = 0.45) {
    const h = hearts[heartIx++ % hearts.length];
    h.s.position.set(x, y, z); h.t = 0; h.dur = rnd(1.3, 1.9); h.s.visible = true; h.vy = rnd(0.35, 0.6);
  }

  /* ---------- pointer ---------- */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitPoint = new THREE.Vector3();
  const pointer = { x: 0, z: 0, active: false, nx: 0, ny: 0 };
  function toGround(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    pointer.nx = ndc.x; pointer.ny = ndc.y;
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(plane, hitPoint)) {
      pointer.x = clamp(hitPoint.x, -3.2, 3.2);
      pointer.z = clamp(hitPoint.z, -2.4, 2.2);
      pointer.active = true;
    }
  }
  stage.addEventListener('pointermove', e => toGround(e.clientX, e.clientY), { passive: true });
  stage.addEventListener('pointerdown', e => {
    stage.classList.add('touched');
    toGround(e.clientX, e.clientY);
    // the closest one hops to say hello
    let best = null, bd = 1e9;
    for (const p of pets) { const d = Math.hypot(p.pos.x - pointer.x, p.pos.z - pointer.z); if (d < bd) { bd = d; best = p; } }
    if (best) {
      best.hopT = best.hopDur;
      popHeart(best.pos.x, best.pos.z + 0.1);
      if (Math.random() < 0.5) popHeart(best.pos.x + rnd(-0.2, 0.2), best.pos.z + rnd(-0.2, 0.2), 0.6);
    }
  }, { passive: true });
  stage.addEventListener('pointerleave', () => { pointer.active = false; }, { passive: true });

  /* ---------- loop ---------- */
  let visible = true, t = 0;
  const clock = new THREE.Clock();
  const tmp = new THREE.Object3D();
  const io = new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; }), { threshold: 0.04 });
  io.observe(stage);

  function size() {
    const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.95 ? 36 : 40;
    // pull back on narrow screens so the whole meadow fits, never closer than the desktop framing
    const tanHalf = Math.tan(camera.fov * Math.PI / 360);
    camZ = Math.min(6.4, Math.max(3.55, 3.1 / (2 * tanHalf * camera.aspect)));
    camera.updateProjectionMatrix();
  }
  size();
  if (window.ResizeObserver) new ResizeObserver(size).observe(stage); else addEventListener('resize', size);

  function updatePet(p, dt) {
    let tx = p.target.x, tz = p.target.z, moving = true;
    if (pointer.active) {
      const dx = pointer.x - p.pos.x, dz = pointer.z - p.pos.z, d = Math.hypot(dx, dz);
      if (d > p.radius) { tx = pointer.x - (dx / d) * p.radius; tz = pointer.z - (dz / d) * p.radius; }
      else { tx = p.pos.x; tz = p.pos.z; moving = false; }
    } else {
      p.wanderT -= dt;
      if (p.wanderT <= 0) { p.wanderT = rnd(2.5, 5); p.target.set(rnd(-1.9, 1.9), 0, rnd(-1.3, 1.1)); }
      tx = p.target.x; tz = p.target.z;
    }
    const dx = tx - p.pos.x, dz = tz - p.pos.z, d = Math.hypot(dx, dz);
    let want;
    if (d > 0.06) {
      const step = Math.min(p.speed * dt, d);
      p.pos.x += (dx / d) * step; p.pos.z += (dz / d) * step;
      want = Math.atan2(dx, dz);
    } else {
      // standing still: look at whoever is watching
      want = pointer.active ? Math.atan2(pointer.x - p.pos.x, pointer.z - p.pos.z) : Math.atan2(-p.pos.x, 2.4 - p.pos.z);
    }
    let diff = ((want - p.facing + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    p.facing += diff * Math.min(1, dt * (d > 0.06 ? 6 : 2.2));
    // hop cycle: bunnies hop, cats step
    let y = 0, squash = 1;
    if (p.kind === 'bunny') {
      const period = 0.9;
      p.hopT = (p.hopT || 0);
      if (moving || p.hopT > 0) {
        p._ph = ((p._ph || 0) + dt) % period;
        const k = p._ph / period;
        y = Math.sin(k * Math.PI) * 0.1;
        squash = 1 + Math.sin(k * Math.PI) * 0.05;
      } else { p._ph = 0; }
    } else {
      y = Math.abs(Math.sin(t * 2.4 + p.pos.x)) * 0.012;
    }
    if (p.hopT > 0) { p.hopT = Math.max(0, p.hopT - dt); y += Math.sin((1 - p.hopT / p.hopDur) * Math.PI) * 0.2; }

    p.g.position.set(p.pos.x, y, p.pos.z);
    p.g.rotation.y = p.facing;
    p.g.scale.set(p.baseScale / squash, p.baseScale * squash, p.baseScale / squash);

    // head + ears follow the finger
    const lookA = pointer.active ? Math.atan2(pointer.x - p.pos.x, pointer.z - p.pos.z) - p.facing : 0;
    const look = clamp(((lookA + Math.PI * 3) % (Math.PI * 2)) - Math.PI, -0.9, 0.9);
    const dist = Math.hypot(pointer.x - p.pos.x, pointer.z - p.pos.z);
    const near = pointer.active ? clamp(1 - dist / 2.6, 0, 1) : 0;
    p.head.rotation.y = damp(p.head.rotation.y, look * 0.8, 5, dt);
    p.head.rotation.x = damp(p.head.rotation.x, -near * 0.18 + Math.sin(t * 1.3 + p.pos.z) * 0.02, 4, dt);
    if (p.kind === 'bunny') {
      p.twitchT -= dt;
      if (p.twitchT < 0) { p.twitchT = rnd(2.5, 6); p.twitch = 0.35; }
      p.twitch = Math.max(0, p.twitch - dt);
      const tw = Math.sin(p.twitch * 30) * p.twitch * 0.5;
      p.earL.rotation.x = damp(p.earL.rotation.x, -near * 0.35 + Math.sin(t * 1.1) * 0.04 - tw, 4, dt);
      p.earR.rotation.x = damp(p.earR.rotation.x, -near * 0.35 + Math.cos(t * 1.2) * 0.04 + tw, 4, dt);
      p.earL.rotation.z = damp(p.earL.rotation.z, 0.16 + look * 0.12, 4, dt);
      p.earR.rotation.z = damp(p.earR.rotation.z, -0.16 + look * 0.12, 4, dt);
    }
    if (p.kind === 'cat') {
      p.tailG.rotation.y = Math.sin(t * 1.6 + p.pos.x) * 0.35;
      p.tailG.rotation.z = Math.sin(t * 1.1 + p.pos.z) * 0.12;
    }
    // blink
    p.blinkT -= dt;
    if (p.blinkT < 0) { p.blinkT = rnd(2.2, 6.5); p.blinking = 0.16; }
    if (p.blinking > 0) p.blinking -= dt;
    const eyeY = p.blinking > 0 ? 0.12 : 1;
    (p.eyes || []).forEach(e => { e.scale.y = damp(e.scale.y, eyeY, 22, dt); });
  }

  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible || document.hidden) return;
    t += RM ? dt * 0.25 : dt;

    pets.forEach(p => updatePet(p, dt));
    // keep them apart
    for (let i = 0; i < pets.length; i++) for (let j = i + 1; j < pets.length; j++) {
      const a = pets[i], b = pets[j];
      const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d = Math.hypot(dx, dz) || 1;
      if (d < 0.42) { const push = (0.42 - d) * 0.5; a.pos.x -= (dx / d) * push; a.pos.z -= (dz / d) * push; b.pos.x += (dx / d) * push; b.pos.z += (dz / d) * push; }
    }

    // flowers sway
    flowers.forEach(f => {
      f.rotation.z = Math.sin(t * 1.1 + f.userData.ph) * 0.06;
      f.rotation.x = Math.cos(t * 0.9 + f.userData.ph) * 0.04;
    });
    // grass
    blades.forEach((b, i) => {
      tmp.position.set(b.x, 0, b.z);
      tmp.rotation.set(b.lean + Math.sin(t * 1.4 + b.ph) * 0.05, b.rot, Math.cos(t * 1.2 + b.ph) * 0.05);
      tmp.scale.set(1, b.s * (1 + Math.sin(t * 1.7 + b.ph) * 0.03), 1);
      tmp.updateMatrix(); grass.setMatrixAt(i, tmp.matrix);
    });
    grass.instanceMatrix.needsUpdate = true;

    // fireflies
    const fp = fg.attributes.position.array;
    flies.forEach((f, i) => {
      f.x += Math.sin(t * 0.6 + f.ph) * f.sp * dt;
      f.y += Math.cos(t * 0.5 + f.ph) * f.sp * 0.4 * dt;
      fp[i * 3] = f.x; fp[i * 3 + 1] = f.y; fp[i * 3 + 2] = f.z;
    });
    fg.attributes.position.needsUpdate = true;
    fireflies.material.opacity = 0.6 + Math.sin(t * 1.7) * 0.18;

    // petals
    petals.forEach((p, i) => {
      p.y += p.vy * dt; p.r += p.vr * dt; p.x += Math.sin(t * p.sw + p.ph) * 0.002;
      if (p.y < 0.02) { p.y = rnd(2.6, 3.4); p.x = rnd(-3, 3); }
      tmp.position.set(p.x, p.y, p.z);
      tmp.rotation.set(p.r, p.r * 0.6, p.r * 0.3);
      tmp.scale.setScalar(1);
      tmp.updateMatrix(); petalMesh.setMatrixAt(i, tmp.matrix);
    });
    petalMesh.instanceMatrix.needsUpdate = true;

    // steam
    steam.seeds.forEach((s, i) => {
      s.t += dt * s.sp;
      if (s.t > 1) { s.t = 0; s.x = rnd(-0.03, 0.03); s.z = rnd(-0.03, 0.03); }
      const k = s.t;
      steam.arr[i * 3] = s.x + Math.sin(t * s.sway + i) * 0.05 * k;
      steam.arr[i * 3 + 1] = k * 0.55;
      steam.arr[i * 3 + 2] = s.z + Math.cos(t * s.sway + i) * 0.03 * k;
    });
    steam.p.geometry.attributes.position.needsUpdate = true;

    // hearts
    hearts.forEach(h => {
      if (!h.s.visible) return;
      h.t += dt;
      const k = h.t / h.dur;
      if (k >= 1) { h.s.visible = false; h.s.material.opacity = 0; return; }
      h.s.position.y += h.vy * dt;
      h.s.material.opacity = Math.sin(Math.PI * k) * 0.95;
      h.s.scale.setScalar(0.12 + k * 0.14);
    });

    // camera: soft parallax
    const px = pointer.active ? pointer.nx : Math.sin(t * 0.25) * 0.35;
    const py = pointer.active ? pointer.ny : Math.cos(t * 0.2) * 0.25;
    camera.position.x = damp(camera.position.x, px * 0.28, 2.2, dt);
    camera.position.y = damp(camera.position.y, 1.08 - py * 0.1, 2.2, dt);
    camera.position.z = damp(camera.position.z, camZ, 3, dt);
    camera.lookAt(0, 0.38 + (camZ - 3.55) * 0.11, 0);

    warm.intensity = 2.9 + Math.sin(t * 0.9) * 0.35;
    renderer.render(scene, camera);
  }

  // a gentle welcome: two hearts over the first pets
  setTimeout(() => { popHeart(pets[0].pos.x, pets[0].pos.z, 0.55); }, 900);
  setTimeout(() => { popHeart(pets[2].pos.x, pets[2].pos.z, 0.55); }, 1500);

  window.__garden = { ready: true, pets: pets.length };
  frame();
}
