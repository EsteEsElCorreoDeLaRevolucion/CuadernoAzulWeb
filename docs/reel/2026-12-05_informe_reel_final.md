# Reel «Cuaderno Azul» — informe de revisión (versión final, 59 s)

Revisé el video plano por plano y la página que muestra (www.cuadernoazul.com en un teléfono de 360 × 640). Para cada punto indico qué se veía, por qué pasaba y cómo queda ahora. Al final hay una lista de arreglos para la web: el video los aplica solo durante la grabación, pero la página real todavía los necesita.

## Ritmo y música

| Tramo | Tiempo | Qué se ve |
|---|---|---|
| Portada | 0,0 – 5,1 s | Letras de fondo; el dedo recorre la pantalla y aparecen versos. Suenan los dos timbres. |
| Clic | 5,13 s | Toque en el logo justo al terminar el último timbre; la melodía entra en 5,26 s. |
| A → P | 7,3 – 9,4 s | Baja suave (un compás) hasta la Preventa. |
| P. Preventa | 9,4 – 30,3 s | El libro se abre → «Preventa» con la lluvia de letras → cita de Verástegui → S/ 66 (las letras se acumulan y luego caen hasta dejar el precio limpio). |
| D. Dispositivo | 30,3 – 42,8 s | La llave va al contenedor y se escribe el verso 44/100. |
| E. Escena | 42,8 – 49,1 s | Videos del recital; la fila se desliza dos veces. |
| I. Ilustración | 49,1 – 53,3 s | Desde la capitular baja a las pestañas y toca la A (Pancho Muñante). |
| J. Juego | 53,3 – 59,0 s | El tráiler en su cierre: «¿Serás tú?» y cuadernoazul.com/juega. Fundido al azul de la marca. |

Todos los cortes son transiciones parallax de medio segundo, centradas en un compás de *Directorio KÑW* (compás de 2,088 s desde 5,256 s).

## Hallazgos y correcciones

### 1. Portada: no aparecían los versos
- **Qué pasaba:** la web solo muestra un verso cuando el dedo (o el cursor) se mueve sobre la portada. En la versión anterior no había ningún toque antes del clic, así que solo se veían letras al azar.
- **Ahora:** el dedo se arrastra dos veces (arriba y abajo), lejos del logo, y aparecen dos versos que se leen completos. El toque al logo deja un tercer verso, que se va con la portada. Los versos los elige la web al azar. En esta toma salieron:
  - «Ahora que ya pasó la tormenta: ¿Quién me devolverá ese aire fresco?», el mismo verso 44 que luego escribe la llave, así que funciona como un adelanto;
  - «Sembrar sueños / gota a gota / en el fondo del mar»;
  - «Este libro te mira cuando dejas de leerlo».

### 2. Portada: logo y letras borrosos
- **Logo:** el archivo `logo.png` mide 170 × 171 px y se muestra a 220 px. En un teléfono de densidad 3× eso equivale a ampliarlo casi 4 veces, y por eso se ve borroso. Lo redibujé a 1360 × 1368 px, con bordes limpios y los colores originales (`entregas/logo_hd.png`), y es el que aparece en el video.
- **Letras de fondo:** el lienzo de letras limita la densidad a 2× (`Math.min(devicePixelRatio, 2)`). En pantallas 3× se ve suave. En la grabación lo subí a 3×.

### 3. Preventa: la lluvia de letras casi no se veía
- **Qué pasaba:** el video del flyer dura 60 s. Las letras llueven entre los segundos 4 y 14, luego quedan casi quietas hasta el 44, y entre el 44 y el 51 caen hasta dejar la lámina limpia. En la versión anterior se llegaba a S/ 66 cuando las letras ya estaban quietas.
- **Ahora:** el video sigue un guion sincronizado con la música:
  - el libro se abre al llegar;
  - la lluvia ocurre sobre «Preventa» y sobre la cita;
  - en S/ 66 la acumulación se acelera (unas 11 veces, con aceleración y frenado suaves);
  - la caída final va al doble de velocidad y termina con el precio limpio antes del corte.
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
- **Verso de la llave:** 44/100, «Ahora que ya pasó / la tormenta: / ¿Quién / me devolverá / ese aire fresco?». La llave y el verso son la misma toma que aprobaste en la versión anterior.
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
- Duración: 59,0 s.
- Guiones: `tools/reel/rodaje4.js` (grabación) y `tools/reel/editar4.py` (montaje).
