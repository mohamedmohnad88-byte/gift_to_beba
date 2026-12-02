'use strict';

/* ==========================================================
   EDIT ME. Music settings.
   START_TIME_SECONDS : where the song begins (0 = from the top).
   Text lives in index.html (title, letter lines, signature).
   ========================================================== */
const CONFIG = {
  START_TIME_SECONDS: 0,
  AUDIO_SRC: '../assets/However%20far%20away.m4a',
  VOLUME: 0.7,
  FADE_IN_MS: 2600,
  TRACK_TITLE: 'However Far Away'
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const anim = (el, kf, o = {}) => el.animate(kf, { fill: 'forwards', ...o }).finished;

/* ---------- Gift (real CSS 3D) ---------- */
const box = $('#box');
const sides = ['fr', 'rt', 'bk', 'lf'];
box.innerHTML =
  '<i class="floor"></i>' +
  sides.map(s => `<div class="face ${s}"><div class="panel"><i class="out"></i><i class="in"></i></div></div>`).join('') +
  `<div class="lid" id="lid">${sides.map(s => `<i class="ls ${s}"></i>`).join('')}<i class="lt"></i>
   <div class="bow" id="bow">${[0, 1, 2].map(() => '<div class="bp"><svg viewBox="0 0 120 80"><use href="#bow"/></svg></div>').join('')}</div></div>`;
const lid = $('#lid'), bow = $('#bow'), tail = $('#tail'), beam = $('#beam');
const panels = $$('.panel', box);
const giftEl = $('#gift'), intro = $('#intro'), scene = $('#scene'), openBtn = $('#openbtn');

/* ---------- Atmosphere: slow petals + faint sparks (canvas) ---------- */
const analyserRef = { a: null, d: null };
const GL = () => document.documentElement.classList.contains('gl-ready');
const fx = (() => {
  const c = $('#fx'), ctx = c.getContext('2d');
  let W = 0, H = 0, P = [], last = 0, drizzle = true, glow = 0;
  const cols = ['#f2b3c8', '#e79ab8', '#f7d3de', '#cdb8f0', '#fff0ea'];
  function resize() { const dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function petal(x, y, vx, vy, life) { P.push({ x, y, vx, vy, r: rnd(4, 8), rot: rnd(0, 6.3), vr: rnd(-.8, .8), sw: rnd(0, 6.3), swa: rnd(8, 22), c: pick(cols), t: 0, a: rnd(.22, .5), life }); }
  function mote(x, y) { P.push({ k: 'm', x, y, vx: rnd(-6, 6), vy: rnd(-26, -8), r: rnd(1, 2.4), t: 0, a: rnd(.3, .7), life: rnd(3, 6) }); }
  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0, .05); last = now;
    ctx.clearRect(0, 0, W, H);
    if (!RM && analyserRef.a && !audio.paused) {
      const d = analyserRef.d; analyserRef.a.getByteFrequencyData(d);
      ctx.save(); ctx.strokeStyle = 'rgba(242,179,200,.16)'; ctx.lineWidth = 1.5; ctx.beginPath();
      const sw = W / d.length; for (let i = 0; i < d.length; i++) { const y = H - (d[i] / 255) * 70 - 4; i ? ctx.lineTo(i * sw, y) : ctx.moveTo(0, y); }
      ctx.stroke(); ctx.restore();
    }
    if (drizzle && !RM && !GL() && P.length < 16 && Math.random() < dt * 1.2) petal(rnd(0, W), -14, rnd(-6, 6), rnd(22, 46), 0);
    if (glow > 0) { glow -= dt; if (Math.random() < dt * 14) mote(W / 2 + rnd(-90, 90), H * .5 + rnd(-30, 60)); }
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.t += dt;
      let a = p.a;
      if (p.life) { const k = p.t / p.life; if (k >= 1) { P.splice(i, 1); continue; } a *= Math.sin(Math.PI * k); }
      else if (p.y > H + 20) { P.splice(i, 1); continue; }
      p.y += p.vy * dt;
      if (p.k === 'm') { p.x += p.vx * dt; ctx.globalAlpha = a; ctx.fillStyle = '#ffe9dc'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); continue; }
      p.x += (p.vx + Math.sin(p.t * .8 + p.sw) * p.swa) * dt; p.rot += p.vr * dt;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, .5 + .5 * Math.sin(p.t * 1.4 + p.sw)); ctx.fillStyle = p.c; ctx.beginPath();
      ctx.moveTo(0, -p.r); ctx.bezierCurveTo(p.r * .95, -p.r * .5, p.r * .8, p.r * .75, 0, p.r); ctx.bezierCurveTo(-p.r * .8, p.r * .75, -p.r * .95, -p.r * .5, 0, -p.r); ctx.fill(); ctx.restore();
    }
    ctx.globalAlpha = 1; requestAnimationFrame(frame);
  }
  addEventListener('resize', resize); resize(); requestAnimationFrame(frame);
  return {
    release() { if (RM || GL()) return; for (let i = 0; i < 18; i++) petal(W / 2 + rnd(-120, 120), H * .46, rnd(-30, 30), rnd(-60, -20), rnd(5, 8)); glow = 3.5; },
    burst(p) { if (RM || GL()) return; const x = (p && p.left) || W / 2, y = (p && p.top) || H / 2; for (let i = 0; i < 9; i++) petal(x + rnd(-16, 16), y + rnd(-12, 12), rnd(-70, 70), rnd(-100, -20), rnd(2.2, 4.2)); }
  };
})();

/* ---------- Music ---------- */
const audio = $('#music'), player = $('#player'), pbtn = $('#pbtn'), picon = $('#picon'), pnote = $('#pnote'), pvol = $('#pvol');
let target = CONFIG.VOLUME, fadeId = 0, started = false;
let audioCtx, analyser, dataArray;
$('#ptitle').textContent = CONFIG.TRACK_TITLE; pvol.value = target; audio.src = CONFIG.AUDIO_SRC; audio.volume = target;

function setupAudio() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const source = audioCtx.createMediaElementSource(audio);
  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 256;
  source.connect(analyser);
  analyser.connect(audioCtx.destination);
  dataArray = new Uint8Array(analyser.frequencyBinCount);
  analyserRef.a = analyser; analyserRef.d = dataArray;
}

const note = t => { pnote.textContent = t || ''; };
const ICON_PLAY = 'M8 5v14l11-7z', ICON_PAUSE = 'M7 5h4v14H7zM13 5h4v14h-4z';
const setPlaying = p => { picon.setAttribute('d', p ? ICON_PAUSE : ICON_PLAY); pbtn.setAttribute('aria-label', p ? 'Pause music' : 'Play music'); };
function seekStart() {
  if (!CONFIG.START_TIME_SECONDS) return;
  const go = () => { try { audio.currentTime = CONFIG.START_TIME_SECONDS; } catch (e) { /* ignore */ } };
  audio.readyState >= 1 ? go() : audio.addEventListener('loadedmetadata', go, { once: true });
}
function fadeIn() {
  cancelAnimationFrame(fadeId); const t0 = performance.now(), goal = target; audio.volume = 0;
  const step = n => { const k = Math.max(0, Math.min((n - t0) / CONFIG.FADE_IN_MS, 1)); audio.volume = Math.max(0, Math.min(1, goal * k)); if (k < 1 && goal === target) fadeId = requestAnimationFrame(step); };
  fadeId = requestAnimationFrame(step);
}
function playError(e) {
  setPlaying(false);
  if (e && e.name === 'NotAllowedError') note('Tap play to start the music ♡');
  else note('Music could not load. Tap play to try again.');
}
audio.addEventListener('error', () => playError({ name: 'NotSupportedError' }));
audio.addEventListener('play', () => { setPlaying(true); player.classList.add('on'); });
audio.addEventListener('pause', () => { setPlaying(false); player.classList.remove('on'); });
audio.addEventListener('ended', () => { seekStart(); if (!CONFIG.START_TIME_SECONDS) audio.currentTime = 0; audio.play().catch(playError); });
function startMusic() {              // called straight from the tap, so mobile autoplay rules allow it
  setupAudio();
  if (audioCtx && audioCtx.state === 'suspended') { audioCtx.resume(); }
  player.hidden = false; started = true; seekStart();
  const p = audio.play();
  if (p) p.then(() => { note(''); fadeIn(); }).catch(playError);
}
pbtn.addEventListener('click', () => {
  if (!audio.paused) { audio.pause(); return; }
  if (!started) { startMusic(); return; }
  audio.volume = target; audio.play().then(() => note('')).catch(playError);
});
pvol.addEventListener('input', () => { target = +pvol.value; cancelAnimationFrame(fadeId); audio.volume = target; });

/* ---------- The opening sequence ---------- */
let opened = false;
function glSettled() {
  const r = document.documentElement.classList;
  if (!r.contains('gl-pending')) return Promise.resolve();
  return new Promise(res => { const t0 = performance.now(); (function w() { if (!r.contains('gl-pending') || performance.now() - t0 > 4000) { r.remove('gl-pending'); r.contains('gl-ready') || r.add('nogl'); res(); } else setTimeout(w, 60); })(); });
}
setTimeout(() => { const r = document.documentElement.classList; if (r.contains('gl-pending')) { r.remove('gl-pending'); r.add('nogl'); } }, 7000);

async function openGift() {
  if (opened) return; opened = true;
  openBtn.disabled = true;
  startMusic();
  await glSettled();
  if (GL() && window.__scene3d) {
    intro.classList.add('opening');
    await window.__scene3d.open();
    return reveal();
  }
  if (RM) { lid.style.display = 'none'; box.classList.add('untied'); tail.style.display = 'none'; panels.forEach(p => { p.style.transform = 'rotateX(-98deg)'; }); beam.style.opacity = 1; await sleep(500); return reveal(); }
  const s = giftEl.offsetWidth;
  // 1 · the ribbon lets go
  anim(tail, [{ transform: 'rotate(3deg)', opacity: 1 }, { transform: `translate(${-s * .35}px,${s * .1}px) rotate(-60deg)`, opacity: 0 }], { duration: 1500, easing: 'cubic-bezier(.4,0,.6,1)' });
  bow.style.transformOrigin = '50% 90%';
  anim(bow, [{ transform: 'translateY(-90%) scale(1)', opacity: 1 }, { transform: 'translateY(-110%) scale(.9,.8)', opacity: 1, offset: .35 }, { transform: 'translateY(-40%) scale(.2,.05)', opacity: 0 }], { duration: 1400, easing: 'ease-in-out' });
  box.classList.add('untied');
  await sleep(1300);
  // 2 · the paper unfolds, slowly
  await Promise.all(panels.map((p, i) => anim(p, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(5deg)', offset: .15 }, { transform: 'rotateX(-100deg)' }], { duration: 1800, delay: i * 220, easing: 'cubic-bezier(.35,.7,.25,1)' })));
  // 3 · the lid lifts into light
  anim(beam, [{ opacity: 0, transform: 'scaleY(.3)' }, { opacity: 1, transform: 'scaleY(1)' }], { duration: 1800, easing: 'cubic-bezier(.2,.8,.2,1)' });
  anim(lid, [{ transform: 'translate3d(0,0,0)', opacity: 1 }, { transform: 'translate3d(0,-22%,0) rotateZ(-2deg)', offset: .3 }, { transform: `translate3d(${s * .3}px,${-s * 1.1}px,0) rotateZ(20deg) rotateX(-24deg)`, opacity: 0 }], { duration: 1900, easing: 'cubic-bezier(.4,0,.3,1)' });
  await sleep(500);
  fx.release();
  await sleep(2100);
  reveal();
}

function observeLines() {
  const els = $$('.l');
  if (RM || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in-view')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } }), { threshold: .6, rootMargin: '0px 0px -8% 0px' });
  els.forEach((e, i) => { e.style.transitionDelay = '.1s'; io.observe(e); });
}

async function reveal() {
  const rv = $('#reveal');
  rv.hidden = false; document.body.classList.remove('is-closed'); scrollTo(0, 0);
  if (!RM) rv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 2400, easing: 'cubic-bezier(.2,.8,.2,1)' });
  intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: RM ? 1 : 1600, fill: 'forwards' }).finished.then(() => { intro.hidden = true; scene.remove(); });
  observeLines();
}

openBtn.addEventListener('click', openGift);
giftEl.addEventListener('click', openGift);
intro.addEventListener('click', e => { if (e.target.closest('button')) return; if (window.__scene3d && window.__scene3d.hit(e.clientX, e.clientY)) openGift(); });

/* ---------- Scroll parallax + cue ---------- */
addEventListener('scroll', () => {
  document.body.style.setProperty('--sy', scrollY);
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0).toFixed(4) + ')';
}, { passive: true });
$('#scue').addEventListener('click', () => $('#portrait').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }));

/* ---------- Portrait tilt (mouse + touch drag) & garden parallax ---------- */
(function tilt() {
  const frame = $('#frame'), portrait = $('#portrait'), shine = $('.shine');
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, active = false;
  const clamp = v => Math.max(-1, Math.min(1, v));
  const loop = () => {
    cx += (tx - cx) * .12; cy += (ty - cy) * .12;
    frame.style.setProperty('--ry', (cx * 13).toFixed(2) + 'deg'); frame.style.setProperty('--rx', (-cy * 11).toFixed(2) + 'deg');
    shine.style.setProperty('--mx', (50 + cx * 40) + '%'); shine.style.setProperty('--my', (35 + cy * 40) + '%');
    raf = (Math.abs(tx - cx) + Math.abs(ty - cy) > .002) ? requestAnimationFrame(loop) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
  addEventListener('pointermove', e => {
    document.body.style.setProperty('--px', ((e.clientX / innerWidth - .5) * 2).toFixed(3));
    if (RM || $('#reveal').hidden) return;
    if (e.pointerType === 'mouse') { tx = clamp((e.clientX / innerWidth - .5) * 2); ty = clamp((e.clientY / innerHeight - .5) * 2); kick(); }
    else if (active) { const r = portrait.getBoundingClientRect(); tx = clamp((e.clientX - r.left) / r.width * 2 - 1); ty = clamp((e.clientY - r.top) / r.height * 2 - 1); kick(); }
  }, { passive: true });
  portrait.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') active = true; });
  const end = () => { active = false; tx = ty = 0; kick(); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  document.addEventListener('pointerleave', () => { tx = ty = 0; kick(); });
})();

/* ---------- Small touches ---------- */
$('#letter').addEventListener('pointerdown', e => {
  if (RM) return;
  fx.burst({ left: e.clientX - 1, top: e.clientY, width: 2, height: 2 });
}, { passive: true });
$('#scue').addEventListener('click', () => $('#portrait').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }));
