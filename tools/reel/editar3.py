# Edición v3: planos unidos con transiciones parallax cuyo centro cae en un compás de «Directorio KÑW»,
# y la canción desde el segundo 0 (los timbres acompañan la intro; la melodía entra con el clic).
import json, subprocess, sys
sys.path.insert(0, './rec')
from trans import parallax
C = './rec/clips5/'
SONG = './audio/Directorio_KNW.mp3'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/user/CuadernoAzulWeb/entregas/Cuaderno_Azul_Como_reservar_Reel.mp4'
L = json.load(open(C + 'log.json'))
B0, BAR, D = 5.256, 2.088, 0.5
bar = lambda n: B0 + n * BAR
dur = lambda f: float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', C + f], capture_output=True, text=True).stdout)

# Centros de transición (tiempo de salida)
m1 = bar(10)                                          # Preventa → llave
start2 = m1 - D / 2                                   # c2 empieza aquí
verso_out = start2 + L['versoDone'] / 1000
m2 = next(bar(n) for n in range(11, 40) if bar(n) >= verso_out + 1.6)   # llave → videos
m3 = m2 + 2 * BAR                                     # videos → ilustración
m4 = m3 + 2 * BAR                                     # ilustración → juego
end = m4 + 2 * BAR + 0.5                              # el juego, breve; cierra justo después del compás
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
fc.append(f'[{cur}]trim=0:{end:.4f},fade=out:st={end-0.9:.3f}:d=0.9:color=0x39499c,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]')
inp += ['-i', SONG]
fc.append(f'[{len(shots)}:a]atrim=0:{end:.4f},asetpts=PTS-STARTPTS,afade=t=out:st={end-1.8:.3f}:d=1.8[a]')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]',
                '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '30', '-fps_mode', 'cfr',
                '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
                '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-shortest', OUT], check=True)
print('transiciones (centros):', [round(m, 3) for m in mids], 'fin', round(end, 3))
json.dump({'mids': mids, 'end': end, 'start2': start2}, open(C + 'edit.json', 'w'))
