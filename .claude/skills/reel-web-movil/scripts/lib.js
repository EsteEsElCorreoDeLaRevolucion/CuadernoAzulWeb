// Grabación a resolución nativa con tiempo dilatado.
const { chromium, devices } = require('playwright');
const { spawn } = require('child_process');
const K = Number(process.env.K || 6);       // factor de ralentización
const FPS = 30;

const shim = (K) => {
  const rp = performance.now.bind(performance), p0 = rp();
  const RD = Date, d0 = RD.now();
  const vnow = () => p0 + (rp() - p0) / K;
  performance.now = vnow;
  window.__vnow = vnow;
  Date.now = () => d0 + (rp() - p0) / K;
  const st = window.setTimeout.bind(window), si = window.setInterval.bind(window);
  window.setTimeout = (f, ms = 0, ...a) => st(f, (ms || 0) * K, ...a);
  window.setInterval = (f, ms = 0, ...a) => si(f, (ms || 0) * K, ...a);
  // rAF a ~60 cuadros por segundo de tiempo dilatado (y no 60 reales): las físicas avanzan a su ritmo.
  const raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window);
  let cola = new Map(), sig = 1, ultimo = -1e9, activo = false;
  const bucle = () => {
    const v = vnow();
    if (v - ultimo >= 1000 / 60 - 0.5) {
      ultimo = v;
      const lote = cola; cola = new Map();
      lote.forEach((cb) => { try { cb(v); } catch (e) { setTimeout(() => { throw e; }); } });
    }
    if (cola.size) raf(bucle); else activo = false;
  };
  window.requestAnimationFrame = (cb) => { const id = sig++; cola.set(id, cb); if (!activo) { activo = true; raf(bucle); } return id; };
  window.cancelAnimationFrame = (id) => { cola.delete(id); };
  // Vídeos a velocidad proporcional.
  const fix = (v) => { try { v.defaultPlaybackRate = 1 / K; v.playbackRate = 1 / K; } catch (e) {} };
  const op = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () { fix(this); return op.apply(this, arguments); };
  document.addEventListener('ratechange', (e) => { const v = e.target; if (window.__rateLibre) return; if (Math.abs(v.playbackRate - 1 / K) > 1e-6) fix(v); }, true);
};

// Teléfono por defecto: 360×640 CSS a densidad 3 → capturas nativas de 1080×1920 (formato Reel).
async function newPage(opts = {}) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: opts.width || 360, height: opts.height || 640 }, deviceScaleFactor: opts.dpr || 3, isMobile: true, hasTouch: true,
    userAgent: devices['Pixel 7'].userAgent, locale: opts.locale || 'es-PE',
  });
  await ctx.addInitScript(shim, K);
  const page = await ctx.newPage();
  return { browser, ctx, page };
}

async function setTimeline(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Animation.enable');
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / K });
  return cdp;
}

// Graba la página: llama a fn(rec) y devuelve cuando termina. Escribe un vídeo intermedio sin pérdida.
async function record(page, cdp, outFile, fn) {
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-qp', '0', '-preset', 'ultrafast', '-pix_fmt', 'yuv444p', outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
  const realNow = () => Number(process.hrtime.bigint()) / 1e6;
  const t0 = realNow();
  const vt = () => (realNow() - t0) / K;           // ms de vídeo transcurridos
  let running = true, slot = 0, last = null, shots = 0, written = 0;
  const loop = (async () => {
    while (running) {
      const a = realNow();
      const png = await page.screenshot({ type: 'png', caret: 'initial' });
      const b = realNow();
      const t = ((a + b) / 2 - t0) / K;
      shots++;
      const buf = png;
      // Rellenar las ranuras de 1/30 s que este fotograma representa mejor.
      while (slot * 1000 / FPS <= t) {
        const img = (last && Math.abs(last.t - slot * 1000 / FPS) < Math.abs(t - slot * 1000 / FPS)) ? last.buf : buf;
        if (!ff.stdin.write(img)) await new Promise((res) => ff.stdin.once('drain', res));
        slot++; written++;
      }
      last = { t, buf };
    }
  })();
  const rec = {
    vt,
    wait: (ms) => new Promise((r) => setTimeout(r, ms * K)),
  };
  await fn(rec);
  running = false;
  await loop;
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log(`${outFile}: ${written} fotogramas (${(written / FPS).toFixed(2)} s), capturas ${shots}, ${(shots / (written / FPS)).toFixed(1)} capturas/s de vídeo`);
  return written;
}

module.exports = { newPage, setTimeline, record, K, FPS };
