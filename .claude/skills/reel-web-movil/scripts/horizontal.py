#!/usr/bin/env python3
"""Versión horizontal 1920×1080: el Reel al centro como una pantalla (562×1000, sombra suave) y, a los
lados, dos gráficas tamaño post (4:5, 560×700) de la propia web/marca, animadas si existen en video.

Uso: python3 horizontal.py config.json

config.json (rutas relativas al archivo):
{
  "master": "trabajo/master.mkv",
  "salida": "entregas/Reel_horizontal_1920x1080.mp4",
  "fondo": [243, 244, 248],                 # gris azulado muy claro (no el color de marca: la pantalla debe destacar)
  "color_final": "0x39499c", "fade_final": 0.7,
  "aparecen": 5.2,                          # las gráficas entran con la melodía (antes, solo la pantalla: misterio)
  "laminas": [                              # izquierda y derecha
    {"fuente": "assets/flyer.mp4", "recorte": [720, 900, 720, 0], "matriz": "bt601", "inicio": 2.05, "velocidad": 1.159},
    {"fuente": "assets/precio.png"}         # una imagen fija también vale
  ]
}
recorte = [ancho, alto, x, y] dentro de la fuente. inicio = segundo del Reel en que la animación arranca
(antes queda en su primer fotograma); velocidad = para que sus momentos fuertes caigan dentro del Reel.
"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter

cfg = os.path.abspath(sys.argv[1]); base = os.path.dirname(cfg); C = json.load(open(cfg))
P = lambda p: p if os.path.isabs(p) else os.path.join(base, p)
MASTER, OUT = P(C['master']), P(C['salida'])
NF = int(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', MASTER], capture_output=True, text=True).stdout)
T = NF / 30                                   # duración exacta del video del máster (fotogramas / 30)
W, H = 1920, 1080; BG = tuple(C.get('fondo', [243, 244, 248]))
RW, RH = 562, 1000; RX, RY = (W - RW) // 2, (H - RH) // 2
CW, CH = 560, 700; side = (W - RW) // 2; CX = [(side - CW) // 2, W - (side - CW) // 2 - CW]; CY = (H - CH) // 2
tmp = os.path.splitext(OUT)[0] + '_tmp'; os.makedirs(tmp, exist_ok=True)
# fondo con la sombra de la pantalla, y sombra de lámina (lienzo con 60 px de margen)
bg = Image.new('RGB', (W, H), BG); sh = Image.new('L', (W, H), 0)
ImageDraw.Draw(sh).rectangle([RX, RY + 8, RX + RW, RY + RH + 8], fill=70); sh = sh.filter(ImageFilter.GaussianBlur(22))
bg = Image.composite(Image.new('RGB', (W, H), (30, 36, 80)), bg, sh)
ImageDraw.Draw(bg).rectangle([RX - 1, RY - 1, RX + RW, RY + RH], outline=tuple(max(0, c - 21) for c in BG))
bg.save(f'{tmp}/bg.png')
m = Image.new('L', (CW + 120, CH + 120), 0); ImageDraw.Draw(m).rectangle([60, 68, 60 + CW, 68 + CH], fill=80); m = m.filter(ImageFilter.GaussianBlur(20))
c = Image.new('RGBA', m.size, (30, 36, 80, 0)); c.putalpha(m); c.save(f'{tmp}/sombra.png')

inp = ['-i', MASTER, '-loop', '1', '-framerate', '30', '-t', f'{T:.4f}', '-i', f'{tmp}/bg.png', '-loop', '1', '-framerate', '30', '-t', f'{T:.4f}', '-i', f'{tmp}/sombra.png']
fc = ['[0:v]setpts=N/30/TB,scale=562:1000:flags=lanczos,format=gbrp[c]', '[2:v]format=rgba,split[s0][s1]', '[1:v]format=gbrp[b0]', '[b0][c]overlay=679:40[b1]']
ap = C.get('aparecen', 5.2)
for i, L in enumerate(C['laminas'][:2]):
    src = P(L['fuente']); k = 3 + i
    es_img = src.lower().endswith(('.png', '.jpg', '.jpeg', '.webp'))
    inp += (['-loop', '1', '-framerate', '30', '-t', f'{T:.4f}', '-i', src] if es_img else ['-i', src])
    crop = f"crop={L['recorte'][0]}:{L['recorte'][1]}:{L['recorte'][2]}:{L['recorte'][3]}," if 'recorte' in L else ''
    tiempo = '' if es_img else (f"setpts=(PTS-STARTPTS)/{L.get('velocidad', 1)},fps=30,tpad=start_duration={L.get('inicio', 0)}:start_mode=clone,"
                                f"trim=0:{T:.4f},setpts=PTS-STARTPTS,")
    mat = f"scale=in_color_matrix={L.get('matriz', 'bt709')}:in_range=tv," if not es_img else ''
    fc.append(f"[{k}:v]{tiempo}{mat}format=gbrp,{crop}scale={CW}:{CH}:flags=lanczos,format=rgba[l{i}]")
    fc.append(f"[s{i}][l{i}]overlay=60:60:format=auto,format=rgba,fade=in:st={ap}:d=0.9:alpha=1[k{i}]")
fc.append(f'[b1][k0]overlay={CX[0] - 60}:{CY - 60}:format=auto[b2]')
fc.append(f"[b2][k1]overlay={CX[1] - 60}:{CY - 60}:format=auto,format=gbrp,fade=out:st={T - C.get('fade_final', 0.7):.3f}:d={C.get('fade_final', 0.7)}:color={C.get('color_final', '0x000000')},"
          'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]')
os.makedirs(os.path.dirname(OUT), exist_ok=True)
prueba = sys.argv[2] if len(sys.argv) > 2 else None    # python3 horizontal.py config.json 12.5 → solo un fotograma de prueba
if prueba:
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(fc), '-map', '[v]', '-ss', prueba, '-frames:v', '1', f'{tmp}/prueba_{prueba}.png'], check=True)
    print('→', f'{tmp}/prueba_{prueba}.png'); sys.exit()
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '0:a', '-frames:v', str(NF), '-t', f'{T:.4f}',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '30', '-fps_mode', 'cfr',
                '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
                '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', OUT], check=True)
print('→', OUT)
