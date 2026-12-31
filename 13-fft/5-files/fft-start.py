"""The detector that couldn't keep up. A dialed number, decoded too slowly.

Lesson 13 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import cmath
import math
import wave

N = 205  # samples in one block
SPLITS = 0  # rounds of even and odd
RATE = 8000
CHIP = 1_000_000  # multiplications a second
BAR = 0.25
ROWS = (697, 770, 852, 941)
COLS = (1209, 1336, 1477, 1633)
KEYS = ("123A", "456B", "789C", "*0#D")
NUMBER = "5839"  # what the caller dials
PRESS = 1200  # samples in one key press
GAP = 1200  # samples of silence after it


def press(key):
    """The two tones of one key."""
    row = next(i for i, keys in enumerate(KEYS) if key in keys)
    col = KEYS[row].index(key)
    return [math.cos(2 * math.pi * ROWS[row] * n / RATE)
            + math.cos(2 * math.pi * COLS[col] * n / RATE)
            for n in range(PRESS)]


def wheel(k, n, size):
    return cmath.exp(-2j * math.pi * k * n / size)


def transform(x, splits, bins):
    """The DFT of x, split into even and odd `splits` times.

    Returns the bins and the multiplications they cost."""
    size = len(x)
    if size == 1:
        return x, 0
    if splits == 0 or size % 2:
        out = [sum(v * wheel(k, n, size) for n, v in enumerate(x))
               for k in range(bins)]
        return out, 2 * bins * size
    half = size // 2
    even, cost_even = transform(x[0::2], splits - 1, half)
    odd, cost_odd = transform(x[1::2], splits - 1, half)
    turned = [wheel(k, 1, size) * odd[k] for k in range(half)]
    out = ([e + t for e, t in zip(even, turned)]
           + [e - t for e, t in zip(even, turned)])
    return out, cost_even + cost_odd + 4 * half


def bins_wanted(size):
    """The old detector stops at bin 102. Any other size computes them all."""
    return 103 if size == 205 else size


def decode(block):
    """One key or ?, and what the block cost."""
    size = len(block)
    spectrum, cost = transform(block, SPLITS, bins_wanted(size))

    def share(tone):
        return abs(spectrum[round(tone * size / RATE)]) / (size / 2)

    rows = [i for i, f in enumerate(ROWS) if share(f) > BAR]
    cols = [i for i, f in enumerate(COLS) if share(f) > BAR]
    if len(rows) == 1 and len(cols) == 1:
        return KEYS[rows[0]][cols[0]], cost
    return "?", cost


def save(name, samples):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(
            round(32767 * max(-1.0, min(1.0, s))).to_bytes(2, "little", signed=True)
            for s in samples))


def report():
    call = []
    for key in NUMBER:
        call += press(key) + [0.0] * GAP
    heard, last, done_at, clicks, cost = "", "?", 0.0, [], 0
    for start in range(0, len(call) - N + 1, N):
        key, cost = decode(call[start:start + N])
        done_at = max(done_at, (start + N) / RATE) + cost / CHIP
        if key != "?" and key != last:
            heard += key
            clicks.append(done_at)
        last = key
    budget = CHIP * N // RATE
    print(f"blocks of {N} samples, splits: {SPLITS}")
    print(f"multiplications per block: {cost}")
    print(f"the chip has time for:     {budget}")
    print(f"dialed {NUMBER}, heard {heard}")
    if N > 320:
        print("too long: a key press can be as short as 320 samples")
    elif heard != NUMBER:
        print("wrong number")
    else:
        print("done!" if cost <= budget else "too slow")
    sound = [0.3 * s for s in call]
    sound += [0.0] * (int(RATE * clicks[-1]) + 400 - len(sound))
    for at in clicks:
        first = int(RATE * at)
        for n in range(320):
            sound[first + n] += 0.5 * math.sin(2 * math.pi * 3000 * n / RATE) * math.exp(-n / 90)
    save("detector.wav", sound)


if __name__ == "__main__":
    report()
