"""Check a rendered film mix. usage: python3 wav-check.py mix.wav [hit seconds ...]   (16-bit PCM WAV)"""
import sys, wave, array, math
if len(sys.argv) < 2: sys.exit(__doc__)
w = wave.open(sys.argv[1]); ch, sr, n = w.getnchannels(), w.getframerate(), w.getnframes()
if w.getsampwidth() != 2: sys.exit('16-bit PCM only')
a = array.array('h', w.readframes(n))
if sys.byteorder == 'big': a.byteswap()
db = lambda v: 20 * math.log10(max(v, 1e-6))
def rms(t0, t1):
    s = a[max(0, int(t0 * sr)) * ch:max(0, int(t1 * sr)) * ch]
    return db(math.sqrt(sum(v * v for v in s) / len(s)) / 32768) if s else -120.0
length = n / sr
peak = max((abs(v) for v in a), default=0) / 32768
clipped = sum(1 for v in a if abs(v) >= 32767)
print(f'length {length:.2f}s  peak {db(peak):.1f} dBFS  clipped samples {clipped}')
secs = [rms(i, min(i + 1, length)) for i in range(math.ceil(length))]
for i, v in enumerate(secs): print(f'{i:4d}s {v:6.1f} ' + '#' * max(0, int((v + 60) / 1.5)))
quiet = [i for i, v in enumerate(secs) if v < -50]
print('near-silent seconds:', quiet or 'none')
bad = 0
for t in map(float, sys.argv[2:]):
    rise = rms(t, t + .06) - rms(t - .1, t - .02)
    if rise < 3: bad += 1
    print(f'hit {t:6.2f}s  rise {rise:5.1f} dB' + ('  <- not heard over the music' if rise < 3 else ''))
print('PROBLEMS' if clipped or db(peak) > -1 or bad else 'OK', f'(peak limit -1 dBFS, weak hits {bad})')
