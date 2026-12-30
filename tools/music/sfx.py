"""How loud does each sound effect sound next to the music? (The music sits around -21 in the game.)   python3 sfx.py <recording from tests/play/sfx.mjs>"""
import sys, json, subprocess; from check import *
f = sys.argv[1]; x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '2', '-ar', '48000', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2); L = json.load(open(f + '.json')); end = len(x) / SR; off = end - L[-1][1]; rows = []
for (n, t), (_, u) in zip(L, L[1:]): y = x[int(max(0, t + off - .05) * SR):int((u + off - .05) * SR)]; rows.append((float(np.max(lufs(y, gate=False, win=.1))), float(20 * np.log10(np.abs(y).max() + 1e-6)), n))
for l, p, n in sorted(rows, reverse=True): print(f'{n:12} {l:6.1f}  peak {p:5.1f}', '#' * int(max(0, l + 50)))
