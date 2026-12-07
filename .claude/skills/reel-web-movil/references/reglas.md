# Reglas del Reel (condiciones, características y criterios de la usuaria)

Son las reglas que salieron del Reel de cuadernoazul.com y de cada ronda de comentarios. Valen para cualquier web nueva salvo que la persona pida otra cosa en ese pedido. El porqué va junto a cada regla para poder aplicarla con criterio en casos que no se parecen.

## 1. Seguridad y sesión (no negociables)

- **Sesión limpia:** navegador nuevo, sin cookies, sin cuentas y sin datos personales. No escribir nombres, correos ni teléfonos en ningún campo.
- **Detenerse antes de enviar información, crear un pedido o pagar.** Se puede *mostrar* un botón de compra, de reserva o de WhatsApp, pero no tocarlo si al tocarlo se envía algo o se sale de la web. Si el plan necesita ese toque, preguntar antes.
- **Si la reserva está cerrada, el enlace falla o la web no carga,** avisar a la persona con lo que se vio (captura o mensaje de error). No inventar el contenido ni simularlo.
- **Es la web real.** Los parches de grabación (ver §6) solo mejoran la nitidez o corrigen un defecto visual. No cambian textos, precios, fechas ni lo que la web ofrece, y todos se declaran en el informe.

## 2. Tono y contenido

- **Sin textos agregados encima del video:** ni títulos, ni subtítulos, ni flechas, ni «desliza», ni llamados a la acción. La persona lo pidió así: «No te pedí ningún texto sobre el vídeo. Está feo».
- **Sin instrucciones de WhatsApp** ni pasos de compra explicados.
- **Misterioso:** el video sugiere y no explica. Se muestra lo justo para que den ganas de entrar a la web. Si la web tiene un final enigmático (una pregunta, un logo, una URL dentro de una animación), úsalo como cierre.
- **La intro revela contenido con la interacción:** si la portada reacciona al dedo (versos, partículas, letras), el dedo recorre la pantalla y lo hace aparecer. Si el contenido sale al azar en la web, fíjalo durante la grabación para elegir piezas buenas, al menos tres y distintas entre sí.
- **No repetir:** ningún contenido debe salir dos veces (en Cuaderno Azul, el verso de la intro coincidió con el verso 44 de la llave y hubo que cambiarlo). Tampoco se repite una animación (el libro 3D salía dos veces y se quitó uno).
- **El orden lo decide la persona** cuando lo dicta («primero la llave y el candado, luego YouTube…»). Si no lo dice, sigue el orden de la web y deja más tiempo a lo que es más propio y llamativo.

## 3. Ritmo y duración

- **Duración:** unos 45–50 s. Nunca más de 59 s. Si la persona da una duración, esa manda.
- **Un compás por etapa:** cada lámina, slide o estado dura un compás de la canción (unos 2 s), salvo el dato clave (precio, fecha), que puede durar dos.
- **Cortar poco después de que termina la acción:** de 1 a 1,5 s después de que se completa (se escribe el verso, se abre la caja, aparece el resultado). Quedarse quieto 3 s en un plano ya resuelto se siente lento.
- **No quedarse en momentos estáticos:** si una sección no se mueve sola, muévela (desplazamiento, deslizamiento, toque) o córtala.
- **Lo más importante, lo más largo:** la interacción más propia de la web (en Cuaderno Azul, la llave y el candado) recibe más tiempo que el resto.

## 4. Encuadre y movimiento

- **Bloques centrados en la pantalla, sin franjas blancas vacías.** Si la sección es más baja que la pantalla, céntrala. Si una etiqueta queda tapada, corrígelo con CSS de grabación (§6).
- **Cada sección empieza en su título o capitular,** no a mitad de un bloque anterior.
- **Aro del dedo sutil:** 28 px, línea fina y semitransparente. Debe notarse el gesto sin distraer.
- **Desplazamientos suaves y sin temblor:** cada fotograma se calcula según su instante exacto (curva seno). No hay sacudidas al empezar ni rebotes arriba y abajo.
- **Carruseles:** el deslizamiento termina justo donde se detendría el imán de desplazamiento (scroll-snap). Así no hay corrección brusca al soltar.
- **Después de arrastrar, mover el puntero fuera** (`mouse.move(1,1)`). Si no, quedan estados de hover pegados.
- **Las animaciones propias de la web deben verse en su momento expresivo:** si un video de flyer tiene la lluvia de letras entre los segundos 4 y 14, se guía para que esa lluvia ocurra mientras está en pantalla. Un tráiler empieza en su momento expresivo, no en una pantalla negra de título.
- **Cortes entre secciones lejanas:** transición parallax de 0,5 s centrada en un compás. La dirección sigue el orden de la web: si la siguiente está más abajo, `up`; si está más arriba, `down`.

## 5. Música

- **Si la persona da una canción, el Reel se monta sobre ella.** Analízala con `analizar_audio.py` y escúchala alrededor de B0.
- **El toque clave cae en el cue musical:** en Cuaderno Azul, el clic en el logo llega con el último timbre (5,13 s) y la melodía entra justo cuando aparece la web (5,26 s).
- **Todos los cortes caen en compases.** El final se funde al color de marca en 0,7 s y el audio se funde en 1,8 s.
- Si no hay canción, preguntar si se quiere una o si va sin música. No elegir música por cuenta propia.

## 6. Nitidez y parches de grabación

- **Logo nítido:** si el logo es un PNG pequeño que el teléfono amplía (por ejemplo, 170 px mostrados a 220 px en 3×), redibújalo con `logo_hd.py` y sírvelo durante la grabación.
- **Lienzos a densidad real:** busca topes como `Math.min(devicePixelRatio, 2)` y súbelos a 3 durante la grabación.
- **Cada parche va al informe** con el arreglo recomendado para la web real. El video no debe mostrar algo que la web no tenga.

## 7. Entregas (todas, salvo que pida menos)

1. **Reel vertical** 1080×1920, H.264 High yuv420p, BT.709, 30 fps constantes (CFR), `faststart`, CRF 18, AAC 192k a 48 kHz.
2. **Reel vertical HQ:** CRF 12 y AAC 320k, hecho desde el máster sin pérdida (no se recodifica el MP4).
3. **Horizontal 1920×1080:** el Reel al centro como una pantalla y, a los lados, las gráficas tamaño post de la web o la marca (animadas si existen en video), que entran con la melodía. Se hace con `horizontal.py`.
4. **Imagen para historias:** hoja de 5×4 fotogramas en orden, con fondo blanco, sin diseño, como una captura de la línea de tiempo. Se hace con `hoja_historia.py`. La persona lo pidió así: «que se vea como una captura, no diseñado… sin fondo azul».
5. **Informe** en español sencillo: línea de tiempo, hallazgos con qué se veía, por qué pasaba y cómo queda ahora, una revisión heurística de la web, los arreglos recomendados para la web y los datos técnicos. Sigue `informe_plantilla.md`.

## 8. Comunicación

- Todo en español, claro y sin jerga. Al entregar, da la ruta y la **duración exacta verificada con ffprobe**.
- Las correcciones suelen llegar con capturas del teléfono que muestran el tiempo del reproductor. Ubica el instante en el máster, mira esos fotogramas y responde punto por punto.
- Si un pedido choca con una regla (por ejemplo, tocar «Comprar»), dilo y propone una alternativa (mostrar el botón sin tocarlo).
