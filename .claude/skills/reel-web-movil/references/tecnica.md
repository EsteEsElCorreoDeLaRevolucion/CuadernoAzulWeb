# Técnica de grabación y montaje

Por qué está hecho así y qué falla si no. Lee esto antes de adaptar `rodaje_plantilla.js` a una web nueva.

## Índice
1. Captura nativa a 1080×1920
2. Tiempo dilatado (K = 6)
3. Grabador sincronizado por ranuras (lib2)
4. Gestos
5. Videos de la página (flyers, tráileres)
6. Parches de grabación
7. Montaje, color y máster
8. Problemas conocidos y su arreglo

## 1. Captura nativa a 1080×1920

Usa `newPage()` de `lib.js`, que configura Chromium (Playwright) con un viewport de 360×640 CSS, densidad 3, `isMobile` y `hasTouch`, el user agent de un Pixel 7 y el idioma `es-PE`. Cada `page.screenshot()` sale a 1080×1920, así que no hay reescalado. Cambia el idioma con `newPage({ locale: 'en-US' })` si la web es de otro país.

Por qué no se usa la grabación de video de Playwright: va a 25 fps variables, comprime con pérdida y deja tirones. Aquí cada fotograma es una captura PNG sin pérdida que se envía por tubería a x264 `-qp 0` en yuv444p.

## 2. Tiempo dilatado (K = 6)

Una captura PNG a 1080×1920 tarda entre 60 y 150 ms, así que no se pueden tomar 30 por segundo reales. Por eso la página vive 6 veces más lenta:

- **Relojes:** `performance.now`, `Date.now`, `setTimeout` y `setInterval` van a 1/K, mediante un script de inicio que se instala antes de que cargue la web.
- **requestAnimationFrame:** se limita a 60 Hz de tiempo dilatado. Si no, las físicas que avanzan «un paso por cuadro» irían 6 veces más rápido.
- **Animaciones CSS y WAAPI:** se ralentizan con `setTimeline(page)`, que llama a `Animation.setPlaybackRate(1/K)` por CDP. Hay que llamarla después de cargar la página.
- **Video y audio de la página:** se reproducen a `playbackRate = 1/K`, y un escuchador de `ratechange` repone esa velocidad si la web la cambia.

**Cuidado:** las esperas del guion fuera del grabador (`page.waitForTimeout`) son reales. Para esperar «800 ms de página» usa `800 * K`.

## 3. Grabador sincronizado por ranuras (lib2)

`record(page, archivo, async (rec) => { ... })` graba un plano. Cada fotograma corresponde a la ranura `n/30` s. Antes de capturarlo, el grabador ejecuta los movimientos («drivers») con ese mismo instante exacto. Por eso un desplazamiento avanza de forma perfectamente regular aunque una captura tarde más que otra.

- `rec.at(t)`: espera a que el plano llegue a `t` ms.
- `rec.drive(t, dur, fn(p, t))`: llama a `fn` en cada fotograma, con `p` de 0 a 1.
- `rec.vt()`: el instante actual del plano.

Si la máquina se atrasa, repite el fotograma y lo informa («repetidos por atraso»). Ese número debe ser 0 o muy bajo. Si no lo es, sube K (`K=8 node rodaje.js`).

`lib.js` también exporta un `record(page, cdp, …)` antiguo, sin ranuras. No lo uses para planos con movimiento guiado.

## 4. Gestos (`gestos.js`)

- `instalar(page)` antes de `goto`: instala el aro del dedo y las ayudas `__asentar` y `__libre`.
- `tocar(page, rec, t, x, y)`: el aro aparece 200 ms antes y el toque llega en `t`. Devuelve el instante real, que conviene guardar en el log para el montaje.
- `desplazar(page, rec, t, dur, y0, y1)`: scroll vertical con curva seno. Antes, llama a `window.__libre()` para quitar el imán y el scroll suave nativo. Si las secciones tienen animación de entrada al aparecer, llama también a `__asentar(sel, 'visible')`: si no, su subida se cruza con el scroll y parece un temblor.
- `deslizar(page, rec, t, dur, sel, toExpr, y, x0, x1)`: mueve un carrusel horizontal hasta una posición exacta del imán. Calcula `toExpr` con la geometría real del carrusel, como `el.children[1].offsetLeft - el.children[0].offsetLeft`.
- `arrastrarDedo(page, cdp, rec, t0, dur, a, b)`: eventos táctiles reales por CDP (`Input.dispatchTouchEvent`). Es para portadas que reaccionan al dedo.
- `arrastrarPuntero(page, rec, t0, dur, a, b, alSoltar)`: arrastrar y soltar con el ratón, para llaves o sliders. Al terminar mueve el ratón a (1,1).
- `centro(page, sel)`: el centro de un elemento en pantalla, para tocarlo.

## 5. Videos de la página (flyers, tráileres)

Para que el momento expresivo de un video ocurra en pantalla:

1. Descarga el video y analízalo con `analizar_video.py video.mp4 --partes N --hoja hoja.png`. Así sabes cuándo pasa algo.
2. En el guion, antes de grabar:
   - activa `window.__rateLibre = true`;
   - neutraliza el IntersectionObserver de la web que pausa o reanuda ese video: envuelve el callback con una bandera, como `window.__flyerManual`.
3. `guiarVideo(page, rec, '#flyer video', planLineal(T0, 1.15, 0), desde, hasta, registro)` lo mantiene en el segundo planeado: cada fotograma corrige la deriva (`rate + 1.5·error`). Guarda `registro` y revisa que el desfase medio sea de unas centésimas.
4. Un tráiler debe empezar en su parte expresiva: pon `currentTime` antes del toque de reproducir.

## 6. Parches de grabación (siempre declarados en el informe)

En la plantilla hay tres tipos:

- `PARCHES_HTML`: reemplazos de texto en el HTML servido. Sirven para subir un tope de densidad de un lienzo o para fijar un contenido aleatorio con una cola elegida (en Cuaderno Azul, `window.__versosCola`). Si el texto buscado no aparece, la plantilla avisa.
- `RECURSOS_HD`: sirve un archivo local en lugar de un recurso, como un logo redibujado con `logo_hd.py`.
- `CSS_GRABACION`: reglas de CSS solo para la grabación, como el padding que libera una etiqueta tapada.

Busca candidatos a parche así: `grep -n "devicePixelRatio" index.html`, compara el tamaño natural de las imágenes con su tamaño mostrado × 3, y revisa a mano si algún elemento queda tapado.

## 7. Montaje, color y máster (`montaje.py`)

- **Planos:** cada uno es un MKV H.264 sin pérdida en yuv444p (BT.601 tv). Se recortan en `[inicio, fin]` según los cortes.
- **Transiciones:** `trans.py` hace un parallax de 0,5 s centrado en el compás: la imagen que sale se desplaza un 30 % y se oscurece, y la que entra se desliza encima. El montaje compone en `gbrp` (RGB) para no perder color en cada paso.
- **Final:** fundido al color de marca en 0,7 s. El audio se funde en 1,8 s.
- **Máster:** FFV1 en gbrp con audio PCM. Todas las entregas salen de aquí:
  - normal: CRF 18 y AAC 192k;
  - HQ: CRF 12 y AAC 320k.

  Las dos se convierten a BT.709 tv yuv420p con las etiquetas de color correctas.
- **Al leer el MKV hay que usar `setpts=N/30/TB`.** Matroska guarda las marcas de tiempo en ms y, sin esto, hay fotogramas duplicados o perdidos (un microtirón). Esto ya está en `montaje.py` y en `horizontal.py`.
- **Un video de flyer en smpte170m** (BT.601) se lee con `in_color_matrix=bt601`. Si no, sus colores se corren.

## 8. Problemas conocidos y su arreglo

| Síntoma | Causa | Arreglo |
|---|---|---|
| En el fotograma 0 se ve un verso o estado viejo | Quedó del plano anterior | Limpia el estado (quita la clase `.visible`) antes de `record` y regraba ese plano con `ONLY=c1` |
| El carrusel «salta» al soltar | Terminó entre dos posiciones del imán | Usa `deslizar` hasta la posición exacta |
| La sección tiembla al llegar | Su animación de entrada se cruza con el scroll | Usa `__asentar` antes del desplazamiento |
| Imagen pálida o lupa después de arrastrar | Quedó un `:hover` pegado | Mueve el ratón a (1,1); `arrastrarPuntero` ya lo hace |
| El video de la página no arranca en móvil | Un IntersectionObserver con umbral alto sobre un elemento recortado | Neutraliza el observador y usa `guiarVideo`; anótalo como arreglo para la web |
| La velocidad del video vuelve sola a 1/K | El reloj dilatado la repone | `window.__rateLibre = true` |
| Logo o letras borrosos | PNG pequeño o tope de densidad 2 en un lienzo | `logo_hd.py` y `RECURSOS_HD`; parche de densidad |
| La plantilla genera código duplicado | Un `index()` encontró una coincidencia anterior | Busca anclas únicas, como `"\n(async () => {"` |
| PSNR bajo en pocos fotogramas del HQ | Marcas de tiempo en ms del MKV | `setpts=N/30/TB`; luego verifica la alineación |
