# Máster sin pérdida de v5 (RGB, FFV1) + audio PCM; de aquí salen la versión vertical HQ y la horizontal.
# Edición v5 (~47 s): planos unidos con transiciones parallax cuyo centro cae en un compás de «Directorio KÑW»,
# y la canción desde el segundo 0 (los timbres acompañan la intro; la melodía entra con el clic).
import json, subprocess, sys
sys.path.insert(0, './rec')
from trans import parallax
R = './rec/'
C = R + 'clips7/'
SONG = './audio/song.mp3'
OUT = sys.argv[1] if len(sys.argv) > 1 else R + 'master_v5.mkv'
L = json.load(open(C + 'log_c1_c2_c3_c4_c5.json'))
B0, BAR, D = 5.256, 2.088, 0.5
bar = lambda n: B0 + n * BAR
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', C + f], capture_output=True, text=True).stdout)

# Centros de transición, cada uno en un compás
m1 = bar(7)                                                   # P→D: una lámina por compás
m2 = next(bar(n) for n in range(8, 40) if bar(n) >= m1 - D / 2 + L['versoDone'] / 1000 + 1.0)   # D→E: poco después del verso
m3 = m2 + 3 * BAR                                             # E→I
m4 = m3 + 2 * BAR                                             # I→J
end = round(m4 + 5.72, 3)                                     # cierre del tráiler
mids = [m1, m2, m3, m4]
starts = [0.0] + [m - D / 2 for m in mids]
ends = [m + D / 2 for m in mids] + [end]
shots = ['c1.mkv', 'c2.mkv', 'c3.mkv', 'c4.mkv', 'c5.mkv']
dirs = ['up', 'down', 'up', 'down']                  # D está debajo de P; E arriba de D; I debajo de E; J arriba de I
inp, fc = [], []
for i, f in enumerate(shots):
    need = ends[i] - starts[i]
    have = dur(f)
    assert need <= have + 1e-3, (f, need, have)
    inp += ['-i', C + f]
    fc.append(f'[{i}:v]trim=0:{need:.4f},setpts=PTS-STARTPTS,scale=in_color_matrix=bt601:in_range=tv,format=gbrp,settb=1/30,fps=30[s{i}]')
    print(f'{f}: {need:.2f} s (de {have:.2f})')
cur = 's0'
for i, m in enumerate(mids):
    fc.append(f"[{cur}][s{i+1}]xfade=transition=custom:duration={D}:offset={m - D/2:.4f}:expr='{parallax(dirs[i])}'[x{i}]")
    cur = f'x{i}'
fc.append(f'[{cur}]trim=0:{end:.4f},fade=out:st={end-0.7:.3f}:d=0.7:color=0x39499c,format=gbrp[v]')
inp += ['-i', SONG]
fc.append(f'[{len(shots)}:a]atrim=0:{end:.4f},asetpts=PTS-STARTPTS,afade=t=out:st={end-1.8:.3f}:d=1.8[a]')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]',
                '-c:v', 'ffv1', '-level', '3', '-pix_fmt', 'gbrp', '-r', '30', '-c:a', 'pcm_s24le', '-ar', '48000', '-shortest', OUT], check=True)
print('transiciones (centros):', [round(m, 3) for m in mids], 'fin', round(end, 3))
json.dump({'mids': mids, 'end': end}, open(C + 'edit.json', 'w'))

