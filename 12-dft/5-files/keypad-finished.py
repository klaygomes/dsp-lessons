"""Which key did they press? Blocks long enough to tell.

Lesson 12 of The Phone Line, https://www.estacouveflor.com/dsp-lessons/
Copyright (c) 2026 Cleiton Loiola
SPDX-License-Identifier: LicenseRef-MITNC-1.1
MIT + No Capture License: https://github.com/klaygomes/dsp-lessons/blob/main/LICENSE
"""
import cmath
import math
import wave

N = 205  # samples in one block
RATE = 8000
BAR = 0.25
ROWS = (697, 770, 852, 941)
COLS = (1209, 1336, 1477, 1633)
KEYS = ("123A", "456B", "789C", "*0#D")
NUMBER = "5839"  # what the caller dials
LOUDNESS = (1.0, 0.6, 0.8, 0.55)
PRESS = 320  # samples in a 40 ms press
GAP = 960  # samples of silence after it


def press(key, loudness):
    """The two tones of one key."""
    row = next(i for i, keys in enumerate(KEYS) if key in keys)
    col = KEYS[row].index(key)
    out = []
    for n in range(PRESS):
        low = math.cos(2 * math.pi * ROWS[row] * n / RATE)
        high = math.cos(2 * math.pi * COLS[col] * n / RATE)
        out.append(loudness * (low + high))
    return out


def share(block, tone):
    """The match of the tone's bin, as a share of N / 2."""
    k = round(tone * len(block) / RATE)
    walk = 0
    for n, sample in enumerate(block):
        walk += sample * cmath.exp(-2j * math.pi * k * n / len(block))
    return abs(walk) / (len(block) / 2)


def decode(block):
    """One key, or ? if the bins don't agree on one."""
    rows = [i for i, f in enumerate(ROWS) if share(block, f) > BAR]
    cols = [i for i, f in enumerate(COLS) if share(block, f) > BAR]
    if len(rows) == 1 and len(cols) == 1:
        return KEYS[rows[0]][cols[0]]
    return "?"


def has_room():
    """An empty bin between neighboring tones?"""
    for tones in (ROWS, COLS):
        bins = [round(f * N / RATE) for f in tones]
        if any(b - a < 2 for a, b in zip(bins, bins[1:])):
            return False
    return True


def save(name, samples):
    with wave.open(name, "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(
            round(32767 * max(-1.0, min(1.0, s))).to_bytes(2, "little", signed=True)
            for s in samples))


def report():
    heard, sound = "", []
    for key, loudness in zip(NUMBER, LOUDNESS):
        signal = press(key, loudness)
        heard += decode(signal[:N])
        sound += [0.4 * s for s in signal] + [0.0] * GAP
    print(f"blocks of {N} samples, {1000 * N / RATE} ms")
    print(f"dialed {NUMBER}, heard {heard}")
    if heard != NUMBER or N > PRESS:
        print("not yet")
    elif not has_room():
        print("not yet: two tones sit in neighboring bins")
    else:
        print("done!")
    save("keypad.wav", sound)


if __name__ == "__main__":
    report()
