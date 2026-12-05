# Versión horizontal 1920×1080: el Reel vertical al centro y, a los lados, dos láminas del flyer
# (formato post 4:5): «Preventa · Cuaderno Azul» y «S/ 66». Las láminas aparecen con la melodía
# (5,2 s) y su lluvia de letras corre con el Reel; al final sus letras caen y quedan limpias.
import subprocess, sys
D = './'
MASTER = D + 'rec/master_v5.mkv'; FLYER = D + 'site/flyer.mp4'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/user/CuadernoAzulWeb/entregas/Cuaderno_Azul_Reel_horizontal_1920x1080.mp4'
T = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', MASTER], capture_output=True, text=True).stdout)
T0, RATE = 2.05, 1.159          # el flyer arranca en 2,05 s a 1,159× (lluvia desde ~5,5 s, caída final hacia 40–46 s)
TS = sys.argv[2] if len(sys.argv) > 2 else None   # prueba: un solo fotograma en ese instante
fc = [
  f"[0:v]setpts=N/30/TB,scale=562:1000:flags=lanczos,format=gbrp[c]",
  f"[1:v]setpts=(PTS-STARTPTS)/{RATE},fps=30,tpad=start_duration={T0}:start_mode=clone,trim=0:{T:.4f},setpts=PTS-STARTPTS,"
  f"scale=in_color_matrix=bt601:in_range=tv,format=gbrp,split[f1][f2]",
  "[f1]crop=720:900:720:0,scale=560:700:flags=lanczos,format=rgba[p2]",
  "[f2]crop=720:900:2160:0,scale=560:700:flags=lanczos,format=rgba[p4]",
  "[3:v]format=rgba,split[s1][s2]",
  "[s1][p2]overlay=60:60:format=auto,format=rgba,fade=in:st=5.2:d=0.9:alpha=1[k1]",
  "[s2][p4]overlay=60:60:format=auto,format=rgba,fade=in:st=5.2:d=0.9:alpha=1[k2]",
  "[2:v]format=gbrp[bg]",
  "[bg][c]overlay=679:40[b1]",
  "[b1][k1]overlay=0:130:format=auto[b2]",
  "[b2][k2]overlay=1240:130:format=auto,format=gbrp",
]
fc[-1] += f",fade=out:st={T-0.7:.3f}:d=0.7:color=0x39499c,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]"
inp = ['-i', MASTER, '-i', FLYER, '-loop', '1', '-framerate', '30', '-t', f'{T:.4f}', '-i', D + 'horiz/bg.png', '-loop', '1', '-framerate', '30', '-t', f'{T:.4f}', '-i', D + 'horiz/card_shadow.png']
if TS:
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(fc), '-map', '[v]', '-ss', TS, '-frames:v', '1', OUT], check=True)
else:
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *inp, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '0:a',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-r', '30', '-fps_mode', 'cfr',
                    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
                    '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', OUT], check=True)
