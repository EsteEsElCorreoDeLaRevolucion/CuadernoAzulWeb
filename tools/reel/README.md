# Reel «Cómo reservar tu ejemplar de Cuaderno Azul»

Graba la web real en vista móvil (360×640 CSS, DPR 3 → 1080×1920 nativos) y monta el Reel.

1. `node rodaje.js` — sesión limpia; graba 4 planos (intro → P. Preventa → «Reservar ejemplar» → aviso → WhatsApp; galería, letra A; cierre). Se detiene en el chat de WhatsApp sin enviar nada. Escribe `rec/clips2/*.mkv` y `log.json` con los tiempos de cada toque.
2. `node overlays.js` — textos superpuestos en PNG transparente con Recife Text (la letra de la web) y #39499c.
3. `python3 editar.py [salida.mp4]` — recorta con los tiempos del rodaje y exporta H.264, yuv420p, 30 fps CFR, CRF 18, faststart.

Por qué captura fotograma a fotograma: el screencast de Chromium entrega 360×640 (reduce la resolución). `lib.js` ralentiza el tiempo de la página (temporizadores, rAF a 60 cuadros por segundo dilatado, línea de tiempo de animaciones CSS por CDP y velocidad de los vídeos) por un factor K=6 y toma capturas nativas con `page.screenshot`; para cada fotograma de 1/30 s se usa la captura más cercana.

## Versión 2 (sin textos)
`node rodaje2.js` y `python3 editar2.py`: intro → P. Preventa (las 4 láminas del flyer, deslizando) → el libro 3D que gira, se detiene con un toque y se abre → D. la llave → E. videos → I. una letra → J. el tráiler. Sin textos añadidos; fundido final al azul #39499c.

Nota sobre la web: en móvil el vídeo del flyer muestra una de sus 4 láminas, exactamente el 25 % de su superficie, y la página lo reproduce solo con umbral 0,25. Queda justo en el límite y el vídeo se pausa en su primer fotograma. `rodaje2.js` baja ese umbral a 0,2 solo durante la grabación. En la web convendría usar `threshold: 0.2` (o observar `.flyer-pista` en lugar del vídeo).

## v3 (con música y transiciones parallax)

- `rodaje3.js` + `lib2.js`: rodaje con grabadora sincronizada por fotograma (cada movimiento se calcula a partir del tiempo exacto del fotograma, sin temblor). La Preventa queda centrada (scrollY 640), con tres deslizamientos del carrusel a compás. La llave usa el verso 44.
- `trans.py`: transición parallax personalizada para `xfade` (la escena que sale se desplaza al 30 % y se oscurece; la que entra cubre con una sombra suave).
- `editar3.py`: monta los planos sobre la rejilla de compases de *Directorio_KÑW.mp3* (pulso 0,522 s, compás 2,088 s, la melodía arranca en 5,256 s). El clic al logo cae sobre el último timbre (5,13 s), y cada corte ocurre en un compás. El audio debe estar en `./audio/Directorio_KNW.mp3`; no se versiona.

## v4 / final (59 s)

- `rodaje4.js`: la portada con versos (el dedo se arrastra con eventos táctiles reales) y el logo en alta resolución (`entregas/logo_hd.png`).
  - El lienzo de letras se graba a 3×.
  - El flyer sigue un guion de velocidad (`flyerPlan`): lluvia a 1×, acumulación acelerada y caída a 2×. Un control corrige la deriva en cada fotograma.
  - La fila de videos se desliza hasta posiciones exactas del imán.
  - I empieza en su capitular y J reproduce el cierre del tráiler.
  - `ONLY=c1,c3` graba solo esos planos.
- `editar4.py`: cortes en los compases 12, 18, 21 y 23, con final en 59,0 s. Reutiliza la llave (`clips5/c2.mkv`) de v3.
- El informe de revisión está en `docs/reel/2026-12-05_informe_reel_final.md`.

## v5 (46,5 s)

- `rodaje5.js`:
  - Los versos de la portada son una lista fija; en la web salen al azar.
  - El aro del dedo es más discreto.
  - La Preventa dura un compás por lámina y el flyer va a 1,15×.
  - D se graba de nuevo y se corta 1,4 s después del verso.
- `editar5.py`: cortes en los compases 7, 12, 15 y 17.

## Entregas en alta calidad y horizontal

- `master5.py`: máster sin pérdida (FFV1 RGB + PCM) del montaje v5.
- Vertical HQ (`entregas/Cuaderno_Azul_Reel_vertical_HQ_1080x1920.mp4`): codificado desde el máster con x264 CRF 12, preset `slower` y AAC 320 kb/s.
- Horizontal (`entregas/Cuaderno_Azul_Reel_horizontal_1920x1080.mp4`):
  - `fondo_horizontal.py` genera el fondo y las sombras;
  - `horizontal.py` coloca el Reel al centro (562×1000) y, a los lados, las láminas 4:5 del flyer «Preventa» y «S/ 66» (560×700), con CRF 14.
  - Las láminas aparecen con la melodía (5,2 s), su lluvia corre a 1,159× y al final sus letras caen hasta dejarlas limpias.
