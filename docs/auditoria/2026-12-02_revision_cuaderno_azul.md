# Cuaderno Azul · Revisión de la web y el juego

**Fecha:** 2 de diciembre de 2026 · **Rama:** `ccr-33ee4f1a-t46juy` · **Ejecutado por:** Claude Code (sesión en la nube)
**Objetivo:** auditoría de https://www.cuadernoazul.com/ según el encargo «Revisión Cuaderno Azul».

> **Estado de esta entrega:** **no se pudo abrir la web pública** desde el entorno de esta revisión (ver §2). Por tanto, **ningún hallazgo de este informe se ha observado hoy en la web real**. Todo lo que aparece como «hallazgo» procede de la inspección del 29/11/2026 y sigue **pendiente de reproducir**. Este informe entrega lo que sí pudo hacerse sin acceso: una herramienta de auditoría reproducible y probada, el plan de recomendaciones con criterios de aceptación y el guion de sesiones con personas.

---

## 1. Las tres mejoras de mayor impacto (hipótesis pendientes de confirmar)

Ordenadas según el criterio del encargo: primero lo que impide acceder a una obra o recuperar una pieza compartida.

| # | Mejora | Evidencia disponible | Cómo se confirma |
|---|---|---|---|
| 1 | **Enlace estable por obra y botón «Compartir esta obra»** | 29/11: al abrir Ilustración → A (Pancho Muñante, PE) la barra de direcciones seguía mostrando la portada. Si es así, ninguna obra se puede compartir ni recuperar. | `auditar.mjs`, prueba «Compartir»: letras A y M, recarga, sesión limpia y enlace inválido. Debe aparecer «Enlace estable: la sesión limpia muestra la misma ficha». |
| 2 | **Letras de la galería operables y con nombre; alt descriptivo por obra** | 29/11: en el árbol de accesibilidad las letras eran texto y la imagen se llamaba «Obra». Con teclado o lector de pantalla no se puede elegir obra ni saber cuál quedó abierta. | Árbol de accesibilidad y recorrido con Tab del script. Además, una prueba manual con NVDA o TalkBack. |
| 3 | **Separar los dos índices de letras** (secciones frente a obras) | 29/11: el lateral usa A = Archivo, I = Ilustración, y la galería usa las mismas letras para obras. La herramienta, al buscar «A» en una página que imita ese diseño, encontró la «A» del lateral en lugar de la de la galería: la misma ambigüedad que tendría una persona. | Capturas por sección y tareas 1 y 3 de las sesiones (§7). |

## 2. Retomar el trabajo: estado de partida

| Punto | Resultado |
|---|---|
| Repositorio `EsteEsElCorreoDeLaRevolucion/CuadernoAzulWeb` | **Vacío**: 0 commits, sin README, sin instrucciones, sin issues abiertas ni cambios locales. Creado el 06/09/2026. No hay código de la web ni del juego, ni trabajo previo que retomar o conservar. |
| Otros repositorios accesibles | `list_repos` solo devuelve este. En GitHub existen repositorios públicos con nombres parecidos (`holasoyfab/cuaderno-azul`, `holasoyfab/cuaderno-azul-oficial`, `JRRM21/cuaderno-azul`), pero **no consta que sean este proyecto** y quedan fuera del alcance autorizado. No se abrieron. |
| Web pública | **Bloqueada**. El proxy de red del entorno respondió `403 Forbidden (no rule or network setting allows this host)` para `www.cuadernoazul.com` y `cuadernoazul.com`. Un lector web externo devolvió `getaddrinfo ENOTFOUND www.cuadernoazul.com`. Se propuso un entorno que permitiera esos dos dominios y la propuesta fue rechazada. |
| Edición de referencia | `20.07.2026_Cuaderno Azul_interiores.pdf` no está en el repositorio ni se adjuntó. No se pudo cotejar el índice (Ñ) ni los versos. |

**Dato exacto que falta para continuar** (cualquiera de estos):
1. Acceso de red a `www.cuadernoazul.com` y `cuadernoazul.com`, más los dominios de CDN o vídeo que aparezcan en «Hosts contactados» del script; **o**
2. Ejecutar `tools/auditoria/auditar.mjs` en un equipo con acceso y añadir su carpeta de resultados a `docs/auditoria/`; **y** para el juego:
3. El código fuente de la web y el juego (repositorio o carpeta), o la confirmación de que el juego es la sección «D · Dispositivo» de la propia web;
4. El PDF de la edición vigente, para el cotejo editorial.

> Nota a verificar: el dominio `cuadernoazul.com` aparece en una lista pública de dominios caducados de noviembre de 2021 (`cirosantilli/expired-domain-names-by-day-2021`). No prueba nada sobre su estado actual, porque la inspección del 29/11/2026 lo abrió. Aun así, conviene confirmar que el dominio está renovado y que el DNS de `www` resuelve desde redes distintas, por el `ENOTFOUND` del lector externo.

## 3. Mapa de la web y del juego (según la inspección del 29/11, sin verificar hoy)

```
Portada (introducción: composición de letras + logotipo → verso)
└── Directorio lateral por letras
    ├── A · Archivo
    ├── P · Preventa              (precio y destino: sin verificar)
    ├── D · Dispositivo           «Acerca la llave al contenedor»  ← candidato a juego
    ├── M · Materia
    ├── R · Reconocimiento
    ├── E · Escena                (audiovisual; reproductor sin verificar)
    └── I · Ilustración
        └── Galería por letras A…Z (¿Ñ?) → ficha: ilustración + verso + artista (país)
Convocatoria: correo + «Presiona aquí»; cifras «+30 artistas» y «+300 artistas participaron»
Enlaces sociales: sin inventariar
```

**Relación juego ↔ poemario:** sin determinar. La única pieza interactiva observada es «D · Dispositivo». No consta si existe otro juego.

## 4. Cobertura

| Recorrido | Escritorio | Android real | Android emulado | iOS/Safari | Estado |
|---|---|---|---|---|---|
| Entrada / regreso | — | — | — | — | Pendiente (sin acceso) |
| Galería y compartir | — | — | — | — | Pendiente |
| Dispositivo / juego | — | — | — | — | Pendiente |
| Preventa | — | — | — | — | Pendiente |
| Escena (vídeo) | — | — | — | — | Pendiente |
| Accesibilidad / zoom / movimiento | — | — | — | — | Pendiente |
| Stickers de audio por WhatsApp | — | — | — | — | Pendiente. Requiere el archivo y un teléfono; no está claro que formen parte del sitio. |
| **Herramienta de auditoría** | ✔ con página local | — | ✔ con página local | — | **Probada** (§8) |

**Sesiones con personas:** ninguna realizada. El guion está listo (§7).

## 5. Estado de cada recomendación previa

| Recomendación | Estado | Evidencia hoy | Siguiente acción |
|---|---|---|---|
| Compartir una obra con enlace estable | **Pendiente de reproducir** | Ninguna nueva | Ejecutar el script (prueba «Compartir»); si se confirma, implementar la ruta `/ilustracion/<letra>[/<n>]` con `history.pushState` y respuesta a `popstate` |
| Distinguir los índices | Pendiente | Ninguna nueva. La ambigüedad se reprodujo en la página de prueba local, que es una hipótesis, no la web real. | Capturas por sección y tarea 1 de las sesiones |
| Operar y percibir la galería | Pendiente | Ninguna nueva | Script (árbol de accesibilidad, Tab) y prueba con lector de pantalla |
| Entrar o volver al directorio | Pendiente | Ninguna nueva | Script (capturas 0,5–10 s, perfil de movimiento reducido) |
| Entender la convocatoria | Pendiente | Ninguna nueva | Script (`presionaAqui.href`). Preguntar al equipo qué cuenta «+30» frente a «+300» **antes** de cambiar el texto. |
| Ñ ausente en la galería | Pendiente; **no clasificar como defecto** | El PDF no está disponible | Cotejar el catálogo con el índice de la edición vigente y preguntar por la intención editorial |

No hay recomendaciones «ya resueltas» ni «descartadas»: no hay código en el repositorio ni acceso al sitio para comprobarlo.

## 6. Tabla de hallazgos (plantilla con los hallazgos previos)

Prioridad: **P1** impide acceder a una obra o recuperar una pieza compartida; **P2** dificulta operar o entender; **P3** mejora.

| ID | Prior. | Hallazgo (29/11, sin reproducir) | Pasos para reproducir | Resultado esperado | Efecto | Propuesta |
|---|---|---|---|---|---|---|
| H1 | P1 | La URL no cambia al abrir una obra | Portada → I · Ilustración → A; mirar la barra de direcciones; abrir esa URL en una ventana privada | URL propia de la ficha; la ventana privada muestra la misma ilustración, verso y crédito | No se puede dedicar ni compartir una obra concreta | Ruta por ficha + botón «Compartir esta obra» (Web Share API en móvil, «Copiar enlace» en escritorio). El enlace debe saltarse la introducción o, como mínimo, terminar en la ficha. |
| H2 | P1 | Letras de la galería expuestas como texto, no como controles | Galería → Tab | Cada letra recibe foco, tiene rol de botón, pestaña o enlace y anuncia su estado (`aria-current` o `aria-selected`) | Sin teclado ni lector de pantalla no se puede elegir obra | Usar `<a href>` por ficha (resuelve también H1) con `aria-current="page"` |
| H3 | P2 | Imagen con alt «Obra» | Abrir cualquier ficha; inspeccionar el `alt` | `alt` que nombra al artista y describe la imagen; el verso, como texto real | El lector de pantalla no sabe qué obra está abierta | Campo `alt` por obra en el catálogo, redactado o validado por el autor o el artista |
| H4 | P2 | Dos índices de letras con significados distintos | Comparar la letra lateral «A» (Archivo) con la «A» de la galería | Encabezados distintos («Secciones» / «Obras por letra») y letra activa visible | Destino impredecible | Pestañas con nombre completo «I · Ilustración»; título «Obras por letra» sobre la galería |
| H5 | P2 | «Presiona aquí» sin destino explícito | Convocatoria → botón | Nombre que diga la acción («Escribir para participar», «Recibir los versos») | Duda antes de actuar | Renombrar tras confirmar el destino |
| H6 | P3 | «+30» y «+300 artistas» | Convocatoria | Cifras coherentes o explicadas | Confusión | Verificar con el equipo qué cuenta cada una |
| H7 | P3 | Introducción sin acceso directo observado | Cargar la portada | «Entrar al directorio» visible; con `prefers-reduced-motion` se reduce la animación; en visitas de regreso es más corta | Espera en cada visita | Añadir el control y respetar la preferencia |

Los hallazgos nuevos que produzca el script se añaden con el mismo formato a partir de H8.

## 7. Guion de sesiones exploratorias (listo para usar)

**Participantes (ronda 1, n = 6):** 2 lectores de poesía, 2 personas que comparten imágenes o frases a menudo, 2 ilustradores. Al menos 3 que no conozcan el proyecto. Al menos 3 en su propio teléfono Android.

**Apertura (2 min):** «Cuéntame la última vez que guardaste o compartiste algo que leíste o viste: qué era, cómo lo hiciste y a quién se lo mandaste».

**Consigna general:** piensa en voz alta. No explicar los índices ni la mecánica.

| # | Tarea | Qué observar | Registro |
|---|---|---|---|
| 1 | «Encuentra algo que te gustaría dedicarle a alguien». | ¿Toca el lateral o la galería? ¿Confunde las letras? | Resultado (sin ayuda / con ayuda / abandono) · primer gesto · punto de duda · cita textual |
| 2 | «Haz que otra persona pueda abrir exactamente esa pieza». | ¿Copia la URL, hace captura o comparte la portada? **Abrir en el teléfono del moderador** lo recibido y anotar qué aparece. | Ídem + qué apareció en el receptor |
| 3 | «Mira otra cosa y luego vuelve a lo que elegiste». | ¿Usa Atrás? ¿Recuerda la letra? | Ídem |
| 4 | «Encuentra el juego, explóralo y cuéntame cuándo sientes que algo cambió». | Ruta de entrada, primer gesto (tocar, arrastrar, esperar), primer avance, cómo decide salir | Ídem + tiempo hasta el primer gesto |
| 5 | (Solo ilustradores) «Te interesa participar. Averigua qué tendrías que hacer». | ¿Entiende «Presiona aquí»? ¿Sabe el siguiente paso? | Ídem |

**Cierre:** «¿Qué te llevarías de aquí? ¿Qué te hizo dudar?».
**Plantilla de registro:** una fila por persona y tarea, con las columnas *participante · perfil · dispositivo · tarea · resultado · primer gesto · punto de duda · cita*.

## 8. Comandos y resultados de ejecución

| Comando | Resultado |
|---|---|
| `git status`, `git log` | Rama sin commits; árbol vacío |
| `curl -sI https://www.cuadernoazul.com/` | `403 Forbidden (agent proxy: no rule or network setting allows this host)` |
| Lector web externo sobre `/`, `/robots.txt` y `/sitemap.xml` | `getaddrinfo ENOTFOUND www.cuadernoazul.com` |
| `node tools/auditoria/auditar.mjs http://localhost:8765/ …` con una página local que imita el comportamiento del 29/11 | Corre en los 4 perfiles sin errores. Detecta: «La URL no cambia al abrir la obra», letra `<span>` no enfocable y sin estado, `alt` «Obra», ausencia de «Compartir», consigna «Acerca la llave al contenedor», 404 en enlace inválido y destino del botón «Presiona aquí». |

Entorno de la prueba: Linux, Node v22.23.5, Playwright 1.63.0, Chromium 158 headless. El móvil fue emulación de Pixel 7; no hubo teléfono real.

## 9. Pendientes y siguiente acción

| Pendiente | Siguiente acción | Responsable sugerido |
|---|---|---|
| Acceso a la web | Permitir los dos dominios en el entorno, o ejecutar el script localmente y añadir los resultados a `docs/auditoria/` | Daniel |
| Código de la web y el juego | Indicar el repositorio o carpeta. Sin él no se pueden aplicar correcciones ni añadir pruebas de regresión. | Daniel |
| Partida jugable sin consultar el código (§3 del encargo) | Hacerla en cuanto haya acceso. El script deja capturas del arrastre de la llave dentro y fuera del contenedor y de los clics repetidos. | Claude Code / QA |
| Interrumpir y retomar (pestaña, giro, Atrás, recarga, silencio) | Manual en un Android real | QA |
| Preventa hasta antes de pagar; Escena (dos vídeos, fallo del medio) | Manual. El script inventaría formularios y medios sin enviar nada. | QA |
| Stickers de audio por WhatsApp | Pedir el archivo exacto y anotar formato, códec y duración. Probar por separado: archivo (se reproduce en local), sitio (se descarga bien) y WhatsApp (envío y recepción entre dos cuentas de prueba). | Daniel + QA |
| Cotejo editorial (Ñ, versos, créditos) | Adjuntar el PDF de la edición vigente | Daniel |
| Sesiones con personas | Reclutar 6 participantes y usar el guion del §7 | Equipo |

## 10. Comprobación final

| Pregunta | Recorrido probado | Resultado |
|---|---|---|
| ¿Se puede descubrir una obra, compartirla y abrir esa misma ficha desde otra sesión? | **Ninguno en la web real** (sin acceso). La herramienta que lo comprueba (prueba «Compartir»: letras A y M, recarga, sesión limpia) está lista y probada. | **Sin determinar.** La evidencia del 29/11 sugiere que **no**: la URL no cambiaba. |
| ¿Se puede entrar al juego, realizar su interacción principal, reconocer el resultado y volver al poemario? | **Ninguno** (sin acceso ni código del juego). | **Sin determinar.** |
