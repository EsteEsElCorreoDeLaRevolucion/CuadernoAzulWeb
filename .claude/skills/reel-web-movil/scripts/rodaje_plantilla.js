// PLANTILLA DE RODAJE — copiar a la carpeta de trabajo y adaptar a la web nueva.
// Uso:  node rodaje.js            (graba todos los planos)
//       ONLY=c1,c3 node rodaje.js  (vuelve a grabar solo esos)
// Cada plano se guarda sin pérdida en OUT/<plano>.mkv y los instantes clave en OUT/log_<planos>.json.
// Los tiempos son ms del plano. Para sincronizar con la música, expresar los momentos en compases: bar(n).
const path = require('path'), fs = require('fs');
const S = process.env.SKILL_SCRIPTS || __dirname;               // carpeta scripts/ del skill
const { newPage, setTimeline, K } = require(path.join(S, 'lib'));
const { record } = require(path.join(S, 'lib2'));
const G = require(path.join(S, 'gestos'));

// ---------------- CONFIGURACIÓN (adaptar) ----------------
const URL = 'https://www.ejemplo.com/';
const OUT = path.resolve(process.env.OUT || './clips') + '/';
const ONLY = (process.env.ONLY || 'c1,c2,c3').split(',');
// Rejilla musical (de analizar_audio.py): primer pulso de la melodía y duración del compás, en ms.
const B0 = 5256, BAR = 2088;
const bar = (n) => B0 + n * BAR;
// Parches SOLO de grabación (mejoran nitidez o corrigen un error visual de la web). Cada uno va al informe.
const PARCHES_HTML = [
  // ['Math.min(window.devicePixelRatio || 1, 2)', 'Math.min(window.devicePixelRatio || 1, 3)'],   // lienzo a densidad real
];
const RECURSOS_HD = {
  // '**/logo.png': '/ruta/logo_hd.png',   // logo redibujado con logo_hd.py
};
const CSS_GRABACION = '';   // p.ej. '@media (max-width:760px){#seccion-p{padding-top:96px}}'
// ----------------------------------------------------------

fs.mkdirSync(OUT, { recursive: true });
const log = {};

(async () => {
  const { browser, ctx, page } = await newPage();
  await G.instalar(page);
  if (CSS_GRABACION) await page.addInitScript((css) => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }), CSS_GRABACION);
  if (PARCHES_HTML.length) await page.route(URL, async (route) => {
    const r = await route.fetch(); let body = await r.text();
    for (const [a, b] of PARCHES_HTML) { if (!body.includes(a)) console.warn('parche no encontrado:', a); body = body.replace(a, b); }
    await route.fulfill({ response: r, body });
  });
  for (const [patron, archivo] of Object.entries(RECURSOS_HD)) await page.route(patron, (route) => route.fulfill({ path: archivo }));

  await page.goto(URL, { waitUntil: 'networkidle' });
  await G.asentarCarga(page);
  // Precargar lo que se verá (imágenes de pestañas, videos, tráileres) para que no aparezca a medio cargar.
  await page.waitForTimeout(2000);
  await setTimeline(page);                       // animaciones CSS/WAAPI al ritmo del reloj dilatado
  const cdp = await ctx.newCDPSession(page);     // eventos táctiles reales
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });

  // ---------- c1: portada (interacción que revela contenido) → toque clave en el cue musical → primera sección
  if (ONLY.includes('c1')) await record(page, OUT + 'c1.mkv', async (rec) => {
    // await G.arrastrarDedo(page, cdp, rec, 150, 900, [60, 104], [250, 118]);
    log.toqueClave = await G.tocar(page, rec, B0 - 120, 180, 320);   // p.ej. el logo, justo antes de que entre la melodía
    await rec.at(bar(1));
    // await page.evaluate(() => { window.__libre(); window.__asentar('.segment', 'visible'); });
    // const y1 = await page.evaluate(() => document.querySelector('#seccion-x').offsetTop);
    // await G.desplazar(page, rec, bar(1), BAR, 0, y1);
    // await G.deslizar(page, rec, bar(3), 800, '.carrusel', 'el.clientWidth*1', 300, 290, 80);
    await rec.at(bar(3) + 700);                   // grabar ~0,7 s más allá del corte previsto
  });

  // ---------- c2: otra sección (se corta directo: la página se coloca fuera de cámara)
  await page.evaluate(() => { const s = document.querySelector('section:nth-of-type(2)'); if (s) window.scrollTo(0, s.offsetTop); });
  await page.waitForTimeout(800 * K); await G.asentarCarga(page);
  if (ONLY.includes('c2')) await record(page, OUT + 'c2.mkv', async (rec) => {
    // log.accion = await G.tocar(page, rec, 900, ...(await G.centro(page, '#boton')));
    await rec.at(5000);
  });

  fs.writeFileSync(OUT + 'log_' + ONLY.join('_') + '.json', JSON.stringify(log, null, 1));
  console.log(JSON.stringify(log, null, 1));
  await browser.close();
})();
