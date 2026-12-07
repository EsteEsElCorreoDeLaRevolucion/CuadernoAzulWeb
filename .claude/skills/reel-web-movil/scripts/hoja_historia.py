#!/usr/bin/env python3
"""Imagen para historias (1080×1920) con aspecto de captura de una hoja de fotogramas: fondo blanco,
sin sombras ni bordes ni textos, fotogramas a intervalos regulares en orden temporal.

Uso: python3 hoja_historia.py master.mkv salida.png --cortes 19.87,30.31 [--columnas 5 --filas 4]

Evita caer en mitad de una transición (±0,3 s de cada corte): si un instante cae ahí, se corre.
Un fotograma a medio desplazamiento entre secciones está bien: le da el aire de captura real.
"""
import os, subprocess, sys, tempfile
from PIL import Image

src, out = sys.argv[1], sys.argv[2]
arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
cortes = [float(x) for x in arg('--cortes', '').split(',') if x]
C, R = int(arg('--columnas', 5)), int(arg('--filas', 4))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout)
N = C * R; paso = (dur - 1.6) / (N - 1)
ts = []
for i in range(N):
    t = 0.8 + i * paso
    for c in cortes:
        if abs(t - c) < 0.3: t = c + 0.4 if t >= c else c - 0.4
    ts.append(min(t, dur - 0.8))
W, H, G, M = 1080, 1920, 6, 6
FW = (W - 2 * M - (C - 1) * G) // C; FH = round(FW * 16 / 9)
x0 = (W - (C * FW + (C - 1) * G)) // 2; y0 = (H - (R * FH + (R - 1) * G)) // 2
im = Image.new('RGB', (W, H), (255, 255, 255))
with tempfile.TemporaryDirectory() as tmp:
    for k, t in enumerate(ts):
        p = os.path.join(tmp, f'{k}.png')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{t:.3f}', '-i', src, '-frames:v', '1', p], check=True)
        r, c = divmod(k, C)
        im.paste(Image.open(p).convert('RGB').resize((FW, FH), Image.LANCZOS), (x0 + c * (FW + G), y0 + r * (FH + G)))
im.save(out)
if out.endswith('.png'): im.save(out[:-4] + '.jpg', quality=95, subsampling=0)
print('instantes:', ' '.join(f'{t:.1f}' for t in ts)); print('→', out)
