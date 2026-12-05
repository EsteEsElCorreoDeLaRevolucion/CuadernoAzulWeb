// Rodaje v2: Preventa (carrusel + libro 3D) como plato principal; luego D, E, I, J breves. Sin textos añadidos.
const { newPage, setTimeline, record, K } = require('./lib');
const fs = require('fs');
const OUT = './rec/clips4/';
fs.mkdirSync(OUT, { recursive: true });
const log = {};

const helpers = () => {
  // En móvil el vídeo del flyer solo muestra 1 de sus 4 láminas (25 % exacto): con umbral 0,25 la web lo pausa.
  // Para grabarlo como está pensado (reproduciéndose al estar a la vista) se baja ese umbral a 0,2.
  const IO = window.IntersectionObserver;
  window.IntersectionObserver = function (cb, opts) {
    if (opts && opts.threshold === 0.25) opts = Object.assign({}, opts, { threshold: 0.2 });
    return new IO(cb, opts);
  };
  window.IntersectionObserver.prototype = IO.prototype;

  const mk = (x, y) => {
    const el = document.createElement('div');
    el.setAttribute('popover', 'manual');
    Object.assign(el.style, {
      position: 'fixed', inset: 'auto', margin: '0', padding: '0', left: (x - 19) + 'px', top: (y - 19) + 'px',
      width: '38px', height: '38px', borderRadius: '50%', boxSizing: 'border-box', background: 'transparent',
      border: '2px solid #ffffff', overflow: 'visible', pointerEvents: 'none',
      boxShadow: '0 0 0 1.5px rgba(22,28,78,0.9), inset 0 0 0 1.5px rgba(22,28,78,0.9)',
    });
    document.body.appendChild(el); el.showPopover();
    return el;
  };
  window.__ring = (x, y) => {
    const el = mk(x, y);
    el.animate([{ opacity: 0, transform: 'scale(0.72)' }, { opacity: 1, transform: 'scale(1)', offset: 0.22 },
      { opacity: 1, transform: 'scale(1.04)', offset: 0.45 }, { opacity: 0, transform: 'scale(1.16)' }],
      { duration: 350, easing: 'ease-out', fill: 'forwards' });
    setTimeout(() => el.remove(), 600);
  };
  // Dedo que se mantiene apoyado (deslizar / arrastrar).
  let f = null;
  window.__fdown = (x, y) => { f = mk(x, y); f.animate([{ opacity: 0, transform: 'scale(0.72)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 90, fill: 'forwards' }); };
  window.__fmove = (x, y) => { if (f) { f.style.left = (x - 19) + 'px'; f.style.top = (y - 19) + 'px'; } };
  window.__fup = () => { if (!f) return; const el = f; f = null; el.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.16)' }], { duration: 260, easing: 'ease-out', fill: 'forwards' }); setTimeout(() => el.remove(), 500); };
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  window.__anim = (ms, fn) => new Promise((res) => {
    const t0 = performance.now();
    const step = (now) => { const k = Math.min(1, (now - t0) / ms); fn(ease(k), k); if (k < 1) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  });
  window.__scroll = (to, ms) => { const from = scrollY; return window.__anim(ms, (e) => window.scrollTo(0, from + (to - from) * e)); };
  // Deslizar un carrusel horizontal: el dedo acompaña al contenido.
  window.__swipe = async (sel, toLeft, ms, y, x0, x1) => {
    const el = document.querySelector(sel); const snap = el.style.scrollSnapType; el.style.scrollSnapType = 'none'; el.style.scrollBehavior = 'auto';
    const from = el.scrollLeft;
    window.__fdown(x0, y);
    await new Promise((r) => setTimeout(r, 90));
    await window.__anim(ms, (e) => { el.scrollLeft = from + (toLeft - from) * e; window.__fmove(x0 + (x1 - x0) * Math.min(1, e * 1.15), y); });
    window.__fup();
    el.style.scrollSnapType = snap;
  };
};

async function tap(page, rec, x, y) {
  await page.evaluate(([x, y]) => window.__ring(x, y), [x, y]);
  await rec.wait(200);
  await page.touchscreen.tap(x, y);
  return rec.vt();
}
const settle = (page) => page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].filter((i) => i.src && !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
});
const vid = (page, fn) => page.evaluate(fn);

(async () => {
  const { browser, ctx, page } = await newPage();
  await page.addInitScript(helpers);
  await page.goto('https://www.cuadernoazul.com/', { waitUntil: 'networkidle' });
  await settle(page);
  await page.evaluate(async () => {
    await new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = 'img/ilu/' + directoryData['A'].file; });
    const v = document.getElementById('flyer-video'); v.preload = 'auto'; v.load();
    await new Promise((r) => v.readyState >= 3 ? r() : v.addEventListener('canplaythrough', r, { once: true }));
    v.currentTime = 3.0;
    await new Promise((r) => v.addEventListener('seeked', r, { once: true }));
  });
  await page.waitForTimeout(1500);
  const cdp = await setTimeline(page);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
  const W = await page.evaluate(() => document.querySelector('.flyer-pista').clientWidth);
  const FY = 190; // altura del dedo sobre el flyer

  // ---------- c1: intro → P. Preventa → láminas 1·2·3·4
  await record(page, cdp, OUT + 'c1.mkv', async (rec) => {
    await rec.wait(2400);
    log.tapLogo = await tap(page, rec, 180, 317);
    await rec.wait(2000);
    await page.evaluate(() => { document.documentElement.style.scrollSnapType = 'none'; document.documentElement.style.scrollBehavior = 'auto'; });
    await page.evaluate(() => window.__scroll(726, 1500));
    log.pArrive = rec.vt();
    await rec.wait(3200);
    for (let n = 1; n <= 3; n++) {
      log['swipe' + n] = rec.vt();
      await page.evaluate(([n, y]) => window.__swipe('.flyer-pista', n * document.querySelector('.flyer-pista').clientWidth, 900, y, 285, 85), [n, FY]);
      log['pistaLeft' + n] = await page.evaluate(() => document.querySelector('.flyer-pista').scrollLeft);
      await rec.wait(n === 3 ? 3800 : 3100);
    }
    log.c1End = rec.vt();
    log.vtC1 = await vid(page, () => document.getElementById('flyer-video').currentTime);
  });

  // ---------- c2: el libro 3D gira, se cierra y se abre; un toque lo detiene un instante y otro lo reanuda
  await page.evaluate(async () => {
    const v = document.getElementById('flyer-video'); const p = document.querySelector('.flyer-pista');
    p.style.scrollSnapType = 'none'; p.scrollLeft = 0; p.style.scrollSnapType = '';
    v.currentTime = 55.8; await new Promise((r) => v.addEventListener('seeked', r, { once: true }));
  });
  await page.waitForTimeout(300 * K);
  await record(page, cdp, OUT + 'c2.mkv', async (rec) => {
    await rec.wait(2350);   // ~58.2 s del flyer: el libro, a mitad del giro
    log.c2tap1 = await tap(page, rec, 180, 175);
    log.c2vt1 = await vid(page, () => document.getElementById('flyer-video').currentTime);
    await rec.wait(1200);
    log.c2tap2 = await tap(page, rec, 180, 175);
    await rec.wait(3900);
    log.c2vt2 = await vid(page, () => document.getElementById('flyer-video').currentTime);
  });

  // ---------- c3: D. Dispositivo — la llave al contenedor
  await page.evaluate(() => window.scrollTo(0, 4784));
  await page.waitForTimeout(900 * K);
  await settle(page);
  await record(page, cdp, OUT + 'c3.mkv', async (rec) => {
    await rec.wait(1300);
    const [k, c] = await page.evaluate(() => ['oracle-key', 'oracle-briefcase'].map((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }));
    await page.evaluate(([x, y]) => window.__fdown(x, y), k);
    await page.mouse.move(k[0], k[1]); await page.mouse.down();
    await rec.wait(150);
    const steps = 40, ms = 1300;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const x = k[0] + (c[0] - k[0]) * e, y = k[1] + (c[1] - k[1]) * e - Math.sin(Math.PI * e) * 28;
      await page.mouse.move(x, y);
      await page.evaluate(([x, y]) => window.__fmove(x, y), [x, y]);
      await rec.wait(ms / steps);
    }
    await rec.wait(250);
    await page.mouse.up(); await page.evaluate(() => window.__fup());
    await page.mouse.move(1, 1);   // que el puntero no quede «encima» de nada
    log.keyDrop = rec.vt();
    log.verso = await page.evaluate(() => (window.VERSOS_100 || []).length);
    // esperar a que el verso termine de escribirse
    for (let i = 0; i < 400; i++) { await rec.wait(100); if (await page.evaluate(() => document.getElementById('oracle-line-2').style.opacity === '1')) break; }
    log.versoDone = rec.vt();
    log.versoTxt = await page.evaluate(() => document.getElementById('oracle-line-1').textContent);
    await rec.wait(1600);
  });

  // ---------- c4: E. Escena — la fila de videos se desliza
  await page.evaluate(() => window.scrollTo(0, 2565));
  await page.waitForTimeout(900 * K);
  await settle(page);
  await record(page, cdp, OUT + 'c4.mkv', async (rec) => {
    await rec.wait(1100);
    await page.evaluate(() => { const l = document.getElementById('videoteca-lista'); return window.__swipe('#videoteca-lista', Math.min(l.scrollWidth - l.clientWidth, l.clientWidth * 0.95), 1000, 480, 290, 80); });
    await rec.wait(1700);
  });

  // ---------- c5: I. Ilustración — tocar una letra
  await page.evaluate(() => window.scrollTo(0, 3708));
  await page.waitForTimeout(900 * K);
  await settle(page);
  await record(page, cdp, OUT + 'c5.mkv', async (rec) => {
    await rec.wait(900);
    const t = await page.evaluate(() => { const r = document.getElementById('tab-1').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    log.tapA = await tap(page, rec, t[0], t[1]);
    await rec.wait(3200);
  });

  // ---------- c6: J. Juego — el tráiler, un instante
  await page.evaluate(() => { window.scrollTo(0, 1280); fetch('trailer/cuaderno-azul-trailer.mp4', { headers: { Range: 'bytes=0-6000000' } }).catch(() => {}); });
  await page.waitForTimeout(1200 * K);
  await settle(page);
  await record(page, cdp, OUT + 'c6.mkv', async (rec) => {
    await rec.wait(1100);
    const b = await page.evaluate(() => { const r = document.getElementById('trailer-portada').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    log.tapPlay = await tap(page, rec, b[0], b[1]);
    await rec.wait(3300);
    log.trailerT = await page.evaluate(() => { const v = document.querySelector('#trailer-pantalla video'); return v ? [v.currentTime, v.paused, v.readyState] : null; });
  });

  fs.writeFileSync(OUT + 'log.json', JSON.stringify(log, null, 1));
  console.log(JSON.stringify(log, null, 1));
  await browser.close();
})();
