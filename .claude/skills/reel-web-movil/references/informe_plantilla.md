# Plantilla del informe

Va en el repositorio de la web (`docs/reel/AAAA-MM-DD_informe_reel.md`) o junto a las entregas. Está en español sencillo, para alguien que no programa. Cada hallazgo dice **qué se veía, por qué pasaba y cómo queda ahora**. Usa estos encabezados:

```markdown
# Reel «<Nombre>» — informe de revisión (<versión>, <duración> s)

<Una o dos frases: qué se revisó (el video plano por plano y la web en un teléfono de 360 × 640) y que al final
hay arreglos para la web, porque el video los aplica solo durante la grabación.>

## Ritmo y música

| Tramo | Tiempo | Qué se ve |
|---|---|---|
| ... | 0,0 – 5,1 s | ... |

Todos los cortes son transiciones parallax de medio segundo, centradas en un compás de *<canción>*
(compás de <x> s desde <B0> s).

## Cambios de esta revisión        ← solo desde la segunda versión
- **<Punto pedido>:** antes… ahora…

## Hallazgos y correcciones
### 1. <Sección>: <problema en palabras simples>
- **Qué pasaba:** …(con la causa técnica explicada sin jerga: «el archivo mide 170 px y se muestra a 220 px…»)
- **Ahora:** …

## Revisión heurística de la web     ← en la primera versión; después, solo si cambia algo
<Mira la web con las 10 heurísticas de Nielsen, pero escribe solo las que tengan un hallazgo concreto en móvil:
visibilidad del estado (¿se nota que algo carga o se activa?), lenguaje del usuario,
control (¿se puede volver o saltar la intro?), consistencia, prevención de errores, reconocimiento
(¿se entiende qué es tocable?), eficiencia (¿cuántos toques hasta reservar?), estética y legibilidad
(contraste, tamaños, nitidez), recuperación de errores y ayuda. Cada punto lleva dónde, qué se observó y su gravedad
(alta, media o baja).>

## Arreglos recomendados para la web
1. **<Problema>.** <Cambio exacto: archivo, selector o regla de CSS o JS> (corresponde a cada parche de grabación).

## Datos técnicos de la entrega
- `<ruta>.mp4`: 1080 × 1920, H.264 High, yuv420p, BT.709, 30 fps constantes, CRF 18, `faststart`.
- Audio: AAC 192 kb/s, 48 kHz, estéreo. Duración: <ffprobe> s.
- HQ, horizontal e imagen de historias: rutas y características.
- Guiones: rutas de rodaje y montaje.
```

Reglas del informe:

- Escribe en el mismo idioma de la persona (español), con números en formato español (46,5 s).
- No incluyas datos personales ni capturas de formularios llenados (no se llenan).
- Si la reserva estaba cerrada o un enlace falló, dilo al principio.
- **Cada parche de grabación aparece dos veces:** en su hallazgo y en los arreglos recomendados.
