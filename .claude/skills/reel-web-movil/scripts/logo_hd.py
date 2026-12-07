#!/usr/bin/env python3
"""Redibuja en alta resolución un logo pequeño de colores planos (p.ej. 170 px mostrado a 220 px en un
teléfono 3× = ampliado casi 4 veces: se ve borroso).

Uso: python3 logo_hd.py logo.png logo_hd.png [--escala 8]

Método: toma los dos colores dominantes (fondo y tinta), proyecta cada píxel sobre la recta entre ambos,
amplía esa «cantidad de tinta» y el canal alfa con Lanczos + un leve desenfoque, y los vuelve nítidos con
una sigmoide (bordes limpios, como un vector). Conserva los colores exactos del original.
Solo para logos de dos colores (más transparencia). Para fotos o degradados no sirve: avisar en el informe.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
S = int(sys.argv[sys.argv.index('--escala') + 1]) if '--escala' in sys.argv else 8
im = Image.open(src).convert('RGBA'); a = np.asarray(im).astype(float) / 255
W, H = im.size
rgb, alpha = a[..., :3], a[..., 3]
op = rgb[alpha > 0.5].reshape(-1, 3)
# dos colores dominantes: el más claro y el más oscuro de los frecuentes
q = (op * 15).round().astype(int); keys, counts = np.unique(q, axis=0, return_counts=True)
top = keys[np.argsort(-counts)[:6]] / 15
lum = top @ [0.299, 0.587, 0.114]
fondo, tinta = top[np.argmax(lum)], top[np.argmin(lum)]
d = tinta - fondo
t = (((rgb - fondo) @ d) / (d @ d + 1e-9)).clip(0, 1)
def amplia(x):
    i = Image.fromarray((x * 255).round().astype(np.uint8)).resize((W * S, H * S), Image.LANCZOS).filter(ImageFilter.GaussianBlur(S * 0.45))
    return np.asarray(i).astype(float) / 255
def sig(x, k=14):
    s = lambda v: 1 / (1 + np.exp(-k * (v - 0.5))); return ((s(x) - s(0)) / (s(1) - s(0))).clip(0, 1)
T, A = sig(amplia(t)), sig(amplia(alpha))
o = np.zeros((H * S, W * S, 4))
o[..., :3] = (fondo[None, None, :] + T[..., None] * d[None, None, :]) * 255; o[..., 3] = A * 255
Image.fromarray(o.round().clip(0, 255).astype(np.uint8), 'RGBA').save(out)
print(f'{W}×{H} → {W * S}×{H * S} · fondo {tuple((fondo * 255).round().astype(int))} · tinta {tuple((tinta * 255).round().astype(int))} → {out}')
