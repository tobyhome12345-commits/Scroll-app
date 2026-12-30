"""A picture of a recording: loudness over time and which notes are ringing."""
import sys, numpy as np; from check import *; from PIL import Image
def spec(f, out, secs=None, w=1500):
    x = load(f).mean(1); x = x[:int((secs or 1e9) * SR)]; hop = max(1, len(x) // w); fr = np.geomspace(80, 12000, 300); S = np.zeros((300, w)); n = 8192; W = np.hanning(n); fs = np.fft.rfftfreq(n, 1 / SR)
    for i in range(w): a = i * hop; y = np.zeros(n); y[:len(x[a:a + n])] = x[a:a + n]; S[:, i] = np.interp(fr, fs, np.abs(np.fft.rfft(y * W)))
    D = 20 * np.log10(S + 1e-6); D = np.clip((D - D.max() + 70) / 70, 0, 1)[::-1]; Image.fromarray((np.stack([D ** .8, D ** 1.5, .25 + .3 * D * (1 - D)], 2) * 255).clip(0, 255).astype('uint8')).save(out)
if __name__ == '__main__': spec(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else None)
