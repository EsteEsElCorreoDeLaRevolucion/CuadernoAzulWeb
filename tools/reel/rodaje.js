// Rodaje del Reel «Cómo reservar tu ejemplar de Cuaderno Azul».
// Sesión limpia (contexto nuevo, sin cookies ni datos). No se envía nada: se detiene en el chat de WhatsApp.
const { newPage, setTimeline, record, K } = require('./lib');
const fs = require('fs');
const OUT = './rec/clips2/';
fs.mkdirSync(OUT, { recursive: true });
const log = {};

const helpers = () => {
  // Aro de toque: popover para quedar por encima de cualquier <dialog> modal.
  window.__ring = (x, y) => {
    const el = document.createElement('div');
    el.setAttribute('popover', 'manual');
    Object.assign(el.style, {
      position: 'fixed', inset: 'auto', margin: '0', padding: '0', left: (x - 19) + 'px', top: (y - 19) + 'px',
      width: '38px', height: '38px', borderRadius: '50%', boxSizing: 'border-box', background: 'transparent',
      border: '2px solid #ffffff', overflow: 'visible', pointerEvents: 'none',
      boxShadow: '0 0 0 1.5px rgba(22,28,78,0.9), inset 0 0 0 1.5px rgba(22,28,78,0.9)',
    });
    document.body.appendChild(el);
    el.showPopover();
    const kf = [
      { opacity: 0, transform: 'scale(0.72)' },
      { opacity: 1, transform: 'scale(1)', offset: 0.22 },
      { opacity: 1, transform: 'scale(1.04)', offset: 0.45 },
      { opacity: 0, transform: 'scale(1.16)' },
    ];
    const opts = { duration: 350, easing: 'ease-out', fill: 'forwards' };
    let a = el.animate(kf, opts);
    window.__ringRaise = () => { const t = a.currentTime; el.hidePopover(); el.showPopover(); a = el.animate(kf, opts); a.currentTime = t; };
    setTimeout(() => el.remove(), 600);
  };
  // Desplazamiento con aceleración y frenado suaves (easeInOutCubic).
  window.__scroll = (to, ms) => new Promise((res) => {
    const from = scrollY, t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      window.scrollTo(0, from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
};

async function tap(page, rec, x, y, raise = false) {
  await page.evaluate(([x, y]) => window.__ring(x, y), [x, y]);
  await rec.wait(200);                   // el aro aparece con el dedo; el clic llega al levantarlo
  await page.touchscreen.tap(x, y);
  if (raise) await page.evaluate(() => window.__ringRaise());
  return rec.vt();
}

const settle = async (page) => {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].filter((i) => i.src && !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
  });
};

(async () => {
  const { browser, ctx, page } = await newPage();
  await page.addInitScript(helpers);
  await page.goto('https://www.cuadernoazul.com/', { waitUntil: 'networkidle' });
  await settle(page);
  // Precarga (misma sesión limpia): la ilustración de la A y el vídeo del flyer.
  await page.evaluate(async () => {
    const f = 'img/ilu/' + encodeURIComponent(directoryData['A'].file).replace(/%2F/g, '/');
    await new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = 'img/ilu/' + directoryData['A'].file; });
    await fetch('img/preventa/flyer-preventa.mp4').then((r) => r.arrayBuffer()).catch(() => {});
  });
  await page.waitForTimeout(1500);
  const cdp = await setTimeline(page);
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });

  // ---------- PLANO 1: intro → toque en el logo → P. Preventa → «Reservar ejemplar» → aviso → «Abrir WhatsApp»
  let waPage;
  await record(page, cdp, OUT + 'c1.mkv', async (rec) => {
    await rec.wait(2400);
    log.tapLogo = await tap(page, rec, 180, 317);
    await rec.wait(2300);
    // tras el toque, la web desbloquea el scroll y activa el snap; lo quito para un desplazamiento controlado
    await page.evaluate(() => { document.documentElement.style.scrollSnapType = 'none'; document.documentElement.style.scrollBehavior = 'auto'; });
    log.scrollStart = rec.vt();
    await page.evaluate(() => window.__scroll(726, 1400));
    log.bookArrive = rec.vt();
    await rec.wait(2600);
    const b = await page.evaluate(() => { const r = document.querySelector('.flyer-reservar').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
    log.reservarBox = b;
    log.tapReservar = await tap(page, rec, b[0] + 7.5, b[1] + b[3] / 2);
    await rec.wait(4600);
    const ir = await page.evaluate(() => { const r = document.getElementById('salida-ir').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
    log.irBox = ir;
    const pagePromise = ctx.waitForEvent('page');
    log.tapAbrir = await tap(page, rec, ir[0] + 7.5, ir[1] + ir[3] / 2);
    waPage = await pagePromise;
    await rec.wait(420);
    log.c1End = rec.vt();
  });

  // ---------- PLANO 2: el chat de WhatsApp (sin enviar nada)
  await waPage.waitForLoadState('networkidle').catch(() => {});
  await settle(waPage);
  await waPage.waitForTimeout(1000);
  log.waUrl = waPage.url();
  log.waBoxes = await waPage.evaluate(() => [...document.querySelectorAll('h1,h2,h3,p,a,span,div')].filter(e => e.children.length === 0 && e.innerText && e.innerText.trim()).slice(0, 40).map(e => { const r = e.getBoundingClientRect(); return [e.innerText.trim().slice(0, 50), Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)]; }));
  const cdp2 = await ctx.newCDPSession(waPage);
  await record(waPage, cdp2, OUT + 'c2.mkv', async (rec) => { await rec.wait(6500); });
  await waPage.close();

  // ---------- PLANO 3: galería por letras → tocar la A
  await page.bringToFront();
  await page.evaluate(() => { const d = document.getElementById('salida'); if (d.open) d.close(); });
  await page.evaluate(() => window.scrollTo(0, 3588));
  await page.waitForTimeout(800 * K);
  await settle(page);
  log.galRibbon = await page.evaluate(() => { const r = document.querySelector('.ribbon-wrapper').getBoundingClientRect(); return [r.left, r.top]; });
  await record(page, cdp, OUT + 'c3.mkv', async (rec) => {
    await rec.wait(2000);
    const t = await page.evaluate(() => { const r = document.getElementById('tab-1').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    log.tabA = t;
    log.tapA = await tap(page, rec, t[0], t[1]);
    await rec.wait(1800);
    log.galScroll = rec.vt();
    await page.evaluate(() => window.__scroll(3850, 1300));
    log.galArrive = rec.vt();
    await rec.wait(4800);
  });
  log.cardA = await page.evaluate(() => ['cv-img', 'cv-artist', 'cv-poem'].map((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [id, Math.round(r.top), Math.round(r.bottom)]; }));

  // ---------- PLANO 4: cierre en la portada con el botón visible
  await page.evaluate(() => window.scrollTo(0, 726));
  await page.waitForTimeout(1200 * K);
  await record(page, cdp, OUT + 'c4.mkv', async (rec) => { await rec.wait(5000); });

  fs.writeFileSync(OUT + 'log.json', JSON.stringify(log, null, 1));
  console.log(JSON.stringify(log, null, 1));
  await browser.close();
})();
