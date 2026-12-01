"""Generates public/audio.wav: a soft, warm music bed plus split-flap clacks and a camera shutter.

Everything is synthesized here with numpy; no samples are used.
Music sits around -24 dBFS RMS so a voiceover can go on top.
"""
import wave
from pathlib import Path

import numpy as np

SR = 48000
DUR = 30.0
N = int(SR * DUR)
FPS = 30
FLIPS = [570, 606, 642, 678]
SHUTTER = 720
rng = np.random.default_rng(7)


def t_axis(n):
    return np.arange(n) / SR


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def add(buf, start_s, sig):
    i = int(start_s * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]


def onepole_lp(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def lp_fast(x, cutoff):
    # vectorised-ish one-pole via scipy-free recursion in chunks (good enough for short sfx)
    return onepole_lp(x, cutoff)


def ep_note(f, dur, vel=1.0):
    """Electric-piano-ish tone: sine partials with fast-decaying bell."""
    n = int(dur * SR)
    t = t_axis(n)
    env = np.minimum(1, t / 0.006) * np.exp(-t * 1.6)
    bell = np.exp(-t * 9)
    sig = np.sin(2 * np.pi * f * t) + 0.25 * bell * np.sin(2 * np.pi * 2 * f * t) + 0.08 * bell * np.sin(2 * np.pi * 7.1 * f * t)
    trem = 1 + 0.08 * np.sin(2 * np.pi * 4.3 * t)
    rel = np.minimum(1, (n - np.arange(n)) / (0.08 * SR))
    return vel * sig * env * trem * rel


def pad_note(f, dur):
    n = int(dur * SR)
    t = t_axis(n)
    att = np.minimum(1, t / 0.9)
    rel = np.minimum(1, (n - np.arange(n)) / (0.9 * SR))
    sig = sum(np.sin(2 * np.pi * f * d * t + ph) for d, ph in [(1.0, 0), (1.003, 1.1), (0.997, 2.3)]) / 3
    sig += 0.15 * np.sin(2 * np.pi * 2 * f * t)
    return sig * att * rel


def bass_note(f, dur):
    n = int(dur * SR)
    t = t_axis(n)
    env = np.minimum(1, t / 0.01) * np.exp(-t * 1.2)
    rel = np.minimum(1, (n - np.arange(n)) / (0.05 * SR))
    return (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2 * f * t)) * env * rel


def pluck(f, dur=0.35):
    n = int(dur * SR)
    t = t_axis(n)
    env = np.minimum(1, t / 0.003) * np.exp(-t * 10)
    tri = 2 / np.pi * np.arcsin(np.sin(2 * np.pi * f * t))
    return tri * env


# ---------------- music ----------------
BPM = 76
beat = 60 / BPM
bar = 4 * beat
# F major: Fmaj7, Am7, Dm7, Bbmaj7 ... (midi notes)
CHORDS = [
    [53, 57, 60, 64],  # Fmaj7
    [57, 60, 64, 67],  # Am7
    [50, 57, 60, 65],  # Dm7
    [46, 58, 62, 65],  # Bbmaj7
    [53, 57, 60, 64],  # Fmaj7
    [48, 55, 60, 64],  # C/E-ish
    [50, 57, 60, 65],  # Dm7
    [46, 58, 62, 65],  # Bbmaj7
    [53, 60, 64, 69],  # Fmaj9-ish
    [53, 60, 64, 69],
]

ep = np.zeros(N)
pad = np.zeros(N)
bass = np.zeros(N)
plucks = np.zeros(N)
shaker = np.zeros(N)

for bi, ch in enumerate(CHORDS):
    t0 = bi * bar
    if t0 >= DUR:
        break
    root = ch[0] - 12
    for p_ in ch[1:]:
        add(pad, t0, pad_note(midi(p_), bar + 0.4) * 0.22)
    add(bass, t0, bass_note(midi(root), beat * 2.2) * 0.55)
    add(bass, t0 + 2 * beat, bass_note(midi(root + 7 if root + 7 < 50 else root), beat * 1.8) * 0.4)
    # broken-chord comping on beats 1, 2.5, 3, 4
    pattern = [(0, [1, 2, 3]), (1.5, [2]), (2, [1, 3]), (3, [2, 3])]
    for off, idx in pattern:
        for k, i in enumerate(idx):
            add(ep, t0 + off * beat + k * 0.018, ep_note(midi(ch[i] + 12), 1.6, 0.32))

# reveal section (17s-24s): gentle eighth-note plucks + soft shaker for momentum
for i in range(int((24 - 17) / (beat / 2))):
    ts = 17 + i * beat / 2
    bi = int(ts / bar)
    ch = CHORDS[min(bi, len(CHORDS) - 1)]
    note = ch[1 + (i % 3)] + 24
    add(plucks, ts, pluck(midi(note)) * (0.12 + 0.1 * (ts - 17) / 7))
    n = int(0.06 * SR)
    nz = rng.standard_normal(n) * np.exp(-np.linspace(0, 6, n))
    nz = nz - lp_fast(nz, 3000)
    add(shaker, ts, nz * (0.05 if i % 2 else 0.08))

# celebratory arpeggio after the last digit
for k, m in enumerate([65, 69, 72, 77, 81, 84]):
    add(plucks, FLIPS[3] / FPS + 0.05 + k * 0.07, ep_note(midi(m + 12), 1.2, 0.35))

music = ep + pad + bass + plucks + shaker

# flashback (8s-14s): muffle the music like an old memory
t_all = t_axis(N)
mix_old = np.clip((t_all - 7.8) / 0.4, 0, 1) * np.clip((14.2 - t_all) / 0.4, 0, 1)
muffled = onepole_lp(music, 900)
music = music * (1 - mix_old) + muffled * mix_old * 1.25
# vinyl crackle in the flashback
crackle = np.zeros(N)
for _ in range(220):
    ts = rng.uniform(8.0, 14.0)
    n = int(0.004 * SR)
    add(crackle, ts, rng.standard_normal(n) * np.exp(-np.linspace(0, 5, n)) * rng.uniform(0.01, 0.05))
music += crackle

# dip under the shutter/freeze, fade in at start and out at the end
dip = 1 - 0.45 * np.clip((t_all - 24.0) / 0.2, 0, 1) * np.clip((27.0 - t_all) / 0.6, 0, 1)
fade = np.clip(t_all / 0.8, 0, 1) * np.clip((DUR - t_all) / 1.5, 0, 1)
music *= dip * fade

# normalise music bed to about -24 dBFS RMS (quiet enough for voiceover)
rms = np.sqrt(np.mean(music**2))
music *= 10 ** (-24 / 20) / rms

# ---------------- sfx ----------------
sfx = np.zeros(N)


def click(level, tone=2200, length=0.012):
    n = int(length * SR)
    t = t_axis(n)
    nz = rng.standard_normal(n)
    hp = nz - onepole_lp(nz, 1500)
    body = np.sin(2 * np.pi * tone * t) * 0.6
    return (hp * 0.7 + body) * np.exp(-t * 380) * level


def thump(level, f=140, length=0.08):
    n = int(length * SR)
    t = t_axis(n)
    return np.sin(2 * np.pi * f * t * (1 - 0.3 * t / length)) * np.exp(-t * 45) * level


for i, fr in enumerate(FLIPS):
    ts = fr / FPS
    # split-flap flutter: a few quick clacks, the last one landing hard
    for k, (dt, lv) in enumerate([(0.0, 0.25), (0.028, 0.3), (0.052, 0.34), (0.075, 0.38), (0.15, 0.6)]):
        add(sfx, ts + dt, click(lv, tone=1700 + 150 * k))
    add(sfx, ts + 0.15, thump(0.35))

# confetti pop + sparkle on the last digit
ts = FLIPS[3] / FPS + 0.17
n = int(0.12 * SR)
nz = rng.standard_normal(n) * np.exp(-np.linspace(0, 9, n))
add(sfx, ts, (nz - onepole_lp(nz, 800)) * 0.35)
for k in range(10):
    f = rng.uniform(2500, 5200)
    add(sfx, ts + 0.05 + k * 0.035, np.sin(2 * np.pi * f * t_axis(int(0.25 * SR))) * np.exp(-t_axis(int(0.25 * SR)) * 18) * 0.06)

# camera shutter: sharp click, short mechanical whirr, second click
ts = SHUTTER / FPS
add(sfx, ts, click(0.75, tone=3200, length=0.02))
n = int(0.07 * SR)
whirr = rng.standard_normal(n) * (1 + np.sin(2 * np.pi * 180 * t_axis(n)))
whirr = onepole_lp(whirr, 2500) * np.hanning(n) * 0.18
add(sfx, ts + 0.012, whirr)
add(sfx, ts + 0.075, click(0.55, tone=2600, length=0.02))
add(sfx, ts, thump(0.25, f=90))

mix = music + sfx
peak = np.max(np.abs(mix))
if peak > 0.89:
    mix *= 0.89 / peak

# slight stereo width: delay the pad a touch on the right
left = mix
right = mix.copy()
right[int(0.012 * SR):] = 0.85 * mix[int(0.012 * SR):] + 0.15 * mix[: -int(0.012 * SR)]
stereo = np.stack([left, right], axis=1)
pcm = (np.clip(stereo, -1, 1) * 32767).astype('<i2')

out = Path(__file__).resolve().parent.parent / 'public' / 'audio.wav'
with wave.open(str(out), 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())

music_rms = 20 * np.log10(np.sqrt(np.mean(music**2)) + 1e-9)
print(f'wrote {out}  music RMS {music_rms:.1f} dBFS  peak {20*np.log10(np.max(np.abs(mix))):.1f} dBFS')
