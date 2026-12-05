# Reel «Cuaderno Azul» — informe de revisión (versión final, 46,5 s)

Revisé el video plano por plano y la página que muestra (www.cuadernoazul.com en un teléfono de 360 × 640). Para cada punto indico qué se veía, por qué pasaba y cómo queda ahora. Al final hay una lista de arreglos para la web: el video los aplica solo durante la grabación, pero la página real todavía los necesita.

## Ritmo y música

| Tramo | Tiempo | Qué se ve |
|---|---|---|
| Portada | 0,0 – 5,1 s | El dedo recorre la pantalla y aparecen versos: «Este libro te mira cuando dejas de leerlo», «Soy una gota / y la muerte / es un océano / sé que me está esperando» y «La espera de tu voz lo resuelve todo» (con el último timbre). |
| Clic | 5,13 s | Toque en el logo al terminar el último timbre. Aparece «Al leer este verso, lo olvidarás todo» y la portada se va. La melodía entra en 5,26 s. |
| A → P | 7,3 – 9,4 s | Baja suave (un compás) hasta la Preventa. |
| P. Preventa | 9,4 – 19,9 s | Un compás por lámina: el libro abierto, «Preventa» con la lluvia de letras, la cita de Verástegui y S/ 66 (dos compases), siempre con letras cayendo. |
| D. Dispositivo | 19,9 – 30,3 s | La llave va al contenedor y se escribe el verso 44/100. El corte llega 1,4 s después de que el verso termina. |
| E. Escena | 30,3 – 36,6 s | Videos del recital; la fila se desliza dos veces. |
| I. Ilustración | 36,6 – 40,8 s | Desde la capitular baja a las pestañas y toca la A (Pancho Muñante). |
| J. Juego | 40,8 – 46,5 s | El tráiler en su cierre: «¿Serás tú?» y cuadernoazul.com/juega. Fundido al azul de la marca. |

Todos los cortes son transiciones parallax de medio segundo, centradas en un compás de *Directorio KÑW* (compás de 2,088 s desde 5,256 s).

## Cambios de la última revisión

- **Versos de la portada:** antes salían al azar y el primero coincidió con el 44. Ahora son cuatro versos elegidos y distintos del 44, que solo aparece en la llave.
- **Aro del dedo:** más pequeño (28 px), de línea fina y semitransparente, para que no distraiga.
- **Preventa más ágil:** un compás por lámina, con S/ 66 en dos compases. La lluvia de letras va a 1,15× y se ve en las tres láminas azules. Se quitaron la acumulación acelerada y la caída final.
- **D. Dispositivo:** el corte llega poco después de que se escribe el verso (antes quedaba 3,3 s quieto).
- **Duración total:** 46,5 s.

## Hallazgos y correcciones

### 1. Portada: no aparecían los versos
- **Qué pasaba:** la web solo muestra un verso cuando el dedo (o el cursor) se mueve sobre la portada. En la versión anterior no había ningún toque antes del clic, así que solo se veían letras al azar.
- **Ahora:** el dedo se arrastra tres veces, lejos del logo, y el toque al logo deja un cuarto verso. Los cuatro están elegidos (en la web salen al azar) y ninguno repite el 44.

### 2. Portada: logo y letras borrosos
- **Logo:** el archivo `logo.png` mide 170 × 171 px y se muestra a 220 px. En un teléfono de densidad 3× eso equivale a ampliarlo casi 4 veces, y por eso se ve borroso. Lo redibujé a 1360 × 1368 px, con bordes limpios y los colores originales (`entregas/logo_hd.png`), y es el que aparece en el video.
- **Letras de fondo:** el lienzo de letras limita la densidad a 2× (`Math.min(devicePixelRatio, 2)`). En pantallas 3× se ve suave. En la grabación lo subí a 3×.

### 3. Preventa: la lluvia de letras casi no se veía
- **Qué pasaba:** el video del flyer dura 60 s. Las letras llueven entre los segundos 4 y 14 y después casi no se mueven. En la primera versión se llegaba a las láminas azules cuando la lluvia ya había terminado.
- **Ahora:** el video empieza al bajar a la Preventa y avanza a 1,15×. La lluvia cae sobre «Preventa», sobre la cita y sobre S/ 66, cada una durante un compás.
- **Precisión:** el desfase medido entre lo planeado y lo grabado es de 0,01 s en promedio.

### 4. Preventa: la etiqueta «PREVENTA» se veía cortada
- **Qué pasaba:** en móvil, el flyer empieza 8 px por encima del final de la etiqueta. La etiqueta queda delante, pero es azul sobre el azul del flyer, así que su mitad inferior desaparece.
- **Ahora:** en la grabación el contenido de P baja hasta 96 px desde el borde superior. La etiqueta queda libre y el bloque sigue centrado, sin el blanco de abajo.

### 5. Escena: la fila de videos «saltaba»
- **Qué pasaba:** al soltar el deslizamiento, la fila quedaba entre dos videos y el imán de desplazamiento (`scroll-snap`) la corregía de golpe hacia un lado.
- **Ahora:** cada deslizamiento termina exactamente donde el imán se detendría (214 px y 429 px), así que no hay corrección. Son dos pasos suaves, con el dedo visible.

### 6. Ilustración: el plano empezaba cortado
- **Qué pasaba:** en la versión anterior arriba se veía el final de la convocatoria («PRESIONA AQUÍ»), sin la capitular.
- **Ahora:** empieza en «I. Ilustración», baja hasta las pestañas y toca la A.

### 7. Juego: el tráiler empezaba en negro
- **Qué pasaba:** los primeros 3 s del tráiler son el título «4:30 AM» sobre negro, que en un plano corto no dice nada.
- **Ahora:** el toque reproduce el tráiler desde su cierre («¿Serás tú?» y el logo con cuadernoazul.com/juega). Es un final misterioso que sale de la propia web, sin textos agregados.

### 8. Otros puntos que se mantienen
- **Sin textos agregados ni WhatsApp.** El botón «Reservar ejemplar» se ve, pero no se toca.
- **Verso de la llave:** 44/100, «Ahora que ya pasó / la tormenta: / ¿Quién / me devolverá / ese aire fresco?».
- **Desplazamientos:** cada fotograma se toma en su instante exacto, así que no hay temblor. Revisé el video final fotograma a fotograma: ningún desplazamiento ni deslizamiento tiene un fotograma congelado ni un salto aislado. Los únicos saltos aislados son el parpadeo de las letras de la portada (cada 0,65 s, como en la web), el clic y el cambio de imagen de las pestañas.

## Arreglos recomendados para la web

1. **Flyer que no arranca en móvil.** El IntersectionObserver del flyer usa `threshold: 0.25`, pero en móvil solo se ve un cuarto del video (la tira mide el 400 %), así que la proporción nunca supera ese 25 % y el video se queda en el primer fotograma. Bajarlo a `0.2`, o observar `.flyer-pista` en lugar del `<video>`.
2. **Etiqueta «PREVENTA».** En `@media (max-width: 760px)`, añadir `#seccion-p { justify-content: flex-start; padding-top: 96px; padding-bottom: 0; }`, o dar a `.chapter-mark` un fondo blanco.
3. **Logo.** Reemplazar `logo.png` por `entregas/logo_hd.png`, o mejor por una versión SVG.
4. **Letras de la portada.** Cambiar `Math.min(window.devicePixelRatio || 1, 2)` por `3`. El costo es bajo: el lienzo se redibuja cada 650 ms.
5. **Tráiler.** Al tocar la portada del tráiler aparecen los controles nativos del navegador (0:00 / 0:58) sobre la imagen. Si se prefiere una imagen más limpia, se pueden ocultar hasta que el usuario toque el video.

## Datos técnicos de la entrega

- `entregas/Cuaderno_Azul_Como_reservar_Reel.mp4`: 1080 × 1920, H.264 High, yuv420p, BT.709, 30 fps constantes, CRF 18, `faststart`.
- Audio: AAC 192 kb/s, 48 kHz, estéreo.
- Duración: 46,467 s.
- Guiones: `tools/reel/rodaje5.js` (grabación) y `tools/reel/editar5.py` (montaje).
