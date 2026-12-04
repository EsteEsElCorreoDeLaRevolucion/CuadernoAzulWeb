# Edición: recorta los 4 planos con los tiempos reales del rodaje, superpone los textos y exporta el Reel.
import json, subprocess, sys
R = './rec/'
C = R + 'clips2/'
OV = R + 'ov/'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/user/CuadernoAzulWeb/entregas/Cuaderno_Azul_Como_reservar_Reel.mp4'
L = json.load(open(C + 'log.json'))
s = lambda ms: ms / 1000.0
F = 0.25  # fundido de los textos

# (archivo, inicio, fin, [(overlay, desde, hasta)]) con tiempos locales del plano
planos = [
    ('c1', 0.0, s(L['tapAbrir']) + 0.25, [
        ('titulo', 0.2, s(L['tapLogo']) + 0.9),
        ('precio', s(L['bookArrive']) + 0.6, s(L['tapReservar']) - 0.3),
        ('aviso', s(L['tapReservar']) + 0.35, s(L['tapAbrir']) + 0.25 + 1),
    ]),
    ('c2', 0.0, 6.5, [('whatsapp', 0.35, 99)]),
    ('c3', 0.0, s(L['galArrive']) + 4.6, [('galeria', 0.2, s(L['galScroll']) - 0.05)]),
    ('c4', 0.0, 4.8, [('cierre', 0.15, 99)]),
]
inputs, fc, labels = [], [], []
n = 0
for i, (c, a, b, ovs) in enumerate(planos):
    inputs += ['-i', C + c + '.mkv']; vi = n; n += 1
    cur = f'v{i}'
    fc.append(f'[{vi}:v]trim=start={a:.3f}:end={b:.3f},setpts=PTS-STARTPTS,scale=in_color_matrix=bt601:in_range=tv,format=gbrp[{cur}]')
    dur = b - a
    for j, (o, t0, t1) in enumerate(ovs):
        t1 = min(t1, dur + 1)
        inputs += ['-loop', '1', '-framerate', '30', '-t', f'{dur:.3f}', '-i', OV + o + '.png']; oi = n; n += 1
        fades = f'fade=in:st={t0:.3f}:d={F}:alpha=1'
        if t1 < dur: fades += f',fade=out:st={t1 - F:.3f}:d={F}:alpha=1'
        fc.append(f'[{oi}:v]format=rgba,{fades}[o{i}{j}]')
        nxt = f'v{i}_{j}'
        fc.append(f'[{cur}][o{i}{j}]overlay=0:0:shortest=1:format=gbrp[{nxt}]')
        cur = nxt
    labels.append(f'[{cur}]')
    print(c, f'{a:.2f}-{b:.2f} ({dur:.2f} s)', [(o, round(t0, 2), round(t1, 2)) for o, t0, t1 in ovs])
fc.append(''.join(labels) + f'concat=n={len(labels)}:v=1:a=0,fps=30,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[out]')
cmd = ['ffmpeg', '-loglevel', 'error', '-y', *inputs, '-filter_complex', ';'.join(fc), '-map', '[out]',
       '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
       '-r', '30', '-fps_mode', 'cfr', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
       '-movflags', '+faststart', OUT]
subprocess.run(cmd, check=True)
print('OK', OUT)
