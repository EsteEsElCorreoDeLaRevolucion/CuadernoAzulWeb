#!/usr/bin/env node
// Auditoría técnica reproducible de la web y el juego de Cuaderno Azul.
//
// Uso:
//   node tools/auditoria/auditar.mjs [URL] [carpeta-salida]
//   URL por defecto: https://www.cuadernoazul.com/
//
// No envía formularios, no confirma pedidos ni publica nada: solo navega,
// hace clic en controles de navegación y registra lo que observa.
// Produce, en la carpeta de salida: resultados.json, resumen.md y capturas PNG.

import { createRequire } from 'node:module';
import fs from 'node:fs/promises';
import path from 'node:path';

// require() respeta NODE_PATH, útil si Playwright está instalado globalmente.
const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');

const URL_BASE = process.argv[2] || 'https://www.cuadernoazul.com/';
const SALIDA = path.resolve(
  process.argv[3] || `auditoria-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}`,
);
const SECCIONES = ['Archivo', 'Preventa', 'Dispositivo', 'Materia', 'Reconocimiento', 'Escena', 'Ilustración'];
const LETRAS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

const PERFILES = [
  { id: 'escritorio', ctx: { viewport: { width: 1366, height: 768 } } },
  { id: 'android-emulado', ctx: { ...devices['Pixel 7'] } },
  { id: 'escritorio-zoom200', ctx: { viewport: { width: 683, height: 384 }, deviceScaleFactor: 2 } },
  { id: 'escritorio-movimiento-reducido', ctx: { viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' } },
];

const resultados = {
  url: URL_BASE,
  fecha: new Date().toISOString(),
  entorno: { node: process.version, playwright: null, navegador: null, so: process.platform },
  nota: 'Todos los perfiles móviles son emulación en Chromium, no teléfonos reales.',
  perfiles: {},
};

const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
const escapar = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function captura(page, perfil, nombre) {
  const archivo = `${perfil}__${nombre}.png`;
  try {
    await page.screenshot({ path: path.join(SALIDA, archivo), fullPage: false });
    return archivo;
  } catch (e) {
    return `ERROR captura: ${e.message}`;
  }
}

// Busca un control visible cuyo texto o nombre accesible coincida.
async function buscarControl(page, patron) {
  const conRol = [
    page.getByRole('link', { name: patron }),
    page.getByRole('button', { name: patron }),
    page.getByRole('tab', { name: patron }),
  ];
  for (const loc of conRol) {
    const n = await loc.count().catch(() => 0);
    for (let i = 0; i < Math.min(n, 5); i++) {
      const el = loc.nth(i);
      if (await el.isVisible().catch(() => false)) return el;
    }
  }
  // Sin rol accesible: elegir el elemento visible más pequeño que contenga el texto
  // (getByText también devuelve contenedores como <nav>). Esto ya es un hallazgo:
  // el control no se anuncia como enlace, botón ni pestaña.
  const loc = page.getByText(patron);
  const n = Math.min(await loc.count().catch(() => 0), 15);
  let mejor = null;
  let largo = Infinity;
  for (let i = 0; i < n; i++) {
    const el = loc.nth(i);
    if (!(await el.isVisible().catch(() => false))) continue;
    const t = (await el.innerText().catch(() => '')).length;
    if (t < largo) { largo = t; mejor = el; }
  }
  return mejor;
}

async function describirControl(loc) {
  return loc.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return {
      etiqueta: el.tagName.toLowerCase(),
      rol: el.getAttribute('role'),
      href: el.getAttribute('href'),
      texto: (el.innerText || '').trim().slice(0, 80),
      ariaLabel: el.getAttribute('aria-label'),
      ariaCurrent: el.getAttribute('aria-current'),
      ariaSelected: el.getAttribute('aria-selected'),
      ariaPressed: el.getAttribute('aria-pressed'),
      tabindex: el.getAttribute('tabindex'),
      enfocable: el.tabIndex >= 0,
      tamano: `${Math.round(r.width)}x${Math.round(r.height)}`,
    };
  });
}

async function inventario(page) {
  return page.evaluate(() => {
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none';
    };
    const txt = (el) => (el.innerText || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 100);
    return {
      titulo: document.title,
      lang: document.documentElement.lang || null,
      metas: [...document.querySelectorAll('meta[name],meta[property]')].map((m) => ({
        clave: m.getAttribute('name') || m.getAttribute('property'),
        valor: (m.getAttribute('content') || '').slice(0, 200),
      })),
      enlaces: [...document.querySelectorAll('a')].map((a) => ({
        texto: txt(a), href: a.getAttribute('href'), target: a.target || null,
        ariaLabel: a.getAttribute('aria-label'), visible: visible(a),
      })),
      botones: [...document.querySelectorAll('button,[role=button],[role=tab],[role=link]')].map((b) => ({
        etiqueta: b.tagName.toLowerCase(), rol: b.getAttribute('role'), texto: txt(b),
        ariaLabel: b.getAttribute('aria-label'), visible: visible(b),
      })),
      clicSinRol: [...document.querySelectorAll('[onclick],div[class*="letter" i],span[class*="letter" i]')]
        .filter((e) => !e.matches('a,button,[role]')).slice(0, 60)
        .map((e) => ({ etiqueta: e.tagName.toLowerCase(), clase: e.className?.toString().slice(0, 60), texto: txt(e) })),
      imagenes: [...document.querySelectorAll('img')].map((i) => ({
        src: (i.currentSrc || i.src).slice(0, 200), alt: i.getAttribute('alt'), loading: i.loading,
        natural: `${i.naturalWidth}x${i.naturalHeight}`, visible: visible(i),
      })),
      medios: [...document.querySelectorAll('video,audio,iframe,canvas,object,embed')].map((m) => ({
        etiqueta: m.tagName.toLowerCase(), src: (m.currentSrc || m.src || m.getAttribute('data') || '').slice(0, 200),
        titulo: m.getAttribute('title'), ariaLabel: m.getAttribute('aria-label'),
        pistas: m.querySelectorAll ? [...m.querySelectorAll('track')].map((t) => t.kind + ':' + t.srclang) : [],
      })),
      formularios: [...document.querySelectorAll('form')].map((f) => ({
        accion: f.getAttribute('action'), metodo: f.method,
        campos: [...f.elements].map((c) => ({ nombre: c.name, tipo: c.type, etiqueta: c.labels?.[0]?.innerText || c.getAttribute('aria-label') || c.placeholder || null })),
      })),
      encabezados: [...document.querySelectorAll('h1,h2,h3')].map((h) => `${h.tagName}: ${txt(h)}`),
      cifras: (document.body.innerText.match(/\+\s?\d+[^\n]{0,40}/g) || []).slice(0, 20),
      letrasVisibles: [...new Set((document.body.innerText.match(/(?:^|\s)([A-ZÑ])(?=\s|$)/g) || []).map((s) => s.trim()))],
      desbordeHorizontal: document.documentElement.scrollWidth > window.innerWidth + 1,
      prefiereMovimientoReducido: matchMedia('(prefers-reduced-motion: reduce)').matches,
    };
  });
}

async function metricas(page) {
  return page.evaluate(async () => {
    const nav = performance.getEntriesByType('navigation')[0];
    const fcp = performance.getEntriesByName('first-contentful-paint')[0];
    const lcp = await new Promise((res) => {
      let ultimo = null;
      try {
        new PerformanceObserver((l) => { const e = l.getEntries(); ultimo = e[e.length - 1]; })
          .observe({ type: 'largest-contentful-paint', buffered: true });
      } catch { /* no soportado */ }
      setTimeout(() => res(ultimo ? Math.round(ultimo.startTime) : null), 300);
    });
    const recursos = performance.getEntriesByType('resource');
    return {
      ttfb_ms: nav ? Math.round(nav.responseStart) : null,
      domContentLoaded_ms: nav ? Math.round(nav.domContentLoadedEventEnd) : null,
      load_ms: nav ? Math.round(nav.loadEventEnd) : null,
      fcp_ms: fcp ? Math.round(fcp.startTime) : null,
      lcp_ms: lcp,
      recursos: recursos.length,
      bytesTransferidos_kB: Math.round(recursos.reduce((a, r) => a + (r.transferSize || 0), 0) / 1024),
      imagenes_kB: Math.round(recursos.filter((r) => r.initiatorType === 'img').reduce((a, r) => a + (r.transferSize || 0), 0) / 1024),
      video_kB: Math.round(recursos.filter((r) => /\.(mp4|webm|m3u8|mov)/i.test(r.name)).reduce((a, r) => a + (r.transferSize || 0), 0) / 1024),
    };
  });
}

async function recorridoTeclado(page, pasos = 40) {
  await page.locator('body').click({ position: { x: 1, y: 1 } }).catch(() => {});
  const orden = [];
  for (let i = 0; i < pasos; i++) {
    await page.keyboard.press('Tab');
    const f = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      const focoVisible = (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== 'none';
      return {
        etiqueta: el.tagName.toLowerCase(), rol: el.getAttribute('role'),
        nombre: (el.getAttribute('aria-label') || el.innerText || el.getAttribute('alt') || '').trim().slice(0, 60),
        href: el.getAttribute('href'), focoVisible,
      };
    });
    orden.push(f);
  }
  return orden;
}

// Ilustración → letra: ¿cambia la URL? ¿la recarga conserva la obra? ¿y Atrás?
async function pruebaCompartir(page, perfil, letra) {
  const r = { letra, pasos: [] };
  const seccion = await buscarControl(page, /Ilustraci[oó]n/i);
  if (!seccion) { r.resultado = 'No se encontró el control «Ilustración»'; return r; }
  const urlInicial = page.url();
  await seccion.click();
  await pausa(1500);
  r.pasos.push({ paso: 'abrir Ilustración', url: page.url(), control: await describirControl(seccion).catch(() => null) });

  const control = await buscarControl(page, new RegExp(`^\\s*${escapar(letra)}\\s*$`));
  if (!control) { r.resultado = `No se encontró la letra ${letra} en la galería`; return r; }
  r.controlLetra = await describirControl(control).catch(() => null);
  await control.click();
  await pausa(1500);
  const urlObra = page.url();
  const textoObra = (await page.locator('body').innerText()).slice(0, 4000);
  const imgs = await page.locator('img:visible').evaluateAll((l) => l.map((i) => ({ src: (i.currentSrc || i.src).slice(0, 160), alt: i.alt })));
  r.pasos.push({ paso: `abrir letra ${letra}`, url: urlObra, imagenes: imgs, captura: await captura(page, perfil, `obra-${letra}`) });
  r.altGenerico = imgs.filter((i) => !i.alt || /^(obra|imagen|image|img)$/i.test(i.alt.trim())).map((i) => i.alt);
  r.urlCambio = urlObra !== urlInicial;
  r.botonCompartir = !!(await buscarControl(page, /compartir|copiar enlace|share/i));

  // Recarga: ¿sigue la misma obra?
  await page.reload({ waitUntil: 'networkidle' }).catch(() => {});
  await pausa(2500);
  const textoTrasRecarga = (await page.locator('body').innerText()).slice(0, 4000);
  r.recargaConservaObra = textoTrasRecarga === textoObra;
  r.pasos.push({ paso: 'recargar', url: page.url(), captura: await captura(page, perfil, `obra-${letra}-recarga`) });

  // Sesión limpia: se abre la URL de la obra en un contexto nuevo.
  const navegador = page.context().browser();
  const ctxLimpio = await navegador.newContext();
  const p2 = await ctxLimpio.newPage();
  await p2.goto(urlObra, { waitUntil: 'networkidle' }).catch(() => {});
  await pausa(4000);
  const textoLimpio = (await p2.locator('body').innerText()).slice(0, 4000);
  r.sesionLimpiaMuestraMismaObra = textoLimpio === textoObra;
  r.pasos.push({ paso: 'abrir URL en sesión limpia', url: p2.url(), captura: await captura(p2, perfil, `obra-${letra}-sesion-limpia`) });
  await ctxLimpio.close();

  r.resultado = r.urlCambio
    ? (r.sesionLimpiaMuestraMismaObra ? 'Enlace estable: la sesión limpia muestra la misma ficha' : 'La URL cambia, pero la sesión limpia no muestra la misma ficha')
    : 'La URL no cambia al abrir la obra: no hay enlace que compartir';
  return r;
}

// Sección D · Dispositivo: localizar la consigna y probar el arrastre.
async function pruebaDispositivo(page, perfil) {
  const r = { pasos: [] };
  const seccion = await buscarControl(page, /Dispositivo/i);
  if (!seccion) { r.resultado = 'No se encontró «Dispositivo»'; return r; }
  r.control = await describirControl(seccion).catch(() => null);
  await seccion.click();
  await pausa(2000);
  r.url = page.url();
  r.consigna = await page.getByText(/llave|contenedor/i).allInnerTexts().catch(() => []);
  r.pasos.push({ paso: 'abrir Dispositivo', captura: await captura(page, perfil, 'dispositivo-inicio') });
  r.elementosArrastrables = await page.evaluate(() =>
    [...document.querySelectorAll('[draggable=true],canvas,svg,[class*="key" i],[class*="llave" i],[class*="drop" i],[class*="contenedor" i]')]
      .slice(0, 20).map((e) => {
        const b = e.getBoundingClientRect();
        return { etiqueta: e.tagName.toLowerCase(), clase: e.className?.baseVal ?? e.className?.toString().slice(0, 60),
          ariaLabel: e.getAttribute('aria-label'), tabindex: e.getAttribute('tabindex'),
          caja: [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] };
      }));

  // Arrastre genérico: del cuarto inferior izquierdo hacia el centro, y fuera del contenedor.
  const vp = page.viewportSize();
  const arrastrar = async (desde, hasta, nombre) => {
    await page.mouse.move(desde.x, desde.y);
    await page.mouse.down();
    for (let i = 1; i <= 15; i++) {
      await page.mouse.move(desde.x + ((hasta.x - desde.x) * i) / 15, desde.y + ((hasta.y - desde.y) * i) / 15);
      await pausa(30);
    }
    await page.mouse.up();
    await pausa(1200);
    r.pasos.push({ paso: nombre, url: page.url(), captura: await captura(page, perfil, `dispositivo-${nombre}`) });
  };
  const llave = r.elementosArrastrables.find((e) => /key|llave/i.test(`${e.clase} ${e.ariaLabel}`));
  const destino = r.elementosArrastrables.find((e) => /drop|contenedor/i.test(`${e.clase} ${e.ariaLabel}`));
  const centro = (c) => ({ x: c[0] + c[2] / 2, y: c[1] + c[3] / 2 });
  const origen = llave ? centro(llave.caja) : { x: vp.width * 0.25, y: vp.height * 0.75 };
  const meta = destino ? centro(destino.caja) : { x: vp.width * 0.5, y: vp.height * 0.45 };
  await arrastrar(origen, { x: 5, y: 5 }, 'soltar-fuera');
  await arrastrar(origen, meta, 'soltar-en-contenedor');
  for (let i = 0; i < 5; i++) await page.mouse.click(meta.x, meta.y);
  r.pasos.push({ paso: '5 clics repetidos', captura: await captura(page, perfil, 'dispositivo-clics-repetidos') });
  // ¿Alternativa por teclado?
  r.tecladoEnDispositivo = await recorridoTeclado(page, 15);
  r.resultado = 'Ver capturas: el script no conoce el estado interno; requiere revisión visual.';
  return r;
}

async function auditarPerfil(navegador, perfil) {
  const ctx = await navegador.newContext({ ...perfil.ctx, locale: 'es-PE' });
  const page = await ctx.newPage();
  const red = { hosts: {}, fallidas: [], consola: [] };
  page.on('request', (q) => { try { const h = new URL(q.url()).host; red.hosts[h] = (red.hosts[h] || 0) + 1; } catch {} });
  page.on('requestfailed', (q) => red.fallidas.push(`${q.failure()?.errorText} ${q.url().slice(0, 160)}`));
  page.on('response', (s) => { if (s.status() >= 400) red.fallidas.push(`HTTP ${s.status()} ${s.url().slice(0, 160)}`); });
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) red.consola.push(`${m.type()}: ${m.text().slice(0, 200)}`); });
  page.on('pageerror', (e) => red.consola.push(`pageerror: ${e.message.slice(0, 200)}`));

  const r = { perfil: perfil.id, capturas: [] };
  const t0 = Date.now();
  try {
    const resp = await page.goto(URL_BASE, { waitUntil: 'domcontentloaded', timeout: 45000 });
    r.estadoHTTP = resp?.status();
  } catch (e) {
    r.error = `No se pudo abrir ${URL_BASE}: ${e.message}`;
    r.red = red;
    await ctx.close();
    return r;
  }
  // Línea de tiempo de la entrada (introducción animada).
  for (const ms of [500, 2000, 5000, 10000]) {
    await pausa(ms - (Date.now() - t0) > 0 ? ms - (Date.now() - t0) : 0);
    r.capturas.push(await captura(page, perfil.id, `entrada-${ms}ms`));
  }
  await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
  r.metricas = await metricas(page);
  r.inventario = await inventario(page);
  r.controlEntrar = !!(await buscarControl(page, /entrar|saltar|omitir|skip/i));
  try { r.arbolAccesibilidad = await page.locator('body').ariaSnapshot(); } catch (e) { r.arbolAccesibilidad = `ERROR: ${e.message}`; }
  r.teclado = await recorridoTeclado(page);

  // Secciones del directorio: control, rol y URL resultante.
  r.secciones = [];
  for (const s of SECCIONES) {
    await page.goto(URL_BASE, { waitUntil: 'networkidle' }).catch(() => {});
    await pausa(3000);
    const c = await buscarControl(page, new RegExp(s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/o/g, '[oó]'), 'i'));
    if (!c) { r.secciones.push({ seccion: s, encontrada: false }); continue; }
    const desc = await describirControl(c).catch(() => null);
    await c.click().catch(() => {});
    await pausa(2000);
    r.secciones.push({
      seccion: s, encontrada: true, control: desc, urlTrasClic: page.url(),
      captura: await captura(page, perfil.id, `seccion-${s}`),
      textoVisible: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 600),
    });
  }

  // Compartir: A y otra letra.
  r.compartir = [];
  for (const letra of ['A', 'M']) {
    await page.goto(URL_BASE, { waitUntil: 'networkidle' }).catch(() => {});
    await pausa(3000);
    r.compartir.push(await pruebaCompartir(page, perfil.id, letra).catch((e) => ({ letra, error: e.message })));
  }
  // Enlace inválido.
  const inval = new URL('/obra/no-existe-zzz', URL_BASE).href;
  const ri = await page.goto(inval, { waitUntil: 'domcontentloaded' }).catch(() => null);
  r.enlaceInvalido = { url: inval, estado: ri?.status() ?? null, captura: await captura(page, perfil.id, 'enlace-invalido') };

  // Juego / dispositivo.
  await page.goto(URL_BASE, { waitUntil: 'networkidle' }).catch(() => {});
  await pausa(3000);
  r.dispositivo = await pruebaDispositivo(page, perfil.id).catch((e) => ({ error: e.message }));

  // «Presiona aquí»: destino, sin enviar nada.
  await page.goto(URL_BASE, { waitUntil: 'networkidle' }).catch(() => {});
  await pausa(3000);
  const presiona = await buscarControl(page, /presiona aqu[ií]/i);
  r.presionaAqui = presiona ? await describirControl(presiona).catch(() => null) : 'no encontrado';

  // Interrupción: pestaña oculta y vuelta.
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))).catch(() => {});

  r.red = red;
  await ctx.close();
  return r;
}

function resumen(res) {
  const l = [`# Resultados de auditoría automática`, '', `- URL: ${res.url}`, `- Fecha: ${res.fecha}`,
    `- Entorno: Node ${res.entorno.node}, Playwright ${res.entorno.playwright}, ${res.entorno.navegador}, ${res.entorno.so}`,
    `- ${res.nota}`, ''];
  for (const [id, p] of Object.entries(res.perfiles)) {
    l.push(`## ${id}`, '');
    if (p.error) { l.push(`**ERROR:** ${p.error}`, ''); continue; }
    const m = p.metricas || {};
    l.push(`- HTTP ${p.estadoHTTP}; FCP ${m.fcp_ms} ms; LCP ${m.lcp_ms} ms; load ${m.load_ms} ms; ${m.bytesTransferidos_kB} kB (${m.imagenes_kB} kB img, ${m.video_kB} kB vídeo)`);
    l.push(`- Control «Entrar/Saltar» visible: ${p.controlEntrar ? 'sí' : 'no'}; desborde horizontal: ${p.inventario?.desbordeHorizontal ? 'sí' : 'no'}`);
    const sinAlt = (p.inventario?.imagenes || []).filter((i) => i.visible && (!i.alt || /^obra$/i.test(i.alt)));
    l.push(`- Imágenes visibles sin alt o con alt genérico: ${sinAlt.length}`);
    const tec = (p.teclado || []).filter(Boolean);
    l.push(`- Tab: ${tec.length} paradas, ${tec.filter((t) => !t.focoVisible).length} sin foco visible aparente`);
    for (const s of p.secciones || []) l.push(`- Sección ${s.seccion}: ${s.encontrada ? `${s.control?.etiqueta}${s.control?.rol ? `[${s.control.rol}]` : ''} → ${s.urlTrasClic}` : 'no encontrada'}`);
    for (const c of p.compartir || []) {
      l.push(`- Compartir letra ${c.letra}: ${c.resultado || c.error}`);
      if (c.controlLetra) l.push(`  - Control de la letra: <${c.controlLetra.etiqueta}> rol=${c.controlLetra.rol}, enfocable=${c.controlLetra.enfocable}, aria-selected/current/pressed=${c.controlLetra.ariaSelected}/${c.controlLetra.ariaCurrent}/${c.controlLetra.ariaPressed}`);
      if (c.altGenerico?.length) l.push(`  - Imágenes con alt vacío o genérico tras abrir la obra: ${JSON.stringify(c.altGenerico)}`);
      if (c.botonCompartir === false) l.push('  - No hay control «Compartir/Copiar enlace»');
    }
    l.push(`- Enlace inválido: HTTP ${p.enlaceInvalido?.estado}`);
    l.push(`- Dispositivo: ${p.dispositivo?.resultado || p.dispositivo?.error}; consigna: ${JSON.stringify(p.dispositivo?.consigna || [])}`);
    l.push(`- «Presiona aquí»: ${JSON.stringify(p.presionaAqui)}`);
    l.push(`- Hosts contactados: ${Object.keys(p.red?.hosts || {}).join(', ')}`);
    l.push(`- Peticiones fallidas: ${(p.red?.fallidas || []).length}; errores de consola: ${(p.red?.consola || []).length}`, '');
  }
  return l.join('\n');
}

await fs.mkdir(SALIDA, { recursive: true });
const navegador = await chromium.launch();
resultados.entorno.navegador = `Chromium ${navegador.version()}`;
try { resultados.entorno.playwright = require('playwright/package.json').version; } catch {}
for (const perfil of PERFILES) {
  process.stdout.write(`Perfil ${perfil.id}… `);
  resultados.perfiles[perfil.id] = await auditarPerfil(navegador, perfil).catch((e) => ({ error: e.message }));
  console.log(resultados.perfiles[perfil.id].error ? `ERROR: ${resultados.perfiles[perfil.id].error}` : 'ok');
}
await navegador.close();
await fs.writeFile(path.join(SALIDA, 'resultados.json'), JSON.stringify(resultados, null, 2));
await fs.writeFile(path.join(SALIDA, 'resumen.md'), resumen(resultados));
console.log(`\nResultados en ${SALIDA}`);
