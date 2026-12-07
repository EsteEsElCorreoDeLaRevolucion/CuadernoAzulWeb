#!/usr/bin/env python3
"""Montaje del Reel a partir de los planos grabados y la canción.

Uso: python3 montaje.py config.json

config.json (rutas relativas al propio archivo):
{
  "planos": ["clips/c1.mkv", "clips/c2.mkv", "clips/c3.mkv"],
  "b0": 5.256, "compas": 2.088,              # rejilla de analizar_audio.py
  "cortes_compases": [7, 12],                # centro de cada transición, en compases (o "cortes": [s, s])
  "direcciones": ["up", "down"],             # up: la sección siguiente está más abajo en la web; down: más arriba
  "fin": 30.0,                               # duración total (s), o "fin_tras_ultimo_corte": 5.72
  "cancion": "audio/cancion.mp3", "inicio_cancion": 0.0, "fade_audio": 1.8,
  "color_final": "0x39499c", "fade_final": 0.7,
  "transicion": 0.5,
  "master": "trabajo/master.mkv",            # sin pérdida (FFV1 RGB + PCM): fuente de todas las entregas
  "salida": "entregas/Reel.mp4",             # entrega normal (CRF 18)
  "salida_hq": "entregas/Reel_HQ.mp4"        # alta calidad (CRF 12, AAC 320k)
}
Cada plano empieza en 0 y debe durar al menos lo que le toca en pantalla (el script lo comprueba).
"""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from trans import parallax

cfg_path = os.path.abspath(sys.argv[1]); base = os.path.dirname(cfg_path)
C = json.load(open(cfg_path))
P = lambda p: p if os.path.isabs(p) else os.path.join(base, p)
D = C.get('transicion', 0.5)
if 'cortes' in C: mids = C['cortes']
else: mids = [C['b0'] + n * C['compas'] for n in C['cortes_compases']]
fin = C['fin'] if 'fin' in C else round(mids[-1] + C['fin_tras_ultimo_corte'], 3)
planos = [P(f) for f in C['planos']]
assert len(planos) == len(mids) + 1, 'hace falta un corte menos que planos'
dirs = C.get('direcciones', ['up'] * len(mids))
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout)

starts = [0.0] + [m - D / 2 for m in mids]
ends = [m + D / 2 for m in mids] + [fin]
inp, fc = [], []
for i, f in enumerate(planos):
    need, have = ends[i] - starts[i], dur(f)
    assert need <= have + 1e-3, f'{os.path.basename(f)} dura {have:.2f} s y hacen falta {need:.2f} s: grabarlo más largo'
    inp += ['-i', f]
    # Los planos del rodaje son BT.601 rango limitado: se componen en RGB y al final se pasan a BT.709.
    fc.append(f'[{i}:v]trim=0:{need:.4f},setpts=PTS-STARTPTS,scale=in_color_matrix=bt601:in_range=tv,format=gbrp,settb=1/30,fps=30[s{i}]')
    print(f'{os.path.basename(f)}: {need:.2f} s en pantalla (grabado {have:.2f} s)')
cur = 's0'
for i, m in enumerate(mids):
    fc.append(f"[{cur}][s{i+1}]xfade=transition=custom:duration={D}:offset={m - D/2:.4f}:expr='{parallax(dirs[i])}'[x{i}]")
    cur = f'x{i}'
ff = C.get('fade_final', 0.7)
fc.append(f"[{cur}]trim=0:{fin:.4f},fade=out:st={fin-ff:.3f}:d={ff}:color={C.get('color_final', '0x000000')},format=gbrp[v]")
inp += ['-ss', str(C.get('inicio_cancion', 0.0)), '-i', P(C['cancion'])]
fa = C.get('fade_audio', 1.8)
fc.append(f'[{len(planos)}:a]atrim=0:{fin:.4f},asetpts=PTS-STARTPTS,afade=t=out:st={fin-fa:.3f}:d={fa}[a]')

master = P(C['master']); os.makedirs(os.path.dirname(master), exist_ok=True)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]',
                '-c:v', 'ffv1', '-level', '3', '-pix_fmt', 'gbrp', '-r', '30', '-c:a', 'pcm_s24le', '-ar', '48000', '-shortest', master], check=True)

def entrega(out, crf, abr, preset):
    os.makedirs(os.path.dirname(P(out)), exist_ok=True)
    # setpts=N/30/TB: el MKV guarda tiempos en ms; sin esto, -r 30 puede repetir/saltar un fotograma (microtirón).
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', master,
                    '-vf', 'setpts=N/30/TB,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
                    '-c:v', 'libx264', '-preset', preset, '-crf', str(crf), '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '30', '-fps_mode', 'cfr',
                    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
                    '-c:a', 'aac', '-b:a', abr, '-ar', '48000', '-movflags', '+faststart', P(out)], check=True)
    print('→', P(out))

if C.get('salida'): entrega(C['salida'], 18, '192k', 'slow')
if C.get('salida_hq'): entrega(C['salida_hq'], 12, '320k', 'slower')
print('cortes (s):', [round(m, 3) for m in mids], '· fin', fin)
json.dump({'cortes': mids, 'fin': fin}, open(os.path.splitext(master)[0] + '.json', 'w'))
