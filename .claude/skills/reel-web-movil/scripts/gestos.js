// Gestos de teléfono para el rodaje: aro de dedo discreto, toques, arrastres, deslizamientos,
// desplazamientos suaves y control de videos de la página. Todo se calcula con el instante exacto
// de cada fotograma (ver lib2.js), así que el movimiento sale perfectamente regular.
const { K } = require('./lib');
const { easeSine } = require('./lib2');

// Se instala antes de cargar la página (addInitScript).
const enPagina = () => {
  // Aro del dedo: pequeño (28 px), línea fina y semitransparente. Un aro grueso distrae.
  const mk = (x, y) => {
    const el = document.createElement('div'); el.setAttribute('popover', 'manual');
    Object.assign(el.style, { position: 'fixed', inset: 'auto', margin: '0', padding: '0', left: (x - 14) + 'px', top: (y - 14) + 'px',
      width: '28px', height: '28px', borderRadius: '50%', boxSizing: 'border-box', background: 'rgba(255,255,255,0.10)',
      border: '1.25px solid rgba(57,73,156,0.42)', overflow: 'visible', pointerEvents: 'none',
      boxShadow: '0 0 0 1px rgba(255,255,255,0.28)', opacity: '0.85' });
    document.body.appendChild(el); el.showPopover(); return el;   // popover: queda encima de todo (también de diálogos)
  };
  window.__ring = (x, y) => { const el = mk(x, y); el.animate([{ opacity: 0, transform: 'scale(0.72)' }, { opacity: 1, transform: 'scale(1)', offset: 0.22 }, { opacity: 1, transform: 'scale(1.04)', offset: 0.45 }, { opacity: 0, transform: 'scale(1.16)' }], { duration: 350, easing: 'ease-out', fill: 'forwards' }); setTimeout(() => el.remove(), 600); };
  let f = null;
  window.__fdown = (x, y) => { f = mk(x, y); f.animate([{ opacity: 0, transform: 'scale(0.72)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 90, fill: 'forwards' }); };
  window.__fmove = (x, y) => { if (f) { f.style.left = (x - 14) + 'px'; f.style.top = (y - 14) + 'px'; } };
  window.__fup = () => { if (!f) return; const el = f; f = null; el.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.16)' }], { duration: 260, easing: 'ease-out', fill: 'forwards' }); setTimeout(() => el.remove(), 500); };
  // Secciones con animación de entrada (aparecen al hacer scroll): dejarlas ya «asentadas» para que
  // su subida no se cruce con el desplazamiento guiado (eso se ve como temblor).
  window.__asentar = (sel, clase) => document.querySelectorAll(sel).forEach((s) => { s.style.transition = 'none'; if (clase) s.classList.add(clase); });
  // Sin imán de scroll ni scroll suave nativo mientras el guion mueve la página.
  window.__libre = () => { for (const el of [document.documentElement, document.body]) { el.style.scrollSnapType = 'none'; el.style.scrollBehavior = 'auto'; } };
};

async function instalar(page) { await page.addInitScript(enPagina); }

// Espera fuentes e imágenes (antes de grabar cada plano).
const asentarCarga = (page) => page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].filter((i) => i.src && !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; })));
});

// Toque: el aro aparece 200 ms antes y el toque llega en t (ms del plano).
async function tocar(page, rec, t, x, y) {
  await rec.at(t - 200); await page.evaluate(([x, y]) => window.__ring(x, y), [x, y]);
  await rec.at(t); await page.touchscreen.tap(x, y); return rec.vt();
}

// Centro de un elemento en la pantalla.
const centro = (page, sel) => page.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);

// Desplazamiento vertical suave (seno) de y0 a y1 entre t y t+dur.
const desplazar = (page, rec, t, dur, y0, y1) => rec.drive(t, dur, async (p) => { await page.evaluate((y) => window.scrollTo(0, y), y0 + (y1 - y0) * easeSine(p)); });

// Deslizar un carrusel hasta una posición EXACTA de su imán (si queda entre dos, el imán corrige de golpe al soltar).
// toExpr: expresión JS con `el`, p.ej. 'el.clientWidth*2' o '(el.children[1].offsetLeft - el.children[0].offsetLeft)'.
const deslizar = (page, rec, t, dur, sel, toExpr, y, x0, x1) => {
  let from = null, to = null;
  return rec.drive(t, dur, async (p) => {
    if (from === null) {
      [from, to] = await page.evaluate(([sel, toExpr]) => { const el = document.querySelector(sel); el.style.scrollSnapType = 'none'; el.style.scrollBehavior = 'auto'; return [el.scrollLeft, new Function('el', 'return ' + toExpr)(el)]; }, [sel, toExpr]);
      await page.evaluate(([x, y]) => window.__fdown(x, y), [x0, y]);
    }
    const xf = x0 + (x1 - x0) * Math.min(1, easeSine(Math.min(1, p * 1.1)));
    await page.evaluate(([sel, v, xf, y, end]) => { const el = document.querySelector(sel); el.scrollLeft = v; window.__fmove(xf, y); if (end) window.__fup(); }, [sel, from + (to - from) * easeSine(p), xf, y, p >= 1]);
  });
};

// Arrastre táctil real (eventos touch por CDP) con el aro siguiendo al dedo.
// Sirve para webs que revelan contenido al mover el dedo (versos, brillos, partículas…).
async function arrastrarDedo(page, cdp, rec, t0, dur, a, b) {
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

// Arrastre con puntero (drag & drop de la web: llaves, sliders…). Al soltar, el ratón se aparta
// a (1,1) para que no quede un estado :hover (imagen pálida, lupa…) en el plano.
async function arrastrarPuntero(page, rec, t0, dur, a, b, alSoltar) {
  await rec.at(t0 - 150);
  await page.evaluate(([x, y]) => window.__fdown(x, y), a); await page.mouse.move(a[0], a[1]); await page.mouse.down();
  await rec.drive(t0, dur, async (p) => {
    const e = easeSine(p), x = a[0] + (b[0] - a[0]) * e, y = a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * e) * 28;
    await page.mouse.move(x, y); await page.evaluate(([x, y]) => window.__fmove(x, y), [x, y]);
  });
  if (alSoltar) await alSoltar();
  await page.mouse.up(); await page.evaluate(() => window.__fup()); await page.mouse.move(1, 1);
}

// Video de la página guiado por el guion: plan.vt(t) = segundo del video que debe verse en el ms t del plano,
// plan.rate(t) = velocidad (0 = pausado). Corrige la deriva en cada fotograma. Antes de usarlo:
// window.__rateLibre = true (para que el reloj dilatado no reponga la velocidad) y, si la web
// pausa/reanuda el video con un IntersectionObserver, neutralizar ese observador durante la grabación.
function guiarVideo(page, rec, sel, plan, desde = 0, hasta = 120000, registro = null) {
  return rec.drive(desde, hasta - desde, async (p, t) => {
    const r = await page.evaluate(([sel, vt, rate, K]) => {
      const v = document.querySelector(sel);
      if (rate <= 0) { if (!v.paused) v.pause(); return [v.currentTime, 0]; }
      if (v.paused) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); }
      const cmd = Math.max(0.25, Math.min(15.9, rate + 1.5 * (vt - v.currentTime)));
      v.playbackRate = cmd / K; return [v.currentTime, cmd];
    }, [sel, plan.vt(t), plan.rate(t), K]);
    if (registro) registro.push([Math.round(t), +plan.vt(t).toFixed(3), +r[0].toFixed(3)]);
  });
}

// Plan de velocidad simple: quieto hasta T0 (ms) y luego a velocidad constante.
const planLineal = (T0, rate = 1, inicio = 0) => ({ vt: (t) => t < T0 ? inicio : inicio + (t - T0) / 1000 * rate, rate: (t) => t < T0 ? 0 : rate });

module.exports = { instalar, asentarCarga, tocar, centro, desplazar, deslizar, arrastrarDedo, arrastrarPuntero, guiarVideo, planLineal, easeSine };
