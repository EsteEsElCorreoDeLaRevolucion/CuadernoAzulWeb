---
name: reel-web-movil
description: Crea un Reel vertical (1080×1920, 30 fps, H.264) grabado de una web real en vista de teléfono, con dedo discreto, desplazamientos suaves, transiciones parallax sobre los compases de una canción, sin textos agregados y con tono misterioso. Entrega además la versión HQ, una horizontal 1920×1080 con las gráficas de la marca a los lados, una imagen de historias tipo hoja de fotogramas y un informe heurístico con arreglos para la web. Úsalo siempre que se pida un Reel, TikTok, Short, video vertical, video promocional o «video como el de Cuaderno Azul» a partir de una página web o un sitio, aunque no se diga «skill» ni se den detalles técnicos, y también para corregir o rehacer un Reel de este tipo a partir de capturas con tiempos.
---

# Reel de una web en vista móvil

Graba la web **real** como si alguien la recorriera en su teléfono y la convierte en un Reel que da ganas de entrar, sin explicarla. Este método se hizo para cuadernoazul.com y la persona lo aprobó tras varias rondas. Reproduce sus condiciones, características y reglas en cada web nueva.

**Antes de empezar, lee `references/reglas.md`.** Contiene lo que no se negocia (sesión limpia, no enviar ni pagar, sin textos, misterioso) y los criterios de ritmo, encuadre, música y entregas, con su porqué. Para la parte técnica, lee `references/tecnica.md` cuando adaptes el guion. `references/caso_cuaderno_azul.md` es el ejemplo aprobado.

## Requisitos

- Node con `playwright` y su Chromium. En el entorno remoto ya vienen: `require('playwright')` funciona y no hace falta instalar el navegador.
- ffmpeg y ffprobe con libx264 y FFV1. Python 3 con numpy y Pillow.
- Los scripts están en `scripts/` de este skill. Se usan desde ahí, sin copiarlos, salvo la plantilla de rodaje.

## Flujo de trabajo

Usa una carpeta de trabajo, como el scratchpad `<scratchpad>/reel_<web>/`, con `clips/`, `audio/`, `assets/` y `trabajo/`. Deja las entregas en una carpeta que la persona pueda abrir, por ejemplo `entregas/` del repositorio de trabajo.

### 1. Entender el pedido
Si no está claro, pregunta solo lo que cambia el resultado:
- la URL;
- qué debe lograr el video (en Cuaderno Azul: «cómo conseguir un ejemplar físico»);
- la canción (archivo);
- el orden o el énfasis, si la persona tiene uno;
- la duración, si no es unos 45–50 s.

Lo demás sigue las reglas por defecto.

### 2. Explorar la web (sin grabar)
Abre la web con `newPage()` y una sesión limpia. Luego:
1. Toma capturas de todas las secciones en 360×640.
2. Guarda el HTML (`page.content()`) y busca:
   - qué reacciona al dedo, al toque o al arrastre (intros interactivas, llaves, carruseles, pestañas);
   - contenido aleatorio que convenga fijar;
   - videos o animaciones propias (descárgalos a `assets/`);
   - topes de densidad (`devicePixelRatio`) e imágenes pequeñas ampliadas (logo);
   - elementos tapados o bloques descentrados;
   - botones que **no** se deben tocar (reservar, comprar, WhatsApp, formularios).
3. Si la reserva está cerrada o un enlace falla, avisa ya, con la evidencia.
4. Analiza cada video propio con `python3 scripts/analizar_video.py assets/x.mp4 --partes N --hoja trabajo/x_hoja.png`.

### 3. Plan sobre la música
1. Ejecuta `python3 scripts/analizar_audio.py audio/cancion.mp3`. Devuelve la entrada de la melodía, el pulso, B0 y la rejilla de compases. Escucha la canción (o mira las caídas y los timbres que lista) y corrige con `--desde` si hace falta.
2. Escribe un guion de planos en una tabla: tramo, compases, gesto y qué se ve. Toma la tabla de Cuaderno Azul como modelo:
   - una intro que revela contenido con el dedo;
   - el toque clave en el cue musical (por ejemplo, el último golpe antes de la melodía);
   - un compás por etapa;
   - la sección más propia, la más larga;
   - cortes en compases;
   - cierre con el final más enigmático que tenga la web.
3. Comparte el plan en pocas líneas si la persona está presente y el pedido es nuevo. Si ya dio el orden, sigue.

### 4. Rodaje
1. Copia `scripts/rodaje_plantilla.js` a la carpeta de trabajo como `rodaje.js` y adapta el bloque de configuración:
   - URL, B0 y BAR en ms;
   - `PARCHES_HTML`, `RECURSOS_HD` (logo de `logo_hd.py`) y `CSS_GRABACION`.
2. Escribe un plano por sección que se una con un corte. Los movimientos dentro de una sección van en el mismo plano. Usa los gestos de `gestos.js` (están descritos en `references/tecnica.md` §4).
3. Ejecuta `SKILL_SCRIPTS=<ruta del skill>/scripts node rodaje.js`. Para repetir solo algunos planos: `ONLY=c3,c4 node …`. Cada plano tarda unas K = 6 veces su duración.
4. Revisa la salida:
   - «repetidos por atraso» debe ser 0;
   - extrae fotogramas clave (`ffmpeg -ss t -i clips/c1.mkv -frames:v 1 x.png`) y míralos: nitidez, encuadre centrado y que no quede nada tapado ni un estado viejo en el fotograma 0.

### 5. Montaje
1. Escribe `trabajo/montaje.json`: planos, b0, compas, `cortes_compases`, direcciones, fin, canción y `color_final` (el color de la marca). Usa los instantes del `log_*.json` del rodaje para elegir los cortes: de 1 a 1,5 s después de que termina cada acción, en el siguiente compás.
2. Ejecuta `python3 scripts/montaje.py trabajo/montaje.json`. Sale el máster FFV1, el Reel CRF 18 y el HQ CRF 12.

### 6. Control de calidad (siempre, antes de entregar)
- `ffprobe` en cada entrega:
  - 1080×1920 (o 1920×1080);
  - `r_frame_rate` 30/1 y número de fotogramas = duración × 30;
  - yuv420p bt709, AAC 48 kHz;
  - `moov` antes de `mdat` (faststart).
- `python3 scripts/revisar_movimiento.py entregas/Reel.mp4 scroll:a-b carrusel:c-d …` con las ventanas de movimiento:
  - no debe haber fotogramas sin cambio en medio de un movimiento;
  - revisa cada pico aislado mirando esos fotogramas.
- Mira una hoja de contacto del Reel entero:
  - sin textos agregados;
  - nada repetido;
  - ningún plano quieto más de unos 1,5 s después de su acción;
  - aro sutil.

### 7. Entregas complementarias
- **Horizontal:** escribe `trabajo/horizontal.json` con dos láminas tamaño post de la marca (recortes del flyer o imágenes) y ejecuta `python3 scripts/horizontal.py trabajo/horizontal.json`. Para probar un fotograma antes: `… horizontal.json 12.5`.
- **Historias:** `python3 scripts/hoja_historia.py trabajo/master.mkv entregas/<Nombre>_historia.png --cortes <centros de los cortes>`. Sale una hoja blanca de 5×4, sin diseño. Se guarda también en JPG.
- **Informe:** sigue `references/informe_plantilla.md`, con la revisión heurística y los arreglos para la web (uno por cada parche).

### 8. Entregar
Responde en español con:
- la ruta de cada archivo y su **duración exacta según ffprobe**;
- qué se ve, tramo por tramo, en pocas líneas;
- los parches de grabación usados y lo que la web real todavía necesita;
- cualquier cosa que no se pudo hacer, con el motivo.

Si se trabaja en un repositorio, guarda los guiones adaptados (por ejemplo, en `tools/reel/`) y el informe, y haz commit en la rama de trabajo.

## Correcciones
Las correcciones suelen llegar como capturas del teléfono con el tiempo del reproductor, o dictadas. Para cada una:
1. Ubica el instante en el máster y mira esos fotogramas.
2. Identifica la causa (encuadre, ritmo, nitidez, repetición, animación a destiempo).
3. Corrige en el guion y regraba solo los planos afectados (`ONLY=`).
4. Vuelve a montar.
5. Responde punto por punto, con lo que cambió y la nueva duración.

Si la corrección contradice una regla general, la persona manda en ese pedido. Si parece una preferencia duradera, propón añadirla a `references/reglas.md`.
