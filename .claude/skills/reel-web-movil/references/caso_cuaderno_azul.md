# Caso de referencia: Reel de cuadernoazul.com (diciembre 2026)

Es el primer Reel hecho con este método. Úsalo como ejemplo de lo que la persona aprobó. Los guiones completos están en el repositorio CuadernoAzulWeb:

- `tools/reel/rodaje5.js` y `editar5.py`: grabación y montaje;
- `master5.py` y `horizontal.py`: máster y versión horizontal;
- `docs/reel/2026-12-05_informe_reel_final.md`: el informe.

## Línea de tiempo final (46,467 s, 1394 fotogramas)

| Tramo | Tiempo | Qué se ve |
|---|---|---|
| Portada | 0,0 – 5,1 s | El dedo se arrastra tres veces lejos del logo y aparecen tres versos elegidos (no el 44) |
| Clic | 5,13 s | Toque al logo con el último timbre de la canción; aparece un cuarto verso. La melodía entra en 5,26 s |
| A → P | 7,3 – 9,4 s | Baja suave de un compás hasta la Preventa |
| P. Preventa | 9,4 – 19,9 s | Un compás por lámina del flyer: libro abierto, «Preventa» con lluvia de letras, cita y S/ 66 (dos compases). El flyer va a 1,15× |
| D. Dispositivo | 19,9 – 30,3 s | La llave se arrastra al candado y se escribe el verso 44/100. Se corta 1,4 s después |
| E. Escena | 30,3 – 36,6 s | Videos del recital; la fila se desliza dos veces hasta posiciones exactas del imán |
| I. Ilustración | 36,6 – 40,8 s | Desde la capitular hasta las pestañas; toque en la A |
| J. Juego | 40,8 – 46,5 s | El tráiler desde su cierre («¿Serás tú?», cuadernoazul.com/juega); fundido al azul #39499c |

- **Canción:** «Directorio KÑW». Pulso 0,522 s (115 BPM), compás 2,088 s, B0 = 5,256 s.
- **Cortes:** en los compases 7, 12, 15 y 17, con parallax de 0,5 s. De la portada a la Preventa no hay corte: se baja dentro del mismo plano.

## Cómo llegó hasta ahí (cada corrección es una regla)

1. **v1 tenía textos encima y pasos de WhatsApp.** La persona dijo: «Está feo… Debe ser misterioso». Desde entonces no hay textos ni WhatsApp.
2. **Dictó el orden y el énfasis:** quedarse en la Preventa; la llave y el candado son lo más largo, luego YouTube, las ilustraciones y el juego. También pidió quitar el libro 3D repetido. Regla: lo más propio, más largo; nada repetido.
3. **Mandó capturas con tiempos:**
   - centrar la Preventa (había blanco abajo);
   - quitar los segundos 24–30 (plano quieto);
   - quitar la sacudida al inicio;
   - transiciones parallax;
   - montar todo sobre la canción, con el clic del logo en el último timbre y la melodía entrando con la web real.
4. **«No aparecen los versos que salían con las letras… la pantalla tiene que ser muy nítida… no se notan las caídas de las letras… una transición no es suave… evalúa cada cosa y haz un informe con la heurística».** Se añadieron:
   - el dedo que revela versos en la intro;
   - el logo HD y el lienzo a 3×;
   - el flyer guiado para que la lluvia de letras se vea;
   - el carrusel con imán exacto;
   - el informe heurístico.
5. **«Te sale un verso y es el mismo que el 44… que al inicio salgan al menos tres versos… que no se vea mucho la bolita… cada etapa de la preventa dura mucho… que dure unos 50».** Se hicieron estos cambios:
   - cola de versos elegidos;
   - aro de 28 px, fino;
   - un compás por lámina;
   - el corte de D 1,4 s después del verso;
   - total de 46,5 s.
6. **«Dámelo en alta calidad y también horizontal. Puedes usar las gráficas tamaño post».** Se hicieron el máster sin pérdida, el HQ con CRF 12 y la versión horizontal con dos láminas 4:5 del flyer a los lados, que entran con la melodía.
7. **Imagen para historias:** la primera versión estaba diseñada (fondo azul, marcos). La respuesta fue: «Quiero que se vea como la captura… no diseñado… el doble de pantallas y sin fondo azul». Se rehízo como hoja blanca de 5×4 fotogramas, sin nada más.

## Parches de grabación usados (declarados en el informe)

| Parche | Tipo | Por qué |
|---|---|---|
| `Math.min(devicePixelRatio, 2)` → `3` | HTML | Las letras del lienzo de la portada se veían suaves |
| Cola de versos en `versoEntrada` | HTML | Fijar versos elegidos y no repetir el 44 |
| `logo.png` → `logo_hd.png` (1360 px) | Recurso | El original de 170 px se veía borroso |
| `#seccion-p { padding-top: 96px }` en móvil | CSS | La etiqueta «PREVENTA» quedaba tapada por el flyer |
| IntersectionObserver del flyer neutralizado | Guion | La web no lo arranca en móvil (umbral 0,25 sobre una tira del 400 %) |

## Medidas útiles

- Flyer: tira de 2880×900 con 4 láminas de 720×900. La lluvia de letras ocurre entre los segundos 4 y 14 del video. En el horizontal se usaron recortes en x = 720 y x = 2160 a 1,159× desde 2,05 s.
- Carrusel de escena: posiciones del imán en 214 y 429 px.
- Desfase medido del flyer guiado: 0,01 s en promedio.
