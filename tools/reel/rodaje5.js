// Rodaje v5 (~47 s): versos de portada elegidos, aro discreto, Preventa de un compás por lámina, D más corto.
// Rodaje v4 (59 s): versos en la portada, logo y letras nítidos, lluvia de letras del flyer a compás,
// carrusel de videos sin salto de imán, I desde su capitular, J con el cierre del tráiler.
const { newPage, setTimeline, K } = require('./lib');
const { record, easeSine } = require('./lib2');
const fs = require('fs');
const path = require('path');
const DIR = __dirname + '/';
const OUT = DIR + 'clips7/';
const LOGO_HD = path.resolve(DIR, '../logo/logo_hd.png');
fs.mkdirSync(OUT, { recursive: true });
const ONLY = (process.env.ONLY || 'c1,c2,c3,c4,c5').split(',');
const log = {};
const BAR = 2088, B0 = 5256;
const bar = (n) => B0 + n * BAR;

const helpers = () => {
  // Flyer: en la grabación su reproducción la lleva el guion (la web lo pausa y reanuda según su IntersectionObserver).
  const IO = window.IntersectionObserver;
  window.IntersectionObserver = function (cb, opts) {
    if (opts && opts.threshold === 0.25) { const cb0 = cb; cb = (...a) => { if (!window.__flyerManual) cb0(...a); }; opts = Object.assign({}, opts, { threshold: 0.2 }); }
    return new IO(cb, opts);
  };
  window.IntersectionObserver.prototype = IO.prototype;
  // P en móvil: el flyer se montaba 8 px sobre «PREVENTA» (azul sobre azul, la etiqueta se veía cortada).
  document.addEventListener('DOMContentLoaded', () => {
    const s = document.createElement('style');
    s.textContent = '@media (max-width:760px){#seccion-p{justify-content:flex-start;padding-top:96px;padding-bottom:0}}';
    document.head.appendChild(s);
  });
  const mk = (x, y) => {
    const el = document.createElement('div'); el.setAttribute('popover', 'manual');
    Object.assign(el.style, { position: 'fixed', inset: 'auto', margin: '0', padding: '0', left: (x - 14) + 'px', top: (y - 14) + 'px',
      width: '28px', height: '28px', borderRadius: '50%', boxSizing: 'border-box', background: 'rgba(255,255,255,0.10)', border: '1.25px solid rgba(57,73,156,0.42)',
      overflow: 'visible', pointerEvents: 'none', boxShadow: '0 0 0 1px rgba(255,255,255,0.28)', opacity: '0.85' });
    document.body.appendChild(el); el.showPopover(); return el;
  };
  window.__ring = (x, y) => { const el = mk(x, y); el.animate([{ opacity: 0, transform: 'scale(0.72)' }, { opacity: 1, transform: 'scale(1)', offset: 0.22 }, { opacity: 1, transform: 'scale(1.04)', offset: 0.45 }, { opacity: 0, transform: 'scale(1.16)' }], { duration: 350, easing: 'ease-out', fill: 'forwards' }); setTimeout(() => el.remove(), 600); };
  let f = null;
  window.__fdown = (x, y) => { f = mk(x, y); f.animate([{ opacity: 0, transform: 'scale(0.72)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 90, fill: 'forwards' }); };
  window.__fmove = (x, y) => { if (f) { f.style.left = (x - 14) + 'px'; f.style.top = (y - 14) + 'px'; } };
  window.__fup = () => { if (!f) return; const el = f; f = null; el.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.16)' }], { duration: 260, easing: 'ease-out', fill: 'forwards' }); setTimeout(() => el.remove(), 500); };
  window.__asentar = () => document.querySelectorAll('.segment').forEach((s) => { s.style.transition = 'none'; s.classList.add('ghost-in'); });
  window.__libre = () => { const d = document.documentElement; d.style.scrollSnapType = 'none'; d.style.scrollBehavior = 'auto'; document.body.style.scrollSnapType = 'none'; };
};

const settle = (page) => page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].filter((i) => i.src && !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
});
async function tapAt(page, rec, t, x, y) {
  await rec.at(t - 200); await page.evaluate(([x, y]) => window.__ring(x, y), [x, y]);
  await rec.at(t); await page.touchscreen.tap(x, y); return rec.vt();
}
// Deslizar hasta una posición exacta del imán (así el imán no corrige al soltar).
const swipeDriver = (page, sel, toExpr, y, x0, x1) => {
  let from = null, to = null;
  return async (p) => {
    if (from === null) {
      [from, to] = await page.evaluate(([sel, toExpr]) => { const el = document.querySelector(sel); el.style.scrollSnapType = 'none'; el.style.scrollBehavior = 'auto'; return [el.scrollLeft, new Function('el', 'return ' + toExpr)(el)]; }, [sel, toExpr]);
      await page.evaluate(([x, y]) => window.__fdown(x, y), [x0, y]);
    }
    const e = easeSine(p), xf = x0 + (x1 - x0) * Math.min(1, easeSine(Math.min(1, p * 1.1)));
    await page.evaluate(([sel, v, xf, y, end]) => { const el = document.querySelector(sel); el.scrollLeft = v; window.__fmove(xf, y); if (end) window.__fup(); }, [sel, from + (to - from) * e, xf, y, p >= 1]);
  };
};
// Dedo que se arrastra sobre la portada (la web muestra un verso donde pasa el dedo).
async function fingerDrag(page, cdp, rec, t0, dur, a, b) {
  await rec.at(t0 - 1);
  await page.evaluate(([x, y]) => window.__fdown(x, y), a);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a[0], y: a[1] }] });
  await rec.drive(t0, dur, async (p) => {
    const e = easeSine(p), x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e + Math.sin(Math.PI * e) * 6;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
    await page.evaluate(([x, y]) => window.__fmove(x, y), [x, y]);
  });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.evaluate(() => window.__fup());
}

// Tiempo del video del flyer (s) según el tiempo del plano (ms): velocidad r(t) integrada.
function flyerPlan() {
  const T0 = 7600, RATE = 1.15;
  return { R: RATE, T0, vt: (t) => t < T0 ? 0 : (t - T0) / 1000 * RATE, rate: (t) => t < T0 ? 0 : RATE };
}

(async () => {
  const { browser, ctx, page } = await newPage();
  await page.addInitScript(helpers);
  // Portada nítida: lienzo de letras a la densidad real de la pantalla (la web lo limita a 2×) y logo redibujado.
  await page.route('https://www.cuadernoazul.com/', async (route) => {
    const r = await route.fetch(); let body = await r.text();
    body = body.replace('Math.min(window.devicePixelRatio || 1, 2)', 'Math.min(window.devicePixelRatio || 1, 3)');
    body = body.replace('function versoEntrada() {', 'function versoEntrada() { if (window.__versosCola && window.__versosCola.length) return window.__versosCola.shift();');
    await route.fulfill({ response: r, body });
  });
  await page.route('**/logo.png', (route) => route.fulfill({ path: LOGO_HD, contentType: 'image/png' }));
  await page.goto('https://www.cuadernoazul.com/', { waitUntil: 'networkidle' });
  await settle(page);
  await page.evaluate(async () => {
    await new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = 'img/ilu/' + directoryData['A'].file; });
    await fetch('trailer/cuaderno-azul-trailer.mp4').then((r) => r.arrayBuffer()).catch(() => {});
    window.__flyerManual = true; window.__rateLibre = true;
    const v = document.getElementById('flyer-video'); v.preload = 'auto'; v.load();
    await new Promise((r) => v.readyState >= 3 ? r() : v.addEventListener('canplaythrough', r, { once: true }));
    v.pause(); v.currentTime = 0; await new Promise((r) => v.addEventListener('seeked', r, { once: true }));
  });
  await page.waitForTimeout(2000);
  await setTimeline(page);
  const cdp = await ctx.newCDPSession(page);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  await page.evaluate(() => { const v = document.getElementById('verso-entrada'); v.classList.remove('visible'); v.style.transition = 'none'; void v.offsetWidth; v.style.transition = ''; });
  await page.waitForTimeout(600 * K);
  await page.evaluate(() => { window.__versosCola = ['Este libro te mira cuando dejas de leerlo', 'Soy una gota / y la muerte / es un océano / sé que me está esperando', 'La espera de tu voz lo resuelve todo', 'Al leer este verso, lo olvidarás todo', 'El tiempo es solo una duda']; });
  const plan = flyerPlan(); log.flyerR = plan.R;
  const flyerLog = [];

  // ---------- c1: portada con versos → clic en el último timbre → web → Preventa
  if (ONLY.includes('c1')) await record(page, OUT + 'c1.mkv', async (rec) => {
    // control del flyer en cada fotograma (velocidad + corrección de deriva)
    rec.drive(0, 24000, async (p, t) => {
      if (t < plan.T0 - 400) return;
      const r = await page.evaluate(([vt, rate, T0, t, K]) => {
        const v = document.getElementById('flyer-video');
        if (t < T0) { if (!v.paused) v.pause(); return [v.currentTime, 0]; }
        if (v.paused) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); }
        const err = vt - v.currentTime;
        const cmd = Math.max(0.25, Math.min(15.9, rate + 1.5 * err));
        v.playbackRate = cmd / K;
        return [v.currentTime, cmd];
      }, [plan.vt(t), plan.rate(t), plan.T0, t, K]);
      flyerLog.push([Math.round(t), +plan.vt(t).toFixed(3), +r[0].toFixed(3), +r[1].toFixed(2)]);
    });
    await fingerDrag(page, cdp, rec, 150, 900, [60, 104], [250, 118]);
    await fingerDrag(page, cdp, rec, 2000, 850, [292, 560], [118, 544]);
    await fingerDrag(page, cdp, rec, 3750, 800, [96, 50], [262, 62]);
    log.verses = await page.evaluate(() => document.getElementById('verso-entrada').textContent);
    log.tapLogo = await tapAt(page, rec, 5150, 180, 317);
    await rec.at(6500); await page.evaluate(() => { window.__libre(); window.__asentar(); });
    const y1 = await page.evaluate(() => document.getElementById('seccion-p').offsetTop);
    log.pTop = y1;
    await rec.drive(bar(1), BAR, async (p) => { await page.evaluate((y) => window.scrollTo(0, y), y1 * easeSine(p)); });
    log.pArrive = rec.vt();
    for (const [i, t] of [[1, bar(3)], [2, bar(4)], [3, bar(5)]]) {
      await rec.drive(t, 800, swipeDriver(page, '.flyer-pista', `el.clientWidth*${i}`, 300, 290, 80));
      log['swipe' + i] = t;
    }
    await rec.at(bar(7) + 700);
    log.c1End = rec.vt();
  });
  fs.writeFileSync(OUT + 'flyer.json', JSON.stringify(flyerLog));
  await page.evaluate(() => { const v = document.getElementById('flyer-video'); v.pause(); });

  // ---------- c2: D. Dispositivo — la llave (verso 44/100)
  await page.evaluate(() => { window.__asentar(); window.scrollTo(0, document.getElementById('seccion-b').offsetTop); });
  await page.waitForTimeout(800 * K); await settle(page);
  if (ONLY.includes('c2')) await record(page, OUT + 'c2.mkv', async (rec) => {
    const [k, c] = await page.evaluate(() => ['oracle-key', 'oracle-briefcase'].map((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }));
    await rec.at(600);
    await page.evaluate(([x, y]) => window.__fdown(x, y), k); await page.mouse.move(k[0], k[1]); await page.mouse.down();
    await rec.drive(750, 1200, async (p) => {
      const e = easeSine(p), x = k[0] + (c[0] - k[0]) * e, y = k[1] + (c[1] - k[1]) * e - Math.sin(Math.PI * e) * 28;
      await page.mouse.move(x, y); await page.evaluate(([x, y]) => window.__fmove(x, y), [x, y]);
    });
    await rec.at(2100);
    await page.evaluate(() => { const i = (window.VERSOS_100 || []).findIndex((v) => /44\/100/.test(v.bloque)); const n = window.VERSOS_100.length; const R = Math.random; Math.random = () => { Math.random = R; return (i + 0.5) / n; }; });
    await page.mouse.up(); await page.evaluate(() => window.__fup()); await page.mouse.move(1, 1);
    log.keyDrop = rec.vt();
    for (let t = 2200; t < 30000; t += 100) { await rec.at(t); if (await page.evaluate(() => document.getElementById('oracle-line-2').style.opacity === '1')) break; }
    log.versoDone = rec.vt(); log.versoTxt = await page.evaluate(() => document.getElementById('oracle-line-1').textContent);
    await rec.at(log.versoDone + 2600);
  });

  // ---------- c3: E. Escena — la fila de videos (dos pasos, cada uno termina en su posición de imán)
  const eTop = await page.evaluate(() => { window.__asentar(); const s = document.getElementById('section-apendice'); window.scrollTo(0, s.offsetTop); return s.offsetTop; });
  log.eTop = eTop;
  await page.waitForTimeout(800 * K); await settle(page);
  const yl = await page.evaluate(() => { const r = document.getElementById('videoteca-lista').getBoundingClientRect(); return Math.round(r.top + 60); });
  if (ONLY.includes('c3')) await record(page, OUT + 'c3.mkv', async (rec) => {
    const snap = (n) => `(el.children[${n}].offsetLeft - el.children[0].offsetLeft)`;
    await rec.drive(1500, 1100, swipeDriver(page, '#videoteca-lista', snap(1), yl, 280, 90));
    await rec.drive(3700, 1100, swipeDriver(page, '#videoteca-lista', snap(2), yl, 280, 90));
    log.listaFin = await page.evaluate(() => document.getElementById('videoteca-lista').scrollLeft);
    await rec.at(7000);
  });

  // ---------- c4: I. Ilustración — desde su capitular, baja a las pestañas y toca la A
  const iTop = await page.evaluate(() => { const s = document.getElementById('seccion-i'); window.scrollTo(0, s.offsetTop); return s.offsetTop; });
  log.iTop = iTop;
  await page.waitForTimeout(800 * K); await settle(page);
  if (ONLY.includes('c4')) await record(page, OUT + 'c4.mkv', async (rec) => {
    const yT = await page.evaluate(() => { const r = document.getElementById('tab-1').getBoundingClientRect(); return Math.round(r.top + scrollY - 70); });
    log.iScroll = yT;
    await rec.drive(500, 1400, async (p) => { await page.evaluate((y) => window.scrollTo(0, y), iTop + (yT - iTop) * easeSine(p)); });
    const t = await page.evaluate(() => { const r = document.getElementById('tab-1').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    log.tapA = await tapAt(page, rec, 2350, t[0], t[1]);
    await rec.at(5000);
  });

  // ---------- c5: J. Juego — el tráiler, en su cierre («¿Serás tú?» y la dirección del juego)
  const jTop = await page.evaluate(() => { const s = document.getElementById('seccion-j'); window.scrollTo(0, s.offsetTop); return s.offsetTop; });
  log.jTop = jTop;
  await page.evaluate(() => {
    const pant = document.getElementById('trailer-pantalla');
    new MutationObserver(() => { const v = pant.querySelector('video'); if (v && !v.__s) { v.__s = 1; const go = () => { v.currentTime = 52.3; }; if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true }); } }).observe(pant, { childList: true });
  });
  await page.waitForTimeout(1200 * K); await settle(page);
  if (ONLY.includes('c5')) await record(page, OUT + 'c5.mkv', async (rec) => {
    const b = await page.evaluate(() => { const r = document.getElementById('trailer-portada').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    log.tapPlay = await tapAt(page, rec, 700, b[0], b[1]);
    await rec.at(6400);
    log.trailerT = await page.evaluate(() => document.querySelector('#trailer-pantalla video').currentTime);
  });

  fs.writeFileSync(OUT + 'log_' + ONLY.join('_') + '.json', JSON.stringify(log, null, 1));
  console.log(JSON.stringify(log, null, 1));
  await browser.close();
})();
