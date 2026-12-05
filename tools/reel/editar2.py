# Edición v2: sin textos. Cortes limpios entre planos y fundido final al azul de la web.
import json, subprocess, sys
C = './rec/clips4/'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/user/CuadernoAzulWeb/entregas/Cuaderno_Azul_Como_reservar_Reel.mp4'
L = json.load(open(C + 'log.json'))
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', C + f], capture_output=True, text=True).stdout)
planos = [
    ('c1.mkv', 0.0, L['c1End'] / 1000),
    ('c2.mkv', 0.0, dur('c2.mkv')),
    ('c3.mkv', 0.0, min(dur('c3.mkv'), L['versoDone'] / 1000 + 1.4)),
    ('c4.mkv', 0.0, dur('c4.mkv')),
    ('c5.mkv', 0.0, dur('c5.mkv')),
    ('c6.mkv', 0.0, dur('c6.mkv')),
]
inp, fc = [], []
for i, (f, a, b) in enumerate(planos):
    inp += ['-i', C + f]
    fc.append(f'[{i}:v]trim=start={a:.3f}:end={b:.3f},setpts=PTS-STARTPTS,scale=in_color_matrix=bt601:in_range=tv,format=gbrp[v{i}]')
    print(f, round(b - a, 2))
tot = sum(b - a for _, a, b in planos)
fc.append(''.join(f'[v{i}]' for i in range(len(planos))) + f'concat=n={len(planos)}:v=1:a=0,fps=30,fade=out:st={tot - 0.9:.3f}:d=0.9:color=0x39499c,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[out]')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(fc), '-map', '[out]',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '30', '-fps_mode', 'cfr',
                '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', OUT], check=True)
print('total', round(tot, 2), OUT)
