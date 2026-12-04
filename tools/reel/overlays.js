// Textos superpuestos: PNG transparentes 1080×1920 con la tipografía de la web (Recife Text) y su azul.
const { chromium } = require('playwright');
const OUT = './rec/ov/';
const O = {
  // top en px CSS de un lienzo de 360×640
  titulo: { top: 96, html: '<div class="k">Cómo conseguir tu ejemplar de <b>Cuaderno&nbsp;Azul</b></div>', size: 21 },
  precio: { top: 58, html: '<div class="k s">Preventa: <b>S/ 66</b> <span class="m">(precio regular S/ 88)</span></div>', size: 15 },
  aviso: { top: 78, html: '<div class="k">La reserva se hace<br>por <b>WhatsApp</b></div>', size: 19 },
  whatsapp: { top: Number(process.env.WA_TOP || 372), html: '<div class="k">Se abre el chat con tu mensaje listo.<br><b>Tú decides cuándo enviarlo.</b></div>', size: 16 },
  galeria: { top: 92, html: '<div class="k">Y además: toca una letra y descubre su <b>ilustración y su verso</b></div>', size: 18 },
  cierre: { top: 312, html: '<div class="k c"><span class="r">Reserva tu ejemplar en</span><br><b class="u">www.cuadernoazul.com</b></div>', size: 15 },
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 });
  await p.goto('https://www.cuadernoazul.com/fonts/recife/recife.css');
  for (const [name, o] of Object.entries(O)) {
    await p.setContent(`<!DOCTYPE html><html><head><link rel="stylesheet" href="/fonts/recife/recife.css">
    <style>html,body{margin:0;background:transparent;width:360px;height:640px;overflow:hidden}
    .wrap{position:absolute;left:0;right:0;top:${o.top}px;display:flex;justify-content:center}
    .k{font-family:'Recife Text',Georgia,serif;font-weight:400;color:#39499c;background:#fff;border:1px solid #39499c;
       padding:10px 16px 11px;max-width:290px;text-align:center;font-size:${o.size}px;line-height:1.3;
       box-shadow:0 2px 10px rgba(20,26,70,.18)}
    .k b{font-weight:700}.k.s{padding:7px 14px 8px}.m{font-weight:300;font-size:.86em}
    .r{font-size:1em;letter-spacing:.3px}.u{font-size:1.45em;letter-spacing:.2px}
    </style></head><body><div class="wrap">${o.html}</div></body></html>`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const fam = await p.evaluate(() => document.fonts.check("700 20px 'Recife Text'"));
    const bb = await p.locator('.k').boundingBox();
    console.log(name, 'font ok', fam, 'box', JSON.stringify(bb));
    await p.screenshot({ path: OUT + name + '.png', omitBackground: true });
  }
  await b.close();
})();
