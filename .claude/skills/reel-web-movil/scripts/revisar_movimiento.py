#!/usr/bin/env python3
"""Control de calidad del movimiento, fotograma a fotograma.

Uso: python3 revisar_movimiento.py video.mp4 [nombre:inicio-fin ...]
  ej.: python3 revisar_movimiento.py Reel.mp4 scroll:7.4-9.4 carrusel:11.55-12.3

- Para cada ventana donde DEBE haber movimiento (desplazamiento, deslizamiento, arrastre) cuenta los
  fotogramas sin cambio. Uno quieto al principio o al final (velocidad cero) es normal; en medio es un tirón.
- Lista los picos aislados: un fotograma que cambia mucho más que sus vecinos (salto, corrección del imán
  de scroll, fotograma repetido y luego saltado). Algunos son legítimos (un toque, un cambio de imagen,
  un parpadeo propio de la web): revisar cada uno mirando esos fotogramas.
"""
import subprocess, sys
import numpy as np

f = sys.argv[1]
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-vf', 'scale=180:320,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
d = np.frombuffer(raw, np.uint8); F = 180 * 320; n = len(d) // F
v = d[:n * F].reshape(n, 320, 180).astype(np.int16)
df = np.abs(np.diff(v, axis=0)).mean((1, 2))
print(f'{n} fotogramas ({n / 30:.2f} s a 30 fps)')
for arg in sys.argv[2:]:
    nombre, rango = arg.split(':'); a, b = map(float, rango.split('-'))
    s = df[int(a * 30):int(b * 30)]
    quietos = [round((int(a * 30) + i) / 30, 2) for i, x in enumerate(s) if x < 0.05]
    print(f'{nombre:<12} {len(s)} fotogramas · sin cambio: {len(quietos)} {quietos if quietos else ""} · min {s.min():.2f} max {s.max():.2f}')
picos = [(round(i / 30, 2), round(float(x), 1)) for i, x in enumerate(df)
         if x > 4 and x > 3 * max(float(np.median(df[max(0, i - 5):i + 6])), 0.5)]
print('picos aislados (s, intensidad):', picos if picos else 'ninguno')
