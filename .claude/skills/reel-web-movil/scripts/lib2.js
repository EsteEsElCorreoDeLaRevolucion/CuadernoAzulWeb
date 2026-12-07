// Grabador sincronizado: cada fotograma se toma en su instante exacto (ranura de 1/30 s).
// Los movimientos guiados (desplazamientos, deslizar, arrastrar) se calculan con ese mismo instante,
// así que avanzan de forma perfectamente regular. El tiempo de la página va K veces más lento.
const { spawn } = require('child_process');
const { K, FPS } = require('./lib');

async function record(page, outFile, fn) {
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-c:v', 'libx264', '-qp', '0', '-preset', 'ultrafast', '-pix_fmt', 'yuv444p', outFile], { stdio: ['pipe', 'inherit', 'inherit'] });
  const realNow = () => Number(process.hrtime.bigint()) / 1e6;
  const t0 = realNow();
  const vReal = () => (realNow() - t0) / K;
  let slot = 0, running = true, dups = 0, cur = 0;
  const drivers = [], waiters = [];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const loop = (async () => {
    while (running) {
      const target = slot * 1000 / FPS;
      const now = vReal();
      if (now < target) await sleep((target - now) * K);
      cur = target;
      for (const d of drivers) {
        if (d.done || target < d.t0) continue;
        const p = Math.min(1, (target - d.t0) / d.dur);
        await d.fn(p, target);
        if (p >= 1) { d.done = true; d.resolveAfter = true; }
      }
      const png = await page.screenshot({ type: 'png', caret: 'initial' });
      if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
      slot++;
      // si nos atrasamos, repetir el fotograma (se informa)
      while ((slot) * 1000 / FPS < vReal() - 1000 / FPS) { ff.stdin.write(png); slot++; dups++; }
      for (const d of drivers) if (d.resolveAfter) { d.resolveAfter = false; d.resolve(); }
      for (let i = waiters.length - 1; i >= 0; i--) if (slot * 1000 / FPS > waiters[i].t) { waiters[i].r(); waiters.splice(i, 1); }
    }
  })();
  const rec = {
    vt: () => cur,
    at: (t) => new Promise((r) => { if (slot * 1000 / FPS > t) r(); else waiters.push({ t, r }); }),
    drive: (tStart, dur, f) => new Promise((resolve) => drivers.push({ t0: tStart, dur, fn: f, resolve })),
  };
  await fn(rec);
  running = false;
  await loop;
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
  console.log(`${outFile}: ${slot} fotogramas (${(slot / FPS).toFixed(2)} s), repetidos por atraso: ${dups}`);
  return slot;
}
const easeSine = (p) => -(Math.cos(Math.PI * p) - 1) / 2;
module.exports = { record, easeSine };
