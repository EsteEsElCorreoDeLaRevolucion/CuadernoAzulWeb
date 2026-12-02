# Auditoría automática · Cuaderno Azul

Script de Playwright que recorre la web pública y registra la evidencia técnica que pide el encargo de revisión. Es la parte reproducible del informe `docs/auditoria/2026-12-02_revision_cuaderno_azul.md`.

## Ejecutar

Requisitos: Node 18 o superior y una red que pueda abrir `www.cuadernoazul.com`.

```bash
cd tools/auditoria
npm install                  # instala Playwright
npx playwright install chromium
npm run auditar              # usa https://www.cuadernoazul.com/
# o bien, con otra URL y otra carpeta de salida:
node auditar.mjs https://www.cuadernoazul.com/ ../../docs/auditoria/evidencia-AAAA-MM-DD
```

Tarda unos 5 minutos. Si Playwright está instalado globalmente, puedes omitir `npm install` y ejecutar `NODE_PATH=$(npm root -g) node auditar.mjs`.

## Qué hace

Recorre cuatro perfiles: escritorio 1366×768, Android emulado (Pixel 7), zoom al 200 % y movimiento reducido. En cada uno:

| Prueba | Evidencia que guarda |
|---|---|
| Entrada inicial | Capturas a 0,5, 2, 5 y 10 s; FCP, LCP, carga y peso de imágenes y vídeo; si existe un control «Entrar» o «Saltar» |
| Inventario | Enlaces, botones, imágenes con su `alt`, vídeo, iframes, formularios (sin enviarlos), cifras «+N», dominios contactados, errores de red y de consola |
| Accesibilidad | Árbol de accesibilidad (`ariaSnapshot`), orden de tabulación con foco visible, desborde horizontal |
| Secciones | Para Archivo, Preventa, Dispositivo, Materia, Reconocimiento, Escena e Ilustración: tipo de control, rol y URL tras el clic |
| Compartir una obra | Ilustración → letra A y letra M: comprueba si cambia la URL, si la recarga y una **sesión limpia** muestran la misma ficha, el `alt`, el estado de la letra y si existe un botón para compartir |
| Enlace inválido | Código HTTP y captura de `/obra/no-existe-zzz` |
| Dispositivo (llave) | Consigna, elementos arrastrables, arrastre fuera y dentro del contenedor, cinco clics repetidos y tabulación dentro de la sección |
| «Presiona aquí» | Tipo de control y destino (`href`); no lo activa si es un formulario |

Resultados: `resultados.json` completo, `resumen.md` legible y las capturas PNG.

## Límites

- El móvil es emulación en Chromium. No sustituye a un teléfono Android real ni a Safari en iOS.
- El script no conoce el estado interno del juego. Las capturas del Dispositivo deben revisarse a mano.
- Si el texto o la imagen de la portada cambian solos (animación), la comparación «misma ficha tras recargar» puede dar un falso negativo. En ese caso, cotéjalo con las capturas.
- No se probó contra la web real desde el entorno donde se escribió (ver informe). Se validó con una página local que imita el comportamiento descrito en la auditoría previa.
