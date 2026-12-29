#!/usr/bin/env python3
"""The recording in step 1 of the training figure (components/training-figure.tsx): its spectrogram as Breeze-ASR-25
gets it, and its waveform.  python3 scripts/gen-training-figure.py CLIP.wav

The clip: FLEURS, cmn_hans_cn, dev split, 11595834040520631107.wav (Google, CC BY 4.0), 26.3 s of one speaker.
The numbers are Whisper's own: 16 kHz, FFT 400, hop 160, 80 Slaney mel bands, log10, cut 8 below the highest value,
padded with silence to 30 s (3,000 frames). In the picture one column is the mean of 10 frames, one row is one band,
and the strength of the purple is the value, so it stands on a light or a dark ground.
Writes public/images/research/training-spectrogram.png and lib/training-wave.ts.
"""
import pathlib, sys
import numpy as np
from PIL import Image
from scipy.io import wavfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
sr, x = wavfile.read(sys.argv[1])
assert sr == 16000 and x.ndim == 1
x = x.astype(np.float64) / (np.iinfo(x.dtype).max if x.dtype.kind == "i" else 1)
x = np.pad(x, (0, 480000 - len(x)))

def mel_filters(n=80, n_fft=400):
    to_hz = lambda m: np.where(m < 15, m * 200 / 3, 1000 * np.exp((m - 15) * np.log(6.4) / 27))
    top = 15 + np.log(8000 / 1000) * 27 / np.log(6.4)
    f = to_hz(np.linspace(0, top, n + 2)); k = np.linspace(0, 8000, n_fft // 2 + 1)
    up = (k - f[:-2, None]) / (f[1:-1] - f[:-2])[:, None]; down = (f[2:, None] - k) / (f[2:] - f[1:-1])[:, None]
    return np.maximum(0, np.minimum(up, down)) * (2 / (f[2:] - f[:-2]))[:, None]

p = np.pad(x, 200, mode="reflect")
frames = np.lib.stride_tricks.sliding_window_view(p, 400)[::160][:3000]
power = np.abs(np.fft.rfft(frames * np.hanning(401)[:-1], axis=1)) ** 2
log = np.log10(np.maximum(mel_filters() @ power.T, 1e-10))
log = np.maximum(log, log.max() - 8)
v = (log - (log.max() - 8)) / 8                       # 0 = 80 dB under the loudest value, 1 = the loudest
v = v.reshape(80, 300, 10).mean(2)[::-1]
assert v.shape == (80, 300)
img = np.zeros((80, 300, 4), np.uint8); img[..., :3] = (0x8C, 0x52, 0xFF); img[..., 3] = np.round(v * 255)
Image.fromarray(img, "RGBA").save(ROOT / "public/images/research/training-spectrogram.png", optimize=True)
w = np.abs(x).reshape(300, 1600).max(1); w = np.round(w / w.max() * 99).astype(int)
(ROOT / "lib/training-wave.ts").write_text(
    "/** Made by scripts/gen-training-figure.py: the loudest sample in each 0.1 s of the clip, 99 = the loudest of all. */\n"
    f"export const WAVE = \"{' '.join(map(str, w))}\".split(\" \").map(Number)\n")
print(v.min(), v.max(), v.mean(), "columns with speech:", int((w > 3).sum()))
