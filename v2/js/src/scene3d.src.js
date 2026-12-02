// Real 3D opening for the gift (Three.js). Bundled to js/scene3d.bundle.js with esbuild.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Color, Vector3, Object3D,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial,
  SphereGeometry, PlaneGeometry, CylinderGeometry, TorusGeometry, BoxGeometry, BufferGeometry, Float32BufferAttribute,
  DirectionalLight, AmbientLight, PointLight, InstancedMesh, DynamicDrawUsage, Points, PointsMaterial,
  CanvasTexture, SRGBColorSpace, ACESFilmicToneMapping, BackSide, DoubleSide, AdditiveBlending, PMREMGenerator, Raycaster, Vector2, MathUtils
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const root = document.documentElement;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('gl');
const flashEl = document.getElementById('flash');
const clamp01 = v => Math.min(1, Math.max(0, v));
const lerp = MathUtils.lerp;
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeO = t => 1 - Math.pow(1 - t, 3);
const rnd = (a, b) => a + Math.random() * (b - a);

function init() {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;
  let dpr = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);

  const scene = new Scene();
  const camera = new PerspectiveCamera(36, 1, .1, 60);

  /* ---------- Generated studio environment (gradient dome + softboxes) ---------- */
  const envScene = new Scene();
  const dome = new Mesh(new SphereGeometry(20, 32, 16), new ShaderMaterial({
    side: BackSide,
    uniforms: { top: { value: new Color('#6a3a86') }, mid: { value: new Color('#f1c1d4') }, bot: { value: new Color('#1a0824') } },
    vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform vec3 top,mid,bot;void main(){float h=p.y;vec3 c=h>0.?mix(mid,top,pow(h,.6)):mix(mid,bot,pow(-h,.5));gl_FragColor=vec4(c*1.1,1.);}'
  }));
  envScene.add(dome);
  const box = (w, h, x, y, z, s, col = '#fff1e8') => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(col).multiplyScalar(s), side: DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); envScene.add(m);
  };
  box(9, 5, 7, 9, 8, 5);           // key softbox
  box(3, 8, -11, 3, 2, 3.2, '#f6b6d0'); // pink strip
  box(8, 2.5, 0, 6, -12, 3.6, '#d7c2ff');  // lavender back light
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(envScene, .035).texture;
  scene.environmentIntensity = 1.15;
  pmrem.dispose();

  /* ---------- Lights ---------- */
  const key = new DirectionalLight('#ffe9dc', 1.5); key.position.set(3, 4.5, 3.5); scene.add(key);
  const rim = new DirectionalLight('#e98ab8', 1.5); rim.position.set(-3.5, 2.2, -3); scene.add(rim);
  scene.add(new AmbientLight('#8a6ad0', .12));
  const inner = new PointLight('#ffd6e4', 0, 5, 1.6); inner.position.set(0, .55, 0); scene.add(inner);

  /* ---------- Materials ---------- */
  const satin = new MeshPhysicalMaterial({ color: '#46133f', roughness: .34, metalness: 0, clearcoat: .35, clearcoatRoughness: .45, sheen: 1, sheenColor: new Color('#a8508f'), sheenRoughness: .5 });
  const ribbonM = new MeshPhysicalMaterial({ color: '#f3e0d2', roughness: .34, metalness: 0, clearcoat: .25, clearcoatRoughness: .4, sheen: 1, sheenColor: new Color('#ffd0e0'), sheenRoughness: .35 });

  /* ---------- Gift ---------- */
  const gift = new Group(); scene.add(gift);
  const body = new Group(); gift.add(body);
  const wall = (w, h, d, x, y, z) => { const m = new Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(.02, w / 2.2, h / 2.2, d / 2.2)), satin); m.position.set(x, y, z); body.add(m); return m; };
  wall(1, .8, .05, 0, .4, .475); wall(1, .8, .05, 0, .4, -.475); wall(.05, .8, .9, .475, .4, 0); wall(.05, .8, .9, -.475, .4, 0); wall(.9, .05, .9, 0, .025, 0);
  const band = (w, h, d, x, y, z) => { const m = new Mesh(new RoundedBoxGeometry(w, h, d, 2, .006), ribbonM); m.position.set(x, y, z); body.add(m); };
  band(.16, .8, .016, 0, .4, .5); band(.16, .8, .016, 0, .4, -.5); band(.016, .8, .16, .5, .4, 0); band(.016, .8, .16, -.5, .4, 0);
  // interior glow planes
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,240,230,1)'); r.addColorStop(.4, 'rgba(255,190,215,.6)'); r.addColorStop(1, 'rgba(255,170,210,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new CanvasTexture(c); })();
  const glowMat = new MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false });
  const innerFloor = new Mesh(new PlaneGeometry(.88, .88), glowMat); innerFloor.rotation.x = -Math.PI / 2; innerFloor.position.y = .055; body.add(innerFloor);
  const wallGlow = new MeshBasicMaterial({ color: '#ffc0d8', transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide });
  [[0, .44, .449, 0], [0, .44, -.449, 0], [.449, .44, 0, Math.PI / 2], [-.449, .44, 0, Math.PI / 2]].forEach(([x, y, z, r]) => { const m = new Mesh(new PlaneGeometry(.9, .72), wallGlow); m.position.set(x, y, z); m.rotation.y = r; body.add(m); });

  const lid = new Group(); lid.position.y = .8; gift.add(lid);
  const lidMesh = new Mesh(new RoundedBoxGeometry(1.08, .17, 1.08, 4, .03), satin); lidMesh.position.y = .085; lid.add(lidMesh);
  const lband = (w, h, d, x, y, z) => { const m = new Mesh(new RoundedBoxGeometry(w, h, d, 2, .006), ribbonM); m.position.set(x, y, z); lid.add(m); };
  lband(.16, .172, 1.088, 0, .085, 0); lband(1.088, .164, .16, 0, .0855, 0);
  // bow + tails
  const bow = new Group(); bow.position.y = .17; lid.add(bow);
  const bowLoop = (x, rz, ry, s) => { const g = new Group(); const t = new Mesh(new TorusGeometry(.15, .016, 10, 44), ribbonM); t.scale.set(1.2, .95, 5.5); g.add(t); g.position.set(x, .09, 0); g.rotation.set(0, ry, rz); g.scale.setScalar(s); bow.add(g); g.position.x = x; return g; };
  bowLoop(-.14, .45, .35, 1); bowLoop(.14, -.45, -.35, 1); bowLoop(-.1, .75, 1.1, .75); bowLoop(.1, -.75, -1.1, .75);
  const knot = new Mesh(new RoundedBoxGeometry(.11, .09, .11, 3, .03), ribbonM); knot.position.y = .07; bow.add(knot);
  const tails = [];
  [[.5, .9], [-.5, -.9]].forEach(([rz, ry]) => { const t = new Mesh(new RoundedBoxGeometry(.075, .012, .34, 2, .005), ribbonM); t.geometry.translate(0, 0, .17); t.position.set(0, .045, 0); t.rotation.set(.18, ry * .5, 0); bow.add(t); tails.push(t); });

  // contact shadow + floor light
  const shTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const r = g.createRadialGradient(128, 128, 20, 128, 128, 128); r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(.55, 'rgba(0,0,0,.35)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return new CanvasTexture(c); })();
  const shadow = new Mesh(new PlaneGeometry(3.2, 3.2), new MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .002; gift.add(shadow);
  const floorGlow = new Mesh(new PlaneGeometry(4.2, 4.2), new MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false })); floorGlow.rotation.x = -Math.PI / 2; floorGlow.position.y = .004; gift.add(floorGlow);
  // beam of light
  const beamTex = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d'); const r = g.createLinearGradient(0, 256, 0, 0); r.addColorStop(0, 'rgba(255,235,225,.9)'); r.addColorStop(.35, 'rgba(255,190,215,.35)'); r.addColorStop(1, 'rgba(200,160,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 8, 256); return new CanvasTexture(c); })();
  const beam = new Mesh(new CylinderGeometry(.5, .36, 3.2, 40, 1, true), new MeshBasicMaterial({ map: beamTex, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide }));
  beam.position.y = .8 + 1.6; gift.add(beam);

  /* ---------- Petals (instanced) + dust (points) ---------- */
  const lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || Math.min(innerWidth, innerHeight) < 500;
  const N = lowEnd ? 46 : 80;
  const pg = new PlaneGeometry(.16, .24, 3, 5);
  { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = (y + .12) / .24; const w = Math.pow(Math.sin(Math.PI * t), .65); p.setX(i, x * w * 1.15); p.setZ(i, x * x * 3.4 + (t - .5) * (t - .5) * .08); } pg.computeVertexNormals(); }
  const petalMat = new MeshStandardMaterial({ color: '#ffffff', roughness: .55, metalness: 0, side: DoubleSide, transparent: true, opacity: .8, emissive: '#7a2a60', emissiveIntensity: .35 });
  const petals = new InstancedMesh(pg, petalMat, N); petals.instanceMatrix.setUsage(DynamicDrawUsage); petals.frustumCulled = false; scene.add(petals);
  const pcols = ['#f2b3c8', '#e79ab8', '#f7d3de', '#cdb8f0', '#fff0ea'].map(c => new Color(c));
  const S = Array.from({ length: N }, (_, i) => { petals.setColorAt(i, pcols[i % pcols.length]); return { p: new Vector3(rnd(-5, 5), rnd(-4, 5), rnd(-5, 2.5)), v: new Vector3(), tv: new Vector3(rnd(-.05, .05), rnd(-.2, -.07), rnd(-.03, .03)), r: new Vector3(rnd(0, 6), rnd(0, 6), rnd(0, 6)), sp: new Vector3(rnd(-.6, .6), rnd(-.6, .6), rnd(-.6, .6)), s: rnd(.6, 1.3), ph: rnd(0, 6.3) }; });
  petals.instanceColor.needsUpdate = true;
  const dummy = new Object3D();
  const dustTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new CanvasTexture(c); })();
  const DN = lowEnd ? 110 : 220, dpos = new Float32Array(DN * 3);
  for (let i = 0; i < DN; i++) { dpos[i * 3] = rnd(-6, 6); dpos[i * 3 + 1] = rnd(-4, 5); dpos[i * 3 + 2] = rnd(-5, 3); }
  const dg = new BufferGeometry(); dg.setAttribute('position', new Float32BufferAttribute(dpos, 3));
  const dust = new Points(dg, new PointsMaterial({ map: dustTex, size: .075, transparent: true, opacity: .55, depthWrite: false, blending: AdditiveBlending, color: '#ffe3ee' })); scene.add(dust);

  /* ---------- Camera poses ---------- */
  const P0 = { pos: new Vector3(2.2, 1.55, 3.05), look: new Vector3(0, .42, 0) };
  const P1 = { pos: new Vector3(0, 1.18, .18), look: new Vector3(0, .2, -.03) };
  const PC = new Vector3(.7, 2.3, 1.5); // bezier control: arc over the lid, then down into the opening
  const bz = new Vector3();
  const PB = { pos: new Vector3(0, 0, 5.2), look: new Vector3(0, 0, 0) };
  let mode = 'intro', T = 0, openT = -1, onPeak = null, peaked = false, W = 1, H = 1, camFit = 1;
  const camPos = new Vector3(), camLook = new Vector3();
  const pointer = new Vector2(0, 0), pt = new Vector2(0, 0);
  let scrollY = 0, scrollS = 0;

  function resize() {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // keep the gift fully framed on narrow portrait screens
    camFit = camera.aspect < 1 ? Math.pow(1 / Math.max(camera.aspect, .35), .85) * .92 : (camera.aspect < 1.9 ? 1.3 : 1.42);
    P0.look.y = camera.aspect < 1 ? .42 : .82;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();
  addEventListener('pointermove', e => { pointer.set((e.clientX / W - .5) * 2, (e.clientY / H - .5) * 2); }, { passive: true });
  addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

  const ray = new Raycaster(), ndc = new Vector2();
  function hit(x, y) { if (mode !== 'intro' || openT >= 0) return false; ndc.set(x / W * 2 - 1, -(y / H) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.intersectObject(gift, true).length > 0; }

  /* ---------- Frame update ---------- */
  function setFlash(v) { if (flashEl) flashEl.style.opacity = v.toFixed(3); }
  function update(dt) {
    T += dt;
    // idle gift
    const bob = Math.sin(T * .9) * .018;
    pt.lerp(pointer, 1 - Math.exp(-dt * 3));
    if (mode === 'intro') {
      gift.position.y = bob; gift.rotation.y = -.55 + Math.sin(T * .35) * .14 + pt.x * .35; gift.rotation.x = pt.y * .05;
      bow.rotation.y = Math.sin(T * .6) * .05;
    }
    let camU = 0, glow = 0;
    if (openT >= 0) {
      openT += dt;
      const t = openT;
      const bowU = easeIO(clamp01(t / 1.4));
      bow.position.y = .17 + bowU * .55; bow.scale.setScalar(1 - bowU * .85); bow.rotation.y += dt * 2 * bowU; bow.visible = bowU < .995;
      tails.forEach((m, i) => { m.position.x = (i ? -1 : 1) * bowU * .35; m.position.y = .045 - bowU * .02; m.scale.setScalar(1 - bowU); });
      const lidU = easeIO(clamp01((t - 1.0) / 2.0));
      lid.position.set(lidU * 1.15, .8 + Math.sin(lidU * Math.PI * .5) * 1.5, -lidU * .5);
      lid.rotation.set(lidU * .5, lidU * .6, -lidU * 1.0);
      lid.visible = lidU < .98;
      glow = easeO(clamp01((t - 1.3) / 2.2));
      camU = easeIO(clamp01((t - 2.2) / 3.0));
      // flash ramps up as the camera enters the box, peaks, hands over to the page
      const fu = clamp01((t - 4.3) / 1.2);
      if (t < 5.5) setFlash(fu * fu * .96);
      else { setFlash(.96 * (1 - clamp01((t - 5.5) / 1.8))); }
      if (!peaked && t >= 5.5) { peaked = true; mode = 'backdrop'; gift.visible = false; inner.intensity = 0; if (onPeak) onPeak(); }
      if (t > 7.4) { setFlash(0); openT = -1; }
    }
    if (mode === 'intro') {
      const f = camFit;
            const a = 1 - camU; bz.copy(P0.pos).multiplyScalar(a * a).addScaledVector(PC, 2 * a * camU).addScaledVector(P1.pos, camU * camU);
      camPos.set(bz.x * (1 + (f - 1) * a), bz.y * (1 + (f - 1) * a * .6), bz.z * (1 + (f - 1) * a));
      camLook.lerpVectors(P0.look, P1.look, camU);
      camera.position.copy(camPos); camera.lookAt(camLook);
      camera.fov = lerp(36, 52, camU); camera.updateProjectionMatrix();
    } else {
      scrollS += (scrollY - scrollS) * (1 - Math.exp(-dt * 5));
      const y = -scrollS * .0022;
      camera.position.set(pt.x * .55, y + -pt.y * .25, 5.2 * Math.max(1, camFit * .9));
      camera.lookAt(pt.x * .2, y * .95, 0);
      if (camera.fov !== 36) { camera.fov = 36; camera.updateProjectionMatrix(); }
    }
    // light spill
    inner.intensity = glow * 9;
    glowMat.opacity = glow; wallGlow.opacity = glow * .55; floorGlow.material.opacity = glow * .55; beam.material.opacity = glow * .5;
    beam.scale.set(1 + glow * .2, glow, 1 + glow * .2); beam.position.y = .8 + glow * 1.6;
    // petals
    const k = RM ? .1 : 1;
    for (let i = 0; i < N; i++) {
      const s = S[i];
      s.v.x += (s.tv.x + Math.sin(T * .6 + s.ph) * .06 - s.v.x) * (1 - Math.exp(-dt * .9));
      s.v.y += (s.tv.y - s.v.y) * (1 - Math.exp(-dt * .7));
      s.v.z += (s.tv.z - s.v.z) * (1 - Math.exp(-dt * .9));
      s.p.addScaledVector(s.v, dt * k);
      s.r.addScaledVector(s.sp, dt * k);
      if (s.p.y < -4.2) { s.p.set(rnd(-5, 5), 5, rnd(-5, 2.5)); s.v.set(0, 0, 0); }
      dummy.position.copy(s.p); dummy.rotation.set(s.r.x, s.r.y, s.r.z); dummy.scale.setScalar(s.s * (mode === 'intro' ? .85 : 1)); dummy.updateMatrix();
      petals.setMatrixAt(i, dummy.matrix);
    }
    petals.instanceMatrix.needsUpdate = true;
    dust.rotation.y += dt * .012 * k; dust.position.y = Math.sin(T * .2) * .1;
  }
  function launchPetals() {
    if (RM) return;
    for (let i = 0; i < Math.min(30, N); i++) {
      const s = S[i]; s.p.set(rnd(-.3, .3), .9, rnd(-.3, .3)).applyMatrix4(gift.matrixWorld); s.v.set(rnd(-.5, .5), rnd(1.6, 2.8), rnd(-.3, .5));
    }
  }

  /* ---------- Loop with adaptive resolution ---------- */
  let last = performance.now(), acc = 0, frames = 0, running = true;
  function loop(now) {
    requestAnimationFrame(loop);
    if (!running) { last = now; return; }
    const dt = Math.min((now - last) / 1000, .12); last = now;
    update(dt); renderer.render(scene, camera);
    acc += dt; frames++;
    if (frames === 90) { const avg = acc / frames; if (avg > .026 && dpr > 1) { dpr = Math.max(1, dpr - .5); renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); } acc = 0; frames = 0; }
  }
  document.addEventListener('visibilitychange', () => { running = !document.hidden; });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); running = false; root.classList.remove('gl-ready'); root.classList.add('nogl'); });
  requestAnimationFrame(loop);

  /* ---------- Public API ---------- */
  window.__scene3d = {
    ready: true,
    hit,
    open(peakCb) {
      return new Promise(res => {
        if (openT >= 0 || mode !== 'intro') return res();
        onPeak = () => { peakCb && peakCb(); res(); };
        if (RM) { mode = 'backdrop'; gift.visible = false; setFlash(0); onPeak(); return; }
        openT = 0; setTimeout(launchPetals, 2600);
      });
    }
  };
  update(0); renderer.render(scene, camera);
  root.classList.remove('gl-pending'); root.classList.add('gl-ready');
}

if (root.classList.contains('nogl')) { // no WebGL: the CSS gift handles the opening
} else try { init(); } catch (err) { console.warn('3D scene unavailable, using CSS gift', err); root.classList.remove('gl-pending'); root.classList.add('nogl'); }
