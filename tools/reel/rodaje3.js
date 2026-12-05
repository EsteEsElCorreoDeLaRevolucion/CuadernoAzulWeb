// Rodaje v3: sincronizado con «Directorio KÑW» (pulso 0,522 s desde 5,256 s; compás 2,088 s).
const { newPage, setTimeline, K } = require('./lib');
const { record, easeSine } = require('./lib2');
const fs = require('fs');
const OUT = './rec/clips5/';
fs.mkdirSync(OUT, { recursive: true });
const log = {};
const BAR = 2088, B0 = 5256;
const bar = (n) => B0 + n * BAR;          // bar(0)=5256 (entra la melodía)

const helpers = () => {
  const IO = window.IntersectionObserver;   // umbral del flyer en móvil (ver README)
  window.IntersectionObserver = function (cb, opts) { if (opts && opts.threshold === 0.25) opts = Object.assign({}, opts, { threshold: 0.2 }); return new IO(cb, opts); };
  window.IntersectionObserver.prototype = IO.prototype;
  const mk = (x, y) => {
    const el = document.createElement('div'); el.setAttribute('popover', 'manual');
    Object.assign(el.style, { position: 'fixed', inset: 'auto', margin: '0', padding: '0', left: (x - 19) + 'px', top: (y - 19) + 'px',
      width: '38px', height: '38px', borderRadius: '50%', boxSizing: 'border-box', background: 'transparent', border: '2px solid #ffffff',
      overflow: 'visible', pointerEvents: 'none', boxShadow: '0 0 0 1.5px rgba(22,28,78,0.9), inset 0 0 0 1.5px rgba(22,28,78,0.9)' });
    document.body.appendChild(el); el.showPopover(); return el;
  };
  window.__ring = (x, y) => { const el = mk(x, y); el.animate([{ opacity: 0, transform: 'scale(0.72)' }, { opacity: 1, transform: 'scale(1)', offset: 0.22 }, { opacity: 1, transform: 'scale(1.04)', offset: 0.45 }, { opacity: 0, transform: 'scale(1.16)' }], { duration: 350, easing: 'ease-out', fill: 'forwards' }); setTimeout(() => el.remove(), 600); };
  let f = null;
  window.__fdown = (x, y) => { f = mk(x, y); f.animate([{ opacity: 0, transform: 'scale(0.72)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 90, fill: 'forwards' }); };
  window.__fmove = (x, y) => { if (f) { f.style.left = (x - 19) + 'px'; f.style.top = (y - 19) + 'px'; } };
  window.__fup = () => { if (!f) return; const el = f; f = null; el.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.16)' }], { duration: 260, easing: 'ease-out', fill: 'forwards' }); setTimeout(() => el.remove(), 500); };
  // Secciones ya «asentadas» (sin la subida de entrada que se cruzaba con el desplazamiento).
  window.__asentar = () => document.querySelectorAll('.segment').forEach((s) => { s.style.transition = 'none'; s.classList.add('ghost-in'); });
  window.__libre = () => { const d = document.documentElement; d.style.scrollSnapType = 'none'; d.style.scrollBehavior = 'auto'; document.body.style.scrollSnapType = 'none'; };
};

const settle = (page) => page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].filter((i) => i.src && !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
});
async function tapAt(page, rec, t, x, y) {          // el clic llega en t; el aro aparece 200 ms antes
  await rec.at(t - 200); await page.evaluate(([x, y]) => window.__ring(x, y), [x, y]);
  await rec.at(t); await page.touchscreen.tap(x, y); return rec.vt();
}
const swipeDriver = (page, sel, toExpr, y, x0, x1) => {
  let from = null, to = null;
  return async (p) => {
    if (from === null) {
      [from, to] = await page.evaluate(([sel, toExpr]) => { const el = document.querySelector(sel); el.style.scrollSnapType = 'none'; el.style.scrollBehavior = 'auto'; return [el.scrollLeft, new Function('el', 'return ' + toExpr)(el)]; }, [sel, toExpr]);
      await page.evaluate(([x, y]) => window.__fdown(x, y), [x0, y]);
    }
    const e = easeSine(p), xf = x0 + (x1 - x0) * Math.min(1, easeSine(Math.min(1, p * 1.1)));
    await page.evaluate(([sel, v, xf, y, end]) => { const el = document.querySelector(sel); el.scrollLeft = v; window.__fmove(xf, y); if (end) { window.__fup(); el.style.scrollSnapType = ''; } }, [sel, from + (to - from) * e, xf, y, p >= 1]);
  };
};

(async () => {
  const { browser, ctx, page } = await newPage();
  await page.addInitScript(helpers);
  await page.goto('https://www.cuadernoazul.com/', { waitUntil: 'networkidle' });
  await settle(page);
  await page.evaluate(async () => {
    await new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = 'img/ilu/' + directoryData['A'].file; });
    fetch('trailer/cuaderno-azul-trailer.mp4', { headers: { Range: 'bytes=0-8000000' } }).catch(() => {});
    const v = document.getElementById('flyer-video'); v.preload = 'auto'; v.load();
    await new Promise((r) => v.readyState >= 3 ? r() : v.addEventListener('canplaythrough', r, { once: true }));
    v.currentTime = 2.6; await new Promise((r) => v.addEventListener('seeked', r, { once: true }));
  });
  await page.waitForTimeout(2000);
  await setTimeline(page);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });

  // ---------- c1: intro (dos timbres) → clic en el último → web → Preventa y sus 4 láminas
  await record(page, OUT + 'c1.mkv', async (rec) => {
    log.tapLogo = await tapAt(page, rec, 5150, 180, 317);
    await rec.at(6500); await page.evaluate(() => { window.__libre(); window.__asentar(); });
    const y0 = 0, y1 = 640;
    await rec.drive(bar(1), BAR, async (p) => { await page.evaluate((y) => window.scrollTo(0, y), y0 + (y1 - y0) * easeSine(p)); });
    log.pArrive = rec.vt();
    for (const [i, t] of [[1, bar(4)], [2, bar(6)], [3, bar(8)]]) {
      await rec.drive(t, 800, swipeDriver(page, '.flyer-pista', `el.clientWidth*${i}`, 230, 290, 80));
      log['swipe' + i] = t; log['pista' + i] = await page.evaluate(() => document.querySelector('.flyer-pista').scrollLeft);
    }
    await rec.at(bar(10) + 700);
    log.c1End = rec.vt();
  });

  // ---------- c2: D. Dispositivo — la llave (verso 44/100)
  await page.evaluate(() => { window.__asentar(); window.scrollTo(0, 4784); });
  await page.waitForTimeout(800 * K); await settle(page);
  await record(page, OUT + 'c2.mkv', async (rec) => {
    const [k, c] = await page.evaluate(() => ['oracle-key', 'oracle-briefcase'].map((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }));
    await rec.at(700);
    await page.evaluate(([x, y]) => window.__fdown(x, y), k); await page.mouse.move(k[0], k[1]); await page.mouse.down();
    await rec.drive(900, 1300, async (p) => {
      const e = easeSine(p), x = k[0] + (c[0] - k[0]) * e, y = k[1] + (c[1] - k[1]) * e - Math.sin(Math.PI * e) * 28;
      await page.mouse.move(x, y); await page.evaluate(([x, y]) => window.__fmove(x, y), [x, y]);
    });
    await rec.at(2350);
    // el verso que se escribe: 44/100 (la web lo elige al azar; aquí se fija ese)
    await page.evaluate(() => { const i = (window.VERSOS_100 || []).findIndex((v) => /44\/100/.test(v.bloque)); const n = window.VERSOS_100.length; const R = Math.random; Math.random = () => { Math.random = R; return (i + 0.5) / n; }; });
    await page.mouse.up(); await page.evaluate(() => window.__fup()); await page.mouse.move(1, 1);
    log.keyDrop = rec.vt();
    for (let t = 2400; t < 30000; t += 100) { await rec.at(t); if (await page.evaluate(() => document.getElementById('oracle-line-2').style.opacity === '1')) break; }
    log.versoDone = rec.vt(); log.versoTxt = await page.evaluate(() => document.getElementById('oracle-line-1').textContent);
    await rec.at(log.versoDone + 3500);
  });

  // ---------- c3: E. Escena — la fila de videos
  await page.evaluate(() => { window.scrollTo(0, 2568); }); await page.waitForTimeout(800 * K); await settle(page);
  await record(page, OUT + 'c3.mkv', async (rec) => {
    await rec.drive(1200, 1000, swipeDriver(page, '#videoteca-lista', 'Math.min(el.scrollWidth-el.clientWidth, el.clientWidth*0.95)', 480, 290, 80));
    await rec.at(5200);
  });

  // ---------- c4: I. Ilustración — la A
  await page.evaluate(() => { window.scrollTo(0, 3708); }); await page.waitForTimeout(800 * K); await settle(page);
  await record(page, OUT + 'c4.mkv', async (rec) => {
    const t = await page.evaluate(() => { const r = document.getElementById('tab-1').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    log.tapA = await tapAt(page, rec, 1100, t[0], t[1]);
    await rec.at(5200);
  });

  // ---------- c5: J. Juego — el tráiler
  await page.evaluate(() => { window.scrollTo(0, 1282); }); await page.waitForTimeout(1200 * K); await settle(page);
  await record(page, OUT + 'c5.mkv', async (rec) => {
    const b = await page.evaluate(() => { const r = document.getElementById('trailer-portada').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    log.tapPlay = await tapAt(page, rec, 1100, b[0], b[1]);
    await rec.at(6600);
  });

  fs.writeFileSync(OUT + 'log.json', JSON.stringify(log, null, 1));
  console.log(JSON.stringify(log, null, 1));
  await browser.close();
})();
