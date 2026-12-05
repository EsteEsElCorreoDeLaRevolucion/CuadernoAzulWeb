# Reel «Cómo reservar tu ejemplar de Cuaderno Azul»

Graba la web real en vista móvil (360×640 CSS, DPR 3 → 1080×1920 nativos) y monta el Reel.

1. `node rodaje.js` — sesión limpia; graba 4 planos (intro → P. Preventa → «Reservar ejemplar» → aviso → WhatsApp; galería, letra A; cierre). Se detiene en el chat de WhatsApp sin enviar nada. Escribe `rec/clips2/*.mkv` y `log.json` con los tiempos de cada toque.
2. `node overlays.js` — textos superpuestos en PNG transparente con Recife Text (la letra de la web) y #39499c.
3. `python3 editar.py [salida.mp4]` — recorta con los tiempos del rodaje y exporta H.264, yuv420p, 30 fps CFR, CRF 18, faststart.

Por qué captura fotograma a fotograma: el screencast de Chromium entrega 360×640 (reduce la resolución). `lib.js` ralentiza el tiempo de la página (temporizadores, rAF a 60 cuadros por segundo dilatado, línea de tiempo de animaciones CSS por CDP y velocidad de los vídeos) por un factor K=6 y toma capturas nativas con `page.screenshot`; para cada fotograma de 1/30 s se usa la captura más cercana.

## Versión 2 (sin textos)
`node rodaje2.js` y `python3 editar2.py`: intro → P. Preventa (las 4 láminas del flyer, deslizando) → el libro 3D que gira, se detiene con un toque y se abre → D. la llave → E. videos → I. una letra → J. el tráiler. Sin textos añadidos; fundido final al azul #39499c.

Nota sobre la web: en móvil el vídeo del flyer muestra una de sus 4 láminas, exactamente el 25 % de su superficie, y la página lo reproduce solo con umbral 0,25. Queda justo en el límite y el vídeo se pausa en su primer fotograma. `rodaje2.js` baja ese umbral a 0,2 solo durante la grabación. En la web convendría usar `threshold: 0.2` (o observar `.flyer-pista` en lugar del vídeo).
