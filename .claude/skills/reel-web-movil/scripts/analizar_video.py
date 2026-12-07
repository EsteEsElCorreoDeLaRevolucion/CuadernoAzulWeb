#!/usr/bin/env python3
"""Línea de tiempo de una animación de la web (videos de flyer, loops, tráileres): ¿cuándo pasa algo?

Uso: python3 analizar_video.py video.mp4 [--partes N] [--hoja salida.png]

- Divide el ancho en N partes iguales (p.ej. 4 para una tira de 4 láminas) y mide, cada 0,5 s,
  cuánto cambia la imagen en cada parte (0 = quieto; >10 = mucho movimiento).
- Con --hoja guarda una hoja de contacto (1 fotograma por segundo, con tiempo) para ver qué ocurre.
Sirve para que los momentos expresivos (letras que caen, un libro que se abre, el cierre de un tráiler)
ocurran mientras están en pantalla, en vez de llegar a una animación ya quieta.
"""
import subprocess, sys
import numpy as np

f = sys.argv[1]
n = int(sys.argv[sys.argv.index('--partes') + 1]) if '--partes' in sys.argv else 1
hoja = sys.argv[sys.argv.index('--hoja') + 1] if '--hoja' in sys.argv else None
W, Hh = 96 * n, 96
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-vf', f'fps=4,scale={W}:{Hh},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
v = np.frombuffer(raw, np.uint8)
k = len(v) // (W * Hh); v = v[:k * W * Hh].reshape(k, Hh, W).astype(float)
print(f'{k / 4:.1f} s analizados · movimiento por 0,5 s (columnas = partes 1..{n})')
for p in range(n):
    m = np.abs(np.diff(v[:, :, p * 96:(p + 1) * 96], axis=0)).mean((1, 2))
    m2 = m[: len(m) // 2 * 2].reshape(-1, 2).mean(1)
    tramos, ini = [], None
    for i, x in enumerate(m2):
        if x > 3 and ini is None: ini = i
        if x <= 3 and ini is not None: tramos.append((ini / 2, i / 2)); ini = None
    if ini is not None: tramos.append((ini / 2, len(m2) / 2))
    print(f'parte {p + 1}: ' + ' '.join(f'{int(round(x))}' for x in m2))
    print(f'         con movimiento: ' + (', '.join(f'{a:.1f}–{b:.1f} s' for a, b in tramos) or 'nunca'))
if hoja:
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f, '-vf',
                    "fps=1,scale=360:-2,drawtext=text='%{pts\\:hms}':fontcolor=red:fontsize=18:x=6:y=6,tile=6x10",
                    '-frames:v', '1', hoja], check=True)
    print('hoja:', hoja)
