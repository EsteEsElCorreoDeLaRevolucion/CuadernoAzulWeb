#!/usr/bin/env python3
"""Mapa de la canción para sincronizar el Reel: silencios, golpes fuertes, pulso y compás.

Uso: python3 analizar_audio.py cancion.mp3 [--desde 3.0]

Imprime:
  - caídas de volumen (timbres, pausas, respiraciones antes de la melodía) y golpes fuertes;
  - los cambios de timbre más fuertes de la intro; el más fuerte se toma como entrada de la melodía
    (corregir con --desde si no lo es);
  - el pulso (s) y BPM: autocorrelación de la envolvente de golpes + ajuste fino de periodo y fase;
  - B0 = el pulso más cercano a la entrada; compás = 4 pulsos; rejilla bar(n) = B0 + n·compás.
Escucha siempre la canción alrededor de B0: el análisis propone, el oído decide.
"""
import subprocess, sys
import numpy as np

f = sys.argv[1]
desde = float(sys.argv[sys.argv.index('--desde') + 1]) if '--desde' in sys.argv else None
SR = 22050
x = np.frombuffer(subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, dtype=np.float32)
dur = len(x) / SR
H = 256; N = 1024
frames = np.lib.stride_tricks.sliding_window_view(np.pad(x, (0, N)), N)[::H]
win = np.hanning(N)
S = np.abs(np.fft.rfft(frames * win, axis=1))
rms = np.sqrt((frames ** 2).mean(1)); tt = np.arange(len(rms)) * H / SR
db = 20 * np.log10(rms + 1e-9)
# caídas: tramos ≥ 0,05 s al menos 12 dB por debajo de la mediana (silencios, pausas entre timbres, respiraciones)
med = np.median(db); umbral = med - 12
sil, ini = [], None
for t, v in zip(tt, db):
    if v < umbral and ini is None: ini = t
    if v >= umbral and ini is not None:
        if t - ini >= 0.05: sil.append((ini, t))
        ini = None
print(f'duración {dur:.2f} s · nivel mediano {med:.1f} dB')
print('caídas de volumen:', ', '.join(f'{a:.2f}–{b:.2f}' for a, b in sil[:14]) or 'ninguna')
# flujo espectral (onsets)
flux = np.maximum(0, np.diff(np.log1p(S), axis=0)).sum(1); flux = np.concatenate([[0], flux])
flux = (flux - flux.mean()) / (flux.std() + 1e-9)
pk = [i for i in range(2, len(flux) - 2) if flux[i] > 2.5 and flux[i] == flux[i - 2:i + 3].max()]
print('golpes fuertes (s):', ' '.join(f'{tt[i]:.3f}' for i in pk[:25]))
# cambios de timbre: distancia entre el espectro medio de 0,6 s antes y 0,6 s después de cada instante
# (la entrada de una melodía tras timbres, voces o ruido suele ser el cambio más fuerte de la intro).
L = np.log1p(S); w = int(0.6 * SR / H); nov = np.zeros(len(L))
cs = np.cumsum(np.vstack([np.zeros(L.shape[1]), L]), axis=0)
for i in range(w, len(L) - w, 2):
    u = (cs[i] - cs[i - w]) / w; v = (cs[i + w] - cs[i]) / w
    nov[i] = 1 - (u @ v) / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-9)
lim = int(min(dur * 0.35, 30) * SR / H); cambios = []
for i in np.argsort(-nov[:lim]):
    if all(abs(i - j) > w for j in cambios): cambios.append(i)
    if len(cambios) == 5: break
print('cambios de timbre más fuertes en la intro (s):', ' '.join(f'{tt[i]:.2f}' for i in sorted(cambios)))
t0 = desde if desde is not None else (tt[cambios[0]] if cambios else 0.0)
# pulso: autocorrelación de la envolvente de onsets desde t0, y luego ajuste fino de periodo y fase
# con un peine sobre toda la canción (un error de 3 ms por pulso son ~0,3 s de desfase al compás 25).
seg = flux[int(t0 * SR / H):]; seg = seg - seg.mean()
ac = np.correlate(seg, seg, 'full')[len(seg) - 1:]
lo, hi = int(0.3 * SR / H), int(1.0 * SR / H)
beat0 = (lo + int(np.argmax(ac[lo:hi]))) * H / SR
fpos = np.clip(flux, 0, None)
def peine(beat, fase):
    ts = np.arange(fase, dur - 0.05, beat); idx = (ts * SR / H).astype(int); return fpos[idx].sum() / len(ts)
best = (-1, beat0, 0.0)
for beat in np.arange(beat0 * 0.96, beat0 * 1.04, 0.0002):
    for fase in np.arange(t0, t0 + beat, 0.004):
        sc = peine(beat, fase)
        if sc > best[0]: best = (sc, beat, fase)
_, beat, fase = best
# B0: el pulso de la rejilla más cercano a t0 (entrada de la melodía)
k = round((t0 - fase) / beat); B0 = fase + k * beat
if B0 < t0 - 0.06: B0 += beat
print(f'entrada de la melodía: {t0:.3f} s' + ('' if desde is not None else ' (el cambio de timbre más fuerte; corregir con --desde si no es)'))
print(f'pulso = {beat:.4f} s ({60 / beat:.1f} BPM) · compás (4 pulsos) = {4 * beat:.4f} s')
print(f'B0 = {B0:.3f} s  →  bar(n) = {B0:.3f} + {4 * beat:.4f}·n')
print('compases:', ' '.join(f'{B0 + 4 * beat * n:.3f}' for n in range(0, 24)))
