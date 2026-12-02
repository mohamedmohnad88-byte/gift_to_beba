'use strict';

/* ==========================================================
   EDIT ME — music settings
   START_TIME_SECONDS : where the song begins (the file you supplied is
                        already the recognisable section, so 0 starts it
                        from the top of that clip). Try 12, 25.5, etc.
   Text lives in index.html (title, letter lines, signature).
   ========================================================== */
const CONFIG = {
  START_TIME_SECONDS: 0,
  AUDIO_SRC: 'assets/However far away.m4a',
  VOLUME: 0.7,
  FADE_IN_MS: 2200,
  TRACK_TITLE: 'However Far Away'
};

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[(Math.random() * a.length) | 0];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const anim = (el, kf, o = {}) => el.animate(kf, { fill: 'forwards', ...o }).finished;

/* ---------- Illustrations (original SVG) ---------- */
const rabbitSVG = (bow) => `<svg viewBox="0 0 100 112" aria-hidden="true">
<ellipse cx="50" cy="108" rx="30" ry="4" fill="rgba(120,60,90,.2)"/>
<g class="hop"><circle cx="21" cy="93" r="9" fill="#fff"/>
<ellipse cx="50" cy="86" rx="28" ry="22" fill="url(#g-fur)"/>
<g transform="rotate(-10 40 40)"><ellipse cx="39" cy="22" rx="8.5" ry="21" fill="url(#g-fur)"/><ellipse cx="39" cy="24" rx="4.2" ry="15" fill="#ffc9d8"/></g>
<g class="ear2" transform="rotate(12 60 40)"><ellipse cx="61" cy="22" rx="8.5" ry="21" fill="url(#g-fur)"/><ellipse cx="61" cy="24" rx="4.2" ry="15" fill="#ffc9d8"/></g>
<ellipse cx="50" cy="58" rx="25" ry="21" fill="url(#g-fur)"/>
<ellipse cx="33" cy="64" rx="5" ry="3.2" fill="#ffb7cb" opacity=".75"/><ellipse cx="67" cy="64" rx="5" ry="3.2" fill="#ffb7cb" opacity=".75"/>
<g class="eyes"><ellipse cx="40" cy="56" rx="2.7" ry="3.5" fill="#3b2740"/><ellipse cx="60" cy="56" rx="2.7" ry="3.5" fill="#3b2740"/><circle cx="41" cy="54.6" r=".95" fill="#fff"/><circle cx="61" cy="54.6" r=".95" fill="#fff"/></g>
<path d="M47 62 L53 62 L50 65.5Z" fill="#f48fb1"/>
<path d="M50 65.5 Q50 69 46 69 M50 65.5 Q50 69 54 69" stroke="#c9758f" stroke-width="1.1" fill="none" stroke-linecap="round"/>
<ellipse cx="40" cy="102" rx="8" ry="5" fill="#fff"/><ellipse cx="60" cy="102" rx="8" ry="5" fill="#fff"/>
${bow ? '<path d="M50 77 l-10 -7 v14z M50 77 l10 -7 v14z" fill="#ff7fa3"/><circle cx="50" cy="77" r="3.2" fill="#e0527c"/>' : ''}
</g></svg>`;

const catSVG = (f, f2, st) => `<svg viewBox="0 0 100 112" aria-hidden="true">
<ellipse cx="50" cy="108" rx="30" ry="4" fill="rgba(120,60,90,.2)"/>
<g class="hop"><path class="tailw" d="M72 98 C98 98 100 72 88 62" stroke="${f}" stroke-width="9" stroke-linecap="round" fill="none"/>
<ellipse cx="50" cy="88" rx="25" ry="21" fill="${f}"/><ellipse cx="50" cy="95" rx="14" ry="12" fill="${f2}"/>
<path d="M26 52 L29 23 L47 38Z" fill="${f}"/><path d="M74 52 L71 23 L53 38Z" fill="${f}"/>
<path d="M31 45 L32 31 L42 39Z" fill="#ffc9d8"/><path d="M69 45 L68 31 L58 39Z" fill="#ffc9d8"/>
<ellipse cx="50" cy="57" rx="25" ry="21" fill="${f}"/>
<path d="M50 37 v7 M43 38.5 l1 6 M57 38.5 l-1 6" stroke="${st}" stroke-width="2" stroke-linecap="round" fill="none"/>
<ellipse cx="33" cy="63" rx="5" ry="3.2" fill="#ffb7cb" opacity=".75"/><ellipse cx="67" cy="63" rx="5" ry="3.2" fill="#ffb7cb" opacity=".75"/>
<g class="eyes"><ellipse cx="40" cy="55" rx="3" ry="4" fill="#2f2236"/><ellipse cx="60" cy="55" rx="3" ry="4" fill="#2f2236"/><circle cx="41.2" cy="53.4" r="1.1" fill="#fff"/><circle cx="61.2" cy="53.4" r="1.1" fill="#fff"/></g>
<path d="M47.5 61 h5 l-2.5 3z" fill="#f48fb1"/>
<path d="M50 64 Q50 68 46.5 68 M50 64 Q50 68 53.5 68" stroke="#b9758f" stroke-width="1" fill="none" stroke-linecap="round"/>
<path d="M30 63 L15 60 M30 66 L16 69 M70 63 L85 60 M70 66 L84 69" stroke="#b88aa0" stroke-width=".9" stroke-linecap="round"/>
<ellipse cx="40" cy="103" rx="7.5" ry="4.6" fill="${f2}"/><ellipse cx="60" cy="103" rx="7.5" ry="4.6" fill="${f2}"/>
</g></svg>`;

const butterflySVG = (a, b) => `<svg viewBox="0 0 44 34"><g class="wl"><path d="M22 17 C12 2 2 4 4 14 C5 22 14 22 22 17Z" fill="${a}"/><path d="M22 17 C13 28 6 30 8 22 C9 19 16 18 22 17Z" fill="${b}"/></g><g class="wr"><path d="M22 17 C32 2 42 4 40 14 C39 22 30 22 22 17Z" fill="${a}"/><path d="M22 17 C31 28 38 30 36 22 C35 19 28 18 22 17Z" fill="${b}"/></g><rect x="21" y="9" width="2" height="16" rx="1" fill="#6b4a63"/></svg>`;

const ART = {
  rabbit: () => rabbitSVG(false),
  rabbit2: () => rabbitSVG(false),
  helper: () => rabbitSVG(true),
  cat1: () => catSVG('#f3c9a6', '#fff2e4', '#d99a6c'),
  cat2: () => catSVG('#d6cfe4', '#f6f2fb', '#a99bc0')
};
$$('[data-art]').forEach(el => { el.innerHTML = ART[el.dataset.art](); });

/* ---------- Gift (real CSS 3D) ---------- */
const box = $('#box');
const sides = ['fr', 'rt', 'bk', 'lf'];
box.innerHTML =
  sides.map(s => `<i class="cf ${s}"></i>`).join('') +
  '<i class="floor"></i>' +
  sides.map(s => `<div class="face ${s}"><div class="panel"><i class="out"></i><i class="in"></i></div></div>`).join('') +
  `<div class="lid" id="lid">${sides.map(s => `<i class="ls ${s}"></i>`).join('')}<i class="lt"></i>
   <div class="bow" id="bow">${[0, 1, 2].map(() => '<div class="bp"><svg viewBox="0 0 120 80"><use href="#bow"/></svg></div>').join('')}</div></div>`;
const lid = $('#lid'), bow = $('#bow'), tail = $('#tail'), beam = $('#beam');
const panels = $$('.panel', box);
const helper = $('#helper'), giftEl = $('#gift'), intro = $('#intro'), scene = $('#scene');

/* ---------- Garden (generated once) ---------- */
(function garden() {
  let seed = 7; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  let h = '';
  for (let i = 0; i < 90; i++) {
    const x = 20 + r() * 360, hh = 8 + r() * 16, dx = (r() - .5) * 8;
    h += `<path d="M${x} 201 Q${x + dx / 2} ${201 - hh * .6} ${x + dx} ${201 - hh}" stroke="${pick(['#8fc486', '#a7d49a', '#79b07a'])}" stroke-width="1.5" stroke-linecap="round" fill="none"/>`;
  }
  for (let i = 0; i < 26; i++) {
    const x = 18 + r() * 364, y = 150 + r() * 36, sz = 11 + r() * 9;
    h += `<g class="sw" style="transform-origin:${x}px 200px;animation-delay:${(-r() * 5).toFixed(2)}s"><path d="M${x} 201 Q${x + 3} ${(200 + y) / 2} ${x} ${y}" stroke="#7fb67c" stroke-width="1.2" fill="none"/><use href="#${r() > .35 ? 'fl' : 'fl2'}" x="${x - sz / 2}" y="${y - sz / 2}" width="${sz}" height="${sz}"/></g>`;
  }
  $('#fg').innerHTML = h;

  $('#floaters').innerHTML = Array.from({ length: 9 }, (_, i) =>
    `<div class="ff" style="--x:${(4 + i * 11 + rnd(-3, 3)).toFixed(1)}%;--sz:${(18 + rnd(0, 16)).toFixed(0)}px;--d:${(17 + rnd(0, 12)).toFixed(1)}s;--dl:${(-rnd(0, 26)).toFixed(1)}s"><svg viewBox="-20 -20 40 40"><use href="#${i % 3 ? 'fl' : 'fl2'}"/></svg></div>`).join('');

  $('#flutter').innerHTML = [['#f7a8c8', '#d9b8f5', 26, 0], ['#ffd58a', '#f9a9c1', 34, -9], ['#c9b4f2', '#ffc7da', 30, -17]].map(([a, b, d, dl]) =>
    `<div class="bf" style="--d:${d}s;--dl:${dl}s">${butterflySVG(a, b)}</div>`).join('');
})();

/* ---------- Particles (petals + sparkles) ---------- */
const fx = (() => {
  const c = $('#fx'), ctx = c.getContext('2d');
  let W = 0, H = 0, dpr = 1, P = [], last = 0, shower = 0, drizzle = false, center = { x: 0, y: 0, rx: 130, ry: 120 };
  const stars = Array.from({ length: 22 }, () => ({ a: rnd(0, 6.28), k: rnd(.6, 1.3), ph: rnd(0, 6.28), sp: rnd(1.2, 3), s: rnd(3, 7) }));
  const cols = ['#ffb7cb', '#ff9db9', '#ffd3df', '#f7c6ea', '#fff0f3', '#ee86a8'];
  function resize() { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function petal(x, y, vx, vy, o = {}) { P.push({ k: 'p', x, y, vx, vy, r: rnd(5, 11), rot: rnd(0, 6.3), vr: rnd(-3, 3), sw: rnd(0, 6.3), swa: rnd(12, 38), c: pick(cols), t: 0, g: o.g || 0, life: o.life || 0 }); }
  function star(x, y, vx, vy, o = {}) { P.push({ k: 's', x, y, vx, vy, r: rnd(3, 8), ph: rnd(0, 6.3), c: Math.random() > .4 ? '#ffd978' : '#ffffff', t: 0, g: o.g || 0, life: o.life || 0 }); }
  function spark(x, y, r, a, col) {
    ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill();
    ctx.globalAlpha = a * .22; ctx.beginPath(); ctx.arc(x, y, r * .75, 0, 6.283); ctx.fill();
  }
  function frame(now) {
    const dt = Math.min((now - last) / 1000 || 0, .05); last = now;
    ctx.clearRect(0, 0, W, H);
    
    // Audio Visualizer wave
    if (typeof analyser !== 'undefined' && analyser && !audio.paused) {
      analyser.getByteFrequencyData(dataArray);
      ctx.save();
      ctx.strokeStyle = 'rgba(234, 127, 160, 0.45)';
      ctx.lineWidth = 3;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      const sliceWidth = W / dataArray.length;
      let x = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const v = dataArray[i] / 255.0;
        const y = H - (v * 100) - 20; // Slightly higher
        if (i === 0) ctx.moveTo(x, y);
        else {
           const prevY = H - ((dataArray[i-1]/255.0) * 100) - 20;
           ctx.quadraticCurveTo(x - sliceWidth/2, prevY, x, y);
        }
        x += sliceWidth;
      }
      ctx.stroke();
      ctx.restore();
    }

    // ambient twinkles
    const T = now / 1000;
    for (const s of stars) {
      const a = (Math.sin(T * s.sp + s.ph) + 1) / 2, ang = s.a + T * .05;
      spark(center.x + Math.cos(ang) * center.rx * s.k, center.y + Math.sin(ang) * center.ry * s.k, s.s * (.5 + a * .7), .25 + a * .75, '#fff4c8');
    }
    // spawn
    if (shower > 0) { const n = Math.min(shower, dt * (RM ? 40 : 130)); const whole = Math.floor(n + Math.random()); shower -= n; for (let i = 0; i < whole; i++) { (Math.random() < .72 ? petal : star)(rnd(-20, W + 20), rnd(-40, -8), rnd(-20, 20), rnd(70, 190)); } }
    else if (drizzle && P.length < 40 && Math.random() < dt * 4) petal(rnd(0, W), -14, rnd(-10, 10), rnd(40, 90));
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.t += dt; p.vy += p.g * dt;
      p.x += (p.vx + (p.k === 'p' && !p.g ? Math.sin(p.t * 2 + p.sw) * p.swa : 0)) * dt; p.y += p.vy * dt;
      let a = 1;
      if (p.life) { a = Math.max(0, 1 - p.t / p.life); if (a <= 0) { P.splice(i, 1); continue; } }
      else if (p.y > H + 30) { P.splice(i, 1); continue; }
      if (p.k === 'p') {
        p.rot += p.vr * dt; ctx.save(); ctx.globalAlpha = a * .95; ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, .55 + .45 * Math.sin(p.t * 3 + p.sw)); ctx.fillStyle = p.c; ctx.beginPath();
        ctx.moveTo(0, -p.r); ctx.bezierCurveTo(p.r * .95, -p.r * .55, p.r * .8, p.r * .75, 0, p.r); ctx.bezierCurveTo(-p.r * .8, p.r * .75, -p.r * .95, -p.r * .55, 0, -p.r); ctx.fill(); ctx.restore();
      } else spark(p.x, p.y, p.r * (.6 + .4 * Math.sin(p.t * 6 + p.ph)), a, p.c);
    }
    ctx.globalAlpha = 1; requestAnimationFrame(frame);
  }
  addEventListener('resize', resize); resize(); requestAnimationFrame(frame);
  return {
    focus(rect, wide) { center = wide ? { x: W / 2, y: H * .45, rx: W * .46, ry: H * .38 } : { x: rect.left + rect.width / 2, y: rect.top + rect.height * .3, rx: rect.width * .95, ry: rect.height * .85 }; },
    burst(rect) {
      const x = rect.left + rect.width / 2, y = rect.top + rect.height * .1, n = RM ? 14 : 56;
      for (let i = 0; i < n; i++) { const a = rnd(-2.6, -.54), v = rnd(180, 520); (i % 3 ? petal : star)(x, y, Math.cos(a) * v, Math.sin(a) * v, { g: 520, life: rnd(1.5, 2.6) }); }
      shower = RM ? 30 : 300;
    },
    drizzle(on) { drizzle = on && !RM; }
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
  const step = n => { const k = Math.min((n - t0) / CONFIG.FADE_IN_MS, 1); audio.volume = goal * k; if (k < 1 && goal === target) fadeId = requestAnimationFrame(step); };
  fadeId = requestAnimationFrame(step);
}
function playError(e) {
  setPlaying(false);
  if (e && e.name === 'NotAllowedError') note('Tap play to start the music ♡');
  else note('Music file not found. Add ' + CONFIG.AUDIO_SRC + ' to play the song.');
}
audio.addEventListener('error', () => playError({ name: 'NotSupportedError' }));
audio.addEventListener('play', () => setPlaying(true));
audio.addEventListener('pause', () => setPlaying(false));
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
const hopKF = (n, h) => { const k = [{ transform: 'translateY(0)', offset: 0 }]; for (let i = 0; i < n; i++) { k.push({ transform: `translateY(${-h}px)`, offset: (i + .5) / n }, { transform: 'translateY(0)', offset: (i + 1) / n }); } return k; };

async function openGift() {
  if (opened) return; opened = true;
  $('#hint').style.opacity = 0; giftEl.style.cursor = 'default'; giftEl.removeAttribute('tabindex'); giftEl.removeAttribute('role');
  startMusic();
  if (RM) { lid.style.display = 'none'; box.classList.add('untied'); tail.style.display = 'none'; panels.forEach(p => { p.style.transform = 'rotateX(-98deg)'; }); beam.style.opacity = 1; fx.burst(giftEl.getBoundingClientRect()); await sleep(600); return reveal(); }

  const s = giftEl.offsetWidth, hx = -s * .36, svg = helper.firstElementChild;
  svg.style.transformOrigin = '50% 100%';
  // 1 · a bunny hops over
  anim(helper, [{ transform: `translateX(${-innerWidth * .75}px)` }, { transform: `translateX(${hx}px)` }], { duration: 1600, easing: 'cubic-bezier(.3,.5,.4,1)' });
  await anim(svg, hopKF(4, 16), { duration: 1600 });
  await anim(svg, [{ transform: 'scale(1,1)' }, { transform: 'scale(.95,1.1)' }], { duration: 320, easing: 'ease-out' });
  // 2 · it tugs the ribbon undone
  anim(helper, [{ transform: `translateX(${hx}px)` }, { transform: `translateX(${hx - s * .5}px)` }], { duration: 950, easing: 'ease-in-out' });
  anim(svg, [{ transform: 'scale(.95,1.1) rotate(0)' }, { transform: 'scale(.95,1.1) rotate(-9deg)' }], { duration: 950 });
  anim(tail, [{ transform: 'rotate(3deg)', opacity: 1 }, { transform: `translate(${-s * .45}px,${s * .06}px) rotate(-72deg)`, opacity: 0 }], { duration: 950, easing: 'ease-in' });
  bow.style.transformOrigin = '50% 90%';
  await sleep(250);
  anim(bow, [{ transform: 'translateY(-90%) scale(1) rotate(0)', opacity: 1 }, { transform: 'translateY(-60%) scale(.9,.7) rotate(-6deg)', opacity: 1, offset: .35 }, { transform: 'translateY(-10%) scale(.2,.05) rotate(-24deg)', opacity: 0 }], { duration: 750, easing: 'ease-in' });
  box.classList.add('untied');
  await sleep(750);
  anim(helper, [{ transform: `translateX(${hx - s * .5}px)` }, { transform: `translateX(${-innerWidth * .8}px)` }], { duration: 1100, easing: 'ease-in' });
  anim(svg, hopKF(3, 12), { duration: 1100 });
  // 3 · the wrapping paper unfolds
  await Promise.all(panels.map((p, i) => anim(p, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(6deg)', offset: .14 }, { transform: 'rotateX(-100deg)' }], { duration: 1200, delay: i * 170, easing: 'cubic-bezier(.35,.7,.25,1)' })));
  // 4 · the lid lifts with a glow
  const rect = giftEl.getBoundingClientRect();
  anim(beam, [{ opacity: 0, transform: 'scaleY(.3)' }, { opacity: 1, transform: 'scaleY(1)' }], { duration: 1000, easing: 'cubic-bezier(.2,.8,.2,1)' });
  anim(lid, [{ transform: 'translate3d(0,0,0)', opacity: 1 }, { transform: 'translate3d(0,-26%,0) rotateZ(-2deg)', offset: .3 }, { transform: `translate3d(${s * .35}px,${-s * 1.2}px,0) rotateZ(24deg) rotateX(-28deg)`, opacity: 0 }], { duration: 1300, easing: 'cubic-bezier(.4,0,.3,1)' });
  await sleep(380);
  fx.burst(rect); 
  // Extra magical burst
  for (let i = 0; i < 3; i++) {
    setTimeout(() => fx.burst({ left: rect.left + rect.width * Math.random(), top: rect.top + rect.height * 0.3, width: 2, height: 2 }), i * 200);
  }
  scene.classList.add('cheer');
  await sleep(1700);
  reveal();
}

async function reveal() {
  const reveal = $('#reveal'), portrait = $('#portrait'), letter = $('#letter');
  reveal.hidden = false; document.body.classList.remove('is-closed'); scrollTo(0, 0);
  const g = giftEl.getBoundingClientRect(), pr = portrait.getBoundingClientRect();
  const dx = g.left + g.width / 2 - (pr.left + pr.width / 2), dy = g.top - (pr.top + pr.height / 2);
  portrait.style.animation = 'none';
  const done = RM ? Promise.resolve() : anim(portrait, [
    { transform: `translate(${dx}px,${dy}px) scale(.12)`, opacity: 0 },
    { transform: `translate(${dx * .15}px,${dy * .1 - 30}px) scale(1.05)`, opacity: 1, offset: .72 },
    { transform: 'translate(0,0) scale(1)', opacity: 1 }], { duration: 1900, easing: 'cubic-bezier(.22,.8,.25,1)' });
  intro.animate([{ opacity: 1 }, { opacity: 0 }], { duration: RM ? 1 : 1300, delay: RM ? 0 : 700, fill: 'forwards' }).finished.then(() => {
    intro.hidden = true; $('#meadow').append(...$$('.critter', scene)); $('#meadow').append($('.r2')); scene.remove();
    $$('.meadow .critter').forEach(c => { c.style.animation = 'none'; });
  });
  fx.focus(null, true); fx.drizzle(true);
  await done; portrait.style.animation = ''; portrait.style.opacity = 1;
  await sleep(RM ? 0 : 500);
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { letter.classList.add('show'); io.disconnect(); } }, { threshold: .3 });
  io.observe(letter);
}

giftEl.addEventListener('click', openGift);
giftEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGift(); } });
fx.focus(giftEl.getBoundingClientRect());
addEventListener('resize', () => { if (!opened) fx.focus(giftEl.getBoundingClientRect()); });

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
